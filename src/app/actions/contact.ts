"use server";

import { pool } from "@/lib/postgres";
import {
  readContactFields,
  validateContact,
  type ContactFormState,
} from "@/lib/contact-validation";
import { getIpHash } from "@/lib/request-fingerprint";
import { checkAndIncrement } from "@/lib/rate-limit";

const SUCCESS_MESSAGE = "Thank you. Your message has been received.";
const FAILURE_MESSAGE =
  "Your message could not be sent right now. Please try again later or email me directly.";
const RATE_LIMIT_MESSAGE =
  "You have sent several messages recently. Please try again later or email me directly.";
const DUPLICATE_MESSAGE =
  "You have already sent a similar message recently. Please try again later or email me directly.";

// Max 5 contact submissions per IP per hour.
const CONTACT_RATE_LIMIT = { maxAttempts: 5, windowMs: 60 * 60 * 1000 };

export async function submitContact(
  _previousState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  // Honeypot: real visitors never see or fill this field. Bots often do.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "success", message: SUCCESS_MESSAGE, errors: {} };
  }

  const values = readContactFields(formData);
  const errors = validateContact(values);

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors,
    };
  }

  const ipHash = await getIpHash();

  // Rate limit: max 5 submissions per IP per hour, in one transaction with advisory lock.
  const rateLimit = await checkAndIncrement({
    keyHash: ipHash,
    maxAttempts: CONTACT_RATE_LIMIT.maxAttempts,
    windowMs: CONTACT_RATE_LIMIT.windowMs,
  });

  if (!rateLimit.allowed) {
    return {
      status: "error",
      message: RATE_LIMIT_MESSAGE,
      errors: {},
    };
  }

  // Duplicate detection: same email + message within 24 hours.
  const duplicateWindow = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const { rows: duplicates } = await pool.query<{ id: number }>(
    `SELECT id FROM contact_messages
     WHERE email = $1 AND message = $2 AND created_at >= $3
     LIMIT 1`,
    [values.email.trim(), values.message.trim(), duplicateWindow]
  );

  if (duplicates.length > 0) {
    return {
      status: "error",
      message: DUPLICATE_MESSAGE,
      errors: {},
    };
  }

  // Insert the contact message.
  let messageId: number | null = null;
  try {
    const { rows } = await pool.query<{ id: number }>(
      `INSERT INTO contact_messages (name, email, subject, message, ip_hash, is_read, email_failed, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, FALSE, NOW())
       RETURNING id`,
      [
        values.name.trim(),
        values.email.trim(),
        values.subject.trim(),
        values.message.trim(),
        ipHash,
      ]
    );

    if (rows.length !== 1) {
      console.error("[submitContact] insert returned no row");
      return {
        status: "error",
        message: FAILURE_MESSAGE,
        errors: {},
      };
    }
    messageId = rows[0].id;
  } catch (err) {
    console.error("[submitContact] insert failed:", err);
    return {
      status: "error",
      message: FAILURE_MESSAGE,
      errors: {},
    };
  }

  // Best-effort email notification. DB insert is authoritative; email failure
  // is recorded but does not fail the submission. Visitor email goes in
  // Reply-To only — never in From or body beyond what they typed.
  try {
    const { sendContactEmail } = await import("@/lib/email");
    await sendContactEmail({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    });
  } catch (err) {
    console.error("[submitContact] email failed:", err);
    if (messageId !== null) {
      try {
        await pool.query(
          `UPDATE contact_messages SET email_failed = TRUE WHERE id = $1`,
          [messageId]
        );
      } catch (updateErr) {
        console.error("[submitContact] failed to mark email_failed:", updateErr);
      }
    }
  }

  return { status: "success", message: SUCCESS_MESSAGE, errors: {} };
}
