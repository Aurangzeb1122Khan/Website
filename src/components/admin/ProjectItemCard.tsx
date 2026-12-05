"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  toggleProjectVisibility,
  updateProject,
  type ProjectActionState,
} from "@/app/actions/projects";

export type AdminProjectItem = {
  id: string | number;
  title: string;
  description: string;
  status: string;
  is_public: boolean;
};

const initialUpdateState: ProjectActionState = {
  error: null,
  success: null,
};

export default function ProjectItemCard({ project }: { project: AdminProjectItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isToggling, startTransition] = useTransition();

  const [updateState, updateAction, isSaving] = useActionState(
    updateProject,
    initialUpdateState
  );

  useEffect(() => {
    // Defer state updates to avoid synchronous setState in effect
    const timer = setTimeout(() => {
      if (updateState.success) {
        setFeedback(updateState.success);
        setIsEditing(false);
      } else if (updateState.error) {
        setFeedback(updateState.error);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [updateState.success, updateState.error]);

  function handleToggleVisibility() {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleProjectVisibility(project.id, !project.is_public);
      if (result.error) {
        setFeedback(result.error);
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
          </div>
          <p className="mt-2 whitespace-pre-line text-sm text-neutral-400">
            {project.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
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
        </div>
      </div>

      {feedback && (
        <p role="status" className="mt-3 text-xs text-emerald-400">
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
          </div>

          <div>
            <label
              htmlFor={`edit-desc-${project.id}`}
              className="block text-xs font-medium text-neutral-300"
            >
              Description
            </label>
            <textarea
              id={`edit-desc-${project.id}`}
              name="description"
              rows={3}
              defaultValue={project.description}
              required
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-sm text-neutral-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
              <input
                type="checkbox"
                name="is_public"
                defaultChecked={project.is_public}
                className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 text-emerald-500"
              />
              <span>Publicly visible (`is_public`)</span>
            </label>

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
