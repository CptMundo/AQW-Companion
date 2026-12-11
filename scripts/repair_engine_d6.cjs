#!/usr/bin/env node
'use strict';
// D6: fresh exact-rule pilots, isolated candidate and full regression gate. No tracked writes.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const resolver=require('./audit_wishlist_resolver.cjs'),gate=require('./verify_recipe_release.cjs'),audit=require('./autonomous_catalog_audit.cjs'),d1=require('./repair_engine_phase_d.cjs'),d2=require('./repair_engine_d2.cjs'),d3=require('./repair_engine_d3.cjs'),d4=require('./repair_engine_d4.cjs'),d5=require('./repair_engine_d5.cjs'),{join}=require('../js/wishlist-collections.js');
const root=path.resolve(__dirname,'..'),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'),bytesHash=v=>crypto.createHash('sha256').update(v).digest('hex'),clone=v=>JSON.parse(JSON.stringify(v)),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const count=rows=>rows.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),{});
const MAX=100,files=['data/companion_database.json','data/build_report.json','data/recipe_release_checkpoint.json'];
function rollback(db,undo){
 const restored=clone(db);
 for(const u of [...undo].reverse()){
  assert.equal(hash(restored.acquisition[u.index]),u.afterHash,'Rollback precondition');
  restored.acquisition[u.index]=clone(u.previous);
 }
 return restored;
}
function applyRows(db,rows,rule,budget){
 assert.ok(['D2','D3','D5'].includes(rule));assert.ok(Number.isSafeInteger(budget)&&budget>=0&&budget<=MAX);
 const candidate=clone(db),undo=[],seen=new Set();
 for(const r of rows.filter(x=>x.status==='eligible').slice(0,budget)){
  assert.ok(Number.isSafeInteger(r.index)&&r.index>=0);const pair=candidate.acquisition[r.index];assert.ok(pair);assert.equal(pair[0],r.key);assert.equal(pair[1].name,r.name);
  const key=JSON.stringify([r.index,rule==='D5'?r.methodIndex:r.field]);assert.ok(!seen.has(key));seen.add(key);
  const previous=clone(pair),v=pair[1];
  if(rule==='D2'){
   assert.equal(r.field,'type');assert.equal(r.before,'Other');assert.equal(v.type,r.before);assert.ok(audit.canonical(r.after)&&audit.canonical(r.after)===r.after);
   v.type=r.after;
  }else if(rule==='D3'){
   assert.equal(r.field,'ingredients');assert.deepEqual(v.ingredients,r.before);assert.ok(Array.isArray(r.before)&&Array.isArray(r.after)&&r.after.length===r.before.length);
   assert.deepEqual(r.before.map(x=>x[0]).sort(),r.after.map(x=>x[0]).sort());assert.ok(r.after.every(x=>Array.isArray(x)&&x.length===2&&Number.isSafeInteger(x[1])&&x[1]>0));
   v.ingredients=clone(r.after);
  }else{
   assert.equal(r.field,'join');assert.ok(Number.isSafeInteger(r.methodIndex)&&r.methodIndex>=0);const m=v.methods[r.methodIndex];
   assert.equal(m.joinVerified,true);assert.equal(m.join,r.before);assert.equal(join(r.before),r.after);assert.ok(r.after&&r.after!==r.before);
   m.join=r.after;
  }
  assert.notEqual(hash(pair),hash(previous));undo.push({index:r.index,previous,afterHash:hash(pair),rule});
 }
 assert.deepEqual(rollback(candidate,undo),db);return {candidate,undo};
}
function selftest(){
 const db={items:[],locations:[],acquisition:[['x',{name:'X',type:'Other',ingredients:[['Ore',1]],methods:[{join:'/join TEST',joinVerified:true}]}]]},base={index:0,key:'x',name:'X',status:'eligible'};
 for(const [rule,row] of [['D2',{...base,field:'type',before:'Other',after:'Sword'}],['D3',{...base,field:'ingredients',before:[['Ore',1]],after:[['Ore',2]]}],['D5',{...base,methodIndex:0,field:'join',before:'/join TEST',after:'/join test'}]]){
  const a=applyRows(db,[row],rule,1);assert.equal(a.undo.length,1);assert.deepEqual(rollback(a.candidate,a.undo),db);assert.throws(()=>applyRows(db,[{...row,key:'forged'}],rule,1));assert.throws(()=>applyRows(db,[row,row],rule,2));assert.equal(applyRows(db,[row],rule,0).undo.length,0);
 }
 assert.throws(()=>applyRows(db,[{...base,field:'ingredients',before:[['Ore',1]],after:[['Different',2]]}],'D3',1));
 assert.throws(()=>applyRows(db,[{...base,methodIndex:0,field:'join',before:'/join TEST',after:'/join different'}],'D5',1));
 console.log('D6 bounded mutation, exact precondition and rollback fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const out=path.resolve(process.argv[2]||path.join(root,'review_output','repair-d6'));assert.ok(out.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(out));
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),db=read(path.join(root,files[0])),original=resolver.audit(db),manifest=read(path.join(root,'data/source_manifest.json'));
 let current=db,report=original,checkpoint=read(path.join(root,files[2])),build=read(path.join(root,files[1])),changes=0;
 gate.verify(report,checkpoint,build,manifest);
 const rules=[],allUndo=[];
 const run=(id,ledger,eligible,apply)=>{
  const entry={id,counts:count(ledger),eligible,ledger,candidateChanges:0,status:'no-eligible-proposals'};
  if(eligible&&changes<MAX){
   const {candidate,undo,units}=apply(MAX-changes);entry.selected=units;
   if(units){
    assert.ok(units<=MAX-changes);assert.deepEqual(rollback(candidate,undo),current);
    const after=resolver.audit(candidate);
    let validated=null;
    try{validated=d1.validate(report,after,checkpoint,build,manifest);}catch(e){if(e.code!=='ERR_ASSERTION')throw e;entry.status='blocked-by-regression-gate';entry.reason=e.message.split('\n')[0].slice(0,240);}
    if(validated){assert.notEqual(report.catalogHash,after.catalogHash);current=candidate;report=after;checkpoint=validated.checkpoint;build=validated.build;changes+=units;allUndo.push(...undo);entry.candidateChanges=units;entry.status='isolated-validated';}
   }
  }
  if(eligible&&changes>=MAX&&entry.status==='no-eligible-proposals')entry.status='budget-deferred';
  rules.push(entry);
 };
 const first=d1.plan(current);
 run('D1',first.ledger,first.counts.eligible,budget=>{const p=d1.plan(current,budget),a=d1.apply(current,p,budget);return {...a,units:p.counts.duplicateListings};});
 for(const [id,api] of [['D2',d2],['D3',d3],['D5',d5]]){
  const ledger=api.plan(current);run(id,ledger,ledger.filter(x=>x.status==='eligible').length,budget=>{assert.deepEqual(ledger,api.plan(current));const a=applyRows(current,ledger,id,budget);return {...a,units:a.undo.length};});
 }
 const artwork=d4.plan(current,audit.artwork(fs.readFileSync(path.join(root,'index.html'),'utf8')));
 rules.push({id:'D4',counts:count(artwork),ledger:artwork,status:'reference-review-only',candidateChanges:0});
 assert.deepEqual(rollback(current,allUndo),db);
 fs.mkdirSync(out,{recursive:true});const dataHashes={};
 if(changes){
  assert.ok(changes<=MAX);gate.verify(report,checkpoint,build,manifest);
  fs.mkdirSync(path.join(out,'data'));
  for(const [p,v] of [[files[0],current],[files[1],build],[files[2],checkpoint]]){
   const b=JSON.stringify(v,null,p===files[0]?undefined:2)+'\n';fs.writeFileSync(path.join(out,p),b,{flag:'wx'});dataHashes[p]=bytesHash(b);
  }
 }
 const summary={schema:1,baseSha:sha,beforeCatalogHash:original.catalogHash,afterCatalogHash:report.catalogHash,candidateChanges:changes,rollbackVerified:true,productionApplied:0,dataHashes,ruleResults:rules.map(({ledger,...r})=>r),scope:'Exact local evidence and full resolver equivalence; not independent game verification'};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(summary,null,2)+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(out,'review-ledger.json'),JSON.stringify({rules,undo:allUndo},null,2)+'\n',{flag:'wx'});
 console.log('REPAIR_D6 '+JSON.stringify(summary));
}
if(require.main===module)main();
module.exports={applyRows,rollback};
