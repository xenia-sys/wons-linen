create table public.materials_palette (
  id text primary key check (id = 'homepage'),
  revision integer not null default 0 check (revision >= 0),
  content jsonb check (content is null or (
    jsonb_typeof(content) = 'object' and content ? 'shades'
    and jsonb_typeof(content->'shades') = 'array'
    and jsonb_array_length(content->'shades') = 6
    and octet_length(content::text) <= 50000
  ))
);
alter table public.materials_palette enable row level security;
insert into public.materials_palette (id) values ('homepage');
revoke all on public.materials_palette from public, anon, authenticated;
grant select on public.materials_palette to anon, authenticated;
grant update(content, revision) on public.materials_palette to authenticated;
create policy "Read published linen palette" on public.materials_palette
  for select to anon, authenticated using (true);
create policy "Owner updates linen palette" on public.materials_palette
  for update to authenticated using ((select private.staff_role()) = 'owner')
  with check ((select private.staff_role()) = 'owner' and content is not null);
create policy "Owner uploads linen styling photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'storefront-images' and (select private.staff_role()) = 'owner'
    and name ~ '^materials/[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$');
create trigger audit_materials_palette after update on public.materials_palette
  for each row execute function private.audit_change();
