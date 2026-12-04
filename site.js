/* NOVA PICTURES — dependency-free motion and interactions. */
(async()=>{
'use strict';
const cfg=window.NOVA_CONFIG||{};
// Toutes les URLs des vidéos sont gérées dans config.js.
const mediaLinks=cfg.video||{};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
// Skeletons: photos show an animated silhouette (styles.css) until they have loaded.
(()=>{const root=document.documentElement;root.classList.add('js-skeleton');
 const mark=img=>{if(img.complete){img.classList.toggle('is-loaded',img.naturalWidth>0);img.classList.toggle('is-failed',img.naturalWidth===0&&!!img.getAttribute('src'))}};
 document.querySelectorAll('img').forEach(mark);
 document.addEventListener('load',e=>{const t=e.target;if(t.tagName==='IMG'){t.classList.add('is-loaded');t.classList.remove('is-failed')}},true);
 document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'){t.classList.remove('is-loaded');t.classList.add('is-failed')}},true);
 // Images created later (portfolio, reviews, booking) or whose src changes.
 new MutationObserver(list=>{for(const m of list){if(m.type==='attributes'){const t=m.target;t.classList.remove('is-loaded','is-failed');mark(t);continue}
  for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='IMG')mark(n);else n.querySelectorAll?.('img').forEach(mark)}}})
 .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
})();

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const url=new URLSearchParams(location.search);
const toastText=$('#toast');let toastTimer;
function toast(msg){if(!toastText)return;toastText.textContent=msg;toastText.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastText.classList.remove('show'),4200)}
function announceSafe(msg){toast(msg)}
function lockBody(){document.body.classList.add('is-modal')}function unlockBody(){if(!$$('.reels-overlay,.media-modal,.sheet-modal,.booking-modal,.entry-gate,.ugc-glass-overlay').some(e=>!e.hidden))document.body.classList.remove('is-modal')}
let lastFocus=null;
let lastPointer=null;addEventListener('pointerdown',e=>{lastPointer={x:e.clientX,y:e.clientY,t:Date.now()}},{capture:true,passive:true});
const PANEL_SEL='.media-panel,.booking-box,.ugc-glass-panel,.sheet-panel';
function animatePanelIn(el){if(reduced)return;const panel=el.querySelector(PANEL_SEL);if(!panel?.animate)return;
 const r=panel.getBoundingClientRect();const from=lastPointer&&Date.now()-lastPointer.t<1500?lastPointer:{x:innerWidth/2,y:innerHeight*.75};
 const dx=(from.x-(r.left+r.width/2))*.4,dy=(from.y-(r.top+r.height/2))*.4;
 panel.animate([{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.82)`,filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:720,easing:'cubic-bezier(.22,1,.36,1)'});
 const bd=el.querySelector('.modal-backdrop,.ugc-glass-backdrop');bd?.animate?.([{opacity:0,backdropFilter:'blur(0px)'},{opacity:1}],{duration:520,easing:'ease-out'})}
function showModal(id){lastFocus=document.activeElement;const el=$(id);el.hidden=false;lockBody();animatePanelIn(el);requestAnimationFrame(()=>{const first=el.querySelector('button:not([disabled]),a[href]');first?.focus({preventScroll:true})})}
function hideModal(id){const el=$(id);el.hidden=true;unlockBody();lastFocus?.focus?.({preventScroll:true})}
function smoothTo(hash){$(hash)?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'})}
// The intro (index.html) stays the home page, but site.html opens directly: visitors from Google or a shared link land on the site, not on a blocking screen.
// Page entrance / logo shimmer, no artificial multi-second delay.
// Shared motion curve for scripted transitions (same as --ease in styles.css).
const EASE='cubic-bezier(.22,1,.36,1)';
const motion=(el,frames,opts)=>{if(reduced||!el?.animate)return;try{el.animate(frames,{easing:EASE,fill:'none',...opts})}catch(e){}};
// Scroll reveals: one IntersectionObserver, no scroll listeners. They start when the
// preloader lifts so the first section is not already played behind it.
const canReveal=!reduced&&'IntersectionObserver' in window;
if(canReveal)document.documentElement.classList.add('js-motion');
let revealsStarted=false;
function startReveals(){
 if(revealsStarted||!canReveal)return;revealsStarted=true;
 const observer=new IntersectionObserver(entries=>{let n=0;for(const e of entries){if(!e.isIntersecting)continue;const el=e.target;el.style.transitionDelay=`${Math.min(n++,3)*80}ms`;el.classList.add('in-view');observer.unobserve(el);setTimeout(()=>{el.style.transitionDelay=''},1200)}},{rootMargin:'0px 0px -8% 0px',threshold:.08});
 $$('.reveal').forEach(el=>observer.observe(el));
}
// ---------- HERO: premium motion ----------
(()=>{const hero=$('#top');if(!hero||reduced)return;document.documentElement.classList.add('hero-motion');
 // 1) Title: every word rises from an invisible line, one after another.
 const title=$('#heroTitle');let wi=0;
 const split=node=>{for(const child of [...node.childNodes]){
  if(child.nodeType===3){const parts=child.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
   for(const part of parts){if(!part)continue;if(/^\s+$/.test(part)){frag.append(part);continue}
    const w=document.createElement('span');w.className='hw';const i=document.createElement('span');i.className='hw-i';i.style.setProperty('--i',wi++);i.textContent=part;w.append(i);frag.append(w)}
   child.replaceWith(frag)}else if(child.nodeType===1)split(child)}};
 if(title)split(title);
 // 2) Video grows and rounds as you scroll (smoothed with a gentle lerp).
 const hv=$('.hero-video');let cur=0,target=0,raf=0;
 const measure=()=>{if(!hv)return;target=Math.max(0,Math.min(1,scrollY/(innerHeight*.55)));if(!raf)raf=requestAnimationFrame(step)};
 const step=()=>{raf=0;cur+=(target-cur)*.14;if(Math.abs(target-cur)<.0005)cur=target;
  hv.style.setProperty('--hv-scale',(0.9+cur*.1).toFixed(4));hv.style.setProperty('--hv-radius',(28-cur*16).toFixed(2)+'px');hv.style.setProperty('--hv-shift',((1-cur)*-24).toFixed(2)+'px');
  if(cur!==target)raf=requestAnimationFrame(step)};
 if(hv){addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);measure()}
 // 3) Buttons: magnetic pull toward the pointer + light sweep on hover.
 if(matchMedia('(hover: hover)').matches)$$('.hero-actions .button').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px'});
  b.addEventListener('pointerleave',()=>{b.style.translate='0 0'})});
 // 4) Soft blue glow follows the pointer slowly.
 if(matchMedia('(hover: hover)').matches)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');hero.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
})();
const fromIntro=url.has('entry');if(fromIntro)document.documentElement.classList.add('from-intro');
const pre=$('#sitePreloader');const go=()=>{pre.classList.add('gone');document.documentElement.classList.add('site-entered');startReveals()};
setTimeout(go,reduced?40:(fromIntro?480:730));window.addEventListener('load',()=>setTimeout(go,70),{once:true});
// Header: compact after the hero, hides while scrolling down, returns on scroll up.
const header=$('#siteHeader'),menuBtn=$('#menuToggle'),mobileNav=$('#mobileNav');
function setMenu(open){if(!menuBtn)return;menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');mobileNav.hidden=!open;if(open)header.classList.remove('is-hidden')}
menuBtn?.addEventListener('click',()=>setMenu(mobileNav.hidden));
mobileNav?.addEventListener('click',e=>{if(e.target.closest('a,button'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileNav&&!mobileNav.hidden){setMenu(false);menuBtn.focus()}});
if(header){let lastY=scrollY,ticking=false;
 addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const y=scrollY;header.classList.toggle('scrolled',y>12);if(mobileNav.hidden)header.classList.toggle('is-hidden',y>lastY&&y>240);lastY=y;ticking=false})},{passive:true});
 // Anchor clicks always reveal the header so the destination is not hidden under it.
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>header.classList.remove('is-hidden'),900)));
}
// Endless marquee only runs while it is on screen (saves CPU and battery on phones).
const marquee=$('#marqueeTrack');let marqueeWatch=null;if(marquee&&'IntersectionObserver' in window){marqueeWatch=new IntersectionObserver(es=>{const e=es[es.length-1];marquee.classList.toggle('is-offscreen',!e.isIntersecting)});marqueeWatch.observe(marquee.parentElement)}
// Active section in the navigation.
if('IntersectionObserver' in window){const links=$$('#desktopNav a,#mobileNav a');const ids=[...new Set(links.map(a=>a.getAttribute('href')))];
 const spy=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;const h='#'+e.target.id;links.forEach(a=>a.getAttribute('href')===h?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}},{rootMargin:'-45% 0px -50% 0px'});
 ['#top',...ids,'#contact'].forEach(h=>{const s=$(h);if(s)spy.observe(s)});
}
// SOUND — on by default. Browsers only allow sound after the visitor's first click / tap / key,
// so inline videos start muted; from that first interaction the MOST VISIBLE video plays with sound,
// the others stay muted (no cacophony). Opening the large player gives it the sound instead.
const sound={unlocked:false,enabled:true,areas:new Map()};
const soundBtn=document.getElementById('soundToggle');
const soundIO='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)sound.areas.set(e.target,e.isIntersecting?e.intersectionRect.width*e.intersectionRect.height:0);applySound()},{threshold:[0,.25,.5,.75,1]}):null;
function registerSound(v){if(!v||v.tagName!=='VIDEO')return;soundIO?.observe(v);v.addEventListener('play',applySound);v.addEventListener('pause',applySound)}
function applySound(){
 const modal=document.body.classList.contains('is-modal');let best=null,bestArea=0;
 for(const [v,a] of sound.areas){if(!v.isConnected){sound.areas.delete(v);continue}if(a>bestArea&&!v.paused&&a>=.35*v.offsetWidth*v.offsetHeight){best=v;bestArea=a}}
 for(const v of sound.areas.keys()){const on=sound.unlocked&&sound.enabled&&!modal&&v===best;v.muted=!on;if(on&&v.volume<.5)v.volume=.85}
 if(soundBtn){soundBtn.classList.toggle('is-visible',!!best&&!modal);const on=sound.unlocked&&sound.enabled;soundBtn.classList.toggle('is-on',on);soundBtn.setAttribute('aria-pressed',String(on));soundBtn.setAttribute('aria-label',on?'Couper le son':'Activer le son')}
}
const unlockSound=e=>{if(e?.target?.closest?.('#soundToggle'))return;['pointerup','keydown','touchend'].forEach(t=>document.removeEventListener(t,unlockSound,true));sound.unlocked=true;applySound()};
['pointerup','keydown','touchend'].forEach(t=>document.addEventListener(t,unlockSound,true));
soundBtn?.addEventListener('click',()=>{if(!sound.unlocked){sound.unlocked=true;sound.enabled=true}else sound.enabled=!sound.enabled;applySound()});
new MutationObserver(applySound).observe(document.body,{attributes:true,attributeFilter:['class']});
// Cards that play their video silently inside the frame (reels, client stories).
// MP4 files → <video> muted loop; YouTube / Vimeo → muted background player; anything else keeps the photo.
// Missing files are remembered so they are not requested again; the photo simply stays.
const missingVideos=new Set();
const lowPower=reduced||!!navigator.connection?.saveData;
function mountCardVideo(host,link,{autoplay=true,sound=true,canPlay=()=>true}={}){
 if(!host||lowPower||!window.NOVA_VIDEO)return null;
 host.querySelectorAll(':scope > .card-loop').forEach(x=>x.remove());host.classList.remove('has-loop');
 const info=NOVA_VIDEO.parse(link,{muted:true});
 const anchor=host.querySelector(':scope > img');
 const place=el=>{el.classList.add('card-loop');el.setAttribute('aria-hidden','true');el.tabIndex=-1;anchor?anchor.after(el):host.prepend(el);return el};
 if(info.kind==='file'){
  if(missingVideos.has(info.src))return null;
  const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='metadata';
  v.setAttribute('muted','');v.setAttribute('playsinline','');
  v.addEventListener('loadeddata',()=>{host.classList.add('has-loop');if(!autoplay&&v.currentTime<.05)v.currentTime=.1});
  v.addEventListener('error',()=>{missingVideos.add(info.src);host.classList.remove('has-loop');v.remove()});
  v.src=info.src;place(v);if(sound)registerSound(v);
  if(autoplay)watchVisible(host,on=>on&&canPlay()?v.play().catch(()=>{}):v.pause());
  return v;
 }
 if(info.kind==='embed'&&(info.provider==='youtube'||info.provider==='vimeo')&&autoplay){
  let src=info.src;
  if(info.provider==='youtube'){const id=(src.match(/embed\/([\w-]+)/)||[])[1];src+='&controls=0&disablekb=1&fs=0&iv_load_policy=3'}
  else src+='&background=1&loop=1';
  const f=document.createElement('iframe');f.src=src;f.allow='autoplay; encrypted-media';f.title='';f.loading='lazy';
  f.addEventListener('load',()=>host.classList.add('has-loop'));place(f);return f;
 }
 return null;
}
function watchVisible(el,cb){if(!('IntersectionObserver' in window)){cb(true);return}
 const o=new IntersectionObserver(es=>{const e=es[es.length-1];if(!el.isConnected){o.disconnect();return}cb(e.isIntersecting)},{threshold:.25});o.observe(el)}
// File source fallback: displays source artwork, never pretends an absent media file played.
let mediaLoad;
function openMedia(src,poster,label,vertical=false,startAt=0){
 mediaLoad?.abort();mediaLoad=new AbortController();
 const m=$('#mediaModal'),img=$('#mediaPoster'),video=$('#mediaVideo');
 const aud=$('#mediaAudio');aud.pause();aud.removeAttribute('src');aud.load();$('#audioReviewPanel').hidden=true;$('#textReviewPanel').hidden=true;$('#mediaScreen').hidden=false;$('#mediaScreen').classList.toggle('is-vertical',vertical);
 $('#mediaHeading').textContent=label||'NOVA PICTURES';$('#mediaHint').textContent='';if(poster){img.src=poster;img.hidden=false}else{img.removeAttribute('src');img.hidden=true}video.hidden=true;video.pause();video.removeAttribute('src');video.load();
 $$('#mediaScreen iframe,#mediaScreen .reel-yt-shield,#mediaScreen .yt-cover').forEach(f=>f.remove());$('#mediaScreen').classList.remove('has-embed');
 const info=window.NOVA_VIDEO?NOVA_VIDEO.parse(src):{kind:src?'file':'none',src};
 if(info.kind==='embed'){img.hidden=true;video.hidden=true;$('#mediaScreen').classList.add('has-embed');$('#mediaScreen').classList.toggle('is-vertical',vertical||info.vertical);mountCleanEmbed($('#mediaScreen'),info,label,true);src=''}
 showModal('#mediaModal');
 if(src){
  const events={once:true,signal:mediaLoad.signal};
  video.addEventListener('playing',()=>{img.hidden=true},events);
  video.addEventListener('error',()=>{video.hidden=true;img.hidden=!poster;$('#mediaHint').textContent='Vidéo indisponible pour le moment.'},events);
  if(poster)video.poster=poster;else video.removeAttribute('poster');
  video.hidden=false;
  video.src=src;
  video.muted=false;
  if(video.volume===0)video.volume=1;
  if(Number.isFinite(startAt)&&startAt>0)video.currentTime=startAt;
  video.play().catch(()=>{});
 }
}
$$('.media-trigger').forEach(b=>b.addEventListener('click',()=>{
 const hero=b.classList.contains('hero-video');
 const preview=hero?b.querySelector('.hero-loop'):null;
 preview?.pause();
 openMedia(hero?(mediaLinks.showreel??b.dataset.video):b.dataset.video,hero?(mediaLinks.showreelPoster||b.dataset.poster):b.dataset.poster,b.dataset.title,false,preview?.currentTime??0);
}));
const productionGrid=$('#productionGrid');
if(productionGrid&&window.NOVA_VIDEO){
 const projects=Array.isArray(mediaLinks.production)?mediaLinks.production:[];
 const entries=[];
 const filters=$('#productionFilters');
 const nav=$('#productionNav');
 const prev=$('#productionPrev'),next=$('#productionNext'),count=$('#productionCount');
 const mountPreview=preview=>mountCardVideo(preview,preview.dataset.video,{autoplay:false});
 const observer='IntersectionObserver' in window?new IntersectionObserver(items=>{
  for(const item of items){
   if(!item.isIntersecting)continue;
   observer.unobserve(item.target);
   mountPreview(item.target);
  }
 },{rootMargin:'0px 120px'}):null;
 for(const project of projects){
  if(!project||typeof project.title!=='string'||!project.title.trim()||typeof project.video!=='string')continue;
  const info=NOVA_VIDEO.parse(project.video);
  if(info.kind!=='file'&&info.kind!=='embed')continue;
  const title=project.title.trim();
  const category=typeof project.category==='string'?project.category.trim():'';
  const item=document.createElement('li');
  const button=document.createElement('button');
  button.type='button';
  button.className='production-card';
  button.setAttribute('aria-label','Voir la vidéo '+title);
  const preview=document.createElement('span');
  preview.className='production-preview';
  const play=document.createElement('span');
  play.className='production-play';
  play.setAttribute('aria-hidden','true');
  play.textContent='▶';
  preview.append(play);
  if(info.kind==='file')preview.dataset.video=info.src;
  const ytId=info.kind==='embed'&&info.provider==='youtube'?(info.src.match(/embed\/([\w-]+)/)||[])[1]:'';
  if(project.poster||info.poster){const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.className='production-thumb';img.src=project.poster||info.poster;preview.prepend(img)}
  else if(ytId){const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.className='production-thumb';img.addEventListener('error',()=>{if(!img.src.includes('mqdefault'))img.src='https://i.ytimg.com/vi/'+ytId+'/mqdefault.jpg'},{once:false});img.src='https://i.ytimg.com/vi/'+ytId+'/maxresdefault.jpg';img.addEventListener('load',()=>{if(img.naturalWidth<=120&&!img.src.includes('mqdefault'))img.src='https://i.ytimg.com/vi/'+ytId+'/mqdefault.jpg'});preview.prepend(img);button.dataset.yt=ytId}
  const format=project.vertical===true?'vertical':'horizontal';item.dataset.format=format;
  const caption=document.createElement('span');
  caption.className='production-caption';
  const heading=document.createElement('strong');
  heading.textContent=title;
  caption.append(heading);
  if(category){
   const label=document.createElement('small');
   label.textContent=category;
   caption.prepend(label);
  }
  button.append(preview,caption);
  button.addEventListener('click',()=>openMedia(info.kind==='file'?info.src:project.video,project.poster||'',button.dataset.title||title,project.vertical===true));
  item.append(button);
  productionGrid.append(item);
  entries.push({item,category,format});
  if(preview.dataset.video){
   if(observer)observer.observe(preview);
   else if(entries.length<=3)mountPreview(preview);
  }
 }
 // Real YouTube titles, cached in the browser so they are fetched only once.
 const ytTitle=async button=>{const id=button.dataset.yt;if(!id||button.dataset.title)return;let t='';try{t=localStorage.getItem('nova-yt-'+id)||''}catch(_){}
  if(!t){try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok){t=String((await r.json()).title||'').trim();try{if(t)localStorage.setItem('nova-yt-'+id,t)}catch(_){}}}catch(_){}}
  if(!t)return;button.dataset.title=t;const h=button.querySelector('.production-caption strong');if(h)h.textContent=t;button.setAttribute('aria-label','Voir la vidéo '+t)};
 const ytWatch='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;ytWatch.unobserve(e.target);ytTitle(e.target)}},{root:productionGrid,rootMargin:'0px 800px'}):null;
 productionGrid.querySelectorAll('.production-card[data-yt]').forEach(b=>ytWatch?ytWatch.observe(b):ytTitle(b));
 const visibleCards=()=>entries.filter(entry=>!entry.item.hidden);
 const progress=document.createElement('div');progress.className='production-progress';progress.setAttribute('aria-hidden','true');progress.append(document.createElement('span'));productionGrid.after(progress);
 const updateNav=()=>{
  const max=productionGrid.scrollWidth-productionGrid.clientWidth,x=productionGrid.scrollLeft;
  nav.hidden=max<=2;progress.hidden=max<=2;
  prev.disabled=x<=2;
  next.disabled=x>=max-2;
  productionGrid.classList.toggle('fade-start',x>4);productionGrid.classList.toggle('fade-end',x<max-4);
  const ratio=productionGrid.clientWidth/Math.max(1,productionGrid.scrollWidth);
  progress.firstChild.style.width=(ratio*100)+'%';progress.firstChild.style.transform='translateX('+(max>0?(x/max)*(1-ratio)/ratio*100:0)+'%)';
 };
 let curCat=null,curFmt='';
 const updateFilter=category=>{
  curCat=category;let visible=0;
  for(const entry of entries){
   entry.item.hidden=(category!==null&&entry.category!==category)||(!!curFmt&&entry.format!==curFmt);
   if(!entry.item.hidden)visible++;
  }
  productionGrid.scrollTo({left:0,behavior:'instant'});
  count.textContent=(curCat===null&&!curFmt)?'+100 projets':visible+' projet'+(visible===1?'':'s');
  updateNav();
  visibleCards().forEach(({item},i)=>motion(item,[{opacity:0,translate:'0 18px',scale:.97},{opacity:1,translate:'0 0',scale:1}],{duration:620,delay:Math.min(i,6)*70}));
 };
 const fmtBtns=$$('#productionFormat [data-format]');
 if(new Set(entries.map(e=>e.format)).size>1){$('#productionFormat').hidden=false;$('#productionFilterBar').hidden=false}
 fmtBtns.forEach(b=>b.addEventListener('click',()=>{curFmt=b.dataset.format;fmtBtns.forEach(x=>{const on=x===b;x.classList.toggle('is-active',on);x.setAttribute('aria-pressed',String(on))});updateFilter(curCat)}));
 const categories=[...new Set(entries.map(entry=>entry.category).filter(Boolean))];
 if(categories.length>1){
  for(const category of categories){
   const option=document.createElement('option');
   option.value=category;
   option.textContent=category;
   filters.append(option);
  }
  filters.addEventListener('change',()=>updateFilter(filters.value||null));
  $('#productionFilterBar').hidden=false;
 }
 const cardOffsets=()=>{const left=productionGrid.getBoundingClientRect().left;return visibleCards().map(({item})=>item.getBoundingClientRect().left-left+productionGrid.scrollLeft)};
 let glideId=0;
 const glideTo=to=>{
  const from=productionGrid.scrollLeft,max=productionGrid.scrollWidth-productionGrid.clientWidth;to=Math.max(0,Math.min(max,to));
  const id=++glideId;
  if(reduced||Math.abs(to-from)<2){productionGrid.scrollLeft=to;productionGrid.classList.remove('is-gliding');return}
  const dur=Math.min(1000,480+Math.abs(to-from)*.35),t0=performance.now(),ease=t=>1-Math.pow(1-t,4);
  productionGrid.classList.add('is-gliding');
  const step=now=>{if(id!==glideId)return;const k=Math.min(1,(now-t0)/dur);productionGrid.scrollLeft=from+(to-from)*ease(k);if(k<1)requestAnimationFrame(step);else productionGrid.classList.remove('is-gliding')};
  requestAnimationFrame(step);
 };
 const scrollProduction=direction=>{
  const offsets=cardOffsets(),current=productionGrid.scrollLeft;
  const destination=direction>0?offsets.find(offset=>offset>current+4):offsets.findLast(offset=>offset<current-4);
  if(destination!==undefined)glideTo(destination);
 };
 // Mouse drag: the row follows the pointer, keeps its momentum, then settles on the nearest card.
 let drag=null,justDragged=false;
 productionGrid.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;glideId++;drag={x:e.clientX,left:productionGrid.scrollLeft,moved:false,v:0,lx:e.clientX,lt:performance.now()}});
 window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(!drag.moved&&Math.abs(dx)<6)return;
  if(!drag.moved){drag.moved=true;productionGrid.classList.add('is-gliding','is-dragging')}
  productionGrid.scrollLeft=drag.left-dx;const now=performance.now();drag.v=.8*drag.v+.2*((e.clientX-drag.lx)/Math.max(1,now-drag.lt));drag.lx=e.clientX;drag.lt=now});
 window.addEventListener('pointerup',()=>{if(!drag)return;const d=drag;drag=null;productionGrid.classList.remove('is-dragging');
  if(!d.moved){productionGrid.classList.remove('is-gliding');return}
  justDragged=true;setTimeout(()=>{justDragged=false},0);
  const target=productionGrid.scrollLeft-d.v*320,offsets=cardOffsets();
  const nearest=offsets.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a,offsets[0]??target);glideTo(nearest)});
 productionGrid.addEventListener('click',e=>{if(justDragged){e.preventDefault();e.stopPropagation()}},true);
 productionGrid.addEventListener('dragstart',e=>e.preventDefault());
 productionGrid.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();scrollProduction(e.key==='ArrowRight'?1:-1)}});
 // Hover a card (mouse): its preview plays; leave: it pauses.
 productionGrid.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const v=e.target.closest('.production-card')?.querySelector('video.card-loop');if(v&&v.paused)v.play().catch(()=>{})});
 productionGrid.addEventListener('pointerout',e=>{const card=e.target.closest('.production-card');if(!card||card.contains(e.relatedTarget))return;card.querySelector('video.card-loop')?.pause()});
 // First time the section shows up, the cards arrive one after another.
 if('IntersectionObserver' in window&&!reduced){const first=new IntersectionObserver(es=>{if(!es.some(x=>x.isIntersecting))return;first.disconnect();visibleCards().slice(0,4).forEach(({item},i)=>motion(item,[{opacity:0,translate:'40px 0',scale:.96},{opacity:1,translate:'0 0',scale:1}],{duration:800,delay:i*90}))},{threshold:.2});first.observe(productionGrid)}
 prev.addEventListener('click',()=>scrollProduction(-1));
 next.addEventListener('click',()=>scrollProduction(1));
 productionGrid.addEventListener('scroll',updateNav,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(updateNav).observe(productionGrid);
 else window.addEventListener('resize',updateNav);
 $('#productionEmpty').hidden=entries.length>0;
 count.hidden=entries.length===0;
 updateFilter(null);
}
// Hero: the showreel plays silently in a loop inside its frame (MP4 files only).
// A click still opens it large, with sound. Skipped for "reduce motion" and data-saver visitors.
(()=>{const btn=$('.hero-video');if(!btn||!window.NOVA_VIDEO)return;
 const info=NOVA_VIDEO.parse(mediaLinks.showreel ?? btn.dataset.video);
 if(mediaLinks.showreelPoster||info.poster){
  const image=new Image();image.alt='';image.decoding='async';image.src=mediaLinks.showreelPoster||info.poster;btn.prepend(image);
 }
 if(info.kind!=='file')return;const still=reduced||!!navigator.connection?.saveData;
 const v=document.createElement('video');v.className='hero-loop';v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';
 v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.tabIndex=-1;
 v.addEventListener('playing',()=>btn.classList.add('is-playing'));v.addEventListener('loadeddata',()=>{btn.classList.add('is-playing');if(still&&v.currentTime<.05)v.currentTime=.1});if(still){v.autoplay=false;v.preload='metadata'}v.addEventListener('error',()=>{btn.classList.remove('is-playing');v.remove()});
 v.src=info.src;btn.insertBefore(v,btn.querySelector('.media-play'));
 let visible=true;
 const tryPlay=()=>{if(!still&&visible&&$('#mediaModal').hidden)v.play().catch(()=>{})};
 // Only plays while visible: saves battery and data on phones.
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;if(visible)tryPlay();else v.pause()},{threshold:.15}).observe(btn);else tryPlay();
 new MutationObserver(()=>{if($('#mediaModal').hidden)tryPlay();else v.pause()}).observe($('#mediaModal'),{attributes:true,attributeFilter:['hidden']});
})();
function closeMedia(){mediaLoad?.abort();$$('#mediaScreen iframe,#mediaScreen .reel-yt-shield,#mediaScreen .yt-cover').forEach(f=>f.remove());$('#mediaScreen').classList.remove('has-embed');const v=$('#mediaVideo'),a=$('#mediaAudio');v.pause();v.removeAttribute('src');v.load();a.pause();a.removeAttribute('src');a.load();hideModal('#mediaModal')}
$('#mediaClose').addEventListener('click',closeMedia);
// Social contact, no invented number.
// WhatsApp: one or several numbers (config.js → whatsapp). With several, a small chooser opens.
const waNumbers=(Array.isArray(cfg.whatsapp)&&cfg.whatsapp.length?cfg.whatsapp:[{number:cfg.whatsappNumber}]).map(x=>({label:String(x?.label||'').trim(),number:String(x?.number||'').replace(/\D/g,'')})).filter(x=>x.number.length>=8);
const waPretty=n=>n.length===11&&n.startsWith('216')?`+216 ${n.slice(3,5)} ${n.slice(5,8)} ${n.slice(8)}`:'+'+n;
const waLink=(n,text)=>`https://wa.me/${n}?text=${encodeURIComponent(text)}`;
// Fallback links (booking / review not sent): one link per number.
const waFallbackLinks=(text,make)=>waNumbers.forEach(w=>make(waLink(w.number,text),waNumbers.length>1?`Envoyer sur WhatsApp (${w.label||waPretty(w.number)})`:'Envoyer sur WhatsApp'));
let waLastFocus=null;
function closeWaChooser(){const box=$('#waChooser');if(!box||box.hidden)return;box.classList.remove('is-open');setTimeout(()=>{box.hidden=true},reduced?0:220);waLastFocus?.focus?.()}
function showWaChooser(text){waLastFocus=document.activeElement;let box=$('#waChooser');
 if(!box){box=document.createElement('div');box.id='waChooser';box.className='wa-chooser';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','waChooserTitle');
  box.innerHTML='<div class="wa-chooser-backdrop" data-wa-close></div><div class="wa-chooser-card"><button class="wa-chooser-close" type="button" aria-label="Fermer" data-wa-close>×</button><strong id="waChooserTitle">Écris-nous sur WhatsApp</strong><span class="wa-chooser-sub">Choisis un numéro</span><div class="wa-chooser-list"></div></div>';
  document.body.append(box);box.addEventListener('click',e=>{if(e.target.closest('[data-wa-close]')||e.target.closest('a'))closeWaChooser()});
  box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeWaChooser()}})}
 const list=box.querySelector('.wa-chooser-list');list.replaceChildren(...waNumbers.map(w=>{const a=document.createElement('a');a.className='wa-chooser-option';a.href=waLink(w.number,text);a.target='_blank';a.rel='noopener noreferrer';
  const name=document.createElement('strong');name.textContent=w.label||waPretty(w.number);a.append(name);if(w.label){const num=document.createElement('small');num.textContent=waPretty(w.number);a.append(num)}return a}));
 box.hidden=false;requestAnimationFrame(()=>box.classList.add('is-open'));list.querySelector('a')?.focus()}
// « Laisser un avis Google » button (Avis clients), only when config.googleReviewUrl is a real Google link.
(()=>{const u=String(cfg.googleReviewUrl||'').trim(),box=$('.voices-actions');if(!box||!/^https:\/\/(g\.page|search\.google\.com|www\.google\.[a-z.]+|maps\.app\.goo\.gl|g\.co)\//i.test(u))return;
 const a=document.createElement('a');a.className='voices-google';a.href=u;a.target='_blank';a.rel='noopener noreferrer';
 a.innerHTML='<span class="voices-google-stars" aria-hidden="true">★★★★★</span><span>Laisser un avis sur Google</span>';box.append(a)})();
function openWhatsApp(){if(!waNumbers.length){openBooking();return}const text='Bonjour NOVA PICTURES, je voudrais discuter de mon projet de production vidéo.';
 if(waNumbers.length===1){window.open(waLink(waNumbers[0].number,text),'_blank','noopener,noreferrer');return}showWaChooser(text)}
$('#whatsappButton').addEventListener('click',openWhatsApp);
$$('[data-whatsapp]').forEach(b=>b.addEventListener('click',openWhatsApp));
// Footer: real links only. Empty social/email entries are hidden instead of pointing to "#".
const social=cfg.social||{};
$$('.site-footer [data-social]').forEach(a=>{const u=String(social[a.dataset.social]||'').trim();if(/^https:\/\//i.test(u))a.href=u;else a.remove()});
if(!$('.footer-socials a'))$('#footerSocialCol')?.remove();
const mailLink=$('[data-contact-email]');if(mailLink&&cfg.contactEmail){mailLink.href='mailto:'+cfg.contactEmail;mailLink.textContent=cfg.contactEmail;mailLink.hidden=false}
const yearEl=$('#footerYear');if(yearEl)yearEl.textContent=String(new Date().getFullYear());
// Floating WhatsApp: visible on the whole page, only steps aside while the footer is on screen.
const waFloat=$('#waFloat'),siteFooter=$('.site-footer');
if(waFloat){waFloat.classList.add('is-visible');
 if(siteFooter&&'IntersectionObserver' in window)new IntersectionObserver(es=>{const e=es[es.length-1];waFloat.classList.toggle('is-visible',!e.isIntersecting)},{threshold:0,rootMargin:'0px 0px -35% 0px'}).observe(siteFooter);
}
// UGC PORTFOLIO — glass-modal with separate sex and age filters, name-only portraits.
const ugc=window.NOVA_UGC||[];
let sex='tous',age='tous',selectedIndex=0,filtered=ugc,gridLimit=36;
const deck=$('#ugcDeck'),ugcModal=$('#ugcModal'),grid=$('#ugcProfileGrid');
function openUGC(){gridLimit=36;applyUGCFilters();showModal('#ugcModal')}
function closeUGC(){hideModal('#ugcModal')}
$('#ugcOpen').addEventListener('click',openUGC);
$('#ugcOpenVisual').addEventListener('click',openUGC);
$('#ugcClose').addEventListener('click',closeUGC);
$('#ugcGlassDone').addEventListener('click',closeUGC);
$('#ugcModalBackdrop').addEventListener('click',closeUGC);
function renderUGCGrid(){
 grid.replaceChildren();let count=Math.min(gridLimit,filtered.length);
 for(let i=0;i<count;i++){
  const p=filtered[i];const card=document.createElement('button');card.type='button';card.className='ugc-profile'+(i===selectedIndex?' is-current':'');card.style.setProperty('--i',String(Math.min(i,18)));card.setAttribute('aria-label',`Sélectionner ${p.name}`);card.setAttribute('aria-pressed',String(i===selectedIndex));
  const img=new Image();img.loading='lazy';img.decoding='async';img.src=p.file;img.alt='';const label=document.createElement('span');label.textContent=p.name;card.append(img,label);
  card.addEventListener('click',()=>{
   if(selectedIndex!==i){selectedIndex=i;renderDeck('fade');updateUGCSelected()}
   if(matchMedia('(max-width: 650px)').matches){
    deck.focus({preventScroll:true});
    $('.ugc-glass-content',ugcModal).scrollTo({top:0,behavior:reduced?'instant':'smooth'});
   }
  });grid.append(card);
 }
 $('#ugcLoadMore').hidden=gridLimit>=filtered.length;
}
function updateUGCSelected(){
 $$('.ugc-profile',grid).forEach((el,i)=>{const active=i===selectedIndex;el.classList.toggle('is-current',active);el.setAttribute('aria-pressed',String(active))});
}
// Pose of a deck card at a given distance from the front (mirrors the CSS variables below).
function deckPose(d){const a=Math.abs(d);return{transform:`translate3d(${d*30}px,${a*6}px,${-a*90}px) rotate(${d*8}deg) scale(${1-a*.047})`,opacity:a>2?0:1-a*.17}}
// dir: number = slide from the previous positions; 'fade' = cross-fade (jump, filter).
// UGC deck: cards are created once per profile and REUSED; moving only changes their slot,
// so they glide (CSS transitions on the slot variables) without reloading photos.
const deckCards=new Map();
function setDeckSlot(card,delta,visible=true){
 const a=Math.abs(delta);
 card.style.setProperty('--shift-x',`${delta*30}px`);card.style.setProperty('--shift-y',`${a*6}px`);
 card.style.setProperty('--depth',`${-a*90}px`);card.style.setProperty('--rotate',`${delta*8}deg`);
 card.style.setProperty('--scale',String(1-a*.047));card.style.setProperty('--visible',String(visible?Math.max(0,1-a*.17):0));
 card.style.setProperty('--z',String(10-a));card.style.setProperty('--pointer',!visible||a>1?'none':'auto');
}
function deckCardFor(item){
 let card=deckCards.get(item.id);if(card)return card;
 card=document.createElement('button');card.type='button';card.className='ugc-card';card.dataset.id=item.id;
 const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.src=item.file;card.append(img);
 card.addEventListener('click',()=>{const n=filtered.length,i=filtered.findIndex(x=>x.id===item.id);if(i<0||i===selectedIndex)return;let d=(i-selectedIndex+n)%n;if(d>n/2)d-=n;
  selectedIndex=i;renderDeck(Math.sign(d));if(selectedIndex>=gridLimit){gridLimit=Math.ceil((selectedIndex+1)/36)*36;renderUGCGrid()}else updateUGCSelected()});
 deckCards.set(item.id,card);return card;
}
function renderDeck(dir){
 if(!filtered.length){deckCards.clear();deck.textContent='Aucun profil pour ces filtres';$('#ugcPagination').textContent='0 / 0';$('#ugcCategory').textContent='';$('#ugcFilterCount').textContent='0 profils';return}
 const n=filtered.length,c=filtered[selectedIndex];
 if(dir==='fade'||typeof dir!=='number'){for(const el of deck.querySelectorAll('.ugc-card'))el.remove();deckCards.clear();deck.textContent='';if(dir==='fade')motion(deck,[{opacity:0},{opacity:1}],{duration:420})}
 const wanted=new Map();
 for(let delta=-2;delta<=2;delta++){
  if(n<5&&Math.abs(delta)>Math.floor(n/2))continue;
  const item=filtered[(selectedIndex+delta+n)%n];if(wanted.has(item.id))continue;wanted.set(item.id,{item,delta});
 }
 // Cards leaving the fan slide out on the far side and are removed afterwards.
 for(const [id,card] of deckCards){if(wanted.has(id))continue;const d=Number(card.dataset.delta)||0;setDeckSlot(card,d>=0?3:-3,false);card.classList.remove('is-front');card.querySelector('.ugc-card-name')?.remove();deckCards.delete(id);setTimeout(()=>card.remove(),700)}
 for(const {item,delta} of wanted.values()){
  const isNew=!deckCards.has(item.id),card=deckCardFor(item);
  if(isNew){setDeckSlot(card,typeof dir==='number'&&dir?delta+dir:delta,!(typeof dir==='number'&&dir));deck.append(card);if(typeof dir==='number'&&dir)void card.offsetWidth}
  card.dataset.delta=String(delta);setDeckSlot(card,delta,true);
  const img=card.querySelector('img');if(delta===0&&img.loading!=='eager')img.loading='eager';
  card.classList.toggle('is-front',delta===0);
  card.setAttribute('aria-label',delta===0?`Profil sélectionné : ${item.name}`:`Sélectionner ${item.name}`);
  let name=card.querySelector('.ugc-card-name');
  if(delta===0&&!name){name=document.createElement('strong');name.className='ugc-card-name';name.textContent=item.name;card.append(name)}
  if(delta!==0&&name)name.remove();
 }
 $('#ugcPagination').textContent=`${String(selectedIndex+1).padStart(3,'0')} / ${String(n).padStart(3,'0')}`;
 $('#ugcDisplayIndex').textContent=String(selectedIndex+1).padStart(3,'0');
 $('#ugcCategory').textContent=c.name;
 $('#ugcFilterCount').textContent=`${n} profils`;
}
function applyUGCFilters(){
 filtered=ugc.filter(p=>(sex==='tous'||p.group.startsWith(sex==='hommes'?'homme':'femme'))&&(age==='tous'||p.group.includes(age==='jeunes'?'jeune':'adulte')));
 selectedIndex=0;gridLimit=36;renderDeck('fade');renderUGCGrid();
}
function moveDeck(d){if(!filtered.length)return;selectedIndex=(selectedIndex+d+filtered.length)%filtered.length;renderDeck(d);if(selectedIndex>=gridLimit){gridLimit=Math.ceil((selectedIndex+1)/36)*36;renderUGCGrid()}else updateUGCSelected()}
$('#ugcPrev').addEventListener('click',()=>moveDeck(-1));$('#ugcNext').addEventListener('click',()=>moveDeck(1));
$$('[data-sex]').forEach(b=>b.addEventListener('click',()=>{sex=b.dataset.sex;$$('[data-sex]').forEach(x=>{const active=x===b;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active))});applyUGCFilters()}));
$$('[data-age]').forEach(b=>b.addEventListener('click',()=>{age=b.dataset.age;$$('[data-age]').forEach(x=>{const active=x===b;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active))});applyUGCFilters()}));
$('#ugcLoadMore').addEventListener('click',()=>{gridLimit+=36;renderUGCGrid()});
let deckStart=0;deck.addEventListener('pointerdown',e=>{deckStart=e.clientX});deck.addEventListener('pointerup',e=>{const d=e.clientX-deckStart;if(Math.abs(d)>45){e.preventDefault();moveDeck(d<0?1:-1);deck.dataset.swiped='1'}});
deck.addEventListener('click',e=>{if(deck.dataset.swiped){e.stopImmediatePropagation();deck.dataset.swiped=''}},true);
deck.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveDeck(e.key==='ArrowRight'?1:-1)}});
applyUGCFilters();
(()=>{const art=$('#ugcOpenVisual');if(!art||reduced||ugc.length<6)return;
 const imgs=$$('img',art);let pool=ugc.map(p=>p.file).filter(f=>!imgs.some(i=>i.getAttribute('src')===f));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 let cursor=0,timer=0,visible=false;
 const swap=(img,src,delay)=>setTimeout(()=>{const pre=new Image();pre.decoding='async';pre.src=src;
  const go=()=>{img.classList.add('is-swapping');setTimeout(()=>{img.src=src;img.classList.remove('is-swapping')},430)};
  (pre.decode?pre.decode():Promise.resolve()).then(go,go)},delay);
 const cycle=()=>{if(!visible||document.hidden||art.matches(':hover'))return;[1,0,2].forEach((k,n)=>{const src=pool[cursor++%pool.length];swap(imgs[k],src,n*160)})};
 const start=()=>{if(!timer)timer=setInterval(cycle,3400)},stop=()=>{clearInterval(timer);timer=0};
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;visible?start():stop()},{threshold:.3}).observe(art);
})();
// Prices: adapted from user-supplied Pricing-card-main/script.js, original preserved in source-pricing/.
const toggle=$('#billingToggle');toggle?.addEventListener('change',()=>{const yearly=toggle.checked;$$('.amount').forEach(e=>{const next=e.dataset[yearly?'yearly':'monthly'];e.animate?.([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:330,easing:'cubic-bezier(.22,1,.36,1)'});e.textContent=next});$$('.period').forEach(e=>e.textContent=yearly?'/year':'/month');$('#monthlyLabel').classList.toggle('active',!yearly);$('#yearlyLabel').classList.toggle('active',yearly)});
// Client stories: native video/image/audio/text states. Only real media files play.
// Client stories: built from config.js → video.reviews (one line per video, add or remove freely). Videos only, no photos.
const reviewSource=Array.isArray(mediaLinks.reviews)?mediaLinks.reviews:Object.entries(mediaLinks.reviews||{}).map(([k,v])=>({name:k.charAt(0).toUpperCase()+k.slice(1),video:v}));
const reviews=reviewSource.filter(x=>x&&String(x.video||'').trim()).map(x=>({name:String(x.name||'Client').trim(),sub:String(x.role||'Client NOVA').trim(),kind:'video',poster:String(x.poster||window.NOVA_VIDEO?.parse(x.video).poster||'').trim(),src:String(x.video).trim()}));
if(String(mediaLinks.reviewAudio||'').trim())reviews.push({name:'Avis audio',sub:'Audio review',kind:'audio',poster:'',src:String(mediaLinks.reviewAudio).trim()});
for(const w of (Array.isArray(cfg.writtenReviews)?cfg.writtenReviews:[])){
 const text=String(w?.text||'').trim(),name=String(w?.name||'').trim();if(!text||!name)continue;
 const rating=Math.max(0,Math.min(5,Math.round(Number(w.rating)||0)));
 reviews.push({name,sub:String(w.brand||'').trim()||'Client NOVA',kind:'text',poster:'',src:'',quote:text,rating});
}
let reviewIndex=0;
const voiceCards=$('#voicesCards');
// Client stories carousel: every card is created ONCE; changing story only moves the cards
// (CSS transitions on data-position), so nothing flashes and the videos never reload.
let voicesVisible=false;
function activateReview(i,dir=0){reviewIndex=(i+reviews.length)%reviews.length;renderReviews(dir)}
function buildVoiceCard(entry){
 const card=document.createElement('button');card.type='button';card.className='voice-card';
 if(entry.kind==='video'||entry.kind==='photo'){
  if(entry.poster){const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.src=entry.poster;card.append(img)}
  if(entry.kind==='video'&&(!entry.poster||!matchMedia('(max-width: 780px), (pointer: coarse)').matches))mountCardVideo(card,entry.src,{autoplay:false,sound:false});
  if(entry.kind==='video'){const play=document.createElement('span');play.className='voice-card-play';play.textContent='▶';card.append(play)}
 }else{
  const visual=document.createElement('div');visual.className='voice-placeholder '+(entry.kind==='audio'?'voice-audio':'voice-text');
  const label=document.createElement('span');label.textContent=entry.kind==='audio'?'AUDIO':'TEXTE';const icon=document.createElement('strong');icon.textContent=entry.kind==='audio'?'∿':'“';visual.append(icon,label);card.append(visual);
 }
 const footer=document.createElement('span');footer.className='voice-card-footer';const n=document.createElement('strong');n.textContent=entry.name;const type=document.createElement('small');type.textContent=entry.kind==='photo'?'AVIS':entry.kind.toUpperCase();footer.append(n,type);
 if(entry.rating){const st=document.createElement('span');st.className='voice-stars';st.textContent='★'.repeat(entry.rating);st.setAttribute('aria-label',entry.rating+' sur 5');footer.append(st)}
 card.append(footer);
 card.addEventListener('click',()=>{const i=reviews.indexOf(entry),n=reviews.length;if(i===reviewIndex){openActiveReview();return}let rel=(i-reviewIndex+n)%n;if(rel>n/2)rel-=n;activateReview(i,Math.sign(rel))});
 return card;
}
function renderReviews(dir=0){
 const n=reviews.length,r=reviews[reviewIndex];if(!r)return;
 $('#reviewPrev').hidden=n<2;
 $('#reviewNext').hidden=n<2;
 const sig=reviews.map(x=>x.name+'|'+x.kind+'|'+x.src).join('~');
 if(voiceCards.dataset.sig!==sig){voiceCards.replaceChildren();for(const e of reviews){e.card=buildVoiceCard(e);voiceCards.append(e.card)}voiceCards.dataset.sig=sig}
 reviews.forEach((e,i)=>{
  let rel=(i-reviewIndex+n)%n;if(rel>n/2)rel-=n;const c=e.card,away=Math.abs(rel)>1;
  c.dataset.position=String(Math.max(-2,Math.min(2,rel)));
  c.classList.toggle('is-selected',rel===0);c.classList.toggle('is-neighbor',Math.abs(rel)===1);c.classList.toggle('is-away',away);
  c.tabIndex=away?-1:0;c.setAttribute('aria-hidden',String(away));
  c.setAttribute('aria-label',rel===0?`Ouvrir le témoignage ${e.name}`:`Sélectionner le témoignage ${e.name}`);
  const v=c.querySelector('video.card-loop');if(v){if(rel===0&&voicesVisible)v.play().catch(()=>{});else v.pause()}
 });
 if(dir){motion($('.voices-caption'),[{opacity:.15,translate:`${dir*10}px 0`},{opacity:1,translate:'0 0'}],{duration:480})}
 $('#reviewName').textContent=r.name;$('#reviewSubtitle').textContent=r.sub;
 $('#reviewPlay .voices-playmark').hidden=r.kind==='photo'||r.kind==='text';$('#reviewPlay').querySelector('span:nth-child(2)').textContent=r.kind==='audio'?'Écouter le témoignage':r.kind==='text'?'Lire l’avis':r.kind==='photo'?'Voir l’avis':'Voir la vidéo';
}
// The featured story only plays while the carousel is on screen.
watchVisible(voiceCards,on=>{voicesVisible=on;const v=reviews[reviewIndex]?.card?.querySelector('video.card-loop');if(v)on?v.play().catch(()=>{}):v.pause()});
function openActiveReview(){
 const r=reviews[reviewIndex];
 if(r.kind==='audio'){
  openMedia('', 'assets/hero/creator.jpg',r.name);$('#mediaScreen').hidden=true;$('#audioReviewPanel').hidden=false;
  const a=$('#mediaAudio');a.src=r.src;a.load();$('#mediaHint').textContent='';
  a.addEventListener('error',()=>$('#mediaHint').textContent='',{once:true});
 } else if(r.kind==='text'){
  openMedia('','assets/hero/showreel.jpg',r.name);$('#mediaScreen').hidden=true;$('#textReviewPanel').hidden=false;$('#textReviewPanel p').textContent=r.quote?'« '+r.quote+' »':'';$('#mediaHint').textContent='';
 } else {
  openMedia(r.src,r.poster,r.name,true);
 }
}
$('#reviewPrev').addEventListener('click',()=>activateReview(reviewIndex-1,-1));
$('#reviewNext').addEventListener('click',()=>activateReview(reviewIndex+1,1));
$('#reviewPlay').addEventListener('click',openActiveReview);
$('#voicesStage').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();activateReview(reviewIndex+(e.key==='ArrowRight'?1:-1),e.key==='ArrowRight'?1:-1)}});
let voicesStart=0;$('#voicesStage').addEventListener('touchstart',e=>{voicesStart=e.touches[0]?.clientX||0},{passive:true});$('#voicesStage').addEventListener('touchend',e=>{const d=(e.changedTouches[0]?.clientX||0)-voicesStart;if(Math.abs(d)>75)activateReview(reviewIndex+(d<0?1:-1),d<0?1:-1)},{passive:true});
renderReviews();
// Keep configured reviews when the preview cannot check files with a HEAD request.
(async()=>{const checks=reviews.map(async r=>{
  if(r.kind!=='video'&&r.kind!=='audio')return;
  const info=window.NOVA_VIDEO?NOVA_VIDEO.parse(r.src):{kind:'file',src:r.src};
  if(info.kind!=='file'||/^https?:/i.test(info.src)||location.protocol==='file:')return;
  try{
   const res=await fetch(info.src,{method:'HEAD',cache:'no-store'});
   if(res.status===404||res.status===410){missingVideos.add(info.src);r.missing=true}
  }catch(_){return}
 });
 await Promise.all(checks);
 if(!reviews.some(r=>r.missing))return;
 const current=reviews[reviewIndex];
 for(let i=reviews.length-1;i>=0;i--){const r=reviews[i];if(!r.missing)continue;reviews.splice(i,1)}
 if(!reviews.length){$('#avis').hidden=true;return}
 reviewIndex=Math.max(0,reviews.indexOf(current));renderReviews();
})();
voiceCards.addEventListener('pointermove',e=>{const c=e.target.closest('.voice-card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');c.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')});
(()=>{if(reduced||reviews.length<2)return;const stage=$('#voicesStage');let visible=false,paused=false,timer=0;
 const tick=()=>{if(visible&&!paused&&!document.hidden&&$('#mediaModal').hidden)activateReview(reviewIndex+1,1)};
 const sync=()=>{clearInterval(timer);timer=visible&&!paused?setInterval(tick,5200):0};
 stage.addEventListener('pointerenter',()=>{paused=true;sync()});stage.addEventListener('pointerleave',()=>{paused=false;sync()});
 stage.addEventListener('focusin',()=>{paused=true;sync()});stage.addEventListener('focusout',()=>{paused=false;sync()});
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;sync()},{threshold:.4}).observe(stage);
})();
// « Ton avis »: visitors send a review; it lands in Google Sheets and is published only after NOVA approves it.
const reviewForm=$('#reviewForm');
if(reviewForm){
 const txt=$('#reviewText'),count=$('#reviewCount'),err=$('#reviewError');
 const sheetSafe=v=>{const s=(v==null?'':String(v)).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,700);return /^[=+\-@\t\r]/.test(s)?"'"+s:s};
 const upd=()=>{count.textContent=txt.value.length+' / 600'};txt.addEventListener('input',upd);upd();
 reviewForm.addEventListener('input',()=>{err.textContent=''});
 const starWords={1:'Pas satisfait',2:'Moyen',3:'Bien',4:'Très bien',5:'Excellent !'},cap=$('#starsCaption');
 const showCap=v=>{if(!cap)return;cap.textContent=v?starWords[v]:'Choisis une note';cap.classList.toggle('is-set',!!v)};
 $$('.stars input',reviewForm).forEach(inp=>{inp.addEventListener('change',()=>showCap(inp.value));const lab=reviewForm.querySelector('label[for="'+inp.id+'"]');lab?.addEventListener('pointerenter',()=>showCap(inp.value));lab?.addEventListener('pointerleave',()=>showCap(reviewForm.querySelector('.stars input:checked')?.value))});
 reviewForm.addEventListener('reset',()=>setTimeout(()=>showCap(null),0));
 const thanks=(ok,data)=>{reviewForm.hidden=true;const box=$('#reviewThanks');box.hidden=false;
  $('#reviewThanks h3').textContent=ok?'Merci pour ton avis !':'Ton avis est prêt';
  $('#reviewThanksText').textContent=ok?(data.publish?'Ton avis a été reçu. NOVA le relira avant publication.':'Ton avis privé a été reçu. Merci pour ton retour.'):'L’envoi automatique n’a pas abouti. Envoie-le en un clic :';
  box.querySelectorAll('a.text-link').forEach(a=>a.remove());
  if(!ok&&data)waFallbackLinks('Avis NOVA PICTURES — '+data.rating+'/5\n'+data.name+(data.brand?' ('+data.brand+')':'')+'\n\n'+data.text,(href,label)=>{const a=document.createElement('a');a.className='text-link';a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;a.href=href;box.append(a)});
  box.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'})};
 reviewForm.addEventListener('submit',async e=>{e.preventDefault();err.textContent='';
  const fd=new FormData(reviewForm),data={rating:fd.get('review_rating'),name:String(fd.get('review_name')||'').trim(),brand:String(fd.get('review_brand')||'').trim(),text:String(fd.get('review_text')||'').trim()};
  if(!data.rating){err.textContent='Choisis une note de 1 à 5 étoiles.';$('#star5').focus();return}
  if(!data.name){err.textContent='Indique ton prénom ou ton nom.';$('#reviewName2').focus();return}
  if(!data.text){err.textContent='Écris ton avis.';txt.focus();return}
  const email=$('#reviewEmail');
  if(email&&!email.validity.valid){err.textContent='Indique une adresse e-mail valide.';email.focus();return}
  data.publish=$('#reviewConsent').checked;
  if($('#reviewWebsite').value){thanks(false,data);return}
  if($('#reviewSubmit').disabled)return;
  const endpoint=String(cfg.formEndpoint||'').trim();let ok=false;
  if(/^https:\/\//i.test(endpoint)){
   const body=new URLSearchParams();const fields={form_type:'avis',review_rating:data.rating,review_name:data.name,review_brand:data.brand,review_text:data.text,consent_publication:data.publish?'oui':'non',submitted_at:new Date().toISOString(),page:location.protocol==='https:'?location.origin+location.pathname:''};
   for(const[k,v]of Object.entries(fields))body.append(k,sheetSafe(v));
   if(email?.value.trim())body.append('review_email',email.value.trim());
   const btn=$('#reviewSubmit'),label=btn.textContent;btn.disabled=true;btn.textContent='Envoi en cours…';
   const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),15000);
   try{
    const response=await fetch(endpoint,{method:'POST',body,signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    ok=response.ok&&(await response.text()).trim()==='ok';
   }catch(_){ok=false}finally{clearTimeout(t);btn.disabled=false;btn.textContent=label}
  }
  thanks(ok,data);
 });
}
// FAQ open one item at once and preserve native semantics.
$$('.faq-item').forEach(item=>item.addEventListener('toggle',()=>{if(item.open)$$('.faq-item').filter(x=>x!==item&&x.open).forEach(x=>x.open=false)}));
// Vertical reels: keyboard, wheel throttle, touch; no scroll hijack on the main page.
const reelOverlay=$('#reelsOverlay'),reelVideo=$('#reelVideo'),reelPoster=$('#reelPoster'),reelPlay=$('#reelPlay');
// Reels: built from config.js → video.reels (one line per video, add or remove freely). Videos only, no photos.
// + every Portfolio Production video marked "reel":true. Everything is shuffled on each visit;
// the 3 cards on the stack stay on MP4 files (light, they loop silently).
const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
const reelFiles=(Array.isArray(mediaLinks.reels)?mediaLinks.reels:[]).map(item=>typeof item==='string'?{poster:'',title:'Reel',src:item.trim()}:{poster:item?.poster||'',title:item?.title||'Reel',src:item?.src||''}).filter(item=>item.src);
const reelVerticals=(Array.isArray(mediaLinks.production)?mediaLinks.production:[]).filter(pr=>pr&&pr.reel===true&&String(pr.video||'').trim()).map(pr=>{const src=String(pr.video).trim(),yt=(src.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{6,})/)||[])[1];return {poster:yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'',title:String(pr.title||'Reel'),src}});
// config.js → video.reelOrder (MP4 path or YouTube id) fixes the order; empty = shuffled on each visit. The 3 stacked cards are always the first 3 MP4 files.
const reelKey=r=>(String(r.src).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)||[])[1]||String(r.src).trim();
const reelOrder=(Array.isArray(mediaLinks.reelOrder)?mediaLinks.reelOrder:[]).map(String);
const reels=(()=>{if(reelOrder.length){const all=reelFiles.concat(reelVerticals),rank=r=>{const i=reelOrder.indexOf(reelKey(r));return i<0?1e6:i},sorted=all.slice().sort((a,b)=>rank(a)-rank(b)),head=sorted.filter(r=>reelFiles.includes(r)).slice(0,3);return head.concat(sorted.filter(r=>!head.includes(r)))}const f=shuffle(reelFiles.slice()),head=f.splice(0,3);return head.concat(shuffle(f.concat(reelVerticals)))})();
let reelIndex=0,reelSound=true,reelScrollTime=0,reelPointer=0;
// YouTube inside the reel player: no title, channel, controls or logo. The video is slightly enlarged (edges cropped)
// and a transparent layer on top handles play/pause and lets swipe/wheel reach the reel navigation.
const ytCmd=(f,func)=>{try{f?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args:[]}),'*')}catch(e){}};
function mountCleanEmbed(fr,info,title,snd){
 if(info.provider!=='youtube'){fr.append(NOVA_VIDEO.frame(info,title));return}
 const id=(info.src.match(/embed\/([\w-]+)/)||[])[1]||'';
 // Always start muted (browsers block sound autoplay in embedded players, YouTube then freezes on pause); sound is switched on once it plays.
 const f=NOVA_VIDEO.frame({src:info.src.replace(/([?&])mute=0/,'$1mute=1')+'&controls=0&disablekb=1&fs=0&iv_load_policy=3&cc_load_policy=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)},title);
 f.classList.add('reel-yt');f.tabIndex=-1;
 const shield=document.createElement('div');shield.className='reel-yt-shield';shield.setAttribute('role','button');shield.tabIndex=0;shield.setAttribute('aria-label','Lecture ou pause');
 const inReel=fr.classList.contains('reel-frame');if(inReel)fr.classList.add('has-yt');
 // YouTube shows a black frame while it loads: its thumbnail covers the player until the video plays.
 const cover=new Image();cover.className='yt-cover-img';cover.alt='';cover.decoding='async';cover.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';const spin=document.createElement('span');spin.className='yt-cover-spin';spin.setAttribute('aria-hidden','true');const coverWrap=document.createElement('div');coverWrap.className='yt-cover';coverWrap.append(cover,spin);
 const hideCover=()=>{coverWrap.classList.add('is-gone');setTimeout(()=>coverWrap.remove(),450)};
 let state=-1,dur=0,base=0,baseAt=0,raf=0,poll=0,soundAsked=false,unmutedAt=0;const toggle=()=>ytCmd(f,state===1||state===3?'pauseVideo':'playVideo');
 // Progress line: YouTube only reports the time now and then, so the position is advanced locally between reports.
 const tick=()=>{if(!f.isConnected){clearInterval(poll);return}if(dur>0&&inReel){const t=state===1?base+(performance.now()-baseAt)/1000:base;$('#reelFill').style.transform=`scaleX(${Math.max(0,Math.min(1,t/dur))})`}raf=requestAnimationFrame(tick)};
 const listen=()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'nova',channel:'widget'}),'*')}catch(_){}};
 const onMsg=e=>{if(e.source!==f.contentWindow)return;if(!f.isConnected){removeEventListener('message',onMsg);return}
  let d;try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(_){return}const info=d&&d.info;if(!info&&d?.event!=='onStateChange')return;
  const st=d.event==='onStateChange'?d.info:info.playerState;
  if(info&&info.duration>0)dur=info.duration;if(info&&typeof info.currentTime==='number'){base=info.currentTime;baseAt=performance.now();if(info.currentTime>0.3&&(st===1||state===1))hideCover()}
  if(st===1&&snd&&!soundAsked){soundAsked=true;unmutedAt=performance.now();ytCmd(f,'unMute')}
  if(st===2&&unmutedAt&&performance.now()-unmutedAt<1500){unmutedAt=0;ytCmd(f,'mute');ytCmd(f,'playVideo');return} // sound refused: keep playing silently
  if(typeof st==='number'&&st!==state){if(state===1&&st!==1){base=base+(performance.now()-baseAt)/1000*(baseAt?1:0);baseAt=performance.now()}if(st===1)baseAt=performance.now();state=st;shield.classList.toggle('is-paused',st===2);if(st===0&&inReel&&!reelOverlay.hidden)stepReel(1)}};
 addEventListener('message',onMsg);
 shield.addEventListener('click',toggle);shield.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();toggle()}});
 // No play/mute command on load (it made YouTube flash its own pause icon): the URL already asks for autoplay with the right sound.
 // Fallback only if the video has not started after 1.5 s.
 f.addEventListener('load',()=>{listen();poll=setInterval(listen,1000);raf=requestAnimationFrame(tick);setTimeout(()=>{if(f.isConnected&&state!==1&&state!==3)ytCmd(f,'playVideo')},1500)});
 fr.append(f,coverWrap,shield)}
const reelStatus=$('#reelStatus');
const mobileReels=matchMedia('(max-width: 780px), (pointer: coarse)');
const reelWebFile=src=>/^(?:https:\/\/media\.novapics\.com\/)?videos\/reels-web\/[\w-]+\.mp4$/.test(src);
const reelCover=reel=>reel?.poster||(reelWebFile(reel?.src)?reel.src.replace(/\.mp4$/,'.jpg'):window.NOVA_VIDEO?.parse(reel?.src).poster||'');
let reelLoad,reelFailed=false;
function setReelStatus(message){
 reelStatus.textContent=message;
 reelStatus.hidden=!message;
}
function renderReel(){
 reelLoad?.abort();
 reelLoad=new AbortController();
 const events={signal:reelLoad.signal},r=reels[reelIndex],frame=$('.reel-frame');
 reelFailed=false;
 $$('.reel-frame iframe,.reel-yt-shield,.reel-frame .yt-cover').forEach(f=>f.remove());
 frame.classList.remove('has-embed');
 reelVideo.pause();
 reelVideo.classList.remove('has-video');
 const poster=reelCover(r);
 reelPoster.hidden=!poster;
 if(poster)reelPoster.src=poster;else reelPoster.removeAttribute('src');
 reelPlay.hidden=true;
 setReelStatus('');
 if($('#reelTitle'))$('#reelTitle').textContent=r.title;
 $('#reelFill').style.transform='scaleX(0)';
 const info=window.NOVA_VIDEO?NOVA_VIDEO.parse(r.src,{muted:!reelSound}):{kind:'file',src:r.src};
 if(info.kind==='embed'){
  reelVideo.removeAttribute('src');reelVideo.load();
  frame.classList.add('has-embed');mountCleanEmbed(frame,info,r.title,reelSound);
  return;
 }
 const revealFrame=()=>{
  reelVideo.classList.add('has-video');
  reelPoster.hidden=true;
 };
 reelVideo.addEventListener('loadeddata',revealFrame,events);
 reelVideo.addEventListener('playing',()=>{revealFrame();setReelStatus('');reelPlay.hidden=true},events);
 reelVideo.addEventListener('pause',()=>{if(!reelVideo.ended)reelPlay.hidden=false},events);
 reelVideo.addEventListener('error',()=>{
  reelFailed=true;
  reelPlay.hidden=false;
  setReelStatus('Reel indisponible. Réessaie ou passe au suivant.');
 },events);
 reelVideo.muted=!reelSound;
 const source=info.src||r.src;
 reelVideo.src=(mobileReels.matches||navigator.connection?.saveData)&&reelWebFile(source)?source.replace(/\.mp4$/,'-mobile.mp4'):source;
 reelVideo.play().catch(error=>{
  if(events.signal.aborted||reelFailed)return;
  if(error.name==='NotAllowedError'&&!reelVideo.muted){
   reelSound=false;
   reelVideo.muted=true;
   $('#reelsSound').textContent='SOUND OFF';
   return reelVideo.play().catch(()=>{if(!events.signal.aborted){setReelStatus('');reelPlay.hidden=false}});
  }
  setReelStatus('');reelPlay.hidden=false;
 });
}
// All three covers work without a video request. Desktop keeps its silent previews.
$$('#creatorStack button').forEach(card=>{
 const reel=reels[Number(card.dataset.openReel)||0];
 card.hidden=!reel;
 if(!reel)return;
 const poster=reelCover(reel);
 if(poster){
  const image=new Image();image.className='reel-cover-image';image.alt='';image.loading='lazy';image.decoding='async';
  image.src=poster;card.prepend(image);
 }
 if(!mobileReels.matches){
  const preview=reelWebFile(reel.src)?reel.src.replace(/\.mp4$/,'-preview.mp4'):reel.src;
  mountCardVideo(card,preview,{sound:false,canPlay:()=>reelOverlay.hidden});
 }
});
if(!reels.length)$('#creatorStack')?.closest('.creator-feature')?.setAttribute('hidden','')
// Pause the card loops while the full-screen reels are open.
const pauseCardLoops=on=>$$('#creatorStack .card-loop').forEach(v=>{if(v.tagName==='VIDEO')on?v.pause():v.play().catch(()=>{})});
function openReels(start=0){if(!reels.length)return;pauseCardLoops(true);showModal('#reelsOverlay');reelIndex=start%reels.length;renderReel()}
function closeReels(){reelLoad?.abort();$$('.reel-frame iframe,.reel-yt-shield,.reel-frame .yt-cover').forEach(f=>f.remove());$('.reel-frame').classList.remove('has-embed','has-yt');reelVideo.pause();reelVideo.removeAttribute('src');reelVideo.load();hideModal('#reelsOverlay');pauseCardLoops(false)}
const REEL_EASE='cubic-bezier(.32,.72,0,1)';let reelBusy=false;
function snapshotReel(frame){
 const r=frame.getBoundingClientRect(),g=document.createElement('div');g.className='reel-ghost';
 g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
 if(mobileReels.matches){
  const poster=reelCover(reels[reelIndex]);
  if(poster){const image=new Image();image.src=poster;image.alt='';g.append(image)}
  reelOverlay.append(g);return g;
 }
 const c=document.createElement('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(r.width*dpr);c.height=Math.round(r.height*dpr);
 const ctx=c.getContext('2d');ctx.fillStyle='#171717';ctx.fillRect(0,0,c.width,c.height);
 const src=reelVideo.classList.contains('has-video')&&reelVideo.readyState>=2?reelVideo:(!reelPoster.hidden&&reelPoster.complete&&reelPoster.naturalWidth?reelPoster:null);
 if(src){const sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight,k=Math.max(c.width/sw,c.height/sh);try{ctx.drawImage(src,(c.width-sw*k)/2,(c.height-sh*k)/2,sw*k,sh*k)}catch(e){}}
 g.append(c);reelOverlay.append(g);return g;
}
function stepReel(d,fromOffset=0){
 if(reelBusy)return;reelBusy=true;
 const frame=$('.reel-frame'),ghost=snapshotReel(frame);frame.style.transform='';
 reelIndex=(reelIndex+d+reels.length)%reels.length;renderReel();
 const H=frame.offsetHeight+28,dur=reduced?1:340;
 ghost.animate([{transform:`translateY(${fromOffset}px) scale(1)`,opacity:1,filter:'brightness(1)'},{transform:`translateY(${-d*H+fromOffset*.2}px) scale(.9)`,opacity:.2,filter:'brightness(.55)'}],{duration:dur,easing:REEL_EASE,fill:'forwards'})
  .finished.catch(()=>{}).then(()=>ghost.remove());
 frame.animate([{transform:`translateY(${d*H+fromOffset}px) scale(.96)`},{transform:'translateY(0) scale(1)'}],{duration:dur,easing:REEL_EASE})
  .finished.catch(()=>{}).then(()=>{reelBusy=false});
}
$('#openReel').addEventListener('click',()=>openReels(0));$$('[data-open-reel]').forEach(b=>b.addEventListener('click',()=>openReels(Number(b.dataset.openReel)||0)));$('#reelsClose').addEventListener('click',closeReels);$('#reelsPrev').addEventListener('click',()=>stepReel(-1));$('#reelsNext').addEventListener('click',()=>stepReel(1));
$('#reelsSound').addEventListener('click',()=>{reelSound=!reelSound;reelVideo.muted=!reelSound;ytCmd($('.reel-frame iframe.reel-yt'),reelSound?'unMute':'mute');$('#reelsSound').textContent=reelSound?'SOUND ON':'SOUND OFF'});
reelPlay.addEventListener('click',()=>{
 if(reelFailed){renderReel();return}
 if(reelVideo.paused)reelVideo.play().catch(()=>{});else reelVideo.pause();
});
reelVideo.addEventListener('click',()=>{if(reelVideo.paused)reelVideo.play().catch(()=>{});else reelVideo.pause()});
reelVideo.addEventListener('timeupdate',()=>{if(reelVideo.duration>0)$('#reelFill').style.transform=`scaleX(${reelVideo.currentTime/reelVideo.duration})`});reelVideo.addEventListener('ended',()=>stepReel(1));
let wheelAcc=0,wheelIdle=0,wheelLocked=false;
reelOverlay.addEventListener('wheel',e=>{e.preventDefault();clearTimeout(wheelIdle);wheelIdle=setTimeout(()=>{wheelAcc=0;wheelLocked=false},200);
 if(wheelLocked||reelBusy)return;wheelAcc+=e.deltaY;if(Math.abs(wheelAcc)>=40){wheelLocked=true;stepReel(wheelAcc>0?1:-1);wheelAcc=0}},{passive:false});
let reelDrag=null;
reelOverlay.addEventListener('touchstart',e=>{if(reelBusy||e.touches.length>1||e.target.closest('button:not(.reel-play)'))return;reelDrag={y:e.touches[0].clientY,t:performance.now(),dy:0}},{passive:true});
reelOverlay.addEventListener('touchmove',e=>{if(!reelDrag)return;reelDrag.dy=(e.touches[0].clientY-reelDrag.y)*.9;$('.reel-frame').style.transform=`translateY(${reelDrag.dy}px) scale(${1-Math.min(Math.abs(reelDrag.dy)/4000,.04)})`},{passive:true});
reelOverlay.addEventListener('touchend',()=>{if(!reelDrag)return;const {dy,t}=reelDrag;reelDrag=null;const v=Math.abs(dy)/Math.max(1,performance.now()-t);
 if(Math.abs(dy)>70||(v>.45&&Math.abs(dy)>20)){stepReel(dy<0?1:-1,dy);return}
 const frame=$('.reel-frame');frame.style.transform='';if(Math.abs(dy)>2)frame.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:460,easing:REEL_EASE})},{passive:true});
reelOverlay.addEventListener('touchcancel',()=>{if(reelDrag){reelDrag=null;$('.reel-frame').style.transform=''}},{passive:true});
$('#reelsContact')?.addEventListener('click',()=>{closeReels();setTimeout(()=>smoothTo('#contact'),30)});
// Booking: local preview mimics a Calendly flow without inventing live availability.
const bk=$('#bookingModal'),calendar=$('#calendarGrid');let calDate=new Date(),selectedDate=null,selectedHour=null,bookingRecord=null;
calDate=new Date(calDate.getFullYear(),calDate.getMonth(),1);
const months=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const weekdays=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const pad=n=>String(n).padStart(2,'0');
function ymd(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
// Current date and time in Tunis ("YYYY-MM-DD HH:MM"), whatever the visitor's own clock zone.
function tunisNow(){try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Tunis',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),g=t=>p.find(x=>x.type===t).value;return `${g('year')}-${g('month')}-${g('day')} ${g('hour')}:${g('minute')}`}catch(e){const d=new Date();return `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`}}
// Messages for the anti-fake rules (form-rules.js).
const RULE_MSG={fr:{required:'Ce champ est obligatoire.',name_length:'Indique ton prénom et ton nom.',name_chars:'Le nom ne doit contenir que des lettres.',name_full:'Indique ton prénom ET ton nom.',name_fake:'Indique ton vrai prénom et ton vrai nom.',
 email_format:'Cette adresse email n’est pas valide.',email_fake:'Utilise ta vraie adresse email (pas une adresse jetable ou d’exemple).',phone_format:'Numéro invalide : 8 chiffres en Tunisie (ex. 98 123 456), ou l’indicatif +XX pour l’étranger.',
 phone_fake:'Ce numéro ne semble pas réel. Indique ton vrai numéro.',social_format:'Lien invalide (ex. https://instagram.com/ta-marque).',business_length:'Indique le nom de ta marque.',business_fake:'Indique le vrai nom de ta marque.',
 meeting_format:'Choisis un créneau dans le calendrier.',meeting_hours:'Choisis un créneau entre 9h et 22h.',meeting_past:'Ce créneau est déjà passé. Choisis-en un autre.',meeting_far:'Choisis un créneau dans les 12 prochains mois.'},
 ar:{required:'لازمك تعمر الحقول المطلوبة.',name_length:'اكتب الاسم و اللقب.',name_chars:'الاسم لازم يكون بالحروف برك.',name_full:'اكتب الاسم و اللقب الزوز.',name_fake:'اكتب اسمك و لقبك الحقيقيين.',
 email_format:'الإيميل موش صحيح.',email_fake:'اكتب الإيميل الحقيقي متاعك.',phone_format:'دخل رقم صحيح مكون من 8 أرقام',phone_fake:'الرقم هذا موش حقيقي، دخل الرقم متاعك.',business_length:'اكتب اسم البراند متاعك.',business_fake:'اكتب الاسم الحقيقي متاع البراند.'}};
const ruleMsg=(code,lang)=>{if(!code)return '';if(code.startsWith('email_typo:')){const fix=code.slice(11);return lang==='ar'?`تقصد ${fix} ؟`:`Tu voulais dire ${fix} ?`}return RULE_MSG[lang][code]||RULE_MSG[lang].required};
const markField=(input,bad)=>{if(input){input.toggleAttribute('aria-invalid',!!bad);if(bad)input.setAttribute('aria-invalid','true')}};
function fmtDate(d){return new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d)}
function renderCalendar(){
 calendar.replaceChildren();$('#calendarMonth').textContent=`${months[calDate.getMonth()]} ${calDate.getFullYear()}`;
 weekdays.forEach(w=>{const e=document.createElement('span');e.className='cal-day-name';e.textContent=w;calendar.append(e)});
 let first=(new Date(calDate.getFullYear(),calDate.getMonth(),1).getDay()+6)%7;
 for(let i=0;i<first;i++){const gap=document.createElement('span');gap.setAttribute('aria-hidden','true');calendar.append(gap)}
 const days=new Date(calDate.getFullYear(),calDate.getMonth()+1,0).getDate();const now=new Date();now.setHours(0,0,0,0);
 for(let day=1;day<=days;day++){
  const d=new Date(calDate.getFullYear(),calDate.getMonth(),day),active=d>=now; // every day is bookable (weekends included)
  const b=document.createElement('button');b.type='button';b.textContent=String(day);b.className='cal-cell'+(active?' available':'')+(selectedDate&&ymd(d)===ymd(selectedDate)?' chosen':'');b.disabled=!active;
  b.setAttribute('aria-label',fmtDate(d));b.setAttribute('aria-pressed',String(!!selectedDate&&ymd(d)===ymd(selectedDate)));b.addEventListener('click',()=>{selectedDate=d;selectedHour=null;renderCalendar();renderSlots()});calendar.append(b)
 }
 const firstMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);$('#calPrev').disabled=calDate<=firstMonth;
}
function renderSlots(){const out=$('#timeSlots');out.replaceChildren();$('#selectedDayLabel').textContent=selectedDate?fmtDate(selectedDate):'Choisis une date';if(!selectedDate)return;
 // Slots every 30 min from 09:00 to 22:00 (Africa/Tunis); today, the times already past are hidden.
 const tn=tunisNow(),isToday=ymd(selectedDate)===tn.slice(0,10),nowMin=(+tn.slice(11,13))*60+(+tn.slice(14,16));
 for(let h=9;h<=22;h++)for(let m of [0,30]){if(h===22&&m===30)continue;if(isToday&&(h*60+m)<=nowMin)continue;const hh=`${pad(h)}:${pad(m)}`;
 if(selectedHour===hh){let row=document.createElement('div');row.className='slot-confirm';const at=document.createElement('button');at.className='time-choice';at.textContent=hh;at.type='button';at.addEventListener('click',()=>{selectedHour=null;renderSlots()});const next=document.createElement('button');next.textContent='Next';next.className='slot-next';next.type='button';next.addEventListener('click',nextBooking);row.append(at,next);out.append(row)}else{const b=document.createElement('button');b.type='button';b.className='time-choice';b.textContent=hh;b.addEventListener('click',()=>{selectedHour=hh;renderSlots()});out.append(b)} }
}
// Guided pack + creators + 5-step short application, adapted from the supplied questionnaire.
// No minimum / maximum number of UGC profiles: the visitor picks as many as they like (or none).
const packDefinitions={test:{name:'Test Pack',min:0},scale:{name:'Scale Pack',min:0},monthly:{name:'Monthly Engine',min:0}};
const packLabel=k=>!packDefinitions[k]?'Sans pack':k==='monthly'?packDefinitions[k].name+' — '+(Math.round(Number($('#packCount')?.value))||30)+' creatives / mois':packDefinitions[k].name;
// Monthly Engine counter (30–50 creatives per month).
(()=>{const pc=$('#packCount');if(!pc)return;const out=$('#packCountValue'),txt=$('#packCountText');let shown=null,tween=0;
 const clamp=v=>Math.max(30,Math.min(50,Number(v)||30));
 const paint=raw=>{raw=clamp(raw);pc.style.setProperty('--fill',((raw-30)/20*100)+'%');const n=Math.round(raw);
  if(n!==shown){const dirn=shown===null?0:(n>shown?1:-1);shown=n;out.textContent=n;if(txt)txt.textContent=n;
   if(dirn&&!reduced&&out.animate)out.animate([{transform:`translateY(${dirn*38}%)`,opacity:.25,filter:'blur(2px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'})}};
 // Glide from the current value to a target (buttons, release snap).
 const glide=(to,ms=420)=>{cancelAnimationFrame(tween);to=clamp(Math.round(to));const from=clamp(pc.value);if(reduced||from===to){pc.value=to;paint(to);return}
  const t0=performance.now(),ease=k=>1-Math.pow(1-k,3);const step=now=>{const k=Math.min(1,(now-t0)/ms),v=from+(to-from)*ease(k);pc.value=v;paint(v);if(k<1)tween=requestAnimationFrame(step);else{pc.value=to;paint(to)}};tween=requestAnimationFrame(step)};
 pc.step='0.01';
 pc.addEventListener('input',()=>{cancelAnimationFrame(tween);paint(pc.value)});
 pc.addEventListener('change',()=>glide(pc.value,220));
 $$('.pack-step').forEach(b=>b.addEventListener('click',()=>glide(Math.round(clamp(pc.value))+Number(b.dataset.step))));
 pc.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();glide(Math.round(clamp(pc.value))+(e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:1),260)}});
 paint(pc.value);pc.value=Math.round(clamp(pc.value))})();
let packChoice=null,entryPack=null,chosenTalents=new Set(),briefData={},briefIndex=0;
const bookingStages=['calendarStep','packStep','talentsStep','briefStep','detailsStep','bookingResult'];
let currentStage='calendarStep';
function showBookingStage(id){const box=$('.booking-box'),h0=box?.offsetHeight||0,dir=bookingStages.indexOf(id)>=bookingStages.indexOf(currentStage)?1:-1;currentStage=id;
 for(const s of bookingStages)$('#'+s).hidden=s!==id;
 if(!reduced&&box?.animate&&!box.closest('[hidden]')){const h1=box.offsetHeight;if(Math.abs(h1-h0)>2&&innerWidth>500)box.animate([{height:h0+'px'},{height:h1+'px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
  $('#'+id)?.animate([{opacity:0,transform:`translateX(${dir*46}px)`,filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:560,easing:'cubic-bezier(.22,1,.36,1)'})}const panel=$('.booking-box');if(panel)panel.scrollTop=0;const target=$('#'+id+' button:not([disabled]),#'+id+' input:not([disabled])');setTimeout(()=>target?.focus?.({preventScroll:true}),35)}
function goBookingDetails(){
 $('#bookingSlotLabel').textContent=`${fmtDate(selectedDate)} · ${selectedHour} · 30 min · Africa/Tunis`;
 if(briefData.name&&!$('#bookingName').value)$('#bookingName').value=briefData.name;
 if(briefData.email&&!$('#bookingEmail').value)$('#bookingEmail').value=briefData.email;
 const phone=$('#bookingPhone'),briefPhone=briefData.phone||$('#briefForm').elements.namedItem('phone').value;
 if(packChoice&&briefPhone&&!phone.value)phone.value='+216 '+briefPhone;
 $('#bookingBackLabel').textContent=packChoice?'Retour au questionnaire':'Retour aux packs';
 showBookingStage('detailsStep');
}
$('#packBack').addEventListener('click',()=>showBookingStage('calendarStep'));
$('#skipPack').addEventListener('click',()=>{packChoice=null;chosenTalents.clear();briefData={};goBookingDetails()});
function chooseBookingPack(pack){
 if(!Object.hasOwn(packDefinitions,pack))return;
 if(packChoice!==pack)chosenTalents.clear();
 packChoice=pack;
 renderBookingTalents();
 showBookingStage('talentsStep');
}
$$('[data-pack]').forEach(b=>b.addEventListener('click',()=>chooseBookingPack(b.dataset.pack)));
$('#talentBack').addEventListener('click',()=>showBookingStage(entryPack?'calendarStep':'packStep'));
function renderBookingTalents(){
 const grid=$('#bookingTalentGrid');grid.replaceChildren();const query=$('#talentsSearch').value.trim().toLocaleLowerCase();const sex=$('#talentsSex').value,age=$('#talentsAge').value;
 const items=ugc.filter(p=>(!query||p.name.toLocaleLowerCase().includes(query))&&(sex==='tous'||p.group.startsWith(sex==='hommes'?'homme':'femme'))&&(age==='tous'||p.group.includes(age==='jeunes'?'jeune':'adulte')));
 for(const item of items){
  const btn=document.createElement('button');btn.type='button';btn.className='booking-talent'+(chosenTalents.has(item.id)?' is-chosen':'');btn.setAttribute('aria-pressed',String(chosenTalents.has(item.id)));btn.setAttribute('aria-label',`Choisir ${item.name}`);
  const img=new Image();img.loading='lazy';img.decoding='async';img.alt='';img.src=item.file;const label=document.createElement('span');label.textContent=item.name;const tick=document.createElement('i');tick.textContent='✓';btn.append(img,tick,label);
  btn.addEventListener('click',()=>{if(chosenTalents.has(item.id))chosenTalents.delete(item.id);else chosenTalents.add(item.id);btn.classList.toggle('is-chosen',chosenTalents.has(item.id));btn.setAttribute('aria-pressed',String(chosenTalents.has(item.id)));updateTalentCounter()});grid.append(btn);
 }
 const msg=$('#talentsError');if(!items.length)msg.textContent='Aucun profil correspondant.';else msg.textContent='';updateTalentCounter();
}
function updateTalentCounter(){
 const required=packDefinitions[packChoice]?.min||0,got=chosenTalents.size;
 $('#talentsSelectedBadge').textContent=String(got);$('#talentsIntro').textContent=`${packDefinitions[packChoice]?.name||''} · Choisis les créateurs qui te plaisent.`;
 $('#selectedTalentsText').textContent=`${got} créateur${got>1?'s':''} sélectionné${got>1?'s':''}`;
 $('#talentsContinue').disabled=got<required;
}
['talentsSearch','talentsSex','talentsAge'].forEach(id=>$('#'+id).addEventListener(id==='talentsSearch'?'input':'change',renderBookingTalents));
$('#talentsContinue').addEventListener('click',()=>{if(chosenTalents.size<(packDefinitions[packChoice]?.min||0))return;briefIndex=0;renderBrief();showBookingStage('briefStep')});
$('#briefBack').addEventListener('click',()=>showBookingStage('talentsStep'));
function renderBrief(){
 $$('.brief-page').forEach((el,i)=>el.hidden=i!==briefIndex);
 $('#briefProgressFill').style.width=`${(briefIndex+1)*20}%`;
 $('#briefStepCounter').textContent=`03 / 04 · ${briefIndex+1}/5`;
 const titles=['معلومات أساسية، تاخذ منك أقل من دقيقة.','هكا نعرفو شنوة تستحق.','شوية أسئلة أخرى و نعرفو بالضبط كيفاش نعاونوك.','آخر زوز أسئلة !','نكلموك مباشرة بعد هذا باش نثبتو الوقت.'];
 $('#briefHeading').textContent=titles[briefIndex];
 $('#briefPackName').textContent=packDefinitions[packChoice]?.name||'';
 $('#briefPrev').hidden=briefIndex===0;$('#briefNext').textContent=briefIndex===4?'Continuer':'Next';$('#briefError').textContent='';
}
$('#briefPrev').addEventListener('click',()=>{if(briefIndex>0){briefIndex--;renderBrief()}});
$('#briefSkip').addEventListener('click',goBookingDetails);
$('#briefNext').addEventListener('click',()=>{
 const page=$$('.brief-page')[briefIndex];const fields=$$('input,select',page);for(const input of fields){
  if(input.required&&!input.value.trim()||input.value&&!input.checkValidity()){$('#briefError').textContent=input.name==='phone'?'دخل رقم صحيح مكون من 8 أرقام':'لازمك تعمر الحقول المطلوبة بشكل صحيح.';markField(input,true);input.focus();return}
  const R=window.NOVA_RULES,v=input.value;const code=!R||!v.trim()?'':input.name==='name'?R.name(v):input.name==='email'?R.email(v,true):input.name==='phone'?R.phone(v).error:input.name==='business_name'?R.business(v):'';
  markField(input,!!code);if(code){$('#briefError').textContent=ruleMsg(code,'ar');input.focus();return}
 }
 if(briefIndex<4){briefIndex++;renderBrief();return}
 briefData=Object.fromEntries(new FormData($('#briefForm')).entries());goBookingDetails();
});
function resetBooking(){const previous=$$('#bookingResult a.text-link');previous.forEach(el=>el.remove());selectedDate=null;selectedHour=null;calDate=new Date();calDate.setDate(1);packChoice=null;chosenTalents.clear();briefData={};briefIndex=0;$('#briefForm').reset();$('#bookingForm').reset();$('#bookingError').textContent='';$('#guestField').hidden=true;$('#bookingSummaryDate').hidden=true;showBookingStage('calendarStep');renderCalendar();renderSlots()}
let lastLeadAt=0;
function openBooking(e){
 resetBooking();
 const pack=e?.currentTarget?.dataset?.bookPack;
 entryPack=Object.hasOwn(packDefinitions,pack)?pack:null;
 packChoice=entryPack;
 $('#talentBack').textContent=entryPack?'Retour au calendrier':'Retour aux packs';
 showModal('#bookingModal');
}
$$('.open-booking').forEach(b=>b.addEventListener('click',openBooking));$('#bookingClose').addEventListener('click',()=>hideModal('#bookingModal'));
$('#calPrev').addEventListener('click',()=>{calDate=new Date(calDate.getFullYear(),calDate.getMonth()-1,1);renderCalendar()});$('#calNext').addEventListener('click',()=>{calDate=new Date(calDate.getFullYear(),calDate.getMonth()+1,1);renderCalendar()});
function nextBooking(){
 if(!selectedDate||!selectedHour)return;
 $('#bookingSummaryDate').hidden=false;
 $('#bookingSummaryDate').textContent=`${fmtDate(selectedDate)} · ${selectedHour}`;
 if(entryPack)chooseBookingPack(entryPack);
 else showBookingStage('packStep');
}
$('#bookingBack').addEventListener('click',()=>showBookingStage(packChoice?'briefStep':'packStep'));
$('#addGuests').addEventListener('click',()=>{const x=$('#guestField');x.hidden=!x.hidden});
$('#bookingForm').addEventListener('submit',async e=>{e.preventDefault();const err=$('#bookingError');
 const R=window.NOVA_RULES;
 // The message also appears right under the field (on phones the main message can be off screen).
 $$('#bookingForm .field-error').forEach(x=>x.remove());
 const fail=(input,code)=>{markField(input,true);const m=ruleMsg(code,'fr');err.textContent=m;const p=document.createElement('p');p.className='field-error';p.setAttribute('role','alert');p.textContent=m;input.after(p);input.focus();input.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});return true};
 ['#bookingName','#bookingEmail','#bookingPhone','#bookingSocial','#bookingGuestEmail'].forEach(id=>markField($(id),false));
 const name=$('#bookingName').value.replace(/\s+/g,' ').trim(),email=$('#bookingEmail').value.trim().toLowerCase(),phoneInput=$('#bookingPhone');
 if(!R){err.textContent='Le formulaire n’a pas pu se charger. Recharge la page.';return}
 let code=R.name(name);if(code&&fail($('#bookingName'),code))return;
 code=R.email(email);if(code&&fail($('#bookingEmail'),code))return;
 const ph=R.phone(phoneInput.value);if(ph.error&&fail(phoneInput,ph.error))return;const phone=ph.value;
 code=R.social($('#bookingSocial').value);if(code&&fail($('#bookingSocial'),code))return;
 code=R.email($('#bookingGuestEmail').value,true);if(code&&fail($('#bookingGuestEmail'),code))return;
 if($('#bookingGuestEmail').value.trim().toLowerCase()===email){fail($('#bookingGuestEmail'),'email_fake');err.textContent='L’email invité doit être différent du tien.';const fe=$('#bookingGuestEmail').nextElementSibling;if(fe?.classList.contains('field-error'))fe.textContent=err.textContent;return}
 code=selectedDate&&selectedHour?R.meeting(ymd(selectedDate),selectedHour,tunisNow()):'meeting_format';if(code){err.textContent=ruleMsg(code,'fr');return}
 if(!$('#bookingConsent').checked){err.textContent='Coche la case de consentement pour envoyer la demande.';$('#bookingConsent').focus();return}err.textContent='';
 const profiles=ugc.filter(p=>chosenTalents.has(p.id));
 bookingRecord={name,email,phone,when:selectedDate,time:selectedHour,social:$('#bookingSocial').value.trim(),guest:$('#bookingGuestEmail').value.trim(),pack:packLabel(packChoice),talents:profiles.map(p=>p.name),profiles,brief:{...briefData}};
 const submit=$('#bookingSubmit'),label=submit.innerHTML;submit.disabled=true;submit.textContent='Envoi en cours…';
 const sent=await sendLead(bookingRecord);submit.disabled=false;submit.innerHTML=label;
 showBookingStage('bookingResult');$('#bookingResultText').textContent=`${name} — ${fmtDate(selectedDate)} à ${selectedHour} (30 minutes, Africa/Tunis).`;
 $('#bookingResultTitle').textContent=sent?'Demande envoyée':'Demande prête';
 $('#bookingResultNote').textContent=sent?'NOVA te recontacte rapidement pour confirmer le rendez-vous.':'L’envoi automatique n’a pas abouti. Envoie-la en un clic :';
 const addLink=(href,text,external)=>{const a=document.createElement('a');a.href=href;a.className='text-link';a.textContent=text;if(external){a.target='_blank';a.rel='noopener noreferrer'}$('#bookingResult').append(a)};
 if(cfg.calendlyUrl)addLink(cfg.calendlyUrl,'Finaliser sur Calendly',true);
 if(!sent){waFallbackLinks(bookingSummary(),(href,label)=>addLink(href,label,true));
  if(cfg.contactEmail)addLink(`mailto:${cfg.contactEmail}?subject=${encodeURIComponent('Demande de rendez-vous NOVA PICTURES')}&body=${encodeURIComponent(bookingSummary())}`,'Envoyer par email',false);
  if(!$$('#bookingResult a.text-link').length)$('#bookingResultNote').textContent='L’envoi automatique n’a pas abouti. Copie le récapitulatif et envoie-le à NOVA.'}
 });
// Lead delivery: same field names as the original NOVA application form (Google Apps Script).
function normalizeBookingPhone(value){
 const digits=value.trim().replace(/[\s().-]/g,'');
 if(/^\d{8}$/.test(digits))return '+216'+digits;
 if(/^216\d{8}$/.test(digits))return '+'+digits;
 if(/^\+216/.test(digits))return /^\+216\d{8}$/.test(digits)?digits:'';
 return /^\+[1-9]\d{7,14}$/.test(digits)?digits:'';
}
async function sendLead(r){const endpoint=String(cfg.formEndpoint||'').trim();if(!/^https:\/\//i.test(endpoint))return false;
 if($('#bookingWebsite')?.value||Date.now()-lastLeadAt<60000)return false;
 const b=r.brief||{},body=new URLSearchParams();
 const fields={form_type:'demo',business_name:b.business_name,business_type:b.business_type,running_ads:b.running_ads,daily_budget:b.daily_budget,scripts_ready:b.scripts_ready,orders_per_day:b.orders_per_day,main_goal:b.main_goal,start_timing:b.start_timing,pack_fit:r.pack,call_time:b.call_time,source:b.source,name:r.name,phone:r.phone,email:r.email,meeting_date:ymd(r.when),meeting_time:r.time+' Africa/Tunis',ugc_creators:r.talents.join(', '),social:r.social,guest_email:r.guest,consent:'oui',submitted_at:new Date().toISOString(),page:location.protocol==='https:'?location.origin+location.pathname:''};
 // Values land in Google Sheets: cap their length and neutralise anything a sheet would run as a formula.
 const safe=v=>{const s=(v==null?'':String(v)).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,500);return /^[=+\-@\t\r]/.test(s)?"'"+s:s};
 for(const[k,v]of Object.entries(fields))body.append(k,safe(v));
 if(location.protocol==='https:'&&r.profiles.length){
  body.append('ugc_profiles',JSON.stringify(r.profiles.map(p=>[p.name,new URL(p.file,location.href).href])));
 }
 const mailProfiles=r.profiles.filter(p=>p.mailThumbnail).map(p=>[p.name,p.mailThumbnail]);
 if(mailProfiles.length)body.append('ugc_mail_profiles',JSON.stringify(mailProfiles));
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
 try{
  const response=await fetch(endpoint,{method:'POST',body,signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  const saved=response.ok&&(await response.text()).trim()==='ok';
  if(saved)lastLeadAt=Date.now();
  return saved;
 }catch(e){return false}finally{clearTimeout(timer)}
}
function bookingSummary(){if(!bookingRecord)return '';const r=bookingRecord;const questions=Object.entries(r.brief||{}).filter(([k,v])=>k!=='phone'&&v).map(([k,v])=>`${k} : ${v}`).join('\n');return `Demande de rendez-vous NOVA PICTURES\nNom : ${r.name}\nEmail : ${r.email}\nTéléphone : ${r.phone}\nDate : ${fmtDate(r.when)}\nHeure : ${r.time} (Africa/Tunis)\nPack : ${r.pack}\nCréateurs UGC : ${r.talents.length?r.talents.join(', '):'Aucun choisi'}\n${questions}\nLien social : ${r.social||'Non communiqué'}\nInvité : ${r.guest||'Aucun'}\nStatut : à confirmer par NOVA.`}
function toICS(){if(!bookingRecord)return;const d=bookingRecord.when,time=bookingRecord.time,st=new Date(d.getFullYear(),d.getMonth(),d.getDate(),Number(time.slice(0,2)),Number(time.slice(3,5)));const en=new Date(st.getTime()+30*60000);const dt=x=>`${x.getFullYear()}${pad(x.getMonth()+1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;const desc=bookingSummary().replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,');let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NOVA PICTURES//FR','BEGIN:VEVENT',`UID:nova-demo-${Date.now()}@local`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\..+/,'Z')}` ,`DTSTART;TZID=Africa/Tunis:${dt(st)}`,`DTEND;TZID=Africa/Tunis:${dt(en)}`,'SUMMARY:NOVA PICTURES - Demande de rendez-vous','STATUS:TENTATIVE',`DESCRIPTION:${desc}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');const blob=new Blob([lines],{type:'text/calendar;charset=utf-8'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='nova-pictures-demande.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),600)}
$('#bookingDownload').addEventListener('click',toICS);$('#bookingCopy').addEventListener('click',async()=>{const s=bookingSummary();try{await navigator.clipboard.writeText(s);toast('Récapitulatif copié.')}catch(e){const t=document.createElement('textarea');t.value=s;document.body.append(t);t.select();document.execCommand('copy');t.remove();toast('Récapitulatif copié.')}});
// Generic close and keyboard controls.
$$('.modal-backdrop').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.close==='media')closeMedia();else if(b.dataset.close==='sheet')hideModal('#sheetModal');else if(b.dataset.close==='booking')hideModal('#bookingModal')}));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!bk.hidden)hideModal('#bookingModal');else if(!$('#mediaModal').hidden)closeMedia();else if(!ugcModal.hidden)closeUGC();else if(!reelOverlay.hidden)closeReels();return}
 if(!reelOverlay.hidden){if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();stepReel(e.key==='ArrowDown'?1:-1)}if(e.key===' '){e.preventDefault();reelPlay.click()}return}
 // Trap focus at first/last interactive controls within an active modal.
 if(e.key==='Tab'){
   const active=['#entryGate','#bookingModal','#mediaModal','#ugcModal','#reelsOverlay'].map(s=>$(s)).find(el=>el&&!el.hidden);if(!active)return;
   const focus=$$('button:not([disabled]),input:not([disabled]),a[href],select,textarea',[active][0]).filter(el=>!el.closest('[hidden]')&&el.offsetParent!==null);
   if(focus.length){const first=focus[0],last=focus[focus.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 }
});
// Fast forward page anchors under scroll; usable on file:// and http(s).
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length>1&&$(id)){e.preventDefault();smoothTo(id)}}));
})();
