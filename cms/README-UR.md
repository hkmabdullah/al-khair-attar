# Alkhair Store — Strapi CMS الگ Backend

یہ فولڈر ویب سائٹ کے موجودہ Storefront سے الگ Strapi 5.68.0 backend ہے۔ Manager اور Data Entry صارفین browser میں Strapi Admin Panel کھول کر content سنبھالیں گے؛ انہیں GitHub، Worker source code یا secrets کی رسائی نہیں دی جائے گی۔

## مطلوبہ Admin URL

- Production کا مطلوبہ پتہ: https://cms.alkhairattars.com/admin
- یہ domain ابھی فعال نہیں؛ Cloudflare account connection میں alkhairattars.com کی کوئی Zone نظر نہیں آئی۔ DNS اور Custom Domain تبھی جوڑا جا سکے گا جب اصل Zone اسی Cloudflare account میں دستیاب ہو۔
- CMS Preview deploy ہونے کے بعد عارضی Workers URL ملے گا؛ تب تک کوئی فعال Admin login URL موجود نہیں۔

## نظام کی تقسیم

| حصہ | ذمہ داری | کہاں محفوظ ہوگا |
|---|---|---|
| Strapi 5.68.0 Admin | Products, categories, blogs, pages, media, banners, FAQs, SEO | الگ CMS Worker/Container |
| Strapi Database | CMS records, drafts, users, settings | الگ PostgreSQL database |
| Media Library | Product/blog/banner images | موجودہ R2 bucket alkhair-store-media، prefix strapi/ |
| Storefront API | Public CMS reads اور Product publish webhook | موجودہ Cloudflare Storefront Worker |
| Checkout / Orders | Prices کی server-side verification, stock deduction, orders | موجودہ D1 database |
| Existing public assets | پرانی ویب سائٹ اور تصاویر | موجودہ Storefront Worker اور R2 |

Strapi کا database موجودہ D1 نہیں ہوگا۔ Strapi کی supported databases SQLite, PostgreSQL, MySQL اور MariaDB ہیں؛ D1/NoSQL اس کے supported content database نہیں۔ Production میں PostgreSQL 14 کم از کم اور 17 ترجیحی ورژن ہے۔ اس لیے نیا صاف PostgreSQL database استعمال ہوگا، D1 کو migrate، drop یا replace نہیں کیا جائے گا۔

## اس branch میں کیا شامل ہے؟

- cms/ میں الگ Strapi 5.68.0 project اور Dockerfile
- Cloudflare Container کے لیے الگ Worker configuration
- Product, Product Variant, Category, Article/Blog, Page, Banner, FAQ اور Site Settings content types
- EN / UR / AR کے الگ content fields
- Product size, SKU, stock, PKR/SAR/AED price fields
- SEO component اور Homepage sections
- Cloudflare R2 S3-compatible Media Library configuration
- Storefront Worker کے محفوظ CMS GET endpoints اور Product webhook route
- D1 میں Strapi product/category document mapping کی additive migrations 0005 اور 0006
- Storefront home catalogue, category pages, blog listing/detail, content page اور homepage hero/settings کے CMS integration points

یہ source files ہیں، live running service نہیں۔ Storefront Preview build/deploy کامیاب ہے اور Preview DB migrations لاگو ہیں، مگر الگ Strapi Container، PostgreSQL database، secrets یا CMS custom domain ابھی deploy/configure نہیں ہوئے۔

## مرحلہ 1 — اپنے کمپیوٹر پر CMS چلائیں

1. Node.js 24 LTS، npm اور Docker Desktop انسٹال کریں۔
2. GitHub میں feat/commerce-admin-order-system branch کھولیں اور repository اپنے کمپیوٹر پر clone یا pull کریں۔
3. Windows PowerShell میں:
   - cms فولڈر کھولیں۔
   - .env.example کی copy بنا کر .env نام دیں۔
   - مقامی development میں DATABASE_CLIENT=sqlite رہنے دیں۔
   - cms فولڈر کے اندر npm install چلائیں۔
   - npm run develop چلائیں۔
4. براؤزر میں http://localhost:1337/admin کھولیں۔
5. پہلی بار اپنا اصل Owner email استعمال کرکے Strapi Super Admin بنائیں۔ Password GitHub، چیٹ یا repository میں نہیں لکھنا۔

## مرحلہ 2 — Production PostgreSQL database

1. Strapi کے لیے بالکل نیا PostgreSQL database بنائیں؛ موجودہ Store D1 استعمال نہ کریں۔
2. PostgreSQL 17 کو ترجیح دیں؛ کم از کم version 14۔
3. Database host, port, database name, username, password اور TLS/SSL settings حاصل کریں۔
4. Database پر strong password، encrypted connections، network allow-list اور automated backups رکھیں۔
5. cms Worker کے secrets میں DATABASE_CLIENT=postgres، DATABASE_HOST، DATABASE_PORT، DATABASE_NAME، DATABASE_USERNAME، DATABASE_PASSWORD، DATABASE_SSL، DATABASE_SSL_REJECT_UNAUTHORIZED اور DATABASE_SCHEMA محفوظ کریں۔
6. موجودہ Store database سے connection نہ بنائیں۔ Strapi اپنی الگ schema اور internal tables خود بنائے گا۔

## مرحلہ 3 — Cloudflare R2 Media Library

1. موجودہ R2 bucket alkhair-store-media استعمال کریں؛ اس میں پرانی media فائلیں حذف یا rename نہ کریں۔
2. R2 کے لیے S3-compatible Access Key بنائیں اور صرف اسی bucket کے permissions دیں۔
3. cms Worker میں R2_ENDPOINT، R2_ACCESS_KEY_ID، R2_ACCESS_SECRET، R2_BUCKET اور R2_PUBLIC_BASE_URL secrets/variables رکھیں۔
4. R2_BUCKET کی value alkhair-store-media ہوگی۔
5. R2_ROOT_PATH کی value strapi ہوگی۔ اس طرح نئی Media Library uploads strapi/ prefix کے اندر محفوظ ہوں گی۔
6. R2_PUBLIC_BASE_URL کو Storefront Worker کے media base path سے جوڑیں، مثال: https://STORE_PREVIEW_HOST/media
7. موجودہ پرانی images کا prefix produck/ ویسا ہی رہے گا۔ نیا CMS صرف strapi/ استعمال کرے گا۔

## مرحلہ 4 — Strapi Admin کا پہلا Owner

1. مقامی Strapi Admin میں اپنا Super Admin account بنائیں۔
2. Settings → Administration Panel → Users میں Manager اور Data Entry کے لیے الگ invitation بھیجیں۔
3. اپنا Super Admin login کسی ٹیم ممبر کو نہ دیں۔
4. ہر صارف کا اپنا email اور اپنا password ہوگا؛ مشترکہ login استعمال نہ کریں۔

## مرحلہ 5 — Manager اور Data Entry roles

Strapi Admin میں Settings → Administration Panel → Roles میں دو الگ custom roles بنائیں۔ ہر role کے permissions خود save کریں، پھر اس role کے ساتھ test user بنا کر حقیقی access test کریں۔

### Manager

اجازت دیں:
- Content Manager: Products, Categories, Articles, Pages, Banners, FAQs اور Site Settings کو دیکھنا، بنانا، edit کرنا اور publish کرنا۔
- Upload / Media Library: files upload کرنا، دیکھنا اور approved assets replace کرنا۔
- موجودہ Store کے Orders اور Inventory کے لیے علیحدہ business permissions صرف اس وقت دیں جب dedicated integration بن جائے۔

اجازت نہ دیں:
- Administration Panel Users، Roles اور Super Admin management۔
- API Tokens، Transfer Tokens، system settings، encryption keys اور secrets۔
- Cloudflare account، Worker deployments، GitHub یا database administration۔

### Data Entry

اجازت دیں:
- Products, Categories, Articles, Pages, Banners اور FAQs create/read/update۔
- Media Library میں upload/read۔
- تمام نئی entries Draft رہیں تاکہ Manager یا Owner review کرکے publish کرے۔

اجازت نہ دیں:
- Publish/Unpublish اور Delete۔
- Admin users/roles، API Tokens، System Settings، secrets یا deployments۔
- D1، orders، customer personal data اور payment decisions۔

نوٹ: Strapi Admin RBAC میں Manager اور Data Entry کے permissions granular طور پر set ہوتے ہیں۔ صرف نام رکھنے سے permissions خود بخود محدود نہیں ہوتیں؛ اوپر دی گئی ہر permission کو UI میں configure اور test کرنا ضروری ہے۔

## مرحلہ 6 — Strapi Content Types میں کام

CMS میں یہ sections دکھائی دیں گے:

- Products & Variants: product name, slug, description, ingredients, benefits, SKU, sizes, stock field اور تین currencies کی prices۔
- Categories: multilingual names, description, cover image اور products۔
- Blogs / Articles: EN/UR/AR title, excerpt, body, featured image اور SEO۔
- Website Pages: content, slug, navigation order اور SEO۔
- Media Library: images upload، asset library اور alt text۔
- Banners: hero, homepage, category banner اور announcement۔
- FAQs: تین زبانوں میں questions/answers۔
- Site Settings: contact details, homepage sections اور social links۔

ان schemas میں زبانوں کے لیے الگ fields رکھے گئے ہیں۔ یہ Strapi کے locale plugin جیسا خودکار translation نہیں؛ Manager/Data Entry ہر زبان کا متن خود داخل کریں گے۔

## مرحلہ 7 — Public Content API token

1. Strapi Admin میں Settings → API Tokens کھولیں۔
2. Create new API Token منتخب کریں۔
3. Token کا نام Alkhair Storefront Read Only رکھیں۔
4. Read-only token بنائیں۔
5. صرف Articles, Pages, Categories, Banners اور FAQs کے find/findOne read permissions دیں۔
6. Token کو copy کرکے محفوظ جگہ رکھیں؛ یہ browser JavaScript، HTML یا GitHub میں کبھی نہ رکھیں۔
7. Storefront Preview Worker میں secrets:
   - STRAPI_API_URL = آپ کے CMS Preview Worker کا base URL
   - STRAPI_PUBLIC_READ_TOKEN = Strapi کا read-only token

Storefront Worker browser کی درخواست اپنے server پر وصول کرکے Strapi سے Bearer token کے ذریعے content لے گا۔ اصل token browser کو نہیں دیا جائے گا۔

## مرحلہ 8 — Product Sync Webhook

1. Storefront Preview Worker میں STRAPI_WEBHOOK_SECRET نام کا secret بنائیں۔
2. بالکل وہی secret CMS Container Worker میں STORE_SYNC_WEBHOOK_SECRET کے طور پر رکھیں۔
3. Strapi Admin → Settings → Webhooks → Create new webhook کھولیں۔
4. Name: Alkhair Store Product Sync۔
5. URL: Storefront Preview host کے ساتھ /api/cms/webhook۔
6. صرف Product اور Category content types کے events منتخب کریں: entry.publish, entry.unpublish, entry.delete۔
7. Strapi server config خود Authorization: Bearer <secret> header بھیجے گا۔
8. پہلے Strapi میں Category publish کریں۔ پھر Product کے `category_slug` میں اسی category کا عین slug لکھیں، کم از کم ایک size، stock اور PKR price درج کریں۔ SAR/AED prices صرف اصل منظور شدہ market prices سے درج کریں۔
9. Product publish کرنے کے بعد Storefront Preview کے /api/catalog?currency=PKR&locale=en endpoint میں product ظاہر ہونے کی تصدیق کریں۔

### Inventory کی اہم احتیاط

Checkout کے دوران حقیقی stock موجودہ D1 میں کم ہوگا۔ پہلی بار Strapi سے product/variant import ہوتے وقت ابتدائی stock D1 میں درج ہوگا؛ اس کے بعد عام content publish کرنے سے D1 کا live stock reset نہیں ہوگا۔ فی الحال D1 checkout کے لیے stock کا اصل حساب رکھتا ہے اور Strapi میں live stock واپس sync کرنے والا دو طرفہ نظام ابھی شامل نہیں۔ اس لیے Strapi میں stock field کو live stock سمجھ کر ہر وقت درست تصور نہ کریں؛ inventory کے لیے علیحدہ verified synchronization درکار ہے۔

## مرحلہ 9 — الگ CMS Container Worker deploy

یہ Worker، موجودہ Storefront Worker سے الگ ہوگا۔ اسے موجودہ Storefront کے wrangler.jsonc یا deployment build command کے ساتھ replace نہ کریں۔

1. Cloudflare account پر Workers Paid plan درکار ہے؛ Containers Free plan پر دستیاب نہیں۔
2. Docker Desktop چلائیں۔
3. repository root سے CMS configuration استعمال کرتے ہوئے deploy command صرف اس وقت چلائیں جب تمام secrets اور PostgreSQL/R2 تیار ہوں:
   npx wrangler deploy --config cms/wrangler.jsonc
4. CMS Worker name al-khair-attars-cms-preview ہوگا۔
5. Container Worker secrets کو اسی CMS Worker پر رکھیں: database credentials، APP_KEYS، API_TOKEN_SALT، ADMIN_JWT_SECRET، TRANSFER_TOKEN_SALT، ENCRYPTION_KEY، R2 keys اور STORE_SYNC_WEBHOOK_SECRET۔
6. Deployment کے بعد Workers dashboard سے جاری کردہ Preview URL اور /admin کھولیں۔
7. پہلے Admin login اور media upload test کریں؛ صرف Worker URL live ہونے سے Strapi readiness یا database success ثابت نہیں ہوتی۔

Cloudflare Containers کی billing Workers Paid plan اور container کے CPU/memory/disk execution سے متعلق ہے۔ Included usage سے زیادہ استعمال پر اضافی charges ہو سکتے ہیں؛ deployment سے پہلے Billing dashboard دیکھیں۔

## مرحلہ 10 — CMS Custom Domain اور Access

1. پہلے alkhairattars.com کی صحیح Cloudflare Zone اسی account میں دستیاب کریں۔ موجودہ connected account API میں اس Zone کی فہرست خالی آئی تھی۔
2. CMS Worker پر custom hostname cms.alkhairattars.com attach کریں۔
3. DNS اور SSL/TLS active ہونے کے بعد PUBLIC_URL کو https://cms.alkhairattars.com رکھیں۔
4. Cloudflare Zero Trust → Access → Applications میں CMS Admin کے لیے self-hosted application بنائیں۔
5. Email OTP/MFA allow policy میں Owner، approved Manager اور approved Data Entry emails شامل کریں۔
6. Strapi Admin کا اپنا login/password بھی فعال رہے گا؛ Cloudflare Access اضافی حفاظتی layer ہوگی۔

## مرحلہ 11 — Storefront APIs

Storefront Worker میں یہ endpoints شامل کیے گئے ہیں:

- GET /api/cms/articles
- GET /api/cms/pages
- GET /api/cms/categories
- GET /api/cms/banners
- GET /api/cms/faqs
- GET /api/cms/site-settings (Strapi single type `site-setting`)
- POST /api/cms/webhook (Product اور Category events)
- موجودہ GET /api/catalog، جو D1 کے active products/variants/prices پڑھتا ہے۔

Strapi content API token اور CMS URL کے بغیر read endpoints 503 دیں گے؛ اس کا مطلب secret/config missing ہے۔ Product webhook بغیر درست Bearer secret کے 401 دے گا۔ API کا code شامل ہونا live credentials یا کامیاب request کا ثبوت نہیں؛ actual CMS deploy ہونے کے بعد end-to-end test ضروری ہے۔

## مرحلہ 12 — Production سے پہلے لازمی QA

- Draft product یا article public endpoint سے ظاہر نہ ہو۔
- Publish, Unpublish اور Delete events کا درست اثر آئے۔
- SKU duplicate، invalid price اور negative stock reject ہوں۔
- تینوں currency price values Storefront catalogue میں درست آئیں۔
- Product image URLs Storefront /media/strapi/ prefix سے کھلیں۔
- Manager publish کر سکے، مگر users/roles/secrets نہ بدل سکے۔
- Data Entry صرف Draft content بنا اور edit کر سکے؛ publish/delete نہ کر سکے۔
- Checkout server-side D1 price اور stock استعمال کرے۔
- Order create، stock decrement، duplicate order protection اور cancellation policy test ہو۔
- PostgreSQL backup/restore اور R2 asset recovery test ہو۔
- Urdu/Arabic RTL، English LTR، mobile اور desktop Admin test ہوں۔
- Access OTP/MFA اور unauthorized login test ہو۔
- آپ Preview approve کریں؛ اس کے بعد ہی Production DNS، Worker، database یا content import کیا جائے۔

## ابھی باقی انفراسٹرکچر

- PostgreSQL host/database اور credentials درکار ہیں۔
- R2 کے S3-compatible Access Key/Secret درکار ہیں۔
- Strapi secrets، read-only API token اور webhook secret configure کرنا ہے۔
- Cloudflare Workers Paid/Containers eligibility اور billing دیکھنی ہے۔
- alkhairattars.com Zone موجودہ Cloudflare connection میں نظر نہیں آئی؛ domain attach نہیں کیا گیا۔
- Preview D1 پر additive migrations 0005 اور 0006 لاگو ہو چکی ہیں؛ live Strapi product/category webhook کا end-to-end test ابھی باقی ہے۔
- Storefront feature branch کا تازہ Preview build کامیاب ہے؛ log میں DB binding `al-khair-attars-preview-db` کی تصدیق ہوئی۔
- کسی بھی Production merge یا deployment کی اجازت اس وقت موجود نہیں۔


## Category mapping

پہلے Strapi میں Category publish کریں۔ پھر ہر Product میں `category_slug` field کے اندر اسی Category کا عین slug درج کریں۔ Category اور Product webhooks الگ الگ D1 category table اور product/category relation کو sync کرتے ہیں۔ Home page کے live catalogue کو اسی mapping سے درست category گروپ ملتا ہے۔


## Orders اور login boundary

موجودہ Orders/Checkout اور live stock ledger ابھی Storefront Worker + D1 میں رہتے ہیں۔ اس Strapi CMS scaffold میں ابھی Orders کی custom Strapi Admin screen نہیں ہے؛ اس لیے Manager کو order management کے لیے موجودہ restricted business admin ابھی الگ استعمال کرنا ہوگا۔ Data Entry کو اس orders admin یا customer data تک رسائی نہ دیں۔ اگر تمام Orders actions بھی Strapi Admin کے اندر ایک ہی جگہ چاہئیں تو الگ custom Strapi admin plugin/page اور D1 proxy endpoints اگلا الگ کام ہیں۔
