import BlogItemCard, { type AdminBlogPost } from "./BlogItemCard";

export type { AdminBlogPost } from "./BlogItemCard";

export default function BlogList({ posts }: { posts: AdminBlogPost[] }) {
  if (posts.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 text-sm text-neutral-400">
        No posts yet. Use New Post to create your first article.
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {posts.map((post) => (
        <BlogItemCard key={String(post.id)} post={post} />
      ))}
    </div>
  );
}