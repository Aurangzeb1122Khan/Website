import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import BlogList, { type AdminBlogPost } from "@/components/admin/BlogList";

export const metadata: Metadata = {
  title: "Blog Manager | NEXUS Admin",
  robots: { index: false, follow: false },
};

function loadErrorFor(err: unknown): string {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";

  if (code === "42P01") {
    return (
      "The blog_posts table is missing. Apply migrations/008_blog_schema.sql to the " +
      "database, then reload this page."
    );
  }

  if (code === "42703") {
    return "The blog_posts columns are missing. Apply migrations/008_blog_schema.sql to the database, then reload this page.";
  }

  return "Could not load blog posts. Please try again.";
}

async function BlogContent() {
  await requireAdmin();

  let posts: AdminBlogPost[] = [];
  let loadError: string | null = null;

  try {
    const { rows } = await pool.query<AdminBlogPost>(
      `SELECT id, title, slug, content, published_at, created_at, updated_at
       FROM blog_posts
       ORDER BY published_at DESC NULLS LAST, updated_at DESC`
    );
    posts = rows;
  } catch (err) {
    console.error("[admin blog] list load failed:", err);
    loadError = loadErrorFor(err);
  }

  const publishedCount = posts.filter((post) => post.published_at !== null).length;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-100">Blog Manager</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Write, publish and unpublish posts. Posts stay private until published.
          </p>
        </div>

        <Link
          href="/admin/blog/new"
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-emerald-400"
        >
          New Post
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            Total Posts
          </p>
          <p className="mt-2 text-2xl font-semibold text-neutral-100">{posts.length}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            Published
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">{publishedCount}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
            Drafts
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-300">
            {posts.length - publishedCount}
          </p>
        </div>
      </div>

      {loadError ? (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          {loadError}
        </p>
      ) : (
        <BlogList posts={posts} />
      )}
    </main>
  );
}

function BlogFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-24 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-24 animate-pulse rounded-xl bg-neutral-900" />
      </div>
      <div className="mt-8 space-y-3">
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
      </div>
    </main>
  );
}

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<BlogFallback />}>
      <BlogContent />
    </Suspense>
  );
}