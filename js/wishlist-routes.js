/* Public Wishlist route candidates. No network or player storage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.AQWCWishlistRoutes=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const norm=s=>String(s??'').trim().toLowerCase().replace(/[’‘]/g,"'");
const key=s=>norm(s).replace(/\s*\((?:Class|Armor|Helm|Cape|Weapon|Pet|Misc|Sword|Dagger|Axe|Mace|Bow|Gun|0 AC|AC|Legend|Non-Legend|Merge)\)$/i,'');
const arr=x=>Array.isArray(x)?x:[];
const url=s=>typeof s==='string'&&/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9][a-z0-9-]*$/i.test(s)?s:null;
const UNKNOWN='Acquisition route not yet in the catalog';
const SOS={name:'Sovereign of Storms',type:'Class',source:'https://aqwwiki.wikidot.com/sovereign-of-storms',ingredients:[["Lothian's Lightning",10],["StormKing's Storm Bolt",1],["Skye Warden of the East",1],["Skye Warden of the West",1],["Skye Warden of the South",1],["Queen Iona's Royal Attire",1]]};
const itemSteps=(ingredients,source)=>ingredients.map(([item,target])=>({label:item+' ×'+target,kind:target===1?'owned':'material',item,target,source}));
function reviewed(name){if(norm(name)!==norm(SOS.name))return null;return {name:SOS.name,type:SOS.type,coverage:'direct-source-reviewed',source:SOS.source,steps:[{label:'Reach level 80 (confirm in game)',kind:'manual',source:SOS.source},{label:'Reach Skye reputation Rank 10',kind:'manual',source:SOS.source},...itemSteps(SOS.ingredients,SOS.source)]}}
function reviewedAcquisition(name){if(!reviewed(name))return null;return {name:SOS.name,type:SOS.type,origin:'reviewed-direct',wiki:SOS.source,complete:'final-merge',ingredients:SOS.ingredients.map(r=>[...r]),methods:[{type:'Merge/Shop',title:'Lothian Treasury — Queen Iona Challenge Fight',url:SOS.source,details:'Base level 80; Skye Rank 10 required. Direct merge only; prerequisite chains are not yet independently reviewed.'}]}}
function routes(name,entry){
 const out=[];let unresolved=0,unresolvedMerge=0;
 function add(kind,label,source,ingredients,prereqs=[]){
  const link=url(source),seen=new Set();const reject=()=>{unresolved++;if(kind==='merge')unresolvedMerge++};
  if(!link||!Array.isArray(ingredients)||!ingredients.length||ingredients.some(r=>!Array.isArray(r)||typeof r[0]!=='string'||!r[0].trim()||!Number.isSafeInteger(r[1])||r[1]<=0||key(r[0])===key(name)||seen.has(key(r[0]))||!seen.add(key(r[0])))){reject();return}
  if(!Array.isArray(prereqs)||prereqs.some(p=>!p||typeof p.label!=='string'||!p.label.trim()||(p.kind==='owned'&&(!p.name||key(p.name)===key(name))))){reject();return}
  const steps=[...prereqs.map(p=>({label:p.label,kind:p.kind==='owned'?'owned':'manual',item:p.kind==='owned'?p.name:'',target:1,source:link})),...itemSteps(ingredients,link)];
  if(kind==='quest')steps.push({label:'Complete '+label+' (confirm in game)',kind:'manual',source:link});
  else steps.push({label:'Confirm merge and access requirements on the Wiki',kind:'manual',source:link});
  const signature=JSON.stringify([kind,kind==='quest'?label:'',steps.map(s=>[s.kind,norm(s.item||s.label),s.target||1]).sort()]);
  // Do not combine distinct routes. Deduplicate exact requirement/quest signatures only.
  if(!out.some(r=>r.signature===signature))out.push({kind,label,source:link,steps,signature});
 }
 if(entry?.complete==='community-merge'&&arr(entry.ingredients).length)add('merge','Listed merge recipe',entry.wiki,entry.ingredients);
 for(const r of arr(entry?.cleanupMergeRoutes))add('merge','Merge shop',r?.source,r?.ingredients);
 for(const r of arr(entry?.questRoutes))add('quest',r?.quest||'Quest reward',r?.source,r?.ingredients,r?.prerequisites??[]);
 if(entry?.complete!=='community-quest'&&entry?.complete!=='community-merge'&&!out.length&&arr(entry?.ingredients).length&&!arr(entry?.questRoutes).length)add('merge','Listed ingredients',entry.wiki,entry.ingredients);
 return {choices:out,unresolved,unresolvedMerge};
}
function project(name,type,route){return {name,type:type||'Other',coverage:'community-route-unverified',source:route.source,steps:route.steps.map(s=>({...s}))}}
function substantive(p,name){return arr(p?.steps).some(s=>['material','owned'].includes(s?.kind)&&s.item&&key(s.item)!==key(name))}
function select(name,type,entry,curated){
 const verified=reviewed(name);if(verified)return verified;
 const info=routes(name,entry),merge=info.choices.filter(r=>r.kind==='merge');
 // Preserve the established explicit merge preference only when one distinct merge is known.
 if(merge.length===1&&entry?.complete==='community-merge'&&info.unresolvedMerge===0)return project(name,type,merge[0]);
 if(substantive(curated,name))return curated;
 if(info.choices.length===1&&info.unresolved===0)return project(name,type,info.choices[0]);
 // Retain curated notes, but never silently choose/union competing community routes.
 return curated||null;
}
function untouched(p,baseline){
 const steps=arr(p?.steps);if(!steps.length||steps.some(s=>!s||!['unknown',undefined,null].includes(s.status)))return false;
 const placeholder=steps.every(s=>(s.kind==='owned'&&norm(s.item)===norm(p.name)&&s.label==='Own '+p.name&&Number(s.target??1)===1)||(s.kind==='manual'&&s.label===UNKNOWN));
 if(placeholder&&steps.some(s=>s.kind==='owned'))return true;
 // Exact untouched curated template only; no material-bearing or custom steps.
 const sig=s=>[s.kind||'manual',norm(s.item),s.label,Number(s.target||1)];
 return !!baseline&&!substantive(baseline,p.name)&&JSON.stringify(steps.map(sig))===JSON.stringify(arr(baseline.steps).map(sig));
}
function fill(p,recipe,makeStep,baseline){
 if(!recipe||!untouched(p,baseline)||!substantive(recipe,p.name))return false;
 // Keep existing step IDs and manual status. Drop only the exact generic unknown notice.
 const kept=p.steps.filter(s=>!(s.kind==='manual'&&s.label===UNKNOWN));
 const exists=s=>kept.some(k=>k.kind===s.kind&&(s.item?norm(k.item)===norm(s.item)&&Number(k.target||1)===Number(s.target||1):k.label===s.label));
 for(const s of recipe.steps)if(!exists(s))kept.push(makeStep(s));
 p.steps=kept;return true;
}
return {reviewed,reviewedAcquisition,routes,project,select,substantive,untouched,fill,url,UNKNOWN};
});
