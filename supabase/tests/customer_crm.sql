-- Isolated PostgreSQL CRM fixtures. Never use actual customer data here.
begin;
do $$
declare o uuid := gen_random_uuid(); m uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  so uuid := gen_random_uuid(); sm uuid := gen_random_uuid(); sc uuid := gen_random_uuid();
begin
  insert into auth.users(id,email,email_confirmed_at) values (o,'crm-owner@example.invalid',now()),(m,'crm-editor@example.invalid',now()),(c,'crm-customer@example.invalid',now());
  insert into auth.sessions(id,user_id) values (so,o),(sm,m),(sc,c);
  insert into public.staff_members(email,role) values ('crm-owner@example.invalid','owner'),('crm-editor@example.invalid','marketing_editor');
  perform set_config('wons.crm.owner', jsonb_build_object('sub',o,'session_id',so)::text,true);
  perform set_config('wons.crm.editor', jsonb_build_object('sub',m,'session_id',sm)::text,true);
  perform set_config('wons.crm.customer', jsonb_build_object('sub',c,'session_id',sc)::text,true);
  perform set_config('wons.crm.owner_session', so::text,true);
end $$;

set local role authenticated;
select set_config('request.jwt.claims',current_setting('wons.crm.owner'),true);
do $$
declare target uuid; event_id uuid; v integer;
begin
  insert into public.wons_crm_customers(full_name,segment,purchases) values
    ('Fixture Customer','domestic','[{"description":"Fixture shirt","size":"M"}]') returning id,version into target,v;
  if v <> 1 then raise exception 'New CRM profile version not set'; end if;
  insert into public.wons_crm_birthdays(full_name,birthday,month,customer_id)
    values ('Fixture Customer','02/12',12,target) returning id into event_id;
  update public.wons_crm_customers set profile_notes='Fixture note' where id=target and version=1 returning version into v;
  if v is distinct from 2 then raise exception 'Profile version did not advance'; end if;
  update public.wons_crm_customers set profile_notes='Stale edit' where id=target and version=1;
  if found then raise exception 'Stale profile edit was accepted'; end if;
  update public.wons_crm_birthdays set notes='Fixture birthday reminder' where id=event_id and version=1 returning version into v;
  if v is distinct from 2 then raise exception 'Birthday version did not advance'; end if;
  begin update public.wons_crm_customers set source_key='manual-overwrite' where id=target;
    raise exception 'Import provenance could be overwritten'; exception when insufficient_privilege then null; end;
  perform set_config('wons.crm.profile',target::text,true);
end $$;

select set_config('request.jwt.claims',current_setting('wons.crm.editor'),true);
do $$
declare target uuid := current_setting('wons.crm.profile')::uuid; v integer;
begin
  if not exists(select 1 from public.wons_crm_customers where id=target) or not exists(select 1 from public.wons_crm_birthdays where customer_id=target) then
    raise exception 'Marketing cannot read existing CRM data'; end if;
  update public.wons_crm_customers set profile_notes='Marketing edit' where id=target and version=2 returning version into v;
  if v is distinct from 3 then raise exception 'Marketing could not edit an existing profile'; end if;
  update public.wons_crm_birthdays set notes='Marketing reminder' where customer_id=target and version=2 returning version into v;
  if v is distinct from 3 then raise exception 'Marketing could not edit an existing birthday'; end if;
  begin insert into public.wons_crm_customers(full_name,segment) values ('Fixture unauthorized','domestic');
    raise exception 'Marketing added a profile'; exception when insufficient_privilege then null; end;
  begin insert into public.wons_crm_birthdays(full_name,birthday,month) values ('Fixture unauthorized','17/12',12);
    raise exception 'Marketing added a birthday'; exception when insufficient_privilege then null; end;
  begin delete from public.wons_crm_customers where id=target;
    raise exception 'Marketing deleted a profile'; exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims',current_setting('wons.crm.customer'),true);
do $$ begin
  if exists(select 1 from public.wons_crm_customers) or exists(select 1 from public.wons_crm_birthdays) then raise exception 'Storefront customer read CRM data'; end if;
end $$;

set local role anon;
select set_config('request.jwt.claims','{}',true);
do $$ begin
  begin perform 1 from public.wons_crm_customers; raise exception 'Guest read private CRM'; exception when insufficient_privilege then null; end;
  begin perform 1 from public.wons_crm_birthdays; raise exception 'Guest read private birthday data'; exception when insufficient_privilege then null; end;
end $$;

reset role;
delete from auth.sessions where id=current_setting('wons.crm.owner_session')::uuid;
set local role authenticated;
select set_config('request.jwt.claims',current_setting('wons.crm.owner'),true);
do $$ begin
  if exists(select 1 from public.wons_crm_customers) or exists(select 1 from public.wons_crm_birthdays) then raise exception 'Revoked session read CRM data'; end if;
end $$;
rollback;
select 'PASS: CRM Owner writes, Marketing read/edit only, birthday links, version checks, and denial for guests, customers and revoked sessions' as result;
