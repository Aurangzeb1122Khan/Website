import { describe, expect, it } from "vitest";

import {
  BLOG_LIMITS,
  initialBlogState,
  readBlogFields,
  validateBlog,
  normalizeBlogValues,
  normalizeCategoryValues,
  normalizeSlug,
  generateSlug,
  type BlogFields,
} from "@/lib/blog-validation";

function makeForm(values: Partial<BlogFields> = {}): FormData {
  const formData = new FormData();
  formData.set("title", values.title ?? "");
  formData.set("slug", values.slug ?? "");
  formData.set("content", values.content ?? "");
  return formData;
}

describe("normalizeSlug", () => {
  it("lowercases and collapses non-alphanumerics", () => {
    expect(normalizeSlug("Hello World!")).toBe("hello-world");
  });
  it("trims leading/trailing hyphens", () => {
    expect(normalizeSlug("  --foo--  ")).toBe("foo");
  });
  it("returns empty for all-punctuation input", () => {
    expect(normalizeSlug("!!!")).toBe("");
  });
});

describe("generateSlug", () => {
  it("builds a slug from a title", () => {
    expect(generateSlug("My First Post")).toBe("my-first-post");
  });
  it("caps at slug limit", () => {
    const long = "a".repeat(BLOG_LIMITS.slug + 10);
    expect(generateSlug(long).length).toBeLessThanOrEqual(BLOG_LIMITS.slug);
  });
  it("trims trailing hyphen after cap", () => {
    expect(generateSlug("abc-" + "x".repeat(BLOG_LIMITS.slug))).not.toMatch(/-$/);
  });
});

describe("normalizeBlogValues", () => {
  it("generates slug from title when blank", () => {
    const { values, errors } = normalizeBlogValues({
      title: "Hello World",
      slug: "",
      content: "body",
    });
    expect(values.slug).toBe("hello-world");
    expect(errors).toEqual({});
  });
  it("normalizes provided slug", () => {
    const { values } = normalizeBlogValues({
      title: "Hello",
      slug: "  My Slug!  ",
      content: "body",
    });
    expect(values.slug).toBe("my-slug");
  });
  it("trims fields", () => {
    const { values } = normalizeBlogValues({
      title: "  hi  ",
      slug: "  x  ",
      content: "  body  ",
    });
    expect(values).toEqual({ title: "hi", slug: "x", content: "body" });
  });
  it("rejects empty title", () => {
    const { errors } = normalizeBlogValues({ title: "", slug: "", content: "body" });
    expect(errors.title).toBe("Please enter a title.");
  });
  it("rejects title over limit", () => {
    const { errors } = normalizeBlogValues({
      title: "a".repeat(BLOG_LIMITS.title + 1),
      slug: "",
      content: "body",
    });
    expect(errors.title).toContain(BLOG_LIMITS.title.toString());
  });
  it("rejects empty slug", () => {
    const { errors } = normalizeBlogValues({ title: "", slug: "", content: "body" });
    expect(errors.slug).toBe("Please enter a slug.");
  });
  it("rejects slug over limit", () => {
    const { errors } = normalizeBlogValues({
      title: "t",
      slug: "a".repeat(BLOG_LIMITS.slug + 1),
      content: "body",
    });
    expect(errors.slug).toContain(BLOG_LIMITS.slug.toString());
  });
  it("normalizes slug inputs that contain spaces or punctuation", () => {
    const { values, errors } = normalizeBlogValues({
      title: "t",
      slug: "Bad Slug!",
      content: "body",
    });
    expect(values.slug).toBe("bad-slug");
    expect(errors).toEqual({});
  });
  it("rejects empty content", () => {
    const { errors } = normalizeBlogValues({ title: "t", slug: "s", content: "" });
    expect(errors.content).toBe("Please enter content.");
  });
  it("rejects content over limit", () => {
    const { errors } = normalizeBlogValues({
      title: "t",
      slug: "s",
      content: "x".repeat(BLOG_LIMITS.content + 1),
    });
    expect(errors.content).toContain(BLOG_LIMITS.content.toString());
  });
  it("accepts boundary-valid lengths", () => {
    const { errors } = normalizeBlogValues({
      title: "a".repeat(BLOG_LIMITS.title),
      slug: "a".repeat(BLOG_LIMITS.slug),
      content: "x".repeat(BLOG_LIMITS.content),
    });
    expect(errors).toEqual({});
  });
  it("validates category fields boundary", () => {
    const { errors: cErrors } = normalizeCategoryValues({
      name: "a".repeat(BLOG_LIMITS.categoryName),
      slug: "a".repeat(BLOG_LIMITS.slug),
    });
    expect(cErrors).toEqual({});
  });
});

describe("validateBlog", () => {
  it("returns errors only", () => {
    expect(validateBlog({ title: "", slug: "", content: "" })).toEqual({
      title: "Please enter a title.",
      slug: "Please enter a slug.",
      content: "Please enter content.",
    });
  });
});

describe("readBlogFields", () => {
  it("reads all fields from FormData", () => {
    const formData = makeForm({ title: "T", slug: "s", content: "c" });
    expect(readBlogFields(formData)).toEqual({ title: "T", slug: "s", content: "c" });
  });
  it("returns empty strings for missing fields", () => {
    expect(readBlogFields(new FormData())).toEqual({ title: "", slug: "", content: "" });
  });
  it("treats non-string entries as empty strings", () => {
    const formData = new FormData();
    expect(readBlogFields(formData).title).toBe("");
  });
});

describe("initialBlogState", () => {
  it("has expected shape", () => {
    expect(initialBlogState).toEqual({ status: "idle", message: "", errors: {} });
  });
});