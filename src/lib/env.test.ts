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

  it("exposes directUrl when set", () => {
    process.env.DIRECT_URL = "postgres://localhost:5432/db";
    expect(env.directUrl).toBe("postgres://localhost:5432/db");
  });

  it("exposes sessionSecret when set", () => {
    process.env.SESSION_SECRET = "a-session-secret-that-is-at-least-32-chars";
    expect(env.sessionSecret).toBe("a-session-secret-that-is-at-least-32-chars");
  });

  it("throws when rateLimitSecret is missing", () => {
    delete process.env.RATE_LIMIT_SECRET;
    expect(() => env.rateLimitSecret).toThrow("Missing environment variable: RATE_LIMIT_SECRET");
  });

  it("throws when databaseUrl is missing", () => {
    delete process.env.DATABASE_URL;
    expect(() => env.databaseUrl).toThrow("Missing environment variable: DATABASE_URL");
  });

  it("throws when directUrl is missing", () => {
    delete process.env.DIRECT_URL;
    expect(() => env.directUrl).toThrow("Missing environment variable: DIRECT_URL");
  });

  it("throws when sessionSecret is missing", () => {
    delete process.env.SESSION_SECRET;
    expect(() => env.sessionSecret).toThrow("Missing environment variable: SESSION_SECRET");
  });
});