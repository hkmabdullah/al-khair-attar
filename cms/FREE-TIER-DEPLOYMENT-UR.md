# Alkhair Store — مفت Strapi CMS تعیناتی (Render + Neon + R2)

## لاگت کی شرط

یہ منصوبہ صرف Free tiers پر رہے گا۔ کسی سروس کو Paid میں upgrade نہ کریں، Billing plan تبدیل نہ کریں، یا paid add-on فعال نہ کریں۔ Render Blueprint میں `plan: free` مقرر ہے۔

**اہم حد:** Render Free، Neon Free اور Cloudflare R2 کے free allowances کی حدیں ہیں۔ Render Free سروس 15 منٹ کی بے عملی کے بعد sleep ہو جاتی ہے، اور cold start تقریباً ایک منٹ لے سکتا ہے۔ Neon Free compute پانچ منٹ idle کے بعد sleep ہوتا ہے اور فی project 100 CU-hours، 1 GB database storage اور 5 GB public transfer دیتا ہے۔ R2 Standard کی 10 GB-month storage، 1m Class A اور 10m Class B requests ماہانہ مفت ہیں؛ ان حدود سے اوپر R2 پر چارج لگ سکتا ہے۔ R2 کے لیے سخت automatic spending cap فرض نہ کریں۔ اس لیے usage dashboard باقاعدگی سے دیکھیں اور حد قریب آنے پر uploads/requests روک دیں۔ اگر صفر چارج کی ضمانت ہر حال میں درکار ہے تو R2 کو activate نہ کریں؛ اس صورت میں مستقل media uploads کو live نہ کریں۔

- Render Free limitations: https://render.com/docs/free
- Neon Free plan: https://neon.com/docs/introduction/plans
- R2 pricing: https://developers.cloudflare.com/r2/pricing/

## آرکیٹیکچر

- Strapi 5 Community Edition: اسی repository کے `cms/` فولڈر میں۔
- App hosting: Render Free Node Web Service، `render.yaml` کے ذریعے۔
- CMS database: Neon Free PostgreSQL، الگ database؛ Storefront D1 نہیں۔
- Media: Cloudflare R2 Standard bucket، صرف free allowance کے اندر۔
- Storefront: موجودہ Cloudflare Worker + D1 برقرار۔
- CMS URL: پہلے Render کی `onrender.com` URL؛ domain zone/ownership کی تصدیق کے بعد ہی `cms.alkhairattars.com` لگائیں۔

Cloudflare Containers/Wrangler Container deployment اس free architecture میں استعمال نہیں ہوگا۔ CMS کے لیے Workers Paid یا Containers کی ضرورت نہیں۔

## مرحلہ 1 — GitHub سے Render deploy

1. Render میں GitHub account connect کریں اور repository `hkmabdullah/al-khair-attar` منتخب کریں۔
2. Branch: `feat/commerce-admin-order-system`۔
3. Render کو repository root پر `render.yaml` Blueprint ملے گا۔ اگر service manually بنائیں تو Root Directory `cms`، Runtime Node، Build Command `npm install && npm run build`، Start Command `npm run start` اور Instance Type لازماً **Free** رکھیں۔
4. Render Dashboard میں plan کو دوبارہ دیکھیں؛ Starter یا کوئی paid plan منتخب نہ کریں۔
5. Deploy سے پہلے Neon variables اور R2 credentials شامل کریں۔ Secret values GitHub میں commit نہ کریں۔

## مرحلہ 2 — Neon Free PostgreSQL

1. Neon میں نیا project بنائیں، plan Free ہی رکھیں۔
2. PostgreSQL connection details حاصل کریں۔
3. Render Environment میں یہ variables درج کریں:
   - `DATABASE_HOST`
   - `DATABASE_PORT=5432`
   - `DATABASE_NAME`
   - `DATABASE_USERNAME`
   - `DATABASE_PASSWORD`
   - `DATABASE_SSL=true`
   - `DATABASE_SSL_REJECT_UNAUTHORIZED=true`
   - `DATABASE_CLIENT=postgres`
4. Neon usage میں CU-hours، storage اور egress دیکھتے رہیں۔ 100 CU-hours/project/month، 1 GB/project اور 5 GB/month transfer limits سے تجاوز نہ کریں۔ Free limit ختم ہونے پر compute suspend یا writes fail ہو سکتے ہیں؛ Paid میں upgrade نہ کریں۔

## مرحلہ 3 — R2 (صرف Free allowance کے اندر)

1. Cloudflare R2 میں Standard bucket `alkhair-store-media` استعمال کریں۔ موجودہ media حذف نہ کریں۔
2. صرف اسی bucket کے لیے محدود S3 credentials بنائیں۔
3. Render Environment میں:
   - `R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`
   - `R2_ACCESS_KEY_ID`
   - `R2_ACCESS_SECRET`
   - `R2_BUCKET=alkhair-store-media`
   - `R2_PUBLIC_BASE_URL=<public media base URL>`
   - `R2_ROOT_PATH=strapi`
4. پہلے R2 bucket کی public access policy اور media delivery domain محفوظ طریقے سے configure کریں۔ R2 S3 API endpoint کو public media URL نہ سمجھیں۔
5. صرف Standard storage استعمال کریں۔ Infrequent Access استعمال نہ کریں کیونکہ اس کی free allowance نہیں۔
6. Cloudflare usage dashboard ہفتہ وار دیکھیں۔ Storage 10 GB-month، Class A 1m یا Class B 10m کے قریب ہو تو uploads/reads محدود کریں۔ حد پار ہونے پر charges ہو سکتے ہیں؛ R2 کے لیے hard spending cap فرض نہ کریں۔

## مرحلہ 4 — Render secrets

`render.yaml` میں secret values کے لیے `sync: false` رکھا ہے۔ Render Dashboard → Service → Environment میں Neon، R2 اور webhook secrets درج کریں۔ Strapi app keys اور JWT/token salts Blueprint خود generate کرتا ہے۔ کوئی secret GitHub، frontend یا public API response میں نہ رکھیں۔

## مرحلہ 5 — پہلا Admin login

1. Render deploy کامیاب ہونے کے بعد service کی `onrender.com` URL کھولیں اور آخر میں `/admin` لگائیں۔
2. پہلی بار Strapi کا Super Admin بنائیں۔ اپنا Owner email استعمال کریں۔
3. Manager اور Data Entry کے لیے الگ accounts بنائیں؛ Super Admin password share نہ کریں۔
4. Settings → Administration Panel → Roles میں Manager اور Data Entry custom roles بنائیں۔ Role labels اکیلے کافی نہیں؛ ہر permission الگ set اور test کریں۔

## مرحلہ 6 — Roles

**Manager:** Products, Categories, Articles, Pages, Banners, FAQs, Site Settings پر create/read/update/publish اور Media Library upload/read۔ Administration Users/Roles، API Tokens، secrets اور system settings تک رسائی نہیں۔

**Data Entry:** content create/read/update اور media upload/read۔ Publish/unpublish، delete، Administration Users/Roles، API Tokens، system settings، Orders/Customers/Payments تک رسائی نہیں۔ Manager یا Owner review کرکے publish کرے۔

## مرحلہ 7 — Storefront API

1. Strapi → Settings → API Tokens میں read-only token بنائیں۔
2. صرف public content types کے read/find/findOne permissions دیں۔
3. Storefront Preview Worker میں `STRAPI_API_URL` اور `STRAPI_PUBLIC_READ_TOKEN` secrets محفوظ کریں۔ Token browser JavaScript میں کبھی نہ بھیجیں۔
4. Storefront Worker server-side Bearer token کے ذریعے CMS content حاصل کرے گا۔

## مرحلہ 8 — Product sync webhook

1. Storefront Preview Worker میں `STRAPI_WEBHOOK_SECRET` اور Render CMS میں `STORE_SYNC_WEBHOOK_SECRET` ایک ہی مضبوط random value رکھیں۔
2. Strapi webhook URL کو Preview Storefront کے `/api/cms/webhook` پر رکھیں اور صرف Product/Category publish, unpublish, delete events منتخب کریں۔
3. پہلے Category publish کریں؛ پھر Product میں category slug، حقیقی size/variant، حقیقی price اور stock درج کریں۔
4. Product publish ہونے کے بعد Preview catalog API سے تصدیق کریں۔ کوئی price یا stock فرضی درج نہ کریں۔

## مرحلہ 9 — Domain

Render Free custom domains اور managed TLS support کرتا ہے۔ پہلے Render-provided URL پر Admin اور API مکمل test کریں۔ `cms.alkhairattars.com` صرف اس وقت جوڑیں جب `alkhairattars.com` کی DNS Zone آپ کے Cloudflare account میں دستیاب اور آپ کے اختیار میں ہو۔

## QA لازمی

- Render service plan Free دکھائے۔
- Neon plan Free اور usage limits کے اندر ہو۔
- R2 Standard usage free limits کے اندر ہو۔
- Admin login، logout، password reset اور separate accounts test ہوں۔
- Data Entry publish/delete نہ کر سکے۔
- Manager API Tokens یا admin users manage نہ کر سکے۔
- Read-only token سے صرف public content دستیاب ہو۔
- Webhook invalid secret پر 401 دے۔
- Product publish پر Preview catalog میں نظر آئے۔
- Checkout/Orders D1 میں ہی رہیں اور regression test ہوں۔
- Production branch، Production Worker اور Production D1 میں کوئی تبدیلی نہ ہو۔

## Rollback اور حفاظت

یہ تبدیلی صرف `feat/commerce-admin-order-system` branch پر ہے۔ Production میں merge/deploy صرف Owner کی واضح منظوری کے بعد ہوگا۔ Neon Free میں automated backup schedule شامل نہیں؛ data export/backup دستی طور پر باقاعدگی سے کریں۔ Render Free filesystem ephemeral ہے، اس لیے uploaded media کبھی local disk پر نہ رکھیں؛ R2 فعال اور verify ہونے سے پہلے Media Library کو operational نہ سمجھیں۔
