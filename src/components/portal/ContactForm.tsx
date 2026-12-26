"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useReducedMotion } from "motion/react";

import BloomFlower from "@/components/motion/BloomFlower";
import Input, { Textarea } from "@/components/ui/Input";
import { submitContact } from "@/app/actions/contact";
import {
  CONTACT_LIMITS,
  initialContactState,
  readContactFields,
  validateContact,
  type ContactErrors,
} from "@/lib/contact-validation";

export default function ContactForm() {
  const reducedMotion = useReducedMotion();

  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    submitContact,
    initialContactState
  );
  // Store the server state reference alongside client errors so stale client
  // errors automatically disappear as soon as a new server response arrives.
  const [clientErrorState, setClientErrorState] = useState<{
    forState: typeof state;
    errors: ContactErrors;
  } | null>(null);

  const errors =
    clientErrorState && clientErrorState.forState === state
      ? clientErrorState.errors
      : state.errors;

  // Sync DOM resets after the server confirms success.
  useEffect(() => {
    if (state.status !== "success") return;

    formRef.current?.reset();
    const honeypot = formRef.current?.elements.namedItem("website");
    if (honeypot instanceof HTMLInputElement) {
      honeypot.value = "";
    }
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return; // prevents duplicate submissions

    const formData = new FormData(event.currentTarget);
    const found = validateContact(readContactFields(formData));

    if (Object.keys(found).length > 0) {
      setClientErrorState({ forState: state, errors: found });
      const firstInvalid = Object.keys(found)[0];
      const element = formRef.current?.elements.namedItem(firstInvalid);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    setClientErrorState(null);
    startTransition(() => formAction(formData));
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="relative space-y-5"
    >
      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="new-password"
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
          defaultValue=""
        />
      </div>

      <Input
        label="Your Name"
        name="name"
        autoComplete="name"
        maxLength={CONTACT_LIMITS.name}
        placeholder="Enter your full name"
        error={errors.name}
      />

      <Input
        label="Email Address"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={CONTACT_LIMITS.email}
        placeholder="example@email.com"
        error={errors.email}
      />

      <Input
        label="Subject"
        name="subject"
        maxLength={CONTACT_LIMITS.subject}
        placeholder="What would you like to discuss?"
        error={errors.subject}
      />

      <Textarea
        label="Your Message"
        name="message"
        rows={5}
        maxLength={CONTACT_LIMITS.message}
        placeholder="Write your message here..."
        error={errors.message}
      />

      <button
        type="submit"
        disabled={isPending}
        aria-disabled={isPending}
        className="nexus-btn nexus-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Sending..." : "Send Message"}
      </button>

      <div aria-live="polite">
        {state.status === "success" && !isPending && (
          <>
            <BloomFlower reduced={reducedMotion ?? false} />
            <p className="text-sm text-green-600">{state.message}</p>
          </>
        )}
        {state.status === "error" && !isPending && state.message && (
          <p className="text-sm text-red-500">{state.message}</p>
        )}
      </div>
    </form>
  );
}