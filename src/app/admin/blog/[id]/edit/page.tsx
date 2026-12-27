import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { updatePost } from "@/app/actions/blog";
import BlogForm, { type BlogFormInitial, type BlogFormCategory } from "@/components/admin/BlogForm";
import type { AdminBlogPost } from "@/components/admin/BlogList";

export const metadata: Metadata = {
  title: "Edit Post | NEXUS Admin",
  robots: { index: false, follow: false },
};

type EditParams = Promise<{ id: string }>;

function parseId(value: string): number | null {
  const id = Number(value.trim());
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function EditPostContent({ params }: { params: EditParams }) {
  const { id } = await params;
  await requireAdmin();

  const postId = parseId(id);
  if (!postId) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p role="alert" className="mt-8 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          Invalid post ID.
        </p>
      </main>
    );
  }

  let post: AdminBlogPost | null = null;
  let loadError: string | null = null;
  let categories: BlogFormCategory[] = [];
  let selectedCategoryIds: number[] = [];

  try {
    const { rows } = await pool.query<AdminBlogPost>(
      `SELECT id, title, slug, content, published_at, created_at, updated_at
       FROM blog_posts
       WHERE id = $1`,
      [postId]
    );
    post = rows[0] ?? null;
  } catch (err) {
    console.error("[admin blog] edit load failed:", err);
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    loadError =
      code === "42P01" || code === "42703"
        ? "The blog_posts table is missing. Apply migrations/008_blog_schema.sql to the database, then reload this page."
        : "Could not load this post. Please try again.";
  }

  try {
    const { rows } = await pool.query<BlogFormCategory>(
      `SELECT id, name, slug FROM blog_categories ORDER BY name ASC`
    );
    categories = rows;
  } catch (err) {
    console.error("[admin blog edit] load categories failed:", err);
  }

  if (post) {
    try {
      const { rows } = await pool.query<{ category_id: number }>(
        `SELECT category_id FROM blog_post_categories WHERE post_id = $1`,
        [postId]
      );
      selectedCategoryIds = rows.map((r) => r.category_id);
    } catch (err) {
      console.error("[admin blog edit] load selected categories failed:", err);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p role="alert" className="mt-8 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {loadError}
        </p>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-12">
        <p role="alert" className="mt-8 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          Post not found. It may have been deleted.
        </p>
        <div className="mt-6">
          <Link
            href="/admin/blog"
            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
          >
            Back to blog
          </Link>
        </div>
      </main>
    );
  }

  const initial: BlogFormInitial = {
    title: post.title,
    slug: post.slug,
    content: post.content,
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-100">Edit Post</h1>
          <p className="mt-1 text-sm text-neutral-400">
            {post.published_at
              ? "This post is published. Editing it updates the live post."
              : "This post is a draft. Publish it from the blog list to make it live."}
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
        <BlogForm
          action={updatePost}
          mode="edit"
          postId={String(post.id)}
          initial={initial}
          categories={categories}
          selectedCategoryIds={selectedCategoryIds}
        />
      </div>
    </main>
  );
}

function EditPostFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-8 h-96 animate-pulse rounded-xl bg-neutral-900" />
    </main>
  );
}

export default async function AdminBlogEditPage({
  params,
}: {
  params: EditParams;
}) {
  return (
    <Suspense fallback={<EditPostFallback />}>
      <EditPostContent params={params} />
    </Suspense>
  );
}