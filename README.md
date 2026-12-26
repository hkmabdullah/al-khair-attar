# Al-Khair Attars — الخیر عطر

**Correct Urdu brand spelling:** الخیر عطر (never الخیر اتر / اتروالی).

## Consolidated requirements

See [the master requirements and implementation record](docs/MASTER-REQUIREMENTS-UR.md) for all owner instructions consolidated from previous conversations, including brand protection, multilingual UX, markets, payments, CMS, security, AI, SEO and release safeguards.

Premium multilingual fragrance storefront preview.

## Preview branch

The current improvement work is on `fix/multilingual-responsive-storefront`. It adds:
- English, Urdu and Arabic storefront interface dictionaries.
- LTR for English and RTL for Urdu / Arabic.
- Responsive mobile navigation and live catalogue search.
- Category filters and product detail preview.
- Scroll reveal motion with reduced-motion accessibility support.
- Floating WhatsApp shortcut (number transcribed from poster; management confirmation required).
- A scripted fragrance assistant preview. It is not connected to a live AI model yet.

## Important preview limitations

This is still a **front-end preview**, not a production-ready e-commerce application. The product cards use visual bottle placeholders. Product prices, inventory, fragrance notes, and exact sizes need management confirmation. Orders and payments are not enabled.

The admin page remains a visual prototype. It is not authenticated and does not save product or customer data. Never enter real customer or payment information there.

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

Open `index.html` in a browser. No build step is required for the current static preview.

## Production blockers

See [the full audit](docs/FRONTEND-BACKEND-SECURITY-AUDIT.md). In brief, production still needs a persistent backend/database, admin authentication and roles, private receipt storage, payment review workflow, real AI integration, original logo and licensed Jameel Noori font assets, complete product data, legal pages, security headers and tested deployment automation.

## Cloudflare deployment note

The existing Cloudflare Pages project was previously deployed ad-hoc and did not report Git commit metadata. Connecting the GitHub repository currently returns Cloudflare error `8000011` (internal Pages Git installation issue). Until a deployment is triggered from a Git commit and verified, GitHub auto-deployment must be treated as unresolved.
