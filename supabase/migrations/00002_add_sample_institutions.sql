-- Insert sample institutions for testing
INSERT INTO public.institutions (id, name, description, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Springfield University', 'A leading institution in education and research', NOW(), NOW()),
  (gen_random_uuid(), 'Riverside College', 'Community college focused on practical skills', NOW(), NOW()),
  (gen_random_uuid(), 'Oakwood Academy', 'Private academy with comprehensive curriculum', NOW(), NOW()),
  (gen_random_uuid(), 'Greenfield Institute', 'Technical institute specializing in STEM education', NOW(), NOW()),
  (gen_random_uuid(), 'Lakeside High School', 'Public high school with diverse programs', NOW(), NOW())
ON CONFLICT DO NOTHING;
