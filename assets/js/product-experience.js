/* Product media, discounts, recently viewed and direct contact helpers. */
(()=>{"use strict";
const KEY="ak_recent_products_v1",MAX=8;
const safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]").filter(x=>x&&x.slug&&x.name)}catch{return[]}}
function write(items){try{localStorage.setItem(KEY,JSON.stringify(items.slice(0,MAX)))}catch{}}
function productHref(slug){return "/product.html?slug="+encodeURIComponent(slug)}
function recent(p){if(!p?.slug||!p?.name)return;const items=read().filter(x=>x.slug!==p.slug);items.unshift({slug:p.slug,name:p.name,cat:p.cat||""});write(items)}
function renderRecent(current){const items=read().filter(x=>x.slug!==current?.slug).slice(0,4),section=document.getElementById("recentlyViewedSection"),grid=document.getElementById("recentlyViewedProducts");if(!section||!grid||!items.length)return;grid.innerHTML=items.map(x=>'<a class="recently-viewed-item" href="'+productHref(x.slug)+'"><strong>'+safe(x.name)+'</strong><small>'+safe(x.cat)+'</small></a>').join("");section.hidden=false}
function market(){const saved=(document.documentElement.dataset.market||localStorage.getItem("ak_market")||"PKR").toUpperCase();return ["PKR","SAR","AED"].includes(saved)?saved:"PKR"}
function offer(p){const prices=p?.prices||{},currency=market(),regular=Number(prices[currency]),sale=Number(p?.discountPrices?.[currency]),node=document.getElementById("productPrice"),badge=document.getElementById("discountOffer");if(!node||!badge||!Number.isFinite(regular)||regular<=0)return;if(Number.isFinite(sale)&&sale>0&&sale<regular){const pct=Math.round((regular-sale)/regular*100);node.textContent=currency+" "+sale.toLocaleString();badge.textContent=pct+"% OFF · Was "+currency+" "+regular.toLocaleString();badge.hidden=false}else{node.textContent=currency+" "+regular.toLocaleString();badge.hidden=true}}
function video(p){const src=p?.videoUrl||p?.video_url,section=document.getElementById("productVideoSection"),el=document.getElementById("productVideo");if(!src||!section||!el)return;try{const u=new URL(src,location.href);if(!["https:","http:"].includes(u.protocol))return;el.src=u.href;section.hidden=false}catch{}}
function contacts(){if(document.querySelector(".contact-dock"))return;const source=document.querySelector('a[href*="wa.me/"]')?.href||"https://wa.me/923244739187";let phone="+923244739187";try{phone="+"+new URL(source).pathname.split("/").filter(Boolean)[0]}catch{}const dock=document.createElement("nav");dock.className="contact-dock";dock.setAttribute("aria-label","Contact Al-Khair Attars");dock.innerHTML='<a class="wa" href="'+safe(source)+'" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">WhatsApp</a><a class="call" href="tel:'+safe(phone)+'" aria-label="Call Al-Khair Attars">Call</a>';document.body.append(dock)}
function init(){const p=window.akProduct;if(!p)return;recent(p);renderRecent(p);offer(p);video(p);contacts()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
