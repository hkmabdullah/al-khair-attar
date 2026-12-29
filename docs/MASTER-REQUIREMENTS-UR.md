# Alkhair Store — مرکزی تقاضے اور مکمل عمل درآمد کا ریکارڈ

> یہ دستاویز پچھلی گفتگوؤں میں دی گئی ہدایات کو ایک واحد قابلِ عمل ماخذ میں جمع کرتی ہے۔ برانڈ کا درست اردو نام ہر جگہ **الخیر عطر** ہے۔ غلط املا **الخیر اتر**، **اتروالی** یا غیر مطلوبہ متبادل استعمال نہ کیے جائیں۔

## 1) برانڈ، شناخت اور ڈیزائن
- مرکزی عوامی برانڈ شناخت: **Alkhair Store**۔
- بنیادی ڈومین اور تمام canonical/SEO URLs: `https://alkhair.store/`۔
- کاروباری تخصص: Attars, Perfumes, Arabian Oud & Fragrances۔
- “الخیر عطر / Al-Khair Attars” کو کاروباری/تاریخی شناخت یا وضاحتی متن میں رکھا جا سکتا ہے، مگر ویب سائٹ کی مرکزی شناخت Alkhair Store ہوگی۔
- مرکزی عوامی شناخت: Alkhair Store؛ کاروباری تخصص عطر، پرفیومز اور عود۔
- اصل رجسٹرڈ لوگو اور اس کی اصل شکل/تناسب/رنگ تبدیل، دوبارہ ڈیزائن یا distort نہ ہوں؛ اصل asset ہی استعمال ہو۔
- مجموعی انداز: Arabian luxury + جدید international fragrance house + روایتی عطر/عود کی ثقافتی شناخت۔
- اصل لوگو کے maroon اور blue رنگوں سے رہنمائی؛ gold بطور محدود accent۔ Orange غالب رنگ نہ ہو۔
- supplied posters اور Word document کو product-name/visual source کے طور پر استعمال کریں، مگر ان کے ڈیزائن کی نقل نہ کریں اور نہ اصل لوگو خراب کریں۔
- تصاویر میں اصل بوتل، لیبل، لوگو اور متن تبدیل نہ ہو۔ Placeholder کو حقیقی product photo ظاہر نہ کریں۔
- فونٹ/لوگو/تصویری assets کے لیے صرف مالک کے فراہم کردہ یا منظور شدہ اصل assets استعمال ہوں۔

## 2) زبانیں، RTL اور رسائی
- مکمل storefront اور CMS: اردو، English، Arabic۔
- زبان بدلنے پر متن، navigation، forms، assistant، product details اور metadata درست زبان میں ہوں۔
- Urdu/Arabic صفحات پر حقیقی RTL layout؛ mixed Urdu/English، قیمت، SKU، فون، ای میل اور transaction ID کے لیے bidi isolation۔
- موبائل، ٹیبلٹ اور desktop responsive؛ keyboard navigation، واضح focus، labels، مناسب contrast اور reduced-motion support۔
- ترجمے الگ managed fields ہوں؛ کسی زبان کے متن کو دوسری زبان کے متن سے خودکار طور پر overwrite نہ کریں۔

## 3) Storefront اور خریداری کا تجربہ
- مکمل responsive home، collection/category، product detail، search/filter، blog، cart، checkout، customer account اور policy صفحات۔
- روایتی عطر، Arabian oud، modern fragrances، floral/musk اور gift collections جیسی متعلقہ categories۔
- Product cards اور detail pages میں صرف verified نام، تصویر، size، notes، ingredients، price، stock اور availability دکھائی جائے۔
- Product image gallery، product video، variants/sizes، related products، recently viewed، discounts/offers، wish list اور search/filter۔
- Product videos CMS/Admin Panel سے upload اور manage ہوں؛ public page پر upload control یا YouTube dependency نہ ہو۔ Video lazy-load ہو، ابتدائی page load متاثر نہ کرے۔
- Contact/WhatsApp/Call CTA؛ نمبر صرف تصدیق شدہ موجودہ business contact سے لیا جائے، code میں اندازے سے fallback نہ ہو۔
- واضح cart، checkout، order confirmation، order tracking/status اور customer notifications۔
- کوئی جعلی stock، scarcity، discount، review، rating، delivery promise یا fragrance claim نہ بنائیں۔

## 4) مارکیٹس اور قیمتیں
- مارکیٹس/کرنسیاں: Pakistan (PKR)، Saudi Arabia (SAR)، UAE (AED)۔
- ہر product کی تینوں مارکیٹس کی selling price مینجمنٹ الگ الگ درج کرے گی؛ automatic currency conversion سے selling price ہرگز نہ بنے۔
- Live exchange rate صرف معلوماتی reference کے طور پر دکھایا جا سکتا ہے، واضح label کے ساتھ؛ یہ اصل مقامی selling price نہیں۔
- Product size/variant کے لحاظ سے الگ قیمت اور stock کی گنجائش ہو۔
- Discounts، coupon codes، scheduled offers اور campaign pricing کے لیے start/end، eligibility، usage limits اور audit trail ہو۔

## 5) پاکستان میں ادائیگی
- صرف Bank Transfer، JazzCash، Easypaisa۔
- کارڈ، PayPal، Mada یا غیر منظور شدہ payment gateway شامل نہ کریں۔
- Checkout میں customer متعلقہ ادائیگی طریقہ اور destination account دیکھے؛ order کے ساتھ receipt/screenshot، transaction/reference number، sender/account detail، amount اور وقت جمع ہو۔
- اصل receipt image محفوظ رہے؛ OCR/AI صرف معلومات نکال کر editable fields prefill کرے۔
- duplicate transaction references flag ہوں؛ AI/OCR کبھی payment approve/reject نہ کرے۔
- صرف مجاز staff دستی طور پر ادائیگی approve/reject کرے؛ ہر فیصلے کا user، timestamp اور reason audit log میں محفوظ ہو۔
- pending، submitted، under review، approved، rejected اور refund/adjustment جیسے واضح payment states ہوں۔

## 6) آرڈر، شپنگ اور آپریشنز
- Courier API یا customer courier selection لازم نہیں؛ management dispatch/delivery arrangement سنبھالے گی۔
- Orders، fulfillment، shipment notes، customer communication، cancellations/returns اور status history کے لیے admin workflows۔
- Shipping fee، delivery estimate یا international service availability صرف owner-configured/verified قواعد سے آئے؛ کوئی مفروضہ نہ بنائیں۔
- Pakistan، Saudi Arabia، UAE کے لیے market-specific checkout اور order operations۔
- Order state اور payment state الگ الگ محفوظ ہوں۔

## 7) Admin CMS، سیکیورٹی اور کردار
- الگ Admin login؛ عوامی storefront سے علیحدہ۔
- Role-based access: Super Admin، Store Manager، Product Manager، Order Manager، Content Editor، Customer Support۔
- Dashboard، products، categories، variants/sizes، market prices، discounts/coupons، inventory، orders، payments، customers، reviews، blogs/pages، translations، media library، SEO metadata، reports، import/export اور backup/restore۔
- Admin میں صرف business content/data management؛ source code، scripts، deployment settings، secrets اور environment variables CMS میں expose نہ ہوں۔
- ہر حساس کارروائی کے لیے server-side authorization، validation، rate limiting جہاں مناسب ہو، audit logging اور secure session/token handling۔
- Admin APIs کو Cloudflare Access یا مساوی verified authentication کے بغیر public نہ کریں۔ موجودہ Access configuration verify کیے بغیر secure ہونے کا دعویٰ نہ کریں۔
- Preview admin prototype کو live authenticated CMS نہ کہیں؛ data persistence اور auth حقیقی طور پر implement/test ہونا ضروری ہے۔

## 8) Backend، database اور deployment
- مطلوبہ product direction: React storefront + Python backend، multilingual CMS اور Cloudflare hosting ecosystem۔
- موجودہ repository اور live Cloudflare setup کو دیکھ کر architecture طے ہو؛ موجودہ Cloudflare Worker اور D1 کو بلا ضرورت replace/recreate نہ کریں۔
- موجودہ D1 database `al-khair-attars-store` محفوظ رکھیں؛ موجودہ tables/data drop یا recreate نہ کریں۔ ہر schema change additive migration اور backup/rollback plan کے ساتھ ہو۔
- موجودہ deployed Worker `al-khair-attars-preview`، static assets اور D1 binding کو source-of-truth سمجھ کر repository integration verify کریں۔
- موجودہ repo میں Worker entrypoint/config نہ ملنے کی صورت میں deploy-ready ہونے کا دعویٰ نہ کریں؛ پہلے source/config کو actual deployed Worker کے ساتھ reconcile کریں۔
- Cloudflare Pages کا پرانا preview project موجود ہو سکتا ہے؛ اسے حذف یا تبدیل نہ کریں جب تک ضرورت ثابت اور مالک منظور نہ کرے۔
- Canonical production domain ابھی verify نہیں؛ Vercel hostname یا workers.dev preview کو canonical نہ بنائیں۔ sitemap/robots میں صرف تصدیق شدہ production domain آئے۔
- Production merge/deploy صرف مالک کے combined Preview review اور واضح منظوری کے بعد۔

## 9) AI، تلاش اور معاون
- Compact, expandable fragrance assistant؛ موجودہ پسندیدہ floating movement برقرار رہے، غیر ضروری جگہ نہ لے۔
- UI زبان کے مطابق اردو/English/Arabic response اور RTL۔
- AI صرف حقیقی، منظور شدہ product catalogue، available stock اور configured market prices سے سفارش دے۔
- AI prices، stock، orders، payments یا admin records تبدیل نہ کرے۔
- AI کو live payment approval، medical/health claims یا غیر مصدقہ fragrance claims کا اختیار نہ ہو۔
- Search میں product name، category، notes/attributes اور multilingual matching کی گنجائش۔

## 10) SEO، GEO، AEO اور performance
- ہر اہم page کے unique title، meta description، canonical، Open Graph اور درست language metadata۔
- Product/Organization/Breadcrumb/Article structured data صرف verified fields سے؛ price/availability/reviews گھڑ کر schema میں نہ ڈالیں۔
- Sitemap اور robots.txt صرف درست canonical domain اور واقعی موجود public URLs کے ساتھ۔
- Urdu/English/Arabic hreflang اور canonical mapping درست ہو۔
- Search Console integration/verification اور indexing validation؛ کسی verification یا indexing کو مکمل تبھی کہیں جب live check ہو۔
- Core Web Vitals، image optimization، responsive images، lazy loading، JS/CSS efficiency، caching اور accessible interactions۔
- SEO content انسانی طور پر مفید، درست اور multilingual ہو؛ keyword stuffing یا duplicate translated pages نہیں۔

## 11) Reviews، content اور data governance
- Customer reviews moderation کے بعد publish ہوں؛ imported reviews کی provenance اور moderation history محفوظ ہو۔
- Blogs/pages CMS میں multilingual fields، author, publish status, slug, metadata اور internal links کے ساتھ۔
- Product/catalog import-export CSV/JSON جہاں محفوظ ہو؛ backups اور restore کے لیے role restrictions، audit logs اور tested recovery۔
- Customer personal data کم سے کم جمع ہو، access محدود ہو، اور retention/deletion rules واضح ہوں۔

## 12) موجودہ implementation کی حقیقت — 26 دسمبر 2026
### Branch میں موجود ابتدائی کام
- Shared storefront CSS/JS refinements، product-card interaction اور multilingual assistant UI prototype۔
- WhatsApp/Call dock اور recently-viewed shelf کا browser-local prototype۔
- Product page پر optional video display، discount UI اور product SEO metadata کا ابتدائی client-side module۔
- Admin preview HTML میں CMS navigation اور sample workflows؛ یہ authenticated یا persistent CMS نہیں۔
- D1 review API/migration کے ابتدائی اجزاء الگ branches/PRs میں موجود ہیں؛ integration اور security verification باقی ہے۔

### ابھی مکمل ثابت نہیں
- مکمل React storefront اور مطلوبہ Python backend۔
- حقیقی authenticated Admin CMS، RBAC اور secure admin API۔
- مکمل persistent D1 commerce schema، product CRUD، variants، stock، market pricing، cart، checkout اور order lifecycle۔
- Receipt storage، OCR prefill، manual payment approval workflow۔
- CMS-managed video upload/storage/assignment۔
- Real AI/search integration، customer accounts، notifications، shipping operations، complete blog/translation CMS۔
- Actual Cloudflare Worker source/config اور GitHub branch کا مکمل alignment۔
- Canonical production domain، sitemap/robots correctness، Search Console۔
- Browser/device QA، accessibility/security testing اور Cloudflare Preview deployment smoke tests۔

## 13) قبولیت کے معیار
ہر feature کو صرف تب Complete نشان زد کریں جب:
1. Code repository میں موجود ہو اور correct working branch میں ہو۔
2. Backend/database/auth/storage integration حقیقی ہو جہاں درکار ہو۔
3. Relevant user flows Preview میں test ہوں۔
4. Urdu، English، Arabic اور mobile/desktop checks مکمل ہوں جہاں متعلقہ ہوں۔
5. Security، data integrity اور error states verify ہوں۔
6. کوئی production deployment یا live customer data risk نہ ہو۔
7. مالک کو Preview دکھا کر approval حاصل ہو۔

**کام کا طریقہ:** تمام تبدیلیاں ایک continuous working branch میں الگ maintainable modules کے طور پر جمع ہوں؛ نام **الخیر عطر** ہر جگہ درست ہو؛ production merge/deploy مالک کی منظوری تک بند رہے۔
