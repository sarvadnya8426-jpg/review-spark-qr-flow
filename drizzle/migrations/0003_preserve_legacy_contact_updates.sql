CREATE OR REPLACE FUNCTION public.validate_business_contact_details()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' AND (NEW.mobile_number IS NULL OR NEW.mobile_number = '') THEN
    RAISE EXCEPTION 'A valid business mobile number with country code is required.' USING ERRCODE = '23514';
  END IF;
  IF NEW.mobile_number IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.mobile_number IS DISTINCT FROM OLD.mobile_number) THEN
    IF NEW.mobile_number !~ '^\+[1-9][0-9]{7,14}$' OR (NEW.mobile_number LIKE '+91%' AND NEW.mobile_number !~ '^\+91[6-9][0-9]{9}$') THEN
      RAISE EXCEPTION 'A valid business mobile number with country code is required.' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF NEW.google_maps_url IS NOT NULL AND NEW.google_maps_url <> '' THEN
    IF length(NEW.google_maps_url) > 2048 OR NEW.google_maps_url !~ '^https://(maps\.app\.goo\.gl/[^[:space:]]+|goo\.gl/maps/[^[:space:]]+|g\.page/[^[:space:]]+|(www\.)?google\.(com|co\.in)/maps([/?][^[:space:]]*)?|maps\.google\.(com|co\.in)/[^[:space:]]*)$' THEN
      RAISE EXCEPTION 'Enter a valid HTTPS Google Maps or Business Profile link.' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;