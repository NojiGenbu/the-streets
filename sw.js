// Online: always the newest game. Offline, or on a very slow connection: the copy saved last time.
const NAME='streets-97fb0e58be',FILES=['./','manifest.webmanifest','icon-yn-180.png','icon-yn-192.png','icon-yn-512.png','fonts/barlow-500.woff2','fonts/barlow-600.woff2','fonts/barlow-700.woff2','fonts/pirata.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('streets-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode!=='navigate')return e.respondWith(caches.match(r).then(h=>h||fetch(r)));
  e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match('./');
    const net=fetch(r.url,{cache:'no-cache'}).then(async a=>{if(a.ok)await c.put('./',a.clone());return a});e.waitUntil(net.catch(()=>{}));
    if(!old)return net;
    return Promise.race([net.then(a=>a.ok?a:old,()=>old.clone()),new Promise(f=>setTimeout(()=>f(old.clone()),4000))])})())});
