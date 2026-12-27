import { notFound, redirect } from "next/navigation";
import { pool } from "@/lib/postgres";

type PrivateLinkData = {
  cvSnapshot?: Record<string, unknown>;
  redirectUrl?: string;
};

export default async function PrivateLinkPage({ params }: { params: { token: string } }) {
  const token = params.token;
  if (!token || token.length !== 36) {
    notFound();
  }

  const link = await fetchLink(token);
  if (!link) notFound();

  if (link.redirectUrl) {
    redirect(link.redirectUrl);
  }

  if (link.cvSnapshot) {
    return (
      <main>
        <h1>Private Content</h1>
        <pre>{JSON.stringify(link.cvSnapshot, null, 2)}</pre>
      </main>
    );
  }

  notFound();
}

async function fetchLink(token: string): Promise<PrivateLinkData | null> {
  let client;
  try {
    client = await pool.connect();
    const res = await client.query(
      "SELECT data, expires_at FROM private_links WHERE token = $1",
      [token]
    );

    if (res.rows.length === 0) return null;
    const { data, expires_at } = res.rows[0];

    if (expires_at && new Date() > new Date(expires_at)) {
      await client.query("DELETE FROM private_links WHERE token = $1", [token]);
      return null;
    }

    return data as PrivateLinkData;
  } catch {
    return null;
  } finally {
    if (client) client.release();
  }
}