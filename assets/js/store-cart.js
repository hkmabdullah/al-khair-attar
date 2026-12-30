/* Alkhair Store cart + server-priced checkout. No prices are trusted from the browser. */
(()=>{"use strict";
const CART_KEY="ak_cart_v1",MARKET_KEY="ak_market",api="/api";
const $=(s,r=document)=>r.querySelector(s);
const allowed=["PKR","SAR","AED"];
let catalog=[],cart=readCart(),currency=allowed.includes(localStorage.getItem(MARKET_KEY))?localStorage.getItem(MARKET_KEY):"PKR";
function readCart(){try{const x=JSON.parse(localStorage.getItem(CART_KEY)||"[]");return Array.isArray(x)?x.filter(i=>i&&i.variantId&&Number.isInteger(i.qty)&&i.qty>0):[]}catch{return[]}}
function save(){try{localStorage.setItem(CART_KEY,JSON.stringify(cart))}catch{};renderCartButton();renderDrawer()}
function fmt(minor){return currency+" "+(Number(minor||0)/100).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function slugify(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function productForSlug(slug){return catalog.find(p=>p.slug===slug)}
function variantFor(id){for(const p of catalog){const v=p.variants.find(x=>x.id===id);if(v)return {p,v}}return null}
function activeVariants(p){return (p?.variants||[]).filter(v=>v.available&&Number(v.stock)>0&&Number(v.priceMinor)>0)}
async function loadCatalog(){try{const r=await fetch(api+"/catalog?currency="+currency+"&locale="+encodeURIComponent(document.documentElement.lang||"en"),{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Catalog unavailable");catalog=d.products||[];window.dispatchEvent(new CustomEvent("ak:catalogready",{detail:{products:catalog,currency,locale}}));const valid=new Map(catalog.flatMap(p=>p.variants.map(v=>[v.id,{p,v}])));cart=cart.filter(i=>valid.has(i.variantId));cart.forEach(i=>{const found=valid.get(i.variantId);i.name=found.p.name;i.label=found.v.label;i.priceMinor=found.v.priceMinor;i.currency=currency;i.max=found.v.stock});save();renderCards();renderProductPage()}catch(e){console.warn("Store catalog is not ready",e);renderCards();renderProductPage()}}
function renderCartButton(){let b=$("#akCartOpen");if(!b){b=document.createElement("button");b.id="akCartOpen";b.type="button";b.className="ak-cart-open";b.innerHTML='Cart <span id="akCartCount">0</span>';document.body.append(b);b.onclick=()=>openCart()}const n=cart.reduce((sum,i)=>sum+i.qty,0);$("#akCartCount").textContent=n}
function buildDrawer(){if($("#akCartOverlay"))return;const style=document.createElement("style");style.textContent=`
.ak-cart-open{position:fixed;z-index:39;right:18px;top:86px;border:1px solid #c6a56a;border-radius:30px;background:#101b32;color:#fff;padding:10px 15px;font-weight:700;box-shadow:0 7px 20px #101b3230}.ak-cart-open span{display:inline-grid;place-items:center;min-width:21px;height:21px;margin-left:5px;border-radius:50%;background:#c6a56a;color:#101b32}.ak-cart-overlay{position:fixed;inset:0;z-index:70;background:#09102099;display:none;justify-content:flex-end}.ak-cart-overlay.open{display:flex}.ak-cart-drawer{background:#fffdf9;color:#202432;width:min(510px,100%);height:100%;overflow:auto;padding:22px;box-shadow:-15px 0 40px #0002}.ak-cart-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e9e1d6;padding-bottom:14px}.ak-cart-head h2{font:700 26px Georgia;color:#101b32;margin:0}.ak-cart-close{border:1px solid #ddd;background:white;padding:7px 12px}.ak-cart-line{display:grid;grid-template-columns:1fr auto;gap:10px;padding:14px 0;border-bottom:1px solid #eee}.ak-cart-line small{display:block;color:#737987}.ak-cart-qty{display:flex;align-items:center;gap:7px;margin-top:8px}.ak-cart-qty button{border:1px solid #ddd;background:white;min-width:28px;padding:3px 7px}.ak-cart-form{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}.ak-cart-form h3,.ak-cart-form .full{grid-column:1/-1}.ak-cart-form h3{font:700 20px Georgia;color:#101b32;margin:7px 0}.ak-cart-form label{display:block;font-size:11px;font-weight:700;color:#565e6d}.ak-cart-form input,.ak-cart-form select,.ak-cart-form textarea{width:100%;border:1px solid #d9d4cd;padding:10px;margin-top:4px;background:white;min-width:0}.ak-cart-form textarea{min-height:65px}.ak-cart-total{display:flex;justify-content:space-between;font-weight:800;border-top:1px solid #e7dfd4;padding:13px 0;margin-top:10px}.ak-cart-msg{padding:12px;background:#fff6e4;border:1px solid #e9d9b7;color:#71572e;font-size:12px;margin:12px 0}.ak-cart-msg.ok{background:#eaf6ed;border-color:#bfdcc6;color:#255a36}.ak-card-buy,.ak-product-buy{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}.ak-card-buy .ak-size,.ak-product-buy .ak-size{flex:1;min-width:110px}.ak-add{display:inline-block;border:0;background:#101b32;color:white;padding:10px 13px;margin-top:8px;font-weight:700;font-size:12px}.ak-card-buy .ak-add,.ak-product-buy .ak-add{margin:0;min-height:38px}.ak-checkout-direct{background:#c6a56a;color:#101b32;border:1px solid #b18c4e}.ak-checkout-direct:disabled{opacity:.58;cursor:not-allowed}.ak-size{border:1px solid #d9d4cd;padding:8px;background:white;max-width:100%;font-size:12px}.ak-stock{font-size:11px;color:#5d6d59}.ak-hidden{display:none!important}@media(max-width:560px){.ak-cart-open{top:auto;bottom:94px;right:14px}.ak-cart-form{grid-template-columns:1fr}.ak-cart-form h3,.ak-cart-form .full{grid-column:auto}.ak-cart-drawer{padding:16px}}`;
document.head.append(style);const wrap=document.createElement("div");wrap.id="akCartOverlay";wrap.className="ak-cart-overlay";wrap.innerHTML='<section class="ak-cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart"><div class="ak-cart-head"><h2>Shopping cart</h2><button class="ak-cart-close" type="button">Close</button></div><div id="akCartLines"></div><div id="akCartMessage" class="ak-cart-msg">Choose products and sizes with a confirmed price and stock. Shipping charges will be confirmed by the store team.</div><form id="akCheckout" class="ak-cart-form"><h3>Delivery details</h3><div><label>Full name<input name="customer_name" minlength="2" required autocomplete="name"></label></div><div><label>Phone / WhatsApp<input name="customer_phone" required autocomplete="tel"></label></div><div><label>Email (optional)<input name="customer_email" type="email" autocomplete="email"></label></div><div><label>Country<input name="country" required autocomplete="country-name"></label></div><div><label>City<input name="city" required autocomplete="address-level2"></label></div><div class="full"><label>Complete shipping address<textarea name="shipping_address" minlength="6" required autocomplete="street-address"></textarea></label></div><div class="full"><label>Payment method<select name="payment_method" required><option value="bank_transfer">Bank transfer</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option></select></label></div><div class="full"><label>Order note (optional)<textarea name="customer_note"></textarea></label></div><div class="full ak-cart-total"><span>Items total</span><strong id="akCartTotal">PKR 0.00</strong></div><div class="full"><button class="ak-add" id="akCheckoutSubmit" type="submit" style="width:100%;padding:13px">Place order request</button></div></form></section>';document.body.append(wrap);wrap.querySelector(".ak-cart-close").onclick=closeCart;wrap.addEventListener("click",e=>{if(e.target===wrap)closeCart()});$("#akCheckout").onsubmit=checkout}
function openCart(){buildDrawer();renderDrawer();$("#akCartOverlay").classList.add("open");document.body.style.overflow="hidden"}
function closeCart(){const o=$("#akCartOverlay");if(o)o.classList.remove("open");document.body.style.overflow=""}
function add(vId,qty=1,goCheckout=false){
 const found=variantFor(vId);
 if(!found)return;
 const {p,v}=found;
 if(!v.available||v.stock<qty)return alert("This size is currently out of stock.");
 if(cart.length&&cart[0].currency!==currency)return alert("Your cart uses another currency. Clear your cart before changing currency.");
 const old=cart.find(i=>i.variantId===vId);
 if(old){if(old.qty+qty>v.stock)return alert("Only "+v.stock+" in stock.");old.qty+=qty}
 else cart.push({variantId:vId,qty,name:p.name,label:v.label,priceMinor:v.priceMinor,currency,max:v.stock});
 save();
 openCart();
 if(goCheckout){
  const form=$("#akCheckout");
  form?.scrollIntoView({behavior:"smooth",block:"start"});
  $("#akCheckout input[name='customer_name']")?.focus({preventScroll:true});
 }
}
function renderCards(){
 document.querySelectorAll("#categorySections .product, article.card").forEach(card=>{
  const link=card.querySelector("a.product-link,a.btn[href*='/product.html?slug=']");
  if(!link)return;
  const slug=new URL(link.href,location.href).searchParams.get("slug")||slugify(card.querySelector("h3,h2")?.textContent);
  const p=productForSlug(slug);
  let price=card.querySelector(".price");
  if(!price){
   price=document.createElement("div");
   price.className="price";
   const meta=card.querySelector(".meta,.product-info")||card;
   const desc=meta.querySelector("p");
   (desc||link).after(price);
  }
  card.querySelector(".ak-card-buy")?.remove();
  const box=document.createElement("div");
  box.className="ak-card-buy";
  const variants=p?activeVariants(p):[];
  if(!variants.length){
   price.textContent="Price and stock pending";
   const checkoutButton=document.createElement("button");
   checkoutButton.type="button";
   checkoutButton.className="ak-add ak-checkout-direct";
   checkoutButton.textContent="Checkout unavailable";
   checkoutButton.disabled=true;
   checkoutButton.title="Checkout becomes available after management confirms a size, price and stock.";
   box.append(checkoutButton);
   price.after(box);
   return;
  }
  const select=document.createElement("select");
  select.className="ak-size";
  variants.forEach(v=>{
   const o=document.createElement("option");
   o.value=v.id;
   o.textContent=v.label+" · "+fmt(v.priceMinor);
   select.append(o);
  });
  price.textContent=fmt(variants[0].priceMinor);
  const addButton=document.createElement("button");
  addButton.type="button";
  addButton.className="ak-add";
  addButton.textContent="Add to cart";
  addButton.onclick=()=>add(select.value,1);
  const checkoutButton=document.createElement("button");
  checkoutButton.type="button";
  checkoutButton.className="ak-add ak-checkout-direct";
  checkoutButton.textContent="Checkout";
  checkoutButton.onclick=()=>add(select.value,1,true);
  select.onchange=()=>{
   const v=variants.find(x=>x.id===select.value);
   if(v)price.textContent=fmt(v.priceMinor);
  };
  box.append(select,addButton,checkoutButton);
  price.after(box);
  const meta=card.querySelector(".meta");
  if(meta){
   const desc=meta.querySelector("p");
   if(desc&&p.description)desc.textContent=p.description;
   meta.querySelector(".tag")?.remove();
  }
 });
}
function renderProductPage(){
 const slug=new URLSearchParams(location.search).get("slug")||window.akProduct?.slug;
 if(!slug)return;
 const p=productForSlug(slug),price=$("#productPrice");
 if(!price)return;
 if(p){
  window.akProduct={...(window.akProduct||{}),slug:p.slug,name:p.name,cat:p.category||"uncategorized",categoryLabel:p.categoryLabel||"",size:p.variants?.[0]?.size||"",description:p.description||"",image:p.image||""};
  const name=$("#name"),category=$("#category"),size=$("#size"),categoryLink=$("#categoryLink");
  if(name)name.textContent=p.name;
  if(category)category.textContent=p.categoryLabel||p.category||"Fragrance";
  if(size)size.textContent=window.akProduct.size?"Size: "+window.akProduct.size:"";
  if(categoryLink)categoryLink.href=p.category&&p.category!=="uncategorized"?"/category-page.html?slug="+encodeURIComponent(p.category):"/#collection";
  document.title=p.name+" | Alkhair Store";
  const slides=$("#slides"),dots=$("#dots"),gallery=document.querySelector(".gallery");
  if(slides&&gallery){
   slides.replaceChildren();
   if(p.image){
    const slide=document.createElement("div");slide.className="slide active";
    const img=document.createElement("img");img.src=p.image;img.alt=p.name+" product image";img.loading="eager";img.decoding="async";
    slide.append(img);slides.append(slide);
    if(document.querySelector(".controls"))document.querySelector(".controls").hidden=true;
    if(dots)dots.hidden=true;
    const status=$("#imageStatus");if(status)status.textContent="Product image managed by the Store CMS.";
   }else{
    const slide=document.createElement("div");slide.className="slide active";
    const eyebrow=document.createElement("small");eyebrow.textContent="ALKHAIR STORE";
    const bottle=document.createElement("div");bottle.className="bottle";
    const label=document.createElement("strong");label.textContent=p.name;
    slide.append(eyebrow,bottle,label);slides.append(slide);
    if(document.querySelector(".controls"))document.querySelector(".controls").hidden=true;
    if(dots)dots.hidden=true;
   }
  }
  const description=$("#imageStatus")?.nextElementSibling;
  if(description&&p.description)description.textContent=p.description;
 }
 const variants=p?activeVariants(p):[];
 $("#akProductBuy")?.remove();
 const box=document.createElement("div");
 box.id="akProductBuy";
 box.className="ak-product-buy";
 if(!variants.length){
  price.textContent="Price and stock are not yet confirmed by the store.";
  const unavailable=document.createElement("button");
  unavailable.type="button";
  unavailable.className="ak-add ak-checkout-direct";
  unavailable.textContent="Checkout unavailable";
  unavailable.disabled=true;
  unavailable.title="Checkout becomes available after management confirms a size, price and stock.";
  box.append(unavailable);
  price.after(box);
  const intro=$("#category");
  if(intro)intro.textContent="Availability and price are pending management confirmation";
  return;
 }
 const select=document.createElement("select");
 select.className="ak-size";
 select.id="akProductVariant";
 variants.forEach(v=>{
  const o=document.createElement("option");
  o.value=v.id;
  o.textContent=v.label+" · "+fmt(v.priceMinor);
  select.append(o);
 });
 const addButton=document.createElement("button");
 addButton.type="button";
 addButton.className="ak-add";
 addButton.textContent="Add to cart";
 addButton.onclick=()=>add(select.value,1);
 const checkoutButton=document.createElement("button");
 checkoutButton.type="button";
 checkoutButton.className="ak-add ak-checkout-direct";
 checkoutButton.textContent="Checkout";
 checkoutButton.onclick=()=>add(select.value,1,true);
 box.append(select,addButton,checkoutButton);
 price.after(box);
 select.onchange=()=>{
  const v=variants.find(x=>x.id===select.value);
  if(v)price.textContent=fmt(v.priceMinor);
 };
 const first=variants[0];
 price.textContent=fmt(first.priceMinor);
 const desc=$("#imageStatus")?.nextElementSibling;
 if(desc&&p.description)desc.textContent=p.description;
 const intro=$("#category");
 if(intro)intro.textContent="Available sizes and current market price";
}
function renderDrawer(){if(!$("#akCartLines"))return;const root=$("#akCartLines");if(!cart.length){root.innerHTML='<div class="ak-cart-msg">Your cart is empty. Add a product size with confirmed price and stock to continue.</div>';$("#akCartTotal").textContent=fmt(0);$("#akCheckoutSubmit").disabled=true;return}let total=0;root.innerHTML=cart.map(i=>{const f=variantFor(i.variantId);if(!f)return"";const sub=Number(i.priceMinor)*i.qty;total+=sub;return '<div class="ak-cart-line"><div><b>'+safe(i.name)+'</b><small>'+safe(i.label)+' · '+fmt(i.priceMinor)+'</small><div class="ak-cart-qty"><button type="button" data-minus="'+safe(i.variantId)+'">−</button><span>'+i.qty+'</span><button type="button" data-plus="'+safe(i.variantId)+'">+</button><button type="button" data-remove="'+safe(i.variantId)+'">Remove</button></div></div><b>'+fmt(sub)+'</b></div>'}).join("");$("#akCartTotal").textContent=fmt(total);$("#akCheckoutSubmit").disabled=false;root.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.minus,-1));root.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.plus,1));root.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(i=>i.variantId!==b.dataset.remove);save()});}
function changeQty(id,delta){const i=cart.find(x=>x.variantId===id),f=variantFor(id);if(!i||!f)return;i.qty=Math.max(0,Math.min(Number(f.v.stock),i.qty+delta));if(!i.qty)cart=cart.filter(x=>x.variantId!==id);save()}
async function checkout(e){e.preventDefault();if(!cart.length)return;const button=$("#akCheckoutSubmit");button.disabled=true;button.textContent="Saving order…";const f=new FormData(e.currentTarget);const payload=Object.fromEntries(f.entries());payload.currency=currency;payload.items=cart.map(i=>({variant_id:i.variantId,quantity:i.qty}));let key=sessionStorage.getItem("ak_checkout_idem");if(!key){key=crypto.randomUUID();sessionStorage.setItem("ak_checkout_idem",key)}try{const response=await fetch(api+"/checkout",{method:"POST",headers:{"content-type":"application/json","idempotency-key":key},body:JSON.stringify(payload)});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"We could not save your order.");cart=[];save();sessionStorage.removeItem("ak_checkout_idem");const note=data.email_status==="sent"?"Email notifications sent.":data.email_status==="partial"?"Some email notifications are pending retry.":"Order saved. Management email notifications are queued until the sending domain is configured.";$("#akCartLines").innerHTML='<div class="ak-cart-msg ok"><b>Order request saved</b><br>Order number: '+safe(data.order_number)+'<br>Items total: '+fmt(data.total_minor)+'<br>Shipping: store team will confirm separately.<br>'+safe(note)+'</div><button type="button" class="ak-add" id="akWhatsAppSend" style="width:100%">Send order details on WhatsApp</button>';$("#akWhatsAppSend").onclick=()=>window.open(data.whatsapp_share_url,"_blank","noopener");$("#akCheckout").classList.add("ak-hidden");$("#akCartTotal").textContent=fmt(0);button.textContent="Order saved";}catch(err){const msg=$("#akCartMessage");msg.textContent=err.message;msg.classList.add("ak-cart-msg");button.disabled=false;button.textContent="Place order request"}}
function currencyChange(next){if(!allowed.includes(next))return;if(cart.length&&next!==currency){if(!confirm("Changing currency will clear the current cart. Continue?")){if($("#currency"))$("#currency").value=currency;if($("#akMarket"))$("#akMarket").value=currency;return}cart=[];save()}$("#akProductBuy")?.remove();document.querySelectorAll(".ak-card-buy").forEach(el=>el.remove());currency=next;localStorage.setItem(MARKET_KEY,currency);loadCatalog()}
function mountCurrency(){const home=$("#currency");if(home){home.value=currency;home.addEventListener("change",e=>currencyChange(e.target.value))}else if(window.akProduct){const actions=$(".actions");if(actions&&!$("#akMarket")){const select=document.createElement("select");select.id="akMarket";select.className="ak-size";select.setAttribute("aria-label","Market currency");select.innerHTML=allowed.map(c=>'<option value="'+c+'">'+c+'</option>').join("");select.value=currency;actions.prepend(select);select.onchange=e=>currencyChange(e.target.value)}}}
function init(){buildDrawer();renderCartButton();mountCurrency();window.akRefreshStoreCards=renderCards;if(window.akProduct?.slug&&!window.akProduct.slug){window.akProduct.slug=slugify(window.akProduct.name)}loadCatalog();document.addEventListener("ak:languagechange",()=>loadCatalog());const language=$("#language");language?.addEventListener("change",()=>loadCatalog())}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
