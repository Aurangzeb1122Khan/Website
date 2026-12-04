export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  messageMin: 10,
  message: 5000,
} as const;

export type ContactFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: ContactErrors;
};

export const initialContactState: ContactFormState = {
  status: "idle",
  message: "",
  errors: {},
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Runs in the browser (instant feedback) AND on the server (the one that counts). */
export function validateContact(values: ContactFields): ContactErrors {
  const errors: ContactErrors = {};

  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) errors.name = "Please enter your name.";
  else if (name.length > CONTACT_LIMITS.name)
    errors.name = `Name must be ${CONTACT_LIMITS.name} characters or fewer.`;

  if (!email) errors.email = "Please enter your email.";
  else if (email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(email))
    errors.email = "Please enter a valid email address.";

  if (!subject) errors.subject = "Please enter a subject.";
  else if (subject.length > CONTACT_LIMITS.subject)
    errors.subject = `Subject must be ${CONTACT_LIMITS.subject} characters or fewer.`;

  if (!message) errors.message = "Please enter your message.";
  else if (message.length < CONTACT_LIMITS.messageMin)
    errors.message = `Message must contain at least ${CONTACT_LIMITS.messageMin} characters.`;
  else if (message.length > CONTACT_LIMITS.message)
    errors.message = `Message must be ${CONTACT_LIMITS.message} characters or fewer.`;

  return errors;
}

export function readContactFields(formData: FormData): ContactFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  return {
    name: read("name"),
    email: read("email"),
    subject: read("subject"),
    message: read("message"),
  };
}