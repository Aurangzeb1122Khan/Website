import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pool } from "@/lib/postgres";
import { isAdmin } from "@/lib/roles";

vi.mock("@/lib/postgres", () => ({
  pool: { query: vi.fn() },
}));

describe("isAdmin", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, DATABASE_URL: "postgres://localhost:5432/db" };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  function mockQuery(role: string | null): void {
    const rows: { role: string }[] = role === null ? [] : [{ role }];
    vi.mocked(pool.query).mockImplementationOnce(async () => ({
      command: "SELECT",
      rowCount: rows.length,
      oid: 0,
      rows,
      fields: [],
    }));
  }

  it("returns true when admin_users.role is 'admin'", async () => {
    mockQuery("admin");
    expect(await isAdmin("user-1")).toBe(true);
  });

  it("returns false for other roles", async () => {
    mockQuery("user");
    expect(await isAdmin("user-1")).toBe(false);
  });

  it("returns false for null", async () => {
    expect(await isAdmin(null)).toBe(false);
  });

  it("returns false for undefined", async () => {
    expect(await isAdmin(undefined)).toBe(false);
  });

  it("returns false when no row found", async () => {
    mockQuery(null);
    expect(await isAdmin("user-1")).toBe(false);
  });
});
