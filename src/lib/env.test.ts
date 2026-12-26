import { afterEach, describe, expect, it } from "vitest";

import { env } from "@/lib/env";

describe("env", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("exposes rateLimitSecret when set", () => {
    process.env.RATE_LIMIT_SECRET = "a-secret-key-that-is-at-least-32-chars";
    expect(env.rateLimitSecret).toBe("a-secret-key-that-is-at-least-32-chars");
  });

  it("exposes databaseUrl when set", () => {
    process.env.DATABASE_URL = "postgres://localhost:5432/db";
    expect(env.databaseUrl).toBe("postgres://localhost:5432/db");
  });

  it("throws when rateLimitSecret is missing", () => {
    delete process.env.RATE_LIMIT_SECRET;
    expect(() => env.rateLimitSecret).toThrow("Missing environment variable: RATE_LIMIT_SECRET");
  });

  it("throws when databaseUrl is missing", () => {
    delete process.env.DATABASE_URL;
    expect(() => env.databaseUrl).toThrow("Missing environment variable: DATABASE_URL");
  });
});