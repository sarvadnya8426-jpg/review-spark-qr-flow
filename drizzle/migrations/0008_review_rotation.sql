alter table public.prewritten_reviews add column if not exists use_count integer not null default 0;
--> statement-breakpoint
-- Called when a customer taps a ready review. Counts only for live shops.
create or replace function public.record_prewritten_use(_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.prewritten_reviews r set use_count = r.use_count + 1
  where r.id = _id
    and exists (select 1 from public.businesses b
                where b.id = r.business_id and b.is_active and b.plan_expires_at > now());
$$;
revoke all on function public.record_prewritten_use(uuid) from public;
grant execute on function public.record_prewritten_use(uuid) to anon, authenticated;
