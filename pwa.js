/* Installation sur l'appareil et fonctionnement hors ligne */
(()=>{
let prompt=null,ready=false;
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e});
addEventListener("appinstalled",()=>prompt=null);
window.pharmedApp={
 installed:()=>standalone,
 ready:()=>ready,
 canPrompt:()=>!!prompt,
 hint:()=>ios?"Dans Safari : bouton Partager, puis « Sur l'écran d'accueil ».":"Ouvrez le menu du navigateur (⋮), puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
 async install(){if(!prompt)return;const p=prompt;prompt=null;p.prompt();await p.userChoice}};

const css=document.createElement("style");
css.textContent=`.pw-pill{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:1100;display:flex;align-items:center;gap:10px;white-space:nowrap;background:#1C1C1E;color:#fff;border-radius:99px;padding:9px 16px;font:600 13px -apple-system,Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)}.pw-pill button{border:0;background:none;color:#6CB4FF;font:inherit;padding:0;cursor:pointer}`;
document.head.append(css);
let pill,timer;
function say(text,action,ms){pill?.remove();clearTimeout(timer);pill=Object.assign(document.createElement("div"),{className:"pw-pill",role:"status",textContent:text});
 if(action){const b=Object.assign(document.createElement("button"),{type:"button",textContent:action[0],onclick:action[1]});pill.append(b)}
 document.body.append(pill);if(ms)timer=setTimeout(()=>pill.remove(),ms)}
const offline=()=>say("Hors ligne · vos réponses seront envoyées plus tard",null,5000);
addEventListener("offline",offline);addEventListener("online",()=>{if(pill)say("De retour en ligne",null,2500)});
if(!navigator.onLine)offline();

if(!("serviceWorker"in navigator))return;
navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="nouvelle-version")say("Nouvelle version disponible",["Actualiser",()=>location.reload()])});
navigator.serviceWorker.register("sw.js").catch(()=>{});
navigator.serviceWorker.ready.then(reg=>{ready=true;navigator.storage?.persist?.();
 if(navigator.serviceWorker.controller)setTimeout(()=>{if(navigator.onLine)reg.active.postMessage("maj")},6000)});
})();
