import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { customAlphabet } from "nanoid";

const generateToken = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  36
);

type PrivateLinkData = Record<string, unknown>;

type CreatePrivateLinkParams = {
  data: PrivateLinkData;
  expiresInHours?: number;
  label?: string;
};

export async function createPrivateLink({
  data,
  expiresInHours = 72,
  label,
}: CreatePrivateLinkParams) {
  const token = generateToken();
  let expiresAt: Date | null = null;
  if (expiresInHours > 0) {
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + expiresInHours);
    expiresAt = expiryDate;
  }

  const payload: PrivateLinkData = { ...data };
  if (label) payload.label = label;

  await requireAdmin();
  let client;
  try {
    client = await pool.connect();
    await client.query(
      "INSERT INTO private_links (token, data, expires_at) VALUES ($1, $2, $3)",
      [token, payload, expiresAt]
    );
  } catch (error) {
    console.error("Error creating private link:", error);
    throw new Error("Failed to create private link");
  } finally {
    if (client) client.release();
  }
  revalidatePath("/admin/links");
  return token;
}

export async function revokePrivateLink(token: string) {
  await requireAdmin();
  try {
    await pool.query(
      "UPDATE private_links SET revoked = TRUE WHERE token = $1",
      [token]
    );
  } catch (error) {
    console.error("Error revoking private link:", error);
    throw new Error("Failed to revoke private link");
  }
  revalidatePath("/admin/links");
}