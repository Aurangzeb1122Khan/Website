-- migrations/011_contact_email_failed.sql
-- Adds email_failed flag to contact_messages for contact hardening.
-- Idempotent. NOT run against live DB by the agent.

ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS email_failed BOOLEAN NOT NULL DEFAULT FALSE;
