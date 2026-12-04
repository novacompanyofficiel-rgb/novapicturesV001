(async()=>{
'use strict';
// The intro starts at once from config.js (no waiting for the online content feed → no empty black player).
const config=window.NOVA_CONFIG||{};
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

const $=selector=>document.querySelector(selector);
const video=$('#introVideo'),player=$('#introPlayer'),poster=$('#introPoster');
if(config.video?.introPoster){poster.src=config.video.introPoster;poster.hidden=false} // hidden again as soon as the video plays
const fill=$('#introFill'),track=$('#introProgress'),seek=$('#introSeek');
const playButton=$('#videoToggle'),muteButton=$('#audioToggle'),volume=$('#introVolume'),time=$('#introTime');
const skip=$('#introSkip'),transition=$('#pageTransition');
const FALLBACK_SECONDS=10;
const playIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
const pauseIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
const speakerOn='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/></svg>';
const speakerOff='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 4 6m0-6-4 6"/></svg>';
let finished=false,mediaReady=false,fallback=false,raf=0,navTimer=0;
let baseTime=performance.now(),seeking=false,waitingForPlayback=false;
const duration=()=>Number.isFinite(video.duration)&&video.duration>0?video.duration:0;
const validVideo=()=>mediaReady&&!fallback;
const fmt=seconds=>{seconds=Math.max(0,Math.floor(Number(seconds)||0));const hrs=Math.floor(seconds/3600),min=Math.floor(seconds/60)%60,sec=seconds%60;return hrs?`${hrs}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`:`${min}:${String(sec).padStart(2,'0')}`};

function setProgress(part,cur,total){
 const p=Math.max(0,Math.min(1,part||0));
 fill.style.transform=`scaleX(${p})`;
 track.setAttribute('aria-valuenow',String(Math.round(p*100)));
 track.setAttribute('aria-valuetext',`${fmt(cur)} sur ${fmt(total)}`);
 if(!seeking)seek.value=String(p*100);
 seek.style.setProperty('--seek-fill',`${p*100}%`);
 time.textContent=`${fmt(cur)} / ${fmt(total)}`;
}
function syncVideo(){
 if(!validVideo()||finished)return;
 const total=duration();const now=Math.max(0,Math.min(video.currentTime||0,total));
 setProgress(total?now/total:0,now,total);
}
function updatePlayIcon(){
 playButton.innerHTML=video.paused?playIcon:pauseIcon;
 playButton.setAttribute('aria-label',video.paused?'Lire la vidéo':'Mettre la vidéo en pause');
}
function updateVolume(){
 let percent=Math.round(video.volume*100);
 volume.value=String(percent);
 const muted=video.muted||percent===0;
 muteButton.innerHTML=muted?speakerOff:speakerOn;
 muteButton.setAttribute('aria-label',muted?'Activer le son':'Couper le son');
 muteButton.setAttribute('aria-pressed',String(muted));
 volume.setAttribute('aria-valuetext',`${muted?0:percent} pour cent`);
 volume.style.setProperty('--volume-fill',`${muted?0:percent}%`);
}
// 0–5 s: video only. 5–10 s: countdown ring in the corner. From 10 s: the skip icon (stays once shown).
const COUNTDOWN_START=5,SKIP_AFTER=10,RING=2*Math.PI*32;
const countdown=$('#introMiniCountdown'),ringFill=$('#introRingFill'),ringNumber=$('#introRingNumber');
if(ringFill){ringFill.style.strokeDasharray=String(RING);ringFill.style.strokeDashoffset='0'}
let skipShown=false;
function updateCountdown(t){
 if(skipShown||!countdown)return;
 if(t>=SKIP_AFTER){skipShown=true;countdown.hidden=true;skip.hidden=false;return}
 if(t<COUNTDOWN_START){countdown.hidden=true;return}
 countdown.hidden=false;
 const left=SKIP_AFTER-t;
 ringNumber.textContent=String(Math.ceil(left)).padStart(2,'0');
 ringFill.style.strokeDashoffset=String(RING*(1-left/(SKIP_AFTER-COUNTDOWN_START)));
}
function wallSeconds(){return(Math.max(0,performance.now()-baseTime))/1000}
function frame(){
 if(finished)return;
 if(validVideo())syncVideo();
 else if(fallback){
  const cur=Math.min(FALLBACK_SECONDS,wallSeconds());
  setProgress(cur/FALLBACK_SECONDS,cur,FALLBACK_SECONDS);
 }
 // Video playing → its own clock. Video blocked (phone refuses autoplay) or missing → wall clock, so Skip always appears.
 if(validVideo()&&!video.paused)updateCountdown(video.currentTime||0);else if(fallback||mediaReady)updateCountdown(Math.max(video.currentTime||0,wallSeconds()));
 // Keep Skip visible after 10 s until the visitor chooses to enter.
 if(!finished)raf=requestAnimationFrame(frame);
}
function goToSite(){
 if(finished)return;
 finished=true;
 cancelAnimationFrame(raf);clearTimeout(navTimer);
 video.pause();skip.disabled=true;
 try{sessionStorage.setItem('novaIntroComplete','1')}catch(e){}
 const from=skip&&!skip.hidden?skip.getBoundingClientRect():null;
 transition.style.setProperty('--cx',from?(from.left+from.width/2)+'px':'50%');transition.style.setProperty('--cy',from?(from.top+from.height/2)+'px':'50%');
 document.body.classList.add('is-leaving');
 requestAnimationFrame(()=>transition.classList.add('active'));
 navTimer=setTimeout(()=>{location.href='site.html?entry=1'},window.matchMedia('(prefers-reduced-motion: reduce)').matches?150:1150);
}
function usePosterFallback(){
 if(finished||fallback)return;
 fallback=true;mediaReady=false;player.classList.add('is-ready');video.pause();video.hidden=true;poster.hidden=false;
 playButton.disabled=true;muteButton.disabled=true;volume.disabled=true;seek.disabled=true;
 baseTime=performance.now();
 // In fallback, the elapsed timer drives the progress; Skip remains available after 10 s.
}
function showVideo(){
 if(finished||fallback||mediaReady)return;
 if(!duration())return;
 mediaReady=true;player.classList.add('is-ready');
 video.classList.add('is-visible');video.hidden=false;poster.hidden=true;
 seek.disabled=false;playButton.disabled=false;muteButton.disabled=false;volume.disabled=false;
 syncVideo();
 video.play().catch(error=>{
  if(finished||fallback||!video.paused)return;
  waitingForPlayback=error.name==='NotAllowedError';
  if(waitingForPlayback){
   video.muted=true;
   video.play().catch(updatePlayIcon);
  }
  updatePlayIcon();
 });
}
video.volume=.7;
video.muted=false;
updateVolume();
const introLink=typeof config.video?.intro==='string'&&config.video.intro.trim()?config.video.intro.trim():'https://media.novapics.com/videos/video%20presntation/intro-coming-soon-30s.mp4';
const introInfo=window.NOVA_VIDEO?NOVA_VIDEO.parse(introLink,{autoplay:true,muted:false}):{kind:'file',src:introLink};
if(introInfo.kind==='embed'){
 // External players bring their own controls.
 usePosterFallback();poster.hidden=true;document.getElementById('introPlayer').classList.add('has-embed');
 document.getElementById('introPlayer').prepend(NOVA_VIDEO.frame(introInfo,'Film de présentation NOVA'));
}else video.src=introInfo.src||'https://media.novapics.com/videos/video%20presntation/intro-coming-soon-30s.mp4';
video.addEventListener('loadedmetadata',()=>{
 if(duration()){showVideo()}else usePosterFallback();
});
video.addEventListener('timeupdate',syncVideo);
video.addEventListener('durationchange',syncVideo);
video.addEventListener('play',updatePlayIcon);
video.addEventListener('pause',updatePlayIcon);
video.addEventListener('volumechange',updateVolume);
video.addEventListener('ended',()=>{updatePlayIcon();syncVideo();goToSite()});
video.addEventListener('error',usePosterFallback);
// Avoid a permanent loading state when a remote MP4 never answers.
setTimeout(()=>{if(!mediaReady&&!fallback&&!finished)usePosterFallback()},6000);

function enableIntroSound(){
 waitingForPlayback=false;
 video.muted=false;
 if(video.volume===0)video.volume=.7;
 video.play().catch(updatePlayIcon);
}
playButton.addEventListener('click',()=>{
 if(finished||fallback)return;
 if(waitingForPlayback){enableIntroSound();return}
 if(video.paused){video.play().then(updatePlayIcon).catch(updatePlayIcon)}
 else video.pause();
});
document.addEventListener('click',event=>{
 if(!waitingForPlayback||finished||fallback)return;
 if(event.target.closest('button,a,input,video,#introPoster'))return;
 enableIntroSound();
});
muteButton.addEventListener('click',()=>{
 if(fallback)return;
 if(waitingForPlayback){enableIntroSound();return}
 if(video.muted||video.volume===0){if(video.volume===0)video.volume=.7;video.muted=false}
 else video.muted=true;
 updateVolume();
});
volume.addEventListener('input',()=>{
 if(fallback)return;
 waitingForPlayback=false;
 const v=Math.max(0,Math.min(1,Number(volume.value)/100));
 video.volume=v;video.muted=v===0;
 updateVolume();
});
seek.addEventListener('input',()=>{
 if(!validVideo()||!duration())return;
 seeking=true;
 const p=Math.max(0,Math.min(1,Number(seek.value)/100));
 video.currentTime=p*duration();
 setProgress(p,video.currentTime,duration());
 seeking=false;
});
$('#introFullscreen').addEventListener('click',()=>{
 if(document.fullscreenElement)document.exitFullscreen?.();else player.requestFullscreen?.();
});
// The visitor can only change the sound (no pause, seek or fullscreen on the intro).
// Exception: if the phone blocked autoplay, a tap on the video starts it.
player.addEventListener('click',e=>{if(finished||fallback||!video.paused||e.target.closest('button,input'))return;video.play().catch(()=>{video.muted=true;video.play().catch(()=>{})})});
skip.addEventListener('click',goToSite);
document.querySelectorAll('[data-social]').forEach(a=>{
 const raw=String(config.social?.[a.dataset.social]||'').trim();
 if(/^https:\/\//i.test(raw)){a.href=raw;a.target='_blank';a.rel='noopener noreferrer'}else a.remove();
});
const socialNav=document.querySelector('.intro-socials');if(socialNav&&!socialNav.querySelector('a'))socialNav.hidden=true;
updatePlayIcon();
setProgress(0,0,0);
raf=requestAnimationFrame(frame);
})();
