import { Suspense } from "react";
import type { Metadata } from "next";
import { pool } from "@/lib/postgres";
import BlogListItem, { type PublicBlogPost } from "@/components/public/BlogListItem";
import BlogPagination from "@/components/public/BlogPagination";

export const metadata: Metadata = {
  title: "Blog | NEXUS",
  description: "Articles and thoughts on AI, software development, and technology.",
  robots: { index: true, follow: true },
};

type BlogSearchParams = Promise<{ page?: string | string[] }>;

async function loadPublishedPosts(page: number): Promise<{ posts: PublicBlogPost[]; totalPages: number }> {
  const pageSize = 5;
  const offset = (page - 1) * pageSize;

  const { rows } = await pool.query<PublicBlogPost>(
    `SELECT id, title, slug, content, published_at, created_at
     FROM blog_posts
     WHERE published_at IS NOT NULL
     ORDER BY published_at DESC NULLS LAST, created_at DESC
     LIMIT $1 OFFSET $2`,
    [pageSize, offset]
  );

  const posts = rows;

  // Calculate total pages by counting published posts
  const { rows: countRows } = await pool.query<{ count: string }>(
    `SELECT count(*)::int AS count FROM blog_posts WHERE published_at IS NOT NULL`
  );
  const totalPublished = Number(countRows[0]?.count ?? 0);
  const totalPages = Math.ceil(totalPublished / pageSize);

  return { posts, totalPages };
}

async function BlogListContent({ searchParams }: { searchParams: BlogSearchParams }) {
  const { page: rawPage } = await searchParams;
  const parsed = Array.isArray(rawPage) ? Number(rawPage[0]) : Number(rawPage ?? 1);
  const safePage = Number.isNaN(parsed) || parsed < 1 ? 1 : Math.floor(parsed);
  const { posts, totalPages } = await loadPublishedPosts(safePage);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-neutral-100">Blog</h1>
        <p className="mt-2 text-neutral-400">
          Thoughts on AI, software development, and technology.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-8 text-center text-sm text-neutral-400">
          No posts published yet.
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {posts.map((post) => (
              <BlogListItem key={String(post.id)} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <BlogPagination
              totalPages={totalPages}
              basePath="/blog"
            />
          )}
        </>
      )}
    </main>
  );
}

function BlogListFallback() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
        <div className="mt-2 h-5 w-64 animate-pulse rounded bg-neutral-900" />
      </div>
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-32 animate-pulse rounded-xl bg-neutral-900" />
      </div>
      <div className="mt-8 flex items-center justify-center gap-2">
        <div className="h-9 w-9 animate-pulse rounded bg-neutral-800" />
        <div className="h-9 w-9 animate-pulse rounded bg-neutral-800" />
        <div className="h-9 w-9 animate-pulse rounded bg-neutral-800" />
        <div className="h-9 w-9 animate-pulse rounded bg-neutral-800" />
        <div className="h-9 w-9 animate-pulse rounded bg-neutral-800" />
      </div>
    </main>
  );
}

export default async function BlogPage({ searchParams }: { searchParams: BlogSearchParams }) {
  return (
    <Suspense fallback={<BlogListFallback />}>
      <BlogListContent searchParams={searchParams} />
    </Suspense>
  );
}