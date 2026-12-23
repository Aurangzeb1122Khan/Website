import { describe, expect, it, vi } from "vitest";

import { submitContact } from "@/app/actions/contact";
import { type ContactFields, type ContactFormState, readContactFields, validateContact } from "@/lib/contact-validation";
import { getIpHash } from "@/lib/request-fingerprint";
import { createSupabaseServiceClient } from "@/lib/supabase-service";

vi.mock("@/lib/supabase-service");
vi.mock("@/lib/request-fingerprint");
vi.mock("@/lib/contact-validation");

describe("submitContact action", () => {
  it("calls submit_contact_message_v2 with correct parameters", async () => {
    const mockResult = "ok";
    const mockError = null;

    const mockRpc = vi.fn().mockResolvedValue({ data: mockResult, error: mockError });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(mockRpc).toHaveBeenCalledWith("submit_contact_message_v2", {
      p_name: "Ada Lovelace",
      p_email: "ada@example.com",
      p_subject: "Hello",
      p_message: "This is a valid message with enough length.",
      p_ip_hash: "0000000000000000000000000000000000000000000000000000000000000000",
    });

    expect(result).toEqual({
      status: "success",
      message: "Thank you. Your message has been received.",
      errors: {},
    });
  });

  it("returns rate_limited error from v2 RPC", async () => {
    const mockResult = "rate_limited";
    const mockError = null;

    const mockRpc = vi.fn().mockResolvedValue({ data: mockResult, error: mockError });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "You have sent several messages recently. Please try again later or email me directly.",
      errors: {},
    });
  });

  it("returns duplicate error from v2 RPC", async () => {
    const mockResult = "duplicate";
    const mockError = null;

    const mockRpc = vi.fn().mockResolvedValue({ data: mockResult, error: mockError });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "You have sent several messages recently. Please try again later or email me directly.",
      errors: {},
    });
  });

  it("handles invalid RPC result gracefully", async () => {
    const mockResult = "invalid";
    const mockError = null;

    const mockRpc = vi.fn().mockResolvedValue({ data: mockResult, error: mockError });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "Your message could not be sent right now. Please try again later or email me directly.",
      errors: {},
    });
  });

  it("returns error state when RPC fails", async () => {
    const mockError = new Error("Rate limit exceeded");

    const mockRpc = vi.fn().mockRejectedValue(mockError);
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, new FormData());

    expect(result).toEqual({
      status: "error",
      message: "Your message could not be sent right now. Please try again later or email me directly.",
      errors: {},
    });
  });

  it("trims whitespace from form values before calling RPC", async () => {
    const mockResult = "ok";
    const mockError = null;

    const mockRpc = vi.fn().mockResolvedValue({ data: mockResult, error: mockError });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const formData = new FormData();
    formData.set("name", "  Ada Lovelace  ");
    formData.set("email", "  ada@example.com  ");
    formData.set("subject", "  Hello  ");
    formData.set("message", "  This is a valid message with enough length.  ");

    await submitContact({ status: "idle" } as ContactFormState, formData);

    expect(mockRpc).toHaveBeenCalledWith("submit_contact_message_v2", {
      p_name: "Ada Lovelace",
      p_email: "ada@example.com",
      p_subject: "Hello",
      p_message: "This is a valid message with enough length.",
      p_ip_hash: "0000000000000000000000000000000000000000000000000000000000000000",
    });
  });

  it("returns error state when honeypot is filled", async () => {
    const formData = new FormData();
    formData.set("website", "https://example.com");

    const mockRpc = vi.fn();
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
    vi.mocked(readContactFields).mockReturnValue({
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    } as ContactFields);
    vi.mocked(validateContact).mockReturnValue({});

    const result = await submitContact({ status: "idle" } as ContactFormState, formData);

    expect(result).toEqual({
      status: "success",
      message: "Thank you. Your message has been received.",
      errors: {},
    });

    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns error state when validation fails", async () => {
    const mockRpc = vi.fn();
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ rpc: mockRpc } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    vi.mocked(getIpHash).mockResolvedValue("0000000000000000000000000000000000000000000000000000000000000000");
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

    expect(mockRpc).not.toHaveBeenCalled();
  });
});
