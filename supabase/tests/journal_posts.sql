-- Local PostgreSQL fixtures only; the test rolls back all its changes.
begin;
do $$
declare
  owner_id uuid := gen_random_uuid();
  editor_id uuid := gen_random_uuid();
  owner_session uuid := gen_random_uuid();
  editor_session uuid := gen_random_uuid();
begin
  insert into auth.users(id,email,email_confirmed_at) values
    (owner_id,'owner-journal@example.invalid',now()), (editor_id,'editor-journal@example.invalid',now());
  insert into auth.sessions(id,user_id) values (owner_session,owner_id), (editor_session,editor_id);
  insert into public.staff_members(email,role) values
    ('owner-journal@example.invalid','owner'), ('editor-journal@example.invalid','marketing_editor');
  perform set_config('wons.test.journal_owner', jsonb_build_object('sub',owner_id,'session_id',owner_session)::text,true);
  perform set_config('wons.test.journal_editor', jsonb_build_object('sub',editor_id,'session_id',editor_session)::text,true);
end $$;
set local role authenticated;
select set_config('request.jwt.claims',current_setting('wons.test.journal_owner'),true);
insert into storage.objects(bucket_id,name) values ('journal-covers','71f82116-653a-4f83-954e-014ea0cc8815.webp');
insert into public.journal_posts(slug,title,body,excerpt,cover,cover_alt) values
  ('draft-fixture','First draft','Woven fabric.','A draft summary.','71f82116-653a-4f83-954e-014ea0cc8815.webp','Woven fabric close up');
do $$
begin
  if not exists (select 1 from public.journal_posts where slug='draft-fixture' and status='draft' and version=1)
    or not exists (select 1 from storage.objects where bucket_id='journal-covers') then
    raise exception 'Owner cannot read a saved draft or preview its cover';
  end if;
end $$;
select set_config('request.jwt.claims',current_setting('wons.test.journal_editor'),true);
do $$
begin
  if exists (select 1 from public.journal_posts where slug='draft-fixture')
    or exists (select 1 from storage.objects where bucket_id='journal-covers') then
    raise exception 'Marketing Editor can read a draft or its cover';
  end if;
  update public.journal_posts set title='Unauthorized' where slug='linen-slubs';
  if found then raise exception 'Marketing Editor can edit a published article'; end if;
  begin
    insert into public.journal_posts(slug,title) values ('editor-insert','Unauthorized');
    raise exception 'Marketing Editor can create a post';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into storage.objects(bucket_id,name) values ('journal-covers','71f82116-653a-4f83-954e-014ea0cc8844.webp');
    raise exception 'Marketing Editor can upload a Journal cover';
  exception when insufficient_privilege then null;
  end;
end $$;
set local role anon;
select set_config('request.jwt.claims','{}',true);
do $$
begin
  if (select count(*) from public.journal_posts) <> 4
    or exists (select 1 from storage.objects where bucket_id='journal-covers') then
    raise exception 'Guest can read a draft or cannot read seeded articles';
  end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claims',current_setting('wons.test.journal_owner'),true);
do $$
begin
  update public.journal_posts set status='published' where slug='draft-fixture' and version=1;
  if not found then raise exception 'Owner cannot publish the draft'; end if;
  update public.journal_posts set title='Stale edit' where slug='draft-fixture' and version=1;
  if found then raise exception 'A stale edit changed published copy'; end if;
  begin
    update public.journal_posts set slug='changed-url' where slug='draft-fixture';
    raise exception 'An editor can break an existing article URL';
  exception when insufficient_privilege then null;
  end;
  if (select count(*) from public.activity_log where entity_type='journal_posts') <> 2 then
    raise exception 'Journal edit did not appear in the activity log';
  end if;
end $$;
set local role anon;
select set_config('request.jwt.claims','{}',true);
do $$
begin
  if not exists (select 1 from public.journal_posts where slug='draft-fixture' and version=2)
    or not exists (select 1 from storage.objects where bucket_id='journal-covers') then
    raise exception 'Published post or cover does not appear for guests';
  end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claims',current_setting('wons.test.journal_owner'),true);
update public.journal_posts set status='draft' where slug='draft-fixture';
set local role anon;
select set_config('request.jwt.claims','{}',true);
do $$
begin
  if exists (select 1 from public.journal_posts where slug='draft-fixture')
    or exists (select 1 from storage.objects where bucket_id='journal-covers') then
    raise exception 'Unpublished article or cover still visible';
  end if;
end $$;
rollback;
select 'PASS: Journal draft and cover privacy, Owner publishing, immutable URLs, revision checks and audit' as result;
