ALTER TABLE public.businesses ADD COLUMN plan text NOT NULL DEFAULT 'trial' CHECK (plan IN ('trial','basic','yearly'));
ALTER TABLE public.businesses ADD COLUMN plan_expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days');

CREATE OR REPLACE FUNCTION public.protect_business_plan()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') OR auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.plan := 'trial';
    NEW.plan_expires_at := now() + interval '14 days';
  ELSE
    NEW.plan := OLD.plan;
    NEW.plan_expires_at := OLD.plan_expires_at;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_business_plan BEFORE INSERT OR UPDATE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.protect_business_plan();

CREATE OR REPLACE FUNCTION public.admin_businesses_v2()
RETURNS TABLE (id uuid, owner_id uuid, owner_email text, slug text, name text, google_review_url text, is_active boolean, created_at timestamptz, plan text, plan_expires_at timestamptz, scans bigint, copies bigint, clicks bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'not authorized'; END IF;
  RETURN QUERY
  SELECT b.id, b.owner_id, u.email::text, b.slug, b.name, b.google_review_url, b.is_active, b.created_at, b.plan, b.plan_expires_at,
    count(e.*) FILTER (WHERE e.type='scan'), count(e.*) FILTER (WHERE e.type='copy'), count(e.*) FILTER (WHERE e.type='google_click')
  FROM public.businesses b
  LEFT JOIN auth.users u ON u.id = b.owner_id
  LEFT JOIN public.events e ON e.business_id = b.id
  GROUP BY b.id, u.email
  ORDER BY b.created_at DESC;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_businesses_v2() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_businesses_v2() TO authenticated;
COMMENT ON FUNCTION public.admin_businesses() IS 'DEPRECATED: replaced by admin_businesses_v2';