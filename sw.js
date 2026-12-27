const C='jeux-v7',F=['./','index.html','style.css','icons.js','mots.js','qrcode.js','peerjs.min.js','tables.js','app.js','undercover.js','loupgarou.js','petitbac.js','motscodes.js','plusquune.js','douze.js','main.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return r}).catch(()=>caches.match(u.origin+u.pathname)))});
