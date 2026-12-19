create table public.journal_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug not in ('new','cover','earth-tones-and-natural-creases')),
  title text not null check (length(btrim(title)) between 1 and 120 and title !~ '[[:cntrl:]]'),
  excerpt text not null default '' check (length(excerpt) <= 300 and excerpt !~ '[[:cntrl:]]'),
  body text not null default '' check (length(body) <= 20000),
  cover text check (cover in ('/editorial/wons-story.webp','/editorial/women-collection.webp','/editorial/men-collection.webp','/editorial/linen-weave.webp','/editorial/pink-styling.webp','/editorial/wons-studio.webp')
    or cover ~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$'),
  cover_alt text not null default '' check (length(cover_alt) <= 250 and cover_alt !~ '[[:cntrl:]]'),
  cover_y integer not null default 50 check (cover_y between 0 and 100),
  source_url text check (length(source_url) <= 1000 and source_url ~ '^https://[^[:space:]]+$'),
  status text not null default 'draft' check (status in ('draft','published')),
  version integer not null default 1 check (version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or (cover is not null and length(btrim(cover_alt)) > 0 and length(btrim(excerpt)) > 0 and body ~ '[^[:space:]]'))
);

create index journal_posts_published_idx on public.journal_posts (created_at desc, slug) where status = 'published';
create index journal_posts_cover_idx on public.journal_posts (cover) where status = 'published';
alter table public.journal_posts enable row level security;
revoke all on public.journal_posts from public, anon, authenticated;
grant select on public.journal_posts to anon, authenticated;
grant insert (slug,title,excerpt,body,cover,cover_alt,cover_y,source_url,status) on public.journal_posts to authenticated;
grant update (title,excerpt,body,cover,cover_alt,cover_y,source_url,status) on public.journal_posts to authenticated;

create policy "Published journal posts are public" on public.journal_posts for select to anon, authenticated using (status = 'published');
create policy "Owner reads drafts" on public.journal_posts for select to authenticated using ((select private.staff_role()) = 'owner');
create policy "Owner creates journal posts" on public.journal_posts for insert to authenticated with check ((select private.staff_role()) = 'owner');
create policy "Owner edits journal posts" on public.journal_posts for update to authenticated
  using ((select private.staff_role()) = 'owner') with check ((select private.staff_role()) = 'owner');

create function private.bump_journal_version() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new is distinct from old then
    new.version := old.version + 1;
    new.updated_at := statement_timestamp();
  end if;
  return new;
end $$;
revoke all on function private.bump_journal_version() from public, anon, authenticated;
create trigger bump_journal_version before update on public.journal_posts for each row execute function private.bump_journal_version();

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('journal-covers','journal-covers',false,3000000,array['image/jpeg','image/png','image/webp','image/avif']);

create policy "Owner uploads journal covers" on storage.objects for insert to authenticated with check (
  bucket_id = 'journal-covers' and (select private.staff_role()) = 'owner'
  and name ~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$'
);
create policy "Owner previews journal covers" on storage.objects for select to authenticated using
  (bucket_id = 'journal-covers' and (select private.staff_role()) = 'owner');
create policy "Published journal covers can be downloaded" on storage.objects for select to anon, authenticated using (
  bucket_id = 'journal-covers'
  and exists (select 1 from public.journal_posts j where j.status = 'published' and j.cover = storage.objects.name)
);

insert into public.journal_posts(slug,title,excerpt,body,cover,cover_alt,cover_y,source_url,status,created_at)
values
('seeing-the-person-before-the-garment','Seeing the person before the garment','The small choices that make a linen silhouette feel natural on the person wearing it.',$post$## Leave a little room to move

Picture a morning in Saigon, with sunlight on the fabric before you step out the door. How the linen feels in that moment matters more to us than a seasonal trend.

A dress should let you walk comfortably. A shirt should feel at home in a morning meeting and at coffee later that afternoon. The design starts with those everyday moments.

## Look inside the garment

Turn a favourite piece inside out and you notice the things you might miss on a hanger: the way a seam sits, the depth of a hem, the space around a collar. These details shape how the garment feels each time you wear it.$post$,
'/editorial/wons-story.webp','A white linen dress in warm afternoon light',62,null,'published',now()),
('from-flax-fields-to-the-atelier','From Flax to Fabric: How Linen Takes Shape','Before a sleeve is cut or a hem is sewn, flax has already taken a long journey from plant to cloth.',$post$## From a stem to a thread

Linen starts with the fibres in the stem of a flax plant. After harvest, a process called retting loosens the material that binds those fibres to the stem. The fibres can then be separated, combed and spun into yarn. A loom interlaces that yarn to make cloth.

The same fibre can make fabrics that feel quite different. A finer yarn and an open weave can give a shirt an airy feel. A cloth with more body can help a pair of trousers hold a clean line. The weight tells you something about the fabric; the weave and finish help explain how it will move.

## Before the first cut at WONS

We wash and pre-shrink the linen for our pure linen pieces before cutting and sewing. We look at how the cloth falls, where it holds a fold, and whether it suits the shape we’re making. There’s a difference between the cloth you’d choose for a dress that moves as you walk and the cloth you’d reach for to give a shirt a little more structure.

You can see that difference without knowing the weight of the fabric. Lift the edge of a sleeve or let a hem fall back into place. The way it settles tells you a little about the cloth that went into it.$post$,
'/editorial/women-collection.webp','Natural-toned linen garments and softly folded fabric by the WONS studio window',59,'https://allianceflaxlinenhemp.eu/en/european-flax-linen-environmental-features','published',now()-interval '1 second'),
('linen-slubs','Linen Slubs: The Small Details in the Weave','A closer look at the tiny variations that give linen texture, and how to tell them apart from a snag.',$post$## A thicker spot in the yarn

Hold linen near a window and look along the threads. You may notice a spot where a yarn widens briefly, then narrows again. That small change in thickness is called a slub. In a linen weave it can catch the light differently, even when the whole cloth is dyed the same colour.

## A slub or a snag?

A slub sits within the weave. The yarn is thicker at that point, but it continues along its line. A snag usually leaves a loose or raised loop where a thread has been pulled. If you’re unsure about a spot on a WONS piece, send us a close-up before trying to pull or trim it.

## What the texture can tell you

Both smooth and visibly textured fabrics can be linen, and slubs can appear in other fibres too. If you’re checking whether a piece is 100% linen, start with its composition label and the product details. At WONS, we enjoy the tiny variations you can see up close: in daylight, they give even the quietest colour a little depth.$post$,
'/editorial/linen-weave.webp','Close-up of the crossing yarns in light natural linen',54,'https://linenia.ca/blogs/fabric-and-care/natural-slubs-the-imperfections-that-prove-your-linen-is-pure','published',now()-interval '2 seconds'),
('linen-from-weekday-to-weekend','Linen from weekday to weekend','Simple combinations that let your favourite linen pieces carry you from work to the weekend.',$post$## Start with two tones

Pair white with oat for a soft tonal look, olive with black for more contrast, or a pink top with white shorts for a slower afternoon.

A change of shoes or a woven bag can take the same outfit into the rest of the day. Start with the pieces you already reach for and change one detail at a time.$post$,
'/editorial/pink-styling.webp','A soft pink linen top with white shorts',32,null,'published',now()-interval '3 seconds');

-- Record Owner edits after launch; the migration baseline itself is not a staff edit.
create trigger audit_journal_posts after insert or update on public.journal_posts
  for each row execute function private.audit_change();
