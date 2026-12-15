do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'businesses'
                   and column_name = 'whatsapp_number') then
    alter table public.businesses add column whatsapp_number text
      check (whatsapp_number is null or whatsapp_number ~ '^\+[1-9][0-9]{10,14}$');

    -- One time: start each shop with its current business mobile number.
    update public.businesses b set whatsapp_number = '+' || n.d
    from (
      select id,
        case when length(regexp_replace(mobile_number, '\D', '', 'g')) = 10
             then '91' || regexp_replace(mobile_number, '\D', '', 'g')
             else regexp_replace(mobile_number, '\D', '', 'g') end as d
      from public.businesses where mobile_number is not null
    ) n
    where b.id = n.id and n.d ~ '^[1-9][0-9]{10,14}$';
  end if;
end
$$;
