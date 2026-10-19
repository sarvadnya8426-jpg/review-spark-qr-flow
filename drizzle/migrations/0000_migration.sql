create type public.app_role as enum ('admin','owner');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy "Admins read all roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  slug text not null unique,
  name text not null,
  google_review_url text not null default '',
  is_active boolean not null default true,
  hidden_tag_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  constraint slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
create unique index businesses_owner_unique on public.businesses(owner_id);
grant select on public.businesses to anon;
grant select, insert, update, delete on public.businesses to authenticated;
grant all on public.businesses to service_role;
alter table public.businesses enable row level security;
create policy "Public reads active" on public.businesses for select to anon, authenticated using (is_active = true);
create policy "Owner reads own" on public.businesses for select to authenticated using (owner_id = auth.uid());
create policy "Owner inserts own" on public.businesses for insert to authenticated with check (owner_id = auth.uid());
create policy "Owner updates own" on public.businesses for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "Owner deletes own" on public.businesses for delete to authenticated using (owner_id = auth.uid());
create policy "Admin selects all" on public.businesses for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admin updates all" on public.businesses for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admin deletes all" on public.businesses for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  label_en text not null,
  label_hi text,
  label_mr text,
  sort_order int not null default 0
);
grant select on public.tags to anon;
grant select, insert, update, delete on public.tags to authenticated;
grant all on public.tags to service_role;
alter table public.tags enable row level security;
create policy "Public reads default and active tags" on public.tags for select to anon, authenticated
  using (business_id is null or exists (select 1 from public.businesses b where b.id = business_id and b.is_active));
create policy "Owner reads own tags" on public.tags for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Owner inserts own tags" on public.tags for insert to authenticated
  with check (business_id is not null and exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Owner updates own tags" on public.tags for update to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Owner deletes own tags" on public.tags for delete to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Admin all tags" on public.tags for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  type text not null check (type in ('scan','copy','google_click')),
  language text not null default 'en' check (language in ('en','hi','mr')),
  created_at timestamptz not null default now()
);
create index events_business_created on public.events(business_id, created_at);
grant insert on public.events to anon;
grant select, insert on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "Public inserts events for active" on public.events for insert to anon, authenticated
  with check (exists (select 1 from public.businesses b where b.id = business_id and b.is_active));
create policy "Owner reads own events" on public.events for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
create policy "Admin reads events" on public.events for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admin deletes events" on public.events for delete to authenticated using (public.has_role(auth.uid(),'admin'));
grant delete on public.events to authenticated;

create or replace function public.slug_available(_slug text, _exclude uuid default null)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.businesses where slug = _slug and (_exclude is null or id <> _exclude))
$$;
grant execute on function public.slug_available(text, uuid) to authenticated;

create or replace function public.admin_businesses()
returns table (id uuid, owner_id uuid, owner_email text, slug text, name text, google_review_url text, is_active boolean, created_at timestamptz, scans bigint, copies bigint, clicks bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'not authorized'; end if;
  return query
  select b.id, b.owner_id, u.email::text, b.slug, b.name, b.google_review_url, b.is_active, b.created_at,
    count(e.*) filter (where e.type='scan'), count(e.*) filter (where e.type='copy'), count(e.*) filter (where e.type='google_click')
  from public.businesses b
  left join auth.users u on u.id = b.owner_id
  left join public.events e on e.business_id = b.id
  group by b.id, u.email
  order by b.created_at desc;
end $$;
revoke execute on function public.admin_businesses() from public, anon;
grant execute on function public.admin_businesses() to authenticated;

create or replace function public.handle_new_user_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_roles(user_id, role) values (new.id, 'owner') on conflict do nothing;
  if lower(new.email) = 'sarvadnyadhole@gmail.com'
     and not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_auth_user_created_role after insert on auth.users
  for each row execute function public.handle_new_user_role();

insert into public.tags (business_id, label_en, label_hi, label_mr, sort_order) values
(null,'Good quality','अच्छी क्वालिटी','चांगली गुणवत्ता',1),
(null,'Fair prices','सही दाम','योग्य किंमत',2),
(null,'Friendly staff','मिलनसार स्टाफ','मनमिळाऊ कर्मचारी',3),
(null,'Fast service','तेज़ सर्विस','जलद सेवा',4),
(null,'Wide variety','बहुत सारी वैरायटी','भरपूर व्हरायटी',5),
(null,'Clean shop','साफ़-सुथरी दुकान','स्वच्छ दुकान',6),
(null,'Trustworthy','भरोसेमंद','विश्वासू',7),
(null,'Helpful advice','काम की सलाह','उपयुक्त सल्ला',8),
(null,'Easy to find','आसानी से मिल जाती है','सहज सापडते',9),
(null,'Value for money','पैसा वसूल','पैशांचं पुरेपूर मोल',10),
(null,'Genuine products','असली सामान','अस्सल माल',11),
(null,'Quick delivery','जल्दी डिलीवरी','लवकर डिलिव्हरी',12);