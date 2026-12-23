import { describe, expect, it } from "vitest";

import { hmacHex, lower } from "@/lib/request-fingerprint";

describe("hmacHex", () => {
  it("produces a 64-character lowercase hex digest", () => {
    const digest = hmacHex("secret-key-that-is-at-least-32-chars", "ip:1.2.3.4");
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is deterministic", () => {
    const a = hmacHex("secret-key-that-is-at-least-32-chars", "ip:1.2.3.4");
    const b = hmacHex("secret-key-that-is-at-least-32-chars", "ip:1.2.3.4");
    expect(a).toBe(b);
  });

  it("is sensitive to input changes", () => {
    const a = hmacHex("secret-key-that-is-at-least-32-chars", "ip:1.2.3.4");
    const b = hmacHex("secret-key-that-is-at-least-32-chars", "ip:1.2.3.5");
    expect(a).not.toBe(b);
  });
});

describe("lower", () => {
  it("trims and lowercases", () => {
    expect(lower("  Ada@Example.COM  ")).toBe("ada@example.com");
    expect(lower("")).toBe("");
    expect(lower("   ")).toBe("");
  });
});
