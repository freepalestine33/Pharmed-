/* Installation sur l'appareil et fonctionnement hors ligne */
(()=>{
let prompt=null,ready=false;
const flag=v=>{try{if(v===undefined)return localStorage.getItem("pharmed-installed")==="1";v?localStorage.setItem("pharmed-installed","1"):localStorage.removeItem("pharmed-installed")}catch{}return false};
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;flag(false)}); // proposé = pas (ou plus) installée
addEventListener("appinstalled",()=>{prompt=null;flag(true);say("✓ Pharmed est installée sur votre appareil",null,6000,true)});
window.pharmedApp={
 installed:()=>standalone||flag(),
 ready:()=>ready,
 canPrompt:()=>!!prompt,
 hint:()=>ios?"Dans Safari : bouton Partager, puis « Sur l'écran d'accueil ».":"Ouvrez le menu du navigateur (⋮), puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
 async install(){if(!prompt)return;const p=prompt;prompt=null;p.prompt();await p.userChoice}};

const css=document.createElement("style");
css.textContent=`.pw-pill{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1100;display:flex;align-items:center;gap:10px;white-space:nowrap;background:#1C1C1E;color:#fff;border-radius:99px;padding:9px 16px;font:600 13px -apple-system,Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)}.pw-pill.ok{background:#1F9D55}.pw-pill button{border:0;background:none;color:#6CB4FF;font:inherit;padding:0;cursor:pointer}`;
document.head.append(css);
let pill,timer;
function say(text,action,ms,ok){pill?.remove();clearTimeout(timer);pill=Object.assign(document.createElement("div"),{className:"pw-pill"+(ok?" ok":""),role:"status",textContent:text});
 if(action){const b=Object.assign(document.createElement("button"),{type:"button",textContent:action[0],onclick:action[1]});pill.append(b)}
 document.body.append(pill);if(ms)timer=setTimeout(()=>pill.remove(),ms)}
const offline=()=>say("Hors ligne · vos réponses seront envoyées plus tard",null,5000);
addEventListener("offline",offline);addEventListener("online",()=>{if(pill)say("De retour en ligne",null,2500)});
if(!navigator.onLine)offline();

/* partager : la feuille de partage de l'appareil, sinon le lien est copié */
window.pharmedShare=async()=>{const url=location.origin+"/",text="Pharmed : les médicaments d'Algérie en carte, QCM et flashcards. Viens me défier au classement du mois !";
 if(navigator.share){try{await navigator.share({title:"Pharmed",text,url});return}catch(e){if(e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(`${text} ${url}`);say("✓ Lien copié, collez-le à vos amis",null,5000,true)}catch{prompt("Copiez ce lien :",url)}};

if(!("serviceWorker"in navigator))return;
navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="nouvelle-version")say("Nouvelle version disponible",["Actualiser",()=>location.reload()])});
navigator.serviceWorker.register("sw.js").catch(()=>{});
navigator.serviceWorker.ready.then(reg=>{ready=true;
 try{if(!localStorage.getItem("pharmed-ready")){localStorage.setItem("pharmed-ready","1");say("✓ Pharmed est prête à fonctionner hors ligne",null,6000,true)}}catch{}navigator.storage?.persist?.();
 if(navigator.serviceWorker.controller)setTimeout(()=>{if(navigator.onLine)reg.active.postMessage("maj")},6000)});
})();
