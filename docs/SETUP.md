# Project setup

Verified on 2026-10-16:

- Public GitHub repository: https://github.com/xenia-sys/wons-linen, production branch main.
- Vercel project: wons-linen, ID prj_mDxtG8QmSsvxzmEYcANuGDAeK4Kl, account team_TeJvTdxaTdqJwtuVI310fE8k.
- Git integration is connected. Pushes use Vercel's Git deployment pipeline.
- Supabase organization: xenia-sys's Org (okdhtacryxvtoojfocaq).
- Dedicated Supabase project: wons-linen, ref imgjlzoodxggihhljojf, Singapore ap-southeast-1, Free creation cost quoted USD 0/month.
- Supabase URL and modern publishable key are configured in Vercel production, preview and development; CHECKOUT_ENABLED=false in all three.
- Local .env.local is ignored by Git and contains only the public configuration and checkout flag. Local Vercel pointer matches the project above. CLI authentication/env pull have not been set up; connector configuration was used.
- Server-only secret/service-role key has NOT been provisioned. Add one only when a reviewed server-side feature actually needs it; never expose it in public code or preview builds.
- Verified: SQL connection to the new WONS database and HTTP 200 from its public Auth settings endpoint using the publishable key. The REST OpenAPI root requires a secret key and is intentionally not used for public-key verification.
- The native storefront now reads products and variants from the public catalog using the publishable key. The preview migration creates 6 demo products and 42 variants; this is illustrative catalog data, not real inventory.
- Both catalog tables have RLS and explicit SELECT grants for anon/authenticated. Hidden products and variants are excluded for guests and non-staff. The product administration migration grants authenticated writes behind active staff policies. No privileged key has been added; administration is disabled in preview deployments.

## Source project pause and backup

The owner explicitly authorized pausing xenia-sys's Project (dixkduoxmgewwcezkcls) after backup. Its status was verified INACTIVE. Studio Hub was not modified.

The private backup was saved outside this repository. It contains 14 business tables (181 rows), schema metadata and SQL references, 6 non-secret account records, and all 4 Storage files. Business/Storage row counts and checksums matched a second source query. Download sizes and ZIP CRC were verified. It is a selective logical export, not pg_dump or a full environment clone: no passwords, sessions, tokens, API secrets or external Auth settings. Restoration into another project has not been tested. Resume of the original project remains the preferred recovery method. Never commit this backup or customer data to this public repository.

## Development

npm ci
npm run check:env
npm run check:supabase
npm run dev
npm run typecheck
npm test
npm run build

The public-client helper in lib/supabase.ts is for public reads only. Administration uses each verified staff session with RLS, not a service key. See docs/ADMIN.md for permissions, account activation and environment isolation. All exposed tables must have RLS. Preview must not obtain production data write privileges.

The homepage, Women/Men catalog, product pages, search, category filters, price sorting and bag are native Next.js components. Noto Sans and Noto Serif are self-hosted with their OFL licenses. The original mockup remains at /design-preview.html for design reference only.

The homepage Linen Palette and craftsmanship poster are stored in `lib/editorial.ts`. The Owner can manage Journal articles at `/admin/journal`; published articles appear on the storefront and drafts remain private. Uploads use a private Storage bucket, with guest downloads limited to covers of published posts. The palette is editorial and separate from product variants and inventory. When a brand film is ready, set the approved MP4 URL and its English caption track in `craftsmanshipFilm`; the homepage will show a player instead of the poster layout. The existing Admin controls still manage storefront covers and the Our Story and Client Care text.

**New Arrivals** features the published styles selected in Products first and fills remaining slots up to 12 with automatic selections, newest by date added. If more than 12 styles are selected, all are shown. Changing a featured style back to Women or Men excludes it from New Arrivals. Other edits do not make a style newer. If no real styles are published, the page shows an empty collection instead of sample products. Product galleries show a horizontal thumbnail rail below the main image. The main and enlarged galleries follow a mouse drag or touch swipe and settle on the selected image. Arrows, thumbnails and keyboard controls also change the selected image.

The storefront currency selector defaults to VND and remembers the visitor's choice in browser storage. USD is an estimate based on Frankfurter's USD/VND reference rate, fetched on demand by `/api/display-currency` and cached. If the rate is unavailable, the storefront displays VND. Catalog prices, admin pricing, and bag calculations remain in VND.

The bag stores only variant IDs and quantities under wons.bag.v1 in browser localStorage. It revalidates against the current catalog, uses valid sale prices and never trusts a stored price. Only published non-demo products appear on the storefront or can be ordered. Removed sample variants drop out of saved bags on reload. Checkout collects real guest order details only when ordering is available. Orders reserve stock and go to the Owner inbox for manual confirmation; no online payment is collected. Customer account activation is documented in [CUSTOMER-ACCOUNTS.md](CUSTOMER-ACCOUNTS.md); account access is optional and separate from staff administration.

The order gateway requires `VERCEL_ENV=production`, a production-only sensitive `WONS_ORDER_GATEWAY_SECRET`, and its matching digest in the private database gateway table. Do not put this secret or its digest in source or preview. The old `CHECKOUT_ENABLED` value is not used. Before publishing real products, verify product photography, actual prices and stock, client-care contacts, policy wording, and the team's manual confirmation and payment process. See [ORDERS.md](ORDERS.md) for the workflow and acceptance checks.

Orders are currently paused in code (`ORDERS_PAUSED_BY_DEFAULT` in `lib/checkout-config.ts`): product pages, the bag, checkout and the order API stay closed, and the header and footer say orders are paused. To reopen, set it to `false` and deploy, or set `WONS_ORDERS_PAUSED=false` in Vercel Production and redeploy (`true` pauses again). The gateway secret stays in place.

Migration history is tracked in supabase/migrations. The file version matches the migration applied to the hosted WONS project. Apply only to the dedicated project; never to Studio Hub or the paused source project.
