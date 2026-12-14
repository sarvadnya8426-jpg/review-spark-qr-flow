alter table public.businesses add column if not exists review_mode text not null
  default 'keywords' check (review_mode in ('keywords','prewritten'));
--> statement-breakpoint
create table if not exists public.prewritten_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  language text not null check (language in ('en','hi','mr')),
  body text not null check (char_length(btrim(body)) between 10 and 600),
  created_at timestamptz not null default now()
);
--> statement-breakpoint
create index if not exists prewritten_reviews_business_idx
  on public.prewritten_reviews (business_id, language);
--> statement-breakpoint
grant select on public.prewritten_reviews to anon;
grant select, insert, update, delete on public.prewritten_reviews to authenticated;
grant all on public.prewritten_reviews to service_role;
alter table public.prewritten_reviews enable row level security;
--> statement-breakpoint
create policy "Public reads active prewritten" on public.prewritten_reviews
  for select to anon, authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.is_active));
create policy "Owner reads own prewritten" on public.prewritten_reviews
  for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Admin all prewritten" on public.prewritten_reviews
  for all to authenticated
  using (public.has_role(auth.uid(),'admin'))
  with check (public.has_role(auth.uid(),'admin'));
