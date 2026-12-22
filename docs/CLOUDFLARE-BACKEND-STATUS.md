# Cloudflare backend implementation status

## Included in this branch
- D1 migration `migrations/0001_store_reviews.sql` for product records, moderated reviews, import batch tracking and admin audit events.
- Public Pages Function `GET /api/reviews?product=<slug>`: returns approved product-specific reviews; if none exist, returns approved general reviews as a clearly identified fallback.
- Public Pages Function `POST /api/reviews`: validates and stores submissions as pending; no submitted review is published automatically.
- Admin Pages Function `GET/PATCH /api/admin/reviews`: list and moderate reviews. This route MUST be protected by Cloudflare Access before use.

## Not deployed / not production-ready
The account currently has no D1 database. A create-database API request returned Cloudflare internal error 7500, so no database ID exists and no D1 binding can yet be attached to Pages. Cloudflare Access is also not enabled on the account (the Access API reports `access.api.error.not_enabled`). The admin endpoint must not be exposed publicly.

## R2-independent work
Review text, ratings, product associations, moderation status and audit data are database records and do not need R2. R2 is only needed for binary objects such as uploaded review photos, product images, videos and private payment receipts. Those uploads are intentionally not implemented in this branch.

## Required provisioning before deployment
1. Enable Cloudflare Zero Trust / Access for the account and choose the Access team domain.
2. Create an Access self-hosted application protecting the admin path and `/api/admin/*`; create an allow policy for the store owner's confirmed email(s). Do not guess or broaden the allowlist.
3. Provision the D1 database `al-khair-attars-store` and apply migration `0001_store_reviews.sql`.
4. Attach the D1 database to the Pages project using binding name `DB`.
5. Deploy this branch to a preview and test public review submission, pending moderation, approval, product-specific review precedence and general-review fallback.
6. Only then expose admin functionality. Never add customer testimonials or ratings unless supplied and verified.

## Known frontend and business-data work still pending
The storefront still uses visual product bottle placeholders and the original registered logo/font assets are not present in the repository. Existing product/blog copy remains draft content; translations, exact prices, stock and editorial approval are not complete. Product checkout, payment verification, customer/order persistence, appointment scheduling, complete CMS CRUD and robust import/export are not yet implemented. R2-dependent image/receipt upload work remains deferred.
