const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  },
});

const decodeBase64Url = (value) => Uint8Array.from(
  atob(value.replace(/-/g, "+").replace(/_/g, "/")),
  (char) => char.charCodeAt(0),
);
const decodePart = (value) => JSON.parse(
  new TextDecoder().decode(decodeBase64Url(value)),
);

async function requireAdmin(request, env) {
  const team = String(env.ACCESS_TEAM_DOMAIN || "").replace(/\/$/, "");
  const audience = env.ACCESS_AUD;
  if (!team || !audience) return json({ error: "Admin access is not configured" }, 503);

  try {
    const [headerPart, claimsPart, signaturePart] =
      (request.headers.get("cf-access-jwt-assertion") || "").split(".");
    const header = decodePart(headerPart);
    const claims = decodePart(claimsPart);
    const response = await fetch(team + "/cdn-cgi/access/certs");
    if (!response.ok) return json({ error: "Forbidden" }, 403);
    const { keys } = await response.json();
    const jwk = keys.find((key) => key.kid === header.kid);
    if (header.alg !== "RS256" || !jwk) return json({ error: "Forbidden" }, 403);

    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      decodeBase64Url(signaturePart),
      new TextEncoder().encode(headerPart + "." + claimsPart),
    );
    if (
      !valid ||
      claims.iss !== team ||
      ![claims.aud].flat().includes(audience) ||
      !(claims.exp > Date.now() / 1000)
    ) return json({ error: "Forbidden" }, 403);

    const email = String(claims.email || "").trim().toLowerCase();
    if (!email) return json({ error: "Forbidden" }, 403);
    const admin = await env.DB.prepare(
      "SELECT role,status FROM admin_users WHERE email=? COLLATE NOCASE LIMIT 1",
    ).bind(email).first();
    if (!admin || admin.status !== "active") return json({ error: "Admin account is not enabled" }, 403);
    return { email, role: admin.role };
  } catch {
    return json({ error: "Forbidden" }, 403);
  }
}

const FRAGRANCE_CATALOG = [["Oud Shams","Oud & Arabian","Arabian oud"],["Ameer Ul Oud","Oud & Arabian","Arabian oud"],["Fawakih Makka","Oud & Arabian","Arabian collection"],["Oud White","Oud & Arabian","Arabian oud"],["Husn-e-Yousaf","Classic attars","Classic attar"],["Dirham","Classic attars","Classic attar"],["Gulab-e-Hindi","Floral","Floral attar"],["Sawaj","Classic attars","Attar"],["Maqam-e-Ibrahim","Classic attars","Classic attar"],["Hacivat Nishane","Modern fragrances","Modern fragrance"],["Open Spirit","Modern fragrances","Modern fragrance"],["Polo Blue","Modern fragrances","Modern fragrance"],["Romance","Modern fragrances","Modern fragrance"],["Bombshell","Modern fragrances","Modern fragrance"],["Shamsa Dubai","Modern fragrances","Modern fragrance"],["Blue Sea Spirit","Modern fragrances","Modern fragrance"],["Qiblat-ul-Wafa Asli","Classic attars","Classic attar"],["Khalij Al-Seer","Oud & Arabian","Arabian collection"],["Mushk-e-Makkah","Floral","Musk"],["Al-Haramain","Oud & Arabian","Arabian collection"],["Al-Rabab","Classic attars","Classic attar"],["Janan Gold","Modern fragrances","Modern fragrance"]];
async function fragranceAssistant(request, env) {
 if(request.method!=="POST")return json({error:"Method not allowed"},405);
 if(!env.AI||typeof env.AI.run!=="function")return json({error:"AI service is not configured"},503);
 if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"JSON required"},415);
 const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return json({error:"Forbidden"},403);
 if(request.headers.get("sec-fetch-site")==="cross-site")return json({error:"Forbidden"},403);
 let value;try{value=await request.json()}catch{return json({error:"Invalid JSON"},400)}
 const message=String(value?.message||"").trim();if(!message||message.length>1200)return json({error:"Message must be 1–1200 characters"},400);
 const language=["en","ur","ar"].includes(value?.language)?value.language:"en";
 const history=Array.isArray(value?.history)?value.history.slice(-8).map(item=>({role:item?.role==="assistant"?"assistant":"user",content:String(item?.content||"").trim().slice(0,600)})).filter(item=>item.content):[];
 const catalogue=FRAGRANCE_CATALOG.map(item=>"- "+item[0]+" | "+item[1]+" | "+item[2]).join("\n");
 const system="You are the official fragrance shopping assistant for Alkhair Store, an attar, perfume and Arabian oud shop.\nUse only this approved preview catalogue:\n"+catalogue+"\nLANGUAGE: Detect the language of the latest customer message and reply in that language: Urdu, English or Arabic. If mixed, use the dominant language. Website language ("+language+") is only a fallback if unclear.\nKNOWLEDGE LIMIT: The catalogue contains product names, categories and broad types only. You do not know individual scent notes, ingredients, strength, quality, prices, sizes, discounts, stock, authenticity or delivery dates. Never invent or describe these details. If asked, say the team must confirm.\nCATEGORY MATCHING: For oud requests suggest only products in Oud & Arabian. For floral requests use only Floral. For traditional attars use Classic attars. For modern or fresh requests use Modern fragrances. If the category is unclear, ask one short question.\nRESPONSE RULES: Be warm and concise. When recommending, list only exact product names from the matching category; do not add scent descriptions, adjectives or unsupported claims. Do not translate or alter product names. Never claim to have checked live inventory or placed an order. Focus on fragrance shopping.";
 try{const result=await env.AI.run("@cf/zai-org/glm-4.7-flash",{messages:[{role:"system",content:system},...history,{role:"user",content:message}],max_tokens:350,temperature:0.35,reasoning_effort:null,chat_template_kwargs:{enable_thinking:false}});
  const answer=String(result?.response||result?.choices?.[0]?.message?.content||result?.result?.response||"").trim();if(!answer)throw new Error("Empty AI response");
  return json({reply:answer.slice(0,1800),model:"@cf/zai-org/glm-4.7-flash"});
 }catch(error){console.error("Workers AI assistant error",error);const fallback={en:"Sorry, the fragrance assistant is temporarily unavailable. Please try again shortly or contact our team on WhatsApp.",ur:"معذرت، خوشبو کا معاون فی الحال دستیاب نہیں۔ کچھ دیر بعد دوبارہ کوشش کریں یا واٹس ایپ پر ہماری ٹیم سے رابطہ کریں۔",ar:"عذراً، مساعد العطور غير متاح مؤقتاً. يرجى المحاولة بعد قليل أو التواصل مع فريقنا عبر واتساب."};return json({reply:fallback[language],temporary:true},200)}
}

const REVIEW_COLUMNS =
  "SELECT id,product_slug,customer_name,rating,title,body,locale,verified_purchase,created_at FROM reviews WHERE status='approved' AND ";

async function reviews(request, env) {
  if (request.method === "GET") {
    const slug = (new URL(request.url).searchParams.get("product") || "").trim();
    if (slug.length > 180) return json({ error: "Invalid product" }, 400);

    const specific = slug
      ? (await env.DB.prepare(
          REVIEW_COLUMNS +
            "is_general=0 AND product_slug=? ORDER BY created_at DESC LIMIT 100",
        ).bind(slug).all()).results
      : [];
    const rows = specific.length
      ? specific
      : (await env.DB.prepare(
          REVIEW_COLUMNS + "is_general=1 ORDER BY created_at DESC LIMIT 100",
        ).all()).results;
    const average = rows.length
      ? rows.reduce((sum, row) => sum + Number(row.rating), 0) / rows.length
      : 0;

    return json({
      reviews: rows,
      source: specific.length ? "product" : "general-fallback",
      count: rows.length,
      average: Number(average.toFixed(2)),
    });
  }

  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "JSON required" }, 415);
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "Forbidden" }, 403);
  }

  let value;
  try {
    value = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (!value || typeof value !== "object") return json({ error: "Invalid JSON" }, 400);

  const name = String(value.customer_name || "").trim();
  const body = String(value.body || "").trim();
  const slug = String(value.product_slug || "").trim();
  const rating = Number(value.rating);
  const locale = String(value.locale || "en");

  if (
    name.length < 2 ||
    name.length > 100 ||
    body.length < 12 ||
    body.length > 4000 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !["en", "ur", "ar"].includes(locale) ||
    slug.length > 180
  ) return json({ error: "Review fields are invalid" }, 400);

  const email = String(value.customer_email || "").trim().slice(0, 254) || null;
  await env.DB.prepare(
    "INSERT INTO reviews(id,product_slug,customer_name,customer_email,rating,title,body,locale,status,is_general) VALUES(?,?,?,?,?,?,?,?,'pending',?)",
  ).bind(
    crypto.randomUUID(),
    slug || null,
    name,
    email,
    rating,
    String(value.title || "").trim().slice(0, 160),
    body,
    locale,
    slug ? 0 : 1,
  ).run();

  return json({ ok: true, message: "Your review was submitted for moderation." }, 201);
}

async function adminReviews(request, env) {
  const actor = await requireAdmin(request, env);
  if (actor instanceof Response) return actor;

  if (request.method === "GET") {
    const status = new URL(request.url).searchParams.get("status") || "pending";
    if (!["pending", "approved", "rejected", "all"].includes(status)) {
      return json({ error: "Invalid status" }, 400);
    }
    const query = status === "all"
      ? env.DB.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 500")
      : env.DB.prepare(
          "SELECT * FROM reviews WHERE status=? ORDER BY created_at DESC LIMIT 500",
        ).bind(status);
    return json({ reviews: (await query.all()).results });
  }

  if (request.method !== "PATCH") return json({ error: "Method not allowed" }, 405);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "JSON required" }, 415);
  }

  let value;
  try {
    value = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const id = String(value?.id || "");
  const status = String(value?.status || "");
  if (!id || !["approved", "rejected", "pending"].includes(status)) {
    return json({ error: "Invalid review update" }, 400);
  }

  const result = await env.DB.prepare(
    "UPDATE reviews SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
  ).bind(status, id).run();
  if (!result.meta.changes) return json({ error: "Review not found" }, 404);

  await env.DB.prepare(
    "INSERT INTO admin_audit_log(id,actor,action,entity_type,entity_id) VALUES(?,?,?,?,?)",
  ).bind(crypto.randomUUID(), actor.email, "review_" + status, "review", id).run();

  return json({ ok: true });
}

async function mediaAsset(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  if (!env.MEDIA) return new Response("Media storage is not configured", { status: 503 });
  let key;
  try { key = decodeURIComponent(new URL(request.url).pathname.slice("/media/".length)); }
  catch { return new Response("Invalid media path", { status: 400 }); }
  if (!key || !(key.startsWith("produck/") || key.startsWith("strapi/")) || key.split("/").some((part) => !part || part === "." || part === "..")) return new Response("Not found", { status: 404 });
  const object = await env.MEDIA.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers({
    "content-type": object.httpMetadata?.contentType || (key.endsWith(".webp") ? "image/webp" : "application/octet-stream"),
    "cache-control": "public, max-age=86400, s-maxage=604800",
    "x-content-type-options": "nosniff",
  });
  if (object.httpEtag) headers.set("etag", object.httpEtag);
  if (object.size != null) headers.set("content-length", String(object.size));
  if (request.headers.get("if-none-match") === object.httpEtag && object.httpEtag) return new Response(null, { status: 304, headers });
  return new Response(request.method === "HEAD" ? null : object.body, { headers });
}




// --- Strapi CMS bridge: editorial APIs + product publish sync ---
const CMS_COLLECTIONS = new Set(["articles", "pages", "categories", "banners", "faqs", "site-settings"]);

async function cmsPublicApi(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const url = new URL(request.url);
  const collection = url.pathname.slice("/api/cms/".length).split("/")[0];
  if (!CMS_COLLECTIONS.has(collection)) return json({ error: "CMS collection not found" }, 404);

  const base = String(env.STRAPI_API_URL || "").replace(/\/+$/, "");
  const token = String(env.STRAPI_PUBLIC_READ_TOKEN || "");
  if (!base || !token) return json({ error: "Strapi API is not configured" }, 503);

  const singleType = collection === "site-settings";
  const apiCollection = singleType ? "site-setting" : collection;
  const upstream = new URL(base + "/api/" + apiCollection);
  if (!singleType) upstream.searchParams.set("status", "published");
  upstream.searchParams.set("populate", "*");
  if (!singleType) {
    const page = Math.max(1, Math.min(10000, Number(url.searchParams.get("page")) || 1));
    const pageSize = Math.max(1, Math.min(50, Number(url.searchParams.get("pageSize")) || 20));
    upstream.searchParams.set("pagination[page]", String(page));
    upstream.searchParams.set("pagination[pageSize]", String(pageSize));
    const slug = cleanText(url.searchParams.get("slug"), 180);
    if (slug) upstream.searchParams.set("filters[slug][$eq]", slug);
  }
  if (collection === "articles") upstream.searchParams.set("sort", "publishedAt:desc");
  if (collection === "banners") upstream.searchParams.set("sort", "sort_order:asc");

  try {
    const response = await fetch(upstream, {
      headers: { Authorization: "Bearer " + token, Accept: "application/json" },
    });
    if (!response.ok) {
      console.error("Strapi API error", response.status, collection);
      return json({ error: "CMS content is temporarily unavailable" }, 502);
    }
    const data = await response.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60, s-maxage=300",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Strapi API request failed", error);
    return json({ error: "CMS content is temporarily unavailable" }, 502);
  }
}


async function cmsCategoryWebhook(env, entry, event) {
  const documentId = cleanText(entry.documentId, 100);
  const slug = cleanText(entry.slug, 180);
  if (!documentId) return json({ error: "Strapi category documentId is required" }, 400);
  const old = await env.DB.prepare(
    "SELECT id FROM categories WHERE strapi_document_id=? OR (?<>'' AND slug=?) LIMIT 1",
  ).bind(documentId, slug, slug).first();

  if (event === "entry.unpublish" || event === "entry.delete") {
    if (!old) return json({ ok: true, ignored: true });
    const status = event === "entry.delete" ? "archived" : "draft";
    await env.DB.prepare(
      "UPDATE categories SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
    ).bind(status, old.id).run();
    await audit(env, { email: "strapi-webhook" }, "category_" + status, "category", old.id, { documentId, event });
    return json({ ok: true, status });
  }

  if (!entry.publishedAt || !slug) return json({ error: "Published category needs slug and publishedAt" }, 400);
  const categoryId = old?.id || crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO categories(id,strapi_document_id,slug,name_en,name_ur,name_ar,description_en,description_ur,description_ar,status,sort_order) " +
      "VALUES(?,?,?,?,?,?,?,?,?,'published',?) " +
      "ON CONFLICT(id) DO UPDATE SET strapi_document_id=excluded.strapi_document_id,slug=excluded.slug,name_en=excluded.name_en,name_ur=excluded.name_ur,name_ar=excluded.name_ar,description_en=excluded.description_en,description_ur=excluded.description_ur,description_ar=excluded.description_ar,status='published',sort_order=excluded.sort_order,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    ).bind(
      categoryId, documentId, slug,
      cleanText(entry.name_en,180), cleanText(entry.name_ur,180), cleanText(entry.name_ar,180),
      cleanText(entry.description_en,10000), cleanText(entry.description_ur,10000), cleanText(entry.description_ar,10000),
      Number.isInteger(Number(entry.sort_order)) ? Number(entry.sort_order) : 0,
    ),
    env.DB.prepare(
      "INSERT OR IGNORE INTO product_categories(product_id,category_id) " +
      "SELECT id,? FROM products WHERE category_slug=?",
    ).bind(categoryId, slug),
  ]);
  await audit(env, { email: "strapi-webhook" }, old ? "category_synced" : "category_created_from_cms", "category", categoryId, { documentId, slug });
  return json({ ok: true, category_id: categoryId, slug });
}

async function cmsProductWebhook(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const secret = String(env.STRAPI_WEBHOOK_SECRET || env.STORE_SYNC_WEBHOOK_SECRET || "");
  if (!secret) return json({ error: "Webhook secret is not configured" }, 503);
  const auth = String(request.headers.get("authorization") || "");
  const expected = "Bearer " + secret;
  let mismatch = auth.length ^ expected.length;
  for (let i = 0; i < Math.max(auth.length, expected.length); i++) {
    mismatch |= (auth.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  if (mismatch !== 0) return json({ error: "Unauthorized" }, 401);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "JSON required" }, 415);
  }

  let payload;
  try {
    const raw = await request.text();
    if (raw.length > 750000) return json({ error: "Webhook payload too large" }, 413);
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid webhook JSON" }, 400);
  }

  const event = String(payload?.event || request.headers.get("x-strapi-event") || "");
  if (!["entry.publish", "entry.unpublish", "entry.delete"].includes(event)) {
    return json({ ok: true, ignored: true });
  }
  const entry = payload.entry && typeof payload.entry === "object" ? payload.entry : {};
  const contentTypeUid = String(payload?.uid || payload?.model || "");
  if (contentTypeUid === "api::category.category") return cmsCategoryWebhook(env, entry, event);
  if (contentTypeUid !== "api::product.product") return json({ ok: true, ignored: true });
  const documentId = cleanText(entry.documentId, 100);
  const slug = cleanText(entry.slug, 180);
  if (!documentId) return json({ error: "Strapi documentId is required" }, 400);
  const old = await env.DB.prepare(
    "SELECT id,slug FROM products WHERE strapi_document_id=? OR (?<>'' AND slug=?) LIMIT 1",
  ).bind(documentId, slug, slug).first();

  if (event === "entry.unpublish" || event === "entry.delete") {
    if (!old) return json({ ok: true, ignored: true });
    const status = event === "entry.delete" ? "archived" : "draft";
    await env.DB.batch([
      env.DB.prepare("UPDATE products SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(status, old.id),
      env.DB.prepare("UPDATE product_variants SET is_active=0,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE product_id=?").bind(old.id),
      env.DB.prepare("UPDATE product_prices SET is_active=0,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE variant_id IN (SELECT id FROM product_variants WHERE product_id=?)").bind(old.id),
    ]);
    await audit(env, { email: "strapi-webhook" }, "product_" + status, "product", old.id, { documentId, event });
    return json({ ok: true, status });
  }

  if (!entry.publishedAt || !slug) return json({ error: "Published product needs slug and publishedAt" }, 400);
  const nameEn = cleanText(entry.name_en, 180);
  if (nameEn.length < 2) return json({ error: "Product name_en is required" }, 400);
  const variants = Array.isArray(entry.variants) ? entry.variants.slice(0, 20) : [];
  for (const variant of variants) {
    if (cleanText(variant?.label_en, 100).length < 1 ||
        !Number.isInteger(Number(variant?.stock_quantity ?? 0)) ||
        Number(variant?.stock_quantity ?? 0) < 0) {
      return json({ error: "Each size needs a label and non-negative initial stock" }, 400);
    }
  }

  const productId = old?.id || crypto.randomUUID();
  const mediaUrl = entry.primary_image?.url ? String(entry.primary_image.url) : null;
  const statements = [
    env.DB.prepare(
      "INSERT INTO products(id,strapi_document_id,category_slug,slug,name_en,name_ur,name_ar,status) VALUES(?,?,?,?,?,?,?, 'published') " +
      "ON CONFLICT(id) DO UPDATE SET strapi_document_id=excluded.strapi_document_id,category_slug=excluded.category_slug,slug=excluded.slug,name_en=excluded.name_en,name_ur=excluded.name_ur,name_ar=excluded.name_ar,status='published',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    ).bind(productId, documentId, cleanText(entry.category_slug,180), slug, nameEn, cleanText(entry.name_ur,180), cleanText(entry.name_ar,180)),
    env.DB.prepare(
      "INSERT INTO product_details(product_id,description_en,description_ur,description_ar,primary_image_key) VALUES(?,?,?,?,?) " +
      "ON CONFLICT(product_id) DO UPDATE SET description_en=excluded.description_en,description_ur=excluded.description_ur,description_ar=excluded.description_ar,primary_image_key=excluded.primary_image_key,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    ).bind(productId, cleanText(entry.description_en,30000), cleanText(entry.description_ur,30000), cleanText(entry.description_ar,30000), mediaUrl),
    env.DB.prepare("UPDATE product_variants SET is_active=0 WHERE product_id=?").bind(productId),
    env.DB.prepare("UPDATE product_prices SET is_active=0 WHERE variant_id IN (SELECT id FROM product_variants WHERE product_id=?)").bind(productId),
    env.DB.prepare("DELETE FROM product_categories WHERE product_id=?").bind(productId),
    env.DB.prepare(
      "INSERT OR IGNORE INTO product_categories(product_id,category_id) SELECT ?,id FROM categories WHERE slug=? AND status='published'",
    ).bind(productId, cleanText(entry.category_slug,180)),
  ];

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    const variantId = "strapi-" + documentId + "-" + String(v.id ?? i);
    const sku = cleanText(v.sku, 100) || null;
    if (sku) {
      const collision = await env.DB.prepare(
        "SELECT id FROM product_variants WHERE sku=? AND product_id<>? LIMIT 1",
      ).bind(sku, productId).first();
      if (collision) return json({ error: "SKU already belongs to another product" }, 409);
    }
    const initialStock = Number(v.stock_quantity ?? 0);
    const existingVariant = await env.DB.prepare("SELECT stock_quantity FROM product_variants WHERE id=?").bind(variantId).first();
    const stock = existingVariant ? Number(existingVariant.stock_quantity) : initialStock;
    const size = v.size_value === "" || v.size_value == null ? null : Number(v.size_value);
    if (size !== null && !Number.isFinite(size)) return json({ error: "Invalid size value" }, 400);
    statements.push(env.DB.prepare(
      "INSERT INTO product_variants(id,product_id,sku,label_en,label_ur,label_ar,size_value,size_unit,stock_quantity,is_active) " +
      "VALUES(?,?,?,?,?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET sku=excluded.sku,label_en=excluded.label_en,label_ur=excluded.label_ur,label_ar=excluded.label_ar,size_value=excluded.size_value,size_unit=excluded.size_unit,stock_quantity=excluded.stock_quantity,is_active=1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    ).bind(variantId, productId, sku, cleanText(v.label_en,100), cleanText(v.label_ur,100), cleanText(v.label_ar,100), size, cleanText(v.size_unit,20), stock));

    for (const currency of allowedCurrencies) {
      const field = "price_" + currency.toLowerCase();
      const price = amountMinor(v[field]);
      if (price === null) continue;
      const compare = amountMinor(v["compare_at_" + currency.toLowerCase()]);
      statements.push(env.DB.prepare(
        "INSERT INTO product_prices(variant_id,currency,price_minor,compare_at_minor,is_active) VALUES(?,?,?,?,1) " +
        "ON CONFLICT(variant_id,currency) DO UPDATE SET price_minor=excluded.price_minor,compare_at_minor=excluded.compare_at_minor,is_active=1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      ).bind(variantId, currency, price, compare));
    }
  }

  await env.DB.batch(statements);
  await audit(env, { email: "strapi-webhook" }, old ? "product_synced" : "product_created_from_cms", "product", productId, { documentId, slug, variantCount: variants.length });
  return json({ ok: true, product_id: productId, slug, variants: variants.length });
}


const allowedCurrencies = ["PKR", "SAR", "AED"];
const orderStatuses = ["new", "confirmed", "processing", "dispatched", "completed", "cancelled", "returned"];
const paymentStatuses = ["pending", "submitted", "under_review", "approved", "rejected", "refunded"];
const paymentMethods = ["bank_transfer", "jazzcash", "easypaisa"];
const managementEmails = [
  "info.acchisehat@gmail.com",
  "alkhairstore1185@gmail.com",
  "usk20784@gmail.com",
];

function cleanText(value, max = 5000) {
  return String(value ?? "").trim().slice(0, max);
}
function slugify(value) {
  return cleanText(value, 180).toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180);
}
function amountMinor(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100000000) return null;
  return Math.round(n * 100);
}
async function readJson(request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return { error: json({ error: "JSON required" }, 415) };
  }
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { error: json({ error: "Invalid JSON body" }, 400) };
    }
    return { value };
  } catch {
    return { error: json({ error: "Invalid JSON body" }, 400) };
  }
}
async function audit(env, actor, action, entityType, entityId, details = null) {
  await env.DB.prepare(
    "INSERT INTO admin_audit_log(id,actor,action,entity_type,entity_id,details_json) VALUES(?,?,?,?,?,?)",
  ).bind(
    crypto.randomUUID(), actor.email, action, entityType, entityId || null,
    details ? JSON.stringify(details).slice(0, 4000) : null,
  ).run();
}
function isSuperAdmin(actor) {
  return actor.role === "super_admin";
}

async function publicCatalog(request, env) {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const params = new URL(request.url).searchParams;
  const currency = String(params.get("currency") || "PKR").toUpperCase();
  const locale = ["en", "ur", "ar"].includes(params.get("locale")) ? params.get("locale") : "en";
  if (!allowedCurrencies.includes(currency)) return json({ error: "Unsupported currency" }, 400);

  const rows = (await env.DB.prepare(
    "SELECT p.id AS product_id,p.slug,p.name_en,p.name_ur,p.name_ar,p.status," +
    "COALESCE((SELECT c.slug FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=p.id AND c.status='published' ORDER BY c.sort_order,c.slug LIMIT 1),'uncategorized') AS category_slug," +
    "COALESCE((SELECT c.name_en FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=p.id AND c.status='published' ORDER BY c.sort_order,c.slug LIMIT 1),'Fragrance') AS category_name_en," +
    "COALESCE((SELECT c.name_ur FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=p.id AND c.status='published' ORDER BY c.sort_order,c.slug LIMIT 1),'') AS category_name_ur," +
    "COALESCE((SELECT c.name_ar FROM product_categories pc JOIN categories c ON c.id=pc.category_id WHERE pc.product_id=p.id AND c.status='published' ORDER BY c.sort_order,c.slug LIMIT 1),'') AS category_name_ar," +
    "pd.description_en,pd.description_ur,pd.description_ar,pd.primary_image_key," +
    "v.id AS variant_id,v.sku,v.label_en,v.label_ur,v.label_ar,v.size_value,v.size_unit,v.stock_quantity," +
    "pr.price_minor,pr.compare_at_minor " +
    "FROM products p JOIN product_variants v ON v.product_id=p.id " +
    "JOIN product_prices pr ON pr.variant_id=v.id AND pr.currency=? AND pr.is_active=1 " +
    "LEFT JOIN product_details pd ON pd.product_id=p.id " +
    "WHERE p.status='published' AND v.is_active=1 ORDER BY p.name_en,v.label_en",
  ).bind(currency).all()).results;

  const products = new Map();
  for (const row of rows) {
    if (!products.has(row.product_id)) {
      products.set(row.product_id, {
        id: row.product_id,
        slug: row.slug,
        name: row["name_" + locale] || row.name_en,
        category: row.category_slug,
        categoryLabel: row["category_name_" + locale] || row.category_name_en,
        description: row["description_" + locale] || row.description_en || "",
        image: row.primary_image_key ? (/^https?:\/\//i.test(row.primary_image_key) ? row.primary_image_key : "/media/" + row.primary_image_key) : null,
        variants: [],
      });
    }
    products.get(row.product_id).variants.push({
      id: row.variant_id,
      sku: row.sku,
      label: row["label_" + locale] || row.label_en,
      size: row.size_value == null ? null : String(row.size_value) + " " + (row.size_unit || ""),
      stock: row.stock_quantity,
      currency,
      priceMinor: row.price_minor,
      compareAtMinor: row.compare_at_minor,
      available: Number(row.stock_quantity) > 0,
    });
  }
  return json({ currency, locale, products: Array.from(products.values()) });
}

async function createOrder(request, env) {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const parsed = await readJson(request);
  if (parsed.error) return parsed.error;
  const value = parsed.value;
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Forbidden" }, 403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "Forbidden" }, 403);

  const currency = cleanText(value.currency, 3).toUpperCase();
  const paymentMethod = cleanText(value.payment_method, 30);
  const customer = {
    name: cleanText(value.customer_name, 100),
    email: cleanText(value.customer_email, 254).toLowerCase() || null,
    phone: cleanText(value.customer_phone, 40),
    country: cleanText(value.country, 80),
    city: cleanText(value.city, 100),
    address: cleanText(value.shipping_address, 500),
    note: cleanText(value.customer_note, 1000),
  };
  const idempotencyKey = cleanText(
    request.headers.get("idempotency-key") || value.idempotency_key, 120,
  );

  if (!allowedCurrencies.includes(currency)) return json({ error: "Choose PKR, SAR or AED" }, 400);
  if (!paymentMethods.includes(paymentMethod)) return json({ error: "Choose JazzCash, Easypaisa or bank transfer" }, 400);
  if (customer.name.length < 2 || customer.phone.length < 7 ||
      customer.country.length < 2 || customer.city.length < 2 || customer.address.length < 6) {
    return json({ error: "Name, phone, country, city and full address are required" }, 400);
  }
  if (!idempotencyKey || idempotencyKey.length < 16) {
    return json({ error: "Checkout needs a valid request key. Please refresh the cart and try again." }, 400);
  }
  if (!Array.isArray(value.items) || value.items.length < 1 || value.items.length > 30) {
    return json({ error: "Cart must contain 1–30 items" }, 400);
  }

  const quantities = new Map();
  for (const item of value.items) {
    const variantId = cleanText(item?.variant_id, 80);
    const quantity = Number(item?.quantity);
    if (!variantId || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return json({ error: "Each cart item needs a valid size and quantity from 1 to 20" }, 400);
    }
    quantities.set(variantId, (quantities.get(variantId) || 0) + quantity);
  }
  for (const quantity of quantities.values()) {
    if (quantity > 20) return json({ error: "Maximum total quantity per size is 20" }, 400);
  }

  const previous = await env.DB.prepare(
    "SELECT id,order_number,currency,total_minor,order_status,payment_status FROM orders WHERE idempotency_key=? LIMIT 1",
  ).bind(idempotencyKey).first();
  if (previous) {
    return json({
      ok: true, duplicate: true, order_number: previous.order_number,
      currency: previous.currency, total_minor: previous.total_minor,
      order_status: previous.order_status, payment_status: previous.payment_status,
    }, 200);
  }

  const ids = Array.from(quantities.keys());
  const placeholders = ids.map(() => "?").join(",");
  const rows = (await env.DB.prepare(
    "SELECT v.id AS variant_id,v.product_id,v.sku,v.label_en,v.stock_quantity," +
    "p.name_en,p.status,pr.price_minor " +
    "FROM product_variants v JOIN products p ON p.id=v.product_id " +
    "JOIN product_prices pr ON pr.variant_id=v.id AND pr.currency=? AND pr.is_active=1 " +
    "WHERE v.id IN (" + placeholders + ") AND v.is_active=1",
  ).bind(currency, ...ids).all()).results;

  if (rows.length !== ids.length) {
    return json({ error: "One or more selected sizes are not available in this currency" }, 409);
  }
  const byId = new Map(rows.map(row => [row.variant_id, row]));
  let subtotal = 0;
  const items = [];
  for (const [variantId, quantity] of quantities.entries()) {
    const row = byId.get(variantId);
    if (!row || row.status !== "published") return json({ error: "A selected product is no longer available" }, 409);
    if (Number(row.stock_quantity) < quantity) return json({ error: "Not enough stock for " + row.name_en + " — " + row.label_en }, 409);
    const unit = Number(row.price_minor);
    if (!Number.isInteger(unit) || unit <= 0) return json({ error: "A selected size does not have a valid price" }, 409);
    const line = unit * quantity;
    if (!Number.isSafeInteger(line) || !Number.isSafeInteger(subtotal + line)) return json({ error: "Order amount is too large" }, 400);
    subtotal += line;
    items.push({
      id: crypto.randomUUID(), variant_id: variantId, product_id: row.product_id,
      name: row.name_en, label: row.label_en, sku: row.sku,
      unit_price_minor: unit, quantity, line_total_minor: line,
    });
  }

  const customerId = crypto.randomUUID();
  const orderId = crypto.randomUUID();
  const orderNumber = "AK-" + new Date().toISOString().slice(2,10).replace(/-/g,"") + "-" +
    crypto.randomUUID().replace(/-/g,"").slice(0,6).toUpperCase();
  const statements = [
    env.DB.prepare(
      "INSERT INTO customers(id,full_name,email,phone,country,city,address) VALUES(?,?,?,?,?,?,?)",
    ).bind(customerId, customer.name, customer.email, customer.phone, customer.country, customer.city, customer.address),
    env.DB.prepare(
      "INSERT INTO orders(id,order_number,idempotency_key,customer_id,customer_name,customer_email,customer_phone,country,city,shipping_address,currency,subtotal_minor,shipping_minor,discount_minor,total_minor,payment_method,payment_status,order_status,customer_note,internal_note) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,0,0,?,?, 'pending','new',?,?)",
    ).bind(
      orderId, orderNumber, idempotencyKey, customerId, customer.name, customer.email, customer.phone,
      customer.country, customer.city, customer.address, currency, subtotal, subtotal,
      paymentMethod, customer.note,
      "Shipping cost is not included. Management must confirm shipping charges and delivery availability before payment/dispatch.",
    ),
    env.DB.prepare(
      "INSERT INTO order_events(id,order_id,actor_email,event_type,new_value,note) VALUES(?,?,?,?,?,?)",
    ).bind(crypto.randomUUID(), orderId, "storefront", "order_created", "new", "Customer submitted checkout"),
  ];
  for (const item of items) {
    statements.push(env.DB.prepare(
      "INSERT INTO order_items(id,order_id,product_id,variant_id,product_name_snapshot,variant_label_snapshot,sku_snapshot,unit_price_minor,quantity,line_total_minor) VALUES(?,?,?,?,?,?,?,?,?,?)",
    ).bind(
      item.id, orderId, item.product_id, item.variant_id, item.name, item.label, item.sku,
      item.unit_price_minor, item.quantity, item.line_total_minor,
    ));
  }

  const outbox = managementEmails.map(email => ({
    id: crypto.randomUUID(), recipient: email, template: "order_management",
  }));
  if (customer.email) outbox.push({
    id: crypto.randomUUID(), recipient: customer.email, template: "order_customer_confirmation",
  });
  for (const message of outbox) {
    statements.push(env.DB.prepare(
      "INSERT INTO email_delivery_log(id,order_id,recipient,template_key,delivery_status) VALUES(?,?,?,?, 'queued')",
    ).bind(message.id, orderId, message.recipient, message.template));
  }

  try {
    await env.DB.batch(statements);
  } catch (error) {
    const message = String(error?.message || error);
    if (message.includes("INSUFFICIENT_STOCK")) {
      return json({ error: "The stock changed while checkout was processing. Please refresh your cart." }, 409);
    }
    if (message.toLowerCase().includes("unique")) {
      const duplicate = await env.DB.prepare(
        "SELECT order_number,currency,total_minor,order_status,payment_status FROM orders WHERE idempotency_key=? LIMIT 1",
      ).bind(idempotencyKey).first();
      if (duplicate) return json({ ok: true, duplicate: true, ...duplicate }, 200);
    }
    console.error("Checkout failed", error);
    return json({ error: "Order could not be saved. Please retry or contact the store." }, 500);
  }

  const itemLines = items.map(item =>
    item.name + " / " + item.label + " × " + item.quantity + " = " +
    (item.line_total_minor / 100).toFixed(2) + " " + currency
  );
  const amount = (subtotal / 100).toFixed(2) + " " + currency;
  const whatsappText = [
    "Alkhair Store order request",
    "Order: " + orderNumber,
    "Customer: " + customer.name,
    "Phone: " + customer.phone,
    "Address: " + customer.city + ", " + customer.country + ", " + customer.address,
    "Items: " + itemLines.join(" | "),
    "Items total: " + amount,
    "Shipping: to be confirmed by store team",
    "Payment method: " + paymentMethod,
  ].join("\n");
  const whatsappShareUrl = "https://wa.me/?text=" + encodeURIComponent(whatsappText);

  let emailStatus = "queued";
  if (env.EMAIL && env.ORDER_EMAIL_FROM) {
    let sentCount = 0;
    for (const message of outbox) {
      try {
        const emailResult = await env.EMAIL.send({
          to: message.recipient,
          from: env.ORDER_EMAIL_FROM,
          subject: message.template === "order_management"
            ? "New Alkhair Store order " + orderNumber
            : "We received your Alkhair Store order " + orderNumber,
          text: [
            "Order " + orderNumber,
            "Customer: " + customer.name,
            "Phone: " + customer.phone,
            "Items: " + itemLines.join("; "),
            "Items total: " + amount,
            "Shipping: to be confirmed by store team",
            "Payment: " + paymentMethod + " (pending)",
          ].join("\n"),
        });
        await env.DB.prepare(
          "UPDATE email_delivery_log SET delivery_status='sent',provider_message_id=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
        ).bind(emailResult?.messageId || null, message.id).run();
        sentCount++;
      } catch (error) {
        await env.DB.prepare(
          "UPDATE email_delivery_log SET delivery_status='failed',error_summary=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
        ).bind(cleanText(error?.message || error, 500), message.id).run();
        console.error("Order email failed", message.recipient, error);
      }
    }
    emailStatus = sentCount === outbox.length ? "sent" : sentCount ? "partial" : "failed";
  }

  return json({
    ok: true,
    order_number: orderNumber,
    currency,
    total_minor: subtotal,
    payment_method: paymentMethod,
    payment_status: "pending",
    order_status: "new",
    shipping_status: "to_be_confirmed",
    email_status: emailStatus,
    whatsapp_share_url: whatsappShareUrl,
  }, 201);
}

async function adminApi(request, env) {
  const actor = await requireAdmin(request, env);
  if (actor instanceof Response) return actor;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method;
  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "Forbidden" }, 403);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return json({ error: "Forbidden" }, 403);

  if (path === "/api/admin/me" && method === "GET") {
    return json({ email: actor.email, role: actor.role });
  }
  if (path === "/api/admin/dashboard" && method === "GET") {
    const counts = await env.DB.prepare(
      "SELECT " +
      "(SELECT COUNT(*) FROM products WHERE status='published') AS published_products," +
      "(SELECT COUNT(*) FROM products WHERE status='draft') AS draft_products," +
      "(SELECT COUNT(*) FROM orders WHERE order_status='new') AS new_orders," +
      "(SELECT COUNT(*) FROM orders WHERE order_status IN ('processing','confirmed')) AS active_orders," +
      "(SELECT COUNT(*) FROM reviews WHERE status='pending') AS pending_reviews," +
      "(SELECT COUNT(*) FROM content_entries WHERE status='draft') AS draft_content," +
      "(SELECT COUNT(*) FROM email_delivery_log WHERE delivery_status IN ('queued','failed')) AS email_queue",
    ).first();
    return json({ counts, role: actor.role });
  }

  if (path === "/api/admin/products" && method === "GET") {
    const products = (await env.DB.prepare(
      "SELECT p.*,pd.description_en,pd.description_ur,pd.description_ar,pd.primary_image_key " +
      "FROM products p LEFT JOIN product_details pd ON pd.product_id=p.id ORDER BY p.updated_at DESC LIMIT 500",
    ).all()).results;
    const variants = (await env.DB.prepare(
      "SELECT v.*,pr.currency,pr.price_minor,pr.compare_at_minor FROM product_variants v " +
      "LEFT JOIN product_prices pr ON pr.variant_id=v.id WHERE v.product_id IN (SELECT id FROM products) ORDER BY v.created_at",
    ).all()).results;
    return json({ products, variants });
  }

  if (path.startsWith("/api/admin/products/") && method === "GET") {
    const id = decodeURIComponent(path.slice("/api/admin/products/".length));
    const product = await env.DB.prepare(
      "SELECT p.*,pd.* FROM products p LEFT JOIN product_details pd ON pd.product_id=p.id WHERE p.id=?",
    ).bind(id).first();
    if (!product) return json({ error: "Product not found" }, 404);
    const variants = (await env.DB.prepare(
      "SELECT v.*,pr.currency,pr.price_minor,pr.compare_at_minor FROM product_variants v " +
      "LEFT JOIN product_prices pr ON pr.variant_id=v.id WHERE v.product_id=? ORDER BY v.created_at",
    ).bind(id).all()).results;
    return json({ product, variants });
  }

  if (path === "/api/admin/products" && method === "POST" ||
      path.startsWith("/api/admin/products/") && method === "PATCH") {
    const parsed = await readJson(request);
    if (parsed.error) return parsed.error;
    const value = parsed.value;
    const editingId = method === "PATCH" ? decodeURIComponent(path.slice("/api/admin/products/".length)) : null;
    const old = editingId ? await env.DB.prepare("SELECT * FROM products WHERE id=?").bind(editingId).first() : null;
    if (editingId && !old) return json({ error: "Product not found" }, 404);

    const nameEn = cleanText(value.name_en ?? old?.name_en, 180);
    const slug = slugify(value.slug ?? old?.slug ?? nameEn);
    const status = ["draft", "published", "archived"].includes(value.status) ? value.status : (old?.status || "draft");
    if (nameEn.length < 2 || !slug) return json({ error: "English product name and URL slug are required" }, 400);
    const productId = editingId || crypto.randomUUID();
    const description = {
      en: cleanText(value.description_en ?? "", 6000),
      ur: cleanText(value.description_ur ?? "", 6000),
      ar: cleanText(value.description_ar ?? "", 6000),
    };
    const detailOld = editingId ? await env.DB.prepare("SELECT * FROM product_details WHERE product_id=?").bind(productId).first() : null;
    const primaryImageKey = cleanText(value.primary_image_key ?? detailOld?.primary_image_key ?? "", 500) || null;
    const statements = [
      env.DB.prepare(
        "INSERT INTO products(id,slug,name_en,name_ur,name_ar,status) VALUES(?,?,?,?,?,?) " +
        "ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,name_en=excluded.name_en,name_ur=excluded.name_ur,name_ar=excluded.name_ar,status=excluded.status,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      ).bind(productId, slug, nameEn, cleanText(value.name_ur ?? old?.name_ur, 180), cleanText(value.name_ar ?? old?.name_ar, 180), status),
      env.DB.prepare(
        "INSERT INTO product_details(product_id,description_en,description_ur,description_ar,primary_image_key) VALUES(?,?,?,?,?) " +
        "ON CONFLICT(product_id) DO UPDATE SET description_en=excluded.description_en,description_ur=excluded.description_ur,description_ar=excluded.description_ar,primary_image_key=excluded.primary_image_key,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      ).bind(
        productId,
        value.description_en === undefined ? (detailOld?.description_en || "") : description.en,
        value.description_ur === undefined ? (detailOld?.description_ur || "") : description.ur,
        value.description_ar === undefined ? (detailOld?.description_ar || "") : description.ar,
        primaryImageKey,
      ),
    ];

    const categoryId = Object.prototype.hasOwnProperty.call(value, "category_id") ? cleanText(value.category_id, 100) : null;
    if (categoryId) {
      statements.push(env.DB.prepare("DELETE FROM product_categories WHERE product_id=?").bind(productId));
      statements.push(env.DB.prepare("INSERT INTO product_categories(product_id,category_id) VALUES(?,?)").bind(productId, categoryId));
    }
    const variant = value.variant && typeof value.variant === "object" ? value.variant : null;
    if (variant) {
      const variantId = cleanText(variant.id, 100) || crypto.randomUUID();
      const labelEn = cleanText(variant.label_en || variant.size_label || "", 100);
      const stock = Number(variant.stock_quantity);
      if (!labelEn || !Number.isInteger(stock) || stock < 0 || stock > 10000000) {
        return json({ error: "A size label and valid stock quantity are required" }, 400);
      }
      const sku = cleanText(variant.sku, 100) || null;
      statements.push(env.DB.prepare(
        "INSERT INTO product_variants(id,product_id,sku,label_en,label_ur,label_ar,size_value,size_unit,stock_quantity,is_active) " +
        "VALUES(?,?,?,?,?,?,?,?,?,1) ON CONFLICT(id) DO UPDATE SET sku=excluded.sku,label_en=excluded.label_en,label_ur=excluded.label_ur,label_ar=excluded.label_ar,size_value=excluded.size_value,size_unit=excluded.size_unit,stock_quantity=excluded.stock_quantity,is_active=1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
      ).bind(
        variantId, productId, sku, labelEn,
        cleanText(variant.label_ur,100), cleanText(variant.label_ar,100),
        variant.size_value === "" || variant.size_value == null ? null : Number(variant.size_value),
        cleanText(variant.size_unit,20), stock,
      ));
      for (const currency of allowedCurrencies) {
        if (variant.prices?.[currency] === undefined || variant.prices?.[currency] === "") continue;
        const price = amountMinor(variant.prices[currency]);
        if (price === null) return json({ error: "Invalid " + currency + " price" }, 400);
        const compare = amountMinor(variant.compare_at_prices?.[currency]);
        statements.push(env.DB.prepare(
          "INSERT INTO product_prices(variant_id,currency,price_minor,compare_at_minor,is_active) VALUES(?,?,?,?,1) " +
          "ON CONFLICT(variant_id,currency) DO UPDATE SET price_minor=excluded.price_minor,compare_at_minor=excluded.compare_at_minor,is_active=1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
        ).bind(variantId, currency, price, compare));
      }
    }
    await env.DB.batch(statements);
    await audit(env, actor, editingId ? "product_updated" : "product_created", "product", productId, { slug, status });
    return json({ ok: true, id: productId, slug }, editingId ? 200 : 201);
  }

  if (path.startsWith("/api/admin/products/") && method === "DELETE") {
    const id = decodeURIComponent(path.slice("/api/admin/products/".length));
    const result = await env.DB.prepare(
      "UPDATE products SET status='archived',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
    ).bind(id).run();
    if (!result.meta.changes) return json({ error: "Product not found" }, 404);
    await audit(env, actor, "product_archived", "product", id);
    return json({ ok: true });
  }

  if (path === "/api/admin/categories" && method === "GET") {
    return json({ categories: (await env.DB.prepare("SELECT * FROM categories ORDER BY sort_order,name_en").all()).results });
  }
  if (path === "/api/admin/categories" && method === "POST") {
    const parsed = await readJson(request); if (parsed.error) return parsed.error;
    const v = parsed.value;
    const name = cleanText(v.name_en, 120), slug = slugify(v.slug || name);
    if (name.length < 2 || !slug) return json({ error: "Category name is required" }, 400);
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO categories(id,slug,name_en,name_ur,name_ar,description_en,description_ur,description_ar,sort_order) VALUES(?,?,?,?,?,?,?,?,?)",
    ).bind(id, slug, name, cleanText(v.name_ur,120), cleanText(v.name_ar,120), cleanText(v.description_en,1200), cleanText(v.description_ur,1200), cleanText(v.description_ar,1200), Number(v.sort_order)||0).run();
    await audit(env, actor, "category_created", "category", id);
    return json({ ok: true, id }, 201);
  }
  if (path.startsWith("/api/admin/categories/") && method === "PATCH") {
    const parsed = await readJson(request); if (parsed.error) return parsed.error;
    const v = parsed.value, id = decodeURIComponent(path.slice("/api/admin/categories/".length));
    const result = await env.DB.prepare(
      "UPDATE categories SET name_en=COALESCE(?,name_en),name_ur=COALESCE(?,name_ur),name_ar=COALESCE(?,name_ar),description_en=COALESCE(?,description_en),description_ur=COALESCE(?,description_ur),description_ar=COALESCE(?,description_ar),status=COALESCE(?,status),updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
    ).bind(
      v.name_en === undefined ? null : cleanText(v.name_en,120),
      v.name_ur === undefined ? null : cleanText(v.name_ur,120),
      v.name_ar === undefined ? null : cleanText(v.name_ar,120),
      v.description_en === undefined ? null : cleanText(v.description_en,1200),
      v.description_ur === undefined ? null : cleanText(v.description_ur,1200),
      v.description_ar === undefined ? null : cleanText(v.description_ar,1200),
      ["draft","published","archived"].includes(v.status) ? v.status : null, id,
    ).run();
    if (!result.meta.changes) return json({ error: "Category not found" }, 404);
    await audit(env, actor, "category_updated", "category", id);
    return json({ ok: true });
  }
  if (path.startsWith("/api/admin/categories/") && method === "DELETE") {
    const id = decodeURIComponent(path.slice("/api/admin/categories/".length));
    const result = await env.DB.prepare("UPDATE categories SET status='archived',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(id).run();
    if (!result.meta.changes) return json({ error: "Category not found" }, 404);
    await audit(env, actor, "category_archived", "category", id);
    return json({ ok: true });
  }

  if (path === "/api/admin/customers" && method === "GET") {
    const customers = (await env.DB.prepare(
      "SELECT c.*, (SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id) AS order_count " +
      "FROM customers c ORDER BY c.created_at DESC LIMIT 500",
    ).all()).results;
    return json({ customers });
  }

  if (path === "/api/admin/orders" && method === "GET") {
    const status = cleanText(url.searchParams.get("status"), 20);
    const query = status && orderStatuses.includes(status)
      ? env.DB.prepare("SELECT * FROM orders WHERE order_status=? ORDER BY created_at DESC LIMIT 300").bind(status)
      : env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 300");
    const orders = (await query.all()).results;
    for (const order of orders) {
      order.items = (await env.DB.prepare(
        "SELECT product_name_snapshot,variant_label_snapshot,sku_snapshot,unit_price_minor,quantity,line_total_minor FROM order_items WHERE order_id=?",
      ).bind(order.id).all()).results;
    }
    return json({ orders });
  }
  if (path.startsWith("/api/admin/orders/") && method === "PATCH") {
    const id = decodeURIComponent(path.slice("/api/admin/orders/".length));
    const parsed = await readJson(request); if (parsed.error) return parsed.error;
    const value = parsed.value;
    const old = await env.DB.prepare("SELECT * FROM orders WHERE id=?").bind(id).first();
    if (!old) return json({ error: "Order not found" }, 404);
    const status = value.order_status === undefined ? old.order_status : cleanText(value.order_status,30);
    const payment = value.payment_status === undefined ? old.payment_status : cleanText(value.payment_status,30);
    if (!orderStatuses.includes(status) || !paymentStatuses.includes(payment)) return json({ error: "Invalid order or payment status" }, 400);
    if (["cancelled","returned"].includes(old.order_status) && status !== old.order_status) {
      return json({ error: "A cancelled or returned order cannot be reopened. Create a new order instead." }, 409);
    }
    const note = value.internal_note === undefined ? old.internal_note : cleanText(value.internal_note,2000);
    await env.DB.prepare(
      "UPDATE orders SET order_status=?,payment_status=?,internal_note=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
    ).bind(status,payment,note,id).run();
    await env.DB.prepare(
      "INSERT INTO order_events(id,order_id,actor_email,event_type,old_value,new_value,note) VALUES(?,?,?,?,?,?,?)",
    ).bind(crypto.randomUUID(),id,actor.email,"order_updated",old.order_status+" / "+old.payment_status,status+" / "+payment,note).run();
    await audit(env, actor, "order_updated", "order", id, { order_status: status, payment_status: payment });
    return json({ ok: true });
  }

  if (path === "/api/admin/content" && method === "GET") {
    const type = cleanText(url.searchParams.get("type"),20);
    const query = ["page","blog","announcement","faq"].includes(type)
      ? env.DB.prepare("SELECT * FROM content_entries WHERE content_type=? ORDER BY updated_at DESC LIMIT 500").bind(type)
      : env.DB.prepare("SELECT * FROM content_entries ORDER BY updated_at DESC LIMIT 500");
    return json({ content: (await query.all()).results });
  }
  if (path === "/api/admin/content" && method === "POST" ||
      path.startsWith("/api/admin/content/") && method === "PATCH") {
    const parsed = await readJson(request); if (parsed.error) return parsed.error;
    const v = parsed.value;
    const id = method === "PATCH" ? decodeURIComponent(path.slice("/api/admin/content/".length)) : crypto.randomUUID();
    const old = method === "PATCH" ? await env.DB.prepare("SELECT * FROM content_entries WHERE id=?").bind(id).first() : null;
    if (method === "PATCH" && !old) return json({ error: "Content not found" }, 404);
    const type = ["page","blog","announcement","faq"].includes(v.content_type) ? v.content_type : (old?.content_type || "page");
    const title = cleanText(v.title_en ?? old?.title_en ?? "",200);
    const slug = slugify(v.slug ?? old?.slug ?? title);
    if (!slug || title.length < 2) return json({ error: "English title and URL slug are required" }, 400);
    const status = ["draft","published","archived"].includes(v.status) ? v.status : (old?.status || "draft");
    const values = {
      title_en: title, title_ur: cleanText(v.title_ur ?? old?.title_ur ?? "",200),
      title_ar: cleanText(v.title_ar ?? old?.title_ar ?? "",200),
      excerpt_en: cleanText(v.excerpt_en ?? old?.excerpt_en ?? "",1000),
      excerpt_ur: cleanText(v.excerpt_ur ?? old?.excerpt_ur ?? "",1000),
      excerpt_ar: cleanText(v.excerpt_ar ?? old?.excerpt_ar ?? "",1000),
      body_en: cleanText(v.body_en ?? old?.body_en ?? "",30000),
      body_ur: cleanText(v.body_ur ?? old?.body_ur ?? "",30000),
      body_ar: cleanText(v.body_ar ?? old?.body_ar ?? "",30000),
    };
    const image = cleanText(v.featured_image_key ?? old?.featured_image_key ?? "",500) || null;
    await env.DB.prepare(
      "INSERT INTO content_entries(id,content_type,slug,title_en,title_ur,title_ar,excerpt_en,excerpt_ur,excerpt_ar,body_en,body_ur,body_ar,status,featured_image_key,author_email,published_at) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CASE WHEN ?='published' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE NULL END) " +
      "ON CONFLICT(id) DO UPDATE SET content_type=excluded.content_type,slug=excluded.slug,title_en=excluded.title_en,title_ur=excluded.title_ur,title_ar=excluded.title_ar,excerpt_en=excluded.excerpt_en,excerpt_ur=excluded.excerpt_ur,excerpt_ar=excluded.excerpt_ar,body_en=excluded.body_en,body_ur=excluded.body_ur,body_ar=excluded.body_ar,status=excluded.status,featured_image_key=excluded.featured_image_key,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
    ).bind(id,type,slug,values.title_en,values.title_ur,values.title_ar,values.excerpt_en,values.excerpt_ur,values.excerpt_ar,values.body_en,values.body_ur,values.body_ar,status,image,actor.email,status).run();
    await audit(env, actor, method === "PATCH" ? "content_updated" : "content_created", "content", id, { content_type: type, status });
    return json({ ok: true, id, slug }, method === "PATCH" ? 200 : 201);
  }
  if (path.startsWith("/api/admin/content/") && method === "DELETE") {
    const id = decodeURIComponent(path.slice("/api/admin/content/".length));
    const result = await env.DB.prepare("UPDATE content_entries SET status='archived',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(id).run();
    if (!result.meta.changes) return json({ error: "Content not found" }, 404);
    await audit(env, actor, "content_archived", "content", id);
    return json({ ok: true });
  }

  if (path === "/api/admin/reviews" || path.startsWith("/api/admin/reviews/")) {
    return adminReviews(request, env);
  }
  if (path === "/api/admin/users" && method === "GET") {
    if (!isSuperAdmin(actor)) return json({ error: "Super Admin permission required" }, 403);
    return json({ users: (await env.DB.prepare("SELECT id,email,role,status,display_name FROM admin_users ORDER BY email").all()).results });
  }
  if (path.startsWith("/api/admin/users/") && method === "PATCH") {
    if (!isSuperAdmin(actor)) return json({ error: "Super Admin permission required" }, 403);
    const id = decodeURIComponent(path.slice("/api/admin/users/".length));
    const parsed = await readJson(request); if (parsed.error) return parsed.error;
    const v = parsed.value;
    const old = await env.DB.prepare("SELECT * FROM admin_users WHERE id=?").bind(id).first();
    if (!old) return json({ error: "Admin not found" }, 404);
    if (old.email.toLowerCase() === actor.email.toLowerCase()) return json({ error: "For security, manage your own Super Admin access from Cloudflare account recovery rather than this screen." }, 400);
    const role = ["super_admin","admin_manager"].includes(v.role) ? v.role : old.role;
    const status = ["active","disabled"].includes(v.status) ? v.status : old.status;
    if (old.role === "super_admin" && (role !== "super_admin" || status !== "active")) {
      const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_users WHERE role='super_admin' AND status='active'").first();
      if (Number(count.n) <= 1) return json({ error: "At least one active Super Admin must remain" }, 409);
    }
    await env.DB.prepare("UPDATE admin_users SET role=?,status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(role,status,id).run();
    await audit(env, actor, "admin_user_updated", "admin_user", id, { role,status });
    return json({ ok: true });
  }
  if (path === "/api/admin/email-queue" && method === "GET") {
    return json({ deliveries: (await env.DB.prepare("SELECT * FROM email_delivery_log ORDER BY created_at DESC LIMIT 300").all()).results });
  }
  if (path.startsWith("/api/admin/email-queue/") && method === "POST") {
    if (!env.EMAIL || !env.ORDER_EMAIL_FROM) {
      return json({ error: "Email sending is not configured. The order remains safely queued." }, 503);
    }
    const id = decodeURIComponent(path.slice("/api/admin/email-queue/".length));
    const delivery = await env.DB.prepare(
      "SELECT e.*,o.order_number,o.customer_name,o.customer_phone,o.currency,o.total_minor " +
      "FROM email_delivery_log e LEFT JOIN orders o ON o.id=e.order_id WHERE e.id=?",
    ).bind(id).first();
    if (!delivery) return json({ error: "Email queue item not found" }, 404);
    const items = delivery.order_id ? (await env.DB.prepare(
      "SELECT product_name_snapshot,variant_label_snapshot,quantity,line_total_minor FROM order_items WHERE order_id=?",
    ).bind(delivery.order_id).all()).results : [];
    try {
      const emailResult = await env.EMAIL.send({
        to: delivery.recipient,
        from: env.ORDER_EMAIL_FROM,
        subject: "Alkhair Store order " + (delivery.order_number || ""),
        text: [
          "Order: " + (delivery.order_number || "N/A"),
          "Customer: " + (delivery.customer_name || "N/A"),
          "Phone: " + (delivery.customer_phone || "N/A"),
          "Items: " + items.map(x => x.product_name_snapshot + " / " + x.variant_label_snapshot + " x " + x.quantity).join("; "),
          "Items total: " + (delivery.total_minor == null ? "N/A" : (delivery.total_minor / 100).toFixed(2) + " " + delivery.currency),
          "Shipping: to be confirmed by the store team.",
        ].join("\\n"),
      });
      await env.DB.prepare(
        "UPDATE email_delivery_log SET delivery_status='sent',provider_message_id=?,error_summary=NULL,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      ).bind(emailResult?.messageId || null, id).run();
      await audit(env, actor, "email_retried", "email_delivery", id);
      return json({ ok: true });
    } catch (error) {
      await env.DB.prepare(
        "UPDATE email_delivery_log SET delivery_status='failed',error_summary=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      ).bind(cleanText(error?.message || error, 500), id).run();
      return json({ error: "Email could not be sent; it remains in the queue." }, 502);
    }
  }
  return json({ error: "Admin endpoint not found" }, 404);
}


export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/media/")) {
      try { return await mediaAsset(request, env); }
      catch (error) { console.error("R2 media read failed", error); return new Response("Media unavailable", { status: 502 }); }
    }
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (path === "/api/cms/webhook") {
      try { return await cmsProductWebhook(request, env); }
      catch (error) {
        console.error("Strapi webhook failed", error);
        return json({ error: "CMS product sync failed" }, 500);
      }
    }
    if (path.startsWith("/api/cms/")) {
      try { return await cmsPublicApi(request, env); }
      catch (error) {
        console.error("Strapi content API failed", error);
        return json({ error: "CMS content request failed" }, 500);
      }
    }

    const handlers = {
      "/api/reviews": reviews,
      "/api/assistant": fragranceAssistant,
      "/api/catalog": publicCatalog,
      "/api/checkout": createOrder,
      "/api/admin/reviews": adminReviews,
    };
    if (path === "/api/admin" || path.startsWith("/api/admin/")) {
      try { return await adminApi(request, env); }
      catch (error) {
        console.error("Admin API error", error);
        return json({ error: "Admin request failed" }, 500);
      }
    }
    const handler = handlers[path];
    if (!handler) return json({ error: "Not found" }, 404);

    try {
      return await handler(request, env);
    } catch (error) {
      console.error(error);
      return json({ error: "Server error" }, 500);
    }
  },
};
