import { beforeEach, describe, expect, it, vi } from "vitest";

import { reorderCvItems } from "@/app/actions/cv-items";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

vi.mock("@/lib/postgres", () => ({
  pool: { query: vi.fn(), connect: vi.fn() },
}));
vi.mock("@/lib/auth");
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

let clientQuery: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.mocked(requireAdmin).mockResolvedValue({ id: "admin-1", email: "a@b.com" } as never);
  clientQuery = vi.fn();
  const client = { query: clientQuery, release: vi.fn() };
  vi.mocked(pool.connect).mockResolvedValue(client as never);
});

describe("reorderCvItems", () => {
  it("rejects empty ids", async () => {
    const res = await reorderCvItems("experience", []);
    expect(res).toEqual({ error: "Invalid reorder request.", success: null });
  });
  it("rejects missing section", async () => {
    const res = await reorderCvItems("", [1, 2]);
    expect(res).toEqual({ error: "Invalid reorder request.", success: null });
  });
  it("rejects duplicate ids", async () => {
    const res = await reorderCvItems("experience", [1, 1]);
    expect(res).toEqual({ error: "Invalid reorder request.", success: null });
  });
  it("rejects foreign ids (not in section)", async () => {
    clientQuery
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] }) // SELECT existing
      .mockResolvedValueOnce({ rows: [] }); // ROLLBACK
    const res = await reorderCvItems("experience", [1, 999]);
    expect(res).toEqual({ error: "Invalid reorder request.", success: null });
  });
  it("rejects missing ids (count mismatch)", async () => {
    clientQuery
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] }); // SELECT existing
    const res = await reorderCvItems("experience", [1]);
    expect(res).toEqual({ error: "Invalid reorder request.", success: null });
  });
  it("succeeds with exact matching ids", async () => {
    clientQuery
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] }) // SELECT existing
      .mockResolvedValueOnce({ rowCount: 1 }) // UPDATE 1
      .mockResolvedValueOnce({ rowCount: 1 }) // UPDATE 2
      .mockResolvedValueOnce({ rows: [] }); // COMMIT
    const res = await reorderCvItems("experience", [2, 1]);
    expect(res).toEqual({ error: null, success: "Order saved." });
  });
  it("returns save failed on db error", async () => {
    clientQuery
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 1 }] }) // SELECT existing
      .mockRejectedValueOnce(new Error("boom")); // UPDATE
    const res = await reorderCvItems("experience", [1]);
    expect(res).toEqual({ error: "The change could not be saved. Please try again.", success: null });
  });
});
