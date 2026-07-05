-- First, let's check what tables exist and if RLS is enabled
-- Run this query first to see your actual table names:

SELECT 
  schemaname,
  tablename,
  rowsecurity as "RLS_Enabled"
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- If you see RLS_Enabled = true, then run the following commands:
-- Method 1: Try without quotes
ALTER TABLE Admin DISABLE ROW LEVEL SECURITY;

-- Method 2: Try one at a time (run each separately):
-- ALTER TABLE Faculty DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE Student DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE Department DISABLE ROW LEVEL SECURITY;

-- Method 3: If your tables are lowercase, try:
-- ALTER TABLE admin DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE faculty DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE student DISABLE ROW LEVEL SECURITY;

-- Alternative: If your tables are lowercase, use these:
-- ALTER TABLE "admin" DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE "faculty" DISABLE ROW LEVEL SECURITY;
-- etc...

-- Check which tables have RLS enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity as "RLS Enabled"
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;