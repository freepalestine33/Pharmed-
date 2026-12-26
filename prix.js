/* Prix et remboursement.
   Remboursement : indicatif, extrait de la nomenclature ministérielle (données jusqu'à 2018).
   Prix : PPA relevés sur des vignettes, proposés par les utilisateurs et validés par l'administrateur. */
(()=>{
const norm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const SEED=[{brand:"MYORELAX",dci:"Tolpérisone",dosage:"150 mg",pack:"B/30",ppa:929.93,remb:true,year:2023},
 {brand:"LAVIDA",dci:"Glimépiride",dosage:"4 mg",pack:"B/30",ppa:808,remb:true,year:2017}];
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):v===false||v==null?0:e.setAttribute(n,v===true?"":v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
const api=async(action,data={})=>{let r,j;try{r=await fetch("/api/compte",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...data})});j=await r.json()}catch{throw new Error("Pas de connexion au serveur.")}if(!r.ok)throw new Error(j.error||"Erreur.");return j};
let remb=null,shared=[];
try{shared=JSON.parse(localStorage.getItem("pharmed-prix"))||[]}catch{}
const rembReady=fetch("remb.json").then(r=>r.ok?r.json():null).then(j=>remb=j).catch(()=>{});
let asked=0;
const refresh=()=>{if(Date.now()-asked<600000)return Promise.resolve();asked=Date.now();return api("prices").then(j=>{shared=j.list;try{localStorage.setItem("pharmed-prix",JSON.stringify(shared))}catch{}}).catch(()=>{asked=0})};
const all=()=>shared.concat(SEED.filter(s=>!shared.some(x=>norm(x.brand)===norm(s.brand)&&x.dosage===s.dosage)));
const pricesFor=m=>{const names=new Set(m.brands.map(norm));return all().filter(p=>names.has(norm(p.brand)))};
const status=(m,b)=>remb?.[norm(b)+"|"+norm(m.name).slice(0,5)];
const da=n=>n.toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+" DA";
const badge=v=>h("span",{class:"px-b "+(v===1?"yes":v===0?"no":"mix")},v===1?"Remboursable":v===0?"Non remboursable":"Selon la présentation");

function section(m){if(!m.brands.length)return null;const box=h("div",{class:"px"});
 const draw=()=>{const prices=pricesFor(m),known=m.brands.map(b=>[b,status(m,b)]).filter(x=>x[1]!==undefined);
  const rows=list=>list.map(([b,v])=>h("div",{class:"px-r"},h("b",{},b),badge(v)));
  box.replaceChildren(...[h("h3",{},"Prix et remboursement"),
   ...prices.map(p=>h("div",{class:"px-r"},h("div",{},h("b",{},p.brand+" "+p.dosage),h("small",{},[p.pack,`vignette ${p.year}`].filter(Boolean).join(" · "))),h("div",{class:"px-v"},h("strong",{},da(p.ppa)),badge(p.remb?1:0)))),
   ...rows(known.slice(0,4)),
   known.length>4?h("details",{},h("summary",{},`Voir les ${known.length-4} autres marques`),...rows(known.slice(4))):null,
   h("p",{class:"px-n"},known.length?"Remboursement indicatif, d'après la nomenclature des années antérieures à 2019 : il a pu changer. La vignette et la CNAS font foi.":"Statut de remboursement non disponible pour ces marques. La vignette fait foi.",prices.length?" Les prix datent de l'année indiquée.":""),
   h("button",{type:"button",class:"btn px-add",onclick:()=>add(m)},window.ic("tag",16),"Ajouter un prix vu sur une vignette")].filter(Boolean))};
 draw();Promise.all([rembReady,refresh()]).then(draw);return box}

const modal=(title,...body)=>{document.getElementById("px-modal")?.remove();const close=()=>w.remove();
 const w=h("div",{id:"px-modal",class:"sheet-back",onclick:e=>{if(e.target===w)close()}},h("div",{class:"sheet-card",role:"dialog","aria-label":title},h("div",{class:"sheet-top"},h("h2",{},title),h("button",{type:"button",class:"sheet-x","aria-label":"Fermer",onclick:close},window.ic("x",16))),...body));
 document.body.append(w);return close};

function add(m){const year=new Date().getFullYear(),msg=h("p",{class:"px-msg",role:"alert"}),send=h("button",{class:"px-go"},"Envoyer");
 const brand=h("select",{name:"brand"},...m.brands.map(b=>h("option",{value:b},b)));
 const f=(label,el)=>h("label",{},label,el);
 const form=h("form",{class:"px-form",onsubmit:async e=>{e.preventDefault();send.disabled=true;msg.textContent="Envoi…";
   const d=Object.fromEntries(new FormData(form));
   try{const r=await api("priceAdd",{...d,dci:m.name,year:Number(d.year),remb:d.remb==="1"});asked=0;form.replaceChildren(h("p",{},r.published?"Prix publié.":"Merci. Le prix apparaîtra après vérification."))}catch(x){msg.textContent=x.message;send.disabled=false}}},
  f("Marque",brand),f("Dosage",h("input",{name:"dosage",required:true,maxlength:30,placeholder:"150 mg"})),f("Boîte",h("input",{name:"pack",maxlength:30,placeholder:"B/30"})),
  f("PPA (DA)",h("input",{name:"ppa",required:true,inputmode:"decimal",placeholder:"929,93"})),f("Année de fabrication",h("input",{name:"year",required:true,type:"number",min:2015,max:year,value:year})),
  f("Remboursable ?",h("select",{name:"remb"},h("option",{value:"1"},"Oui (vignette verte)"),h("option",{value:"0"},"Non"))),msg,send);
 modal("Ajouter un prix",h("p",{class:"px-n"},"Recopiez uniquement ce qui est imprimé sur la vignette. N'envoyez aucune information sur un patient."),form)}

async function review(){const list=h("div",{},h("p",{},"Chargement…"));modal("Prix à valider",list);
 try{const r=await api("pricePending");const draw=()=>{if(!list.children.length)list.append(h("p",{},"Aucun prix en attente."))};
  list.replaceChildren(...r.list.map(p=>{const row=h("div",{class:"px-r"},h("div",{},h("b",{},`${p.brand} ${p.dosage}`),h("small",{},`${p.dci} · ${p.pack||"boîte ?"} · ${da(p.ppa)} · ${p.year} · ${p.remb?"remboursable":"non remboursable"}${p.name?" · par "+p.name:""}`)),
    h("div",{class:"px-v"},...[["Publier",true],["Refuser",false]].map(([t,ok])=>h("button",{type:"button",class:"btn",onclick:async e=>{e.target.disabled=true;try{await api("priceReview",{id:p.id,ok});asked=0;row.remove();draw()}catch{e.target.disabled=false}}},t))));return row}));draw()}
 catch(x){list.replaceChildren(h("p",{},x.message))}}

const css=document.createElement("style");css.textContent=`.px-r{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px solid var(--line)}.px-r>div{min-width:0}.px-r b{display:block;overflow-wrap:anywhere}.px-r small{display:block;color:var(--mut);font-size:12.5px}.px-v{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.px-v strong{font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap}
.px-b{padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}.px-b.yes{color:var(--ok,#1F9D55);background:rgba(48,177,88,.15)}.px-b.no{color:var(--mut);background:var(--soft)}.px-b.mix{color:#B26A00;background:rgba(242,157,56,.16)}
.px summary{cursor:pointer;color:var(--acc);padding:8px 2px;font-size:14px}.px-n{font-size:12.5px;color:var(--mut);line-height:1.45}.px-add,.fiche-share{display:inline-flex;align-items:center;gap:8px}
.sheet-back{position:fixed;inset:0;z-index:1100;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}@media(min-width:600px){.sheet-back{align-items:center}}
.sheet-card{width:100%;max-width:520px;max-height:92%;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;background:var(--card);color:var(--fg);border-radius:24px 24px 0 0;padding:0 18px calc(22px + env(safe-area-inset-bottom))}@media(min-width:600px){.sheet-card{border-radius:24px}}
.sheet-top{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:12px;padding:16px 0 10px;background:var(--card)}.sheet-top h2{margin:0;flex:1;font-size:19px;letter-spacing:-.02em}.sheet-x{width:30px;height:30px;border:0;border-radius:50%;background:var(--soft);color:var(--fg);display:grid;place-items:center;cursor:pointer}
.px-form{display:grid;gap:11px}.px-form label{display:grid;gap:5px;font-size:12.5px;font-weight:600;color:var(--mut)}.px-form input,.px-form select{font:inherit;font-size:16px;font-weight:400;color:var(--fg);background:var(--soft);border:2px solid transparent;border-radius:12px;padding:11px 12px;width:100%;box-sizing:border-box;outline:0}.px-form input:focus,.px-form select:focus{border-color:var(--acc)}
.px-go{border:0;border-radius:14px;background:var(--acc);color:var(--onacc,#fff);font:inherit;font-weight:600;min-height:50px;cursor:pointer}.px-go:disabled{opacity:.55}.px-msg{color:var(--ko,#D93025);font-size:13px;margin:0}`;document.head.append(css);
window.pharmedPrix={section,review,pricesFor,status,modal};
})();
