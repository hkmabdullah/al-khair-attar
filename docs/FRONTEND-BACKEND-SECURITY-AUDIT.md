# Frontend, backend and security audit — 22 December 2026

## Findings from the existing repository

The initial site was a single static HTML file. The language selector only displayed an alert for Urdu/Arabic; it did not translate the interface. There was no search control, WhatsApp contact, chatbot, or scroll-reveal motion. The admin page was an unauthenticated visual mockup and explicitly did not save data. No API, database, authentication, order service, payment verification endpoint, or AI service existed in this repository.

## Changes in this preview branch

- Added real English, Urdu and Arabic interface dictionaries and language switching.
- Added document direction switching: English LTR; Urdu and Arabic RTL.
- Added a responsive search field, live product filtering, mobile navigation and product detail preview modal.
- Added left-bottom WhatsApp contact shortcut using the number transcribed from the supplied poster: 0324-4739187. This number must be confirmed by management before production.
- Added a right-bottom fragrance assistant UI. It is a scripted preview assistant, NOT a connected AI model or live product recommendation service.
- Added scroll reveal animations from alternating sides, with a prefers-reduced-motion fallback.
- Kept sample prices, product details and stock clearly unconfirmed. Product cards are catalogue placeholders, not purchasable items.
- Added CSS font loading for Jameel Noori Nastaleeq from a local asset path, plus Noto Nastaliq Urdu / Noto Naskh Arabic web fallbacks.

## Jameel Noori Nastaleeq font asset required

The repository does not contain a licensed Jameel Noori Nastaleeq font file. The site now looks for:

`/assets/fonts/JameelNooriNastaleeq.woff2`

or

`/assets/fonts/JameelNooriNastaleeq.ttf`

Management must provide a properly licensed font file and add it at that path. Until then, the browser will use the configured Nastaliq fallback. Do not fetch or redistribute an unlicensed font file.

## Brand asset required

The original registered logo image is not present in the repository tree. The temporary AK monogram is explicitly marked as a placeholder. Add the exact original logo file as an asset and replace the placeholder with an image element. Do not redraw, recolor, stretch, crop or regenerate the registered logo.

## Backend / security blockers — not implemented yet

These are not safely fixable by front-end-only HTML. A production release still requires:
1. Server-side API and persistent database for products, customers, orders and audit records.
2. Admin authentication with secure password hashing, session cookies (HttpOnly, Secure, SameSite), CSRF protection, rate limiting and role-based access.
3. Private receipt storage with size/type validation, malware scanning where available, signed access URLs and retention policy.
4. Payment receipt OCR/AI extraction with user correction; never trust OCR as proof of payment. Manager approval must be server-side and audited.
5. Duplicate transaction reference detection and idempotent order transitions.
6. Server-side validation for every price, inventory, order status and admin mutation. Never trust client-submitted totals.
7. Secrets stored in Cloudflare secrets/environment bindings, never in Git.
8. CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, dependency review and security tests.
9. Privacy policy, terms, returns, contact details and consent requirements.

## Cloudflare / GitHub deployment finding

The Cloudflare Pages project previously inspected had an ad-hoc deployment with no Git commit metadata and no connected Git source. A successful ad-hoc deployment does not mean GitHub auto-deployment is configured. Connect the GitHub repository through the Cloudflare Pages project source settings after confirming the Cloudflare GitHub App installation has access to this repository. Until a fresh deployment is observed from a Git commit, do not describe the integration as fixed.

## Validation status

The source change is committed on branch `fix/multilingual-responsive-storefront`. It still needs browser-based checks at desktop/mobile widths, translation review by a fluent speaker, font asset verification, and a new Cloudflare deployment. This audit deliberately does not claim production security or live commerce readiness.
