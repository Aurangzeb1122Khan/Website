import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { updateProfile } from "@/app/actions/profile";

export const metadata: Metadata = {
  title: "Profile | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function ProfileContent() {
  await requireAdmin();

  // Fetch the profile item (should be exactly one row with section='profile')
  const { rows } = await pool.query<{
    id: number;
    section: string;
    title: string;
    body: Record<string, unknown> | null;
  }>(
    `SELECT id, section, title, body FROM cv_items WHERE section = $1`,
    ["profile"]
  );

  if (rows.length !== 1) {
    notFound();
  }

  const profile = rows[0];

  // Extract existing values from body or use defaults
  const existingBody = (profile.body ?? {}) as Record<string, unknown>;
  const name = String(existingBody.name ?? profile.title ?? "Your Name");
  const headline = String(existingBody.headline ?? "");
  const summary = String(existingBody.summary ?? "");
  const location = existingBody.location ? String(existingBody.location) : "";
  const availability = existingBody.availability ? String(existingBody.availability) : "";
  const photoUrl = existingBody.photoUrl ? String(existingBody.photoUrl) : "";
  const socialRaw = Array.isArray(existingBody.social)
    ? (existingBody.social as { label: string; href: string }[])
    : [];

  async function save(formData: FormData) {
    "use server";
    await updateProfile(formData);
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-100">Edit Profile</h1>
      <p className="text-sm text-neutral-400">
        Edit your public profile information. Changes will appear on the homepage and CV page.
      </p>

      <form action={save} className="space-y-4 rounded-xl border border-white/10 bg-zinc-900/50 p-5">
        <div className="grid gap-4">
          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Name</span>
              <input
                name="name"
                defaultValue={name}
                required
                maxLength={255}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Headline</span>
              <input
                name="headline"
                defaultValue={headline}
                maxLength={255}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Summary</span>
              <textarea
                name="summary"
                defaultValue={summary}
                rows={4}
                maxLength={2000}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Location</span>
              <input
                name="location"
                defaultValue={location}
                placeholder="e.g., Islamabad, Pakistan"
                maxLength={255}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Availability</span>
              <input
                name="availability"
                defaultValue={availability}
                placeholder="e.g., Open to Summer 2027 internships"
                maxLength={255}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Photo URL</span>
              <input
                name="photoUrl"
                defaultValue={photoUrl}
                placeholder="https://example.com/photo.jpg"
                maxLength={2000}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-1">
            <label className="block space-y-1">
              <span className="text-sm text-neutral-300">Social Links</span>
              <p className="text-xs text-neutral-500">
                Enter social links as JSON array: {"["}{"{"} label: &quot;GitHub&quot;, href: &quot;https://github.com/username&quot; {"}"}{"]"}
              </p>
              <textarea
                name="social"
                defaultValue={JSON.stringify(socialRaw, null, 2)}
                rows={3}
                maxLength={10000}
                className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm font-mono"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Save changes
        </button>
      </form>
    </main>
  );
}

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-neutral-400">Loading…</p>}>
      <ProfileContent />
    </Suspense>
  );
}
