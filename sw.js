const CACHE='home-base-chatgpt-v19-android-dictation';
const FILES=["./assets/field-bus.webp","./assets/field-cap.webp","./assets/field-console.webp","./assets/field-glass.webp","./assets/field-key.webp","./assets/field-latch.webp","./assets/field-loom.webp","./assets/field-patch.webp","./assets/field-red.webp","./assets/field-sides.webp","./field.css","./assets/deck-grain.webp",'./','./index.html','./manifest.webmanifest','./deck.css','./deck.css?v=13','./assets/ghost-console.webp','./assets/phosphor-oxblood.webp','./assets/phosphor-steel.webp','./assets/phosphor-192.png','./assets/phosphor-512.png','./assets/phosphor-maskable-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('home-base-chatgpt-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{});}return response;}).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});




