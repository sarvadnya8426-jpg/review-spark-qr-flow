create table if not exists public.business_permissions (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  can_edit_words boolean not null default true,
  can_edit_reviews boolean not null default false
);
--> statement-breakpoint
grant select, insert, update, delete on public.business_permissions to authenticated;
grant all on public.business_permissions to service_role;
alter table public.business_permissions enable row level security;
create policy "Admin all permissions" on public.business_permissions for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "Owner reads own permissions" on public.business_permissions for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
--> statement-breakpoint
-- Keywords: restrictive rules apply on top of the existing owner rules.
create policy "Words permission insert" on public.tags as restrictive for insert to authenticated
  with check (public.has_role(auth.uid(),'admin') or coalesce(
    (select p.can_edit_words from public.business_permissions p where p.business_id = tags.business_id), true));
create policy "Words permission update" on public.tags as restrictive for update to authenticated
  using (public.has_role(auth.uid(),'admin') or coalesce(
    (select p.can_edit_words from public.business_permissions p where p.business_id = tags.business_id), true));
create policy "Words permission delete" on public.tags as restrictive for delete to authenticated
  using (public.has_role(auth.uid(),'admin') or coalesce(
    (select p.can_edit_words from public.business_permissions p where p.business_id = tags.business_id), true));
--> statement-breakpoint
create or replace function public.protect_hidden_words()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.hidden_tag_ids is distinct from old.hidden_tag_ids
     and auth.uid() is not null
     and not public.has_role(auth.uid(),'admin')
     and exists (select 1 from public.business_permissions p
                 where p.business_id = old.id and not p.can_edit_words) then
    raise exception 'Keyword editing is turned off for this business.' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_hidden_words on public.businesses;
create trigger protect_hidden_words before update on public.businesses
  for each row execute function public.protect_hidden_words();
--> statement-breakpoint
create policy "Owner edits permitted prewritten" on public.prewritten_reviews for all to authenticated
  using (exists (select 1 from public.businesses b join public.business_permissions p on p.business_id = b.id
                 where b.id = prewritten_reviews.business_id and b.owner_id = auth.uid() and p.can_edit_reviews))
  with check (exists (select 1 from public.businesses b join public.business_permissions p on p.business_id = b.id
                 where b.id = prewritten_reviews.business_id and b.owner_id = auth.uid() and p.can_edit_reviews));
