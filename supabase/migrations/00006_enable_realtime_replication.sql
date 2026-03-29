-- Enable realtime for institutions table
ALTER PUBLICATION supabase_realtime ADD TABLE institutions;

-- Enable realtime for policies table
ALTER PUBLICATION supabase_realtime ADD TABLE policies;

-- Enable realtime for resources table
ALTER PUBLICATION supabase_realtime ADD TABLE resources;

-- Enable realtime for profiles table
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- Enable realtime for notifications table
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Enable realtime for student_policies table
ALTER PUBLICATION supabase_realtime ADD TABLE student_policies;

-- Enable realtime for ai_recommendations table
ALTER PUBLICATION supabase_realtime ADD TABLE ai_recommendations;
