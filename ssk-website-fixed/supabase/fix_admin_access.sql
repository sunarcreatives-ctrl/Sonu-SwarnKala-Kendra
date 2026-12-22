-- Supabase Dashboard -> SQL Editor me chalayein
INSERT INTO public.admin_users (user_id, email, full_name, role, is_active)
SELECT id, email, 'Store Owner', 'super_admin', true
FROM auth.users
WHERE lower(email) = 'sunar.creatives@gmail.com'
ON CONFLICT (user_id) DO UPDATE
SET email = EXCLUDED.email, role = 'super_admin', is_active = true;

-- Check: ek row dikhni chahiye
SELECT email, role, is_active FROM public.admin_users;
