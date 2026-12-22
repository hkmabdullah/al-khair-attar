# Cloudflare backend implementation status

## Implemented in the repository

- D1 migration `migrations/0001_store_reviews.sql` defines products, moderated reviews, import batches and admin audit events.
- Public Pages Function `GET /api/reviews?product=<slug>` returns approved product-specific reviews; general approved reviews are a fallback only when no product-specific approved reviews exist.
- Public Pages Function `POST /api/reviews` validates submissions and stores them as pending. It rejects mismatched browser origins when an Origin header is present and caps request size.
- Admin Pages Functions `GET/PATCH /api/admin/reviews` are protected by `functions/api/admin/_middleware.ts`.
- Admin middleware fails closed unless `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` are configured, and verifies the Cloudflare Access JWT signature, issuer, audience and expiry using the Access public keys.
- Review moderation writes an audit event to `admin_audit_log` in the same D1 batch as the status update.

## Verified Cloudflare account resources (22-23 December 2026)

- D1 database `al-khair-attars-store` exists (ID is stored in the Cloudflare account, not in this document).
- A direct query to `sqlite_master` confirmed `products`, `reviews`, `review_import_batches`, `admin_audit_log` and the review indexes. Do not recreate the database or rerun the initial migration without checking migration state.
- The Pages project is `al-khair-attars-preview`; its current hostname is `al-khair-attars-preview.pages.dev`.
- The Pages project is not connected to a Git repository in its Cloudflare source configuration. Its deployments were ad-hoc uploads.
- The current Pages project has no confirmed D1 `DB` binding.
- Cloudflare Access is not enabled on the account yet.
- The Pages project currently has no custom production domain attached.

## Required provisioning before the admin API can be used

1. Enable Cloudflare Zero Trust / Access and choose the account's Access team domain.
2. Create a Self-hosted Access application for the Pages hostname and protect `/api/admin/*` (and the admin UI path when it becomes a real application).
3. Add a restrictive allow policy for the store owner's confirmed email address. Do not guess or broaden the allowlist.
4. Set Pages environment variables `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in both Preview and Production. Use the Access team domain (host or HTTPS origin) and the exact audience tag from the Access application.
5. Attach the existing D1 database to the Pages project using binding name `DB`.
6. Deploy to Preview and verify: unauthenticated admin requests are rejected; authenticated admin requests can list/moderate reviews; status changes create audit records.
7. Verify public review submission, size/origin validation, moderation and product-specific review precedence.
8. Only then consider Production rollout.

## Architecture decision

This repository uses Cloudflare Pages Functions under `functions/`. Do not introduce a parallel standalone Worker entry point or a new `wrangler.jsonc` solely to host these existing Pages Functions. Revisit a Worker migration only as a separate, explicitly planned architecture change.

## Remaining security and product work

- Public review endpoint still needs Cloudflare rate limiting / bot mitigation (for example Turnstile plus server-side verification or an account-supported rate limiter).
- The admin UI is still a visual prototype, not a complete authenticated CMS.
- Products, customers, orders, checkout, payment verification and appointment booking are not complete.
- Private receipt/image storage is deferred; do not store sensitive receipt files in public static assets.
- Product images, original registered logo, licensed Urdu font, verified catalogue, local prices and translations still need management-provided source data.
- Do not claim production readiness until browser testing, security tests, deployment verification and business-data approval are complete.
