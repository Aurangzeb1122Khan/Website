"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import type { BlogActionState } from "@/app/actions/blog";

const initialState: BlogActionState = {
  error: null,
  success: null,
};

export type BlogFormInitial = {
  title: string;
  slug: string;
  content: string;
};

export type BlogFormCategory = {
  id: number;
  name: string;
  slug: string;
};

type BlogFormProps = {
  action: (
    prevState: BlogActionState,
    formData: FormData
  ) => Promise<BlogActionState>;
  mode: "create" | "edit";
  postId?: string;
  initial?: BlogFormInitial;
  categories?: BlogFormCategory[];
  selectedCategoryIds?: number[];
};

export default function BlogForm({ action, mode, postId, initial, categories = [], selectedCategoryIds = [] }: BlogFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // On create, clear the fields after success. On edit, keep the saved values.
    if (state.success && mode === "create") {
      formRef.current?.reset();
    }
  }, [state.success, mode]);

  // We submit by hand so the browser does NOT wipe the fields when the server reports an error.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-neutral-100">
          {mode === "edit" ? "Edit Post" : "Add New Post"}
        </h2>
        <span className="text-xs text-neutral-400">
          {mode === "edit" ? "Updates blog_posts" : "Saves to blog_posts"}
        </span>
      </div>

      {postId ? <input type="hidden" name="id" value={postId} /> : null}

      <div>
        <label htmlFor="blog-categories" className="block text-xs font-medium text-neutral-300">
          Categories
        </label>
        <div className="mt-1.5 space-y-2">
          <p className="text-xs text-neutral-400">
            Select existing categories to assign to this post. New categories can only be created via admin.
          </p>
          <div className="max-h-40 overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-950 p-3">
            {categories.length === 0 ? (
              <p className="text-xs text-neutral-400">No categories available.</p>
            ) : (
              <ul className="space-y-2">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <label className="flex items-center gap-2 text-sm text-neutral-200">
                      <input
                        type="checkbox"
                        name={`category_${cat.id}`}
                        value={cat.id}
                        defaultChecked={selectedCategoryIds.includes(cat.id)}
                        className="h-4 w-4 rounded border-neutral-700 bg-neutral-900 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>{cat.name}</span>
                      <span className="text-xs text-neutral-500">({cat.slug})</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="blog-title" className="block text-xs font-medium text-neutral-300">
          Title
        </label>
        <input
          id="blog-title"
          name="title"
          type="text"
          required
          maxLength={160}
          defaultValue={initial?.title}
          placeholder="e.g., Why I rebuilt the portfolio"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="blog-slug" className="block text-xs font-medium text-neutral-300">
          Slug
        </label>
        <input
          id="blog-slug"
          name="slug"
          type="text"
          maxLength={120}
          defaultValue={initial?.slug}
          placeholder="e.g., why-i-rebuilt-the-portfolio"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-400">
          Leave blank to generate the slug from the title. Lowercase letters, numbers,
          and hyphens only.
        </p>
      </div>

      <div>
        <label htmlFor="blog-content" className="block text-xs font-medium text-neutral-300">
          Content
        </label>
        <textarea
          id="blog-content"
          name="content"
          rows={12}
          required
          maxLength={50000}
          defaultValue={initial?.content}
          placeholder="Write the post..."
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm leading-relaxed text-neutral-100 placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-400">
          Plain text, up to 50000 characters. Published posts are rendered as plain text
          (no Markdown or HTML).
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="text-xs text-neutral-400">
          {mode === "edit"
            ? "Saving keeps the current draft/published status. Change it from the blog list."
            : "New posts are saved as drafts. Publish them from the blog list."}
        </p>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? mode === "edit"
              ? "Saving..."
              : "Adding..."
            : mode === "edit"
              ? "Save Changes"
              : "Add Post"}
        </button>
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-emerald-400">
          {state.success}
        </p>
      )}
    </form>
  );
}