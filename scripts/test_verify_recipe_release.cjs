'use strict';
const assert=require('node:assert/strict');
const {verify,hash}=require('./verify_recipe_release.cjs');
const sha='a'.repeat(64);
function fixture(){
 const queue=[
  {name:'Reviewed item',type:'swords',status:'direct-source-match',priority:1,findings:[]},
  {name:'Ambiguous item',type:'misc-items',status:'unverified',priority:1,findings:['known-ingredients-not-in-checklist']}
 ];
 const report={schemaVersion:1,catalogHash:sha,total:2,queue,metrics:{generatedAt:'2026-11-15',publicItemRecords:2,publicAcquisitionRecords:1,publicLocationRecords:1}};
 const checkpoint={schemaVersion:1,catalogHash:sha,total:2,statusCounts:{'direct-source-match':1,unverified:1},reviewedIdentitySha256:hash([JSON.stringify(['Reviewed item','swords','direct-source-match'])]),unresolvedSignals:[{name:'Ambiguous item',type:'misc-items',priority:1,reason:'Unresolved'}]};
 const build={sha256:sha,generatedAt:'2026-11-15',items:{current:2},acquisition:{current:1},locations:{current:1},stats:{'WikiItems.json':2,'Classes.json':1,'locations.json':1}};
 const manifest={source:'R41CY/AQWikiTools',branch:'main',baseline:'not verified against live upstream commit',files:Object.fromEntries(['WikiItems.json','Classes.json','locations.json','merge_shops.json','quests.json'].map(name=>[name,{sha256:sha,bytes:100,topLevelEntries:name==='WikiItems.json'?2:1}]))};
 return [report,checkpoint,build,manifest];
}
assert.equal(verify(...fixture()).total,2);
for(const [label,mutate,error] of [
 ['catalog drift',([r])=>r.catalogHash='b'.repeat(64),/Catalog changed/],
 ['report drift',([r,c,b])=>b.sha256='b'.repeat(64),/Catalog\/report hash mismatch/],
 ['source count drift',([r,c,b,m])=>m.files['WikiItems.json'].topLevelEntries=3,/Source\/build count mismatch/],
 ['missing upstream caveat',([r,c,b,m])=>m.baseline='Live verified',/Source limitations/],
 ['duplicate identity',([r])=>r.queue[1]={...r.queue[0]},/Duplicate audit identity/],
 ['resolver failure',([r])=>r.queue[1].findings.push('resolver-error'),/Resolver error/],
 ['direct mismatch',([r])=>r.queue[0].findings.push('direct-source-mismatch'),/Reviewed direct source mismatch/],
 ['coverage count regression',([r])=>r.queue[0].status='unverified',/Review status counts changed/],
 ['coverage swap',([r])=>r.queue[0].name='Different item',/Reviewed identity\/status coverage changed/],
 ['new unresolved signal',([r])=>{r.queue[1].name='Other ambiguity'},/Unresolved signal set changed/],
 ['silent exception removal',([r])=>r.queue[1].findings=[],/Unresolved signal set changed/]
]){
 const args=fixture();mutate(args);assert.throws(()=>verify(...args),error,label);
}
console.log('Recipe release gate: 12 positive and negative fixtures passed');
