-- Prepare Google OAuth database prerequisites without activating the hosted Auth Hook or restrictive booking policy.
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
