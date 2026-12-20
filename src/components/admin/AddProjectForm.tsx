"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { createProject, type ProjectActionState } from "@/app/actions/projects";

const initialState: ProjectActionState = {
  error: null,
  success: null,
};

export default function AddProjectForm() {
  const [state, formAction, isPending] = useActionState(createProject, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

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
        <h2 className="text-base font-semibold text-neutral-100">Add New Project</h2>
        <span className="text-xs text-neutral-400">Saved to nexus_projects</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="project-title" className="block text-xs font-medium text-neutral-300">
            Title
          </label>
          <input
            id="project-title"
            name="title"
            type="text"
            required
            placeholder="e.g., Autonomous Research Agent"
            className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="project-category" className="block text-xs font-medium text-neutral-300">
            Category
          </label>
          <input
            id="project-category"
            name="category"
            type="text"
            placeholder="e.g. Full-stack web"
            className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="project-status" className="block text-xs font-medium text-neutral-300">
            Status
          </label>
          <select
            id="project-status"
            name="status"
            defaultValue="In Development"
            className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="In Development">In Development</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label htmlFor="project-sort_order" className="block text-xs font-medium text-neutral-300">
            Sort order
          </label>
          <input
            id="project-sort_order"
            name="sort_order"
            type="number"
            min="0"
            max="9999"
            defaultValue="0"
            className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="project-description" className="block text-xs font-medium text-neutral-300">
          Description
        </label>
        <textarea
          id="project-description"
          name="description"
          rows={3}
          required
          placeholder="Summarize what you built, tech stack, and key outcomes..."
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="project-highlights" className="block text-xs font-medium text-neutral-300">
          Highlights (one sentence)
        </label>
        <textarea
          id="project-highlights"
          name="highlights"
          rows={2}
          maxLength={400}
          placeholder="e.g. Built with Next.js, Supabase integration, and deployed on Vercel."
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="project-screenshot_path" className="block text-xs font-medium text-neutral-300">
          Screenshot path
        </label>
        <input
          id="project-screenshot_path"
          name="screenshot_path"
          type="text"
          placeholder="e.g. /images/projects/foo.png"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Put the image in public/images/projects/ first, then enter /images/projects/&lt;file&gt;.
        </p>
      </div>

      <div>
        <label htmlFor="project-github_url" className="block text-xs font-medium text-neutral-300">
          Source URL
        </label>
        <input
          id="project-github_url"
          name="github_url"
          type="text"
          placeholder="e.g. https://github.com/username/repo"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Optional GitHub source URL (https://github.com/...).
        </p>
      </div>

      <div>
        <label htmlFor="project-live_url" className="block text-xs font-medium text-neutral-300">
          Live demo URL
        </label>
        <input
          id="project-live_url"
          name="live_url"
          type="text"
          placeholder="e.g. https://demo.example.com"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Optional live demo URL (https://...).
        </p>
      </div>

      <div>
        <label htmlFor="project-tech_stack" className="block text-xs font-medium text-neutral-300">
          Tech stack (comma separated)
        </label>
        <input
          id="project-tech_stack"
          name="tech_stack"
          type="text"
          placeholder="e.g. Next.js, Supabase, Tailwind CSS"
          className="mt-1.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Optional comma-separated list (up to 12 items, 40 characters each).
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              name="featured"
              className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 text-blue-500 focus:ring-blue-500"
            />
            <span>Featured project</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              name="is_public"
              className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 text-emerald-500 focus:ring-emerald-500"
            />
            <span>Publish publicly on portfolio (`is_public`)</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Adding..." : "Add Project"}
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
