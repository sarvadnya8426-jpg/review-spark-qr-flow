ALTER TABLE public.businesses
  ADD COLUMN review_mode text NOT NULL DEFAULT 'keywords'
  CHECK (review_mode IN ('keywords', 'prewritten'));

CREATE TABLE public.prewritten_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  language text NOT NULL CHECK (language IN ('en', 'hi', 'mr')),
  body text NOT NULL CHECK (char_length(body) BETWEEN 10 AND 600),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.prewritten_reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.prewritten_reviews TO authenticated;
GRANT ALL ON public.prewritten_reviews TO service_role;

ALTER TABLE public.prewritten_reviews ENABLE ROW LEVEL SECURITY;

CREATE INDEX prewritten_reviews_business_id_idx ON public.prewritten_reviews (business_id);
CREATE INDEX prewritten_reviews_business_language_idx ON public.prewritten_reviews (business_id, language);

CREATE POLICY "Public reads active business reviews"
ON public.prewritten_reviews
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS business
    WHERE business.id = prewritten_reviews.business_id
      AND business.is_active = true
  )
);

CREATE POLICY "Authenticated users read active, owned, or admin reviews"
ON public.prewritten_reviews
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS business
    WHERE business.id = prewritten_reviews.business_id
      AND business.is_active = true
  )
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS business
    WHERE business.id = prewritten_reviews.business_id
      AND business.owner_id = (select auth.uid())
  )
  OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
);

CREATE POLICY "Admins insert prewritten reviews"
ON public.prewritten_reviews
FOR INSERT
TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins update prewritten reviews"
ON public.prewritten_reviews
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins delete prewritten reviews"
ON public.prewritten_reviews
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));