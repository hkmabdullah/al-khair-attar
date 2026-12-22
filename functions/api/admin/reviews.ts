interface Env { DB: D1Database }
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
export const onRequestGet:PagesFunction<Env>=async({request,env})=>{
 const u=new URL(request.url),status=u.searchParams.get("status")||"pending";
 if(!["pending","approved","rejected","all"].includes(status))return json({error:"Invalid status"},400);
 const q=status==="all"?"SELECT * FROM reviews ORDER BY created_at DESC LIMIT 500":"SELECT * FROM reviews WHERE status=? ORDER BY created_at DESC LIMIT 500";
 const r=status==="all"?await env.DB.prepare(q).all():await env.DB.prepare(q).bind(status).all();
 return json({reviews:r.results||[]});
};
export const onRequestPatch:PagesFunction<Env>=async({request,env})=>{
 if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"JSON required"},415);
 const length=Number(request.headers.get("content-length")||0);
 if(length>4096)return json({error:"Request too large"},413);
 let v:any;try{v=await request.json()}catch{return json({error:"Invalid JSON"},400)}
 if(!v||typeof v!=="object"||Array.isArray(v))return json({error:"Invalid review update"},400);
 const id=String(v.id||"").trim(),status=String(v.status||"");
 if(!id||id.length>80||!["approved","rejected","pending"].includes(status))return json({error:"Invalid review update"},400);
 const actor=request.headers.get("x-al-khair-authenticated-user");
 if(!actor)return json({error:"Authenticated administrator identity missing"},401);

 // Update the review and write its audit event in one D1 batch.
 const results=await env.DB.batch([
  env.DB.prepare("UPDATE reviews SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(status,id),
  env.DB.prepare("INSERT INTO admin_audit_log(id,actor,action,entity_type,entity_id,details_json) SELECT ?,?,?, 'review',?,? WHERE EXISTS (SELECT 1 FROM reviews WHERE id=?)")
   .bind(crypto.randomUUID(),actor,"review.status."+status,id,JSON.stringify({status}),id)
 ]);
 if(!(results[0]?.meta?.changes||0))return json({error:"Review not found"},404);
 if(!(results[1]?.meta?.changes||0))return json({error:"Audit event was not recorded"},500);
 return json({ok:true});
};
