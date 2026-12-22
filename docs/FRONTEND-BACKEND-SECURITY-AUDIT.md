# Frontend, backend and security audit — 22 December 2026

## Findings from the existing repository

The initial site was a single static HTML file. The language selector only displayed an alert for Urdu/Arabic; it did not translate the interface. There was no search control, WhatsApp contact, chatbot, or scroll-reveal motion. The admin page was an unauthenticated visual mockup and explicitly did not save data. No API, database, authentication, order service, payment verification endpoint, or AI service existed in this repository.

## Changes in this preview branch

- Added English, Urdu and Arabic interface dictionaries with LTR/RTL switching.
- Reworked the home catalogue into four category sections: Oud & Arabian, Traditional Attars, Floral & Musk, and Modern Fragrances. Each section initially shows up to four items and expands in place; category jump links reduce long-page scanning.
- Added a more prominent type scale, heavier weights, improved paragraph line-height, larger controls and better desktop/mobile spacing.
- Replaced the text WhatsApp pill with a circular WhatsApp-style icon button and a more visible pulse motion. The phone number remains transcribed from the supplied poster (0324-4739187) and must be confirmed by management.
- Improved the scripted assistant chat bubbles, message-entry controls and motion. It remains a scripted preview, NOT a connected AI model or live product recommendation service.
- Updated the admin preview navigation to focus on store data and operations (products, categories, independent market prices, inventory, orders, payment review, customers, appointments, content, translations, media, SEO, coupons, reports, roles and backups). It remains a non-authenticated, non-persistent mockup.
- Kept sample prices, product details and stock unconfirmed. Catalogue cards remain placeholders, not purchasable items.
- The CSS still references a local Jameel Noori Nastaleeq font path, but the licensed font file is not present; current display depends on web-font fallbacks.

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


## Additional UX and operational review

### Customer journey / content
- The category-first home layout is a first pass. The product detail modal is still a prototype, not a complete category/product route. Before launch, add dedicated SEO-friendly category and product URLs, breadcrumb navigation, verified product imagery, variant/size data, ingredients or fragrance notes only when supplied, stock state, shipping/returns information and related products selected by category + scent family + verified attributes.
- Avoid empty decorative sections and excessive vertical gaps. Use responsive content widths, consistent section rhythm, and hide empty modules rather than filling them with invented copy.
- Search should return matching products with a clear no-results state; category filters should remain available without making users scroll back to the top.
- The appointment/check-up page must be a real booking workflow backed by server-side available slots, conflict prevention, cancellation/reschedule rules, consent and restricted access to consultation records. The current preview does not collect or store check-up information.

### Performance validation still required
- No Lighthouse / WebPageTest / real-browser run has been completed. Do not claim a verified speed score or performance pass.
- Before production: serve local licensed fonts where permitted; subset fonts and limit weights; compress and correctly size product images (prefer AVIF/WebP with fallback); lazy-load below-the-fold images; set width/height to prevent layout shift; defer non-critical scripts; remove unused CSS; cache static assets with immutable versioned URLs; use Brotli; inspect Core Web Vitals on mobile and desktop.
- Avoid adding third-party scripts for chat/analytics until consent, performance and privacy impact are reviewed.

### CMS scope and security boundaries
- CMS should expose business data and workflows only: products, categories, product attributes, PKR/SAR/AED prices, inventory, orders, manual payment verification, customer records, appointment slots, check-up requests, reviews, blogs/pages, translations, media, SEO metadata, coupons, reports, role permissions and backup/restore.
- Source code, build configuration, deployment controls, environment files, API secrets and developer tooling must not be exposed as CMS content-management options.
- Production security requires authenticated server-side APIs, least-privilege roles, secure sessions, CSRF protection, rate limiting, audit logs, input validation, private file storage, backup encryption/restore tests and secret rotation. Never store secrets in the repository.
- OCR/AI may extract payment details for correction only. It must never approve a payment; authorized management must verify the transaction independently.

### Current release decision
- The latest changes are committed only to the preview branch. They have not been browser-verified and have not been confirmed live on Cloudflare Pages.
- The local Jameel Noori Nastaleeq font asset, original registered logo, confirmed WhatsApp number, product source data and real backend are still outstanding.
- Do not merge or announce production readiness until desktop/mobile browser testing, accessibility checks, security tests, deployment verification and business-data approval are complete.
