import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { createPost } from "@/app/actions/blog";
import BlogForm, { type BlogFormCategory } from "@/components/admin/BlogForm";

export const metadata: Metadata = {
  title: "New Post | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function NewPostContent() {
  await requireAdmin();

  let categories: BlogFormCategory[] = [];
  try {
    const { rows } = await pool.query<BlogFormCategory>(
      `SELECT id, name, slug FROM blog_categories ORDER BY name ASC`
    );
    categories = rows;
  } catch (err) {
    console.error("[admin blog new] load categories failed:", err);
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-100">New Post</h1>
          <p className="mt-1 text-sm text-neutral-400">
            New posts are saved as drafts. Publish them from the blog list.
          </p>
        </div>

        <Link
          href="/admin/blog"
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
        >
          Back to blog
        </Link>
      </div>

      <div className="mt-8">
        <BlogForm action={createPost} mode="create" categories={categories} />
      </div>
    </main>
  );
}

function NewPostFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-8 h-96 animate-pulse rounded-xl bg-neutral-900" />
    </main>
  );
}
  export default function AdminBlogNewPage() {
  return (
    <Suspense fallback={<NewPostFallback />}>
      <NewPostContent />
    </Suspense>
  );
}