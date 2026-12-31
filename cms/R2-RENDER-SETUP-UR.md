# Render + Neon + Cloudflare R2 + Webhook — تازہ اردو گائیڈ

یہ تمام تبدیلیاں صرف `feat/commerce-admin-order-system` Development Branch کے لیے ہیں۔ Render plan ہمیشہ Free رہے گا۔ Production nameservers یا deployment کو واضح منظوری کے بغیر تبدیل نہ کریں۔

## 1) آپ کے موجودہ Cloudflare Dashboard کی تصدیق

آپ کے بھیجے ہوئے موجودہ اسکرین شاٹ کے مطابق:

- Bucket: `alkhair-store-media`
- Objects: 15
- Storage: 1.01 MB
- Class A operations: 61
- Class B operations: 163
- Billing usage: $0.00

نیا Bucket بنانے کی ضرورت نہیں۔ موجودہ bucket ہی استعمال ہوگا۔

## 2) R2 API Token — اسی موجودہ اسکرین کے مطابق

1. Cloudflare Dashboard میں **R2 Object Storage → Overview** کھولیں۔
2. دائیں طرف **Account Details** کے نیچے **Manage API Tokens** پر کلک کریں۔
3. **Create API token** منتخب کریں۔
4. Token کا نام رکھیں: `alkhair-store-cms-preview`۔
5. اجازت صرف **Object Read & Write** رکھیں اور bucket scope میں صرف `alkhair-store-media` منتخب کریں۔ Account-wide یا دوسرے buckets کی اجازت نہ دیں۔
6. Token بننے پر دونوں values محفوظ کریں:
   - Access Key ID
   - Secret Access Key
7. Secret Access Key کو محفوظ password manager میں رکھیں۔ اسے GitHub، عام code، screenshot یا ChatGPT میں paste نہ کریں۔

### پہلے سے طے شدہ R2 معلومات

- Account ID: `c404fe333200c3990289f4e5a156b0dd`
- Endpoint: `https://c404fe333200c3990289f4e5a156b0dd.r2.cloudflarestorage.com`
- Bucket: `alkhair-store-media`
- Region: `auto`
- Root path: `strapi`

Render Blueprint میں Endpoint اور preview public URL خود درج کر دیے گئے ہیں۔ آپ کو صرف Access Key ID اور Secret Access Key درج کرنا ہے۔

## 3) Public Media URL — ابھی نیا Custom Domain ضروری نہیں

Storefront کے Preview Worker میں پہلے سے R2 binding `MEDIA` اور `/media/*` route موجود ہے۔ اسی لیے CMS کی تصاویر کے لیے فی الحال الگ R2 custom domain یا فعال `alkhair.store` Zone درکار نہیں۔

Render Blueprint میں یہ preview URL پہلے ہی set ہے:

`https://feat-commerce-admin-order-system-al-khair-attars-preview.workers.dev/media`

اور R2 root path `strapi` ہے۔ Worker اسی bucket سے `/media/strapi/...` objects serve کرتا ہے۔ اس configuration کی عملی جانچ ایک test image upload کے بعد ہوگی۔

## 4) alkhair.store Zone کی حالت — Nameservers ابھی نہ بدلیں

Cloudflare account میں `alkhair.store` کا Full Zone بنا دیا گیا ہے:

- Zone ID: `fcbc97c053393e4c769365676b89445a`
- Status: `pending`
- Cloudflare nameservers:
  - `brett.ns.cloudflare.com`
  - `elma.ns.cloudflare.com`

Cloudflare نے پرانے nameservers یہ بتائے:
- `dns11.parkpage.foundationapi.com`
- `dns12.parkpage.foundationapi.com`

نئے Zone میں ابھی DNS records کی تعداد صفر ہے۔ اس لیے Registrar پر nameservers تبدیل نہ کریں۔ پہلے موجودہ website، mail، verification، subdomain اور دیگر DNS records کی مکمل فہرست موجودہ DNS provider/registrar سے حاصل اور نئے Zone میں درج کریں۔ پھر DNS کی جانچ اور downtime-safe cutover plan بنائیں۔ اس وقت nameserver تبدیلی سے ویب سائٹ یا ای میل بند ہو سکتی ہے۔

## 5) Render Environment Variables

Render Dashboard → `alkhair-strapi-cms-qe7e` → **Environment**:

| Key | Value |
|---|---|
| `DATABASE_HOST` | Neon connection string سے صرف hostname |
| `DATABASE_PORT` | `5432` |
| `DATABASE_NAME` | `alkhair_cms` |
| `DATABASE_USERNAME` | `alkhair_cms_owner` |
| `DATABASE_PASSWORD` | Neon role کا password |
| `R2_ACCESS_KEY_ID` | Step 2 کا Access Key ID |
| `R2_ACCESS_SECRET` | Step 2 کا Secret Access Key |

`DATABASE_HOST` میں protocol یا port شامل نہ کریں۔ Neon password اور R2 Secret کو صرف Render کے Environment میں درج کریں۔ `R2_ENDPOINT` اور `R2_PUBLIC_BASE_URL` Blueprint میں پہلے سے set ہیں۔ APP_KEYS، API_TOKEN_SALT، ADMIN_JWT_SECRET، TRANSFER_TOKEN_SALT، ENCRYPTION_KEY اور `STORE_SYNC_WEBHOOK_SECRET` Render generate کرتا ہے۔

## 6) Webhook — Receiver کی تصدیق کے بغیر اسے فعال نہ کریں

اہم: Strapi outbound webhook بھیجتا ہے؛ اس کا Receiver Storefront Preview Worker پر ہونا چاہیے، Render CMS پر نہیں۔ اس وقت اس گائیڈ میں درج دعویٰ کہ Receiver مکمل موجود اور tested ہے، قابلِ اعتماد عملی QA سے ثابت نہیں۔ اس لیے ابھی Strapi میں کوئی webhook URL محفوظ نہ کریں۔ پہلے Development Branch کے Worker code میں `POST /api/cms/webhook` route، authentication، Product/Category event handling، duplicate-event handling اور stock/variant preservation کی code review اور عملی tests مکمل کیے جائیں۔

Review میں یہ مسائل ملے اور Development Branch میں درست کیے گئے:

1. Strapi webhook payload عموماً content type کو `model` کے نام سے دے سکتا ہے؛ Worker پہلے صرف `uid` پڑھ رہا تھا۔ اب دونوں قبول کرتا ہے۔
2. Render Secret `STORE_SYNC_WEBHOOK_SECRET` تھا جبکہ Worker `STRAPI_WEBHOOK_SECRET` پڑھتا تھا۔ اب Worker دونوں names قبول کرتا ہے۔
3. R2 provider میں ACL واضح طور پر `undefined` کیا گیا ہے کیونکہ Cloudflare R2 ACLs support نہیں کرتا؛ provider کی default `public-read` ACL کو بھیجنا upload error دے سکتا تھا۔

### Secret کو دونوں سروسز میں ایک جیسا رکھیں

- Render Environment میں generated `STORE_SYNC_WEBHOOK_SECRET` کی value دیکھیں۔
- Cloudflare → Workers & Pages → Preview Worker `feat-commerce-admin-order-system-al-khair-attars-preview` → Settings → Variables and Secrets → Add → **Secret**۔
- Secret name بالکل `STORE_SYNC_WEBHOOK_SECRET` رکھیں اور Render کی وہی value درج کریں۔
- Save/Deploy کے بعد Preview Worker میں Secret موجود ہونے کی تصدیق کریں۔ Secret کو عام variable یا GitHub میں نہ لکھیں۔

### Strapi میں Webhook کب بنانا ہے؟

Receiver route کی code review اور tests کامیاب ہونے کے بعد ہی:

1. Strapi Admin → **Settings → Webhooks → Create new webhook**۔
2. Name: `Alkhair Store Preview Sync`۔
3. URL: Storefront Preview Worker کا تصدیق شدہ webhook URL؛ Render CMS URL استعمال نہ کریں۔
4. Authorization: `Bearer <STORE_SYNC_WEBHOOK_SECRET>`۔ `cms/config/server.js` اسی Secret کو outbound webhook کے default Authorization header میں شامل کرتا ہے؛ Strapi UI میں دوبارہ الگ header نہ بنائیں، جب تک implementation اس کی ضرورت ثابت نہ کرے۔
5. Entry publish، unpublish اور delete events منتخب کریں۔
6. صرف Receiver QA پاس ہونے کے بعد Save کریں اور test Product/Category سے sync آزمائیں۔

Webhook کو حقیقی QA پاس تبھی کہیں گے جب:
- غلط Secret پر HTTP 401 ملے؛
- صحیح Secret پر Product/Category publish sync ہو؛
- unpublish پر storefront item draft/inactive ہو؛
- delete پر item archive ہو؛
- دوبارہ ایک ہی event آنے پر duplicate product/variant نہ بنے؛
- existing stock quantity محفوظ رہے اور prices/variants درست sync ہوں۔

## 7) Deployment اور QA

1. Render میں Neon کے چاروں DB values اور R2 کی دونوں keys مکمل کریں۔
2. تازہ Development Branch commit سے Manual Deploy کریں۔
3. Build logs میں `strapi build` کامیاب دیکھیں۔
4. Strapi Admin initial Super Admin بنائیں۔
5. Database persistence، R2 upload، Worker media URL، redeploy persistence اور Webhook کے اوپر دیے گئے تمام test cases چلائیں۔
6. Render Free service inactivity پر sleep کرتی ہے؛ cold start متوقع ہے۔ Render local disk مستقل نہیں، اس لیے media لازماً R2 میں رہے۔

## Free-tier حفاظت

- Render plan `free` ہی رکھیں۔
- Neon Free کی CU/storage/egress حدود مانیٹر کریں۔
- R2 کے free storage/operation allowances مانیٹر کریں؛ حد سے اوپر usage billable ہو سکتی ہے۔
- حد قریب ہو تو uploads یا traffic روکیں؛ Paid Upgrade یا خودکار billing تبدیلی نہ کریں۔
