"use client";

"use client";

import Link from "next/link";

export type PublicBlogPost = {
  id: string | number;
  title: string;
  slug: string;
  content: string;
  published_at: Date | string | null;
  created_at: Date | string | null;
};

function formatDate(date: Date | string | null): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const month = d.toLocaleString('en-US', { month: 'short' });
  const day = d.getDate();
  const year = d.getFullYear();
  return `${month} ${day}, ${year}`;
}

function excerpt(content: string): string {
  const trimmed = content.trim();
  if (trimmed.length <= 150) return trimmed;
  return `${trimmed.slice(0, 150).trimEnd()}…`;
}

export default function BlogListItem({ post }: { post: PublicBlogPost }) {
  const publishedDate = formatDate(post.published_at);

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-6 transition hover:border-neutral-700">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <Link href={`/blog/${post.slug}`}>
            <h2 className="text-lg font-semibold text-neutral-100 hover:text-emerald-400 transition">
              {post.title}
            </h2>
          </Link>

          {publishedDate && (
            <time
              dateTime={String(post.published_at ?? "")}
              className="mt-2 inline-flex items-center gap-1 rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-400"
            >
              {publishedDate}
            </time>
          )}

          <p className="mt-3 line-clamp-3 text-sm text-neutral-400">
            {excerpt(post.content)}
          </p>
        </div>

        <Link
          href={`/blog/${post.slug}`}
          className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-emerald-400 transition whitespace-nowrap"
        >
          Read more
        </Link>
      </div>
    </article>
  );
}