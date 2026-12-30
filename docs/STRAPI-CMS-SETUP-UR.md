# Alkhair Store — Strapi CMS مکمل Step-by-Step

اصل backend source اور مکمل setup ہدایات repository کے cms فولڈر میں ہیں۔

- Backend source: cms/
- Urdu setup: cms/README-UR.md
- Separate Container Worker configuration: cms/wrangler.jsonc
- Container Dockerfile: cms/Dockerfile
- Strapi content schemas: cms/src/api/ اور cms/src/components/
- Storefront API integration: src/index.js
- Additive D1 mapping migration: migrations/0005_strapi_cms_sync.sql

## موجودہ حالت

یہ Strapi 5.68.0 backend scaffold اور Storefront API bridge ہے، live service نہیں۔ PostgreSQL، R2 credentials، Cloudflare Worker secrets، Workers Paid plan اور CMS domain configure ہونے کے بعد ہی Admin URL فعال ہوگا۔

## Architecture

1. Strapi: CMS Admin UI اور content APIs۔
2. PostgreSQL: Strapi کا نیا الگ database۔
3. Cloudflare R2: Media Library؛ موجودہ bucket میں strapi/ prefix۔
4. Storefront Worker: محفوظ CMS read proxy اور product publish webhook۔
5. Existing D1: checkout، orders اور live stock decrement برقرار۔

D1 کو Strapi database نہیں بنانا۔ Existing Storefront Worker کو CMS Container میں تبدیل نہیں کرنا۔

## Role permissions

| کام | Super Admin | Manager | Data Entry |
|---|---|---|---|
| Products/Categories/Blogs/Pages create/edit | Yes | Yes | Yes |
| Publish/Unpublish | Yes | Yes | No |
| Delete content | Yes | Yes | No |
| Media upload/read | Yes | Yes | Yes |
| Admin users/roles | Yes | No | No |
| API Tokens/System Settings/secrets | Yes | No | No |
| GitHub/Cloudflare deployment | Owner only | No | No |
| Orders/D1 checkout | existing restricted business access | as assigned | No |

Strapi کے Settings → Administration Panel → Roles میں custom Manager اور Data Entry roles بنائیں، ہر permission manually set کریں اور دونوں accounts سے test کریں۔

## Deployment order

1. Node.js 24 LTS اور Docker Desktop install کریں۔
2. cms/.env.example سے local .env بنائیں؛ real .env کبھی GitHub میں نہ بھیجیں۔
3. cms میں npm install اور npm run develop کے ذریعے local Admin کھولیں۔
4. الگ PostgreSQL 17 database بنائیں (14 minimum)؛ Store D1 استعمال نہ کریں۔
5. موجودہ R2 bucket کے لیے S3-compatible limited key بنائیں۔
6. CMS Worker secrets configure کریں۔
7. Workers Paid plan اور Cloudflare Container billing verify کریں۔
8. Docker start کرکے repository root سے npx wrangler deploy --config cms/wrangler.jsonc چلائیں۔
9. CMS Preview URL/admin پر Owner login بنائیں۔
10. Manager/Data Entry invitations اور custom roles بنائیں۔
11. Read-only API token بنائیں؛ اسے صرف Storefront Worker secret میں رکھیں۔
12. Strapi Product webhook کو Storefront Preview /api/cms/webhook سے جوڑیں۔
13. Preview D1 میں migrations 0005 اور 0006 apply کرکے catalog sync test کریں۔
14. CMS domain اور Cloudflare Access/MFA setup کریں۔
15. مکمل QA اور Owner approval کے بعد Production کا الگ منصوبہ بنایا جائے۔

مکمل environment variable list، exact UI paths، webhook events، API endpoints، inventory safety اور QA checklist cms/README-UR.md میں درج ہیں۔

## اہم موجودہ blockers

- alkhairattars.com کی Zone موجودہ Cloudflare account connection میں نہیں ملی؛ cms.alkhairattars.com ابھی attach نہیں ہو سکتا۔
- PostgreSQL database اور R2 credentials ابھی فراہم/configure نہیں۔
- Cloudflare Containers کے لیے Workers Paid plan درکار ہے اور usage-based billing ہو سکتی ہے۔
- Live Strapi login، media upload، API token یا webhook sync ابھی test نہیں ہوئے۔
- Production branch/D1/DNS پر کوئی تبدیلی نہیں کی جائے گی؛ Preview approval ضروری ہے۔

## Official technical references

- Strapi installation and supported Node versions: https://docs.strapi.io/cms/installation/cli
- Strapi database support: https://docs.strapi.io/cms/configurations/database
- Strapi Admin RBAC: https://docs.strapi.io/cms/features/rbac
- Strapi REST API: https://docs.strapi.io/cms/api/rest
- Strapi Webhooks: https://docs.strapi.io/cms/backend-customization/webhooks
- Strapi S3-compatible media provider (Cloudflare R2): https://docs.strapi.io/cms/configurations/media-library-providers/amazon-s3
- Cloudflare Containers: https://developers.cloudflare.com/containers/
- Cloudflare Containers Wrangler config: https://developers.cloudflare.com/containers/configuration/wrangler/
- Cloudflare Containers pricing: https://developers.cloudflare.com/containers/platform/pricing/


## Category mapping

پہلے Strapi میں Category publish کریں۔ پھر ہر Product میں `category_slug` field کے اندر اسی Category کا عین slug درج کریں۔ Category اور Product webhooks الگ الگ D1 category table اور product/category relation کو sync کرتے ہیں۔ Home page کے live catalogue کو اسی mapping سے درست category گروپ ملتا ہے۔


## Orders کی موجودہ حد

Orders, checkout اور live stock اس وقت Storefront Worker + D1 میں رہتے ہیں؛ اس Strapi source میں custom Orders admin screen ابھی نہیں۔ Manager کو فی الحال موجودہ restricted business admin الگ کھولنا ہوگا۔ اسے Strapi Admin کے اندر ایک ہی panel میں لانے کے لیے custom Strapi Admin plugin اور محفوظ D1 business endpoints کا الگ مرحلہ درکار ہے۔


## Orders/Checkout کی حد

Orders, checkout اور live stock موجودہ Storefront Worker + D1 میں رہتے ہیں۔ Strapi scaffold میں custom Orders admin screen ابھی نہیں ہے؛ Manager کو فی الحال موجودہ restricted business admin الگ استعمال کرنا ہوگا۔ Orders کو Strapi Admin میں ایک ہی جگہ لانے کے لیے custom Admin plugin اور محفوظ D1 proxy endpoints الگ مرحلے میں بنانے ہوں گے۔
