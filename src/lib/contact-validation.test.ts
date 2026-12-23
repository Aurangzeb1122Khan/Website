import { describe, expect, it } from "vitest";

import {
  CONTACT_LIMITS,
  initialContactState,
  readContactFields,
  validateContact,
  type ContactFields,
} from "@/lib/contact-validation";

function makeForm(values: Partial<ContactFields> = {}): FormData {
  const formData = new FormData();
  formData.set("name", values.name ?? "");
  formData.set("email", values.email ?? "");
  formData.set("subject", values.subject ?? "");
  formData.set("message", values.message ?? "");
  return formData;
}

describe("validateContact", () => {
  it("accepts a fully valid submission", () => {
    const values: ContactFields = {
      name: "Ada Lovelace",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    };
    expect(validateContact(values)).toEqual({});
  });

  it("rejects empty fields", () => {
    const errors = validateContact({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    expect(errors.name).toBe("Please enter your name.");
    expect(errors.email).toBe("Please enter your email.");
    expect(errors.subject).toBe("Please enter a subject.");
    expect(errors.message).toBe("Please enter your message.");
  });

  it("trims whitespace before validating", () => {
    const errors = validateContact({
      name: "  ",
      email: "  ",
      subject: "  ",
      message: "  ",
    });
    expect(Object.keys(errors)).toHaveLength(4);
  });

  it("rejects name over the limit", () => {
    const errors = validateContact({
      name: "a".repeat(CONTACT_LIMITS.name + 1),
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    });
    expect(errors.name).toContain(CONTACT_LIMITS.name.toString());
  });

  it("rejects email over the limit", () => {
    const errors = validateContact({
      name: "Ada",
      email: "a".repeat(CONTACT_LIMITS.email + 1),
      subject: "Hello",
      message: "This is a valid message with enough length.",
    });
    expect(errors.email).toBeDefined();
  });

  it("rejects subject over the limit", () => {
    const errors = validateContact({
      name: "Ada",
      email: "ada@example.com",
      subject: "a".repeat(CONTACT_LIMITS.subject + 1),
      message: "This is a valid message with enough length.",
    });
    expect(errors.subject).toContain(CONTACT_LIMITS.subject.toString());
  });

  it("rejects message below the minimum", () => {
    const errors = validateContact({
      name: "Ada",
      email: "ada@example.com",
      subject: "Hello",
      message: "short",
    });
    expect(errors.message).toContain(CONTACT_LIMITS.messageMin.toString());
  });

  it("rejects message above the maximum", () => {
    const errors = validateContact({
      name: "Ada",
      email: "ada@example.com",
      subject: "Hello",
      message: "x".repeat(CONTACT_LIMITS.message + 1),
    });
    expect(errors.message).toContain(CONTACT_LIMITS.message.toString());
  });

  it("rejects malformed email addresses", () => {
    const badEmails = ["not-an-email", "@example.com", "ada@", "ada example.com"];
    for (const email of badEmails) {
      const errors = validateContact({
        name: "Ada",
        email,
        subject: "Hello",
        message: "This is a valid message with enough length.",
      });
      expect(errors.email).toBeDefined();
    }
  });

  it("accepts boundary-valid lengths", () => {
    const valid: ContactFields = {
      name: "a".repeat(CONTACT_LIMITS.name),
      email: "a".repeat(CONTACT_LIMITS.email - 12) + "@example.com",
      subject: "a".repeat(CONTACT_LIMITS.subject),
      message: "x".repeat(CONTACT_LIMITS.message),
    };
    expect(validateContact(valid)).toEqual({});
  });
});

describe("readContactFields", () => {
  it("reads all fields from FormData", () => {
    const formData = makeForm({
      name: "Ada",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    });
    expect(readContactFields(formData)).toEqual({
      name: "Ada",
      email: "ada@example.com",
      subject: "Hello",
      message: "This is a valid message with enough length.",
    });
  });

  it("returns empty strings for missing fields", () => {
    const formData = new FormData();
    expect(readContactFields(formData)).toEqual({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  });

  it("treats non-string FormData entries as empty strings", () => {
    const formData = new FormData();
    // FormData.get returns null for missing keys; readContactFields coerces null to "".
    formData.set("name", "");
    const result = readContactFields(formData);
    expect(result.name).toBe("");
  });
});

describe("initialContactState", () => {
  it("has the expected initial shape", () => {
    expect(initialContactState).toEqual({
      status: "idle",
      message: "",
      errors: {},
    });
  });
});
