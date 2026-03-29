-- Assign institutions to students
UPDATE profiles 
SET institution_id = (SELECT id FROM institutions ORDER BY RANDOM() LIMIT 1)
WHERE role = 'student' AND institution_id IS NULL;

-- Create policies
DO $$
DECLARE
  admin_user_id uuid;
  inst_record RECORD;
  policy_id uuid;
BEGIN
  SELECT id INTO admin_user_id FROM profiles WHERE role = 'admin' LIMIT 1;
  IF admin_user_id IS NULL THEN SELECT id INTO admin_user_id FROM profiles LIMIT 1; END IF;
  
  FOR inst_record IN SELECT DISTINCT id, name FROM institutions LIMIT 3
  LOOP
    INSERT INTO policies (id, name, description, institution_id, status, effective_date, created_by, created_at, updated_at, version)
    VALUES (gen_random_uuid(), inst_record.name || ' - General Access Policy', 'Default policy granting access to educational resources', inst_record.id, 'active', NOW(), admin_user_id, NOW(), NOW(), 1)
    RETURNING id INTO policy_id;
    
    INSERT INTO policy_rules (id, policy_id, resource_category, permission_level, created_at)
    VALUES
      (gen_random_uuid(), policy_id, 'Mathematics', 'view', NOW()),
      (gen_random_uuid(), policy_id, 'Science', 'view', NOW()),
      (gen_random_uuid(), policy_id, 'Literature', 'download', NOW()),
      (gen_random_uuid(), policy_id, 'Computer Science', 'view', NOW()),
      (gen_random_uuid(), policy_id, 'History', 'download', NOW());
    
    INSERT INTO student_policies (id, student_id, policy_id, assigned_at)
    SELECT gen_random_uuid(), p.id, policy_id, NOW()
    FROM profiles p
    WHERE p.role = 'student' AND p.institution_id = inst_record.id
      AND NOT EXISTS (SELECT 1 FROM student_policies sp WHERE sp.student_id = p.id);
  END LOOP;
END $$;

-- Create access logs
DO $$
BEGIN
  INSERT INTO access_logs (id, student_id, resource_id, action, accessed_at)
  SELECT 
    gen_random_uuid(),
    sp.student_id,
    r.id,
    CASE floor(random() * 2)::int WHEN 0 THEN 'view' ELSE 'download' END,
    NOW() - (floor(random() * 30)::int || ' days')::interval
  FROM student_policies sp
  CROSS JOIN LATERAL (SELECT id FROM resources ORDER BY RANDOM() LIMIT 5) r
  LIMIT 50;
END $$;

-- Create AI recommendations
INSERT INTO ai_recommendations (id, institution_id, title, summary, affected_categories, predicted_impact, confidence_score, recommended_rules, status, created_at)
SELECT 
  gen_random_uuid(),
  institution_id,
  'Expand Mathematics Access',
  'Analysis shows high demand for advanced mathematics resources',
  ARRAY['Mathematics'],
  'Estimated 25% increase in engagement',
  0.85,
  '[{"category": "Mathematics", "permission": "download"}]'::jsonb,
  'pending',
  NOW()
FROM policies WHERE institution_id IS NOT NULL LIMIT 3;

-- Create notifications
INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
SELECT 
  gen_random_uuid(),
  id,
  'Welcome to I-Enabled Education',
  'Your account has been successfully created. Explore the platform!',
  'system_alert',
  false,
  NOW()
FROM profiles LIMIT 10;

INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
SELECT 
  gen_random_uuid(),
  id,
  'New Policy Created',
  'A new access policy has been created for your institution.',
  'policy_created',
  false,
  NOW() - interval '1 day'
FROM profiles WHERE role IN ('student', 'institution') LIMIT 10;
