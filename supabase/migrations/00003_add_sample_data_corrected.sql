-- Add sample resources
INSERT INTO public.resources (id, title, description, category, type, content_url, created_at, updated_at)
VALUES 
  (gen_random_uuid(), 'Introduction to Mathematics', 'Basic mathematics concepts and fundamentals', 'Mathematics', 'article', 'https://example.com/math-intro', NOW(), NOW()),
  (gen_random_uuid(), 'Advanced Physics Concepts', 'Deep dive into quantum mechanics and relativity', 'Science', 'video', 'https://example.com/physics-advanced', NOW(), NOW()),
  (gen_random_uuid(), 'English Literature Guide', 'Comprehensive guide to classic literature', 'Literature', 'document', 'https://example.com/literature-guide', NOW(), NOW()),
  (gen_random_uuid(), 'Computer Science Basics', 'Introduction to programming and algorithms', 'Computer Science', 'article', 'https://example.com/cs-basics', NOW(), NOW()),
  (gen_random_uuid(), 'History of Ancient Civilizations', 'Exploring ancient cultures and societies', 'History', 'video', 'https://example.com/ancient-history', NOW(), NOW()),
  (gen_random_uuid(), 'Biology Fundamentals', 'Cell biology and genetics overview', 'Science', 'document', 'https://example.com/biology-fundamentals', NOW(), NOW()),
  (gen_random_uuid(), 'Calculus Made Easy', 'Step-by-step calculus tutorials', 'Mathematics', 'video', 'https://example.com/calculus-easy', NOW(), NOW()),
  (gen_random_uuid(), 'Creative Writing Workshop', 'Techniques for effective storytelling', 'Literature', 'article', 'https://example.com/creative-writing', NOW(), NOW()),
  (gen_random_uuid(), 'Data Structures and Algorithms', 'Essential CS concepts for problem solving', 'Computer Science', 'document', 'https://example.com/dsa', NOW(), NOW()),
  (gen_random_uuid(), 'World War II Documentary', 'Comprehensive WWII history', 'History', 'video', 'https://example.com/wwii-doc', NOW(), NOW()),
  (gen_random_uuid(), 'Chemistry Lab Experiments', 'Hands-on chemistry experiments guide', 'Science', 'document', 'https://example.com/chem-lab', NOW(), NOW()),
  (gen_random_uuid(), 'Statistics for Beginners', 'Introduction to statistical analysis', 'Mathematics', 'article', 'https://example.com/stats-beginners', NOW(), NOW()),
  (gen_random_uuid(), 'Shakespeare Complete Works', 'All plays and sonnets with annotations', 'Literature', 'document', 'https://example.com/shakespeare', NOW(), NOW()),
  (gen_random_uuid(), 'Web Development Bootcamp', 'Full-stack web development course', 'Computer Science', 'video', 'https://example.com/web-dev', NOW(), NOW()),
  (gen_random_uuid(), 'Modern European History', 'Europe from 1800 to present', 'History', 'article', 'https://example.com/modern-europe', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Add sample system settings
INSERT INTO public.system_settings (id, key, value, description, updated_at)
VALUES 
  (gen_random_uuid(), 'session_timeout', '30', 'Session timeout in minutes', NOW()),
  (gen_random_uuid(), 'password_min_length', '8', 'Minimum password length', NOW()),
  (gen_random_uuid(), 'max_login_attempts', '5', 'Maximum failed login attempts before lockout', NOW()),
  (gen_random_uuid(), 'lockout_duration', '15', 'Account lockout duration in minutes', NOW())
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  updated_at = NOW();
