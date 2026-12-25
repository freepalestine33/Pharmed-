/* Synchronisation de la progression entre les appareils d'un même compte */
(()=>{
let email=null,timer=0,busy=false,again=false,applying=false,last=0,failed=false;
const device=(()=>{try{let d=localStorage.getItem("pharmed-device");if(!d){d=Math.random().toString(36).slice(2,12).padEnd(8,"0");localStorage.setItem("pharmed-device",d)}return d}catch{return"appareil0"}})();
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
function collect(){const m={},d={},a={},t=box.t||{},tt=box.tt||{},todo=box.todo||{},act=box.activity||{},dev=box.dev||{};
 for(const k of Object.keys(box))if(k.includes("|"))m[k]=[box[k],t[k]||0];
 for(const k of new Set([...Object.keys(todo),...Object.keys(tt)]))d[k]=[todo[k]?1:0,tt[k]||0];
 for(const day of new Set([...Object.keys(act),...Object.keys(dev)])){const o={...dev[day]},others=sum(o)-(o[device]||0),mine=Math.max((act[day]||0)-others,o[device]||0);if(mine)o[device]=mine;a[day]=o}
 return{m,d,a}}
/* la modification la plus récente l'emporte ; les compteurs du jour s'additionnent par appareil */
function merge(x,y){const pick=(p={},q={})=>{const r={...p};for(const[k,v]of Object.entries(q))if(!r[k]||v[1]>r[k][1]||v[1]===r[k][1]&&v[0]>r[k][0])r[k]=v;return r};
 const a={...x.a};for(const[day,o]of Object.entries(y.a||{})){const r={...a[day]};for(const[k,n]of Object.entries(o))r[k]=Math.max(r[k]||0,n);a[day]=r}
 return{m:pick(x.m,y.m),d:pick(x.d,y.d),a}}
function apply(remote){const before=JSON.stringify(collect()),all=merge(collect(),remote);
 box.t={};box.tt={};box.todo={};box.activity={};box.dev=all.a;
 for(const[k,[v,t]]of Object.entries(all.m)){box[k]=v;box.t[k]=t}
 for(const[k,[v,t]]of Object.entries(all.d)){box.tt[k]=t;if(v)box.todo[k]=true}
 for(const[day,o]of Object.entries(all.a))box.activity[day]=sum(o);
 applying=true;save();applying=false;
 if(JSON.stringify(collect())!==before)window.pharmed?.refresh()}
const status=()=>!email?"":failed?"Synchronisation en attente de connexion.":last?`Progression synchronisée à ${new Date(last).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}.`:"Synchronisation…";
async function sync(keepalive=false){clearTimeout(timer);if(!email)return;if(busy){again=true;return}busy=true;const who=email;
 try{const body=JSON.stringify({action:"sync",email:who,data:collect()});
  const r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:keepalive&&body.length<60000});
  if(!r.ok)throw 0;const j=await r.json();if(email===who){apply(j.data);last=Date.now();failed=false}}catch{failed=true}
 busy=false;const el=document.getElementById("au-sync");if(el)el.textContent=status();if(again){again=false;soon()}}
const soon=()=>{if(applying||!email)return;clearTimeout(timer);timer=setTimeout(sync,1500)};
window.onProgress=soon;
window.pharmedSync={status,
 start(u){if(email===u.email)return;email=u.email;last=0;
  if(box.owner&&box.owner!==email){box={};window.pharmed?.refresh()} // autre compte sur le même appareil
  box.owner=email;applying=true;save();applying=false;sync()},
 flush:()=>sync(),stop(){email=null;clearTimeout(timer)}};
document.addEventListener("visibilitychange",()=>sync(document.visibilityState==="hidden"));
addEventListener("online",()=>sync());addEventListener("pagehide",()=>sync(true));
setInterval(()=>{if(document.visibilityState==="visible")sync()},30000);
})();
