// TODO(me): Set CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, RESEND_API_KEY (or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS) in .env.local.
// Email adapter for contact notifications. Reads SMTP/Resend config from
// environment. If no provider is configured, throws so the caller records
// email_failed without failing the submission.

interface ContactEmailInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function sendContactEmail(input: ContactEmailInput): Promise<void> {
  const to = process.env.CONTACT_TO_EMAIL;
  if (!to) throw new Error("CONTACT_TO_EMAIL not configured");

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "noreply@example.com",
        to,
        reply_to: input.email,
        subject: input.subject || `Contact from ${input.name}`,
        text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
      }),
    });
    if (!res.ok) throw new Error(`Resend returned ${res.status}`);
    return;
  }

  const smtpHost = process.env.SMTP_HOST;
  if (smtpHost) {
    // SMTP path requires nodemailer which is not installed in this repo.
    // Use Resend (RESEND_API_KEY) instead, or install nodemailer manually.
    throw new Error("SMTP requires nodemailer (not installed). Use Resend or install nodemailer.");
  }

  throw new Error("No email provider configured");
}
