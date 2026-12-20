-- migrations/003_contact_lockdown.sql
-- Drop the insert policy and column-level INSERT privilege that let anon/authenticated
-- insert directly into contact_messages. Run ONLY after new code (002 function + app code)
-- is deployed and tested. Includes commented ROLLBACK block.

-- Drop the policy that let visitors (anon/authenticated) INSERT into contact_messages
DROP POLICY IF EXISTS "Visitors can send contact messages" ON contact_messages;

-- Revoke column-level INSERT privilege from anon on (email, message, name, subject)
REVOKE INSERT (email, message, name, subject) ON contact_messages FROM anon;

-- Revoke column-level INSERT privilege from authenticated on (email, message, name, subject)
REVOKE INSERT (email, message, name, subject) ON contact_messages FROM authenticated;

-- ROLLBACK: restore the previous insert policy and column-level INSERT privileges
-- Uncomment and run only if you need to roll back this lockdown
--
-- DROP POLICY IF EXISTS "Visitors can send contact messages" ON contact_messages;
-- CREATE POLICY "Visitors can send contact messages" ON contact_messages
--   AS PERMISSIVE FOR INSERT TO {anon, authenticated} USING (true);
-- GRANT INSERT (email, message, name, subject) ON contact_messages TO anon;
-- GRANT INSERT (email, message, name, subject) ON contact_messages TO authenticated;