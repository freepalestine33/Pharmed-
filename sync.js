/* Synchronisation de la progression entre les appareils d'un même compte */
(()=>{
let email=null,timer=0,busy=false,again=false,applying=false,last=0,failed=false,dirty=false,since=0,retry=0,wait=30000;
/* le serveur n'est appelé que s'il y a quelque chose à envoyer, ou au retour sur l'application */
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
async function sync(keepalive=false){clearTimeout(timer);clearTimeout(retry);if(!email)return;if(busy){again=true;return}busy=true;const who=email;dirty=false;since=0;
 try{const body=JSON.stringify({action:"sync",email:who,data:collect()});
  const r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:keepalive&&body.length<60000});
  if(!r.ok)throw 0;const j=await r.json();if(email===who){apply(j.data);last=Date.now();failed=false;wait=30000}}catch{failed=true;dirty=true;if(email===who){retry=setTimeout(()=>{if(document.visibilityState==="visible")sync()},wait);wait=Math.min(wait*2,300000)}}
 busy=false;const el=document.getElementById("au-sync");if(el)el.textContent=status();if(again){again=false;if(dirty)arm()}}
/* les réponses sont regroupées : envoi 20 s après la dernière, et au plus tard après 2 min */
const arm=()=>{clearTimeout(timer);since=since||Date.now();timer=setTimeout(()=>sync(),Math.max(0,Math.min(20000,since+120000-Date.now())))};
window.onProgress=()=>{if(applying||!email)return;dirty=true;arm()};
const back=()=>{if(dirty||Date.now()-last>60000)sync()};
window.pharmedSync={status,
 start(u){if(email===u.email)return;email=u.email;last=0;
  if(box.owner&&box.owner!==email){box={};window.pharmed?.refresh()} // autre compte sur le même appareil
  box.owner=email;applying=true;save();applying=false;sync()},
 flush:()=>sync(),settle:()=>dirty?sync():Promise.resolve(),email:()=>email,stop(){email=null;dirty=false;since=0;clearTimeout(timer);clearTimeout(retry)}};
/* classement, affiché dans Mémoriser */
const css=document.createElement("style");
css.textContent=`.rank h3{display:flex;justify-content:space-between;margin:0 0 6px}.rank ol{list-style:none;margin:0;padding:0}
.rank li,.rank .you{display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:12px}.rank li>i{font-style:normal;font-size:13px;font-weight:700;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;flex:none;background:var(--soft)}.rank li:nth-child(1)>i{background:#E9B949;color:#3A2A00}.rank li:nth-child(2)>i{background:#C9CDD3;color:#222}.rank li:nth-child(3)>i{background:#D19A6A;color:#2E1600}.champ>i{display:grid;place-items:center;color:#B7860B}.rank li>b,.rank .you>b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rank span{color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.st-group .rank .you>b{white-space:normal}.rank li.me{background:color-mix(in srgb,var(--acc) 12%,transparent)}.rank .you{margin-top:8px;background:var(--soft)}.rank .you>i{font-style:normal;font-weight:700;color:var(--acc);min-width:28px;text-align:center}.rank p{margin:8px 2px 0;font-size:12px;color:var(--mut)}.rank .champ{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:10px;border-radius:12px;background:rgba(242,184,40,.16)}.champ>i{font-style:normal;font-size:24px;width:28px;text-align:center}.champ>div{flex:1;min-width:0}.champ small{display:block;font-size:11.5px;color:var(--mut)}.champ b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rank .invite{width:100%;margin-top:10px;border:0;border-radius:12px;padding:11px;background:color-mix(in srgb,var(--acc) 12%,transparent);color:var(--acc);font-weight:600;cursor:pointer}`;
document.head.append(css);
let seen=null,at=0;
const monthName=m=>new Date(m+"-15T12:00:00").toLocaleDateString("fr-FR",{month:"long"});
const thisMonth=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`};
const de=m=>(/^[ao]/.test(monthName(m))?"d'":"de ")+monthName(m);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function draw(box_,data,note){const month=data?.month||thisMonth(),title=node("h3",null,`Classement ${de(month)}`),list=node("ol"),me=data?.me,parts=[title],c=data?.champion;
 if(c){const w=node("div","champ"),t=node("div");t.append(node("small",null,`Champion ${de(c.month)}`),node("b",null,c.name));const crown=node("i",null);crown.append(window.ic("trophy",22));w.append(crown,t,node("span",null,`${c.points.toLocaleString("fr-FR")} pts`));parts.push(w)}
 (data?.top||[]).forEach((r,i)=>{const li=node("li",r.me?"me":"");li.append(node("i",null,String(i+1)),node("b",null,r.name),node("span",null,`${r.points.toLocaleString("fr-FR")} pts`));list.append(li)});
 if(data){if(data.top.length)parts.push(list);
  const you=node("div","you");
  if(me.place)you.append(node("i",null,me.place===1?"1er":`${me.place}e`),node("b",null,"Votre place"),node("span",null,`${me.points.toLocaleString("fr-FR")} pts`));
  else you.append(node("b",null,"Répondez juste pour entrer au classement"),node("span",null,`${me.points.toLocaleString("fr-FR")} pts`));
  parts.push(you)}
 parts.push(node("p",null,note||`Classement ${de(month)}, remis à zéro le 1er de chaque mois. 10 points par bonne réponse, 1 000 par jour au maximum.`));
 const invite=node("button","invite","Inviter des amis");invite.type="button";invite.onclick=()=>window.pharmedShare?.();parts.push(invite);box_.replaceChildren(...parts)}
async function load(box_){const who=email,key="pharmed-rank";
 if(seen?.who!==who){seen=null;at=0;try{const s=JSON.parse(localStorage.getItem(key));if(s?.who===who)seen=s}catch{}}
 if(seen&&seen.data.month!==thisMonth()){seen=null;at=0}
 draw(box_,seen?.data,seen?null:"Chargement…");const pending=dirty;await window.pharmedSync.settle();
 if(seen&&!pending&&Date.now()-at<60000)return;
 try{const r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"ranking"})});if(!r.ok)throw 0;const data=await r.json();if(email!==who)return;
  seen={who,data};at=Date.now();try{localStorage.setItem(key,JSON.stringify(seen))}catch{}draw(box_,data)}
 catch{draw(box_,seen?.data,seen?"Hors ligne : dernier classement connu.":"Le classement s'affichera dès que la connexion reviendra.")}}
window.classement=()=>{if(!email)return null;const s=node("section","panel rank");s.setAttribute("aria-label","Classement");load(s);return s};
window.classement.reset=()=>{at=0};

/* présence, pour les statistiques : au démarrage, au retour, puis toutes les 5 minutes à l'écran */
let pinged=0;
const ping=()=>{if(!email||document.visibilityState!=="visible"||!navigator.onLine||Date.now()-pinged<290000)return;pinged=Date.now();
 const w=Math.min(screen.width,screen.height),device=!matchMedia("(pointer:coarse)").matches?"ordinateur":w<600?"telephone":"tablette";
 fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"ping",device,installed:matchMedia("(display-mode: standalone)").matches||navigator.standalone===true})}).then(r=>r.ok?r.json():null).then(j=>j&&window.pharmedNotice?.(j.notice)).catch(()=>{})};
setInterval(ping,30000);addEventListener("focus",ping);document.addEventListener("visibilitychange",ping);setTimeout(ping,4000);
window.pharmedPing=()=>{pinged=0;ping()};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="hidden")back();else if(dirty)sync(true)});
addEventListener("focus",back);addEventListener("online",()=>sync());addEventListener("pagehide",()=>{if(dirty)sync(true)});
})();
