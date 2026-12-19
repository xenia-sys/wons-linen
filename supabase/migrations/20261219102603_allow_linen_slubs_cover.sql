-- Allow the licensed Journal asset without changing existing covers or access policies.
alter table public.journal_posts
  drop constraint journal_posts_cover_check,
  add constraint journal_posts_cover_check check (
    cover in (
      '/editorial/wons-story.webp', '/editorial/women-collection.webp',
      '/editorial/men-collection.webp', '/editorial/linen-weave.webp',
      '/editorial/linen-slubs-detail.webp', '/editorial/pink-styling.webp',
      '/editorial/wons-studio.webp'
    )
    or cover ~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|png|webp|avif)$'
  );
