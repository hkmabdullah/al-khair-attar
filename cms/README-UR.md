# Alkhair Store — Strapi CMS

یہ `cms/` فولڈر الگ Strapi 5 Community Edition backend ہے۔ اسے Storefront کے موجودہ Cloudflare Worker اور D1 database سے الگ رکھا گیا ہے۔

## لازمی Free-only deployment

**موجودہ منظور شدہ free architecture:**
- Strapi 5: Render Free Node Web Service
- CMS database: Neon Free PostgreSQL
- Media: Cloudflare R2 Standard، صرف ماہانہ free allowance کے اندر
- Storefront / checkout / orders: موجودہ Cloudflare Worker اور D1

Cloudflare Containers/Workers Paid اس architecture میں استعمال نہیں ہوں گے۔ Repository root میں `render.yaml` Blueprint ہے۔ مکمل اردو deployment، limits، roles، secrets، API wiring اور QA steps کے لیے [cms/FREE-TIER-DEPLOYMENT-UR.md](./FREE-TIER-DEPLOYMENT-UR.md) پڑھیں۔

## $0 کی شرط

کوئی Paid plan، upgrade، paid add-on یا billing-plan change نہیں کرنا۔ Render Free service idle ہونے پر sleep کرتی ہے اور اس کا filesystem ephemeral ہے۔ Neon Free کی CU-hours، storage اور transfer limits ہیں۔ R2 free tier کے بعد usage پر charge لگ سکتا ہے؛ اس لیے usage حد کے اندر رکھیں، dashboard monitor کریں اور حد قریب آنے پر uploads/traffic روکیں۔ R2 کو سخت automatic spending cap والا نہ سمجھیں۔ اگر اضافی خرچ کسی صورت قبول نہیں تو R2 uploads فعال نہ کریں جب تک free usage monitor کرنے کا انتظام نہ ہو۔

## Local development

1. Node.js 22 LTS اور npm استعمال کریں۔
2. `cms/` میں `.env.example` کی copy `.env` بنائیں۔
3. Local development کے لیے `DATABASE_CLIENT=sqlite` رہنے دیں۔
4. `npm install`
5. `npm run develop`
6. `http://localhost:1337/admin` کھولیں۔

Production CMS میں الگ Neon PostgreSQL استعمال ہوگا؛ Storefront D1 کو Strapi database نہ بنائیں۔

## Security

- Super Admin credentials share نہ کریں۔
- Manager اور Data Entry کے لیے الگ accounts اور least-privilege custom roles بنائیں۔
- Secrets صرف Render Environment میں رکھیں، GitHub یا frontend میں نہیں۔
- Storefront کو صرف server-side read-only Strapi API token دیں۔
- Production میں تبدیلی صرف Owner کی واضح منظوری کے بعد۔
