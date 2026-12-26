import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/postgres", () => ({ pool: { query: vi.fn(), connect: vi.fn() } }));

import { hashToLockKey } from "@/lib/rate-limit";

const INT4_MIN = -2147483648;
const INT4_MAX = 2147483647;

describe("hashToLockKey", () => {
  it("maps the zero hash to zero", () => {
    expect(hashToLockKey("0".repeat(64))).toBe(0);
  });

  it("stays within the signed int4 range for every input", () => {
    for (let i = 0; i < 500; i++) {
      // Mix leading zeros and high-bit values, the two extremes that used
      // to overflow PostgreSQL integer.
      const hex = i % 2 === 0 ? i.toString(16).padStart(8, "0") : "f".repeat(8);
      const key = hashToLockKey(hex);
      expect(Number.isInteger(key)).toBe(true);
      expect(key).toBeGreaterThanOrEqual(INT4_MIN);
      expect(key).toBeLessThanOrEqual(INT4_MAX);
    }
  });

  it("keeps high-bit keys negative instead of overflowing to unsigned", () => {
    // 0x80000000 has the sign bit set; `>>> 0` would yield 2147483648,
    // which is out of range for PostgreSQL integer.
    expect(hashToLockKey("8000000000000000000000000000000000000000000000000000000000000000"))
      .toBe(INT4_MIN);
    expect(hashToLockKey("ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"))
      .toBe(-1);
  });

  it("is stable for the same input", () => {
    const hash = "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789";
    expect(hashToLockKey(hash)).toBe(hashToLockKey(hash));
  });
});