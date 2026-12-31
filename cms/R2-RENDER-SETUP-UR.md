# Render + Neon + Cloudflare R2 — setup (Urdu)

یہ ہدایات صرف `feat/commerce-admin-order-system` کی Development CMS Service کے لیے ہیں۔ Render plan ہمیشہ `free` رکھیں۔ کوئی Paid Upgrade نہ کریں۔

## 1) Render build fix

`cms/package.json` میں Strapi Admin کی لازمی peer dependencies شامل ہیں:

- `react`: `^18.0.0`
- `react-dom`: `^18.0.0`
- `react-router-dom`: `^6.0.0`
- `styled-components`: `^6.0.0`

اگلی deployment میں Render کو نیا commit لینا ہوگا۔ Build log میں `strapi build` کامیاب ہونے کی تصدیق کریں۔ اگر نئی deployment پرانا commit دکھائے تو پہلے branch/commit چیک کریں۔

## 2) Cloudflare R2 bucket

Cloudflare account میں موجود bucket پہلے سے بنا ہوا ہے:

- Bucket: `alkhair-store-media`
- Storage class: Standard استعمال کریں؛ Infrequent Access منتخب نہ کریں۔

### R2 API credentials بنانا

1. Cloudflare Dashboard کھولیں → **R2 Object Storage**۔
2. **Manage R2 API Tokens** / API Tokens کھولیں۔
3. نیا token بنائیں؛ permission صرف اس bucket `alkhair-store-media` کے لیے **Object Read & Write** رکھیں۔
4. Token بننے پر Access Key ID اور Secret Access Key فوراً محفوظ کر لیں۔ Secret دوبارہ مکمل نظر نہ بھی آئے۔
5. Endpoint اس شکل میں ہوگا: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`۔ اپنے Cloudflare Account ID سے `<ACCOUNT_ID>` بدلیں۔
6. یہ credentials GitHub، source code، یا چیٹ میں commit/paste نہ کریں۔

### Public URL

CMS کی تصاویر storefront پر دکھانے کے لیے bucket پر public read URL درکار ہے۔

ترجیحی طریقہ:
1. R2 bucket → **Settings** → **Custom Domains** → **Connect Domain**۔
2. اپنے Cloudflare میں فعال zone کے تحت media subdomain منتخب کریں، مثلاً `media.alkhair.store` (صرف اس صورت میں جب `alkhair.store` اسی Cloudflare account میں فعال zone ہو)۔
3. Domain کے Active ہونے کے بعد یہی URL Render کے `R2_PUBLIC_BASE_URL` میں دیں، مثال: `https://media.alkhair.store`۔

نوٹ: اس وقت منسلک Cloudflare account میں `alkhair.store` zone دستیاب نہیں ملا، اس لیے `media.alkhair.store` خودکار طور پر attach نہیں کیا گیا۔ اگر آپ کا اصل zone کسی دوسرے Cloudflare account میں ہے تو پہلے درست account/zone منتخب کریں۔ عارضی development کے لیے R2 managed `r2.dev` domain استعمال کیا جا سکتا ہے، مگر اسے production CDN/domain کا متبادل نہ سمجھیں؛ پہلے R2 میں اسے Enable کر کے دیا گیا URL استعمال کریں۔

## 3) Render Environment Variables

Render Dashboard → `alkhair-strapi-cms-qe7e` → **Environment** میں درج کریں:

| Key | Value کہاں سے ملے گی |
|---|---|
| `DATABASE_HOST` | Neon connection details کا hostname، صرف hostname؛ `https://` یا `:5432` شامل نہ کریں |
| `DATABASE_NAME` | `alkhair_cms` |
| `DATABASE_USERNAME` | `alkhair_cms_owner` |
| `DATABASE_PASSWORD` | Neon میں اسی role کا password |
| `R2_ENDPOINT` | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | R2 API token کا Access Key ID |
| `R2_ACCESS_SECRET` | R2 API token کا Secret Access Key |
| `R2_PUBLIC_BASE_URL` | Active R2 custom domain یا enabled managed r2.dev URL |

یہ values Render کے Environment میں براہِ راست درج کریں، چیٹ یا GitHub میں نہیں۔ باقی APP_KEYS، API_TOKEN_SALT، ADMIN_JWT_SECRET، TRANSFER_TOKEN_SALT، ENCRYPTION_KEY اور STORE_SYNC_WEBHOOK_SECRET Blueprint سے Render خود generate کرے گا۔

## 4) Webhook — موجودہ حالت اور درست اگلا قدم

`STORE_SYNC_WEBHOOK_SECRET` کو اب `render.yaml` میں `generateValue: true` رکھا گیا ہے؛ Render اسے خود random secret کے طور پر بنائے گا۔ `cms/config/server.js` اس secret کو Strapi کے outbound webhooks کے Authorization header میں شامل کرتا ہے۔

اہم فرق:
- یہ **secret** ہے، webhook receiver endpoint یا مکمل product-sync script نہیں۔
- موجودہ storefront repository میں ابھی تصدیق شدہ CMS webhook receiver route موجود نہیں ملا۔
- اس لیے Strapi Admin میں کوئی فرضی webhook URL نہ بنائیں۔ Receiver route بننے اور اس کے authentication/validation test ہونے کے بعد ہی Strapi Settings → Webhooks میں endpoint register کیا جائے گا۔
- اگلے مرحلے میں storefront کے اصل framework/API structure کے مطابق receiver بنانا ہوگا؛ receiver کو صرف منظور شدہ product/category events قبول کرنے چاہئیں، secret کو timing-safe انداز میں validate کرنا چاہیے، اور replay/duplicate events کو محفوظ طریقے سے handle کرنا چاہیے۔

## 5) Deployment اور QA

1. پہلے Render Environment میں اوپر کے 8 manual values مکمل کریں۔
2. Development branch کے تازہ commit سے Manual Deploy کریں۔
3. Build logs میں Strapi admin build کامیاب دیکھیں۔
4. Render service URL کھول کر Strapi Admin initial Super Admin بنائیں۔
5. Admin login، Neon persistence، R2 image upload، image public URL، redeploy کے بعد image availability test کریں۔
6. کسی حقیقی product sync webhook کو تب تک QA پاس نہ کہیں جب تک storefront receiver موجود اور tested نہ ہو۔

## Free-tier guardrails

- Render Free instance inactivity پر sleep کرے گا؛ cold start میں تاخیر متوقع ہے۔
- Render local filesystem مستقل storage نہیں؛ میڈیا لازماً R2 پر ہو۔
- Neon Free کی CU/storage/egress حدود اور R2 کے ماہانہ free allowances مانیٹر کریں۔
- حد قریب پہنچنے یا ختم ہونے پر uploads/traffic روکیں؛ Paid plan میں خودکار upgrade نہ کریں۔
