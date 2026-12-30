(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s);
const locale=()=>{const value=$("#language")?.value||document.body.lang||document.documentElement.lang||"en";return ["en","ur","ar"].includes(value)?value:"en"};
const field=(item,key,lang=locale())=>item?.[key+"_"+lang]||item?.[key+"_en"]||"";
const unwrap=(result)=>Array.isArray(result?.data)?result.data.map(x=>x?.attributes?{...x.attributes,id:x.id,documentId:x.documentId}:x):[];
const imageUrl=(value)=>{
 const raw=value?.url||value?.data?.attributes?.url||value?.data?.url||"";
 if(!raw)return "";
 try{return new URL(raw,location.origin).href}catch{return ""}
};
async function getCollection(type,slug){
 const url=new URL("/api/cms/"+type,location.origin);
 url.searchParams.set("pageSize",["articles","banners","categories","pages"].includes(type)?"50":"1");
 if(slug)url.searchParams.set("slug",slug);
 const response=await fetch(url,{headers:{Accept:"application/json"},cache:"no-store"});
 if(!response.ok)throw new Error("CMS content request failed ("+response.status+")");
 return unwrap(await response.json());
}
function safeRichText(html){
 const parser=new DOMParser(),parsed=parser.parseFromString(String(html||""),"text/html");
 const allowed=new Set(["P","H2","H3","H4","STRONG","B","EM","I","U","UL","OL","LI","BLOCKQUOTE","BR","HR","A","PRE","CODE"]);
 const walk=(node)=>{
  const fragment=document.createDocumentFragment();
  for(const child of [...node.childNodes]){
   if(child.nodeType===Node.TEXT_NODE){fragment.append(document.createTextNode(child.textContent||""));continue}
   if(child.nodeType!==Node.ELEMENT_NODE)continue;
   const tag=child.tagName;
   if(!allowed.has(tag)){fragment.append(walk(child));continue}
   const clean=document.createElement(tag.toLowerCase());
   if(tag==="A"){
    try{
     const href=new URL(child.getAttribute("href")||"",location.href);
     if(["http:","https:"].includes(href.protocol)){clean.href=href.href;clean.rel="noopener noreferrer";if(href.origin!==location.origin)clean.target="_blank"}
    }catch{}
   }
   clean.append(walk(child));fragment.append(clean);
  }
  return fragment;
 };
 return walk(parsed.body);
}
function applyLocale(){
 const lang=locale(),rtl=lang==="ur"||lang==="ar";
 document.documentElement.lang=lang;document.documentElement.dir=rtl?"rtl":"ltr";
 document.body.dir=rtl?"rtl":"ltr";
}
function setSeo(title,description){
 if(title){document.title=title+" | Alkhair Store";let node=$('meta[property="og:title"]');if(!node){node=document.createElement("meta");node.setAttribute("property","og:title");document.head.append(node)}node.content=document.title}
 if(description){let node=$('meta[name="description"]');if(node)node.content=description}
}
async function renderArticleList(){
 const grid=$("#cmsArticleGrid"),note=$("[data-cms-status]");
 if(!grid)return;
 applyLocale();
 try{
  const rows=await getCollection("articles");
  if(!rows.length){grid.replaceChildren();if(note)note.textContent="There are no published articles yet. Draft articles remain private in the CMS.";return}
  grid.replaceChildren();
  rows.forEach((item)=>{
   const card=document.createElement("article");card.className="card";
   const visual=document.createElement("div");visual.className="visual";
   const src=imageUrl(item.featured_image);
   if(src){const img=document.createElement("img");img.src=src;img.alt=field(item,"title");img.loading="lazy";img.decoding="async";img.style.cssText="width:100%;height:100%;object-fit:cover";visual.replaceChildren(img)}
   const meta=document.createElement("div");meta.className="meta";
   const stamp=document.createElement("small");stamp.textContent="FRAGRANCE JOURNAL";
   const title=document.createElement("h2");title.textContent=field(item,"title")||item.slug||"Article";
   const excerpt=document.createElement("p");excerpt.textContent=field(item,"excerpt")||"";
   const link=document.createElement("a");link.className="btn";link.href="/blog/article.html?slug="+encodeURIComponent(item.slug||"");link.textContent=locale()==="ur"?"مکمل مضمون پڑھیں":locale()==="ar"?"اقرأ المقال":"Read article";
   meta.append(stamp,title,excerpt,link);card.append(visual,meta);grid.append(card);
  });
  if(note)note.textContent=locale()==="ur"?"یہ شائع شدہ مضامین ویب سائٹ CMS سے حاصل کیے گئے ہیں۔":locale()==="ar"?"هذه المقالات المنشورة من نظام إدارة المحتوى.":"Published articles are loaded from the Store CMS.";
 }catch(error){console.warn("CMS article list unavailable",error);grid.replaceChildren();if(note)note.textContent="The CMS article service is not configured yet. No unpublished sample articles are shown."}
}
async function renderArticle(){
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug)return;
 try{
  const item=(await getCollection("articles",slug))[0];
  if(!item)throw new Error("This article has not been published.");
  const title=field(item,"title")||item.slug,excerpt=field(item,"excerpt");
  $("#cmsArticleTitle").textContent=title;
  $("#cmsArticleExcerpt").textContent=excerpt;
  $("#cmsArticleBody").replaceChildren(safeRichText(field(item,"body")));
  const src=imageUrl(item.featured_image),image=$("#cmsArticleImage");
  if(src){image.src=src;image.alt=title;image.hidden=false}
  $("#cmsArticleMeta").textContent=item.publishedAt?new Date(item.publishedAt).toLocaleDateString(locale()):"";
  setSeo(title,item.seo?.["meta_description_"+locale()]||item.seo?.meta_description_en||excerpt);
  applyLocale();
 }catch(error){$("#cmsArticleTitle").textContent="Article unavailable";$("#cmsArticleBody").textContent=error.message}
}


async function getSingleType(type){
 const response=await fetch("/api/cms/"+type,{headers:{Accept:"application/json"},cache:"no-store"});
 if(!response.ok)throw new Error("CMS settings request failed ("+response.status+")");
 const result=await response.json();
 return result?.data?.attributes?{...result.data.attributes,id:result.data.id}:result?.data||{};
}
async function renderHomeSettings(){
 try{
  const settings=await getSingleType("site-settings");
  const sections=Array.isArray(settings.homepage_sections)?settings.homepage_sections:[];
  const banners=await getCollection("banners");
  const heroSection=sections.find(x=>x.section_type==="hero"&&x.is_active!==false);
  const heroBanner=banners.find(x=>x.placement==="home_hero"&&x.is_active!==false);
  const hero=heroSection||heroBanner;
  if(hero){
   const heading=field(hero,heroSection?"heading":"title");
   const body=field(hero,heroSection?"body":"subtitle");
   const button=field(hero,"button_label");
   const buttonUrl=hero.button_url||"#collection";
   const title=$(".hero-copy h1"),description=$(".hero-copy>p"),cta=$(".hero-copy .cta");
   if(heading&&title)title.textContent=heading;
   if(body&&description)description.textContent=body;
   if(button&&cta)cta.textContent=button;
   if(cta&&buttonUrl)cta.href=buttonUrl;
   const picture=imageUrl(hero.image);
   if(picture){
    const heroNode=$(".hero");
    if(heroNode)heroNode.style.backgroundImage="linear-gradient(90deg,rgba(16,27,50,.86),rgba(16,27,50,.22)),url("+JSON.stringify(picture)+")";
   }
   if(heading)setSeo(heading,body||"");
  }
  const announcement=field(settings,"announcement");
  if(announcement){const topbar=$(".topbar");if(topbar)topbar.textContent=announcement}
  applyLocale();
 }catch(error){console.warn("CMS homepage settings unavailable",error)}
}

async function renderCategory(){
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug)return;
 try{
  const category=(await getCollection("categories",slug))[0];
  if(!category)throw new Error("This category has not been published.");
  const title=field(category,"name")||category.slug;
  $("#cmsCategoryTitle").textContent=title;
  $("#cmsCategoryDescription").replaceChildren(safeRichText(field(category,"description")));
  const image=imageUrl(category.cover_image),cover=$("#cmsCategoryImage");
  if(image){cover.src=image;cover.alt=title;cover.hidden=false}
  const currency=(new URLSearchParams(location.search).get("currency")||"PKR").toUpperCase();
  const response=await fetch("/api/catalog?currency="+encodeURIComponent(currency)+"&locale="+encodeURIComponent(locale()),{cache:"no-store"});
  const catalog=await response.json();
  if(!response.ok)throw new Error(catalog.error||"Store catalogue unavailable.");
  const products=(catalog.products||[]).filter(p=>p.category===slug);
  const grid=$("#cmsCategoryGrid");grid.replaceChildren();
  products.forEach(product=>{
   const card=document.createElement("article");card.className="card";
   const visual=document.createElement("div");visual.className="visual";
   if(product.image){
    const img=document.createElement("img");img.src=product.image;img.alt=product.name+" product image";img.loading="lazy";img.decoding="async";
    img.style.cssText="width:100%;height:100%;object-fit:cover";visual.replaceChildren(img);
   }
   const meta=document.createElement("div");meta.className="meta";
   const stamp=document.createElement("small");stamp.textContent=title;
   const heading=document.createElement("h2");heading.textContent=product.name;
   const description=document.createElement("p");description.textContent=product.description||"";
   const price=document.createElement("div");price.className="price";
   const link=document.createElement("a");link.className="btn";link.href="/product.html?slug="+encodeURIComponent(product.slug);link.textContent=locale()==="ur"?"تفصیل دیکھیں":locale()==="ar"?"عرض التفاصيل":"View details";
   meta.append(stamp,heading,description,price,link);card.append(visual,meta);grid.append(card);
  });
  $("#cmsCategoryStatus").textContent=products.length
   ? (locale()==="ur"?"شائع شدہ پروڈکٹس":locale()==="ar"?"المنتجات المنشورة":"Published products")
   : (locale()==="ur"?"اس کیٹیگری میں ابھی کوئی شائع شدہ پروڈکٹ نہیں۔":locale()==="ar"?"لا توجد منتجات منشورة في هذه الفئة بعد.":"No published products in this category yet.");
  setSeo(title,field(category,"description"));
  applyLocale();
  window.akRefreshStoreCards?.();
 }catch(error){
  $("#cmsCategoryTitle").textContent="Category unavailable";
  $("#cmsCategoryStatus").textContent=error.message;
 }
}

async function renderPage(){
 const slug=new URLSearchParams(location.search).get("slug");
 if(!slug)return;
 try{
  const item=(await getCollection("pages",slug))[0];
  if(!item)throw new Error("This page has not been published.");
  const title=field(item,"title"),body=field(item,"body");
  $("#cmsPageTitle").textContent=title;
  $("#cmsPageBody").replaceChildren(safeRichText(body));
  setSeo(title,item.seo?.["meta_description_"+locale()]||item.seo?.meta_description_en||"");
  applyLocale();
 }catch(error){$("#cmsPageTitle").textContent="Page unavailable";$("#cmsPageBody").textContent=error.message}
}
function renderCurrentCmsPage(){
 const mode=document.body.dataset.cmsPage;
 if(mode==="home")renderHomeSettings();
 else if(mode==="article-list")renderArticleList();
 else if(mode==="article")renderArticle();
 else if(mode==="page")renderPage();
 else if(mode==="category")renderCategory();
}
document.addEventListener("DOMContentLoaded",renderCurrentCmsPage);
document.addEventListener("ak:languagechange",()=>{
 applyLocale();
 renderCurrentCmsPage();
});
})();