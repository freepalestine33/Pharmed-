/* Connexion, inscription, profil et compte */
(()=>{
const WILAYAS=["Adrar","Chlef","Laghouat","Oum El Bouaghi","Batna","Béjaïa","Biskra","Béchar","Blida","Bouira","Tamanrasset","Tébessa","Tlemcen","Tiaret","Tizi Ouzou","Alger","Djelfa","Jijel","Sétif","Saïda","Skikda","Sidi Bel Abbès","Annaba","Guelma","Constantine","Médéa","Mostaganem","M'Sila","Mascara","Ouargla","Oran","El Bayadh","Illizi","Bordj Bou Arreridj","Boumerdès","El Tarf","Tindouf","Tissemsilt","El Oued","Khenchela","Souk Ahras","Tipaza","Mila","Aïn Defla","Naâma","Aïn Témouchent","Ghardaïa","Relizane","Timimoun","Bordj Badji Mokhtar","Ouled Djellal","Béni Abbès","In Salah","In Guezzam","Touggourt","Djanet","El M'Ghair","El Meniaa","Aflou","Barika","El Kantara","Bir El Ater","El Aricha","Ksar Chellala","Aïn Ouessara","Messaad","Ksar El Boukhari","Bou Saâda","El Abiodh Sidi Cheikh"];
const ROLES=[["etudiant","🎓","Étudiant en médecine"],["interne","🩺","Interne"],["resident","🏥","Résident"],["generaliste","👨‍⚕️","Médecin généraliste"],["specialiste","🔬","Médecin spécialiste"],["pharmacien","💊","Pharmacien"],["autre","✨","Autre"]];
const FEATURES=[["🗺️","La carte des médicaments","Plus de 1 000 DCI du marché algérien, classées par système."],["🧬","Où ça agit","Un schéma et des tableaux comparatifs pour comprendre."],["📋","Listes et classes","Liste I, Liste II, stupéfiants, générations et types."],["⚠️","Interactions","Vérifiez une ordonnance et les associations à éviter."],["🧠","Mémoriser","Cartes, QCM et suivi de votre progression."],["🔄","Sur tous vos appareils","Votre progression vous suit avec votre compte."]];
const css=`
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
#account{background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.au-card summary{cursor:pointer;font-weight:600;font-size:14px}.au-card details>*+*{margin-top:8px}.au-card details button{width:100%}
#au-me{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:var(--acc);color:#fff;font-weight:700;font-size:14px;padding:0}
@keyframes au-in{from{opacity:0;transform:translateY(12px)}}
@media(max-width:480px){header .top{gap:6px}header .top h1{font-size:19px}header .top .seg button{padding:6px 8px;font-size:12.5px}header .top .icon,#au-me{width:32px;height:32px;min-width:32px}}
@media(max-width:374px){header .top{gap:4px}header .top h1{font-size:17px}header .top .seg button{padding:6px 5px;font-size:12px}header .top .icon,#au-me{width:29px;height:29px;min-width:29px}}`;
document.head.append(Object.assign(document.createElement("style"),{textContent:css}));

const h=(tag,a={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(a))k.startsWith("on")?e.addEventListener(k.slice(2),v):v===false?0:e.setAttribute(k,v===true?"":v);e.append(...kids.filter(x=>x!=null&&x!==false));return e};
const api=async(action,data={})=>{let r;try{r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data})})}catch{throw Object.assign(new Error("Pas de connexion au serveur."),{offline:true})}
 const j=await r.json().catch(()=>null);if(!r.ok||!j)throw Object.assign(new Error(j?.error||"Le service de comptes n'est pas encore configuré."),{status:r.status});return j};
const flag=v=>{try{v===undefined?0:v?localStorage.setItem("pharmed-in","1"):localStorage.removeItem("pharmed-in");return localStorage.getItem("pharmed-in")}catch{return null}};

const root=h("div",{id:"auth",role:"dialog","aria-modal":"true","aria-label":"Connexion"}),sheet=h("div",{id:"account",hidden:true,role:"dialog","aria-modal":"true","aria-label":"Mon compte"});
document.body.append(root,sheet);
let user=null;
const lock=on=>{root.hidden=!on;for(const e of document.body.children)if(e!==root&&e!==sheet&&e.tagName!=="SCRIPT")e.inert=on};
const show=(node,two)=>{root.replaceChildren(h("div",{class:"au-wrap"+(two?" two":"")},...[].concat(node)));lock(true)};
const field=(label,attrs)=>{const i=h("input",attrs);if(attrs.type!=="password")return h("label",{},label,i);
 const b=h("button",{type:"button",onclick:()=>{const s=i.type==="password";i.type=s?"text":"password";b.textContent=s?"Masquer":"Afficher"}},"Afficher");return h("label",{},label,h("div",{class:"au-pass"},i,b))};
const form=(kids,label,submit)=>{const msg=h("p",{class:"au-msg",role:"alert"}),go=h("button",{class:"au-go"},label);
 const f=h("form",{style:"display:grid;gap:12px",novalidate:true,onsubmit:async e=>{e.preventDefault();go.disabled=true;msg.textContent="";msg.className="au-msg";try{const done=await submit(Object.fromEntries(new FormData(f)));if(done){msg.className="au-msg ok";msg.textContent=done}}catch(x){msg.textContent=x.message}go.disabled=false}},...kids,msg,go);return f};
const brand=()=>h("div",{class:"au-brand"},h("h1",{},"Pharmed"),h("p",{},"Les médicaments d'Algérie, visuels et faciles à retenir."),h("ul",{class:"au-feats"},...FEATURES.map(([i,t,d])=>h("li",{},h("span",{"aria-hidden":"true"},i),h("div",{},h("b",{},t),h("small",{},d))))));

function welcome(mode="signup"){const up=mode==="signup";
 const tab=(m,t)=>h("button",{type:"button","aria-pressed":String(m===mode),onclick:()=>welcome(m)},t);
 const card=h("div",{class:"au-card"},h("div",{class:"au-tabs"},tab("signup","Créer un compte"),tab("login","Se connecter")),h("h2",{},up?"Bienvenue":"Bon retour"),
  form([up&&field("Nom",{name:"name",autocomplete:"name",required:true,maxlength:60}),field("E-mail",{name:"email",type:"email",autocomplete:"email",required:true}),field("Mot de passe",{name:"password",type:"password",autocomplete:up?"new-password":"current-password",required:true,minlength:8})].filter(Boolean),
   up?"Créer mon compte":"Se connecter",async d=>{const{user:u}=await api(mode==="signup"?"signup":"login",d);enter(u)}),
  h("p",{},up?"Au moins 8 caractères. Votre e-mail, votre profil et votre wilaya sont enregistrés avec votre compte.":"Mot de passe oublié ? La réinitialisation par e-mail n'est pas encore disponible."));
 show([brand(),card],true)}

function profileForm(label,after){let role=user.role||"";
 const detail=h("label",{},h("span",{},""),h("input",{name:"detail",maxlength:80,value:user.detail||""}));
 const sync=()=>{detail.hidden=!["specialiste","autre"].includes(role);detail.firstChild.textContent=role==="specialiste"?"Spécialité (facultatif)":"Précisez"};
 const roles=h("div",{class:"au-roles",role:"group","aria-label":"Vous êtes"},...ROLES.map(([v,i,t])=>h("button",{type:"button","data-v":v,"aria-pressed":String(v===role),onclick:e=>{role=v;for(const b of roles.children)b.setAttribute("aria-pressed",String(b.dataset.v===v));sync()}},h("span",{"aria-hidden":"true"},i),t)));
 const wil=h("select",{name:"wilaya",required:true},h("option",{value:""},"Choisir…"),...WILAYAS.map((n,i)=>h("option",{value:i+1},`${String(i+1).padStart(2,"0")} · ${n}`)));wil.value=user.wilaya||"";sync();
 return form([roles,detail,h("label",{},"Wilaya",wil)],label,async d=>{const r=await api("profile",{...d,role,detail:["specialiste","autre"].includes(role)?d.detail:""});user=r.user;return after()})}

const onboarding=()=>show(h("div",{class:"au-card"},h("h2",{},`Bonjour ${user.name.split(" ")[0]} 👋`),h("p",{},"Vous êtes… ?"),profileForm("Commencer",()=>{enter(user)})));

function account(){const close=()=>{sheet.hidden=true};
 const sub=(title,fields,label,run,cls="")=>h("details",{class:cls},h("summary",{},title),form(fields,label,run));
 sheet.replaceChildren(h("div",{class:"au-wrap",onclick:e=>{if(e.target===e.currentTarget)close()}},h("div",{class:"au-card"},h("h2",{},user.name),h("p",{},user.email),h("p",{id:"au-sync"},window.pharmedSync?.status()||""),
  profileForm("Enregistrer",()=>"Profil enregistré."),
  sub("Changer le mot de passe",[field("Mot de passe actuel",{name:"current",type:"password",autocomplete:"current-password"}),field("Nouveau mot de passe",{name:"password",type:"password",autocomplete:"new-password"})],"Changer",async d=>{await api("password",d);return"Mot de passe changé."}),
  sub("Supprimer mon compte",[h("p",{},"Cette action est définitive."),field("Mot de passe",{name:"password",type:"password",autocomplete:"current-password"})],"Supprimer définitivement",async d=>{await api("remove",d);leave()},"au-danger"),
  h("button",{class:"au-plain au-danger",type:"button",onclick:async()=>{await window.pharmedSync?.flush();try{await api("logout")}catch{}leave()}},"Se déconnecter"),
  h("button",{class:"au-plain",type:"button",onclick:close},"Fermer"))));sheet.hidden=false}

function enter(u){user=u;flag(true);if(u&&!u.role)return onboarding();lock(false);window.pharmedSync?.start(u);
 let b=document.getElementById("au-me");if(!b){b=h("button",{id:"au-me",type:"button","aria-label":"Mon compte",onclick:account});document.querySelector("header .icon")?.after(b)}
 b.textContent=u.name.trim()[0].toUpperCase()}
function leave(){window.pharmedSync?.stop();flag(false);user=null;sheet.hidden=true;document.getElementById("au-me")?.remove();welcome("login")}

show(h("p",{style:"text-align:center;color:var(--mut)"},"Chargement…"));
api("me").then(r=>enter(r.user)).catch(e=>{if(e.offline&&flag())return lock(false);welcome(flag()?"login":"signup");if(e.status!==401){const m=root.querySelector(".au-msg");if(m)m.textContent=e.message}});
})();
