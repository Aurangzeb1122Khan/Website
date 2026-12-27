import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { pool } from "@/lib/postgres";
import type { PublicBlogPost } from "@/components/public/BlogListItem";

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;

  try {
    const { rows } = await pool.query<PublicBlogPost>(
      `SELECT id, title, slug, content, published_at, created_at
       FROM blog_posts
       WHERE slug = $1 AND published_at IS NOT NULL`,
      [slug]
    );

    const post = rows[0];

    if (!post) {
      return {
        title: "Post Not Found | NEXUS",
        robots: { index: false, follow: false },
      };
    }

    return {
      title: `${post.title} | NEXUS`,
      description: post.content.slice(0, 160),
      openGraph: {
        type: "article",
        title: post.title,
        description: post.content.slice(0, 160),
        url: `/blog/${post.slug}`,
        publishedTime: post.published_at ? new Date(post.published_at).toISOString() : undefined,
        authors: ["Aurang Zeb"],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.content.slice(0, 160),
      },
    };
  } catch (err) {
    console.error("[blog] metadata generation failed:", err);
    return {
      title: "Blog | NEXUS",
      robots: { index: true, follow: true },
    };
  }
};

type BlogParams = Promise<{ slug: string }>;

async function BlogPostContent({ params }: { params: BlogParams }) {
  const { slug } = await params;
  const { rows } = await pool.query<PublicBlogPost>(
    `SELECT id, title, slug, content, published_at, created_at
     FROM blog_posts
     WHERE slug = $1 AND published_at IS NOT NULL`,
    [slug]
  );

  const post = rows[0];

  if (!post) {
    notFound();
  }

  const publishedDate = post.published_at ? new Date(post.published_at) : null;
  const dateTime = publishedDate?.toISOString();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition hover:text-emerald-400"
      >
        ← Back to blog
      </Link>

      <article className="prose prose-neutral dark:prose-invert max-w-none">
        <h1 className="text-3xl font-semibold text-neutral-100">{post.title}</h1>

        {publishedDate && (
          <time
            dateTime={dateTime}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-neutral-800 px-3 py-1 text-xs text-neutral-400"
          >
            {publishedDate.toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        )}

        <div className="mt-8 whitespace-pre-line text-sm leading-relaxed text-neutral-300">
          {post.content}
        </div>
      </article>
    </main>
  );
}

function BlogPostFallback() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition hover:text-emerald-400"
      >
        ← Back to blog
      </Link>

      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-4 h-32 animate-pulse rounded-xl bg-neutral-900" />
      <div className="mt-8 h-64 animate-pulse rounded-xl bg-neutral-900" />
      <div className="mt-8 h-64 animate-pulse rounded-xl bg-neutral-900" />
    </main>
  );
}

export default async function BlogPostPage({ params }: { params: BlogParams }) {
  return (
    <Suspense fallback={<BlogPostFallback />}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}