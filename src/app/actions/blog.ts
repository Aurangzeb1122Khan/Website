"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { checkAndIncrement } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request-fingerprint";
import { pool } from "@/lib/postgres";
import {
  readBlogFields,
  validateBlog,
  readCategoryIdsFromForm,
  type BlogFields,
} from "@/lib/blog-validation";

export type BlogActionState = {
  error: string | null;
  success: string | null;
};

const SAVE_FAILED = "The change could not be saved. Please try again.";
const RATE_LIMIT_MESSAGE =
  "Too many blog changes were made recently. Please try again later.";

// Admin writes only, but keep the same abuse guard as the public contact form:
// max 20 writes per IP per hour.
const BLOG_RATE_LIMIT = { maxAttempts: 20, windowMs: 60 * 60 * 1000 };

function revalidateBlogPaths() {
  revalidatePath("/admin/blog");
  revalidatePath("/admin");
  revalidatePath("/blog");
  // Dynamic segment: the type argument is required.
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/blog", "page");
}

function parseId(value: unknown): number | null {
  const id = Number(String(value ?? "").trim());
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function isUniqueViolation(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === "23505";
}

async function allowBlogWrite(): Promise<boolean> {
  const ipHash = await getIpHash();
  const rateLimit = await checkAndIncrement({
    keyHash: ipHash,
    maxAttempts: BLOG_RATE_LIMIT.maxAttempts,
    windowMs: BLOG_RATE_LIMIT.windowMs,
  });
  return rateLimit.allowed;
}

/** Writes a blog post, keyed by title, slug and content only. */
export async function createPost(
  _prevState: BlogActionState,
  formData: FormData
): Promise<BlogActionState> {
  const admin = await requireAdmin();

  const values: BlogFields = readBlogFields(formData);
  const errors = validateBlog(values);

  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const categoryIds = readCategoryIdsFromForm(formData);
  const categoryErrors = categoryIds.filter((id) => !/^\d+$/.test(id));
  if (categoryErrors.length > 0) {
    return { error: `Invalid category IDs: ${categoryErrors.join(", ")}`, success: null };
  }

  if (categoryIds.length > 0) {
    const placeholders = categoryIds.map((_, i) => `$${i + 1}`).join(", ");
    const { rows } = await pool.query<{ id: number }>(
      `SELECT id FROM blog_categories WHERE id IN (${placeholders})`,
      categoryIds.map(Number)
    );
    if (rows.length !== categoryIds.length) {
      return { error: "One or more categories do not exist.", success: null };
    }
  }

  if (!(await allowBlogWrite())) {
    return { error: RATE_LIMIT_MESSAGE, success: null };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: postRows } = await client.query<{ id: number }>(
      `INSERT INTO blog_posts (title, slug, content, author_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [values.title, values.slug, values.content, admin.id]
    );

    const postId = postRows[0].id;
    if (!postId) {
      console.error("[createPost] no post id returned");
      throw new Error("No post id");
    }

    if (categoryIds.length > 0) {
      const inserts = categoryIds.map((catId) => [
        postId,
        Number(catId),
      ]);
      const valuesList = inserts.flat();
      const placeholders = inserts
        .map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`)
        .join(", ");
      await client.query(
        `INSERT INTO blog_post_categories (post_id, category_id) VALUES ${placeholders}`,
        valuesList
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[createPost] failed:", err);
    return {
      error: isUniqueViolation(err)
        ? "That slug is already in use. Please choose another."
        : SAVE_FAILED,
      success: null,
    };
  } finally {
    client.release();
  }

  revalidateBlogPaths();
  return { error: null, success: "Post created." };
}

export async function updatePost(
  _prevState: BlogActionState,
  formData: FormData
): Promise<BlogActionState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  const values: BlogFields = readBlogFields(formData);
  const errors = validateBlog(values);

  if (!id) return { error: "Missing post ID.", success: null };
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const categoryIds = readCategoryIdsFromForm(formData);
  const categoryErrors = [];
  for (const idStr of categoryIds) {
    if (!/^\d+$/.test(idStr)) {
      categoryErrors.push(`Invalid category ID: ${idStr}`);
    }
  }
  if (categoryErrors.length > 0) {
    return { error: categoryErrors.join(" "), success: null };
  }

  if (!(await allowBlogWrite())) {
    return { error: RATE_LIMIT_MESSAGE, success: null };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const updateCols: string[] = [];
    const updateParams: unknown[] = [];
    let param = 1;

    const add = (col: string, value: unknown) => {
      updateCols.push(`${col} = $${param++}`);
      updateParams.push(value);
    };

    add("title", values.title);
    add("slug", values.slug);
    add("content", values.content);
    updateCols.push("updated_at = NOW()");

    updateParams.push(id);

    const { rows } = await client.query<{ id: number }>(
      `UPDATE blog_posts SET ${updateCols.join(", ")} WHERE id = $${param} RETURNING id`,
      updateParams
    );

    if (rows.length !== 1) {
      console.error("[updatePost] 0 rows changed for id", id);
      throw new Error("No rows changed");
    }

    // Replace all categories for this post with the new set
    await client.query(
      `DELETE FROM blog_post_categories WHERE post_id = $1`,
      [id]
    );
    if (categoryIds.length > 0) {
      const inserts = categoryIds.map((catId) => [
        id,
        Number(catId),
      ]);
      const valuesList = inserts.flat();
      const placeholders = inserts
        .map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`)
        .join(", ");
      await client.query(
        `INSERT INTO blog_post_categories (post_id, category_id) VALUES ${placeholders}`,
        valuesList
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("[updatePost] failed:", err);
    return {
      error: isUniqueViolation(err)
        ? "That slug is already in use. Please choose another."
        : SAVE_FAILED,
      success: null,
    };
  } finally {
    client.release();
  }

  revalidateBlogPaths();
  return { error: null, success: "Post updated." };
}

export async function deletePost(postId: string | number): Promise<BlogActionState> {
  await requireAdmin();

  const id = parseId(postId);
  if (!id) {
    return { error: "Invalid post ID.", success: null };
  }

  if (!(await allowBlogWrite())) {
    return { error: RATE_LIMIT_MESSAGE, success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `DELETE FROM blog_posts WHERE id = $1 RETURNING id`,
      [id]
    );

    if (rows.length !== 1) {
      console.error("[deletePost] 0 rows deleted for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[deletePost] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateBlogPaths();
  return { error: null, success: "Post deleted." };
}

export async function publishPost(postId: string | number): Promise<BlogActionState> {
  await requireAdmin();

  const id = parseId(postId);
  if (!id) {
    return { error: "Invalid post ID.", success: null };
  }

  if (!(await allowBlogWrite())) {
    return { error: RATE_LIMIT_MESSAGE, success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `UPDATE blog_posts SET published_at = NOW(), updated_at = NOW()
       WHERE id = $1 RETURNING id`,
      [id]
    );

    if (rows.length !== 1) {
      console.error("[publishPost] 0 rows updated for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[publishPost] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateBlogPaths();
  return { error: null, success: "Post published." };
}

export async function unpublishPost(postId: string | number): Promise<BlogActionState> {
  await requireAdmin();

  const id = parseId(postId);
  if (!id) {
    return { error: "Invalid post ID.", success: null };
  }

  if (!(await allowBlogWrite())) {
    return { error: RATE_LIMIT_MESSAGE, success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `UPDATE blog_posts SET published_at = NULL, updated_at = NOW()
       WHERE id = $1 RETURNING id`,
      [id]
    );

    if (rows.length !== 1) {
      console.error("[unpublishPost] 0 rows updated for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[unpublishPost] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateBlogPaths();
  return { error: null, success: "Post unpublished." };
}