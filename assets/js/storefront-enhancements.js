/* Accessible whole-card navigation, localized assistant controls and low-cost media hints. */
(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s);
const languageCopy={
 en:{launch:"Ask about a fragrance",title:"Al-Khair Fragrance Assistant",subtitle:"Preview assistant · sample guidance",welcome:"Welcome! Tell me what kind of fragrance you enjoy — oud, musk, floral, fresh or something for a gift.",quick:["Oud","Fresh","Gift"],prompts:["I like oud","I like fresh fragrances","I need a gift"],send:"Send",placeholder:"Ask about a fragrance…",close:"Close assistant"},
 ur:{launch:"خوشبو کے بارے میں پوچھیں",title:"الخیّر فریگرینس اسسٹنٹ",subtitle:"ابتدائی معاون · نمونہ رہنمائی",welcome:"خوش آمدید! بتائیں آپ کو کس قسم کی خوشبو پسند ہے — عود، مشک، پھولوں کی خوشبو، تازہ خوشبو یا تحفے کے لیے عطر؟",quick:["عود","تازہ خوشبو","تحفہ"],prompts:["مجھے عود پسند ہے","مجھے ہلکی تازہ خوشبو پسند ہے","مجھے تحفے کے لیے عطر چاہیے"],send:"بھیجیں",placeholder:"خوشبو کے بارے میں پوچھیں…",close:"معاون بند کریں"},
 ar:{launch:"اسأل عن العطور",title:"مساعد الخيّر للعطور",subtitle:"نسخة تجريبية · إرشادات أولية",welcome:"مرحباً! أخبرنا عن العطر الذي تفضله — العود أو المسك أو الزهور أو الروائح المنعشة أو هدية مميزة.",quick:["عود","منعش","هدية"],prompts:["أحب العود","أحب الروائح المنعشة","أبحث عن هدية"],send:"إرسال",placeholder:"اسأل عن عطر…",close:"إغلاق المساعد"}
};
function localizeAssistant(lang){
 const d=languageCopy[lang]||languageCopy.en,launch=$("#chatLaunch"),panel=$("#chatPanel");
 if(!launch||!panel)return;
 const label=$(".assistant-label",launch);if(label)label.textContent=d.launch;
 launch.setAttribute("aria-label",d.launch);
 const title=$(".chat-head b",panel),sub=$(".chat-head small",panel),welcome=$(".chat-body .bubble",panel),input=$("#chatInput"),send=$(".chat-form button",panel),close=$("#chatClose");
 if(title)title.textContent=d.title;if(sub)sub.textContent=d.subtitle;if(welcome&&welcome.dataset.initialWelcome!=="false")welcome.textContent=d.welcome;
 if(input)input.placeholder=d.placeholder;if(send)send.textContent=d.send;if(close)close.setAttribute("aria-label",d.close);
 const quick=$(".quick",panel);if(quick)[...quick.querySelectorAll("button")].forEach((b,i)=>{b.textContent=d.quick[i]||d.quick[0];b.dataset.prompt=d.prompts[i]||d.prompts[0]});
 panel.setAttribute("aria-label",d.title);
}
function cardTarget(card){
 const link=card.querySelector('a.product-link[href],a.btn[href],a[href*="/product.html?slug="]');
 return link?link.href:null;
}
function enhanceCards(){
 document.querySelectorAll(".product,.card").forEach(card=>{
  const target=cardTarget(card);if(!target||card.dataset.akCardEnhanced==="1")return;
  card.dataset.akCardEnhanced="1";card.setAttribute("role","link");card.setAttribute("tabindex","0");
  const name=card.querySelector("h2,h3")?.textContent?.trim();if(name)card.setAttribute("aria-label","View "+name);
  card.addEventListener("click",e=>{
   if(e.defaultPrevented||e.target.closest("a,button,input,select,textarea,label,[data-no-card-nav]"))return;
   window.location.assign(target);
  });
  card.addEventListener("keydown",e=>{
   if(e.target!==card)return;
   if(e.key==="Enter"||e.key===" "){e.preventDefault();window.location.assign(target)}
  });
 });
}
function improveImages(){
 document.querySelectorAll("img").forEach((img,i)=>{
  if(!img.hasAttribute("loading")&&i>1)img.loading="lazy";
  if(!img.hasAttribute("decoding"))img.decoding="async";
 });
}
function init(){
 enhanceCards();improveImages();
 const lang=document.documentElement.lang||"en";localizeAssistant(lang);
 const launcher=$("#chatLaunch"),panel=$("#chatPanel"),closer=$("#chatClose");
 if(launcher&&panel&&!launcher.dataset.akBound){
  launcher.dataset.akBound="1";
  launcher.innerHTML='<span class="assistant-symbol" aria-hidden="true">✦</span><span class="assistant-label"></span>';
  const toggle=()=>{const open=!panel.classList.contains("open");panel.classList.toggle("open",open);launcher.setAttribute("aria-expanded",String(open));if(open)$("#chatInput")?.focus()};
  launcher.addEventListener("click",toggle);
  closer?.addEventListener("click",()=>{panel.classList.remove("open");launcher.setAttribute("aria-expanded","false");launcher.focus()});
 }
 const language=$("#language");language?.addEventListener("change",e=>localizeAssistant(e.target.value));
 document.addEventListener("ak:languagechange",e=>localizeAssistant(e.detail?.lang||document.documentElement.lang));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
