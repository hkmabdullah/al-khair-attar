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
 let v:any;try{v=await request.json()}catch{return json({error:"Invalid JSON"},400)}
 const id=String(v.id||""),status=String(v.status||"");
 if(!id||!["approved","rejected","pending"].includes(status))return json({error:"Invalid review update"},400);
 const r=await env.DB.prepare("UPDATE reviews SET status=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(status,id).run();
 if(!r.meta.changes)return json({error:"Review not found"},404);
 return json({ok:true});
};
