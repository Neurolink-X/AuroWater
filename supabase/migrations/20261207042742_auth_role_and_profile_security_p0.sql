-- Forward-only auth security fix; existing profile rows are unchanged.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_role text := 'customer';
  v_status text := 'active';
  v_requested text := coalesce(NEW.raw_user_meta_data->>'role','customer');
BEGIN
  -- Email registration may request a partner role, but cannot approve it.
  -- OAuth identities always start as customer; no metadata grants admin.
  IF NEW.raw_app_meta_data->>'provider' = 'email' THEN
    v_role := CASE v_requested
      WHEN 'supplier' THEN 'supplier' WHEN 'seller' THEN 'supplier'
      WHEN 'technician' THEN 'technician' WHEN 'agent' THEN 'technician'
      WHEN 'plumber' THEN 'technician' ELSE 'customer' END;
  END IF;
  IF v_role IN ('supplier','technician') THEN v_status := 'pending'; END IF;
  INSERT INTO public.profiles (id,full_name,email,phone,role,status,city,avatar_url)
  VALUES (NEW.id,coalesce(nullif(trim(NEW.raw_user_meta_data->>'full_name'),''),nullif(trim(NEW.raw_user_meta_data->>'name'),''),'User'),
    coalesce(NEW.email,''),nullif(trim(coalesce(NEW.raw_user_meta_data->>'phone',NEW.phone,'')),''),
    v_role,v_status,nullif(trim(NEW.raw_user_meta_data->>'city'),''),
    coalesce(NEW.raw_user_meta_data->>'avatar_url',NEW.raw_user_meta_data->>'picture'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS aurowater_on_auth_user_created ON auth.users;
-- Existing canonical on_auth_user_created already references the replaced function.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid())
    AND role = 'admin' AND status = 'active' AND is_active = true AND deleted_at IS NULL);
$$;
CREATE OR REPLACE FUNCTION public.guard_profiles_client_update()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  k text;
  sensitive text[] := ARRAY[
    'id','role','status','is_active','deleted_at','approved_at','approved_by','rejection_reason',
    'is_admin','is_verified','verified','kyc_status','verification_status','is_approved','approved',
    'approval_status','is_suspended','is_banned','rating','commission_rate_pct'
  ];
BEGIN
  IF current_user NOT IN ('authenticated','anon') OR public.is_admin() THEN RETURN NEW; END IF;
  FOREACH k IN ARRAY sensitive LOOP
    IF to_jsonb(NEW)->k IS DISTINCT FROM to_jsonb(OLD)->k THEN
      RAISE EXCEPTION 'profile_protected_field_change: %', k USING ERRCODE = '42501';
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;
-- A client must not be able to TRUNCATE or attach triggers to profiles.
REVOKE TRUNCATE, TRIGGER, REFERENCES ON public.profiles FROM anon,authenticated;
SELECT pg_notify('pgrst','reload schema');
