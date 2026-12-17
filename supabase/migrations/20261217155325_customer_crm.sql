-- CRM records are staff notes, separate from storefront accounts and checkout.
create table public.wons_crm_customers (
  id uuid primary key default gen_random_uuid(),
  source_key text unique,
  source_row integer check (source_row > 0),
  source_number integer,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 180),
  segment text not null check (segment in ('domestic', 'international')),
  phone text not null default '' check (length(phone) <= 100),
  birthday text not null default '' check (length(birthday) <= 200),
  size_notes text not null default '' check (length(size_notes) <= 500),
  age_group text not null default '' check (length(age_group) <= 200),
  profile_notes text not null default '' check (length(profile_notes) <= 10000),
  purchases jsonb not null default '[]'::jsonb check (
    case when jsonb_typeof(purchases) = 'array' then jsonb_array_length(purchases) <= 100
      and pg_column_size(purchases) <= 100000 else false end
  ),
  version integer not null default 1,
  created_at timestamptz not null default now()
);

create table public.wons_crm_birthdays (
  id uuid primary key default gen_random_uuid(),
  source_key text unique,
  source_row integer check (source_row > 0),
  source_number integer,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 180),
  birthday text not null check (char_length(btrim(birthday)) between 1 and 200),
  month smallint not null check (month between 1 and 12),
  notes text not null default '' check (length(notes) <= 10000),
  customer_id uuid references public.wons_crm_customers(id) on delete set null,
  version integer not null default 1,
  created_at timestamptz not null default now()
);
create index wons_crm_birthdays_customer_idx on public.wons_crm_birthdays(customer_id) where customer_id is not null;

alter table public.wons_crm_customers enable row level security;
alter table public.wons_crm_birthdays enable row level security;
revoke all on public.wons_crm_customers, public.wons_crm_birthdays from public, anon, authenticated;

grant select on public.wons_crm_customers, public.wons_crm_birthdays to authenticated;
grant insert(full_name, segment, phone, birthday, size_notes, age_group, profile_notes, purchases),
  update(full_name, segment, phone, birthday, size_notes, age_group, profile_notes, purchases)
  on public.wons_crm_customers to authenticated;
grant insert(full_name, birthday, month, notes, customer_id), update(full_name, birthday, month, notes, customer_id)
  on public.wons_crm_birthdays to authenticated;

create policy "Owner reads customer CRM" on public.wons_crm_customers
  for select to authenticated using ((select private.staff_role()) = 'owner');
create policy "Owner adds customer CRM" on public.wons_crm_customers
  for insert to authenticated with check ((select private.staff_role()) = 'owner');
create policy "Owner edits customer CRM" on public.wons_crm_customers
  for update to authenticated using ((select private.staff_role()) = 'owner')
  with check ((select private.staff_role()) = 'owner');
create policy "Owner reads CRM birthdays" on public.wons_crm_birthdays
  for select to authenticated using ((select private.staff_role()) = 'owner');
create policy "Owner adds CRM birthdays" on public.wons_crm_birthdays
  for insert to authenticated with check ((select private.staff_role()) = 'owner');
create policy "Owner edits CRM birthdays" on public.wons_crm_birthdays
  for update to authenticated using ((select private.staff_role()) = 'owner')
  with check ((select private.staff_role()) = 'owner');

create function private.bump_crm_version() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.version := old.version + 1;
  return new;
end $$;
revoke all on function private.bump_crm_version() from public, anon, authenticated;
create trigger bump_crm_customer_version before update on public.wons_crm_customers
  for each row execute function private.bump_crm_version();
create trigger bump_crm_birthday_version before update on public.wons_crm_birthdays
  for each row execute function private.bump_crm_version();
