#!/usr/bin/env node
'use strict';
// Bounded, offline evidence intake; never edits tracked data or calls a source.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const engine=require('./class_data_engine.cjs'),e3=require('./repair_engine_e3.cjs');
const root=path.resolve(__dirname,'..'),marker='/* AQWC_EVIDENCE_BRIDGE */[]',hex=/^[a-f0-9]{64}$/;
const hash=v=>crypto.createHash('sha256').update(v).digest('hex'),json=v=>JSON.stringify(v),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const txt=(v,n=500)=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=n;
const labels=new Set(['Tank','Solo DPS','Burst DPS','AoE DPS','Farmer','Offensive Support','Defensive Support','Healer']);
function validSkills(rows){
 if(!Array.isArray(rows)||rows.length<5||rows.length>12)return false;
 const slots=new Set(),names=new Set();
 for(const a of rows){
  if(!Array.isArray(a)||a.length!==7)return false;
  const [slot,name,icon,mana,cd,type,effect]=a,passive=['P4','P10'].includes(slot);
  if(!txt(name,100)||names.has(name)||!txt(effect)||icon!==null)return false;
  names.add(name);
  if(passive){if(mana!==null||cd!==null||type!=='Passive')return false;}
  else{if(!/^[1-5]$/.test(slot)||slots.has(slot)||!Number.isFinite(mana)||mana< -1000||mana>1000||!Number.isFinite(cd)||cd<=0||cd>1000||!['Physical','Magical','Hybrid','True Damage'].includes(type))return false;slots.add(slot);}
 }
 return slots.size===5;
}
function intake(queue,manifest){
 assert.equal(manifest.schema,1);assert.ok(Array.isArray(manifest.submissions)&&manifest.submissions.length<=100);
 const supplied=[],seen=new Set(),rejected=[],duplicates=[];
 for(const o of manifest.submissions){
  if(!o||!hex.test(o.requestId||'')||!hex.test(o.fingerprint||'')){rejected.push({reason:'malformed-request'});continue;}
  const id=e3.observationId(o);if(seen.has(id)){duplicates.push(id);continue;}seen.add(id);supplied.push(o);
 }
 const memory=e3.reconcile(null,queue,{schema:1,submissions:supplied});
 return {memory,rejected,duplicates};
}
function plan(queue,manifest,reviews){
 assert.equal(reviews.schema,1);assert.ok(Array.isArray(reviews.reviews)&&reviews.reviews.length<=100);
 const qmap=new Map(queue.map(q=>[q.id,q]));assert.equal(qmap.size,queue.length);
 const {memory,rejected,duplicates}=intake(queue,manifest),profiles=new Map(),results=[];
 for(const e of memory.entries){
  const o=e.observation,q=qmap.get(o.requestId),c=o.claim;
  let reason=e.reason;
  if(!reason){
   if(!q.sourceHint||o.sourceUrl!==q.sourceHint||o.sourceId!=='aqw-wiki'||!c||c.name!==q.name||c.source!==q.sourceHint||c.family!==q.family)reason='exact-class-identity-required';
   else if(q.field==='art')reason='artwork-rights-review-required';
   else if(!['skills','roles'].includes(q.field))reason='unsupported-field';
   else if(q.field==='skills'&&!validSkills(c.value))reason='invalid-or-incomplete-skill-profile';
   else if(q.field==='roles'&&(!Array.isArray(c.value)||!c.value.length||c.value.length>4||new Set(c.value).size!==c.value.length||!c.value.every(v=>labels.has(v))))reason='invalid-editorial-role-labels';
   else if(memory.comparisons.find(x=>x.requestId===q.id)?.distinctClaims!==1)reason='conflicting-observations';
   else if(memory.entries.filter(x=>x.status==='ready-for-human-review'&&x.observation.requestId===q.id).length!==1)reason='multiple-observations-review-required';
   else{
    const matching=reviews.reviews.filter(x=>x.requestId===q.id&&x.fingerprint===q.fingerprint&&x.observationId===e.id&&x.decision==='approved-for-isolated-validation'&&txt(x.reviewer,100)&&txt(x.note,1000));
    if(matching.length!==1)reason='explicit-current-review-required';
   }
  }
  results.push({requestId:o.requestId,observationId:e.id,status:reason?'blocked':'candidate',reason:reason||null,name:q?.name||null,field:q?.field||null});
  if(!reason){const k=json([q.name,q.sourceHint]);if(!profiles.has(k))profiles.set(k,{name:q.name,source:q.sourceHint,provenance:{observedOn:o.observedOn,source:o.sourceUrl,license:'Factual summaries; source attribution retained. No artwork rights inferred.'}});const p=profiles.get(k);assert.ok(!Object.hasOwn(p,q.field));p[q.field]=c.value;}
 }
 return {profiles:[...profiles.values()],results,rejected,duplicates,counts:{observations:memory.entries.length,accepted:results.filter(r=>r.status==='candidate').length,blocked:results.filter(r=>r.status==='blocked').length,malformed:rejected.length,duplicates:duplicates.length}};
}
function load(code){const sandbox={module:{exports:{}},URL};vm.runInNewContext(code,sandbox,{timeout:5000});return sandbox.module.exports;}
function validate(db,input,code,p){
 assert.equal(code.split(marker).length,2,'Expected empty bridge overlay exactly once');
 const candidate=code.replace(marker,()=> '/* AQWC_EVIDENCE_BRIDGE */'+JSON.stringify(p.profiles));
 const original=load(code),next=load(candidate),meta=new Map(db.items),acq=new Map(db.acquisition);
 const a=original.build(meta,acq,[],false,input.art),b=next.build(meta,acq,[],false,input.art);
 assert.equal(a.length,b.length);
 const pending=new Map(p.profiles.map(x=>[json([x.name,x.source]),x])),changes=[];
 for(let i=0;i<a.length;i++){
  const before=a[i],after=b[i],profile=pending.get(json([before.name,before.source]));
  const oldSkills=original.skills(before,input.skills),newSkills=next.skills(after,input.skills);
  if(!profile){assert.equal(json(before),json(after));assert.equal(json(oldSkills),json(newSkills));continue;}
  pending.delete(json([before.name,before.source]));
  assert.equal(json({...before,roles:after.roles}),json(after));
  if(profile.roles){assert.equal(before.roles.length,0);assert.equal(json(after.roles),json(profile.roles));changes.push({name:before.name,source:before.source,field:'roles',before:before.roles,after:after.roles});}else assert.equal(json(before.roles),json(after.roles));
  if(profile.skills){assert.equal(oldSkills.length,0);assert.equal(json(newSkills),json(profile.skills));changes.push({name:before.name,source:before.source,field:'skills',before:oldSkills,after:newSkills});}else assert.equal(json(oldSkills),json(newSkills));
 }
 assert.equal(pending.size,0);assert.equal(changes.length,p.counts.accepted);
 const rollback=candidate.replace('/* AQWC_EVIDENCE_BRIDGE */'+JSON.stringify(p.profiles),marker);
 assert.equal(hash(rollback),hash(code));
 return {candidate,changes,before:original.coverage(a,input.skills),after:next.coverage(b,input.skills),rollbackVerified:true};
}
function selftest(){
 const src='https://aqwwiki.wikidot.com/fixture',db={items:[['a',{name:'Fixture',type:'Class',slug:src}],['b',{name:'Fixture',type:'Class',slug:src+'-variant'}]],acquisition:[]},input={art:[],skills:{}},queue=engine.inspect(db,input).requests,q=queue.find(x=>x.name==='Fixture'&&x.sourceHint===src&&x.field==='roles');
 const o={requestId:q.id,fingerprint:q.fingerprint,sourceId:'aqw-wiki',sourceUrl:src,method:'manual-source-review',observedOn:'2026-12-12',observation:'fixture',provenance:'fixture',permissionBasis:'fixture',claim:{name:q.name,source:src,family:q.family,value:['Tank']}};
 const m={schema:1,submissions:[o]},r={schema:1,reviews:[{requestId:q.id,fingerprint:q.fingerprint,observationId:e3.observationId(o),decision:'approved-for-isolated-validation',reviewer:'fixture',note:'synthetic'}]},code=baseline(fs.readFileSync(path.join(root,'js/class-index.js'),'utf8'));
 assert.equal(plan(queue,m,{schema:1,reviews:[]}).counts.accepted,0);
 assert.equal(plan(queue,{schema:1,submissions:[o,o]},r).counts.duplicates,1);
 assert.equal(plan(queue,{schema:1,submissions:[{...o,fingerprint:'c'.repeat(64)}]},r).counts.accepted,0);
 assert.equal(plan(queue,{schema:1,submissions:[{...o,method:'api'}]},r).counts.accepted,0);
 assert.equal(plan(queue,{schema:1,submissions:[{...o,sourceUrl:src+'-variant'}]},r).counts.accepted,0);
 assert.equal(plan(queue,{schema:1,submissions:[o,{...o,claim:{...o.claim,value:['Healer']}}]},r).counts.accepted,0);
 const p=plan(queue,m,r),v=validate(db,input,code,p);assert.equal(v.changes.length,1);assert.ok(v.rollbackVerified);
 assert.equal(validSkills([]),false);assert.equal(validSkills([['1','X','unlicensed.png',0,2,'Physical','test']]),false);
 console.log('Manual Evidence Bridge fixtures passed');
}
function baseline(tracked){
 // Reconstruct the empty baseline, then require exact reproduction of all published profiles.
 const code=tracked.replace(/const bridgeProfiles=\/\* AQWC_EVIDENCE_BRIDGE \*\/.*;$/m,()=> 'const bridgeProfiles='+marker+';');
 return code;
}
function replay(db,input,manifest,tracked){
 const code=baseline(tracked);
 const queue=engine.inspect(db,input,load(code)).requests;
 const p=plan(queue,manifest,{schema:1,reviews:manifest.reviews}),v=validate(db,input,code,p);
 assert.ok(manifest.expectedCandidates>0);
 assert.equal(p.counts.accepted,manifest.expectedCandidates);
 assert.equal(v.candidate,tracked,'Published profiles must match reviewed evidence exactly');
 return {p,v};
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const out=path.resolve(process.argv[2]||''),limit=path.join(root,'review_output')+path.sep;assert.ok(out.startsWith(limit)&&!fs.existsSync(out));
 const db=read(path.join(root,'data/companion_database.json')),input=engine.readInputs(),manifest=read(path.join(root,'data/class_evidence_pilot.json'));
 const {p,v}=replay(db,input,manifest,fs.readFileSync(path.join(root,'js/class-index.js'),'utf8'));
 const report={schema:1,mode:'reviewed-profile-replay',counts:p.counts,results:p.results,rejected:p.rejected,duplicates:p.duplicates,changes:v.changes,before:{...v.before,unresolved:v.before.unresolved.length},after:{...v.after,unresolved:v.after.unresolved.length},rollbackVerified:v.rollbackVerified,externalCalls:0,productionApplied:0,independentlyVerified:0};
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'class-index.candidate.js'),v.candidate);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log('MANUAL_EVIDENCE_BRIDGE '+JSON.stringify(report));
}
if(require.main===module)main();module.exports={replay,plan,validate,validSkills};
