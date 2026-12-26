# Cloudflare deployment and backend status

Last checked: 2026-12-26.

## Confirmed live Cloudflare resources

- The account has an existing Worker named `al-khair-attars-preview`.
- The Worker has Workers.dev and version preview URLs enabled.
- Its deployed version at the time of inspection was `94eed9fe-26b4-4590-b619-67201c25e864` (100% of the Worker deployment).
- Static assets are served through the `ASSETS` binding.
- The existing D1 database `al-khair-attars-store` is attached through binding `DB`, database ID `78be8691-1542-40dd-a432-e282c5df4b40`.
- The deployed Worker handles `GET/POST /api/reviews` and `GET/PATCH /api/admin/reviews`. Review submissions are pending moderation; admin routes validate the Cloudflare Access JWT and return 503 when Access settings are absent.
- No custom domain or route was attached to this Worker when checked. The workers.dev hostname is active.

## Repository deployment correction

The repository previously had Pages Functions under `functions/api/`, but the actual active target is a standalone Cloudflare Worker with Static Assets. The Worker source and configuration are now version-controlled:

- `src/index.js` — Worker API routing and Access JWT validation.
- `wrangler.jsonc` — Worker name, existing D1 binding and Static Assets.
- `scripts/build-static.mjs` — copies only the public site into `dist/`; it deliberately excludes admin preview, source files, docs, migrations and ZIP archives.
- `package.json` — Wrangler commands.

The old Pages Functions are retained as historical/legacy source for now; they are not the deployment entry point for the standalone Worker. Do not delete the separate legacy Pages project or alter production DNS as part of this fix.

## Vercel status

A repository-wide tree and code search found no Vercel project file, Vercel build workflow, or Vercel code reference. There is no Vercel deployment target configured in this repository. The deployment issue was the absence of a version-controlled Worker build configuration and an unconfirmed GitHub-to-Cloudflare Builds connection, not an active Vercel deployment file.

## Required Cloudflare connection

In Cloudflare Dashboard → Workers & Pages → `al-khair-attars-preview` → Settings → Builds:
1. Connect the GitHub repository.
2. Select `fix/cloudflare-only-deployment` as the preview branch.
3. Build command: `npm run build`.
4. Deploy command: `npx wrangler deploy`.
5. Confirm the Worker name is exactly `al-khair-attars-preview`.

The GitHub connection is an account-level authorization step and has not been confirmed by this repository change. Cloudflare API tokens or Access secrets must never be committed to Git.


### GitHub connection error observed
A Cloudflare Workers Builds repository-connection request was attempted using the repository's verified GitHub owner/repository identifiers. Cloudflare returned HTTP 404 with error code `8000008`: the project is disconnected from the Git account. This confirms that the Cloudflare GitHub integration must be re-authorized from the Cloudflare Dashboard before a build trigger can be configured. No token or credential was exposed or committed.

## Not production-ready / not claimed

- No production custom domain or route has been verified or attached.
- No automatic GitHub-to-Cloudflare build has been verified yet.
- Full catalogue CRUD, variants, independent PKR/SAR/AED pricing, inventory, cart, checkout, orders and customer accounts are not complete.
- Full authenticated CMS, role matrix, audit workflows and media management are not complete.
- Payment receipt storage and manual verification workflow are not complete.
- R2 is not enabled by this change.
- Browser, mobile, accessibility, security and end-to-end preview tests remain to be run after Cloudflare Builds is connected.

## Safety rules

- Reuse the existing D1 database. Never drop/recreate it; use additive migrations only.
- Do not commit Cloudflare API tokens, Access JWT secrets, or customer data.
- Keep admin routes protected. Never expose the admin API if Access is not configured.
- Do not attach a production domain, change DNS, or deploy production until the owner reviews and approves the combined preview.
