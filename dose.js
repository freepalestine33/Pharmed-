/* Calcul de dose : seulement des schémas vérifiés sur une source citée. Aide à la révision, pas une prescription. */
(()=>{
const BDPM="https://base-donnees-publique.medicaments.gouv.fr/medicament/";
const S={
 para:["RCP Doliprane suspension (BDPM)",BDPM+"66477582/extrait"],
 ibu:["RCP Advilmed enfants et nourrissons (ANSM)","https://agence-prd.ansm.sante.fr/php/ecodex/rcp/R0366916.htm"],
 oma:["HAS, otite moyenne aiguë de l'enfant, 07/2024","https://afpa.org/content/uploads/2024/07/HAS_antibiotherapie-otite-moyenne-aigue-enfant_07-2024.pdf"],
 angine:["HAS, angine (résumé de l'Ordre des pharmaciens)","https://www.ordre.pharmacien.fr/les-communications/focus-sur/les-actualites/antibiotherapies-et-angines-les-nouvelles-recommandations-de-la-has"],
 cfx:["RCP céfixime (BDPM)",BDPM+"66907450/extrait"],
 cro:["RCP harmonisé Rocéphine (EMA)","https://www.ema.europa.eu/fr/documents/referral/rocephin-article-30-referral-annex-iii_fr.pdf"],
 pred:["RCP Solupred (BDPM)",BDPM+"63226984/extrait"],
 eno:["RCP énoxaparine (BDPM)","https://base-donnees-publique.medicaments.gouv.fr/extrait.php?specid=62437494"],
 adr:["Protocole anaphylaxie, MSSS Québec, 2024","https://publications.msss.gouv.qc.ca/msss/fichiers/2024/24-278-28W.pdf"]};
/* day : mg/kg/jour [bas, haut] ; dose : mg/kg/prise ; n : prises par jour ; max : plafond (par jour si day, par prise si dose) */
const D={
 "Paracétamol":[{t:"Douleur ou fièvre, enfant, voie orale",kg:[3,26],dose:15,n:[4],susp:1,src:S.para,notes:["Toutes les 6 heures, au moins 4 heures entre deux prises.","Ne pas dépasser 60 mg/kg/jour. Vérifiez qu'aucun autre produit ne contient du paracétamol.","Insuffisance rénale ou hépatique, dénutrition, déshydratation : adapter (voir RCP)."]}],
 "Ibuprofène":[{t:"Douleur ou fièvre, enfant de 3 mois à 12 ans",kg:[5,30],day:[20,30],n:[3,4],susp:1,src:S.ibu,notes:["Au moins 6 heures entre deux prises ; maximum 30 mg/kg/jour.","Vérifiez les contre-indications : ulcère, saignement, insuffisance rénale, hépatique ou cardiaque sévère, asthme aux AINS.","Prudence : à éviter en cas de varicelle ou d'infection bactérienne suspectée."]}],
 "Amoxicilline":[
  {t:"Otite moyenne aiguë purulente (dès 3 mois)",kg:[5,40],day:[80,80],n:[2],max:3000,susp:1,src:S.oma,notes:["10 jours avant 2 ans ; 5 jours après 2 ans (10 si otorrhée ou otite récidivante).","Contre-indiqué en cas d'allergie aux pénicillines."]},
  {t:"Angine à streptocoque A, TROD positif (dès 3 ans)",kg:[12,40],day:[50,50],n:[2],max:2000,susp:1,src:S.angine,notes:["6 jours.","Contre-indiqué en cas d'allergie aux pénicillines."]}],
 "Amoxicilline + acide clavulanique":[{t:"Otite avec conjonctivite (dès 3 mois)",kg:[5,40],day:[80,80],n:[2],max:3000,susp:1,src:S.oma,notes:["Dose exprimée en amoxicilline.","10 jours avant 2 ans ; 5 jours après. La source précise 2 prises avant 2 ans ; au-delà, suivez le RCP du produit.","Contre-indiqué en cas d'allergie aux pénicillines."]}],
 "Céfpodoxime":[
  {t:"Otite, si allergie documentée à la pénicilline",kg:[5,40],day:[8,8],n:[2],max:400,susp:1,src:S.oma,notes:["10 jours avant 2 ans ; 5 jours après.","Seulement en l'absence de contre-indication aux céphalosporines."]},
  {t:"Angine, si allergie documentée à la pénicilline (dès 3 ans)",kg:[12,40],day:[8,8],n:[2],max:200,susp:1,src:S.angine,notes:["5 jours.","Seulement en l'absence de contre-indication aux céphalosporines."]}],
 "Céfixime":[{t:"Enfant de plus de 6 mois",kg:[7,37],day:[8,8],n:[2],susp:1,src:S.cfx,notes:["En 2 prises à 12 heures d'intervalle.","Clairance de la créatinine < 20 mL/min : 4 mg/kg/jour en 1 prise."]}],
 "Céftriaxone":[
  {t:"Pneumonie, pyélonéphrite, infection intra-abdominale (enfant < 50 kg)",kg:[3,49],day:[50,80],n:[1],max:4000,src:S.cro,notes:["1 fois par jour, à partir de 15 jours de vie.","Contre-indications chez le nouveau-né (prématurité, ictère, calcium IV) : voir RCP."]},
  {t:"Méningite bactérienne (enfant < 50 kg)",kg:[3,49],day:[80,100],n:[1],max:4000,src:S.cro,notes:["À partir de 15 jours de vie. Urgence : avis spécialisé.","Contre-indications chez le nouveau-né : voir RCP."]}],
 "Prednisolone":[{t:"Traitement d'attaque, enfant de plus de 10 kg",kg:[10,40],day:[.5,2],n:[1],src:S.pred,notes:["La source ne donne pas de maximum pédiatrique : ne pas dépasser la dose adaptée à l'indication.","La durée et la décroissance dépendent de la maladie traitée."]}],
 "Enoxaparine":[
  {t:"Traitement curatif TVP/EP, schéma en 2 injections",kg:[40,150],dose:100,unit:"UI",n:[2],src:S.eno,notes:["Sous-cutanée, toutes les 12 heures. Schéma préféré si patient compliqué (obésité, cancer, EP symptomatique, thrombose proximale).","Clairance 15 à 30 mL/min : 100 UI/kg une seule fois par jour. Moins de 15 : non recommandé."]},
  {t:"Traitement curatif TVP/EP, schéma en 1 injection",kg:[40,150],dose:150,unit:"UI",n:[1],src:S.eno,notes:["Patient non compliqué à faible risque de récidive.","Insuffisance rénale sévère : ne pas utiliser ce schéma."]}],
 "Adrenaline":[{t:"Anaphylaxie, voie intramusculaire",kg:[3,150],dose:.01,n:[],max:.5,ml:1,src:S.adr,notes:["Ampoule à 1 mg/mL, face antérolatérale de la cuisse. Urgence vitale : ne pas retarder.","Peut être répétée toutes les 5 à 15 minutes selon la clinique."]}]};

const h=(tag,a={},...k)=>{const e=document.createElement(tag);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):e.setAttribute(n,v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
/* arrondi vers le bas : on ne dépasse jamais le calcul */
const cut=(x,p=1)=>{const f=10**p;return Math.floor(x*f+1e-6)/f};
const fr=(x,p=1)=>cut(x,p).toLocaleString("fr-FR",{maximumFractionDigits:p});
const span=(a,b,u,p=1)=>(cut(a,p)===cut(b,p)?fr(a,p):`${fr(a,p)} à ${fr(b,p)}`)+" "+u;
const num=v=>{const s=String(v).trim().replace(",",".");return /^\d+(\.\d+)?$/.test(s)?+s:NaN};
/* résultat : { error } ou { lines:[[libellé, valeur]], capped } */
function calc(r,kg,conc){
 if(!(kg>0))return{error:""};
 if(kg<r.kg[0]||kg>r.kg[1])return{error:`Ce schéma est prévu pour ${r.kg[0]} à ${r.kg[1]} kg. Consultez le RCP.`};
 const u=r.unit||"mg",lines=[];let capped=false,per=[];
 if(r.ml){const d=Math.min(r.dose*kg,r.max);capped=r.dose*kg>r.max;lines.push(["Par injection",`${fr(d,2)} mg`],["Volume (1 mg/mL)",`${fr(d,2)} mL`]);return{lines,capped}}
 if(r.dose){const d=r.dose*kg;for(const n of r.n){lines.push([n>1?"Par prise":"Par jour, en une fois",span(d,d,u)]);if(n>1)lines.push(["Par jour",`${fr(d*n)} ${u} (${n} prises)`]);per.push([n,d,d])}}
 else{const lo0=r.day[0]*kg,hi0=r.day[1]*kg,lo=r.max?Math.min(lo0,r.max):lo0,hi=r.max?Math.min(hi0,r.max):hi0;capped=!!r.max&&hi0>r.max;
  lines.push(["Par jour",span(lo,hi,u)]);for(const n of r.n)if(n>1){lines.push([`Par prise, en ${n} prises`,span(lo/n,hi/n,u)]);per.push([n,lo/n,hi/n])}else per.push([1,lo,hi])}
 if(r.susp&&conc>0)for(const[n,a,b]of per)lines.push([`Volume par prise${r.n.length>1?` (${n} prises)`:""}`,span(a/conc*5,b/conc*5,"mL")]);
 return{lines,capped}}

function widget(name){const list=D[name];if(!list)return null;
 const kg=h("input",{type:"text",inputmode:"decimal",placeholder:"ex. 14","aria-label":"Poids en kilogrammes",autocomplete:"off"});
 const conc=h("input",{type:"text",inputmode:"decimal",placeholder:"facultatif","aria-label":"Concentration en milligrammes pour 5 millilitres",autocomplete:"off"});
 const pick=list.length>1?h("select",{"aria-label":"Indication"},...list.map((r,i)=>h("option",{value:i},r.t))):null;
 const concRow=h("label",{},h("span",{},"Flacon : mg pour 5 mL"),conc),out=h("div",{class:"ds-out","aria-live":"polite"}),info=h("div");
 const run=()=>{const r=list[pick?+pick.value:0];concRow.hidden=!r.susp;
  const res=calc(r,num(kg.value),num(conc.value));
  out.replaceChildren(...(res.error!==undefined?[res.error?h("p",{class:"warn"},res.error):null]:[...res.lines.map(([a,b])=>h("div",{class:"ds-line"},h("span",{},a),h("b",{},b))),res.capped?h("p",{class:"warn"},"Dose plafonnée au maximum indiqué."):null]).filter(Boolean));
  info.replaceChildren(h("p",{class:"ds-ind"},r.t),h("ul",{},...r.notes.map(n=>h("li",{},n))),h("p",{class:"ds-src"},"Source : ",h("a",{href:r.src[1],target:"_blank",rel:"noopener noreferrer"},r.src[0]),". Aide à la révision : vérifiez le RCP, les contre-indications et le produit avant toute administration."))};
 kg.addEventListener("input",run);conc.addEventListener("input",run);pick?.addEventListener("change",run);run();
 return h("div",{class:"ds"},pick,h("label",{},h("span",{},"Poids (kg)"),kg),concRow,out,info)}

const section=m=>D[m.name]?h("details",{class:"ds-box"},h("summary",{},"🧮 Calculer la dose selon le poids"),widget(m.name)):null;
function open(){document.getElementById("dose")?.remove();
 const names=Object.keys(D).sort((a,b)=>a.localeCompare(b,"fr")),host=h("div"),sel=h("select",{class:"ds-drug","aria-label":"Médicament"},...names.map(n=>h("option",{},n)));
 const draw=()=>host.replaceChildren(widget(sel.value));sel.addEventListener("change",draw);
 const close=()=>{box.remove();document.removeEventListener("keydown",key)},key=e=>{if(e.key==="Escape")close()};
 const box=h("div",{id:"dose",role:"dialog","aria-modal":"true","aria-label":"Calculateur de dose"},h("div",{class:"ds-card"},h("div",{class:"ds-top"},h("h2",{},"Calculateur de dose"),h("button",{type:"button","aria-label":"Fermer",onclick:close},"✕")),sel,host));
 draw();document.body.append(box);document.addEventListener("keydown",key)}
const css=document.createElement("style");
css.textContent=`.ds-box{margin:12px 0;background:var(--soft);border-radius:14px;padding:0 14px}.ds-box summary{cursor:pointer;font-weight:600;padding:14px 0;min-height:20px}.ds-box[open]{padding-bottom:12px}
.ds{display:grid;gap:10px;font-size:14px}.ds label{display:grid;gap:4px;font-size:13px;color:var(--mut)}.ds label[hidden]{display:none}
.ds input,.ds select,.ds-drug{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--fg);font:inherit;font-size:16px;padding:10px 12px}
.ds-line{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}.ds-line b{font-size:17px;text-align:right;font-variant-numeric:tabular-nums}
.ds ul{margin:0;padding-left:18px}.ds li{margin:4px 0}.ds-ind{font-weight:600;margin:0 0 4px}.ds-src{font-size:12px;color:var(--mut);margin:8px 0 0}.ds-src a{color:var(--acc)}
#dose{position:fixed;inset:0;z-index:1001;overflow-y:auto;background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:flex;padding:calc(20px + env(safe-area-inset-top)) 16px 20px}
.ds-card{margin:auto;width:100%;max-width:440px;box-sizing:border-box;background:var(--card);color:var(--fg);border-radius:22px;padding:18px;display:grid;gap:12px}.ds-card .ds input,.ds-card .ds select,.ds-card .ds-drug{background:var(--soft)}
.ds-top{display:flex;justify-content:space-between;align-items:center}.ds-top h2{margin:0;font-size:20px}.ds-top button{border:0;background:var(--soft);color:var(--fg);width:32px;height:32px;border-radius:50%;cursor:pointer}`;
document.head.append(css);
window.dose={section,open,calc,data:D};
})();
