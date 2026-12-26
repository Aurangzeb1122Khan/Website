import { beforeEach, describe, expect, it, vi } from "vitest";

import { submitContact } from "@/app/actions/contact";
import { type ContactFields, type ContactFormState, readContactFields, validateContact } from "@/lib/contact-validation";
import { getIpHash } from "@/lib/request-fingerprint";
import { pool } from "@/lib/postgres";

vi.mock("@/lib/postgres", () => ({
  pool: { query: vi.fn(), connect: vi.fn() },
}));

vi.mock("@/lib/request-fingerprint");
vi.mock("@/lib/contact-validation");

/** Query result shape used by submitContact's SELECT/INSERT calls. */
type QueryResult = { rows: Record<string, unknown>[] };

function mockQuery(...results: QueryResult[]): void {
  for (const result of results) {
    vi.mocked(pool.query).mockResolvedValueOnce(result as never);
  }
}

describe("submitContact action", () => {
  const validFields: ContactFields = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    subject: "Hello",
    message: "This is a valid message with enough length.",
  };

  const allowRateLimit: { allowed: boolean; failedCount?: number; blocked?: boolean } = {
    allowed: true,
  };

  beforeEach(() => {
    allowRateLimit.allowed = true;
    allowRateLimit.failedCount = undefined;
    allowRateLimit.blocked = undefined;
    vi.mocked(getIpHash).mockResolvedValue(
      "0000000000000000000000000000000000000000000000000000000000000000"
    );
    vi.mocked(readContactFields).mockReturnValue(validFields);
    vi.mocked(validateContact).mockReturnValue({});
    vi.mocked(pool.query).mockReset();
    vi.mocked(pool.query).mockResolvedValue({ rows: [] } as never);

    // checkAndIncrement opens a transaction client: BEGIN, advisory lock, a stale
    // cleanup DELETE, a SELECT on login_attempts, then COMMIT. Default it to allow.
    const client = {
      query: vi.fn().mockImplementation(async (sql: string) => {
        if (sql.includes("login_attempts")) {
          return {
            rows: [
              {
                failed_count: allowRateLimit.allowed ? 0 : (allowRateLimit.failedCount ?? 5),
                blocked: allowRateLimit.blocked ?? false,
              },
            ],
          };
        }
        return { rows: [] };
      }),
      release: vi.fn(),
    };
    vi.mocked(pool.connect).mockResolvedValue(client as never);
  });

  it("inserts the message into contact_messages with correct parameters", async () => {
    mockQuery({ rows: [] }, { rows: [{ id: 1 }] }); // duplicate check, then insert

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(pool.query).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("SELECT id FROM contact_messages"),
      ["ada@example.com", "This is a valid message with enough length.", expect.any(Date)]
    );

    expect(pool.query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("INSERT INTO contact_messages"),
      [
        "Ada Lovelace",
        "ada@example.com",
        "Hello",
        "This is a valid message with enough length.",
        "0000000000000000000000000000000000000000000000000000000000000000",
      ]
    );

    expect(result).toEqual({
      status: "success",
      message: "Thank you. Your message has been received.",
      errors: {},
    });
  });

  it("returns rate_limited error and does not insert", async () => {
    allowRateLimit.allowed = false;

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "You have sent several messages recently. Please try again later or email me directly.",
      errors: {},
    });

    // The duplicate check and insert should never run.
    expect(pool.query).not.toHaveBeenCalled();
  });

  it("returns duplicate error when a prior message exists", async () => {
    mockQuery({ rows: [{ id: 1 }] });

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "You have already sent a similar message recently. Please try again later or email me directly.",
      errors: {},
    });

    // Only the duplicate SELECT should run, no insert.
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  it("handles insert failure gracefully", async () => {
    mockQuery({ rows: [] });
    vi.mocked(pool.query).mockRejectedValueOnce(new Error("insert failed"));

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "Your message could not be sent right now. Please try again later or email me directly.",
      errors: {},
    });
  });

  it("trims whitespace from form values before inserting", async () => {
    mockQuery({ rows: [] }, { rows: [{ id: 1 }] });

    const formData = new FormData();
    formData.set("name", "  Ada Lovelace  ");
    formData.set("email", "  ada@example.com  ");
    formData.set("subject", "  Hello  ");
    formData.set("message", "  This is a valid message with enough length.  ");

    await submitContact({ status: "idle" } as ContactFormState, formData);

    expect(pool.query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("INSERT INTO contact_messages"),
      [
        "Ada Lovelace",
        "ada@example.com",
        "Hello",
        "This is a valid message with enough length.",
        "0000000000000000000000000000000000000000000000000000000000000000",
      ]
    );
  });

  it("returns success and does not insert when honeypot is filled", async () => {
    const formData = new FormData();
    formData.set("website", "https://example.com");

    const result = await submitContact({ status: "idle" } as ContactFormState, formData);

    expect(result).toEqual({
      status: "success",
      message: "Thank you. Your message has been received.",
      errors: {},
    });

    expect(pool.query).not.toHaveBeenCalled();
  });

  it("returns error state when validation fails", async () => {
    vi.mocked(readContactFields).mockReturnValue({
      name: "",
      email: "",
      subject: "",
      message: "",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({
      name: "Please enter your name.",
      email: "Please enter your email.",
      subject: "Please enter a subject.",
      message: "Please enter your message.",
    });

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "Please fix the highlighted fields.",
      errors: {
        name: "Please enter your name.",
        email: "Please enter your email.",
        subject: "Please enter a subject.",
        message: "Please enter your message.",
      },
    });

    expect(pool.query).not.toHaveBeenCalled();
  });
});
