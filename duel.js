/* Compétition entre amis : mêmes questions, même chronomètre, classement à la fin.
   Toute la partie suit une horloge commune : le serveur n'est interrogé qu'à la correction de chaque question. */
(()=>{
const REVEAL=4000,LETTERS="ABCD";
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):v===false||v==null?0:e.setAttribute(n,v===true?"":v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
const api=async(action,data={})=>{let r,j;try{r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data})});j=await r.json()}catch{throw Object.assign(new Error("Pas de connexion. La compétition a besoin d'Internet."),{offline:true})}if(!r.ok)throw Object.assign(new Error(j.error||"Erreur."),{status:r.status});return j};
const store=v=>{try{if(v===undefined)return sessionStorage.getItem("pharmed-duel");v?sessionStorage.setItem("pharmed-duel",v):sessionStorage.removeItem("pharmed-duel")}catch{}return null};
let root=null,timers=[],token=0;
const stop=()=>{timers.forEach(clearTimeout);timers=[];token++};
const later=(f,ms)=>{const id=setTimeout(f,ms);timers.push(id);return id};
function close(){stop();store(null);root?.remove();root=null}
function screen(title,...body){if(!root){root=h("div",{id:"duel",role:"dialog","aria-label":"Compétition"});document.body.append(root)}
 root.replaceChildren(h("div",{class:"du-wrap"},h("div",{class:"du-bar"},h("h2",{},title),h("button",{type:"button",class:"sheet-x","aria-label":"Quitter la compétition",onclick:close},window.ic("x",16))),...body));root.scrollTop=0}
/* le code reçu dans un lien ou saisi à la main */
const cleanCode=v=>String(v||"").toUpperCase().replace(/[^A-Z2-9]/g,"").slice(0,6);

function home(error=""){stop();store(null);
 const code=h("input",{class:"du-code-in",maxlength:6,autocapitalize:"characters",autocomplete:"off",placeholder:"CODE","aria-label":"Code de la partie"});
 const msg=h("p",{class:"du-err",role:"alert"},error);
 screen("Compétition",h("p",{class:"du-lead"},"Mêmes questions, même chronomètre. Le plus juste et le plus rapide gagne."),
  h("button",{type:"button",class:"px-go",onclick:create},"Créer une partie"),
  h("div",{class:"du-card"},h("h3",{},"Rejoindre avec un code"),h("form",{class:"du-join",onsubmit:e=>{e.preventDefault();join(cleanCode(code.value))}},code,h("button",{class:"px-go"},"Rejoindre"))),msg)}

function create(){const api_=window.pharmed;if(!api_)return home("Les médicaments sont encore en cours de chargement.");
 const systems=api_.systems(),types=new Set(["qcm","classe"]);
 const system=h("select",{},h("option",{value:""},"Tous les systèmes"),...systems.map(s=>h("option",{value:s.i},s.name)));
 const sub=h("select",{}),fill=()=>{const s=systems.find(x=>String(x.i)===system.value);sub.replaceChildren(h("option",{value:""},"Toutes les classes"),...(s?.subs||[]).map(x=>h("option",{value:x.v},x.name)));sub.disabled=!s};system.addEventListener("change",fill);fill();
 const chips=h("div",{class:"du-chips"},...[["qcm","Trouver la DCI"],["marque","Trouver la marque"],["classe","Classe et propriétés"],["vf","Vrai ou faux"]].map(([v,t])=>h("button",{type:"button","aria-pressed":String(types.has(v)),onclick:e=>{types.has(v)?types.delete(v):types.add(v);e.currentTarget.setAttribute("aria-pressed",String(types.has(v)))}},t)));
 const n=h("select",{},...[5,10,15,20,30].map(v=>h("option",{value:v},v+" questions")));n.value=10;
 const secs=h("select",{},h("option",{value:0},"Automatique (selon la longueur)"),...[10,15,20,30,45].map(v=>h("option",{value:v},v+" secondes")));
 const msg=h("p",{class:"du-err",role:"alert"}),go=h("button",{class:"px-go"},"Créer la partie");
 const f=(l,c)=>h("label",{},l,c);
 screen("Nouvelle partie",h("form",{class:"px-form du-card",onsubmit:async e=>{e.preventDefault();if(!types.size){msg.textContent="Choisissez au moins un type de question.";return}
   const questions=api_.questions({system:system.value===""?"":+system.value,sub:sub.value,n:+n.value,types:[...types]});
   if(questions.length<3){msg.textContent="Pas assez de médicaments dans ce choix. Élargissez la sélection.";return}
   go.disabled=true;msg.textContent="";
   const title=(sub.value?sub.selectedOptions[0].text:system.value===""?"Tous les systèmes":system.selectedOptions[0].text);
   try{lobby(await api("duelCreate",{title,questions,seconds:+secs.value}))}catch(x){msg.textContent=x.message;go.disabled=false}}},
  f("Système",system),f("Classe",sub),h("div",{class:"du-label"},"Types de questions",chips),f("Nombre",n),f("Temps par question",secs),msg,go),
  h("button",{type:"button",class:"du-link",onclick:()=>home()},"Retour"))}

async function join(code){if(code.length!==6)return home("Le code contient 6 caractères.");
 try{const t=performance.now(),s=await api("duelJoin",{code});s.lag=(performance.now()-t)/2;enter(s)}catch(x){home(x.message)}}
const enter=s=>s.startsIn===null?lobby(s):play(s);

const people=(list,scores)=>h("ol",{class:"du-list"},...list.map((p,i)=>h("li",{class:p.me?"me":""},h("i",{},scores?String(i+1):window.ic("user",15)),h("b",{},p.name+(p.me?" (vous)":"")),scores?h("span",{},`${p.points.toLocaleString("fr-FR")} pts`):null)));

function lobby(s,since=Date.now()){stop();store(s.code);const mine=token;
 const link=`${location.origin}/?duel=${s.code}`,note=h("p",{class:"px-n",role:"status"});
 const list=h("div",{},people(s.players)),count=h("h3",{},`${s.players.length} joueur${s.players.length>1?"s":""}`);
 const invite=async()=>{const data={title:"Compétition Pharmed",text:`Je te défie sur Pharmed (${s.title}, ${s.count} questions). Code : ${s.code}`,url:link};
  try{if(navigator.share)await navigator.share(data);else{await navigator.clipboard.writeText(`${data.text} ${link}`);note.textContent="Invitation copiée."}}catch(e){if(e.name!=="AbortError")note.textContent="Envoyez ce code à vos amis : "+s.code}};
 screen(s.title,h("div",{class:"du-card du-center"},h("small",{},"Code de la partie"),h("strong",{class:"du-code"},s.code),h("p",{class:"px-n"},`${s.count} questions · jusqu'à 20 joueurs`),h("button",{type:"button",class:"btn du-inv",onclick:invite},window.ic("share",16),"Inviter des amis"),note),
  h("div",{class:"du-card"},count,list),
  s.host?h("button",{type:"button",class:"px-go",onclick:async e=>{e.currentTarget.disabled=true;const b=e.currentTarget;try{const t=performance.now(),n=await api("duelStart",{code:s.code});n.lag=(performance.now()-t)/2;play(n)}catch(x){note.textContent=x.message;b.disabled=false}}},"Lancer la partie"):h("p",{class:"du-lead"},"En attente du lancement par le créateur…"));
 const poll=async()=>{if(token!==mine)return;
  if(Date.now()-since>600000){note.textContent="Actualisation en pause.";list.append(h("button",{type:"button",class:"btn wide",onclick:()=>lobby(s)},"Reprendre"));return}
  if(document.visibilityState==="visible")try{const t=performance.now(),n=await api("duelState",{code:s.code});if(token!==mine)return;n.lag=(performance.now()-t)/2;
    if(n.startsIn!==null)return play(n);s=n;list.replaceChildren(people(n.players));count.textContent=`${n.players.length} joueur${n.players.length>1?"s":""}`}
   catch(x){note.textContent=x.message;if(x.status===404)return}
  later(poll,3500)};
 later(poll,3500)}

function play(state){stop();store(state.code);const mine=token;
 let s=state,begin=performance.now()+s.startsIn-(s.lag||0),shown="",answered={};
 const line=[];let t=0;for(const q of s.questions){line.push({from:t,to:t+q.t*1000});t+=q.t*1000+REVEAL}
 s.questions.forEach((q,i)=>{if(q.mine!==null)answered[i]=q.mine});
 let bar=null,left=null,opts=[],info=null,board=null;
 const standings=()=>h("div",{class:"du-card"},h("h3",{},"Classement"),people(s.players.slice(0,5),true));
 const paint=i=>{const q=s.questions[i],c=answered[i],a=q.a;
  opts.forEach((b,j)=>{b.disabled=c!==undefined||a!==null;b.className="du-opt"+(a!==null&&j===a?" good":a!==null&&j===c?" bad":c===j?" sel":a!==null?" dim":"")})};
 const answer=async(i,j)=>{if(answered[i]!==undefined||performance.now()-begin>line[i].to)return;answered[i]=j;paint(i);
  try{const r=await api("duelAnswer",{code:s.code,i,choice:j});if(token!==mine)return;s.questions[i].a=r.a;if(r.good)window.pharmed?.count();paint(i);info.textContent=r.good?`Juste : +${r.gained} points`:"Raté. La bonne réponse est en vert.";info.className="du-info "+(r.good?"ok":"ko")}
  catch(x){if(token!==mine)return;info.textContent=x.message;info.className="du-info ko";if(x.offline){delete answered[i];paint(i)}}};
 const question=i=>{const q=s.questions[i];bar=h("i");left=h("span",{class:"du-left"});info=h("p",{class:"du-info",role:"status"});board=h("div");
  opts=q.o.map((o,j)=>h("button",{type:"button",class:"du-opt",onclick:()=>answer(i,j)},h("em",{},LETTERS[j]),h("span",{},o)));
  screen(`Question ${i+1} / ${s.count}`,h("div",{class:"du-time"},h("div",{class:"du-track"},bar),left),h("div",{class:"du-q"},h("small",{},q.k),h("h3",{},q.s)),...opts,info,board);paint(i)};
 const reveal=async i=>{try{const n=await api("duelState",{code:s.code});if(token!==mine)return;s=n;if(shown!=="r"+i)return;paint(i);board.replaceChildren(standings());
   if(answered[i]===undefined){info.textContent="Temps écoulé. La bonne réponse est en vert.";info.className="du-info ko"}}catch(x){if(token===mine&&info)info.textContent=x.message}};
 const tick=()=>{if(token!==mine)return;const at=performance.now()-begin;
  if(at<0){const n=Math.ceil(at/-1000);if(shown!=="c"+n){shown="c"+n;screen(s.title,h("div",{class:"du-count"},h("strong",{},String(n)),h("p",{},"Préparez-vous")))}}
  else{const i=line.findIndex(w=>at<w.to+REVEAL);
   if(i<0)return finish();
   if(at<line[i].to){if(shown!=="q"+i){shown="q"+i;question(i)}const r=line[i].to-at;bar.style.width=`${r/(line[i].to-line[i].from)*100}%`;bar.classList.toggle("low",r<5000);left.textContent=Math.ceil(r/1000)+" s"}
   else if(shown!=="r"+i){if(shown!=="q"+i)question(i);shown="r"+i;bar.style.width="0%";left.textContent="0 s";opts.forEach(b=>b.disabled=true);later(()=>reveal(i),900)}}
  later(tick,200)};
 const finish=()=>{let tries=0;screen(s.title,h("p",{class:"du-lead"},"Calcul des résultats…"));
  const load=async()=>{try{const n=await api("duelState",{code:s.code});if(token!==mine)return;s=n;results(n)}catch(x){if(token!==mine)return;if(!tries)screen(s.title,h("p",{class:"du-err"},x.message))}
   if(++tries<4)later(load,4000)};
  later(load,2800)};
 tick()}

function results(s){const me=s.players.findIndex(p=>p.me),p=s.players[me];
 screen("Résultats",h("div",{class:"du-card du-center"},h("span",{class:"du-cup"},window.ic("trophy",40)),h("h3",{},me===0?"Vous gagnez !":`Vous êtes ${me+1}e sur ${s.players.length}`),h("p",{class:"px-n"},`${p.good} / ${s.count} bonnes réponses · ${p.points.toLocaleString("fr-FR")} points`)),
  h("div",{class:"du-card"},people(s.players,true)),
  h("details",{class:"du-card du-review"},h("summary",{},"Revoir les réponses"),...s.questions.map((q,i)=>h("div",{class:"du-rev"},h("small",{},`${i+1}. ${q.k} ${q.s}`),h("b",{},q.a===null?"":q.o[q.a]),q.mine===q.a?null:h("span",{},q.mine===null?"Sans réponse":"Votre réponse : "+q.o[q.mine])))),
  h("button",{type:"button",class:"px-go",onclick:()=>{store(null);create()}},"Nouvelle partie"),h("button",{type:"button",class:"du-link",onclick:close},"Terminer"))}

function open(){stop();const saved=store();if(saved)join(saved);else home()}
window.duel={open,join:c=>{screen("Compétition",h("p",{class:"du-lead"},"Connexion à la partie…"));join(cleanCode(c))}};

/* lien d'invitation (?duel=CODE) ou rechargement pendant une partie : on attend le compte et les données */
const fromLink=cleanCode(new URLSearchParams(location.search).get("duel"));
if(fromLink){store(fromLink);history.replaceState(null,"",location.pathname)}
if(store()){let n=0;const wait=()=>{if(window.pharmedSync?.email()&&window.pharmed){window.duel.join(store())}else if(++n<600)setTimeout(wait,500)};setTimeout(wait,500)}

const css=document.createElement("style");css.textContent=`#duel{position:fixed;inset:0;z-index:950;background:var(--bg);color:var(--fg);overflow-y:auto;overscroll-behavior:contain}
.du-wrap{max-width:560px;margin:0 auto;padding:0 16px calc(32px + env(safe-area-inset-bottom));display:grid;gap:12px}
.du-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 0 10px;background:var(--bg)}.du-bar h2{flex:1;margin:0;font-size:20px;letter-spacing:-.02em}
.du-lead{margin:0;color:var(--mut);text-align:center;font-size:15px}.du-card{background:var(--card);border-radius:20px;padding:16px;margin:0}.du-card h3{margin:0 0 10px;font-size:17px;color:var(--fg);text-transform:none;letter-spacing:-.01em}.du-center{text-align:center}.du-center h3{margin:8px 0 2px;font-size:24px}
.du-label{display:grid;gap:6px;font-size:12.5px;font-weight:600;color:var(--mut)}.du-chips{display:flex;flex-wrap:wrap;gap:8px}.du-chips button{border:1.5px solid var(--line);background:none;color:var(--fg);border-radius:99px;padding:8px 14px;font:inherit;font-size:14px;font-weight:500;cursor:pointer}.du-chips [aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--onacc,#fff)}
.du-join{display:grid;grid-template-columns:1fr auto;gap:8px}.du-join .px-go{padding:0 20px}.du-code-in{min-width:0;font:700 22px ui-monospace,monospace;letter-spacing:.25em;text-align:center;text-transform:uppercase;border:2px solid transparent;border-radius:14px;background:var(--soft);color:var(--fg);outline:0}.du-code-in:focus{border-color:var(--acc)}
.du-code{display:block;font:700 42px ui-monospace,monospace;letter-spacing:.18em;margin:6px 0}.du-inv{display:inline-flex;align-items:center;gap:8px}
.du-list{list-style:none;margin:0;padding:0}.du-list li{display:flex;align-items:center;gap:12px;padding:9px 8px;border-radius:12px}.du-list li.me{background:color-mix(in srgb,var(--acc) 14%,transparent)}.du-list i{width:28px;height:28px;flex:none;border-radius:50%;background:var(--soft);display:grid;place-items:center;font-style:normal;font-weight:700;font-size:13px}.du-list b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.du-list span{color:var(--mut);font-variant-numeric:tabular-nums}
.du-time{display:flex;align-items:center;gap:10px}.du-track{flex:1;height:6px;border-radius:9px;background:var(--soft);overflow:hidden}.du-track i{display:block;height:100%;width:100%;background:var(--acc);border-radius:9px;transition:width .2s linear}.du-track i.low{background:#E8710A}.du-left{font-variant-numeric:tabular-nums;font-weight:700;min-width:38px;text-align:right}
.du-q{background:var(--card);border-radius:20px;padding:22px 16px;text-align:center}.du-q small{color:var(--mut);font-size:13px}.du-q h3{margin:8px 0 0;font-size:22px;line-height:1.3;overflow-wrap:anywhere;color:var(--fg);text-transform:none}
.du-opt{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:2px solid transparent;background:var(--card);color:var(--fg);border-radius:16px;padding:13px 14px;font:inherit;font-size:16px;cursor:pointer}.du-opt em{width:28px;height:28px;flex:none;border-radius:8px;background:var(--soft);display:grid;place-items:center;font-style:normal;font-weight:700;font-size:13px}.du-opt span{min-width:0;overflow-wrap:anywhere}.du-opt:disabled{cursor:default;color:var(--fg)}
.du-opt.sel{border-color:var(--acc)}.du-opt.good{border-color:#30B158;background:color-mix(in srgb,#30B158 16%,var(--card))}.du-opt.bad{border-color:#E5484D;background:color-mix(in srgb,#E5484D 14%,var(--card))}.du-opt.dim{opacity:.45}
.du-info{margin:0;text-align:center;font-weight:600;min-height:1.4em}.du-info.ok{color:#1F9D55}.du-info.ko{color:#E5484D}.du-err{color:#E5484D;text-align:center;margin:0;font-size:14px}.du-err:empty{display:none}
.du-count{text-align:center;padding:18vh 0}.du-count strong{font-size:110px;line-height:1;color:var(--acc)}.du-cup{color:#E9A23B}.du-link{border:0;background:none;color:var(--mut);font:inherit;padding:8px;cursor:pointer}
.du-review summary{cursor:pointer;font-weight:600}.du-rev{padding:10px 0;border-top:1px solid var(--line);margin-top:10px}.du-rev small{display:block;color:var(--mut)}.du-rev b{display:block;color:#1F9D55}.du-rev span{font-size:13px;color:#E5484D}`;document.head.append(css);
})();
