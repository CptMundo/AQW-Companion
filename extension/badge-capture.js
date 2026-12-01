'use strict';
// Explicit activeTab capture. Only public badge image references, never credentials.
function captureCharacterBadges(doc=document,href=location.href,autoExpand=false){
 doc=doc??document;href=href??location.href;
 const u=new URL(href);
 if(u.origin!=='https://account.aq.com'||!/^\/(?:AQW\/)?CharPage\/?$/i.test(u.pathname))throw Error('Open the official public Character Page first.');
 const character=(u.searchParams.get('id')||'').trim();
 if(!character||character.length>80||/[\u0000-\u001f\u007f]/.test(character))throw Error('Character name missing from the page URL.');
 function readBadges(){
 const badges=[],seen=new Set(),seenPopovers=new Set();
 for(const img of doc.querySelectorAll('img')){
  for(const raw of [img.getAttribute('src'),img.getAttribute('data-src'),img.currentSrc]){
   if(!raw)continue;
   let a;try{a=new URL(raw,u.href)}catch{continue}
   if(!['game.aq.com','www.aq.com','aq.com'].includes(a.hostname)||!/^https?:$/.test(a.protocol)||!/(?:^|\/)badges\/[^/]+\.(?:png|jpe?g|gif|webp)$/i.test(a.pathname))continue;
   const file=a.pathname.split('/').pop().toLowerCase();
   // Keep independent public labels rather than letting title hide a more specific alt.
   const attributes=['title','alt','aria-label','data-original-title','data-bs-original-title','data-title','data-bs-content'];
   const parent=img.parentElement;
   // The live Character Page uses a Bootstrap popover on the immediate anchor,
   // with the image's own alt empty. Never inspect unrelated page containers.
   const popover=parent?.tagName==='A'&&parent.getAttribute('data-bs-toggle')==='popover'?parent:null;
   const labels=[...new Set([img,popover].filter(Boolean).flatMap(node=>attributes.map(k=>String(node.getAttribute(k)||'').trim())).filter(v=>v&&v.length<=500))].sort();
   const label=(img.getAttribute('title')||img.getAttribute('alt')||popover?.getAttribute('aria-label')||popover?.getAttribute('data-bs-original-title')||'').trim().slice(0,200);
   const key=JSON.stringify([file,label.toLowerCase(),labels.map(v=>v.toLowerCase()).sort()]);
   // One record per real achievement anchor, not per shared image or URL attribute.
   if(popover){if(!seenPopovers.has(popover)){seenPopovers.add(popover);badges.push({file,label,labels,popover:true})}break}
   if(!seen.has(key)){seen.add(key);badges.push({file,label,labels})}
  }
 }
 if(!badges.length)throw Error('No recognized badge images found. Open the full badge list and try again.');
 if(badges.length>2000)throw Error('Unexpected badge count.');
 // Read only an explicit official heading. Unknown is not equivalent to zero.
 const totals=new Set();
 for(const el of doc.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,button,[role="heading"]')){
  const label=String(el.textContent||'').replace(/\s+/g,' ').trim();
  const match=label.match(/^[+−–-]?\s*Achievements\s*\(\s*(\d{1,4})\s*\)$/i);
  if(match&&Number(match[1])<=2000)totals.add(Number(match[1]));
 }
 const declaredTotal=totals.size===1?[...totals][0]:null;
 return {character,capturedAt:new Date().toISOString(),badges,declaredTotal};
 }
 if(!autoExpand)return readBadges();
 // The Character Page can defer loading its badge list until the user opens it.
 // Click only a clearly identified collapsed badge control, never a generic page action.
 return (async()=>{
  let expanded=false,lastError,lastSignature='',stable=0;
  for(let attempt=0;attempt<50;attempt++){
   const controls=[...doc.querySelectorAll('button,a,summary,[role="button"],[onclick],[data-toggle],[data-bs-toggle]'),...Array.from(doc.querySelectorAll('span,div')).reverse()];
   const toggle=[...controls].find(el=>{
    if(expanded||el.disabled||el.getAttribute('aria-disabled')==='true'||el.getAttribute('aria-expanded')==='true'||(el.getClientRects&&el.getClientRects().length===0))return false;
    const label=String(el.textContent||'').replace(/\s+/g,' ').trim();
    const aria=String(el.getAttribute('aria-label')||'').trim();
    return /^\+\s*achievements(?:\s*\(\d{1,4}\))?$/i.test(label)||/^(?:\+\s*(?:achievement\s+)?badges|(?:show|expand|view)\s+(?:achievement\s+)?badges)$/i.test(label)||/^(?:show|expand)\s+(?:achievement\s+)?badges$/i.test(aria)||el.getAttribute('aria-expanded')==='false'&&/^(?:badges|achievements|achievement badges)$/i.test(label);
   });
   if(toggle){expanded=true;toggle.click();stable=0;lastSignature='';}
   else{try{const result=readBadges(),signature=JSON.stringify([result.declaredTotal,result.badges]);stable=signature===lastSignature?stable+1:0;lastSignature=signature;if(stable>=2)return result}catch(e){lastError=e;stable=0;lastSignature=''}}
   await new Promise(resolve=>setTimeout(resolve,500));
  }
  throw Error('Badge list did not load. Open your Character Page, expand + Badges and retry. '+String(lastError?.message||''));
 })();
}
if(typeof module==='object'&&module.exports)module.exports=captureCharacterBadges;
else if(typeof document!=='undefined'){
 const KEY='aqwc-badge-stage-v1',status=document.getElementById('badge-capture-status'),capture=document.getElementById('capture-badges'),discard=document.getElementById('discard-badges');
 const show=s=>status.textContent=s;
 async function summary(){const v=(await chrome.storage.local.get(KEY))[KEY];show(v?v.character+' · '+v.badges.length+' image references ready. Import in Badge Hunter.':'No capture staged.')}
 capture.addEventListener('click',async e=>{if(!e.isTrusted)return;capture.disabled=true;try{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const url=new URL(tab?.url||'');if(url.origin!=='https://account.aq.com'||!/^\/(?:AQW\/)?CharPage\/?$/i.test(url.pathname)||!tab.id)throw Error('Open the official public Character Page first.');
 const result=await chrome.scripting.executeScript({target:{tabId:tab.id},func:captureCharacterBadges,args:[null,null,true]});
 const snapshot=result?.[0]?.result;if(!snapshot?.badges?.length)throw Error('No badge capture returned.');
 await chrome.storage.local.set({[KEY]:snapshot});await summary();
 }catch(err){show('Capture failed: '+String(err?.message||err)+' Previous capture preserved.')}finally{capture.disabled=false}});
 discard.addEventListener('click',async e=>{if(e.isTrusted&&confirm('Discard the staged badge capture? Imported badge progress will not change.')){await chrome.storage.local.remove(KEY);await summary()}});
 summary().catch(()=>show('Could not read staged capture.'));
}
