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
