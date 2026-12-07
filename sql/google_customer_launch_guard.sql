-- Reviewed staging/production runbook artifact. Do not auto-apply or enable Google until tested.
BEGIN;
-- Preflight uniqueness is intentionally enforced by indexes; duplicates cause rollback.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_normalized_phone_unique ON public.profiles
 (right(regexp_replace(phone,'[^0-9]','','g'),10)) WHERE nullif(btrim(phone),'') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_normalized_email_unique ON public.profiles
 (lower(btrim(email))) WHERE nullif(btrim(email),'') IS NOT NULL;

-- Supabase invokes this before minting an OAuth token, including direct Auth API usage.
-- Preserve all existing password/recovery claims. Restrict new OAuth to customer accounts.
CREATE OR REPLACE FUNCTION public.aurotap_google_access_token_hook(event jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
 claims jsonb := event->'claims';
 uid uuid := (event->>'user_id')::uuid;
 mail text;
 approved text;
 verified_email text;
 google_only boolean;
BEGIN
 IF coalesce(event->>'authentication_method','') <> 'oauth'
 AND NOT (coalesce(claims->'amr','[]'::jsonb) @> '[{"method":"oauth"}]'::jsonb) THEN
   RETURN event;
 END IF;
 SELECT lower(btrim(u.email)),u.raw_app_meta_data->>'aurotap_google_link_approved_email',u.raw_app_meta_data->>'aurotap_email_ownership_verified'
 INTO mail,approved,verified_email FROM auth.users u WHERE u.id=uid;
 SELECT NOT EXISTS(SELECT 1 FROM auth.identities i WHERE i.user_id=uid AND i.provider<>'google') INTO google_only;
 IF mail IS NULL
 OR NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=uid AND p.role='customer' AND p.status='active' AND p.is_active IS DISTINCT FROM false AND p.deleted_at IS NULL)
 OR NOT EXISTS(SELECT 1 FROM auth.identities i WHERE i.user_id=uid AND i.provider='google' AND i.identity_data->>'email_verified'='true' AND lower(btrim(i.identity_data->>'email'))=mail)
 OR (NOT google_only AND (approved IS DISTINCT FROM mail OR verified_email IS DISTINCT FROM mail)) THEN
   RETURN jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Use your existing sign-in method.'));
 END IF;
 RETURN jsonb_set(event,'{claims,aurotap_google_customer}','true'::jsonb,true);
END;
$$;
REVOKE ALL ON FUNCTION public.aurotap_google_access_token_hook(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.aurotap_google_access_token_hook(jsonb) TO supabase_auth_admin;

-- A REST client cannot bypass the application order gate. Restrictive policies
-- compose with existing policies and do not grant any new permissions.
DROP POLICY IF EXISTS google_customer_complete_before_order ON public.orders;
CREATE POLICY google_customer_complete_before_order ON public.orders AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (
 NOT (coalesce(auth.jwt()->'app_metadata'->>'provider','')='google'
   OR coalesce(auth.jwt()->>'aurotap_google_customer','false')='true'
   OR coalesce(auth.jwt()->'amr','[]'::jsonb) @> '[{"method":"oauth"}]'::jsonb)
 OR (
   auth.jwt()->'app_metadata'->>'aurotap_google_terms_version'='2026-12-07'
   AND customer_id=(SELECT auth.uid())
   AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=(SELECT auth.uid()) AND p.role='customer'
       AND p.status='active' AND p.deleted_at IS NULL AND p.is_active IS DISTINCT FROM false
       AND length(btrim(p.full_name))>=2 AND p.full_name<>'User' AND p.phone ~ '^[6-9][0-9]{9}$'
       AND length(btrim(p.city))>=2 AND lower(p.email)=lower(auth.jwt()->>'email'))
 )
);
COMMIT;
