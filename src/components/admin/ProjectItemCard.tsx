"use client";

import { useActionState, useState, useTransition } from "react";
import {
  deleteProject,
  toggleProjectVisibility,
  updateProject,
  type ProjectActionState,
} from "@/app/actions/projects";

export type AdminProjectItem = {
  id: string | number;
  title: string;
  description: string;
  status: string;
  category: string;
  highlights?: string | null;
  screenshot_path?: string | null;
  sort_order: number;
  featured: boolean;
  is_public: boolean;
  github_url?: string | null;
  live_url?: string | null;
  tech_stack?: string[] | null;
};

const initialUpdateState: ProjectActionState = {
  error: null,
  success: null,
};

export default function ProjectItemCard({ project }: { project: AdminProjectItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackIsError, setFeedbackIsError] = useState(false);
  const [isToggling, startToggleTransition] = useTransition();

  // The wrapper runs once per save, so it works every time (no useEffect, no setTimeout).
  const [, updateAction, isSaving] = useActionState(
    async (previous: ProjectActionState, formData: FormData): Promise<ProjectActionState> => {
      const result = await updateProject(previous, formData);
      if (result.success) {
        setFeedback(result.success);
        setFeedbackIsError(false);
        setIsEditing(false);
      } else if (result.error) {
        setFeedback(result.error);
        setFeedbackIsError(true);
      }
      return result;
    },
    initialUpdateState
  );

  async function handleDelete() {
    setFeedback(null);
    setFeedbackIsError(false);
    const result = await deleteProject(project.id);
    if (result.error) {
      setFeedback(result.error);
      setFeedbackIsError(true);
    } else if (result.success) {
      setFeedback(result.success);
      setIsDeleting(true);
    }
    setDeleteConfirm(false);
  }

  function handleToggleVisibility() {
    setFeedback(null);
    setFeedbackIsError(false);
    startToggleTransition(async () => {
      const result = await toggleProjectVisibility(project.id, !project.is_public);
      if (result.error) {
        setFeedback(result.error);
        setFeedbackIsError(true);
      } else if (result.success) {
        setFeedback(result.success);
      }
    });
  }

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-neutral-100">{project.title}</h3>
            <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-neutral-300">
              {project.status}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                project.is_public
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {project.is_public ? "Public" : "Hidden"}
            </span>
            {project.category && (
              <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-neutral-300">
                {project.category}
              </span>
            )}
            {project.featured && (
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-400">
                Featured
              </span>
            )}
          </div>
          <p className="mt-2 whitespace-pre-line text-sm text-neutral-400">
            {project.description}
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
              <button
                type="button"
                onClick={() => setDeleteConfirm(true)}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-red-300"
              >
                Delete
              </button>

              <button
                type="button"
                disabled={isToggling}
                onClick={handleToggleVisibility}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-60"
              >
                {isToggling
                  ? "Updating..."
                  : project.is_public
                  ? "Make Private"
                  : "Publish"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setIsEditing((prev) => !prev);
                }}
                className="rounded-lg border border-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-900"
              >
                {isEditing ? "Cancel" : "Edit"}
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

      {isEditing && (
        <form
          action={updateAction}
          className="mt-4 space-y-3 rounded-lg border border-neutral-800 bg-neutral-900/70 p-4"
        >
          <input type="hidden" name="id" value={String(project.id)} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`edit-title-${project.id}`}
                className="block text-xs font-medium text-neutral-300"
              >
                Title
              </label>
              <input
                id={`edit-title-${project.id}`}
                name="title"
                type="text"
                defaultValue={project.title}
                required
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={`edit-category-${project.id}`}
                className="block text-xs font-medium text-neutral-300"
              >
                Category
              </label>
              <input
                id={`edit-category-${project.id}`}
                name="category"
                type="text"
                defaultValue={project.category}
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor={`edit-status-${project.id}`}
                className="block text-xs font-medium text-neutral-300"
              >
                Status
              </label>
              <select
                id={`edit-status-${project.id}`}
                name="status"
                defaultValue={project.status}
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="In Development">In Development</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label
                htmlFor={`edit-sort_order-${project.id}`}
                className="block text-xs font-medium text-neutral-300"
              >
                Sort order
              </label>
              <input
                id={`edit-sort_order-${project.id}`}
                name="sort_order"
                type="number"
                min="0"
                max="9999"
                defaultValue={String(project.sort_order ?? 0)}
                className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`edit-description-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Description
            </label>
            <textarea
              id={`edit-description-${project.id}`}
              name="description"
              rows={3}
              defaultValue={project.description}
              required
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={`edit-highlights-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Highlights (one sentence)
            </label>
            <textarea
              id={`edit-highlights-${project.id}`}
              name="highlights"
              rows={2}
              maxLength={400}
              defaultValue={project.highlights ?? ""}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
              placeholder="e.g. Built with Next.js, Supabase integration, and deployed on Vercel."
            />
          </div>

          <div>
            <label
              htmlFor={`edit-screenshot_path-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Screenshot path (e.g. /images/projects/foo.png)
            </label>
            <input
              id={`edit-screenshot_path-${project.id}`}
              name="screenshot_path"
              type="text"
              defaultValue={project.screenshot_path ?? ""}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-neutral-400">
              Put the image in public/images/projects/ first, then enter /images/projects/&lt;file&gt;.
            </p>
          </div>

          <div>
            <label
              htmlFor={`edit-github_url-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Source URL
            </label>
            <input
              id={`edit-github_url-${project.id}`}
              name="github_url"
              type="text"
              defaultValue={project.github_url ?? ""}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-neutral-400">
              Optional GitHub source URL (https://github.com/...).
            </p>
          </div>

          <div>
            <label
              htmlFor={`edit-live_url-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Live demo URL
            </label>
            <input
              id={`edit-live_url-${project.id}`}
              name="live_url"
              type="text"
              defaultValue={project.live_url ?? ""}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-neutral-400">
              Optional live demo URL (https://...).
            </p>
          </div>

          <div>
            <label
              htmlFor={`edit-tech_stack-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Tech stack (comma separated)
            </label>
            <input
              id={`edit-tech_stack-${project.id}`}
              name="tech_stack"
              type="text"
              defaultValue={(project.tech_stack ?? []).join(", ")}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-neutral-400">
              Optional comma-separated list (up to 12 items, 40 characters each).
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={project.featured}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 text-blue-500"
                />
                <span>Featured project</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
                <input
                  type="checkbox"
                  name="is_public"
                  defaultChecked={project.is_public}
                  className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 text-emerald-500"
                />
                <span>Publicly visible (`is_public`)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-medium text-neutral-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}