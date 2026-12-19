-- Expired plans go offline for customers. Owners and admins still see their pages.
do $$
declare n integer;
begin
  select count(*) into n from public.businesses where is_active and plan_expires_at <= now();
  raise notice '% active shop(s) are already expired and will go offline now. Extend them in the admin panel.', n;
end
$$;
--> statement-breakpoint
drop policy if exists "Public reads active" on public.businesses;
create policy "Public reads active" on public.businesses for select to anon, authenticated
  using (is_active = true and plan_expires_at > now());
--> statement-breakpoint
drop policy if exists "Public inserts events for active" on public.events;
create policy "Public inserts events for active" on public.events for insert to anon, authenticated
  with check (exists (select 1 from public.businesses b
                      where b.id = business_id and b.is_active and b.plan_expires_at > now()));
--> statement-breakpoint
-- Removes the per-device counting if an earlier version of this file was already run.
drop index if exists public.events_one_per_device_day;
alter table public.events drop column if exists device_id;
