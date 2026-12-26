"use strict";
document.documentElement.classList.add('js');
const $=q=>document.querySelector(q);
const $$=q=>Array.from(document.querySelectorAll(q));
$('#year').textContent=new Date().getFullYear();
const compact=matchMedia('(max-width: 960px)');
const tabs=$$('.page-nav button'), indexes=$$('.section-nav'), panels=$$('.page-panel');
const menu=$('.menu-switch');
const showMenu=open=>menu.setAttribute('aria-expanded',String(open));
const networks=$('.networks');
function placeNetworks(){
  const onMobileIntro=compact.matches && document.body.dataset.page==='about';
  if(onMobileIntro)$('#mobile-networks').append(networks);
  else $('#local-index').before(networks);
}
const placeIndex=()=>{
  placeNetworks();
  const dest=$(compact.matches?'#mobile-index':'#local-index');
  indexes.forEach(nav=>dest.append(nav));
  $('.page-nav').setAttribute('aria-orientation',compact.matches?'vertical':'horizontal');
  showMenu(false);
};
placeIndex();
compact.addEventListener('change',placeIndex);
menu.addEventListener('click',()=>showMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#navigation,.menu-switch'))showMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('#navigation,.menu-switch'))showMenu(false)});
let links=[];
function updateIndex(){
  if(!links.length)return;
  const pos=$('.masthead').offsetHeight+65;
  let current=links[0];
  for(const a of links)if($(a.hash).getBoundingClientRect().top<=pos)current=a;
  if(scrollY>0 && innerHeight+scrollY>=document.documentElement.scrollHeight-4)current=links.at(-1);
  for(const a of links){
    if(a===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
let pending=false;
addEventListener('scroll',()=>{
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{pending=false;updateIndex()});
},{passive:true});
function route(){
  const id=location.hash.slice(1);
  const target=document.getElementById(id==='under-review'?'manuscripts':id);
  const panel=target?.closest('.page-panel')||panels.find(p=>p.dataset.pagePanel===id)||
    (id==='main-content'?$('.page-panel:not([hidden])'):panels[0]);
  const page=panel.dataset.pagePanel;
  document.body.dataset.page=page;
  placeNetworks();
  $('footer a').href='#'+page;
  for(const el of panels){
    el.hidden=el!==panel;
    if(el.hidden)el.querySelectorAll('video').forEach(v=>{if(!v.paused)v.pause()});
  }
  for(const el of indexes)el.hidden=el.dataset.index!==page;
  for(const tab of tabs){
    const active=tab.dataset.page===page;
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
    if(active)menu.querySelector('span').textContent=tab.textContent;
  }
  links=$$('.section-nav:not([hidden]) a');
  if(compact.matches&&$('#navigation').contains(document.activeElement))menu.focus({preventScroll:true});
  showMenu(false);
  requestAnimationFrame(()=>{
    if(target&&target.closest('.page-panel')){
      target.scrollIntoView({block:'start'});
      if (!target.hasAttribute('tabindex'))target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
    else if(id==='main-content')$('#main-content').scrollIntoView({block:'start'});
    else window.scrollTo(0,0);
    updateIndex();
  });
}
function jump(fragment){
  if(location.hash===fragment)route();
  else location.hash=fragment;
}
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>jump('#'+tab.dataset.page));
  tab.addEventListener('keydown',e=>{
    const k=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(k))return;
    e.preventDefault();
    const n=k==='Home'?0:k==='End'?tabs.length-1:(i+(['ArrowRight','ArrowDown'].includes(k)?1:-1)+tabs.length)%tabs.length;
    tabs[n].focus();
    if(!compact.matches)tabs[n].click();
  });
});
for(const a of $$('a[href^="#"]')){
  a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.matches('.skip-link'))return;
    e.preventDefault();
    jump(a.hash);
  });
}
window.addEventListener('hashchange',route);
route();
const news=$('.news-toggle');
news.addEventListener('click',()=>{
 const expanded=news.getAttribute('aria-expanded')==='true';
 news.setAttribute('aria-expanded',String(!expanded));
 $('#news-list').classList.toggle('is-collapsed',expanded);
 $('.news-toggle-label').textContent=expanded?'Show all news':'Collapse news';
 updateIndex();
});
for(const figure of $$('.car-project-video')){
 const video=figure.querySelector('video');
 video.controls=false;
 figure.querySelector('.video-play-button').addEventListener('click',()=>{
   video.controls=true;
   figure.classList.add('has-played');
   video.play().catch(()=>{video.controls=true});
 });
 video.addEventListener('ended',()=>{video.controls=false;figure.classList.remove('has-played')});
}
const qrWrapper = document.querySelector(".social-shortcuts");
const qrPopover = document.getElementById("social-qr-popover");
const qrImage = document.getElementById("social-qr-image");
const qrLink = document.getElementById("social-qr-link");
const qrName = document.getElementById("social-qr-name");
const qrTriggers = [...document.querySelectorAll(".social-trigger[data-qr]")];
const qrInfo = {
  wechat: { label: "WeChat", src: "assets/wechat-qr.jpg", alt: "WeChat QR code" },
  douyin: { label: "Douyin", src: "assets/douyin-qr.jpg", alt: "Douyin QR code" },
  bilibili: { label: "Bilibili", src: "assets/bilibili-qr.png", alt: "Bilibili QR code" },
  xiaohongshu: { label: "Xiaohongshu", src: "assets/xiaohongshu-qr.jpg", alt: "Xiaohongshu QR code" }
};
let qrCloseTimer;
let qrOpenSource = "";
const hoverCapable = window.matchMedia ? window.matchMedia("(hover: hover)").matches : true;

const closeQr = () => {
  if (!qrPopover) return;
  qrOpenSource = "";
  qrPopover.classList.remove("is-visible");
  qrPopover.hidden = true;
  qrPopover.dataset.key = "";
  qrTriggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
};

const openQr = (trigger, source = "click") => {
  if (!qrPopover || !qrImage || !qrLink || !qrName) return;
  const item = qrInfo[trigger.dataset.qr];
  if (!item) return;
  clearTimeout(qrCloseTimer);
  qrImage.src = item.src;
  qrImage.loading = "eager";
  qrImage.decoding = "async";
  qrImage.alt = item.alt;
  qrLink.href = item.src;
  qrName.textContent = item.label;
  qrPopover.dataset.key = trigger.dataset.qr;
  qrOpenSource = source;
  qrPopover.hidden = false;
  qrTriggers.forEach((button) => button.setAttribute("aria-expanded", button === trigger ? "true" : "false"));
  qrPopover.classList.add("is-visible");
  if(compact.matches)qrPopover.scrollIntoView({block:'nearest'});
};

const scheduleQrClose = () => {
  clearTimeout(qrCloseTimer);
  qrCloseTimer = window.setTimeout(closeQr, 180);
};

qrTriggers.forEach((trigger) => {
  if (hoverCapable) trigger.addEventListener("pointerenter", () => openQr(trigger, "hover"));
  trigger.addEventListener("focus", () => openQr(trigger, "focus"));
  if (hoverCapable) trigger.addEventListener("pointerleave", scheduleQrClose);
  trigger.addEventListener("blur", scheduleQrClose);
  trigger.addEventListener("click", () => {
    if (qrPopover?.classList.contains("is-visible") && qrPopover.dataset.key === trigger.dataset.qr) {
      if (qrOpenSource === "click") closeQr();
      else { qrOpenSource = "click"; clearTimeout(qrCloseTimer); }
    } else openQr(trigger, "click");
  });
});

if (hoverCapable) {
  qrPopover?.addEventListener("pointerenter", () => clearTimeout(qrCloseTimer));
  qrPopover?.addEventListener("pointerleave", scheduleQrClose);
}
document.addEventListener("click", (event) => {
  if (qrWrapper && !qrWrapper.contains(event.target)) closeQr();
});

qrPopover.addEventListener('focusin',()=>clearTimeout(qrCloseTimer));
qrPopover.addEventListener('focusout',scheduleQrClose);
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 if(!qrPopover.hidden){
   const trigger=$('.social-trigger[aria-expanded=true]');
   trigger?.focus({preventScroll:true});
   closeQr();
 }else if(menu.getAttribute('aria-expanded')==='true'){
    showMenu(false);
    menu.focus();
 }
});

// A static point-cloud landscape and three alternative trajectories.
const sky=$('#trajectory');
const night=matchMedia('(prefers-color-scheme:dark)');
function draw(){
 const w=sky.clientWidth,h=sky.clientHeight;
 if(!w||!h)return;
 const scale=Math.min(devicePixelRatio||1,2);
 sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);
 const g=sky.getContext('2d');
 if(!g)return;
 g.scale(sky.width/360,sky.height/230);
 const purple=night.matches?'#c6a3ff':'#6735db';
 const lavender=night.matches?'#ae93fc':'#9268ef';
 const fade=t=>Math.max(0,Math.min(1,t));
 const point=(x,y,r,c,alpha=1)=>{
   g.fillStyle=c;g.globalAlpha=alpha;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 };
 for(let j=0;j<31;j++){
   const z=j/30;
   for(let i=-2;i<63;i++){
     const x=i*6+Math.sin(6*z)*8;
     const y=56+z*110+Math.sin(x*.029+z*4.2)*30+Math.sin(x*.017+z*2.3)*20+Math.cos(x*.021-z*3)*10;
     const a=fade((360-x)/32)*fade(x/70)*fade((225-y)/32);
     point(x,y,.84+z*.55,j%6===0?purple:lavender,a*(.23+.43*z));
   }
 }
 const paths=[
  ['M24 156 C105 157 121 95 185 96 S263 151 326 127',326,127,lavender,.7],
  ['M24 156 C105 157 125 97 187 95 S252 49 288 37',288,37,lavender,.7],
  ['M24 156 C105 157 120 95 185 96 C254 97 259 55 335 69',335,69,purple,1]
 ];
 paths.forEach(([d,x,y,c,a],i)=>{
   const path=new Path2D(d);
   g.lineCap='round';g.lineJoin='round';
   g.globalAlpha=.75;
   g.strokeStyle=night.matches?'#17161e':'#fdfdff';
   g.lineWidth=i===2?7:4;g.stroke(path);
   g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=i===2?3:1.75;g.stroke(path);
   point(x,y,11,c,.12);point(x,y,5,c,1);
 });
 point(185,96,8,purple);point(185,96,4.5,night.matches?'#17161e':'#fff');
}
new ResizeObserver(draw).observe(sky);
night.addEventListener('change',draw);
