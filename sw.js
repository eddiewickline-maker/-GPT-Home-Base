const CACHE='home-base-chatgpt-v22-dixie-voice';
const FILES=['./capture.js',"./assets/field-bus.webp","./assets/field-cap.webp","./assets/field-console.webp","./assets/field-glass.webp","./assets/field-key.webp","./assets/field-latch.webp","./assets/field-loom.webp","./assets/field-patch.webp","./assets/field-red.webp","./assets/field-sides.webp","./field.css","./assets/deck-grain.webp",'./','./index.html','./manifest.webmanifest','./deck.css','./deck.css?v=13','./assets/ghost-console.webp','./assets/phosphor-oxblood.webp','./assets/phosphor-steel.webp','./assets/phosphor-192.png','./assets/phosphor-512.png','./assets/phosphor-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('home-base-chatgpt-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Handle Android shares locally. The browser carries the one-time payload
// across a same-tab navigation without putting it in a URL or the HTTP cache.
async function receiveShare(request){
 const origin=request.headers.get('Origin'),site=request.headers.get('Sec-Fetch-Site');
 const denied=new Response('Open a page in Chrome and use Share → Ghost Deck.',{status:403});
 if(request.mode!=='navigate'||(site&&!['none','same-origin'].includes(site))||
    (origin&&origin!=='null'&&origin!==self.location.origin))return denied;
 try{
  const form=await request.formData(),data={};
  for(const name of ['url','text','title']){
   const value=form.get(name)||'';
   if(typeof value!=='string'||value.length>16384)return denied;
   data[name]=value;
  }
  const payload=encodeURIComponent(JSON.stringify(data));
  return new Response('<!doctype html><meta charset="utf-8"><title>Ghost Deck</title>'+
   '<body style="background:#07120e;color:#afffcc" data-share="'+payload+'">Receiving link…'+
   '<script>try{sessionStorage.setItem("ghostDeck.incoming.v1",decodeURIComponent(document.body.dataset.share));location.replace("./")}catch{document.body.textContent="Storage unavailable. Open Ghost Deck and add the link manually."}</script>',
   {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
 }catch{return new Response('Cannot read this share. Try sharing one page from Chrome.',{status:400})}
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method==='POST'&&url.pathname===new URL('receive-share',self.registration.scope).pathname&&url.origin===self.location.origin){
  event.respondWith(receiveShare(event.request));return;
 }
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{});}return response;}).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});




