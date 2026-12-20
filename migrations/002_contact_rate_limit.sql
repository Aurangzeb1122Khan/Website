-- migrations/002_contact_rate_limit.sql
-- Add rate-limiting columns and function for contact messages
-- Apply after Stage 2 code changes, before 003 and 004

-- Add ip_hash column if not present
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS ip_hash text;

-- Index on (ip_hash, created_at) if not present
CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created_at ON contact_messages (ip_hash, created_at);

-- Index on (created_at) if not present
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages (created_at);

-- NOT VALID CHECK constraints (skip existing rows, enforced for new inserts)
-- Name <= 100 characters
ALTER TABLE contact_messages ADD CONSTRAINT IF NOT EXISTS chk_contact_name_length CHECK (name IS NULL OR length(name) <= 100) NOT VALID;

-- Email <= 254 characters
ALTER TABLE contact_messages ADD CONSTRAINT IF NOT EXISTS chk_contact_email_length CHECK (email IS NULL OR length(email) <= 254) NOT VALID;

-- Subject <= 150 characters
ALTER TABLE contact_messages ADD CONSTRAINT IF NOT EXISTS chk_contact_subject_length CHECK (subject IS NULL OR length(subject) <= 150) NOT VALID;

-- Message between 10 and 5000 characters
ALTER TABLE contact_messages ADD CONSTRAINT IF NOT EXISTS chk_contact_message_length CHECK (message IS NULL OR (length(message) >= 10 AND length(message) <= 5000)) NOT VALID;

-- ip_hash must be null or a valid 64-char hex string
ALTER TABLE contact_messages ADD CONSTRAINT IF NOT EXISTS chk_contact_ip_hash_format CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$') NOT VALID;

-- Create the submit_contact_message function
CREATE OR REPLACE FUNCTION public.submit_contact_message(
  p_name text,
  p_email text,
  p_subject text,
  p_message text,
  p_ip_hash text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lower_email text := lower(p_email);
  v_msg_count integer;
  v_ip_count_hour integer;
  v_ip_count_24h integer;
  v_email_count_hour integer;
  v_total_per_hour integer;
BEGIN
  -- Trim inputs
  p_name := trim(p_name);
  p_email := trim(p_email);
  p_subject := trim(p_subject);
  p_message := trim(p_message);
  p_ip_hash := trim(p_ip_hash);

  -- Validate name length (must be <= 100)
  IF length(p_name) > 100 THEN
    RETURN 'invalid';
  END IF;

  -- Validate email length and basic shape
  IF length(p_email) = 0 OR length(p_email) > 254 OR p_email !~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' THEN
    RETURN 'invalid';
  END IF;

  -- Validate subject length (must be <= 150)
  IF length(p_subject) > 150 THEN
    RETURN 'invalid';
  END IF;

  -- Validate message length (must be between 10 and 5000)
  IF length(p_message) < 10 OR length(p_message) > 5000 THEN
    RETURN 'invalid';
  END IF;

  -- Validate ip_hash format
  IF p_ip_hash IS NOT NULL AND p_ip_hash !~ '^[0-9a-f]{64}$' THEN
    RETURN 'invalid';
  END IF;

  -- Rate limit: more than 5 messages per ip_hash per hour
  SELECT count(*) INTO v_ip_count_hour
  FROM contact_messages
  WHERE ip_hash = p_ip_hash
    AND created_at >= now() - interval '1 hour';

  IF v_ip_count_hour > 5 THEN
    RETURN 'rate_limited';
  END IF;

  -- Rate limit: more than 15 messages per ip_hash per 24 hours
  SELECT count(*) INTO v_ip_count_24h
  FROM contact_messages
  WHERE ip_hash = p_ip_hash
    AND created_at >= now() - interval '24 hours';

  IF v_ip_count_24h > 15 THEN
    RETURN 'rate_limited';
  END IF;

  -- Rate limit: more than 3 messages per lower(email) per hour
  SELECT count(*) INTO v_email_count_hour
  FROM contact_messages
  WHERE email = v_lower_email
    AND created_at >= now() - interval '1 hour';

  IF v_email_count_hour > 3 THEN
    RETURN 'rate_limited';
  END IF;

  -- Rate limit: more than 100 total messages per hour
  SELECT count(*) INTO v_total_per_hour
  FROM contact_messages
  WHERE created_at >= now() - interval '1 hour';

  IF v_total_per_hour > 100 THEN
    RETURN 'rate_limited';
  END IF;

  -- Duplicate check: same lower(email) and identical message in last 24 hours
  IF EXISTS (
    SELECT 1
    FROM contact_messages
    WHERE email = v_lower_email
      AND message = p_message
      AND created_at >= now() - interval '24 hours'
  ) THEN
    RETURN 'duplicate';
  END IF;

  -- Insert the message with ip_hash
  INSERT INTO contact_messages (name, email, subject, message, ip_hash)
  VALUES (p_name, p_email, p_subject, p_message, p_ip_hash);

  RETURN 'ok';
END;
$$;

-- REVOKE ALL on the function from PUBLIC
REVOKE ALL ON FUNCTION public.submit_contact_message FROM PUBLIC;

-- GRANT EXECUTE to anon and authenticated
GRANT EXECUTE ON FUNCTION public.submit_contact_message TO anon;
GRANT EXECUTE ON FUNCTION public.submit_contact_message TO authenticated;

-- Commented test statements (call with fake all-zeros ip_hash)
-- SELECT public.submit_contact_message(
--   'Test Name',
--   'test@example.com',
--   'Test Subject',
--   'This is a test message',
--   '0000000000000000000000000000000000000000000000000000000000000000'
-- ) AS result;

-- Commented cleanup: delete only rows with the fake ip_hash
-- DELETE FROM contact_messages WHERE ip_hash = '0000000000000000000000000000000000000000000000000000000000000000';