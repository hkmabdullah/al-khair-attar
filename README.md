# Alkhair Store — Attars, Perfumes & Oud

**Correct Urdu brand spelling:** الخیر عطر (never الخیر اتر / اتروالی).

Alkhair Store is the primary public brand identity and `https://alkhair.store/` is the intended canonical domain. The business focuses on attars, perfumes, Arabian oud and fragrances.

## Brand and SEO identity

- Primary public brand name: **Alkhair Store**.
- Primary domain and canonical origin: `https://alkhair.store/`.
- Business category: attars, perfumes, Arabian oud and fragrances.
- “Al-Khair Attars” / “الخیر عطر” may remain in legacy brand references, descriptive content and technical history, but Alkhair Store is the preferred public site identity.
- The domain is not yet connected; do not claim it is live or change DNS until the owner confirms readiness.

## Deployment platform

**The intended deployment target is Cloudflare Workers.** The GitHub repository metadata may still contain a stale Vercel homepage URL and GitHub may display an independent Vercel status check. Vercel is **not** the deployment target for this project. A failed Vercel check does not mean the Cloudflare Worker build failed.

The Cloudflare deployment source of truth is version-controlled:
- `wrangler.jsonc` — Worker name, Static Assets and existing D1 binding.
- `src/index.js` — Worker API entry point.
- `scripts/build-static.mjs` — assembles only public storefront files into `dist/`.
- `package.json` — Wrangler build, local development and deploy commands.

The existing Worker is named `al-khair-attars-preview`. Cloudflare Workers Builds is connected to this GitHub repository, and branch Previews are enabled with `npm run build` and `npx wrangler preview`. The current D1 database is reused; no database recreation or migration is performed by the build script. Admin Access values must be configured as Cloudflare Worker secrets/variables, never committed to Git.

### Connect GitHub to Cloudflare

In Cloudflare Dashboard:
1. Open **Workers & Pages** and select the existing `al-khair-attars-preview` Worker.
2. Open **Settings → Builds** and connect/re-authorize this GitHub repository.
3. Select `main` for the default branch and use a dedicated preview branch for preview-only work when appropriate.
4. Set the build command to `npm run build` and deploy command to `npx wrangler deploy`.
5. Confirm the Worker name matches `al-khair-attars-preview` in `wrangler.jsonc`.
6. Run and verify a Cloudflare preview build before changing any production domain.

Do not use Vercel as a deployment target. Do not change production DNS or attach a production custom domain as part of preview setup.

## Storefront scope and limitations

This remains a **front-end preview plus a limited reviews API**, not a complete production e-commerce application. Product cards use visual bottle placeholders. Product prices, inventory, fragrance notes and exact sizes need management confirmation. Orders and payments are not enabled.

The admin page is a visual prototype and is not the complete authenticated CMS. Never enter real customer or payment information there.

## Brand protection

- Use the exact registered Al-Khair logo asset, unchanged.
- Do not redraw, recolor, stretch, crop, or regenerate the registered emblem.
- The current AK text mark is a temporary placeholder and must be replaced with the original logo image before public launch.
- Design direction: restrained navy, burgundy, warm ivory and muted gold, while retaining the registered logo's own colors.

## Urdu font

The CSS looks for a licensed font file at:
- `assets/fonts/JameelNooriNastaleeq.woff2`, or
- `assets/fonts/JameelNooriNastaleeq.ttf`.

That font file is not included in this repository yet. Add a font file that the business has the right to use. Until then, a Noto Nastaliq Urdu fallback is loaded from Google Fonts.

## Business rules captured

- Markets: Pakistan (PKR), Saudi Arabia (SAR), UAE (AED).
- Product prices are entered independently per currency; no automatic conversion of selling prices.
- Pakistan payment methods: bank transfer, JazzCash, Easypaisa.
- Customer payment proof should include receipt image, transaction reference, sender details, selected receiving account, amount and date/time.
- AI/OCR can extract receipt details for customer correction but must never approve payment.
- Final payment verification is performed by management.
- No customer-facing courier selector; management arranges delivery.
- Store languages: English, Urdu and Arabic.

## Run locally

```bash
npm install
npm run build
npm run dev
```

## Production blockers

See [the full audit](docs/FRONTEND-BACKEND-SECURITY-AUDIT.md) and [the consolidated requirements](docs/MASTER-REQUIREMENTS-UR.md). Production still needs the complete persistent commerce backend, authenticated admin roles and workflows, private receipt/media storage, payment review workflow, real AI integration, original logo and licensed Jameel Noori font assets, approved product data, legal pages, security review and end-to-end QA.

**Deployment status:** Cloudflare Workers Builds is configured and branch Previews are active. The `chore/alkhair-store-primary-domain` Preview was successfully built and deployed on 2026-12-29. A Vercel status check may still appear in GitHub, but it is separate from Cloudflare. Production has not been merged or deployed; the custom domain is not confirmed connected.

## Strapi CMS Backend

The separate Strapi 5 backend, content models, Worker container and Urdu setup process are in the cms folder. See cms/README-UR.md and docs/STRAPI-CMS-SETUP-UR.md. It remains Preview-only until PostgreSQL, R2, secrets and a CMS domain are configured.


Orders and checkout remain in the existing D1-backed Storefront admin for now; the new Strapi CMS source does not yet contain a custom Orders screen. See `cms/README-UR.md` for the precise boundary and setup.
