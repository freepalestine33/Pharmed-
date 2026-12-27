/* Connexion, inscription, profil et compte */
(()=>{
const WILAYAS=["Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar","Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger","Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma","Constantine","Médéa","Mostaganem","M'Sila","Mascara","Ouargla","Oran","El Bayadh","Illizi","Bordj Bou Arreridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent","Ghardaïa","Relizane","Timimoun","Bordj Badji Mokhtar","Ouled Djellal","Béni Abbès","In Salah","In Guezzam","Touggourt","Djanet","El M'Ghair","El Meniaa","Aflou","Barika","El Kantara","Bir El Ater","El Aricha","Ksar Chellala","Aïn Ouessara","Messaad","Ksar El Boukhari","Bou Saâda","El Abiodh Sidi Cheikh"];
const TELEGRAM="https://t.me/PharMedl"; // canal ; les messages privés s'activent dans ses réglages
window.pharmedRef=()=>({WILAYAS,ROLES});
const ROLES=[["etudiant","cap","Étudiant"],["interne","steth","Interne"],["resident","building","Résident"],["generaliste","user","Médecin généraliste"],["specialiste","search","Médecin spécialiste"],["pharmacien","pill","Pharmacien"],["autre","dots","Autre"]];
const FEATURES=[["map","La carte des médicaments","Plus de 1 000 DCI du marché algérien, classées par système."],["target","Où ça agit","Un schéma et des tableaux comparatifs pour comprendre."],["list","Listes et classes","Liste I, Liste II, stupéfiants, générations et types."],["alert","Interactions","Vérifiez une ordonnance et les associations à éviter."],["layers","Mémoriser","Cartes, QCM et suivi de votre progression."],["sync","Sur tous vos appareils","Votre progression vous suit avec votre compte."]];
const css=`
.st-nav{justify-content:flex-start!important;gap:12px!important;text-decoration:none;color:var(--fg)!important;text-align:left}.st-nav>span{flex:1!important;min-width:0}.st-nav>.ic{color:var(--mut);opacity:.6}.st-ic{width:29px;height:29px;flex:none;border-radius:8px;display:grid;place-items:center;color:#fff;background:var(--t)}.st-out{color:#E5484D!important}.au-feats span{color:var(--acc)}.au-roles button span{color:var(--acc)}
#auth,#account{position:fixed;inset:0;z-index:1000;background:var(--bg);color:var(--fg);overflow-y:auto;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif}
#auth[hidden],#account[hidden]{display:none}
.au-wrap{min-height:100%;display:grid;align-content:center;justify-items:center;gap:28px;padding:32px 18px;box-sizing:border-box}
@media(min-width:860px){.au-wrap.two{grid-template-columns:minmax(0,420px) minmax(0,380px);justify-content:center;align-items:center;gap:64px}}
.au-wrap>*{width:100%;max-width:420px}
.au-brand h1{font-size:42px;margin:0 0 6px;letter-spacing:-.035em}.au-brand p{color:var(--mut);margin:0;font-size:17px}
.au-feats{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:16px}.au-feats li{display:flex;gap:14px}.au-feats span{width:42px;height:42px;flex:none;border-radius:12px;background:var(--card);box-shadow:var(--shadow);display:grid;place-items:center;font-size:21px}.au-feats b{display:block;font-size:15px}.au-feats small{color:var(--mut);font-size:13px}
.au-card{background:var(--card);border-radius:28px;box-shadow:var(--shadow);padding:24px;box-sizing:border-box;display:grid;gap:12px;animation:au-in .35s cubic-bezier(.2,.8,.2,1)}
.au-card h2{margin:0;font-size:24px}.au-card p{margin:0;color:var(--mut);font-size:13px}
.au-tabs{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);border-radius:12px;padding:3px}.au-tabs button{border:0;background:none;border-radius:10px;padding:8px;font-weight:600;color:var(--fg)}.au-tabs [aria-pressed=true]{background:var(--card);box-shadow:0 1px 4px rgba(0,0,0,.15)}
.au-card label{display:grid;gap:5px;font-size:12.5px;font-weight:600;color:var(--mut)}
.au-card input,.au-card select{font:inherit;font-size:16px;font-weight:400;color:var(--fg);background:var(--soft);border:2px solid transparent;border-radius:13px;padding:12px 13px;width:100%;box-sizing:border-box;outline:0}
.au-card input:focus,.au-card select:focus{border-color:var(--acc);background:var(--card)}
.au-pass{position:relative}.au-pass button{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;color:var(--acc);font-size:12.5px;font-weight:600}
.au-go{border:0;border-radius:14px;background:var(--acc);color:#fff;font-weight:600;font-size:16px;min-height:50px}.au-go:disabled{opacity:.55}
.au-plain{border:0;background:var(--soft);color:var(--fg);border-radius:14px;min-height:46px;font-weight:600}.au-danger{color:#D93025}
#au-err,.au-msg{color:#D93025;font-size:13px;min-height:0;margin:0}.au-msg.ok{color:#1F9D55}
.au-roles{display:grid;grid-template-columns:1fr 1fr;gap:8px}.au-roles button{border:2px solid transparent;background:var(--soft);color:var(--fg);border-radius:16px;padding:12px 8px;display:grid;gap:4px;justify-items:center;font-size:12.5px;font-weight:600}.au-roles button span{font-size:24px}.au-roles [aria-pressed=true]{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card))}
#account{background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overflow:hidden}
.st-back{height:100%;display:flex;justify-content:center;align-items:flex-end}
.st-panel{width:100%;max-width:520px;max-height:94%;overflow-y:auto;overscroll-behavior:contain;background:var(--bg);border-radius:22px 22px 0 0;padding:0 16px calc(28px + env(safe-area-inset-bottom));box-sizing:border-box;animation:st-up .35s cubic-bezier(.2,.8,.2,1)}
@media(min-width:600px){.st-back{align-items:center}.st-panel{border-radius:22px;max-height:90%;box-shadow:0 24px 70px rgba(0,0,0,.35)}}
.st-bar{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:56px 1fr 56px;align-items:center;margin:0 -16px;padding:10px 16px;background:color-mix(in srgb,var(--bg) 85%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.st-bar h2{grid-column:2;margin:0;text-align:center;font-size:17px}.st-done{justify-self:end;border:0;background:none;color:var(--acc);font:inherit;font-weight:600;font-size:17px;padding:8px 0 8px 12px;cursor:pointer}
.st-me{text-align:center;padding:6px 0 4px}.st-pic{width:84px;height:84px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font-size:36px;font-weight:600;color:#fff;background:linear-gradient(160deg,color-mix(in srgb,var(--acc) 65%,#fff),var(--acc))}
.st-me h3{margin:0;color:var(--fg);text-transform:none;font-size:22px;font-weight:700;letter-spacing:-.02em;overflow-wrap:anywhere}.st-me p{margin:2px 0 0;color:var(--mut);font-size:14px;overflow-wrap:anywhere}
.st-me .st-sync{display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:5px 12px;border-radius:99px;background:var(--card);font-size:12.5px}.st-sync:empty{display:none!important}.st-sync::before{content:"";width:7px;height:7px;flex:none;border-radius:50%;background:#30B158}.st-sync.wait::before{background:#F29D38}
.st-panel section{margin-top:22px}.st-panel h4{margin:0 16px 7px;font-size:12.5px;font-weight:500;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}
.st-group{background:var(--card);border-radius:14px;overflow:hidden}.st-group>*+*{border-top:1px solid var(--line)}
.st-row{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:50px;padding:0 16px;box-sizing:border-box;font-size:16px}.st-row[hidden]{display:none}.st-row>span{flex:none}
.st-row input,.st-row select{flex:1;min-width:0;border:0;background:none;color:var(--mut);font:inherit;text-align:right;text-align-last:right;padding:13px 0;outline:0;text-overflow:ellipsis}.st-row input:focus,.st-row select:focus{color:var(--fg)}.st-row:focus-within{background:var(--soft)}
.st-row select{-webkit-appearance:none;appearance:none;cursor:pointer}.st-row select option{color:#000;background:#fff}label.st-row:has(select)::after{content:"⌄";font-size:15px;line-height:1;transform:translateY(-3px);color:var(--mut);margin-left:-6px;pointer-events:none}
button.st-row{width:100%;border:0;background:none;color:var(--fg);font:inherit;font-size:16px;cursor:pointer}.st-center{justify-content:center;color:var(--acc)!important}
.st-more summary{cursor:pointer;list-style:none}.st-more summary::-webkit-details-marker{display:none}.st-more summary::after{content:"›";color:var(--mut);font-size:22px;transition:transform .2s}.st-more[open] summary::after{transform:rotate(90deg)}
.st-danger summary{justify-content:center;color:#E5484D}.st-danger summary::after{content:none}
.st-more form{padding:4px 16px 16px}.st-more form p{margin:0;color:var(--mut);font-size:13px}.st-more form label{display:grid;gap:5px;font-size:12.5px;font-weight:600;color:var(--mut)}
.st-more input{font:inherit;font-size:16px;font-weight:400;color:var(--fg);background:var(--soft);border:2px solid transparent;border-radius:11px;padding:11px 12px;width:100%;box-sizing:border-box;outline:0}.st-more input:focus{border-color:var(--acc)}
.st-more form .au-msg{color:#E5484D}.st-more form .au-msg.ok{color:#1F9D55}.st-more form .au-msg:empty{display:none}.st-danger .au-go{background:#E5484D}
.st-badge{padding:4px 12px;border-radius:99px;font-size:13.5px;font-weight:600;color:var(--mut);background:var(--soft)}.st-badge.ok{color:#1F9D55;background:rgba(48,177,88,.16)}.st-group .rank{margin:0;border:0;border-radius:0;box-shadow:none;background:none;padding:8px 10px 10px}.st-group .rank h3,.st-group .rank .invite{display:none}.st-row input.st-switch{flex:none;-webkit-appearance:none;appearance:none;width:51px;height:31px;padding:0;border-radius:99px;background:var(--line);position:relative;cursor:pointer;transition:background .2s}.st-switch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.25);transition:transform .2s}.st-row input.st-switch:checked{background:#30B158}.st-switch:checked::after{transform:translateX(20px)}.st-hint{margin:0;padding:12px 16px;font-size:13px;color:var(--mut)}.st-hint[hidden]{display:none}
.st-state{margin:7px 16px 0;font-size:12.5px;color:var(--mut)}.st-state:empty{display:none}.st-state.ok{color:#1F9D55}.st-state.bad{color:#E5484D}.st-state+section{margin-top:22px}
@keyframes st-up{from{opacity:0;transform:translateY(40px)}}
@media(prefers-reduced-motion:reduce){.st-panel{animation:none}}
#au-me{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:var(--acc);color:#fff;font-weight:700;font-size:14px;padding:0}
@keyframes au-in{from{opacity:0;transform:translateY(12px)}}
@media(max-width:480px){header .top{gap:6px}header .top h1{font-size:19px}header .top .seg button{padding:6px 8px;font-size:12.5px}header .top .icon,#au-me{width:32px;height:32px;min-width:32px}}
@media(max-width:374px){header .top{gap:4px}header .top h1{font-size:17px}header .top .seg button{padding:6px 5px;font-size:12px}header .top .icon,#au-me{width:29px;height:29px;min-width:29px}}`;
document.head.append(Object.assign(document.createElement("style"),{textContent:css}));

const h=(tag,a={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(a))k.startsWith("on")?e.addEventListener(k.slice(2),v):v===false?0:e.setAttribute(k,v===true?"":v);e.append(...kids.filter(x=>x!=null&&x!==false));return e};
const api=async(action,data={})=>{let r;try{r=await fetch("/api/compte",{method:"POST",signal:AbortSignal.timeout?.(20000),headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data})})}catch{throw Object.assign(new Error("Pas de connexion au serveur."),{offline:true})}
 const j=await r.json().catch(()=>null);if(!r.ok||!j)throw Object.assign(new Error(j?.error||"Le service de comptes n'est pas encore configuré."),{status:r.status});return j};
const flag=v=>{try{v===undefined?0:v?localStorage.setItem("pharmed-in","1"):localStorage.removeItem("pharmed-in");return localStorage.getItem("pharmed-in")}catch{return null}};

/* le profil est gardé sur l'appareil pour ouvrir l'application sans réseau */
const keep=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}return null};

const root=h("div",{id:"auth",role:"dialog","aria-modal":"true","aria-label":"Connexion"}),sheet=h("div",{id:"account",hidden:true,role:"dialog","aria-modal":"true","aria-label":"Mon compte"});
document.body.append(root,sheet);
let user=null;
const lock=on=>{root.hidden=!on;for(const e of document.body.children)if(e!==root&&e!==sheet&&e.tagName!=="SCRIPT")e.inert=on};
const show=(node,two)=>{root.replaceChildren(h("div",{class:"au-wrap"+(two?" two":"")},...[].concat(node)));lock(true)};
const field=(label,attrs)=>{const i=h("input",attrs);if(attrs.type!=="password")return h("label",{},label,i);
 const b=h("button",{type:"button",onclick:()=>{const s=i.type==="password";i.type=s?"text":"password";b.textContent=s?"Masquer":"Afficher"}},"Afficher");return h("label",{},label,h("div",{class:"au-pass"},i,b))};
const form=(kids,label,submit)=>{const msg=h("p",{class:"au-msg",role:"alert"}),go=h("button",{class:"au-go"},label);
 const f=h("form",{style:"display:grid;gap:12px",novalidate:true,onsubmit:async e=>{e.preventDefault();go.disabled=true;msg.textContent="";msg.className="au-msg";try{const done=await submit(Object.fromEntries(new FormData(f)));if(done){msg.className="au-msg ok";msg.textContent=done}}catch(x){msg.textContent=x.message}go.disabled=false}},...kids,msg,go);return f};
const brand=()=>h("div",{class:"au-brand"},h("h1",{},"Pharmed"),h("p",{},"Les médicaments d'Algérie, visuels et faciles à retenir."),h("ul",{class:"au-feats"},...FEATURES.map(([i,t,d])=>h("li",{},h("span",{"aria-hidden":"true"},window.ic(i,21)),h("div",{},h("b",{},t),h("small",{},d))))));

/* bouton Google : affiché seulement si le serveur a un identifiant client et que le script de Google se charge */
let googleId,googleLib;
async function googleButton(host){
 try{googleId??=(await api("config")).google;if(!googleId)return;
  googleLib||=new Promise((ok,no)=>{const s=h("script",{src:"https://accounts.google.com/gsi/client",async:true});s.onload=ok;s.onerror=()=>{googleLib=null;s.remove();no()};document.head.append(s)});await googleLib;
  if(!host.isConnected)return;const msg=h("p",{class:"au-msg",role:"alert"}),btn=h("div",{style:"display:flex;justify-content:center;min-height:44px"});
  host.replaceChildren(h("div",{class:"au-or"},"ou"),btn,msg);
  google.accounts.id.initialize({client_id:googleId,callback:async({credential})=>{msg.textContent="";try{const{user:u}=await api("google",{credential});keep("pharmed-out",null);enter(u)}catch(x){msg.textContent=x.message}}});
  const theme=document.documentElement.dataset.theme,dark=theme?theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
  google.accounts.id.renderButton(btn,{type:"standard",theme:dark?"filled_black":"outline",size:"large",shape:"pill",text:"continue_with",logo_alignment:"center",locale:"fr",width:Math.min(400,Math.max(220,host.clientWidth))})
 }catch{}}
const privacy=()=>h("a",{href:"privacy.html",target:"_blank",rel:"noopener",style:"color:var(--acc)"},"Politique de confidentialité");

function welcome(mode="signup"){const up=mode==="signup";
 const tab=(m,t)=>h("button",{type:"button","aria-pressed":String(m===mode),onclick:()=>welcome(m)},t);
 const gbox=h("div",{class:"au-google"});
 const card=h("div",{class:"au-card"},h("div",{class:"au-tabs"},tab("signup","Créer un compte"),tab("login","Se connecter")),h("h2",{},up?"Bienvenue":"Bon retour"),
  form([up&&field("Nom",{name:"name",autocomplete:"name",required:true,maxlength:60}),field("E-mail",{name:"email",type:"email",autocomplete:"email",required:true}),field("Mot de passe",{name:"password",type:"password",autocomplete:up?"new-password":"current-password",required:true,minlength:8})].filter(Boolean),
   up?"Créer mon compte":"Se connecter",async d=>{const{user:u}=await api(mode==="signup"?"signup":"login",d);keep("pharmed-out",null);enter(u)}),
  h("p",{},up?"Au moins 8 caractères. Votre e-mail, votre profil, votre wilaya et vos visites sont enregistrés avec votre compte, pour le fonctionnement et les statistiques. Les trois premiers du classement sont affichés (prénom et initiale), vous pouvez y apparaître en anonyme depuis les réglages.":"Mot de passe oublié ? La réinitialisation par e-mail n'est pas encore disponible."),h("p",{},"Besoin d'aide ? ",h("a",{href:TELEGRAM,target:"_blank",rel:"noopener noreferrer",style:"color:var(--acc)"},"Contactez-nous sur Telegram (@PharMedl)")),h("p",{},privacy()));
 card.querySelector("form").after(gbox);
 show([brand(),card],true);googleButton(gbox)}

const FILIERES=["Médecine","Pharmacie","Médecine dentaire"];
const SPECIALITES=["Anatomie pathologique","Anesthésie-réanimation","Biochimie","Cardiologie","Chirurgie cardiovasculaire","Chirurgie générale","Chirurgie maxillo-faciale","Chirurgie pédiatrique","Chirurgie plastique","Chirurgie thoracique","Chirurgie vasculaire","Dermatologie","Endocrinologie-diabétologie","Épidémiologie","Gastro-entérologie","Gynécologie-obstétrique","Hématologie","Histologie-embryologie","Immunologie","Maladies infectieuses","Médecine du travail","Médecine interne","Médecine légale","Médecine nucléaire","Médecine physique et réadaptation","Microbiologie","Néphrologie","Neurochirurgie","Neurologie","Oncologie médicale","Ophtalmologie","ORL","Orthopédie-traumatologie","Parasitologie-mycologie","Pédiatrie","Pharmacologie","Physiologie","Pneumo-phtisiologie","Psychiatrie","Radiologie","Radiothérapie","Réanimation médicale","Rhumatologie","Urgences médicales","Urologie"];
/* précision selon la fonction : une liste (avec « Autre » à écrire), ou un champ libre */
function precision(value,onchange){let role="";
 const select=h("select",{}),input=h("input",{maxlength:80,enterkeyhint:"done",onkeydown:e=>{if(e.key==="Enter"){e.preventDefault();e.target.blur()}}});
 const list=()=>role==="etudiant"?FILIERES:role==="specialiste"?SPECIALITES:null;
 const api={select,input,title:"",
  set(r,v){role=r;const l=list();api.title=r==="etudiant"?"Filière":r==="specialiste"?"Spécialité":"Précisez";
   if(l){const other=v&&!l.includes(v);select.replaceChildren(h("option",{value:""},"Choisir…"),...l.map(x=>h("option",{value:x},x)),h("option",{value:"+"},"Autre"));select.value=other?"+":v||"";input.value=other&&v!=="Autre"?v:""}
   else input.value=r==="autre"?v||"":"";
   api.paint()},
  paint(){const l=list(),free=role==="autre"||l&&select.value==="+";api.hasList=!!l;api.free=!!free;
   select.required=role==="etudiant";input.required=role==="autre";input.placeholder=role==="autre"?"Votre profil":role==="etudiant"?"Votre filière":"Votre spécialité"},
  get(){const l=list();if(!l)return role==="autre"?input.value.trim():"";return select.value==="+"?input.value.trim()||"Autre":select.value}};
 select.addEventListener("change",()=>{api.paint();onchange()});input.addEventListener("change",()=>onchange());
 api.set(value.role,value.detail||"");return api}

function profileForm(label,after){let role=user.role||"";
 const spec=h("span",{},""),listBox=h("label",{},spec),freeBox=h("label",{},h("span",{},"Précisez"));
 const sync=()=>{listBox.hidden=!spec.picker.hasList;freeBox.hidden=!spec.picker.free;spec.textContent=spec.picker.title+(role==="specialiste"?" (facultatif)":"")};
 spec.picker=precision({role,detail:user.detail},()=>sync());listBox.append(spec.picker.select);freeBox.append(spec.picker.input);
 const roles=h("div",{class:"au-roles",role:"group","aria-label":"Vous êtes"},...ROLES.map(([v,i,t])=>h("button",{type:"button","data-v":v,"aria-pressed":String(v===role),onclick:e=>{role=v;for(const b of roles.children)b.setAttribute("aria-pressed",String(b.dataset.v===v));spec.picker.set(v,v===user.role?user.detail||"":"");sync()}},h("span",{"aria-hidden":"true"},window.ic(i,24)),t)));
 const place=h("label",{},"Votre ville et pays",h("input",{name:"place",maxlength:60,value:user.place||"",placeholder:"Ex. : Tunis, Tunisie"}));
 const wil=h("select",{name:"wilaya",required:true},h("option",{value:""},"Choisir…"),...WILAYAS.map((n,i)=>h("option",{value:i+1},`${String(i+1).padStart(2,"0")} · ${n}`)));wil.append(h("option",{value:99},"Autre · hors d'Algérie"));wil.value=user.wilaya||"";const away=()=>{place.hidden=wil.value!=="99";place.lastChild.required=!place.hidden};wil.addEventListener("change",away);away();sync();
 return form([roles,listBox,freeBox,h("label",{},"Wilaya",wil),place],label,async d=>{if(role==="etudiant"&&!spec.picker.get())throw new Error("Choisissez votre filière.");const r=await api("profile",{...d,role,detail:spec.picker.get()});user=r.user;return after()})}

const onboarding=()=>show(h("div",{class:"au-card"},h("h2",{},`Bonjour ${user.name.split(" ")[0]}`),h("p",{},"Vous êtes… ?"),profileForm("Commencer",()=>{enter(user)})));

let saving=Promise.resolve();
const avatar=()=>user.name.trim()[0].toUpperCase();
function appGroup(group){const app=window.pharmedApp;if(!app)return null;
 const line=(label,value)=>h("div",{class:"st-row"},h("span",{},label),h("span",{class:"st-val"},value));
 const hint=h("p",{class:"st-hint",hidden:true},app.hint());
 const badge=(label,ok,text)=>h("div",{class:"st-row"},h("span",{},label),h("span",{class:"st-badge"+(ok?" ok":"")},text));
 return group("Application",badge("Hors ligne",app.ready(),app.ready()?"Prêt":"Préparation…"),
  app.installed()?badge("Installation",true,"Installée"):h("button",{class:"st-row st-center",type:"button",onclick:()=>{if(app.canPrompt())app.install();else hint.hidden=!hint.hidden}},"Installer sur cet appareil"),
  app.installed()?null:hint)}
/* signaler une erreur, un problème ou proposer une idée ; context = fiche d'où l'on vient */
window.pharmedReport=(context="")=>{
 if(!user)return;document.getElementById("report")?.remove();const back=document.activeElement;
 const close=()=>{box.remove();document.removeEventListener("keydown",key,true);back?.focus?.()},key=e=>{if(e.key==="Escape"){e.stopPropagation();close()}};
 const kind=h("select",{"aria-label":"Type de message"},h("option",{value:"erreur"},"Erreur dans une fiche"),h("option",{value:"probleme"},"Problème dans l'application"),h("option",{value:"suggestion"},"Suggestion"));
 kind.value=context?"erreur":"suggestion";
 const text=h("textarea",{rows:6,maxlength:1000,"aria-label":"Votre message",placeholder:context?"Qu'est-ce qui est faux ou incomplet ? Indiquez votre source si possible.":"Décrivez le problème ou votre idée."});
 const msg=h("p",{class:"rp-msg",role:"status"}),send=h("button",{type:"submit",class:"rp-send"},"Envoyer");
 const form=h("form",{class:"rp-card",onsubmit:async e=>{e.preventDefault();send.disabled=true;msg.textContent="Envoi…";
   try{await api("report",{kind:kind.value,message:text.value,context});form.replaceChildren(h("h2",{},"Message envoyé"),h("p",{},"Merci, votre message a bien été reçu."),h("button",{type:"button",class:"rp-send",onclick:close},"Fermer"))}
   catch(x){msg.textContent=x.message;send.disabled=false}}},
  h("div",{class:"rp-top"},h("h2",{},"Nous écrire"),h("button",{type:"button",class:"rp-x","aria-label":"Fermer",onclick:close},"✕")),
  context?h("p",{class:"rp-ctx"},"Fiche : "+context):null,kind,text,msg,send,h("p",{class:"rp-ctx"},"Ou sur notre canal Telegram : ",h("a",{href:TELEGRAM,target:"_blank",rel:"noopener noreferrer",style:"color:var(--acc)"},"@PharMedl")));
 const box=h("div",{id:"report",role:"dialog","aria-modal":"true","aria-label":"Nous écrire",onclick:e=>{if(e.target===box&&!text.value.trim())close()}},form);
 document.body.append(box);document.addEventListener("keydown",key,true);text.focus()};
{const s=document.createElement("style");s.textContent=`/* sans ceci, le navigateur met un fond blanc derrière le bouton Google en mode sombre */
.au-google iframe{color-scheme:light}.au-or{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:13px;margin-bottom:12px}.au-or::before,.au-or::after{content:"";flex:1;height:1px;background:var(--line)}.st-link{text-decoration:none;color:var(--acc)}#report{position:fixed;inset:0;z-index:1001;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:calc(24px + env(safe-area-inset-top)) 16px 24px;background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif}
.rp-card{width:100%;max-width:440px;margin:auto 0;box-sizing:border-box;background:var(--card);color:var(--fg);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:12px}.rp-card h2{margin:0;font-size:20px}.rp-card p{margin:0}
.rp-top{display:flex;justify-content:space-between;align-items:center}.rp-x{border:0;background:var(--soft);color:var(--fg);width:32px;height:32px;border-radius:50%;cursor:pointer}
.rp-card select,.rp-card textarea{width:100%;box-sizing:border-box;border:0;border-radius:12px;background:var(--soft);color:var(--fg);font:inherit;font-size:16px;padding:12px}.rp-card textarea{resize:vertical}
.rp-ctx{font-size:14px;color:var(--mut)}.rp-msg{font-size:14px;color:#D32F2F;min-height:1em}.rp-send{border:0;border-radius:13px;background:var(--acc);color:#fff;font:600 16px inherit;font-family:inherit;padding:13px;cursor:pointer}.rp-send:disabled{opacity:.6}`;document.head.append(s)}

/* annonce de l'administrateur : reçue avec le signal de présence, fermée une fois pour toutes */
window.pharmedNotice=n=>{document.getElementById("notice")?.remove();let seen;try{seen=localStorage.getItem("pharmed-notice")}catch{}
 if(!n||!user||seen===String(n.id))return;
 const box=h("div",{id:"notice",role:"status"},h("span",{"aria-hidden":"true"},window.ic("megaphone",18)),h("p",{},n.text),h("button",{type:"button","aria-label":"Fermer l'annonce",onclick:()=>{try{localStorage.setItem("pharmed-notice",n.id)}catch{}box.remove()}},"✕"));
 document.body.append(box)};
{const s=document.createElement("style");s.textContent=`#notice{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:800;max-width:460px;margin:0 auto;display:flex;gap:10px;align-items:flex-start;background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:16px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.18);font-size:14px}#notice p{margin:0;flex:1;white-space:pre-wrap;overflow-wrap:anywhere}#notice button{border:0;background:var(--soft);color:var(--fg);width:28px;height:28px;border-radius:50%;cursor:pointer;flex:none}`;document.head.append(s)}

function account(){const back=document.activeElement;
 const close=()=>{document.activeElement?.blur();sheet.hidden=true;document.removeEventListener("keydown",esc);back?.focus?.()},esc=e=>{if(e.key==="Escape")close()};
 const pic=h("div",{class:"st-pic","aria-hidden":"true"},avatar()),title=h("h3",{},user.name),state=h("p",{class:"st-state",role:"status"});
 const row=(label,control)=>h("label",{class:"st-row"},h("span",{},label),control);
 const name=h("input",{value:user.name,maxlength:60,autocomplete:"name",enterkeyhint:"done",onkeydown:e=>{if(e.key==="Enter")e.target.blur()}});
 const role=h("select",{},...ROLES.map(([v,i,t])=>h("option",{value:v},t)));role.value=user.role;
 const pick=precision(user,()=>save()),listRow=row("",pick.select),freeRow=row("Précisez",pick.input);
 const wil=h("select",{},...WILAYAS.map((n,i)=>h("option",{value:i+1},`${String(i+1).padStart(2,"0")} · ${n}`)));wil.append(h("option",{value:99},"Autre · hors d'Algérie"));wil.value=user.wilaya;
 const place=h("input",{value:user.place||"",maxlength:60,placeholder:"Ville, pays",enterkeyhint:"done",onkeydown:e=>{if(e.key==="Enter")e.target.blur()}}),placeRow=row("Ville et pays",place);
 const extra=()=>{listRow.hidden=!pick.hasList;freeRow.hidden=!pick.free;listRow.firstChild.textContent=pick.title;placeRow.hidden=wil.value!=="99"};extra();
 role.addEventListener("change",()=>pick.set(role.value,role.value===user.role?user.detail||"":""));
 const say=(text,kind="")=>{state.textContent=text;state.className="st-state "+kind};
 const save=()=>{extra();if(!name.value.trim())name.value=user.name;
  if(role.value==="autre"&&!pick.get())return say("Précisez votre profil pour l'enregistrer.","bad");
  if(wil.value==="99"&&!place.value.trim())return say("Indiquez votre ville et pays.","bad");
  const data={name:name.value.trim(),role:role.value,detail:pick.get(),wilaya:wil.value,place:place.value.trim()},me=user;say("Enregistrement…");
  saving=saving.then(async()=>{try{const r=await api("profile",data);if(!user||user.email!==me.email)return;user=r.user;keep("pharmed-user",user);title.textContent=user.name;shown.options[0].textContent=full();pic.textContent=avatar();const m=document.getElementById("au-me");if(m)m.textContent=avatar();say("Modifications enregistrées","ok")}catch(x){say(x.message,"bad")}})};
 for(const c of [name,role,wil,place])c.addEventListener("change",save);
 const ranking=()=>window.classement?.()||null;
 const full=()=>{const[a,...z]=user.name.trim().split(/\s+/);return z.length?`${a} ${z.at(-1)[0].toUpperCase()}.`:a};
 const shown=h("select",{},h("option",{value:""},full()),h("option",{value:"1"},user.tag?`Anonyme #${user.tag}`:"Anonyme"));shown.value=user.anon?"1":"";
 let was=shown.value;
 Object.assign(shown,{onchange:async()=>{try{const r=await api("visibility",{anon:shown.value==="1"});was=shown.value;user=r.user;keep("pharmed-user",user);window.classement?.reset();sheet.querySelector(".rank")?.replaceWith(ranking());say("Modifications enregistrées","ok")}catch(x){shown.value=was;say(x.message,"bad")}}});
 const group=(label,...rows)=>h("section",{},label&&h("h4",{},label),h("div",{class:"st-group"},...rows));
 const more=(text,fields,label,run,cls="")=>h("details",{class:"st-more "+cls},h("summary",{class:"st-row"},h("span",{},text)),form(fields,label,run));
 const item=(icon,color,label,run,href)=>h(href?"a":"button",{class:"st-row st-nav",...(href?{href,target:"_blank",rel:"noopener noreferrer"}:{type:"button",onclick:run})},h("i",{class:"st-ic",style:`--t:${color}`},window.ic(icon,17)),h("span",{},label),window.ic("chevron",15));
 const done=h("button",{type:"button",class:"st-done",onclick:close},"OK");
 sheet.replaceChildren(h("div",{class:"st-back",onclick:e=>{if(e.target===e.currentTarget)close()}},h("div",{class:"st-panel"},
  h("div",{class:"st-bar"},h("h2",{},"Réglages"),done),
  h("div",{class:"st-me"},pic,title,h("p",{},user.email),h("p",{class:"st-sync",id:"au-sync"},window.pharmedSync?.status()||"")),
  group("Profil",row("Nom",name),row("Vous êtes",role),listRow,freeRow,row("Wilaya",wil),placeRow),state,
  group("Classement",ranking(),row("Afficher comme",shown)),
  appGroup(group),
  group("Outils",window.duel?item("trophy","#E8890C","Compétition entre amis",()=>{close();window.duel.open()}):null,window.ordo?.allowed(user)?item("rx","#2F7BF6","Rédiger une ordonnance",()=>{close();window.ordo.open()}):null,window.dose?item("calc","#1F9D55","Calculateur de dose",()=>{close();window.dose.open()}):null,user.admin&&window.pharmedPrix?item("tag","#8B5CF6","Prix proposés à valider",()=>{close();window.pharmedPrix.review()}):null,user.admin&&window.pharmedAdmin?item("chart","#0A84FF","Tableau de bord",()=>{close();window.pharmedAdmin()}):null),
  group("Aide",item("chat","#0A84FF","Signaler ou suggérer",()=>{close();window.pharmedReport()}),item("send","#2AA1DA","Nous contacter sur Telegram",null,TELEGRAM),item("share","#5E5CE6","Partager avec vos amis",()=>window.pharmedShare?.()),item("shield","#8E8E93","Politique de confidentialité",null,"privacy.html")),
  user.pwd===false?null:group("Sécurité",more("Changer le mot de passe",[field("Mot de passe actuel",{name:"current",type:"password",autocomplete:"current-password"}),field("Nouveau mot de passe (8 caractères minimum)",{name:"password",type:"password",autocomplete:"new-password"})],"Mettre à jour",async d=>{await api("password",d);return"Mot de passe changé."})),
  group("",h("button",{class:"st-row st-center st-out",type:"button",onclick:async()=>{await window.pharmedSync?.flush();try{await api("logout")}catch{keep("pharmed-out",1)}leave()}},"Se déconnecter")))));
 const sy=sheet.querySelector(".st-sync"),dot=()=>sy.classList.toggle("wait",!sy.textContent.startsWith("Progression"));new MutationObserver(dot).observe(sy,{childList:true});dot();
 sheet.hidden=false;document.addEventListener("keydown",esc);done.focus({preventScroll:true})}

/* canal Telegram obligatoire : l'écran reste affiché tant que le serveur n'a pas vérifié l'abonnement.
   Hors connexion, on laisse entrer (usage à l'hôpital). */
let tgShown=false,tgLast=0;
async function telegramGate(manual){
 if(!user||user.admin)return;tgLast=Date.now();let s;
 try{s=await api("tgStatus")}catch(x){const m=root.querySelector("#tg-msg");if(m&&manual)m.textContent=x.message;return}
 if(!user)return;
 if(!s.required){if(tgShown){tgShown=false;lock(false)}return}
 const link=(href,text,cls)=>h("a",{class:cls,href,target:"_blank",rel:"noopener noreferrer"},text);
 if(tgShown){const m=root.querySelector("#tg-msg");if(m&&manual)m.textContent=s.started?"Vous n'êtes pas encore abonné au canal.":"Touchez d'abord « Vérifier avec Telegram », puis « Démarrer » dans le bot.";return}
 tgShown=true;
 show(h("div",{class:"au-card tg-card"},h("h2",{},"Rejoignez la communauté Pharmed"),h("p",{},"Une dernière étape : abonnez-vous à notre canal Telegram pour utiliser l'application."),
  link(s.channel,"1. Rejoindre le canal","au-go"),link(s.bot,"2. Vérifier avec Telegram","au-go tg-alt"),h("p",{},"Dans le bot, touchez « Démarrer », puis revenez ici."),
  h("button",{type:"button",class:"au-go tg-alt",onclick:()=>telegramGate(true)},"J'ai rejoint"),h("p",{id:"tg-msg",class:"au-msg",role:"alert"}),
  h("p",{},"Un problème ? ",link(TELEGRAM,"Écrivez-nous","tg-link")," · ",link("privacy.html","Confidentialité","tg-link")),
  h("button",{type:"button",class:"tg-out",onclick:async()=>{try{await api("logout")}catch{keep("pharmed-out",1)}leave()}},"Se déconnecter")))}
document.addEventListener("visibilitychange",()=>{if(tgShown&&document.visibilityState==="visible"&&Date.now()-tgLast>3000)telegramGate()});
{const s=document.createElement("style");s.textContent=`.tg-card{text-align:center}.tg-card a.au-go{display:flex;align-items:center;justify-content:center;min-height:50px;text-decoration:none;box-sizing:border-box}.tg-card .au-go.tg-alt{background:var(--soft);color:var(--acc)}.tg-link{color:var(--acc)}.tg-out{border:0;background:none;color:var(--mut);font:inherit;cursor:pointer;padding:6px}`;document.head.append(s)}

function enter(u){user=u;flag(true);if(u&&!u.role)return onboarding();keep("pharmed-user",u);if(!tgShown)lock(false);window.pharmedSync?.start(u);telegramGate();
 let b=document.getElementById("au-me");if(!b){b=h("button",{id:"au-me",type:"button","aria-label":"Mon compte",onclick:account});document.querySelector("header .icon")?.after(b)}
 b.textContent=avatar()}
function leave(){tgShown=false;document.getElementById("notice")?.remove();try{sessionStorage.removeItem("pharmed-admin");sessionStorage.removeItem("pharmed-place")}catch{}document.getElementById("admin")?.setAttribute("hidden","");window.pharmedSync?.stop();flag(false);keep("pharmed-user",null);user=null;sheet.hidden=true;document.getElementById("au-me")?.remove();welcome("login")}

const boot=()=>api("me").then(r=>enter(r.user)).catch(e=>{if(e.offline&&flag())return lock(false);welcome(flag()?"login":"signup");if(e.status!==401){const m=root.querySelector(".au-msg");if(m)m.textContent=e.message}});
const known=flag()&&keep("pharmed-user");
if(known){enter(known); // ouverture immédiate, la session est vérifiée ensuite
 api("me").then(r=>{if(user)enter(r.user)}).catch(e=>{if(e.status===401)leave()})}
else{show(h("p",{style:"text-align:center;color:var(--mut)"},"Chargement…"));
 if(keep("pharmed-out"))api("logout").then(()=>{keep("pharmed-out",null);welcome("login")},()=>welcome("login"));
 else boot()}
})();
