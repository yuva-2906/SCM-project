-- Drop and recreate institutions policies with proper WITH CHECK
DROP POLICY IF EXISTS "Admins have full access to institutions" ON public.institutions;

CREATE POLICY "Admins have full access to institutions" ON public.institutions
  FOR ALL TO authenticated 
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Also allow all authenticated users to view all institutions (for signup dropdown)
DROP POLICY IF EXISTS "All users can view institutions" ON public.institutions;

CREATE POLICY "All users can view institutions" ON public.institutions
  FOR SELECT TO authenticated
  USING (true);
