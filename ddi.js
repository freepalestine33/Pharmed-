/* Interactions médicamenteuses : Thésaurus ANSM, septembre 2023 (ddi.json) */
(()=>{
const LV=[null,["Contre-indication","#D93025","ban"],["Association déconseillée","#E8710A","alert"],["Précaution d'emploi","#B58900","eye"],["À prendre en compte","#6B7280","ℹ️"]];
const SOURCE="Source : Thésaurus des interactions, ANSM (France), septembre 2023, qui n'est plus mis à jour. Ce n'est pas un document officiel algérien. Vérifiez toujours le RCP.";
let D=null,loading=null;
const load=()=>loading||=fetch("ddi.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>(D=j)).catch(e=>{loading=null;throw e});
const P=()=>window.pharmed,info=m=>D.d[m.id]||[[],[],"none",0];
const add=(e,...k)=>{e.append(...k.filter(Boolean));return e};
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):e.setAttribute(n,v);return add(e,...k)};
const lv=l=>h("span",{class:"dd-lv",style:`--l:${LV[l][1]}`},LV[l][0]);
const source=()=>h("p",{class:"dd-src"},SOURCE);
/* lignes du thésaurus qui relient A à B (dans les deux sens) */
function between(a,b){const A=info(a),B=info(b);if(A[3]||B[3])return[];const out=new Map();
 for(const[x,y]of[[A[0],new Set(B[0])],[B[0],new Set(A[0])]])for(const k of x)for(const[p,,l,mech,cond]of D.e[k]||[])if(y.has(p)){const key=l.join()+mech+cond;if(!out.has(key))out.set(key,{l,mech,cond,a:D.k[k],b:D.k[p]})}
 return[...out.values()].sort((u,v)=>u.l[0]-v.l[0])}
/* tout ce qu'une DCI ne doit pas rencontrer, regroupé par partenaire */
function partners(m){const A=info(m),own=new Set(A[1]),g=new Map();if(A[3])return[];
 for(const k of A[0])for(const[p,label,l,mech,cond]of D.e[k]||[]){if(own.has(p))continue;const id=p<0?label:D.k[p];let e=g.get(id);if(!e)g.set(id,e={id,p,best:9,rows:[],seen:new Set()});const key=l.join()+mech+cond;if(e.seen.has(key))continue;e.seen.add(key);e.rows.push({l,mech,cond,via:own.has(k)?"":D.k[k]});e.best=Math.min(e.best,l[0])}
 return[...g.values()].sort((u,v)=>u.best-v.best||u.id.localeCompare(v.id,"fr"))}
const drugsIn=(p,not)=>p<0?[]:P().drugs.filter(x=>x!==not&&!info(x)[3]&&info(x)[0].includes(p));
const rowNode=r=>h("div",{class:"dd-row"},h("div",{},...r.l.map(lv)),r.via?h("small",{},"Au titre de : "+r.via):null,h("p",{},r.mech),r.cond?h("p",{class:"dd-cond"},h("b",{},"Conduite à tenir : "),r.cond):null);
function partnerNode(e,m){const d=h("details",{class:"dd-item",style:`--l:${LV[e.best][1]}`},h("summary",{},h("span",{},e.id),e.rows.some(r=>r.l.length>1)?h("small",{},"selon le cas"):null));
 d.addEventListener("toggle",()=>{if(!d.open||d.childElementCount>1)return;const list=drugsIn(e.p,m),shown=list.slice(0,14);
  add(d,...e.rows.map(rowNode),list.length?h("div",{class:"dd-chips"},h("small",{},`Dans Pharmed (${list.length}) :`),...shown.map(x=>h("button",{type:"button",onclick:()=>P().select(x)},x.name)),list.length>14?h("small",{},`et ${list.length-14} autres`):null):null)});return d}
const notice=m=>{const[, ,st,local]=info(m);if(local)return"Forme locale uniquement : le Thésaurus ne retient généralement pas les interactions des voies générales. Vérifiez le RCP.";
 if(st==="none")return"Molécule non retrouvée dans le Thésaurus. Cela ne veut pas dire qu'elle n'a pas d'interaction : vérifiez le RCP.";
 if(st==="part")return"Une partie des composants n'est pas retrouvée dans le Thésaurus : liste possiblement incomplète."};
function section(m){const box=h("section",{class:"dd"},h("h3",{class:"dd-title"},"Interactions médicamenteuses"),h("p",{class:"muted"},"Chargement…"));
 load().then(()=>{const list=partners(m),n=notice(m),body=[h("h3",{class:"dd-title"},"Interactions médicamenteuses")];
  if(n)body.push(h("p",{class:"warn"},n));
  if(!list.length&&!n)body.push(h("p",{class:"muted"},"Aucune interaction répertoriée dans le Thésaurus."));
  if(list.length){body.push(h("div",{class:"dd-actions"},h("button",{type:"button",onclick:()=>{rx.add(m);P().show("ddi")}},"＋ Vérifier une ordonnance"),list.some(e=>e.best<3)?h("button",{type:"button",onclick:()=>onMap(m)},"Voir sur la carte"):null));
   for(let l=1;l<5;l++){const g=list.filter(e=>e.best===l);if(!g.length)continue;const det=h("details",{class:"dd-group",style:`--l:${LV[l][1]}`},h("summary",{},h("span",{"aria-hidden":"true"},window.ic(LV[l][2],18)),h("b",{},LV[l][0]),h("i",{},String(g.length))),...g.map(e=>partnerNode(e,m)));det.open=l===1;body.push(det)}}
  body.push(source());box.replaceChildren(...body.filter(Boolean))}).catch(()=>box.replaceChildren(h("p",{class:"warn"},"Les interactions n'ont pas pu être chargées.")));
 return box}
/* carte : entourer les médicaments à éviter */
function onMap(m){const marks=new Map();for(const e of partners(m))if(e.best<3)for(const x of drugsIn(e.p,m))if(!marks.has(x)||LV[e.best][1]===LV[1][1])marks.set(x,LV[e.best][1]);
 const n=c=>[...marks.values()].filter(v=>v===LV[c][1]).length,bar=document.getElementById("dd-bar");
 bar.replaceChildren(h("b",{},m.name),h("span",{style:`--l:${LV[1][1]}`},`${n(1)} contre-indiqués`),h("span",{style:`--l:${LV[2][1]}`},`${n(2)} déconseillés`),h("button",{type:"button","aria-label":"Retirer le surlignage",onclick:clearMap},"✕"));bar.hidden=false;P().mark(marks)}
function clearMap(){const b=document.getElementById("dd-bar");if(b)b.hidden=true;P()?.mark(null)}
/* ---------- ordonnance ---------- */
const rx={list:[],add(m){if(!this.list.includes(m))this.list.push(m);this.render()},
 render(){const root=document.getElementById("ddi");if(!root||!P())return;
  if(!root.childElementCount){const input=h("input",{type:"search",id:"dd-q",placeholder:"Ajouter une DCI ou une marque","aria-label":"Ajouter un médicament",autocomplete:"off"}),sug=h("div",{class:"dd-sug"});
   input.addEventListener("input",()=>{const q=P().norm(input.value.trim());sug.replaceChildren();if(q.length<2)return;
    P().drugs.filter(x=>x.hay.includes(q)).sort((a,b)=>P().norm(b.name).startsWith(q)-P().norm(a.name).startsWith(q)).slice(0,8).forEach(x=>{const br=x.brands.find(b=>P().norm(b).includes(q));sug.append(h("button",{type:"button",onclick:()=>{input.value="";sug.replaceChildren();rx.add(x)}},h("b",{},x.name),h("small",{},br||x.S.name)))});if(!sug.childElementCount)sug.append(h("p",{class:"muted"},"Aucun médicament trouvé."))});
   add(root,h("h2",{},"Vérifier une ordonnance"),h("p",{class:"muted"},"Ajoutez au moins deux médicaments pour voir s'ils peuvent être associés."),input,sug,h("div",{id:"dd-out"}))}
  const out=root.querySelector("#dd-out"),L=this.list;
  const chips=h("div",{class:"dd-rx"},...L.map(m=>h("span",{},m.name,h("button",{type:"button","aria-label":"Retirer "+m.name,onclick:()=>{L.splice(L.indexOf(m),1);rx.render()}},"✕"))),L.length?h("button",{type:"button",class:"dd-clear",onclick:()=>{L.length=0;rx.render()}},"Tout effacer"):null);
  out.replaceChildren(chips);if(!L.length)return add(out,source());
  load().then(()=>{if(out.firstChild!==chips)return;const found=[],free=[];
   for(const m of L){const n=notice(m);if(n)out.append(h("p",{class:"warn"},h("b",{},m.name+" : "),n))}
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],twin=info(a)[1].filter(k=>info(b)[1].includes(k));
    if(twin.length)found.push({best:1,node:h("div",{class:"dd-pair",style:`--l:${LV[1][1]}`},h("h4",{},`${a.name} + ${b.name}`),h("p",{},h("b",{},"Même molécule présente deux fois : "),twin.map(k=>D.k[k]).join(", ")+". Risque de surdosage."))});
    const rows=between(a,b);if(rows.length)found.push({best:rows[0].l[0],node:h("div",{class:"dd-pair",style:`--l:${LV[rows[0].l[0]][1]}`},h("h4",{},`${a.name} + ${b.name}`),...rows.map(r=>rowNode({...r,via:`${r.a} + ${r.b}`})))});else if(!twin.length)free.push(`${a.name} + ${b.name}`)}
   if(L.length>1){const c=found.reduce((s,f)=>Math.min(s,f.best),9);out.append(h("p",{class:"dd-sum",style:`--l:${c<9?LV[c][1]:"#6B7280"}`},found.length?`${found.length} alerte${found.length>1?"s":""} · le plus grave : ${LV[c][0].toLowerCase()}`:"Aucune interaction répertoriée entre ces médicaments."))}
   else out.append(h("p",{class:"muted"},"Ajoutez un deuxième médicament."));
   add(out,...found.sort((u,v)=>u.best-v.best).map(f=>f.node),free.length&&found.length?h("p",{class:"muted"},"Aucune interaction répertoriée : "+free.join(" · ")):null,source())}).catch(()=>out.append(h("p",{class:"warn"},"Les interactions n'ont pas pu être chargées.")))}};
/* ---------- questions pour le QCM ---------- */
async function questions(pool,n=10){await load();const mono=x=>x.name.length<=34&&info(x)[1].length===1&&info(x)[2]==="ok"&&!info(x)[3];
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 const out=[],all=P().drugs.filter(mono);
 for(const a of shuf(pool.filter(mono))){const cand=[];for(const b of shuf([...all]).slice(0,250)){if(b===a||info(b)[1][0]===info(a)[1][0])continue;const r=between(a,b);
   /* seulement les couples à niveau unique et sans ambiguïté */
   if(r.length&&r.every(x=>x.l.length===1&&x.l[0]===r[0].l[0]))cand.push({a,b,level:r[0].l[0],mech:r[0].mech,cond:r[0].cond});if(cand.length>5)break}
  if(cand.length){cand.sort((u,v)=>u.level-v.level);out.push(cand[Math.random()<.6?0:cand.length-1|0])}if(out.length>=n)break}
 return out}
window.ddi={ids:()=>rx.list.map(m=>m.id),LV:LV,section,questions,clearMap,open:()=>rx.render(),add:m=>rx.add(m),between,load};
})();
