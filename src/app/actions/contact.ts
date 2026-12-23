"use server";

import { createSupabaseServiceClient } from "@/lib/supabase-service";
import {
  readContactFields,
  validateContact,
  type ContactFormState,
} from "@/lib/contact-validation";
import { getIpHash } from "@/lib/request-fingerprint";

const SUCCESS_MESSAGE = "Thank you. Your message has been received.";
const FAILURE_MESSAGE =
  "Your message could not be sent right now. Please try again later or email me directly.";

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

  try {
    const supabase = createSupabaseServiceClient();

    // Get IP hash for rate limiting
    const ipHash = await getIpHash();

    const { data: result, error } = await supabase.rpc("submit_contact_message_v2", {
      p_name: values.name.trim(),
      p_email: values.email.trim(),
      p_subject: values.subject.trim(),
      p_message: values.message.trim(),
      p_ip_hash: ipHash,
    });

    if (error) {
      console.error("[submitContact] Supabase error:", error.message);
      return {
        status: "error",
        message: FAILURE_MESSAGE,
        errors: {},
      };
    }

    switch (result) {
      case "ok":
        return { status: "success", message: SUCCESS_MESSAGE, errors: {} };
      case "rate_limited":
      case "duplicate":
        return {
          status: "error",
          message:
            "You have sent several messages recently. Please try again later or email me directly.",
          errors: {},
        };
      default:
        console.error("[submitContact] RPC returned invalid:", result);
        return {
          status: "error",
          message: FAILURE_MESSAGE,
          errors: {},
        };
    }
  } catch (err) {
    console.error("[submitContact] Unexpected error:", err);
    return {
      status: "error",
      message: FAILURE_MESSAGE,
      errors: {},
    };
  }

  return { status: "success", message: SUCCESS_MESSAGE, errors: {} };
}