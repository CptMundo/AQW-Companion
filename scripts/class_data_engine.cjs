#!/usr/bin/env node
'use strict';
// Class-specific diagnostic intake. No network, private inventory, content edits or publication.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),classes=require('../js/class-index.js');
const root=path.resolve(__dirname,'..'),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const FIELDS=Object.freeze({source:'identity',art:'artwork',skills:'class-skills',roles:'class-roles'});
function readInputs(html=fs.readFileSync(path.join(root,'index.html'),'utf8')){
 const art=html.match(/const WISHLIST_ART=Object\.freeze\((\[.*?\])\);/),skills=html.match(/const workbookSkillDetails=(.*?);\n/);
 assert.ok(art&&skills,'Class Index inputs must match the actual site');return {art:JSON.parse(art[1]),skills:JSON.parse(skills[1])};
}
// Count actual resolver results, not merely the existence of a Wiki reference.
function iconCoverage(rows,skills,api=classes,embedded,exists=p=>fs.existsSync(path.join(root,p))){
 if(embedded===undefined){require('../assets/drakath-skill-icons.js');embedded=globalThis.AQW_DRAKATH_SKILL_ICONS||{};}
 const remote=new Map();let total=0,local=0,remoteSlots=0,missing=0,completeKits=0,incompleteKits=0;
 for(const row of rows){
  const kit=api.skills(row,skills);let complete=kit.length>0;
  for(const skill of kit){
   total++;const src=api.skillIcon(row,skill,embedded);
   if(typeof src==='string'&&(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(src)||(/^assets\/class-skills\/[\w-]+\.png$/.test(src)&&exists(src)))){local++;continue;}
   complete=false;
   if(typeof src==='string'&&/^https:\/\/aqwwiki\.wdfiles\.com\/local--files\/classes-skills\/[\w-]+\.png$/.test(src)){
    remoteSlots++;const affected=remote.get(src)||[];affected.push({name:row.name,source:row.source,slot:skill[0],skill:skill[1]});remote.set(src,affected);
   }else missing++;
  }
  if(complete)completeKits++;else if(kit.length)incompleteKits++;
 }
 return {total,local,remoteSlots,missing,completeKits,incompleteKits,uniqueRemote:remote.size,queue:[...remote].map(([source,affected])=>({source,affected})).sort((a,b)=>b.affected.length-a.affected.length||a.source.localeCompare(b.source))};
}
function inspect(db,input=readInputs(),classesOverride=classes){
 const rows=classesOverride.build(new Map(db.items),new Map(db.acquisition),[],false,input.art),coverage=classesOverride.coverage(rows,input.skills),requests=[];
 for(const r of coverage.unresolved)for(const field of r.missing){
  assert.ok(Object.hasOwn(FIELDS,field));const identity={name:r.name,source:r.source,id:r.id},family=FIELDS[field];
  const id=hash(['class-evidence-v1',r.id,field]);requests.push({id,fingerprint:hash([identity,field]),name:r.name,sourceHint:r.source,family,field,priority:field==='roles'?3:2,status:r.source?'awaiting-evidence':'identity-review',productionEligible:false});
 }
 requests.sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
 assert.equal(new Set(requests.map(r=>r.id)).size,requests.length);
 const counts={};for(const r of requests)counts[r.field]=(counts[r.field]||0)+1;
 const iconReport=iconCoverage(rows,input.skills,classesOverride),{queue:iconQueue,...iconMetrics}=iconReport;
 return {schema:1,mode:'offline-class-evidence',coverage:{...coverage,unresolved:coverage.unresolved.length,iconMetrics},iconQueue,requests,counts,externalCalls:0,productionApplied:0,scope:'Bundled local class variants only. Registered art references and nonempty skill profiles are not verified image rendering or complete skills. Runtime inventory-only names, icon availability, Forge builds and tiers require separate evidence.'};
}
function verifyRouting(report,pages){
 const expected=new Map(report.requests.map(r=>[r.id,r])),seen=new Set();
 for(const p of pages)for(const t of p.targets.filter(t=>t.kind==='class-evidence')){
  const r=expected.get(t.requestId);assert.ok(r);assert.equal(r.sourceHint,p.source);assert.equal(r.fingerprint,t.fingerprint);assert.equal(r.name,t.name);assert.ok(t.families.includes(r.family));assert.ok(!seen.has(r.id));seen.add(r.id);
 }
 const unrouted=report.requests.filter(r=>!seen.has(r.id));return {...report.coverage,requests:report.requests.length,routed:seen.size,unrouted:unrouted.length,counts:report.counts,externalCalls:0,productionApplied:0};
}
function selftest(){
 const src='https://aqwwiki.wikidot.com/example',db={items:[['x',{name:'Fixture Class',type:'Class',slug:src}],['z',{name:'Unresolved Class',type:'Class'}],['s',{name:'Sword',type:'Sword',slug:src}]],acquisition:[]};
 const r=inspect(db,{art:[],skills:{}}),fixture=r.requests.filter(x=>x.name==='Fixture Class');assert.equal(fixture.length,3);assert.ok(fixture.every(x=>x.sourceHint===src&&!x.productionEligible));assert.ok(r.requests.some(x=>x.name==='Unresolved Class'&&x.field==='source'&&!x.sourceHint));assert.ok(!r.requests.some(x=>x.name==='Sword'));assert.deepEqual(r,inspect(db,{art:[],skills:{}}));
 const p=[{source:src,targets:fixture.map(x=>({kind:'class-evidence',requestId:x.id,fingerprint:x.fingerprint,name:x.name,families:[x.family]}))}];assert.equal(verifyRouting(r,p).routed,3);assert.throws(()=>verifyRouting(r,[{...p[0],source:src+'-wrong'}]));assert.throws(()=>verifyRouting(r,[{...p[0],targets:[...p[0].targets,p[0].targets[0]]}]));const sample=[{name:'A',source:src},{name:'B',source:src},{name:'Historical',source:src}];const fake={skills:r=>r.name==='Historical'?[]:[['1','Hit'],['P4','Passive']],skillIcon:(r,s)=>s[0]==='1'?'https://aqwwiki.wdfiles.com/local--files/classes-skills/Hit.png':r.name==='A'?'assets/class-skills/Passive.png':'data:image/png;base64,AA=='};const ico=iconCoverage(sample,{},fake,{},()=>true);assert.deepEqual([ico.total,ico.local,ico.remoteSlots,ico.missing,ico.completeKits,ico.incompleteKits,ico.uniqueRemote],[4,2,2,0,0,2,1]);assert.equal(ico.queue[0].affected.length,2);assert.equal(iconCoverage(sample,{},fake,{},()=>false).missing,1);console.log('Class Data Engine deterministic missing-field, icon coverage and routing fixtures passed');
}
if(require.main===module){if(process.argv[2]==='--test')selftest();else{const db=require('../data/companion_database.json'),r=inspect(db);console.log('CLASS_DATA_ENGINE '+JSON.stringify({coverage:r.coverage,requests:r.requests.length,counts:r.counts,externalCalls:0,productionApplied:0}));}}
module.exports={inspect,verifyRouting,readInputs,iconCoverage};
