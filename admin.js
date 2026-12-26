/* Tableau de bord administrateur. Les données sont protégées par le serveur ; ce fichier ne fait que les afficher. */
(()=>{
const h=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v===true?"":v)}e.append(...kids.filter(k=>k!=null&&k!==false));return e};
const api=async(action,data={})=>{let r,j;try{r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,action})});j=await r.json()}catch{throw new Error("Pas de connexion au serveur.")}if(!r.ok)throw new Error(j.error||"Erreur.");return j};
const fr=n=>n.toLocaleString("fr-FR");
const ref=()=>window.pharmedRef();
const roleName=r=>ref().ROLES.find(x=>x[0]===r)?.[2]||"Non renseigné";
const wilayaName=(w,p)=>w===99?(p?"Autre · "+p:"Hors d'Algérie"):w?`${String(w).padStart(2,"0")} · ${ref().WILAYAS[w-1]}`:"Non renseignée";
const DEVICES={telephone:"Téléphone",tablette:"Tablette",ordinateur:"Ordinateur"};
const ago=t=>{if(!t)return"jamais";const s=(Date.now()-new Date(t))/1000;return s<420?"en ligne":s<3600?`il y a ${Math.round(s/60)} min`:s<86400?`il y a ${Math.round(s/3600)} h`:`il y a ${Math.round(s/86400)} j`};

const css=document.createElement("style");
css.textContent=`#admin{position:fixed;inset:0;z-index:900;background:var(--bg);color:var(--fg);overflow-y:auto;overscroll-behavior:contain}
#admin[hidden]{display:none}.ad-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:color-mix(in srgb,var(--bg) 85%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.ad-bar h2{margin:0;flex:1;font-size:18px}.ad-btn{border:0;border-radius:99px;background:var(--soft);color:var(--acc);font:600 14px inherit;font-family:inherit;padding:8px 14px;cursor:pointer}
.ad-wrap{max-width:1100px;margin:0 auto;padding:16px 16px 48px;display:grid;gap:14px;grid-template-columns:repeat(12,1fr)}
.ad-card{grid-column:span 12;min-width:0;background:var(--card);border-radius:18px;padding:16px}.ad-card h3{margin:0 0 12px;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}
.ad-kpi{grid-column:span 6}.ad-kpi b{display:block;font-size:34px;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1.15}.ad-kpi span{font-size:13px;color:var(--mut)}.ad-kpi small{display:block;font-size:12px;color:var(--mut);margin-top:2px}
.ad-live b{color:#1F9D55}.ad-live span::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#30B158;margin-right:6px;animation:ad-p 1.6s infinite}@keyframes ad-p{50%{opacity:.3}}
@media(min-width:760px){.ad-kpi{grid-column:span 3}.ad-half{grid-column:span 6}}
.ad-cols{display:flex;align-items:flex-end;gap:3px;height:140px}.ad-col{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;cursor:pointer}.ad-col i{display:block;background:var(--acc);border-radius:4px 4px 0 0;min-height:2px}.ad-col.zero i{background:var(--line)}.ad-col.on i{filter:brightness(1.35)}
.ad-axis{display:flex;justify-content:space-between;margin-top:6px;font-size:11.5px;color:var(--mut)}.ad-read{margin:0 0 10px;font-size:13px;color:var(--mut);min-height:1.3em}
.ad-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;margin:9px 0;font-size:14px}.ad-line span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ad-line em{font-style:normal;color:var(--mut);font-variant-numeric:tabular-nums}.ad-line u{grid-column:1/-1;height:7px;border-radius:9px;background:var(--soft);text-decoration:none;overflow:hidden}.ad-line u i{display:block;height:100%;background:var(--acc);border-radius:9px}
.ad-search{width:100%;box-sizing:border-box;border:0;border-radius:11px;background:var(--soft);color:var(--fg);font:inherit;font-size:16px;padding:10px 12px;margin-bottom:6px}
.ad-user{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid var(--line);font-size:13px}.ad-user>div{min-width:0}.ad-user b{display:block;font-size:14.5px}.ad-user span{display:block;color:var(--mut);overflow-wrap:anywhere}.ad-user .r{text-align:right;flex:none}.ad-empty{color:var(--mut);font-size:14px;margin:4px 0}
.ad-msg{border-top:1px solid var(--line);padding:12px 0}.ad-msg.done{opacity:.55}.ad-msg p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px}.ad-msg small{display:block;color:var(--mut);overflow-wrap:anywhere}.ad-tags{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px}.ad-tags b{color:var(--acc)}.ad-tags span{background:var(--soft);border-radius:99px;padding:2px 9px}.ad-acts{display:flex;gap:8px;margin-top:8px}.ad-acts a{text-decoration:none}.ad-reset{font-size:12px;padding:5px 10px;margin-top:6px}textarea.ad-search{resize:vertical}`;
document.head.append(css);

const card=(title,cls,...kids)=>h("section",{class:"ad-card "+cls},title?h("h3",{},title):null,...kids);
const kpi=(value,label,note,cls="")=>card(null,"ad-kpi "+cls,h("b",{},value),h("span",{},label),note?h("small",{},note):null);
function columns(items){ // [{label,value}]
 const max=Math.max(1,...items.map(x=>x.value)),read=h("p",{class:"ad-read"}),bars=h("div",{class:"ad-cols"});
 const pick=(x,el)=>{read.textContent=`${x.label} : ${fr(x.value)}`;bars.querySelector(".on")?.classList.remove("on");el.classList.add("on")};
 for(const x of items){const i=h("i");i.style.height=x.value/max*100+"%";const c=h("div",{class:"ad-col"+(x.value?"":" zero"),role:"img",tabindex:0,"aria-label":`${x.label} : ${x.value}`},i);
  for(const ev of["click","mouseenter","focus"])c.addEventListener(ev,()=>pick(x,c));bars.append(c)}
 pick(items.at(-1),bars.lastChild);
 return[read,bars,h("div",{class:"ad-axis"},h("span",{},items[0].label),h("span",{},items.at(-1).label))]}
function ranks(pairs,total,limit=99){if(!pairs.length)return[h("p",{class:"ad-empty"},"Pas encore de données.")];
 const max=Math.max(...pairs.map(p=>p[1]));return pairs.slice(0,limit).map(([name,n])=>{const i=h("i");i.style.width=n/max*100+"%";
  return h("div",{class:"ad-line"},h("span",{},name),h("em",{},total?`${fr(n)} · ${Math.round(n/total*100)} %`:fr(n)),h("u",{},i))})}
const count=(list,key)=>Object.entries(list.reduce((o,u)=>{const k=key(u);if(k)o[k]=(o[k]||0)+1;return o},{})).sort((a,b)=>b[1]-a[1]);

function csv(users){const safe=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[["Nom","E-mail","Profil","Précision","Wilaya","Inscrit le","Dernière visite","Jours de visite","Réponses justes","Appareil"],
  ...users.map(u=>[u.name,u.email,roleName(u.role),u.detail,wilayaName(u.wilaya,u.place),u.joined,u.last_seen||"",u.days,u.answers,DEVICES[u.device]||""])];
 const a=h("a",{href:URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(safe).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"})),download:`pharmed-utilisateurs-${new Date().toISOString().slice(0,10)}.csv`});
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

const KINDS={erreur:"Erreur de fiche",probleme:"Problème",suggestion:"Suggestion"};
let root,timer,live,stats,liveBox,statBox,msgBox,msgs,seen=null,showDone=false,noteBox,noteText,noteState,tgBox,tgState,tgError;
function tgCard(){tgState=h("p",{class:"ad-empty"});tgError=h("p",{class:"ad-empty",role:"alert"});
 const set=async on=>{tgError.textContent="Patientez…";try{await api("tgSetup",{on});tgError.textContent="";loadLive()}catch(e){tgError.textContent=e.message}};
 return card("Canal Telegram obligatoire","",tgState,tgError,h("div",{class:"ad-acts"},h("button",{class:"ad-btn",type:"button",onclick:()=>set(true)},"Activer"),h("button",{class:"ad-btn",type:"button",onclick:()=>set(false)},"Désactiver")))}
const tgNow=(t,users)=>{if(!t)return;tgState.textContent=(t.on&&t.token?`Activé avec @${t.bot}.`:t.token?"Désactivé.":"Désactivé. Le jeton du bot n'est pas encore dans Vercel.")+` ${fr(t.verified)} vérifiés sur ${fr(users)}.`}
function noteCard(){noteText=h("textarea",{class:"ad-search",rows:3,maxlength:300,placeholder:"Ex. : Nouveau calculateur de dose disponible dans les réglages.","aria-label":"Texte de l'annonce"});noteState=h("p",{class:"ad-empty"});
 const send=async text=>{noteState.textContent="Envoi…";try{const r=await api("setNotice",{text});noteNow(r.notice);if(!text)noteText.value="";window.pharmedPing?.()}catch(e){noteState.textContent=e.message}};
 return card("Annonce à tous les utilisateurs","",noteText,noteState,h("div",{class:"ad-acts"},h("button",{class:"ad-btn",type:"button",onclick:()=>noteText.value.trim()&&send(noteText.value.trim())},"Publier"),h("button",{class:"ad-btn",type:"button",onclick:()=>send("")},"Retirer")))}
const noteNow=n=>{noteState.textContent=n?`En ligne : « ${n.text} » (visible en quelques minutes).`:"Aucune annonce en ligne."};
async function reset(u,button){if(!confirm(`Donner un mot de passe temporaire à ${u.name} (${u.email}) ?\n\nVérifiez d'abord que la demande vient bien de cette personne. Elle sera déconnectée de ses appareils.`))return;
 button.disabled=true;try{const{password}=await api("resetPassword",{id:u.id});prompt(`Mot de passe temporaire de ${u.email}. Copiez-le maintenant, il ne sera plus affiché. La personne doit le changer dans Réglages.`,password)}catch(e){alert(e.message)}button.disabled=false}
function drawMessages(err){if(!msgs){msgBox.replaceChildren(card("Messages des utilisateurs","",h("p",{class:"ad-empty"},err||"Chargement…")));return}
 const open=msgs.filter(r=>!r.done),list=showDone?msgs:open;
 const item=r=>h("div",{class:"ad-msg"+(r.done?" done":"")},h("div",{class:"ad-tags"},h("b",{},KINDS[r.kind]||r.kind),r.context?h("span",{},r.context):null),h("p",{},r.message),
  h("small",{},`${r.name} · ${r.email} · ${new Date(r.created_at).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"})}`),
  h("div",{class:"ad-acts"},h("button",{class:"ad-btn",type:"button",onclick:async e=>{e.target.disabled=true;try{await api("reportDone",{id:r.id,done:!r.done});r.done=!r.done;drawMessages();loadLive()}catch(x){e.target.disabled=false;drawMessages(x.message)}}},r.done?"Rouvrir":"Marquer traité"),
   h("a",{class:"ad-btn",href:`mailto:${encodeURIComponent(r.email).replace("%40","@")}?subject=${encodeURIComponent("Pharmed : votre message")}`},"Répondre")));
 msgBox.replaceChildren(card(`Messages des utilisateurs · ${open.length} à traiter`,"",err?h("p",{class:"ad-empty"},err):null,
  ...(list.length?list.map(item):[h("p",{class:"ad-empty"},"Aucun message à traiter.")]),
  msgs.length>open.length?h("button",{class:"ad-btn",type:"button",onclick:()=>{showDone=!showDone;drawMessages()}},showDone?"Masquer les traités":`Voir les traités (${msgs.length-open.length})`):null))}
async function loadMessages(){try{msgs=(await api("reports")).list;drawMessages()}catch(e){drawMessages(e.message)}}
function drawLive(err){if(err&&!live){liveBox.replaceChildren(card(null,"",h("p",{class:"ad-empty"},err)));return}
 const l=live;liveBox.replaceChildren(
  kpi(fr(l.online),"en ligne maintenant","7 dernières minutes","ad-live"),kpi(fr(l.active_today),"actifs aujourd'hui"),kpi(fr(l.users),"inscrits au total"),kpi(fr(l.new_today),"nouveaux aujourd'hui"),
  card("Qui est en ligne","",...(l.list.length?l.list.map(u=>h("div",{class:"ad-user"},h("div",{},h("b",{},u.name),h("span",{},`${roleName(u.role)} · ${wilayaName(u.wilaya,u.place)}`)),h("div",{class:"r"},h("span",{},DEVICES[u.device]||""),h("span",{},ago(u.last_seen))))):[h("p",{class:"ad-empty"},"Personne pour le moment.")]),
   h("p",{class:"ad-empty"},err||`Actualisé à ${new Date(l.at).toLocaleTimeString("fr-FR")}, toutes les 5 minutes, ou avec « Actualiser ».`)))}
function drawStats(){const s=stats,U=s.users,n=U.length,base=new Date(s.today+"T12:00:00Z");
 const days=[...Array(30)].map((_,i)=>{const d=new Date(base-(29-i)*86400000);return{key:d.toISOString().slice(0,10),label:d.toLocaleDateString("fr-FR",{day:"numeric",month:"short",timeZone:"UTC"})}});
 const months=[...Array(12)].map((_,i)=>{const d=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()-11+i,15));return{key:d.toISOString().slice(0,7),label:d.toLocaleDateString("fr-FR",{month:"short",year:"2-digit",timeZone:"UTC"})}});
 const by=(rows,k)=>Object.fromEntries(rows.map(r=>[r[k],r.n])),dv=by(s.daily,"day"),mv=by(s.monthly,"month");
 const series=(keys,get)=>columns(keys.map(k=>({label:k.label,value:get(k.key)||0})));
 const joinedDay=Object.fromEntries(count(U,u=>u.joined)),joinedMonth=Object.fromEntries(count(U,u=>u.joined.slice(0,7)));
 const old=U.filter(u=>u.joined<=days[22].key),back=old.filter(u=>u.back).length;
 const todayRow=s.daily.find(d=>d.day===s.today);
 const q=h("input",{class:"ad-search",type:"search",placeholder:"Chercher un nom, un e-mail, une wilaya…"}),list=h("div");
 const people=()=>{const f=q.value.trim().toLowerCase(),m=U.filter(u=>!f||[u.name,u.email,roleName(u.role),wilayaName(u.wilaya),u.detail].join(" ").toLowerCase().includes(f));
  list.replaceChildren(...m.slice(0,50).map(u=>h("div",{class:"ad-user"},h("div",{},h("b",{},u.name),h("span",{},u.email),h("span",{},`${roleName(u.role)}${u.detail?" ("+u.detail+")":""} · ${wilayaName(u.wilaya,u.place)}`)),h("div",{class:"r"},h("span",{},ago(u.last_seen)),h("span",{},`${fr(u.answers)} réponses justes`),h("span",{},`inscrit le ${new Date(u.joined+"T12:00:00").toLocaleDateString("fr-FR")}`),h("button",{class:"ad-btn ad-reset",type:"button",onclick:e=>reset(u,e.target)},"Mot de passe oublié")))),
   h("p",{class:"ad-empty"},m.length>50?`50 affichés sur ${fr(m.length)}. Cherchez, ou exportez la liste.`:`${fr(m.length)} utilisateur${m.length>1?"s":""}.`))};
 q.addEventListener("input",people);people();
 statBox.replaceChildren(
  kpi(fr(s.active.week),"actifs sur 7 jours"),kpi(fr(s.active.month),"actifs ce mois"),
  kpi(s.active.month?Math.round((dv[s.today]||0)/s.active.month*100)+" %":"–","fidélité","actifs du jour ÷ actifs du mois"),
  kpi(old.length?Math.round(back/old.length*100)+" %":"–","revenus après 7 jours",old.length?`${back} sur ${old.length}`:"pas encore mesurable"),
  card("Utilisateurs actifs par jour (30 jours)","ad-half",...series(days,k=>dv[k])),
  card("Nouveaux inscrits par jour (30 jours)","ad-half",...series(days,k=>joinedDay[k])),
  card("Utilisateurs actifs par mois","ad-half",...series(months,k=>mv[k])),
  card("Nouveaux inscrits par mois","ad-half",...series(months,k=>joinedMonth[k])),
  card("Réponses justes par jour","ad-half",...series(days,k=>s.answers[k])),
  card("Usage","ad-half",...ranks(count(U,u=>DEVICES[u.device]),U.filter(u=>u.device).length),
   h("p",{class:"ad-empty"},`Application installée : ${fr(U.filter(u=>u.installed).length)} sur ${fr(n)}.`),
   h("p",{class:"ad-empty"},todayRow?`Temps moyen aujourd'hui : environ ${Math.max(1,Math.round(todayRow.hits*5/todayRow.n))} min par personne.`:"Aucune visite aujourd'hui.")),
  card("Profils","ad-half",...ranks(count(U,u=>roleName(u.role)),n)),
  card("Wilayas","ad-half",...ranks(count(U,u=>wilayaName(u.wilaya)),n,12)),
  card("Spécialités et autres précisions","ad-half",...ranks(count(U,u=>u.detail?.trim()),0,10)),
  card("Médicaments les plus travaillés","ad-half",...ranks(s.top,0)),
  card("Utilisateurs","",q,list,h("button",{class:"ad-btn",type:"button",onclick:()=>csv(U)},"Exporter en CSV")))}

const visible=()=>root&&!root.hidden;
async function loadLive(){clearTimeout(timer);if(!visible())return;
 if(document.visibilityState==="visible")try{live=await api("live");drawLive();noteNow(live.notice);tgNow(live.tg,live.users);const mark=`${live.last_report}:${live.pending}`;if(mark!==seen){seen=mark;loadMessages()}}catch(e){drawLive(e.message)}
 if(visible()){clearTimeout(timer);timer=setTimeout(loadLive,300000)}}
async function loadStats(){if(!stats)statBox.replaceChildren(card(null,"",h("p",{class:"ad-empty"},"Chargement…")));
 try{stats=await api("stats");drawStats()}catch(e){if(!stats)statBox.replaceChildren(card(null,"",h("p",{class:"ad-empty"},e.message)))}}
const remember=on=>{try{on?sessionStorage.setItem("pharmed-admin","1"):sessionStorage.removeItem("pharmed-admin")}catch{}};
const close=()=>{root.hidden=true;clearTimeout(timer);remember(false)};
window.pharmedAdmin=()=>{
 if(!root){liveBox=h("div");msgBox=h("div");statBox=h("div");noteBox=noteCard();tgBox=tgCard();liveBox.style.display=msgBox.style.display=statBox.style.display="contents";
  root=h("div",{id:"admin",role:"dialog","aria-label":"Tableau de bord"},h("div",{class:"ad-bar"},h("h2",{},"Tableau de bord"),h("button",{class:"ad-btn",type:"button",onclick:()=>{seen=null;loadStats();loadLive()}},"Actualiser"),h("button",{class:"ad-btn",type:"button",onclick:close},"Fermer")),h("div",{class:"ad-wrap"},liveBox,msgBox,noteBox,tgBox,statBox));
  document.body.append(root);document.addEventListener("keydown",e=>{if(e.key==="Escape"&&visible())close()})}
 remember(true);root.hidden=false;root.scrollTop=0;seen=null;drawMessages();window.pharmedPing?.();setTimeout(loadLive,400);loadStats()};
/* rouvrir après un rechargement ; le serveur vérifie toujours le droit */
try{if(sessionStorage.getItem("pharmed-admin")&&JSON.parse(localStorage.getItem("pharmed-user"))?.admin)window.pharmedAdmin()}catch{}
})();
