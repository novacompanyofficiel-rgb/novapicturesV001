// NOVA PICTURES — reconnaît n'importe quel lien vidéo mis dans config.js.
// Fichier MP4 (local ou https)  → lecteur vidéo du site
// YouTube, YouTube Shorts, Vimeo, Google Drive, TikTok, Instagram, Facebook → lecteur intégré de la plateforme
(()=>{
'use strict';
const clean=v=>String(v||'').trim();
function parse(raw,{autoplay=true,muted=false}={}){
  let url=clean(raw);
  if(!url)return {kind:'none'};
  // Only web links (http/https, upgraded to https) or local paths; anything else (javascript:, data:…) is ignored.
  if(/^[a-z][a-z0-9+.-]*:/i.test(url)&&!/^https?:\/\//i.test(url))return {kind:'none'};
  url=url.replace(/^http:\/\//i,'https://');
  // Local file or direct media file
  if(!/^https?:\/\//i.test(url)||/\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url))return {kind:'file',src:url};
  let u;try{u=new URL(url)}catch(e){return {kind:'none'}}
  if(u.protocol!=='https:')return {kind:'none'};
  const host=u.hostname.replace(/^www\.|^m\./,'');
  const ap=autoplay?1:0,mu=muted?1:0;
  let m;
  // Cloudflare Stream hosts an adaptive player and selects the bitrate for the visitor.
  if(/^customer-[a-z0-9]+\.cloudflarestream\.com$/.test(host)){
    const id=u.pathname.match(/^\/([a-f0-9]{32})(?:\/iframe)?\/?$/i)?.[1];
    if(!id||u.username||u.password||u.port)return {kind:'none'};
    const player=new URL('/'+id+'/iframe',u.origin);
    player.searchParams.set('autoplay',String(autoplay));
    player.searchParams.set('muted',String(muted));
    return {...embed('cloudflare',player.href),poster:u.origin+'/'+id+'/thumbnails/thumbnail.jpg?width=480'};
  }
  // YouTube: watch?v=, youtu.be/, /shorts/, /embed/, /live/
  if(host==='youtu.be'){const id=u.pathname.slice(1).split('/')[0];if(id)return embed('youtube',`https://www.youtube-nocookie.com/embed/${id}?autoplay=${ap}&mute=${mu}&rel=0&playsinline=1&modestbranding=1`)}
  if(/(^|\.)youtube(-nocookie)?\.com$/.test(host)){
    const id=u.searchParams.get('v')||((m=u.pathname.match(/\/(shorts|embed|live)\/([\w-]{6,})/))&&m[2]);
    if(id)return embed('youtube',`https://www.youtube-nocookie.com/embed/${id}?autoplay=${ap}&mute=${mu}&rel=0&playsinline=1&modestbranding=1`,/\/shorts\//.test(u.pathname));
  }
  // Vimeo
  if(host==='vimeo.com'||host==='player.vimeo.com'){if((m=u.pathname.match(/(\d{6,})/)))return embed('vimeo',`https://player.vimeo.com/video/${m[1]}?autoplay=${ap}&muted=${mu}&playsinline=1&title=0&byline=0`)}
  // Google Drive (fichier partagé « Toute personne disposant du lien »)
  if(host==='drive.google.com'){const id=((m=u.pathname.match(/\/file\/d\/([\w-]+)/))&&m[1])||u.searchParams.get('id');if(id)return embed('drive',`https://drive.google.com/file/d/${id}/preview`)}
  // TikTok
  if(/(^|\.)tiktok\.com$/.test(host)){if((m=u.pathname.match(/\/video\/(\d+)/)))return embed('tiktok',`https://www.tiktok.com/player/v1/${m[1]}?autoplay=${ap}&music_info=0&description=0&rel=0`,true)}
  // Instagram reel / post
  if(host==='instagram.com'){if((m=u.pathname.match(/\/(reel|reels|p|tv)\/([\w-]+)/)))return embed('instagram',`https://www.instagram.com/${m[1]==='reels'?'reel':m[1]}/${m[2]}/embed/`,true)}
  // Facebook video / reel
  if(host==='facebook.com'||host==='fb.watch')return embed('facebook',`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=${ap?'true':'false'}`);
  // Any other https link is treated as a direct file
  return {kind:'file',src:url};
}
function embed(provider,src,vertical=false){return {kind:'embed',provider,src,vertical}}
function frame(info,title){
  const f=document.createElement('iframe');
  // Permissions BEFORE the address: the browser only applies "allow=autoplay" if it is set when the player starts loading
  // (otherwise YouTube is refused autoplay and freezes on its pause icon).
  f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
  f.referrerPolicy='strict-origin-when-cross-origin';f.loading='eager';
  f.title=title||'Vidéo NOVA PICTURES';f.className='video-embed';f.src=info.src;
  return f;
}
window.NOVA_VIDEO=Object.freeze({parse,frame});
})();
