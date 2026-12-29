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

    return { email: String(claims.email || claims.sub || "unknown") };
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
  if (!key || !key.startsWith("produck/") || key.split("/").some((part) => !part || part === "." || part === "..")) return new Response("Not found", { status: 404 });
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

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/media/")) {
      try { return await mediaAsset(request, env); }
      catch (error) { console.error("R2 media read failed", error); return new Response("Media unavailable", { status: 502 }); }
    }
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);

    const handlers = {
      "/api/reviews": reviews,
      "/api/assistant": fragranceAssistant,
      "/api/admin/reviews": adminReviews,
    };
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
