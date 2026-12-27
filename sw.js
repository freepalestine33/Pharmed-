/* Pharmed hors ligne : l'application est gardée sur l'appareil et mise à jour en arrière-plan */
const CACHE="pharmed-1";
const D3="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js";
const FILES=["./","data.json","ddi.json","effets.js","visuals.js","classes.js","ddi.js","dose.js","icons.js","prix.js","partage.js","duel.js","ordo.js","remb.json","sync.js","auth.js","pwa.js","admin.js","manifest.webmanifest","icon-192.png","icon-512.png",D3];
const url=f=>new URL(f,self.registration.scope).href;

/* tout est téléchargé avant d'écrire : jamais un mélange d'anciens et de nouveaux fichiers */
async function download(){
 const got=await Promise.all(FILES.map(async f=>{const r=await fetch(url(f),{cache:"no-cache"});if(!r.ok||r.redirected&&f!==D3)throw new Error(f);return[url(f),r]}));
 const c=await caches.open(CACHE);let changed=false;
 for(const[u,r]of got){const old=await c.match(u);if(old&&u!==D3&&!changed){const[a,b]=await Promise.all([old.arrayBuffer(),r.clone().arrayBuffer()]),x=new Uint8Array(a),y=new Uint8Array(b);changed=x.length!==y.length||x.some((v,i)=>v!==y[i])}await c.put(u,r)}
 return changed}

self.addEventListener("install",e=>e.waitUntil(download().then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("pharmed-")&&k!==CACHE&&k!=="pharmed-polices")await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("message",e=>{if(e.data==="maj")e.waitUntil(download().then(changed=>{if(changed)e.source?.postMessage("nouvelle-version")}).catch(()=>{}))});

self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.startsWith("/api/"))return; // le compte et la synchronisation passent toujours par le réseau
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith((async()=>{const c=await caches.open("pharmed-polices"),hit=await c.match(r);if(hit)return hit;const n=await fetch(r);c.put(r,n.clone());return n})());
 const home=r.mode==="navigate"&&[url("./"),url("index.html")].includes(u.origin+u.pathname),key=home?url("./"):u.origin+u.pathname;
 if(home||FILES.some(f=>url(f)===key))e.respondWith(caches.open(CACHE).then(async c=>await c.match(key)||fetch(r)))});
