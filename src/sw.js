/* Cache d'abord : ouverture immédiate, même sans réseau. Le numéro vient de BUILD (app.js), ajouté par build.js. */
const C='jeux-v8',F=['./','jeux.js','peerjs.min.js','qrcode.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('x'))return;
  const p=e.request.mode==='navigate'||u.pathname.endsWith('/index.html')?new URL('./',location).href:u.origin+u.pathname;
  e.respondWith(caches.open(C).then(c=>c.match(p)).then(r=>r||fetch(e.request)))});
