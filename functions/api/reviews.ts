interface Env { DB: D1Database }
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const id=()=>crypto.randomUUID();

export const onRequestGet:PagesFunction<Env>=async({request,env})=>{
  const u=new URL(request.url), slug=u.searchParams.get("product")?.trim()||"";
  if(slug.length>180)return json({error:"Invalid product"},400);
  // Product-specific reviews take precedence. General reviews are fallback only
  // while this product has no approved product-specific reviews.
  const specific=slug?await env.DB.prepare("SELECT id,product_slug,customer_name,rating,title,body,locale,verified_purchase,created_at FROM reviews WHERE status='approved' AND is_general=0 AND product_slug=? ORDER BY created_at DESC LIMIT 100").bind(slug).all():{results:[]};
  const rows=specific.results?.length?specific.results:await env.DB.prepare("SELECT id,product_slug,customer_name,rating,title,body,locale,verified_purchase,created_at FROM reviews WHERE status='approved' AND is_general=1 ORDER BY created_at DESC LIMIT 100").all();
  const stats=rows.results||[];
  const count=stats.length, average=count?stats.reduce((n:any,r:any)=>n+Number(r.rating),0)/count:0;
  return json({reviews:stats,source:specific.results?.length?"product":"general-fallback",count,average:Number(average.toFixed(2))});
};

export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
  if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"JSON required"},415);
  let v:any;try{v=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  const name=String(v.customer_name||"").trim(),body=String(v.body||"").trim(),slug=String(v.product_slug||"").trim(),rating=Number(v.rating),locale=String(v.locale||"en");
  if(name.length<2||name.length>100||body.length<12||body.length>4000||!Number.isInteger(rating)||rating<1||rating>5||!["en","ur","ar"].includes(locale)||slug.length>180)return json({error:"Review fields are invalid"},400);
  const email=String(v.customer_email||"").trim().slice(0,254)||null;
  await env.DB.prepare("INSERT INTO reviews(id,product_slug,customer_name,customer_email,rating,title,body,locale,status,is_general) VALUES(?,?,?,?,?,?,?,?, 'pending',?)")
    .bind(id(),slug||null,name,email,rating,String(v.title||"").trim().slice(0,160),body,locale,slug?0:1).run();
  return json({ok:true,message:"Your review was submitted for moderation."},201);
};
