-- The admin login checks profiles.role through PostgREST after Supabase Auth succeeds.
-- Table privileges allow the API query; RLS still limits rows to the current user/admin.
grant usage on schema public to authenticated;
grant select on table public.profiles to authenticated;

notify pgrst, 'reload schema';
