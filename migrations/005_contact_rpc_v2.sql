-- migrations/005_contact_rpc_v2.sql
-- Improved contact message submission with advisory locks for concurrency protection
-- Apply after 002_contact_rate_limit.sql (v1 exists with same signature)

-- Create advisory lock keys for rate limiting
-- Lock key: 1 = IP-based rate limit
-- Lock key: 2 = Email-based rate limit
-- Lock key: 3 = Global rate limit (all messages)
-- Lock key: 4 = Duplicate detection per email+message

CREATE OR REPLACE FUNCTION public.submit_contact_message_v2(
  p_name text,
  p_email text,
  p_subject text,
  p_message text,
  p_ip_hash text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_lower_email text;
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

  -- Normalize email for consistent comparisons and storage
  v_lower_email := lower(p_email);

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

  -- Advisory lock for IP-based rate limit (lock key 1)
  PERFORM pg_advisory_xact_lock(1);

  -- Rate limit: more than 5 messages per ip_hash per hour
  SELECT count(*) INTO v_ip_count_hour
  FROM contact_messages
  WHERE ip_hash = p_ip_hash
    AND created_at >= now() - interval '1 hour';

  IF v_ip_count_hour >= 5 THEN
    RETURN 'rate_limited';
  END IF;

  -- Rate limit: more than 15 messages per ip_hash per 24 hours
  SELECT count(*) INTO v_ip_count_24h
  FROM contact_messages
  WHERE ip_hash = p_ip_hash
    AND created_at >= now() - interval '24 hours';

  IF v_ip_count_24h >= 15 THEN
    RETURN 'rate_limited';
  END IF;

  -- Advisory lock for email-based rate limit (lock key 2)
  PERFORM pg_advisory_xact_lock(2);

  -- Rate limit: more than 3 messages per lower(email) per hour
  SELECT count(*) INTO v_email_count_hour
  FROM contact_messages
  WHERE email = v_lower_email
    AND created_at >= now() - interval '1 hour';

  IF v_email_count_hour >= 3 THEN
    RETURN 'rate_limited';
  END IF;

  -- Advisory lock for global rate limit (lock key 3)
  PERFORM pg_advisory_xact_lock(3);

  -- Rate limit: more than 100 total messages per hour
  SELECT count(*) INTO v_total_per_hour
  FROM contact_messages
  WHERE created_at >= now() - interval '1 hour';

  IF v_total_per_hour >= 100 THEN
    RETURN 'rate_limited';
  END IF;

  -- Advisory lock for duplicate detection (lock key 4)
  PERFORM pg_advisory_xact_lock(4);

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

  -- Insert the message with normalized email and ip_hash
  INSERT INTO contact_messages (name, email, subject, message, ip_hash)
  VALUES (p_name, v_lower_email, p_subject, p_message, p_ip_hash);

  RETURN 'ok';
END;
$$;

-- Revoke all privileges from PUBLIC, anon, and authenticated
REVOKE ALL ON FUNCTION public.submit_contact_message_v2(text, text, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_contact_message_v2(text, text, text, text, text) FROM anon;
REVOKE ALL ON FUNCTION public.submit_contact_message_v2(text, text, text, text, text) FROM authenticated;

-- Grant EXECUTE to service_role only (for server-side actions)
GRANT EXECUTE ON FUNCTION public.submit_contact_message_v2(text, text, text, text, text) TO service_role;
