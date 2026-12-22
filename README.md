# Al-Khair Attars

Premium multilingual fragrance storefront — initial preview build.

## Current status
This repository contains a **storefront preview**, not a production-ready checkout. It presents product names transcribed from the supplied 43-page Word poster document. Prices, inventory, fragrance notes, full translations, payment recipient accounts and shipping rules still require management confirmation.

## Brand protection
- The registered Al-Khair emblem must be used from the original supplied image file, unchanged.
- Do not redraw, recolor, stretch, crop, or regenerate the emblem.
- Current `AK` text mark is a temporary placeholder only. Replace it with the original logo asset before public launch.
- Design direction: restrained navy and burgundy, warm ivory, muted gold accents; original logo colors remain intact.

## Business rules captured
- Markets/currencies: Pakistan (PKR), Saudi Arabia (SAR), UAE (AED).
- Product prices are manually entered per currency; do not auto-convert the selling price.
- Pakistan payment methods: bank transfer, JazzCash, Easypaisa.
- Customer payment proof must include receipt image, transaction reference, sender details, selected receiving account, amount and date/time.
- AI may extract receipt details for customer review, but must never approve a payment. Management performs final verification.
- No customer-facing courier selector; management arranges delivery.
- Store languages planned: English, Urdu, Arabic.

## Run locally
Open `index.html` in a browser. No build step is required for this preview.

## Before production launch
1. Add the original registered logo file at `assets/al-khair-logo.webp` (or approved PNG/SVG) without modification.
2. Replace the visual bottle placeholders with approved product images.
3. Confirm exact product spellings, fragrance families, notes, bottle sizes, stock and separate PKR/SAR/AED prices.
4. Configure secure backend, database, admin authentication and role permissions.
5. Configure payment recipient accounts and private receipt storage.
6. Implement OCR extraction with customer correction and management-only payment approval.
7. Configure shipping management, privacy policy, terms, returns and contact details.
8. Add complete Urdu and Arabic translations and test RTL layouts.
9. Run accessibility, mobile, security and SEO checks.
