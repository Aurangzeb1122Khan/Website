import { beforeEach, describe, expect, it, vi } from "vitest";

import { createPost, updatePost, deletePost, publishPost, unpublishPost } from "@/app/actions/blog";
import { type BlogActionState } from "@/app/actions/blog";
import { type BlogFields, readBlogFields, validateBlog, readCategoryIdsFromForm } from "@/lib/blog-validation";
import { getIpHash } from "@/lib/request-fingerprint";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

vi.mock("@/lib/postgres", () => ({
  pool: { query: vi.fn(), connect: vi.fn() },
}));
vi.mock("@/lib/request-fingerprint");
vi.mock("@/lib/auth");
vi.mock("@/lib/blog-validation");
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const validFields: BlogFields = {
  title: "Hello",
  slug: "hello",
  content: "body",
};

type QueryResult = { rows: Record<string, unknown>[] };

let clientQuery: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.mocked(requireAdmin).mockResolvedValue({ id: "admin-1", email: "a@b.com" } as never);
  vi.mocked(getIpHash).mockResolvedValue("hash");
  vi.mocked(readBlogFields).mockReturnValue(validFields);
  vi.mocked(validateBlog).mockReturnValue({});
  vi.mocked(readCategoryIdsFromForm).mockReturnValue([]);
  vi.mocked(pool.query).mockReset();
  vi.mocked(pool.query).mockResolvedValue({ rows: [] } as never);
  vi.mocked(readCategoryIdsFromForm).mockReturnValue([]);
  clientQuery = vi.fn().mockResolvedValue({ rows: [{ id: 1 }] });
  vi.mocked(pool.query).mockResolvedValueOnce({ rows: [{ id: 1 }] } as never);
  const client = {
    query: clientQuery,
    release: vi.fn(),
  };
  vi.mocked(pool.connect).mockResolvedValue(client as never);
});

describe("createPost", () => {
  it("inserts and returns success", async () => {
    const result = await createPost({ error: null, success: null } as BlogActionState, new FormData());
    expect(result).toEqual({ error: null, success: "Post created." });
  });
  it("returns validation error when invalid", async () => {
    vi.mocked(validateBlog).mockReturnValue({ title: "bad" });
    const result = await createPost({ error: null, success: null } as BlogActionState, new FormData());
    expect(result).toEqual({ error: "Please fix the highlighted fields.", success: null });
  });
  it("returns unique violation message", async () => {
    clientQuery.mockRejectedValueOnce({ code: "23505" });
    const result = await createPost({ error: null, success: null } as BlogActionState, new FormData());
    expect(result).toEqual({ error: "That slug is already in use. Please choose another.", success: null });
  });
  it("returns save failed on other error", async () => {
    clientQuery.mockRejectedValueOnce(new Error("boom"));
    const result = await createPost({ error: null, success: null } as BlogActionState, new FormData());
    expect(result).toEqual({ error: "The change could not be saved. Please try again.", success: null });
  });
});

describe("updatePost", () => {
  it("updates and returns success", async () => {
    const fd = new FormData();
    fd.set("id", "5");
    vi.mocked(readBlogFields).mockReturnValue(validFields);
    clientQuery.mockResolvedValueOnce({ rows: [{ id: 5 }] });
    const result = await updatePost({ error: null, success: null } as BlogActionState, fd);
    expect(result).toEqual({ error: null, success: "Post updated." });
  });
  it("returns missing id error", async () => {
    const fd = new FormData();
    const result = await updatePost({ error: null, success: null } as BlogActionState, fd);
    expect(result).toEqual({ error: "Missing post ID.", success: null });
  });
  it("returns zero rows error", async () => {
    const fd = new FormData();
    fd.set("id", "5");
    clientQuery.mockResolvedValueOnce({ rows: [] });
    const result = await updatePost({ error: null, success: null } as BlogActionState, fd);
    expect(result).toEqual({ error: "The change could not be saved. Please try again.", success: null });
  });
});

describe("deletePost", () => {
  it("deletes and returns success", async () => {
    vi.mocked(pool.query).mockResolvedValueOnce({ rows: [{ id: 3 }] } as never);
    const result = await deletePost(3);
    expect(result).toEqual({ error: null, success: "Post deleted." });
  });
  it("returns invalid id error", async () => {
    const result = await deletePost(0);
    expect(result).toEqual({ error: "Invalid post ID.", success: null });
  });
  it("returns save failed on zero rows", async () => {
    vi.mocked(pool.query).mockResolvedValueOnce({ rows: [] } as never);
    const result = await deletePost(3);
    expect(result).toEqual({ error: "The change could not be saved. Please try again.", success: null });
  });
});

describe("publishPost", () => {
  it("publishes and returns success", async () => {
    vi.mocked(pool.query).mockResolvedValueOnce({ rows: [{ id: 3 }] } as never);
    const result = await publishPost(3);
    expect(result).toEqual({ error: null, success: "Post published." });
  });
  it("returns invalid id", async () => {
    const result = await publishPost(-1);
    expect(result).toEqual({ error: "Invalid post ID.", success: null });
  });
});

describe("unpublishPost", () => {
  it("unpublishes and returns success", async () => {
    vi.mocked(pool.query).mockResolvedValueOnce({ rows: [{ id: 3 }] } as never);
    const result = await unpublishPost(3);
    expect(result).toEqual({ error: null, success: "Post unpublished." });
  });
});