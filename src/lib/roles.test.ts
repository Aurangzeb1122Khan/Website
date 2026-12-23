import { describe, expect, it } from "vitest";

import { isAdmin } from "@/lib/roles";

describe("isAdmin", () => {
  it("returns true when app_metadata.role is 'admin'", () => {
    const user = { app_metadata: { role: "admin" } } as { app_metadata: { role: string } };
    expect(isAdmin(user)).toBe(true);
  });

  it("returns false for other roles", () => {
    const user = { app_metadata: { role: "user" } } as { app_metadata: { role: string } };
    expect(isAdmin(user)).toBe(false);
  });

  it("returns false for null", () => {
    expect(isAdmin(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isAdmin(undefined)).toBe(false);
  });

  it("returns false when app_metadata is missing", () => {
    const user = {} as unknown as Parameters<typeof isAdmin>[0];
    expect(isAdmin(user)).toBe(false);
  });

  it("returns false when app_metadata is null", () => {
    const user = { app_metadata: null } as unknown as Parameters<typeof isAdmin>[0];
    expect(isAdmin(user)).toBe(false);
  });

  it("does not treat user_metadata.role as admin", () => {
    const user = {
      app_metadata: { role: "user" },
      user_metadata: { role: "admin" },
    } as { app_metadata: { role: string }; user_metadata: { role: string } };
    expect(isAdmin(user)).toBe(false);
  });
});
