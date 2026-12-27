/* Rédiger une ordonnance : démarche, modèle annoté, points à ne pas oublier, règles par liste, entraînement.
   Réservé aux médecins et aux étudiants en médecine (et médecine dentaire). Contenu d'apprentissage : aucune ordonnance n'est produite. */
(()=>{
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):v===false||v==null?0:e.setAttribute(n,v===true?"":v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
const allowed=u=>{if(u===undefined)try{u=JSON.parse(localStorage.getItem("pharmed-user"))}catch{}
 return !!u&&(u.admin===true||["interne","resident","generaliste","specialiste"].includes(u.role)||u.role==="etudiant"&&(!u.detail||/^Médecine/.test(u.detail)))};

const STEPS=[
 ["Poser le diagnostic","Interrogez et examinez avant d'écrire, même pour un renouvellement. Quel problème précis faut-il traiter ?"],
 ["Fixer l'objectif","Guérir, soulager, prévenir, contrôler une maladie chronique ? L'objectif dit aussi quand réévaluer et quand arrêter."],
 ["Choisir le traitement","Efficacité, sécurité, commodité et coût. Une mesure non médicamenteuse suffit parfois."],
 ["Vérifier chez ce patient","Allergies, grossesse et allaitement, âge, poids, rein, foie, autres traitements et automédication."],
 ["Rédiger","Lisiblement, avec toutes les mentions. Une ligne par médicament : nom, dosage, forme, posologie, durée."],
 ["Expliquer","Pourquoi, comment, combien de temps, quels effets surveiller, quand revenir. Faites reformuler le patient."],
 ["Suivre","Réévaluez : continuer, adapter ou arrêter. Notez la prescription dans le dossier."]];

const PARTS=[
 ["Prescripteur","Nom, prénom, qualité ou spécialité, adresse, téléphone, établissement ou service, numéro d'inscription à l'Ordre."],
 ["Date","La date du jour de la prescription."],
 ["Patient","Nom, prénom, âge, sexe. Poids (et taille) surtout chez l'enfant."],
 ["Médicament","DCI ou nom de marque, dosage et forme. Écrivez « non substituable » seulement si c'est justifié."],
 ["Posologie","Combien par prise, combien de fois par jour, voie, moment par rapport aux repas, dose maximale en cas de « si besoin »."],
 ["Durée","Durée du traitement ou quantité (QSP). Précisez « à renouveler » ou « à ne pas renouveler » ; un renouvellement se fait par périodes d'un mois maximum, 12 mois au plus."],
 ["Signature","Signature et cachet juste sous la dernière ligne, pour que rien ne puisse être ajouté."]];
const SPECIMEN=[["Dr [Nom Prénom] · [Spécialité]","[Adresse] · [Téléphone] · N° d'ordre [00000]"],["Le [jj/mm/aaaa]"],["[Nom Prénom du patient] · [âge] · [sexe] · [poids]"],["1) Paracétamol 500 mg, comprimé"],["1 comprimé si douleur, toutes les 6 heures au besoin, sans dépasser 4 comprimés par jour"],["Pendant 5 jours · à ne pas renouveler"],["Signature et cachet"]];

const CHECKS=[
 ["Avant d'écrire",["J'ai demandé les allergies, en particulier aux pénicillines et aux AINS","J'ai cherché une grossesse ou un allaitement","J'ai tenu compte de l'âge, du poids, du rein et du foie","J'ai listé les autres traitements et l'automédication","J'ai vérifié les interactions et les contre-indications"]],
 ["Sur l'ordonnance",["Date, identité du patient et identité du prescripteur","Dosage, forme et voie pour chaque médicament","Posologie claire, avec la dose maximale pour les prises « si besoin »","Durée ou quantité, et renouvellement","Pas d'abréviation ambiguë : écrivez « unités » et non « U »","Pas de zéro après la virgule (1 mg, pas 1,0 mg) ; un zéro avant (0,5 mg)","Lignes numérotées, aucun espace vide avant la signature"]],
 ["Avant que le patient parte",["Il sait pourquoi et comment prendre chaque médicament","Il connaît les signes qui doivent le faire revenir","Le rendez-vous de contrôle est fixé si nécessaire"]]];

const RULES=[
 ["Liste I","#E5484D",["Ordonnance obligatoire ; boîte à cadre rouge.","Surveillance médicale nécessaire."]],
 ["Liste II","#1F9D55",["Ordonnance obligatoire ; boîte à cadre vert.","Surveillance moins étroite que la liste I."]],
 ["Psychotropes","#8E5CF7",["Ordonnance à trois feuillets : un pour le pharmacien, un pour le patient, un pour le médecin (à conserver 2 ans).","Numéro de série, numéro d'inscription à l'Ordre, griffe et signature.","Durées maximales : anxiolytiques 12 semaines, hypnotiques 4 semaines, triazolam et flunitrazépam 2 semaines."]],
 ["Stupéfiants","#E8890C",["Ordonnance extraite d'un carnet à souches, par un médecin dans son domaine d'activité.","Écrivez les quantités et la posologie en toutes lettres.","Durée maximale de 28 jours, plus courte pour certains produits (ex. 7 jours)."]],
 ["Prescription réservée","#2F7BF6",["Certains médicaments sont réservés à des spécialistes ou à l'hôpital, parfois avec des examens obligatoires.","Vérifiez avant de prescrire ou de renouveler."]]];

const QUIZ=[
 ["« Amoxicilline 1 g, 1 comprimé matin et soir. » Que manque-t-il ?",["La durée ou la quantité","La couleur du comprimé","Le prix"],0,"Sans durée ni quantité, le pharmacien et le patient ne savent pas quand arrêter."],
 ["Enfant de 3 ans fébrile : quelle information faut-il absolument noter ?",["Son poids","Son groupe sanguin","La profession des parents"],0,"La dose pédiatrique se calcule sur le poids."],
 ["Quelle écriture est correcte ?",["0,5 mg",",5 mg","0,50 mg"],0,"Un zéro avant la virgule, aucun zéro inutile après : on évite les erreurs d'un facteur 10."],
 ["Vous prescrivez de la morphine. Sur quel support ?",["Une ordonnance extraite d'un carnet à souches","Une ordonnance ordinaire","Un certificat médical"],0,"Les stupéfiants sont prescrits sur carnet à souches."],
 ["Où signer ?",["Juste sous la dernière ligne prescrite","Tout en bas, même s'il reste de la place","En haut, près de la date"],0,"Aucun espace ne doit permettre un ajout."],
 ["Femme de 28 ans, douleur : avant de prescrire un AINS, que vérifier en priorité ?",["Une grossesse possible","Sa pointure","Son adresse"],0,"Les AINS sont contre-indiqués à partir du 6e mois et à éviter avant."],
 ["« Paracétamol 1 g si douleur » est incomplet. Qu'ajouter ?",["L'intervalle minimal et la dose maximale par jour","La date de péremption","Le nom du laboratoire"],0,"Une prise « si besoin » doit toujours être bornée."],
 ["Traitement chronique : pour combien de temps au plus peut-on renouveler ?",["12 mois","36 mois","Sans limite"],0,"Par périodes d'un mois maximum, 12 mois au total."]];

const TABS=[["demarche","Démarche"],["modele","Modèle"],["oublis","À ne pas oublier"],["listes","Listes"],["quiz","S'entraîner"]];
let root=null,tab="demarche",done=new Set();
const close=()=>{root?.remove();root=null};
const card=(...k)=>h("div",{class:"or-card"},...k);
const link=(t,icon,on)=>h("button",{type:"button",class:"or-tool",onclick:on},window.ic(icon,18),t);
const views={
 demarche:()=>[h("ol",{class:"or-steps"},...STEPS.map(([t,d],i)=>h("li",{},h("i",{},String(i+1)),h("div",{},h("b",{},t),h("p",{},d))))),
  h("div",{class:"or-tools"},window.dose?link("Calculer une dose","calc",()=>{close();window.dose.open()}):null)],
 modele:()=>{const info=h("p",{class:"or-info",role:"status"},"Touchez une zone pour voir ce qu'elle doit contenir."),
  zones=SPECIMEN.map((lines,i)=>h("button",{type:"button",class:"or-zone z"+i,"aria-pressed":"false",onclick:e=>{for(const z of zones)z.setAttribute("aria-pressed","false");e.currentTarget.setAttribute("aria-pressed","true");info.replaceChildren(h("b",{},`${i+1}. ${PARTS[i][0]}`),h("span",{},PARTS[i][1]))}},h("i",{},String(i+1)),h("span",{},...lines.map(l=>h("span",{},l)))));
  return[h("div",{class:"or-paper"},h("em",{},"SPÉCIMEN"),...zones),info]},
 oublis:()=>[...CHECKS.map(([title,list])=>card(h("h3",{},title),...list.map(t=>h("label",{class:"or-check"},h("input",{type:"checkbox",checked:done.has(t),onchange:e=>{e.target.checked?done.add(t):done.delete(t)}}),h("span",{},t))))),
  h("button",{type:"button",class:"or-link",onclick:()=>{done.clear();render()}},"Tout décocher")],
 listes:()=>[...RULES.map(([t,c,l])=>h("div",{class:"or-card or-rule",style:`--c:${c}`},h("h3",{},t),h("ul",{},...l.map(x=>h("li",{},x))))),
  h("p",{class:"or-src"},"D'après le cours « Règles de prescription des médicaments », Faculté de médecine de Constantine 3 (2024-2025). La réglementation évolue : vérifiez les textes en vigueur.")],
 quiz:()=>{let i=0,score=0;const box=h("div",{class:"or-quiz"});
  const ask=()=>{if(i>=QUIZ.length)return box.replaceChildren(card(h("h3",{},`${score} / ${QUIZ.length}`),h("p",{},score===QUIZ.length?"Sans faute.":"Relisez « À ne pas oublier », puis réessayez."),h("button",{type:"button",class:"px-go",onclick:()=>{i=0;score=0;ask()}},"Recommencer")));
   const[q,opts,a,why]=QUIZ[i],order=opts.map((_,j)=>j).sort(()=>Math.random()-.5),after=h("div",{class:"or-after"});
   const buttons=order.map(j=>h("button",{type:"button",class:"or-opt",onclick:()=>{if(j===a)score++;order.forEach((k,n)=>{buttons[n].disabled=true;if(k===a)buttons[n].classList.add("good");else if(k===j)buttons[n].classList.add("bad")});
     after.replaceChildren(h("p",{},why),h("button",{type:"button",class:"px-go",onclick:()=>{i++;ask()}},i===QUIZ.length-1?"Voir le score":"Question suivante"))}},opts[j]));
   box.replaceChildren(card(h("small",{},`Question ${i+1} / ${QUIZ.length}`),h("h3",{},q)),...buttons,after)};
  ask();return[box]}};
function render(){const bar=h("div",{class:"or-bar"},h("h2",{},"Rédiger une ordonnance"),h("button",{type:"button",class:"sheet-x","aria-label":"Fermer",onclick:close},window.ic("x",16)));
 const tabs=h("div",{class:"or-tabs",role:"tablist"},...TABS.map(([v,t])=>h("button",{type:"button",role:"tab","aria-selected":String(v===tab),onclick:()=>{tab=v;render()}},t)));
 root.replaceChildren(h("div",{class:"or-wrap"},h("div",{class:"or-head"},bar,tabs),h("p",{class:"or-note",role:"note"},window.ic("alert",20),h("span",{},h("b",{},"Contenu réservé"),"Destiné uniquement aux médecins et aux étudiants en médecine et en médecine dentaire.")),...views[tab](),h("p",{class:"or-src"},"Outil d'apprentissage. Il ne remplace ni vos cours, ni le RCP, ni la réglementation.")));
 tabs.querySelector("[aria-selected=true]")?.scrollIntoView({block:"nearest",inline:"nearest"})}
function open(){if(!allowed())return;if(!root){root=h("div",{id:"ordo",role:"dialog","aria-label":"Rédiger une ordonnance"});document.body.append(root)}tab="demarche";render();root.scrollTop=0}
window.ordo={open,allowed};

const css=document.createElement("style");css.textContent=`#ordo{position:fixed;inset:0;z-index:940;background:var(--bg);color:var(--fg);overflow-y:auto;overscroll-behavior:contain}
.or-wrap{max-width:620px;margin:0 auto;padding:0 16px calc(32px + env(safe-area-inset-bottom));display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.or-head{position:sticky;top:0;z-index:2;background:var(--bg);padding:calc(14px + env(safe-area-inset-top)) 0 8px}.or-bar{display:flex;align-items:center;gap:12px}.or-bar h2{flex:1;margin:0;font-size:20px;letter-spacing:-.02em}
.or-tabs{display:flex;gap:8px;overflow-x:auto;padding-top:12px;scrollbar-width:none}.or-tabs button{flex:none;border:0;border-radius:99px;background:var(--card);color:var(--fg);font:inherit;font-size:14px;font-weight:600;padding:9px 15px;cursor:pointer}.or-tabs [aria-selected=true]{background:var(--acc);color:var(--onacc,#fff)}
.or-note{display:flex;gap:12px;align-items:flex-start;margin:0;padding:12px 14px;border-radius:14px;border:1px solid color-mix(in srgb,#E8890C 45%,transparent);background:color-mix(in srgb,#E8890C 12%,transparent);font-size:14px;line-height:1.4}.or-note svg{flex:none;color:#E8890C}.or-note b{display:block}
.or-card{background:var(--card);border-radius:18px;padding:16px}.or-card h3{margin:0 0 8px;font-size:17px;color:var(--fg);text-transform:none;letter-spacing:-.01em}.or-card p{margin:0 0 8px}.or-card small{color:var(--mut)}
.or-steps{list-style:none;margin:0;padding:0;display:grid;gap:10px}.or-steps li{display:flex;gap:14px;background:var(--card);border-radius:18px;padding:14px}.or-steps i{width:30px;height:30px;flex:none;border-radius:50%;background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--acc);display:grid;place-items:center;font-style:normal;font-weight:700}.or-steps b{display:block;font-size:16px}.or-steps p{margin:3px 0 0;color:var(--mut);font-size:14.5px;line-height:1.45}
.or-tool{display:inline-flex;gap:8px;align-items:center;border:0;border-radius:12px;background:var(--card);color:var(--acc);font:inherit;font-weight:600;padding:11px 14px;cursor:pointer}
.or-paper{position:relative;background:#fff;color:#14181f;border-radius:14px;padding:14px 12px;display:grid;gap:6px;box-shadow:0 8px 30px rgba(0,0,0,.18);overflow:hidden}.or-paper>em{position:absolute;top:44%;left:0;right:0;text-align:center;transform:rotate(-24deg);font-style:normal;font-weight:800;font-size:54px;color:rgba(20,24,31,.07);pointer-events:none}
.or-zone{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:1.5px dashed #c9d0dc;border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;padding:9px 10px;cursor:pointer}.or-zone i{width:22px;height:22px;flex:none;border-radius:50%;background:#e8eefb;color:#0a5fd0;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:12px}.or-zone>span{display:grid;min-width:0}.or-zone[aria-pressed=true]{border:1.5px solid #0a6cdb;background:#eef5ff}
.or-zone.z1>span{margin-left:auto}.or-zone.z3{font-weight:700;margin-top:10px}.or-zone.z6{margin-top:6px;width:auto;justify-self:end}
.or-info{margin:0;background:var(--card);border-radius:16px;padding:14px;display:grid;gap:4px;min-height:96px;align-content:center}.or-info span{color:var(--mut);line-height:1.45}
.or-check{display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line);cursor:pointer;font-size:15px}.or-check input{width:20px;height:20px;flex:none;margin:0;accent-color:#1F9D55}.or-check input:checked+span{color:var(--mut)}
.or-rule{border-left:4px solid var(--c)}.or-rule h3{color:var(--c)}.or-rule ul{margin:0;padding-left:18px;display:grid;gap:6px;font-size:14.5px;line-height:1.45}
.or-quiz{display:grid;gap:10px}.or-opt{text-align:left;border:2px solid transparent;background:var(--card);color:var(--fg);border-radius:16px;padding:14px;font:inherit;font-size:16px;cursor:pointer}.or-opt:disabled{cursor:default;color:var(--fg)}.or-opt.good{border-color:#30B158;background:color-mix(in srgb,#30B158 16%,var(--card))}.or-opt.bad{border-color:#E5484D;background:color-mix(in srgb,#E5484D 14%,var(--card))}.or-after{display:grid;gap:10px}.or-after p{margin:0;color:var(--mut)}
.or-link{border:0;background:none;color:var(--mut);font:inherit;padding:8px;cursor:pointer}.or-src{margin:4px 0 0;font-size:12.5px;color:var(--mut);text-align:center;line-height:1.45}`;document.head.append(css);
})();
