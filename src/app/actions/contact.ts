"use server";

import { createSupabaseServerClient } from "@/lib/supabase-server";
import {
  readContactFields,
  validateContact,
  type ContactFormState,
} from "@/lib/contact-validation";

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
    const supabase = createSupabaseServerClient();

    // No .select() on purpose: visitors may INSERT but can never READ messages.
    const { error } = await supabase.from("contact_messages").insert({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    });

    if (error) {
      console.error("[submitContact] Supabase error:", error.message);
      return { status: "error", message: FAILURE_MESSAGE, errors: {} };
    }
  } catch (err) {
    console.error("[submitContact] Unexpected error:", err);
    return { status: "error", message: FAILURE_MESSAGE, errors: {} };
  }

  return { status: "success", message: SUCCESS_MESSAGE, errors: {} };
}