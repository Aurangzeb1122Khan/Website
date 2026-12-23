import { afterEach, describe, expect, it } from "vitest";

import { env } from "@/lib/env";

describe("env", () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("exposes supabaseUrl when set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    expect(env.supabaseUrl).toBe("https://example.supabase.co");
  });

  it("exposes supabasePublishableKey when set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pub-key";
    expect(env.supabasePublishableKey).toBe("pub-key");
  });

  it("exposes rateLimitSecret when set", () => {
    process.env.RATE_LIMIT_SECRET = "a-secret-key-that-is-at-least-32-chars";
    expect(env.rateLimitSecret).toBe("a-secret-key-that-is-at-least-32-chars");
  });

  it("throws when supabaseUrl is missing", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    expect(() => env.supabaseUrl).toThrow("Missing environment variable: NEXT_PUBLIC_SUPABASE_URL");
  });

  it("throws when supabasePublishableKey is missing", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    expect(() => env.supabasePublishableKey).toThrow(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    );
  });

  it("throws when rateLimitSecret is missing", () => {
    delete process.env.RATE_LIMIT_SECRET;
    expect(() => env.rateLimitSecret).toThrow("Missing environment variable: RATE_LIMIT_SECRET");
  });
});
