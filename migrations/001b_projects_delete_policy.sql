-- DRAFT - DO NOT RUN. Written without access to the real policies. Will be rewritten after the policies are verified.

-- Step 1b: Admin DELETE policy for nexus_projects
-- GRANT DELETE permission to authenticated role
GRANT DELETE ON public.nexus_projects TO authenticated;

-- Admin-only DELETE policy (modeled after existing admin UPDATE policy)
-- This ensures only authenticated admins with admin=true can delete projects
CREATE POLICY "Admins can delete projects"
ON public.nexus_projects
FOR DELETE
USING (
  auth.role() = 'authenticated'
  AND auth.jwt() ->> 'admin' = 'true'
);

-- Note: The GRANT DELETE is safe because the admin-only policy still blocks anyone else.
-- Only authenticated users with admin=true can actually delete projects.