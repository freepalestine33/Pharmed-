/* Partager une fiche : une image propre et lisible, en résumé ou complète, ou le même contenu en texte */
(()=>{
const SITE="pharmed-online.vercel.app";
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a))n.startsWith("on")?e.addEventListener(n.slice(2),v):v===false||v==null?0:e.setAttribute(n,v===true?"":v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
function content(m,full){const lists=(window.listesOf?.(m)||[]).map(x=>({1:"Liste I",2:"Liste II",S:"Stupéfiant"})[x[0]]).filter(Boolean),sub=window.subClass?.(m),status=window.courseStatus?.(m);
 const fx=[...new Set((window.effetsSection?.(m)||[]).flatMap(n=>n.tagName==="LI"?[n]:[...n.querySelectorAll?.("li")||[]]).map(li=>li.textContent.trim()).filter(Boolean))];
 const sections=[];
 if(status)sections.push(["Statut",[status+" (nomenclature d'avril 2026)"]]);
 const ind=window.indications?.(m);if(ind)sections.push([ind.querySelector("h3,h4,b")?.textContent||"Indications",[...ind.querySelectorAll("li")].map(x=>x.textContent)]);
 if(m.S.chain.length)sections.push(["Mécanisme",[m.S.chain.join("  →  ")]]);
 const flags=m.flags.map(f=>`${f[0]} : ${f[2]}`).concat(m.w?[m.w]:[]);if(flags.length)sections.push(["Précautions",flags,true]);
 if(fx.length)sections.push(["Effets indésirables",full?fx:fx.slice(0,4)]);
 if(full)for(const[form,bs]of m.forms)sections.push([form,[bs.map(([b,d])=>d?`${b} (${d})`:b).join(", ")]]);
 else if(m.brands.length)sections.push(["Marques en Algérie",[m.brands.slice(0,6).join(", ")+(m.brands.length>6?` et ${m.brands.length-6} autres`:"")]]);
 const prices=window.pharmedPrix?.pricesFor(m)||[];if(prices.length)sections.push(["Prix relevés (PPA)",prices.slice(0,full?8:2).map(p=>`${p.brand} ${p.dosage} : ${p.ppa.toLocaleString("fr-FR")} DA (vignette ${p.year})`)]);
 return{title:m.name,crumb:[m.G.name,m.S.name,sub!==m.S.name?sub:""].filter(Boolean).join(" · "),tags:lists,color:m.G.c,sections:sections.filter(s=>s[1].length)}}
const text=c=>[`*${c.title}*`,c.crumb,c.tags.join(" · "),...c.sections.flatMap(([t,l])=>["",t.toUpperCase(),...l.map(x=>"• "+x)]),"",`Fiche de révision Pharmed. Vérifiez toujours avec le RCP.`,`https://${SITE}`].filter((x,i,a)=>x||a[i-1]!=="").join("\n");

/* dessin : une première passe mesure la hauteur, la seconde peint */
function draw(c){const W=1080,P=72,font=(w,s)=>`${w} ${s}px Inter,-apple-system,"Segoe UI",system-ui,sans-serif`;
 const cv=document.createElement("canvas"),x=cv.getContext("2d");
 const wrap=(t,max)=>{const out=[];let line="";for(const word of String(t).split(/\s+/)){const next=line?line+" "+word:word;if(x.measureText(next).width<=max||!line)line=next;else{out.push(line);line=word}}if(line)out.push(line);return out};
 const paint=on=>{let y=0;const fill=(t,px,py,col)=>{if(on){x.fillStyle=col;x.fillText(t,px,py)}};
  const rows=(t,w,s,col,lh,px=P,max=W-P*2)=>{x.font=font(w,s);for(const l of wrap(t,max)){y+=lh;fill(l,px,y,col)}};
  y=64;x.font=font(700,30);fill("Pharmed",P,y+22,"#0A6CDB");x.font=font(500,24);fill("Fiche médicament",W-P-x.measureText("Fiche médicament").width,y+22,"#86868B");y+=58;
  rows(c.title,700,66,"#1D1D1F",78);y+=6;rows(c.crumb,500,27,"#6E6E73",38);
  if(c.tags.length){y+=22;let px=P;x.font=font(600,25);for(const t of c.tags){const w=x.measureText(t).width+40;if(on){x.fillStyle=t==="Liste II"?"#E3F5E9":"#FDE8E6";x.beginPath();x.roundRect?x.roundRect(px,y,w,48,24):x.rect(px,y,w,48);x.fill()}fill(t,px+20,y+33,t==="Liste II"?"#14723C":"#B3261E");px+=w+14}y+=48}
  y+=30;
  for(const[title,lines,warn]of c.sections){if(on){x.fillStyle="#E5E5EA";x.fillRect(P,y,W-P*2,2)}y+=18;
   x.font=font(700,23);y+=30;fill(title.toUpperCase(),P,y,warn?"#B3261E":c.color);y+=8;
   for(const l of lines){if(lines.length>1){const at=y+40;rows(l,400,29,"#1D1D1F",40,P+30,W-P*2-30);if(on){x.fillStyle=c.color;x.beginPath();x.arc(P+7,at-10,5,0,7);x.fill()}y+=6}else rows(l,400,29,"#1D1D1F",40)}
   y+=26}
  if(on){x.fillStyle="#F5F5F7";x.fillRect(0,y+10,W,150)}y+=10;x.font=font(600,27);fill(SITE,P,y+62,"#0A6CDB");x.font=font(400,22);fill("Outil de révision. Vérifiez toujours avec vos cours et le RCP.",P,y+104,"#6E6E73");
  return y+150};
 cv.width=W;cv.height=10;const H=Math.ceil(paint(false));cv.height=H;x.fillStyle="#FFFFFF";x.fillRect(0,0,W,H);paint(true);return cv}

function open(m){let full=false,blob=null;
 const img=h("img",{alt:"Aperçu de la fiche",class:"pg-img"}),msg=h("p",{class:"px-n",role:"status"});
 const tabs=h("div",{class:"seg"},...[["Résumé",false],["Complète",true]].map(([t,v])=>h("button",{type:"button","aria-pressed":String(v===full),onclick:()=>{full=v;[...tabs.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(!!i===full)));render()}},t)));
 const render=()=>{const c=content(m,full),cv=draw(c);img.src=cv.toDataURL("image/png");blob=null;cv.toBlob(b=>blob=b,"image/png")};
 const file=()=>new File([blob],`Pharmed ${m.name}.png`.replace(/[^\p{L}\p{N} ._-]/gu,""),{type:"image/png"});
 const share=async()=>{if(!blob)return;const f=file();
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:m.name,text:`${m.name} · https://${SITE}`})}catch(e){if(e.name!=="AbortError")save()}}else save()};
 const save=()=>{if(!blob)return;const a=h("a",{href:URL.createObjectURL(blob),download:file().name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent="Image enregistrée."};
 const copy=async()=>{try{await navigator.clipboard.writeText(text(content(m,full)));msg.textContent="Texte copié. Collez-le dans votre message."}catch{msg.textContent="La copie n'est pas possible sur cet appareil."}};
 window.pharmedPrix.modal("Partager la fiche",tabs,h("div",{class:"pg-view"},img),
  h("button",{type:"button",class:"px-go",onclick:share},"Partager l'image"),
  h("div",{class:"pg-two"},h("button",{type:"button",class:"btn",onclick:save},"Enregistrer"),h("button",{type:"button",class:"btn",onclick:copy},"Copier le texte")),msg);
 render();document.fonts?.ready.then(render)}

const css=document.createElement("style");css.textContent=`.seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:var(--soft);border-radius:12px;padding:3px;margin-bottom:12px}.seg button{border:0;background:none;color:var(--fg);font:inherit;font-weight:600;font-size:14px;border-radius:10px;padding:8px;cursor:pointer}.seg [aria-pressed=true]{background:var(--card);box-shadow:0 1px 4px rgba(0,0,0,.18)}
.pg-view{max-height:44vh;overflow-y:auto;border-radius:16px;border:1px solid var(--line);background:#fff;margin-bottom:12px}.pg-img{display:block;width:100%}.sheet-card .px-go{width:100%}.pg-two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}`;document.head.append(css);
window.fiche={open,content,text,draw};
})();
