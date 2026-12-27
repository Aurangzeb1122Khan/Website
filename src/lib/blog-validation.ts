export const BLOG_LIMITS = {
  title: 160,
  slug: 120,
  // Matches chk_blog_posts_content_length in migrations/008_blog_schema.sql.
  content: 50000,
  categoryName: 120,
} as const;

export type BlogFields = {
  title: string;
  slug: string;
  content: string;
};

export type CategoryFields = {
  name: string;
  slug: string;
};

/** Normalized values that are safe to write to the database. */
export type BlogValues = {
  title: string;
  slug: string;
  content: string;
};

export type CategoryValues = {
  name: string;
  slug: string;
};

export type BlogErrors = Partial<Record<keyof BlogFields, string>>;
export type CategoryErrors = Partial<Record<keyof CategoryFields, string>>;

export type BlogFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: BlogErrors;
};

export const initialBlogState: BlogFormState = {
  status: "idle",
  message: "",
  errors: {},
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Turns arbitrary text into a URL-safe slug: lowercase, runs of anything that
 * is not a letter or digit become a single hyphen, and leading/trailing
 * hyphens are removed. An all-punctuation input yields "".
 */
export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Builds a slug from a title, capped at BLOG_LIMITS.slug characters. */
export function generateSlug(title: string): string {
  return normalizeSlug(title)
    .slice(0, BLOG_LIMITS.slug)
    .replace(/-+$/, "");
}

/**
 * Trims every field and derives the final slug before validating. A blank
 * slug is generated from the title; a provided slug is normalized (lowercased,
 * non-alphanumerics collapsed to hyphens) so what we validate is what we save.
 */
export function normalizeBlogValues(
  values: BlogFields
): { values: BlogValues; errors: BlogErrors } {
  const title = values.title.trim();
  const content = values.content.trim();
  const providedSlug = normalizeSlug(values.slug);
  const slug = providedSlug || (title ? generateSlug(title) : "");

  const errors: BlogErrors = {};

  if (!title) errors.title = "Please enter a title.";
  else if (title.length > BLOG_LIMITS.title)
    errors.title = `Title must be ${BLOG_LIMITS.title} characters or fewer.`;

  if (!slug) errors.slug = "Please enter a slug.";
  else if (slug.length > BLOG_LIMITS.slug)
    errors.slug = `Slug must be ${BLOG_LIMITS.slug} characters or fewer.`;
  else if (!SLUG_PATTERN.test(slug))
    errors.slug = "Slug may only contain letters, numbers, and hyphens.";

  if (!content) errors.content = "Please enter content.";
  else if (content.length > BLOG_LIMITS.content)
    errors.content = `Content must be ${BLOG_LIMITS.content} characters or fewer.`;

  return { values: { title, slug, content }, errors };
}

export function normalizeCategoryValues(
  values: CategoryFields
): { values: CategoryValues; errors: CategoryErrors } {
  const name = values.name.trim();
  const providedSlug = normalizeSlug(values.slug);
  const slug = providedSlug || (name ? generateSlug(name) : "");

  const errors: CategoryErrors = {};

  if (!name) errors.name = "Please enter a category name.";
  else if (name.length > BLOG_LIMITS.categoryName)
    errors.name = `Category name must be ${BLOG_LIMITS.categoryName} characters or fewer.`;

  if (!slug) errors.slug = "Please enter a slug.";
  else if (slug.length > BLOG_LIMITS.slug)
    errors.slug = `Slug must be ${BLOG_LIMITS.slug} characters or fewer.`;
  else if (!CATEGORY_SLUG_PATTERN.test(slug))
    errors.slug = "Slug may only contain letters, numbers, and hyphens.";

  return { values: { name, slug }, errors };
}

export function validateCategory(values: CategoryFields): CategoryErrors {
  return normalizeCategoryValues(values).errors;
}

export function readCategoryFields(formData: FormData): CategoryFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    name: read("name"),
    slug: read("slug"),
  };
}

export function readCategoryIdsFromForm(formData: FormData): string[] {
  const ids: string[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("category_")) {
      const id = String(value);
      if (id && /^\d+$/.test(id)) ids.push(id);
    }
  }
  return ids;
}

export function extractCategoriesForInsert(
  postId: number,
  formData: FormData
): Array<{ post_id: number; category_id: number }> {
  const ids = readCategoryIdsFromForm(formData);
  if (!ids.length) return [];
  return ids.map((id) => ({ post_id: postId, category_id: Number(id) }));
}

export function extractCategoriesForUpdate(
  postId: number,
  formData: FormData
): Array<{ post_id: number; category_id: number }> {
  return extractCategoriesForInsert(postId, formData);
}

export function validateBlog(values: BlogFields): BlogErrors {
  return normalizeBlogValues(values).errors;
}

export function readBlogFields(formData: FormData): BlogFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    title: read("title"),
    slug: read("slug"),
    content: read("content"),
  };
}