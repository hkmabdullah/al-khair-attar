# الخیر عطر (Al-Khair Attars) — Full-Stack E-commerce System Blueprint

## Product definition

الخیر عطر (Al-Khair Attars) is being built as a complete, multilingual, luxury fragrance commerce platform — not merely a static storefront or visual website. The deliverable includes the customer storefront, persistent commerce backend, secure management console/CMS, database model, media workflows, operations, analytics, and deployment configuration.

Deployment correction work is isolated in `fix/cloudflare-only-deployment` for review. The previous upgrade PR was merged into `main`; that merge did not deploy the Worker. Modules should be separated by responsibility and integrated into one application. Do not ask the owner to restate requirements already recorded here. Do not merge further changes or deploy production without owner review and approval.

## Architecture constraints

- Hosting/runtime target: the existing Cloudflare Worker with Static Assets and its verified D1 binding. Do not assume Worker APIs; reconcile repository source/config with the deployed Worker before Preview deployment.
- Product direction also records the owner's request for a React frontend and Python backend. Verify a Cloudflare-compatible implementation path before choosing or claiming the final backend runtime.
- Primary relational store: existing Cloudflare D1 database `al-khair-attars-store`; do not recreate it.
- D1 binding name and deployed Worker binding must be read from the live Worker configuration; do not assume the old Pages project is the deployment target.
- Media: use the existing approved media approach; do not enable R2 or migrate storage without owner approval. Product videos must be uploaded through the authenticated CMS/media library, never through a public product page.
- Languages: English, Urdu and Arabic. Urdu/Arabic layouts use correct RTL flow, language-aware typography, logical CSS properties, and bidi isolation for mixed Latin numbers, SKUs, prices, email addresses and URLs.
- Markets: Pakistan PKR, Saudi Arabia SAR, UAE AED. Each selling price is entered and maintained independently by an authorized manager. Currency conversion is reference-only and must never silently change a selling price.
- Payment methods in Pakistan: bank transfer, JazzCash and Easypaisa only. Customer receipt/reference is collected; staff manually verify payment. OCR may prefill but must never approve payment.
- Never fabricate product names, prices, sizes, stock, fragrance notes, customer reviews, shipping promises or payment status.

## Customer-facing modules

1. Home, navigation, category and editorial pages; responsive luxury design system.
2. Catalogue search, filters, sorting, product cards and whole-card navigation.
3. Product detail: approved images, per-product video, gallery, variants/sizes, verified notes, independent market prices, discount display, stock state and related items.
4. Recently viewed products stored locally with a bounded list and no personal customer data.
5. Wishlist, share, comparison and saved cart.
6. Cart, mini-cart, quantity changes, coupon validation and gift options.
7. Checkout, customer details/address book, shipping selection and order confirmation.
8. Order history, order tracking and customer notifications.
9. Contact dock with WhatsApp and telephone actions; destinations must come from approved store settings.
10. Compact expandable fragrance AI assistant; language follows the selected site language, RTL and mixed-script text stay aligned, and it recommends only from the real approved catalogue.
11. Reviews and ratings, published only after moderation.
12. PWA/mobile navigation, sticky purchase controls and optional push notifications after explicit opt-in.

## Admin/CMS modules

- Secure sign-in, sessions, role-based access control and audit trail.
- Dashboard and business reports.
- Product catalogue, product variants, product-specific video and image media library.
- Categories, collections, homepage content, banners and editorial pages.
- Independent PKR/SAR/AED prices, discount rules, coupon codes and campaign scheduling.
- Inventory, stock movements and availability.
- Orders, customers, addresses, shipping and fulfilment.
- Payment submissions, receipt files and manual payment verification.
- Reviews moderation and customer support.
- Blog/content publishing, SEO fields, translation management and redirects.
- AI configuration, approved catalogue context, usage budgets and logs.
- CSV/Excel import/export, backup and restore.
- Role matrix: Super Admin, Store Manager, Product Manager, Order Manager, Content Editor and Customer Support. Every API endpoint enforces permissions server-side; hiding a button is not authorization.

## Database domains (D1)

The normalized data model must cover:
- users, roles, permissions, sessions, audit_events
- products, product_translations, categories, product_categories
- product_variants, market_prices, discounts, coupons
- media_assets, product_media (image/video ordering, alt text, captions)
- inventory_items, stock_movements
- customers, customer_addresses
- carts, cart_items
- orders, order_items, order_status_events
- payment_submissions, payment_reviews
- shipping_methods, shipping_zones, shipment_events
- reviews, review_moderation
- pages, blog_posts, translations, redirects
- appointment/check-up workflow is present in the admin prototype; keep it as a configurable module and do not publish it until the owner confirms operational details.
- ai_settings, ai_usage_events, notification_preferences

Use integer minor units for monetary values (for example, paisa/halala/fils) and explicit ISO currency codes. Never use floating point for persisted money. Preserve an audit history for prices, discounts, stock, order state and payment decisions.

## API boundaries

The deployed Cloudflare Worker should own server-side operations. Planned route families:
- `/api/catalog/*` public read-only approved catalogue, search, filters and stock-safe display.
- `/api/cart/*` cart read/write with validation.
- `/api/checkout/*` server-side price, coupon, stock and shipping revalidation before order creation.
- `/api/orders/*` customer-owned order reads and allowed status actions.
- `/api/payments/*` payment submission and staff verification; never client-approved.
- `/api/reviews/*` public submission and approved-only public reads.
- `/api/admin/*` authenticated and role-checked CMS operations.
- `/api/assistant/*` rate-limited catalogue-grounded recommendations, with no mutation privileges.

All writes require schema validation, authorization, rate limiting where appropriate, safe error handling and audit events. Secrets remain in Cloudflare environment bindings and are never committed to Git.

## SEO and Google indexing

- Unique page title, meta description, canonical URL and Open Graph metadata for every indexable page.
- Product and breadcrumb JSON-LD generated only from verified product records; offers only when the price is real and approved; availability only when stock state is known.
- XML sitemap lists canonical, indexable URLs only; update it from published content as CMS publishing is implemented.
- robots.txt must not block CSS/JS/media required for rendering; private admin and API paths must not be indexed.
- hreflang for English, Urdu and Arabic only after each language version has a stable URL and reciprocal alternate links.
- Correct 301 redirects for changed slugs, noindex for cart/checkout/account/search/filter duplicates as appropriate.
- Search Console ownership, sitemap submission and index coverage checks are required. A sitemap is not a guarantee of indexing.
- The previous draft sitemap referenced an unverified Vercel hostname. That hostname has been removed from the sitemap pending confirmation of the actual production domain; do not submit a preview hostname.

## Current implementation in this branch

- Shared storefront refinements and accessible product-card navigation.
- Compact localized assistant controls (current replies are demonstrative, not connected to live catalogue AI).
- Product detail now has separate modules for discount display, optional product video playback, recently viewed items and WhatsApp/call shortcuts.
- Product SEO module emits title, description, canonical, Open Graph and Product JSON-LD from the current product object. Price/availability are omitted unless verified data is present.
- robots.txt and sitemap.xml are present; sitemap host requires final domain confirmation.
- Existing D1 schema currently has review-related tables only; complete commerce schema, secure CMS, checkout and payment workflows are still to be implemented and bound to the actual deployed Worker.

## Release acceptance criteria

- All customer and admin routes tested on desktop and mobile in English, Urdu and Arabic.
- No overlapping text, clipped controls, broken mixed-direction prices/SKUs, or horizontal overflow at supported breakpoints.
- Reduced-motion users are respected; animations never block interaction or cause layout shifts.
- Product videos are lazy-loaded, muted only when appropriate, and never autoplay with sound.
- Prices, discount eligibility, stock, coupon and shipping are recalculated server-side at checkout.
- Payment approval and sensitive admin changes require authorized staff and audit events.
- D1 migrations, backups and restore are tested against a safe Preview environment.
- SEO structured data validated; sitemap uses the final production hostname; Search Console indexing reviewed.
- Browser/device smoke tests, accessibility checks, security checks and Cloudflare Preview deployment are complete before owner review.
