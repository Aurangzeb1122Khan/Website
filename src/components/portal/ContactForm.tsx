
"use client";

import { useState, type FormEvent } from "react";
import Input from "@/components/ui/Input";

type FormData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);

  function handleChange(
    field: keyof FormData,
    value: string
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setSuccess(false);
  }

  function validateForm(): FormErrors {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your name.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Please enter a subject.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must contain at least 10 characters.";
    }

    return newErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateForm();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSuccess(true);
      setFormData(initialForm);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">

      <Input
        label="Your Name"
        name="name"
        placeholder="Enter your full name"
        value={formData.name}
        onChange={(event) => handleChange("name", event.target.value)}
      />
      {errors.name && (
        <p className="text-sm text-red-500">{errors.name}</p>
      )}

      <Input
        label="Email Address"
        name="email"
        type="email"
        placeholder="example@email.com"
        value={formData.email}
        onChange={(event) => handleChange("email", event.target.value)}
      />
      {errors.email && (
        <p className="text-sm text-red-500">{errors.email}</p>
      )}

      <Input
        label="Subject"
        name="subject"
        placeholder="What would you like to discuss?"
        value={formData.subject}
        onChange={(event) => handleChange("subject", event.target.value)}
      />
      {errors.subject && (
        <p className="text-sm text-red-500">{errors.subject}</p>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-sm font-medium">
          Your Message
        </label>

        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Write your message here..."
          value={formData.message}
          onChange={(event) => handleChange("message", event.target.value)}
          className="nexus-input resize-y"
        />
      </div>
      {errors.message && (
        <p className="text-sm text-red-500">{errors.message}</p>
      )}

      <button type="submit" className="nexus-btn nexus-btn-primary w-full">
        Submit Message
      </button>

      {success && (
        <p role="status" className="text-sm text-green-600">
          Your form passed validation. Message sending is not connected yet.
        </p>
      )}

    </form>
  );
}
