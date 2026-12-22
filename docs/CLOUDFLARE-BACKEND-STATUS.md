# Cloudflare backend implementation status

## Repository implementation
- D1 migration `migrations/0001_store_reviews.sql` defines products, moderated reviews, import batch tracking and admin audit events.
- Public Pages Function `GET /api/reviews?product=<slug>` returns approved product-specific reviews; approved general reviews are fallback only when the product has no approved product-specific reviews.
- Public Pages Function `POST /api/reviews` validates submissions and stores them as pending.
- Admin Pages Function `GET/PATCH /api/admin/reviews` lists and moderates reviews.
- `functions/_middleware.ts` now verifies the Cloudflare Access JWT cryptographically for every `/api/admin/*` request. It checks RS256 signature, issuer, expiry, not-before and the configured Access AUD. Missing configuration fails closed with HTTP 503; absent or invalid JWT returns HTTP 401.

## Verified Cloudflare account state (23 December 2026)
- Existing D1 database: `al-khair-attars-store`.
- Existing database ID: `78be8691-1542-40dd-a432-e282c5df4b40`.
- A direct SQL inspection previously confirmed the migration tables exist: `products`, `reviews`, `review_import_batches`, `admin_audit_log`, plus review indexes. The D1 list endpoint's `num_tables` field reported zero, which conflicts with the direct SQL inspection; do not treat that summary field as authoritative.
- Cloudflare Pages project: `al-khair-attars-preview`, with only its `.pages.dev` hostname attached.
- The project is not connected to GitHub. Its latest preview deployment was an ad-hoc upload and did not include Pages Functions (`uses_functions=false`). The older canonical deployment reported Pages Functions, but it is not the latest code.
- GitHub connection attempts previously returned Cloudflare error `8000011`; this remains unresolved.
- Cloudflare Access is not enabled on the account. The Access API returned `access.api.error.not_enabled`.
- No D1 `DB` binding was visible in the Pages project's deployment configuration.

## Required configuration before admin API use
1. Enable Cloudflare Zero Trust / Access and choose the account's Access team domain.
2. Create a self-hosted Access application protecting `/api/admin/*`, with an allow policy for the store owner's confirmed email address(es).
3. Configure Pages environment variables for both Preview and Production:
   - `ACCESS_TEAM_DOMAIN`: Access team hostname (hostname or https URL; do not include a path).
   - `ACCESS_AUD`: the Access application's AUD tag.
4. Attach the existing D1 database to the Pages project with binding name `DB`.
5. Deploy a preview that includes the `functions/` directory and verify that the public review API works while admin API requests without a valid Access JWT are rejected.
6. Do not rerun the existing migration or create a second database unless a fresh schema inspection proves it is necessary.

## Deployment architecture decision
This repository currently contains a static HTML storefront plus Cloudflare Pages Functions. The existing project is a Pages project, not a standalone Worker project. Do not replace it with a new Worker entry point or add a Worker-only `wrangler.jsonc` configuration as a shortcut. First restore the existing Pages + GitHub deployment flow. A future migration to Workers must be an explicit architecture decision.

## Remaining production blockers
- GitHub-to-Pages source connection and fresh commit-triggered deployment.
- Cloudflare Access enablement, application policy and Pages environment variables.
- D1 `DB` binding.
- Real admin authentication and role-based permissions beyond the protected review endpoint.
- Product, customer, order and payment persistence; checkout is not implemented.
- Private receipt/image storage remains deferred; R2 is not enabled.
- Review frontend integration, abuse controls and production testing.
- Original logo, licensed Urdu font, verified product images, catalogue, prices and sizes.
- Full multilingual product/category/blog content and language-specific SEO.
- Browser-based desktop/mobile, accessibility, performance and end-to-end tests.

## Security rule
Never expose `/api/admin/*` publicly. The middleware in this branch is fail-closed, but it only becomes active when the Pages Functions deployment includes `functions/_middleware.ts`. Do not enable the admin interface until Cloudflare Access and the Pages environment variables are configured and the deployed behavior has been tested.
