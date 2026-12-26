# Cloudflare deployment and backend status

Last checked: 2026-12-26.

## Confirmed Cloudflare resources

- An existing Worker named `al-khair-attars-preview` is deployed.
- Its deployed version is `94eed9fe-26b4-4590-b619-67201c25e864` (100% of the current Worker deployment), created on 2026-12-25.
- Static assets are served through the `ASSETS` binding.
- The existing D1 database `al-khair-attars-store` is attached through binding `DB`, database ID `78be8691-1542-40dd-a432-e282c5df4b40`.
- The deployed Worker handles `GET/POST /api/reviews` and `GET/PATCH /api/admin/reviews`. Review submissions are pending moderation; admin routes validate the Cloudflare Access JWT and return 503 when Access settings are absent.
- The workers.dev hostname is active. No custom domain or route is attached.
- The deployed Worker has **not** yet been verified as containing the latest GitHub `main` code.

## Repository deployment correction

The repository previously had Pages Functions under `functions/api/`, but the intended active target is a standalone Cloudflare Worker with Static Assets. The Worker source and configuration are version-controlled:

- `src/index.js` — Worker API routing and Access JWT validation.
- `wrangler.jsonc` — Worker name, existing D1 binding and Static Assets.
- `scripts/build-static.mjs` — copies only the public site into `dist/`; it deliberately excludes admin preview, source files, docs, migrations and ZIP archives.
- `package.json` — Wrangler commands.

The old Pages Functions are retained as legacy source; they are not the deployment entry point for the standalone Worker. Do not delete the separate legacy Pages project or alter production DNS as part of this fix.

## Vercel status — still unresolved

GitHub commit status checks show that Vercel is still connected and posting a failed deployment status: **“Deployment rate limited — retry in 24 hours.”** This is a Vercel deployment check, not evidence that the GitHub file commit failed. The GitHub repository metadata also still has the stale homepage `https://al-khair-attar.vercel.app`.

The intended deployment target is Cloudflare Workers, but Vercel has not yet been fully disconnected. The repository's code/config changes can be committed independently of Vercel; however, a successful Cloudflare deployment requires the Cloudflare GitHub integration to be authorized and configured.

## Required Cloudflare connection

In Cloudflare Dashboard → Workers & Pages → `al-khair-attars-preview` → Settings → Builds:
1. Re-authorize/connect the GitHub account and repository.
2. Select `main` as the build branch; use a preview branch when testing proposed changes.
3. Build command: `npm run build`.
4. Deploy command: `npx wrangler deploy`.
5. Confirm the Worker name is exactly `al-khair-attars-preview`.

A previous repository-connection attempt returned Cloudflare error `8000008`: the project is disconnected from the Git account. This requires the dashboard authorization step. Cloudflare API tokens or Access secrets must never be committed to Git.

## Not production-ready / not claimed

- No production custom domain or route has been verified or attached.
- No automatic GitHub-to-Cloudflare build has been verified.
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
