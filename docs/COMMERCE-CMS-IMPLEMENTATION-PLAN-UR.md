# Alkhair Store — CMS and commerce implementation plan

## Approved account roles
- Super Admin: info.acchisehat@gmail.com — all management and role/settings permissions.
- Admin/Manager: alkhairstore1185@gmail.com and usk20784@gmail.com — full business data and order/content management, but no authority to grant Super Admin, change security secrets or manage role assignments.

Authentication must be Cloudflare Access (or a verified equivalent) with MFA and server-side JWT verification. The database role is checked on every privileged API request. Never store or commit passwords. Initial account access is provisioned by Cloudflare Access identity policy; temporary credentials must be generated and delivered through the identity provider's secure invitation/reset flow, not hard-coded into GitHub or D1.

## CMS target
The CMS must manage business data without source-code edits:
- Products, variants, SKU, sizes, stock, three independent market prices (PKR/SAR/AED), categories, images, gallery and SEO fields.
- Orders, customer details, status timeline, notes, WhatsApp handoff and email delivery state.
- Blogs, pages, FAQs, announcements and all three language versions.
- Reviews/comments moderation, bulk import, bulk create/update/archive, media library, navigation, homepage sections, banners and SEO settings.
- Admin accounts/roles (Super Admin only), audit history and data export.

The CMS must not expose source code, secrets, Worker deployment settings or environment variables.

## Database migration
`migrations/0002_commerce_cms.sql` is additive. It creates commerce/CMS tables and seeds the three requested email identities with role labels only. It does not set passwords or grant access by itself. Existing D1 tables and data must remain intact. Migration is not applied to production until a backup and a preview/staging database test pass.

## Required server-side invariants
- The server recalculates every order total from active product variant prices and stock; it never trusts cart totals from the browser.
- Currency price must exist for the selected market; no FX conversion.
- Order creation must be idempotent and use a unique order number.
- Email notification failures must not lose an order; persist delivery state and retry safely.
- WhatsApp is a handoff/notification channel, not the system of record.
- Admin/Manager cannot edit admin roles, Access policies, secrets or deployment controls.
- Every create/update/delete, review moderation, bulk import, payment decision and order status change is audited with actor and timestamp.
- Reviews/comments are moderated; imported content preserves provenance.
- Destructive bulk actions require confirmation and export/backup capability.
- Customer personal data is returned only to authorized roles and must not be written to logs.

## Verification gates
1. Apply migration to a disposable D1 preview database; verify existing tables remain and new tables/constraints work.
2. Test unauthenticated, invalid JWT, disabled user and role-denied requests.
3. Test each of the three identities and confirm effective permissions.
4. Test create/edit/delete product, variant, price and content records, including bulk import.
5. Test cart → checkout → server-side total calculation → order persistence.
6. Test order emails to all configured management recipients and customer confirmation; test provider failure and retry.
7. Test WhatsApp message contents and escaping.
8. Test Arabic/Urdu RTL, English LTR and mobile/desktop layouts.
9. Test validation, rate limits, CSRF/origin protection, XSS-safe rendering and audit logs.
10. Preview smoke tests pass before owner approval. No production deploy without explicit approval.

## Branding
Preserve the exact supplied logo image and all lettering inside it, including the current “Sincerty” spelling. Do not correct, redraw, recolor, crop or replace it.
