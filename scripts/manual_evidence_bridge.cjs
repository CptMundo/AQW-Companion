#!/usr/bin/env node
'use strict';
// Bounded, offline evidence intake; never edits tracked data or calls a source.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm');
const engine=require('./class_data_engine.cjs'),e3=require('./repair_engine_e3.cjs');
const root=path.resolve(__dirname,'..'),marker='/* AQWC_EVIDENCE_BRIDGE */[]',hex=/^[a-f0-9]{64}$/;
const hash=v=>crypto.createHash('sha256').update(v).digest('hex'),json=v=>JSON.stringify(v),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const txt=(v,n=500)=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=n;
const labels=new Set(['Tank','Solo DPS','Burst DPS','AoE DPS','Farmer','Offensive Support','Defensive Support','Healer']);
// Short historical kits must match every slot and name. Never infer completeness
// from a low row count alone. The default remains five distinct active slots.
const shortKits=new Map([
 ['Hobo Highlord (Class)',['hobo-highlord-class','Auto Attack']],
 ['Obsidian No Class',['obsidian-no-class','Auto Attack']],
 ['Simple Class',['simple-class','Auto Attack']],
 ['No Class',['no-class','Simple Strike']],
 ['Hollowborn No-Class',['hollowborn-no-class','Simple Strike']],
 ['Infinity Hero',['infinity-hero','Auto Attack']],
 ['Umbra (Infinity Demo Class)',['umbra-infinity-demo-class','Auto Attack']],
 ['Giftbox (Class)',['giftbox-class','Simple Strike']]
]);
const unknownMana=new Map([
 ['The Collector (Class) (Merge)',['the-collector-class-merge','1','Auto Attack']],
 ['Vindicator Of They (Merge)',['vindicator-of-they-merge','1','Auto Attack']],
 ['The Collector (Class) (0 AC)',['the-collector-class-0-ac','1','Auto Attack']],
 ['The Collector (Class) (AC)',['the-collector-class-ac','1','Auto Attack']],
 ['Vindicator Of They (AC)',['vindicator-of-they-ac','1','Auto Attack']],
 ['Cryomancer Mini Pet Coming Soon',['cryomancer-mini-pet-coming-soon','2','Decisive Strike']],
 ['PALADINSLAYER',['paladinslayer-2','1','BLADE OF MASSIVE DESTRUCTION']],
 ['PaladinSlayer',['paladinslayer-1','1','BLADE OF MASSIVE DESTRUCTION']],
 ['Eternal Inversionist (Class) (AC)',['eternal-inversionist-class-ac','3','Ancient Wrap']]
]);
function validSkills(rows,identity={}){
 if(!Array.isArray(rows)||rows.length<1||rows.length>12)return false;
 const exact=slug=>identity.sourceHint==='https://aqwwiki.wikidot.com/'+slug;
 const short=shortKits.get(identity.name),missing=unknownMana.get(identity.name);
 const slots=new Set(),names=new Set();
 for(const a of rows){
  if(!Array.isArray(a)||a.length!==7)return false;
  const [slot,name,icon,mana,cd,type,effect]=a,passive=['P1','P4','P10'].includes(slot);
  if(!txt(name,100)||names.has(name)||!txt(effect)||icon!==null)return false;
  names.add(name);
  if(passive){if(mana!==null||cd!==null||type!=='Passive')return false;}
  else{
   if(!/^[1-5]$/.test(slot)||slots.has(slot)||!Number.isFinite(cd)||cd<=0||cd>1000)return false;
   const unconfirmed=missing&&exact(missing[0])&&slot===missing[1]&&name===missing[2];
   if(unconfirmed?mana!==null:!Number.isFinite(mana)||mana< -1000||mana>1000)return false;
   const dual=slot==='5'&&type==='Physical / Magical'&&(
    (identity.name==='PvP Test - Bard'&&exact('pvp-test-bard')&&name==='Dissonance')||
    (identity.name==='Artifact Hunter (Class) (AC)'&&exact('artifact-hunter-class-ac')&&name==='Destiny or Doom')
   );
   if(!dual&&!['Physical','Magical','Hybrid','True Damage'].includes(type))return false;
   slots.add(slot);
  }
 }
 if(short&&exact(short[0])){
  const expected=[['1',short[1]]];
  if(identity.name==='Infinity Hero')expected.push(['P4','Elusive'],['P4','Incisive']);
  else if(identity.name==='Umbra (Infinity Demo Class)')expected.push(['P4','Passive One'],['P4','Passive Two']);
  else if(identity.name!=='Giftbox (Class)')expected.push(['2','Uprising'],['P4','Aggression'],['P4','Resolute']);
  return rows.length===expected.length&&expected.every(([slot,name],i)=>rows[i][0]===slot&&rows[i][1]===name);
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
   else if(q.field==='skills'&&!validSkills(c.value,q))reason='invalid-or-incomplete-skill-profile';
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
  // Replay immutable claims against the historical layer; independently guard effective runtime changes.
  const oldSkills=original.historicalSkills(before,input.skills),newSkills=next.historicalSkills(after,input.skills);
  const oldEffective=original.skills(before,input.skills),newEffective=next.skills(after,input.skills);
  if(!profile){assert.equal(json(before),json(after));assert.equal(json(oldSkills),json(newSkills));assert.equal(json(oldEffective),json(newEffective));continue;}
  pending.delete(json([before.name,before.source]));
  assert.equal(json({...before,roles:after.roles}),json(after));
  if(profile.roles){assert.equal(before.roles.length,0);assert.equal(json(after.roles),json(profile.roles));changes.push({name:before.name,source:before.source,field:'roles',before:before.roles,after:after.roles});}else assert.equal(json(before.roles),json(after.roles));
  if(profile.skills){assert.equal(oldSkills.length,0);assert.equal(json(newSkills),json(profile.skills));assert.equal(oldEffective.length,0);assert.equal(json(newEffective),json(next.withConfirmedDefaultMana(after,profile.skills)));changes.push({name:before.name,source:before.source,field:'skills',before:oldSkills,after:newSkills});}else{assert.equal(json(oldSkills),json(newSkills));assert.equal(json(oldEffective),json(newEffective));}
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
 const pilot={...m,...r,expectedCandidates:1},empty={schema:1,integrated:[],pending:null};
 const target=queue.find(x=>x.sourceHint===src+'-variant'&&x.field==='roles');
 const obs={...o,requestId:target.id,fingerprint:target.fingerprint,sourceUrl:target.sourceHint,claim:{...o.claim,source:target.sourceHint,value:['Healer']}};
 const pending={schema:1,id:'fixture-b',expectedCandidates:1,submissions:[obs],reviews:[{...r.reviews[0],requestId:target.id,fingerprint:target.fingerprint,observationId:e3.observationId(obs)}]};
 const next=batches(db,input,pilot,{...empty,pending},v.candidate);
 assert.equal(next.summary.pendingFields,1);
 assert.equal(next.summary.changes[0].source,target.sourceHint);
 const done=batches(db,input,pilot,{...empty,integrated:[pending]},next.candidate);
 assert.equal(done.summary.pendingFields,0);
 assert.throws(()=>batches(db,input,pilot,{...empty,pending:{...pending,reviews:[]}},v.candidate));
 assert.throws(()=>batches(db,input,pilot,{...empty,pending:{...pilot,id:'repeat'}},v.candidate));
 assert.throws(()=>batches(db,input,pilot,empty,next.candidate));
 const publisher=require('./autonomous_publisher.cjs'),base='a'.repeat(40);
 const report={schema:1,baseSha:base,mode:'manual-class-review',...next.summary};
 assert.equal(publisher.classReview(report,base,next.candidate).status,'review-required');
 assert.throws(()=>publisher.classReview(report,base,next.candidate+'x'));
 assert.throws(()=>publisher.classReview(report,'b'.repeat(40),next.candidate));
 const active=Array.from({length:5},(_,i)=>[String(i+1),'Skill '+i,null,0,2,'Physical','Fixture']);
 const early=['P1','Early passive',null,null,null,'Passive','Fixture'];
 const gift={name:'Giftbox (Class)',sourceHint:'https://aqwwiki.wikidot.com/giftbox-class'};
 const single=[['1','Simple Strike',null,0,2,'Physical','Basic hit.']];
 assert.ok(validSkills(single,gift));
 assert.ok(!validSkills(single)&&!validSkills(single,{...gift,name:'Giftbox (Helm)'}));
 assert.ok(!validSkills(single,{...gift,sourceHint:src}));
 const simple={name:'No Class',sourceHint:'https://aqwwiki.wikidot.com/no-class'};
 const short=[...single,['2','Uprising',null,20,4,'Physical','Debuff.'],...['Aggression','Resolute'].map(n=>['P4',n,null,null,null,'Passive','Bonus.'])];
 assert.ok(validSkills(short,simple));
 assert.ok(!validSkills(short.slice(0,3),simple)&&!validSkills(short,gift));
 const uncertain=[['1','Auto Attack',null,null,2,'Physical','Hit.'],...active.slice(1)];
 const collector={name:'The Collector (Class) (Merge)',sourceHint:'https://aqwwiki.wikidot.com/the-collector-class-merge'};
 assert.ok(validSkills(uncertain,collector)&&!validSkills(uncertain));
 assert.ok(!validSkills(uncertain,{...collector,sourceHint:src}));
 assert.ok(!validSkills(uncertain.map((a,i)=>i===1?[...a.slice(0,3),null,...a.slice(4)]:a),collector));
 assert.ok(validSkills([...active,early]));
 for(const bad of [['P2',...early.slice(1)],['P1','Early passive',null,1,null,'Passive','Fixture'],['P1','Early passive',null,null,null,'Physical','Fixture']])
  assert.equal(validSkills([...active,bad]),false);
 // Two full synthetic batches. No submitted player data or fixture is published.
 const big={items:[...db.items],acquisition:[]};
 for(let i=0;i<201;i++)big.items.push(['fake'+i,{name:'Fixture '+i,type:'Class',slug:src+'-'+i}]);
 const targets=engine.inspect(big,input).requests.filter(x=>x.field==='roles'&&x.name.startsWith('Fixture '));
 function make(id,rows){
  const submissions=rows.map(x=>({...o,requestId:x.id,fingerprint:x.fingerprint,sourceUrl:x.sourceHint,
   claim:{...o.claim,name:x.name,source:x.sourceHint}}));
  const reviews=submissions.map(t=>({...r.reviews[0],requestId:t.requestId,fingerprint:t.fingerprint,observationId:e3.observationId(t)}));
  return {schema:1,id,expectedCandidates:rows.length,submissions,reviews};
 }
 const a=make('a',targets.slice(0,100)),b=make('b',targets.slice(100,200));
 const check=(list,only=null)=>batches(big,input,pilot,{...empty,pending:list},v.candidate,only);
 const both=check([a,b]),one=check([a,b],'b');
 assert.equal(both.summary.pendingFields,200);
 assert.equal(one.candidate,check([b]).candidate);
 assert.equal(check([a,b],'a').candidate,check(a).candidate);
 assert.equal(check([]).candidate,v.candidate);
 const promoted=batches(big,input,pilot,{...empty,integrated:[a],pending:[b]},check(a).candidate);
 assert.equal(promoted.candidate,both.candidate);
 assert.equal(promoted.summary.pendingFields,100);
 assert.throws(()=>check([make('oversize',targets.slice(0,101))]));
 assert.throws(()=>check([a,{...b,id:'a'}]));
 assert.throws(()=>check([a,{...a,id:'other'}]));
 assert.throws(()=>check([a,b],'unknown'));
 assert.throws(()=>check([a,{...b,reviews:[]}]));
 const full={...report,...both.summary};
 assert.equal(publisher.classReview(full,base,both.candidate).pendingFields,200);
 const corrupt=structuredClone(full);corrupt.pendingBatches[0].fields=101;
 assert.throws(()=>publisher.classReview(corrupt,base,both.candidate));
 console.log('Manual Evidence Bridge fixtures passed, including two independent 100-field batches');
}
function baseline(tracked){
 // Reconstruct the empty baseline, then require exact reproduction of all published profiles.
 const code=tracked.replace(/const bridgeProfiles=\/\* AQWC_EVIDENCE_BRIDGE \*\/.*;$/m,()=> 'const bridgeProfiles='+marker+';');
 return code;
}
function pendingList(value){
 if(value===null)return [];
 return Array.isArray(value)?value:[value];
}
function batches(db,input,pilot,ledger,tracked,only=null){
 assert.equal(ledger.schema,1);
 assert.ok(Array.isArray(ledger.integrated)&&ledger.integrated.length<=100);
 const code=baseline(tracked),profiles=[],changes=[],ids=new Set();
 let current=code;
 function apply(batch){
  assert.equal(batch.schema,1);
  assert.match(batch.id,/^[a-z0-9-]{1,64}$/);
  assert.ok(!ids.has(batch.id));ids.add(batch.id);
  const queue=engine.inspect(db,input,load(current)).requests;
  const p=plan(queue,batch,batch);
  assert.ok(p.counts.accepted>0);
  assert.equal(p.counts.accepted,batch.expectedCandidates);
  assert.equal(p.counts.accepted,batch.submissions.length,'Batch must pass in full');
  assert.equal(p.counts.accepted,batch.reviews.length);
  for(const profile of p.profiles){
   const prev=profiles.find(x=>x.name===profile.name&&x.source===profile.source);
   if(!prev){profiles.push(profile);continue;}
   for(const field of ['skills','roles'])if(profile[field]){
    assert.ok(!prev[field]);
    prev[field]=profile[field];
    prev.fieldProvenance={...prev.fieldProvenance,[field]:profile.provenance};
   }
  }
  const v=validate(db,input,code,{profiles,counts:{accepted:changes.length+p.counts.accepted}});
  const key=x=>json([x.name,x.source,x.field]);
  const byKey=new Map(v.changes.map(x=>[key(x),x]));
  for(const old of changes)assert.equal(json(byKey.get(key(old))),json(old));
  const added=v.changes.filter(x=>!changes.some(y=>key(x)===key(y)));
  assert.equal(added.length,p.counts.accepted);
  changes.push(...added);
  current=v.candidate;
  return added;
 }
 apply({...pilot,id:'warrior-pilot'});
 for(const batch of ledger.integrated)apply(batch);
 assert.equal(current,tracked,'Integrated batches must exactly reproduce the runtime');
 const integratedFields=changes.length;
 const pending=pendingList(ledger.pending);
 assert.ok(pending.length+ledger.integrated.length<=100,'Ledger capacity exceeded');
 const selected=only===null?pending:pending.filter(batch=>batch.id===only);
 if(only!==null)assert.equal(selected.length,1,'Select exactly one known batch');
 const added=[],pendingBatches=[],requests=new Set();
 for(const batch of selected){
  for(const observation of batch.submissions){
   assert.ok(!requests.has(observation.requestId),'Repeated request across pending batches');
   requests.add(observation.requestId);
  }
  const beforeHash=hash(current);
  const fields=apply(batch);
  pendingBatches.push({id:batch.id,fields:fields.length,beforeHash,afterHash:hash(current)});
  added.push(...fields.map(change=>({...change,batchId:batch.id})));
 }
 const rollback=current.replace(/^const bridgeProfiles=.*$/m,()=>tracked.match(/^const bridgeProfiles=.*$/m)[0]);
 assert.equal(rollback,tracked);
 return {candidate:current,summary:{integratedBatches:1+ledger.integrated.length,integratedFields,
  pendingFields:added.length,pendingBatch:selected.length===1?selected[0].id:null,pendingBatches,selection:only,changes:added,
  beforeHash:hash(tracked),afterHash:hash(current),rollbackVerified:true,externalCalls:0,productionApplied:0}};
}
function inspectBatches(db,only=null){
 return batches(db,engine.readInputs(),read(path.join(root,'data/class_evidence_pilot.json')),
  read(path.join(root,'data/class_evidence_batches.json')),fs.readFileSync(path.join(root,'js/class-index.js'),'utf8'),only);
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const out=path.resolve(process.argv[2]||''),limit=path.join(root,'review_output')+path.sep;
 assert.ok(out.startsWith(limit)&&!fs.existsSync(out));
 const args=process.argv.slice(3);
 assert.ok(!args.length||(args.length===2&&args[0]==='--only'&&/^[a-z0-9-]{1,64}$/.test(args[1])),'Expected --only <batch-id>');
 const {candidate,summary}=inspectBatches(read(path.join(root,'data/companion_database.json')),args[1]??null);
 const baseSha=require('node:child_process').execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const report={schema:1,mode:'manual-class-review',baseSha,...summary};
 const handoff=require('./autonomous_publisher.cjs').classReview(report,baseSha,candidate);
 fs.mkdirSync(out,{recursive:true});
 if(summary.pendingFields)fs.writeFileSync(path.join(out,'class-index.candidate.js'),candidate);
 for(const [file,value] of [['report',report],['handoff',handoff]])
  fs.writeFileSync(path.join(out,file+'.json'),JSON.stringify(value,null,2)+'\n');
 console.log('MANUAL_EVIDENCE_BRIDGE '+json(handoff));
}
if(require.main===module)main();
module.exports={batches,inspectBatches,plan,validate,validSkills};
