// Abre la app sin internet; si hay señal, trae la version nueva y avisa a la app para que se actualice sola.
const C='cuentas-3',F=['./','config.js','manifest.webmanifest','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cuentas-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function traer(c,k,r,g){const x=await fetch(r,{cache:'no-cache'});if(!x.ok)return x;
 const cambio=g&&k==='./'?(await x.clone().text())!==(await g.text()):false;await c.put(k,x.clone());
 if(cambio)for(const ms of[0,2000]){await new Promise(r=>setTimeout(r,ms));/* dos avisos: el primero puede llegar antes de que la app termine de abrir */
  for(const p of await self.clients.matchAll({type:'window',includeUncontrolled:true}))p.postMessage('nueva')}return x}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const k=r.mode==='navigate'?'./':r;
 e.respondWith(caches.open(C).then(async c=>{const g=await c.match(k),n=traer(c,k,r,g&&g.clone());if(g){e.waitUntil(n.catch(()=>{}));return g}return n}))});
