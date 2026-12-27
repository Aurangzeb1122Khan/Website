"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deletePost, publishPost, unpublishPost } from "@/app/actions/blog";

export type AdminBlogPost = {
  id: string | number;
  title: string;
  slug: string;
  content: string;
  published_at: Date | string | null;
  created_at: Date | string | null;
  updated_at: Date | string | null;
};

/** Deterministic UTC date (YYYY-MM-DD) so server and client markup always match. */
function formatDate(value: Date | string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function excerpt(content: string): string {
  const trimmed = content.trim();
  if (trimmed.length <= 220) return trimmed;
  return `${trimmed.slice(0, 220).trimEnd()}…`;
}

export default function BlogItemCard({ post }: { post: AdminBlogPost }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [isToggling, startToggleTransition] = useTransition();

  const published = post.published_at !== null;
  const publishedDate = formatDate(post.published_at);
  const updatedDate = formatDate(post.updated_at);

  function handleTogglePublish() {
    setFeedback(null);
    setFeedbackIsError(false);
    startToggleTransition(async () => {
      const result = published
        ? await unpublishPost(post.id)
        : await publishPost(post.id);
      if (result.error) {
        setFeedback(result.error);
        setFeedbackIsError(true);
      } else if (result.success) {
        setFeedback(result.success);
      }
    });
  }

  async function handleDelete() {
    setFeedback(null);
    setFeedbackIsError(false);
    setIsDeleting(true);
    const result = await deletePost(post.id);
    setIsDeleting(false);
    setDeleteConfirm(false);

    if (result.error) {
      setFeedback(result.error);
      setFeedbackIsError(true);
      return;
    }

    if (result.success) {
      setFeedback(result.success);
      // The list is server-rendered, so refresh it to drop this card.
      router.refresh();
    }
  }

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-neutral-100">{post.title}</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                published
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {published ? "Published" : "Draft"}
            </span>
            <code className="rounded bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
              /{post.slug}
            </code>
          </div>

          <p className="mt-2 line-clamp-3 text-sm text-neutral-400">
            {excerpt(post.content)}
          </p>

          <p className="mt-2 text-xs text-neutral-500">
            {published && publishedDate ? `Published ${publishedDate}` : "Draft"}
            {updatedDate ? ` • Updated ${updatedDate}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {deleteConfirm ? (
            <>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="rounded-lg border border-red-500/50 bg-red-900/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900 hover:text-red-300 disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirm(false)}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <Link
                href={`/admin/blog/${post.id}/edit`}
                className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
              >
                Edit
              </Link>

              <button
                type="button"
                disabled={isToggling}
                onClick={handleTogglePublish}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-60"
              >
                {isToggling ? "Updating..." : published ? "Unpublish" : "Publish"}
              </button>

              <button
                type="button"
                onClick={() => setDeleteConfirm(true)}
                className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-red-300"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {feedback && (
        <p
          role={feedbackIsError ? "alert" : "status"}
          className={`mt-3 text-xs ${feedbackIsError ? "text-red-400" : "text-emerald-400"}`}
        >
          {feedback}
        </p>
      )}
    </article>
  );
}