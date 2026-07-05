-- Alternative approach: Check table structure and permissions
-- Run these queries one by one in Supabase SQL Editor

-- 1. First, check what tables actually exist:
select table_name
  from information_schema.tables
 where table_schema = 'public'
   and table_type = 'BASE TABLE'
 order by table_name;

-- 2. Check if RLS is enabled on any tables:
select t.tablename,
       t.rowsecurity as rls_enabled,
       t.tableowner
  from pg_tables t
 where t.schemaname = 'public'
 order by t.tablename;

-- 3. Check table permissions:
select table_name,
       privilege_type,
       grantee
  from information_schema.table_privileges
 where table_schema = 'public'
 order by table_name;

-- 4. If you need to disable RLS, try this simpler syntax:
-- (Run only after checking the above queries)

-- For each table that has RLS enabled, use:
-- ALTER TABLE tablename DISABLE ROW LEVEL SECURITY;

-- Or try this format:
-- ALTER TABLE "Admin" SET (rls = false);