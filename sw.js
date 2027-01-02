// Online: always the newest game. Offline, or on a very slow connection: the copy saved last time.
// A page is only saved together with its scripts, when a new version installs, so the saved copy always fits together.
// Scripts carry their version in the address (?v=), so a new page never runs with old scripts.
const NAME='streets-ff6ccfcf45',PAGES=['./','pvp.html'],FILES=["three.js?v=abad322b8b", "models.js?v=e681850cf3", "kit.js?v=ed15ec6559", "world.js?v=ff2e11df23", "people.js?v=bd4200acdd", "limp.js?v=b383274e54", "rooms.js?v=54348494c8", "rules.js?v=9badb64372", "fight.js?v=3d0dd9747b", "table.js?v=b1c8f8cfcc", "game.js?v=433480df2a", "style.css?v=60f9f5e95d", "pic/automatic-glock.webp", "pic/bbaby.webp", "pic/bulletproof-vest.webp", "pic/capo.webp", "pic/dealer.webp", "pic/double-tap.webp", "pic/gang-member.webp", "pic/get-back.webp", "pic/hollow-points.webp", "pic/lex.webp", "pic/mini-ak.webp", "pic/quick-draw.webp", "pic/rapper.webp", "pic/real-one.webp", "pic/silencer.webp", "pic/ski-mask.webp", "pic/slime.webp", "pic/snitch.webp", "pic/spice.webp", "pic/trackhawk.webp", "pic/trapper.webp", "pic/yn.webp", "fonts/barlow-500.woff2", "fonts/barlow-600.woff2", "fonts/barlow-700.woff2", "fonts/pirata.woff2", "icon-yn-180.png", "icon-yn-192.png", "icon-yn-512.png", "manifest.webmanifest"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(async c=>{await Promise.all([...PAGES,...FILES].map(async f=>{const old=f.includes('?v=')&&await caches.match(f);if(old)return c.put(f,old);const a=await fetch(new Request(f,{cache:'reload'}));if(!a.ok)throw Error(f);await c.put(f,a)}))}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('streets-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode!=='navigate')return e.respondWith(caches.match(r).then(h=>h||fetch(r)));
  const page=/pvp\.html/.test(r.url)?'pvp.html':'./';
  e.respondWith((async()=>{const c=await caches.open(NAME),old=await c.match(page);
    const net=fetch(r.url,{cache:'no-cache'});e.waitUntil(net.catch(()=>{}));
    if(!old)return net;
    return Promise.race([net.then(a=>a.ok?a:old.clone(),()=>old.clone()),new Promise(f=>setTimeout(()=>f(old.clone()),4000))])})())});
