# Al-Khair Attars — Complete Store Upgrade Checklist

This is one continuous implementation backlog, not a phased delivery plan. Work is being added in small, reviewable commits on `feature/complete-storefront-upgrade`. Production/main must not be changed until the owner reviews the preview and approves it.

## Implemented in the current working branch
- [x] Shared responsive storefront refinement stylesheet.
- [x] Whole product/article cards open their linked detail page by mouse or keyboard, while inner links and buttons retain their own actions.
- [x] Shared enhancement script is included on the home, category, product and blog index pages.
- [x] Homepage category cards are re-enhanced after search/filter re-rendering.
- [x] Compact floating fragrance assistant remains expandable; existing homepage open/close behavior is preserved.
- [x] Assistant title, welcome text, quick prompts, input placeholder, send/close labels and canned replies switch between English, Urdu and Arabic.
- [x] Non-critical images are marked lazy and images use asynchronous decoding.
- [x] Google Fonts requests have been reduced to regular 400 weights so synthetic bold is used instead of downloading four weights per family.

## Remaining implementation checklist

### Storefront and visual system
- [ ] Replace temporary logo with the original registered logo asset supplied by the owner.
- [ ] Apply a consistent design system to every page and breakpoint.
- [ ] Luxury homepage hero, responsive banners and editorial image sections.
- [ ] Featured collections, best sellers, new arrivals, trending and limited-edition sections driven only by approved product data.
- [ ] Brand story, verified testimonials, social gallery, promotional banners, newsletter and premium footer.
- [ ] Real product imagery and optimized responsive image variants; no placeholder images presented as real products.
- [x] Product detail includes a recently-viewed module backed by a bounded local list.\n- [ ] Product-card quick view, wishlist and sharing.

### Catalogue and product details
- [ ] Admin-managed product catalogue and category taxonomy.
- [x] Product page includes an optional video player; actual videos must be uploaded and managed through the authenticated CMS/media library.\n- [ ] Product gallery, zoom and CMS-managed product video publishing.
- [ ] Product variants/sizes with a separate price and stock value per variant.
- [x] Product page supports independent market price and discount-price fields when verified product data is supplied.\n- [ ] Persistently managed PKR, SAR and AED prices; never auto-convert selling prices.
- [ ] Verified fragrance family, top/middle/base notes, longevity, sillage, season, occasion, gender preference, origin and authenticity details.
- [ ] Related products based on real categories and approved fragrance attributes.
- [ ] Product availability and stock state from the database.

### Discovery and customer experience
- [ ] Search suggestions, typo tolerance and filters by brand, notes, price, gender, occasion, season and availability.
- [ ] Sorting by popularity and price, based on real data.
- [ ] Find Your Fragrance guided questionnaire.
- [ ] Fragrance comparison.
- [ ] Discovery kits, gift builder and personalized gift messages.
- [ ] Loyalty/rewards and reorder reminders.
- [ ] Mobile bottom navigation, sticky cart action, swipe gallery and PWA installation.
- [ ] Push notifications only after explicit customer opt-in.

### Cart, checkout and order management
- [ ] Persistent cart, mini-cart, quantity update and remove.
- [ ] Coupons, gift packaging, order notes and shipping calculation.
- [ ] Guest checkout, customer login and address book.
- [ ] Order confirmation, customer order history and order tracking.
- [ ] Pakistan payments only: bank transfer, JazzCash and Easypaisa.
- [ ] Receipt upload and transaction reference capture.
- [ ] Human/admin payment verification; OCR may assist data entry but must never approve payment.
- [ ] Order states and audit trail.
- [ ] Do not enable checkout with unconfirmed prices, sizes, stock or shipping rules.

### Admin, CMS and operations
- [ ] Secure authentication and role-based permissions.
- [ ] Dashboard, product/category/variant/pricing/inventory management.
- [ ] Orders, customers, discounts, shipping and payment review.
- [ ] Homepage section and banner CMS.
- [ ] Media library for approved product photos and videos.
- [ ] Blogs, SEO metadata and translation management.
- [ ] Reviews moderation; never fabricate testimonials or ratings.
- [ ] CSV/Excel import/export, reports and tested backup/restore.
- [ ] Visual page builder after a secure CMS content model exists.
- [ ] Audit log for sensitive admin actions.

### AI
- [ ] Connect assistant to the verified live catalogue and actual stock/prices.
- [ ] Natural-language product search and fragrance recommendations.
- [ ] AI descriptions, translation, SEO and marketing drafts with admin approval.
- [ ] AI analytics and inventory forecasting after enough reliable data exists.
- [ ] Rate limits, caching, budget limits and safe fallback when AI is unavailable.
- [ ] AI must not change prices, stock, orders or payment status.

### SEO, performance and security
- [x] Product detail emits Product JSON-LD only from available product data; unverified price and stock are omitted.\n- [ ] Breadcrumb and approved review structured data.
- [x] Product canonical, description and Open Graph metadata are generated from the selected product.\n- [x] Initial robots.txt and XML sitemap added; production hostname still needs confirmation.\n- [ ] CMS-driven sitemap, hreflang and complete multilingual metadata.
- [ ] Analytics and Search Console verification.
- [ ] Core Web Vitals measurement on real mobile/desktop pages.
- [ ] Responsive AVIF/WebP images, explicit dimensions and lazy loading below the fold.
- [ ] Self-hosted licensed subset WOFF2 font where the owner supplies/approves the font file.
- [ ] Cloudflare caching/CDN configuration and cache validation.
- [ ] Rate limiting, API validation, admin Access protection and D1 binding.
- [ ] Security review, backup/restore test and accessibility checks.

## Performance and data-integrity rules
1. Keep JavaScript modular and load only what a page needs; do not bundle a large framework just for visual effects.
2. Prefer responsive AVIF/WebP images with explicit dimensions. Lazy-load below-the-fold media; do not lazy-load the primary hero image.
3. Use WOFF2 only for a font whose licence permits web embedding/subsetting. Do not invent or silently replace the brand's Jameel Noori Nastaleeq font.
4. Minify production assets in the build/deploy pipeline; retain readable source files in Git.
5. Avoid animation that delays interaction or harms reduced-motion users.
6. Never invent prices, stock, sizes, fragrance notes, reviews, delivery promises or payment success.
7. Keep the current Pages + Pages Functions architecture; do not replace it with a Worker-only app without an approved migration.

## Current limitations to resolve before launch
- The repository currently contains a static HTML/CSS/JavaScript storefront and Pages Functions, not a complete transactional commerce backend.
- The original logo and licensed Jameel Noori Nastaleeq font file are not present in the repository.
- Product prices, confirmed sizes, stock and fragrance attributes are not complete.
- Checkout, order/payment persistence, complete CMS CRUD and customer accounts are not implemented.
- Admin review API protection and D1 binding must be verified before production use.
\n\n## Full-stack scope clarification\nThe target deliverable is the complete customer storefront **plus** persistent commerce backend and secure admin CMS, not a frontend-only website. See [FULL-STACK-ECOMMERCE-ARCHITECTURE.md](./FULL-STACK-ECOMMERCE-ARCHITECTURE.md) for the agreed system boundaries, modules, data domains, API families, SEO rules and release acceptance criteria. The present branch contains only the explicitly checked implementation; unimplemented modules remain visible as unchecked work and must not be described as complete.\n