-- Create user role enum
CREATE TYPE public.user_role AS ENUM ('admin', 'institution', 'student');

-- Create policy status enum
CREATE TYPE public.policy_status AS ENUM ('draft', 'active', 'archived');

-- Create permission level enum
CREATE TYPE public.permission_level AS ENUM ('view', 'download', 'restricted');

-- Create notification type enum
CREATE TYPE public.notification_type AS ENUM ('policy_created', 'policy_updated', 'policy_deleted', 'policy_status_changed', 'ai_recommendation', 'system_alert');

-- Create resource type enum
CREATE TYPE public.resource_type AS ENUM ('article', 'video', 'document');

-- Create profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  username text UNIQUE NOT NULL,
  full_name text,
  role public.user_role NOT NULL DEFAULT 'student'::public.user_role,
  institution_id uuid,
  status text NOT NULL DEFAULT 'active',
  failed_login_attempts int NOT NULL DEFAULT 0,
  account_locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create institutions table
CREATE TABLE public.institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create policies table
CREATE TABLE public.policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  status public.policy_status NOT NULL DEFAULT 'draft'::public.policy_status,
  effective_date timestamptz,
  expiry_date timestamptz,
  created_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  version int NOT NULL DEFAULT 1
);

-- Create policy rules table
CREATE TABLE public.policy_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id uuid NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  resource_category text NOT NULL,
  permission_level public.permission_level NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create policy versions table (for history)
CREATE TABLE public.policy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id uuid NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  version int NOT NULL,
  name text NOT NULL,
  description text,
  status public.policy_status NOT NULL,
  rules jsonb NOT NULL,
  changed_by uuid NOT NULL REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create resources table
CREATE TABLE public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  type public.resource_type NOT NULL,
  description text,
  content_url text,
  thumbnail_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create student policies table (tracks which policy is assigned to which student)
CREATE TABLE public.student_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  policy_id uuid NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz,
  UNIQUE(student_id, policy_id)
);

-- Create access logs table
CREATE TABLE public.access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  policy_id uuid REFERENCES public.policies(id),
  action text NOT NULL,
  accessed_at timestamptz NOT NULL DEFAULT now()
);

-- Create AI recommendations table
CREATE TABLE public.ai_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL,
  affected_categories text[] NOT NULL,
  predicted_impact text,
  confidence_score numeric(5,2) NOT NULL,
  recommended_rules jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  applied_at timestamptz,
  dismissed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  related_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create system settings table
CREATE TABLE public.system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Insert default system settings
INSERT INTO public.system_settings (key, value, description) VALUES
  ('session_timeout_minutes', '30', 'Session timeout duration in minutes'),
  ('password_min_length', '8', 'Minimum password length'),
  ('max_failed_login_attempts', '5', 'Maximum failed login attempts before account lockout'),
  ('account_lockout_duration_minutes', '30', 'Account lockout duration in minutes');

-- Create helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = uid AND p.role = 'admin'::public.user_role
  );
$$;

-- Create helper function to check if user is institution
CREATE OR REPLACE FUNCTION public.is_institution(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = uid AND p.role = 'institution'::public.user_role
  );
$$;

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
  extracted_username text;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  
  -- Extract username from email (remove @miaoda.com)
  extracted_username := REPLACE(NEW.email, '@miaoda.com', '');
  
  -- Insert profile
  INSERT INTO public.profiles (id, email, username, role)
  VALUES (
    NEW.id,
    NEW.email,
    extracted_username,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'student'::public.user_role END
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Admins have full access to profiles" ON public.profiles
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Institutions policies
CREATE POLICY "Admins have full access to institutions" ON public.institutions
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can view their own institution" ON public.institutions
  FOR SELECT TO authenticated USING (
    id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
  );

-- Policies policies
CREATE POLICY "Admins have full access to policies" ON public.policies
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can manage their own policies" ON public.policies
  FOR ALL TO authenticated USING (
    institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid() AND role = 'institution'::public.user_role)
  );

CREATE POLICY "Students can view active policies assigned to them" ON public.policies
  FOR SELECT TO authenticated USING (
    id IN (
      SELECT policy_id FROM public.student_policies 
      WHERE student_id = auth.uid() AND archived_at IS NULL
    ) AND status = 'active'::public.policy_status
  );

-- Policy rules policies
CREATE POLICY "Admins have full access to policy rules" ON public.policy_rules
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can manage their policy rules" ON public.policy_rules
  FOR ALL TO authenticated USING (
    policy_id IN (
      SELECT id FROM public.policies 
      WHERE institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Students can view rules for their policies" ON public.policy_rules
  FOR SELECT TO authenticated USING (
    policy_id IN (
      SELECT policy_id FROM public.student_policies 
      WHERE student_id = auth.uid() AND archived_at IS NULL
    )
  );

-- Policy versions policies
CREATE POLICY "Admins have full access to policy versions" ON public.policy_versions
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can view their policy versions" ON public.policy_versions
  FOR SELECT TO authenticated USING (
    policy_id IN (
      SELECT id FROM public.policies 
      WHERE institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
    )
  );

-- Resources policies
CREATE POLICY "Admins have full access to resources" ON public.resources
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "All authenticated users can view resources" ON public.resources
  FOR SELECT TO authenticated USING (true);

-- Student policies policies
CREATE POLICY "Admins have full access to student policies" ON public.student_policies
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can manage their student policies" ON public.student_policies
  FOR ALL TO authenticated USING (
    policy_id IN (
      SELECT id FROM public.policies 
      WHERE institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Students can view their own policy assignments" ON public.student_policies
  FOR SELECT TO authenticated USING (student_id = auth.uid());

-- Access logs policies
CREATE POLICY "Admins have full access to access logs" ON public.access_logs
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can view their students' access logs" ON public.access_logs
  FOR SELECT TO authenticated USING (
    student_id IN (
      SELECT id FROM public.profiles 
      WHERE institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
    )
  );

CREATE POLICY "Students can insert their own access logs" ON public.access_logs
  FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());

-- AI recommendations policies
CREATE POLICY "Admins have full access to AI recommendations" ON public.ai_recommendations
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Institution users can view their recommendations" ON public.ai_recommendations
  FOR SELECT TO authenticated USING (
    institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "Institution users can update their recommendations" ON public.ai_recommendations
  FOR UPDATE TO authenticated USING (
    institution_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid())
  );

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Admins can insert notifications" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));

-- System settings policies
CREATE POLICY "Admins have full access to system settings" ON public.system_settings
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "All authenticated users can view system settings" ON public.system_settings
  FOR SELECT TO authenticated USING (true);

-- Create indexes for performance
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_institution_id ON public.profiles(institution_id);
CREATE INDEX idx_policies_institution_id ON public.policies(institution_id);
CREATE INDEX idx_policies_status ON public.policies(status);
CREATE INDEX idx_policy_rules_policy_id ON public.policy_rules(policy_id);
CREATE INDEX idx_student_policies_student_id ON public.student_policies(student_id);
CREATE INDEX idx_student_policies_policy_id ON public.student_policies(policy_id);
CREATE INDEX idx_access_logs_student_id ON public.access_logs(student_id);
CREATE INDEX idx_access_logs_resource_id ON public.access_logs(resource_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);