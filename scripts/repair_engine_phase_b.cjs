#!/usr/bin/env node
'use strict';
// Phase B: only isolated candidate generation; never modify tracked checkout or main.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),planner=require('./repair_engine_v2.cjs'),resolver=require('./audit_wishlist_resolver.cjs'),gate=require('./verify_recipe_release.cjs');
const digest=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),clone=v=>JSON.parse(JSON.stringify(v));
const rule='category.exact-reviewed-source',max=100;
function apply(db,findings,ledger,api){
 const fresh=planner.plan(db,findings,api);
 assert.deepEqual(ledger.ledger,fresh.ledger,'Stale or modified ledger');assert.deepEqual(ledger.counts,fresh.counts,'Stale counts');
 const rows=fresh.ledger.filter(r=>r.status==='eligible-proposal');
 assert.ok(rows.length<=max,'Rule group over budget');
 const candidate=clone(db),seen=new Set(),undo=[];
 for(const r of rows){
  assert.equal(r.rule,rule);assert.equal(r.ruleVersion,1);assert.equal(r.field,'type');assert.equal(r.before,'Other');
  const i=Number(r.id),pair=candidate.acquisition[i];
  assert.ok(!seen.has(i));seen.add(i);assert.equal(pair[0],r.key);assert.equal(digest(pair),r.recordFingerprint);
  pair[1].type=r.after;undo.push({id:r.id,key:r.key,name:r.name,before:r.before,after:r.after,beforeFingerprint:r.recordFingerprint,afterFingerprint:digest(pair)});
 }
 const restored=rollback(candidate,undo);
 assert.equal(digest(restored),digest(db),'Rollback must reproduce original catalog');
 return {candidate,undo};
}
function rollback(candidate,undo){
 const restored=clone(candidate);
 for(const r of undo){const pair=restored.acquisition[Number(r.id)];assert.equal(pair[0],r.key);assert.equal(digest(pair),r.afterFingerprint,'Rollback precondition failed');pair[1].type=r.before;assert.equal(digest(pair),r.beforeFingerprint);}
 return restored;
}
function validate(before,after,undo,checkpoint,build,manifest){
 gate.verify(before,checkpoint,build,manifest);
 assert.deepEqual(after.metrics,before.metrics,'Structural metrics changed');
 assert.deepEqual(after.structuralIssues,before.structuralIssues,'Structural findings changed');
 assert.equal(after.total,before.total,'Resolver count changed');
 const key=r=>JSON.stringify([r.name,r.type]),newRows=new Map(after.queue.map(r=>[key(r),r]));
 assert.equal(newRows.size,after.queue.length,'Duplicate candidate resolver rows');
 const changes=new Map(undo.map(r=>[JSON.stringify([r.name,r.before]),r])),matched=new Set();
 for(const old of before.queue){
  const change=changes.get(key(old));const expected=change?{...old,type:change.after}:old;
  const actual=newRows.get(key(expected));assert.ok(actual,'Missing resolver identity: '+key(expected));
  // The resolver creates a separate VM realm per audit. Compare serialized data, not foreign prototypes.
  assert.deepEqual(clone(actual),clone(expected),'Unexpected resolver behavior change: '+key(expected));
  newRows.delete(key(expected));if(change)matched.add(key(old));
 }
 assert.equal(newRows.size,0,'Unexpected resolver rows');
 assert.equal(matched.size,undo.length,'Every change needs one exact resolver row');
 const reviewed=new Set(['direct-source-match','method-source-reviewed','non-item-source-reviewed']);
 const nextCheckpoint={...checkpoint,catalogHash:after.catalogHash,reviewedIdentitySha256:gate.hash(after.queue.filter(r=>reviewed.has(r.status)).map(r=>JSON.stringify([r.name,r.type,r.status])).sort())};
 const nextBuild={...build,sha256:after.catalogHash};
 // No changes to counts, unresolved signal set or source baseline are permitted.
 gate.verify(after,nextCheckpoint,nextBuild,manifest);
 return {checkpoint:nextCheckpoint,build:nextBuild,unchangedResolverRows:before.total-matched.size,changedResolverRows:matched.size};
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',db={items:[],acquisition:[['example',{name:'Example',type:'Other',wiki:source}]]};
 const finding={domain:'acquisition',id:'0',name:'Example',type:'Other',source,findings:['unknown-category'],proposal:{kind:'category-candidate',from:'Other',to:'Sword',evidence:'exact-reviewed-route',source}};
 const api={reviewedData:()=>({name:'Example',type:'Sword',source})};
 const findings=[finding],ledger=planner.plan(db,findings,api),result=apply(db,findings,ledger,api);
 assert.equal(result.candidate.acquisition[0][1].type,'Sword');assert.equal(db.acquisition[0][1].type,'Other');assert.deepEqual(rollback(result.candidate,result.undo),db);
 assert.throws(()=>apply(result.candidate,findings,ledger,api));assert.throws(()=>apply(db,findings,{...ledger,counts:{eligible:99}},api));
 assert.throws(()=>rollback({...result.candidate,acquisition:[['example',{name:'Example',type:'Armor',wiki:source}]]},result.undo));
 const bad=clone(ledger);bad.ledger[0].after='Armor';assert.throws(()=>apply(db,findings,bad,api));
 const blocked=planner.plan(db,[finding,finding],api);assert.equal(apply(db,[finding,finding],blocked,api).undo.length,0);
 console.log('Repair Phase B apply, stale/forged ledger, blocked rows and rollback fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const [state,ledgerPath,out]=process.argv.slice(2);assert.ok(state&&ledgerPath&&out,'Expected state ledger output-directory');
 const target=path.resolve(out),allowed=path.join(root,'review_output')+path.sep;
 assert.ok(target.startsWith(allowed)&&!fs.existsSync(target),'Use a new review_output directory');
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const status=()=>execFileSync('git',['status','--porcelain','--untracked-files=no'],{cwd:root,encoding:'utf8'});assert.equal(status(),'','Checkout must be clean');
 const db=read(path.join(root,'data/companion_database.json')),before=resolver.audit(db),ledger=read(ledgerPath);
 const {summary,findings}=planner.loadState(state,sha,before.catalogHash);
 assert.equal(ledger.schema,2);assert.equal(ledger.baseSha,sha);assert.equal(ledger.catalogHash,before.catalogHash);assert.equal(ledger.auditSignature,summary.signature);
 const {candidate,undo}=apply(db,findings,ledger);
 const report=resolver.audit(candidate);
 const {checkpoint,build,unchangedResolverRows,changedResolverRows}=validate(before,report,undo,read(path.join(root,'data/recipe_release_checkpoint.json')),read(path.join(root,'data/build_report.json')),read(path.join(root,'data/source_manifest.json')));
 assert.equal(status(),'','Tracked checkout changed');
 const tmp=target+'.tmp';assert.ok(!fs.existsSync(tmp));fs.mkdirSync(path.join(tmp,'data'),{recursive:true});
 try{
  const write=(p,v,pretty=true)=>fs.writeFileSync(path.join(tmp,p),JSON.stringify(v,null,pretty?2:undefined)+'\n',{flag:'wx'});
  write('data/companion_database.json',candidate,false);write('data/recipe_release_checkpoint.json',checkpoint);write('data/build_report.json',build);
  const result={schema:1,scope:'Isolated candidate only; no production edits or independent game verification',baseSha:sha,auditSignature:summary.signature,beforeCatalogHash:before.catalogHash,afterCatalogHash:report.catalogHash,eligible:ledger.counts.eligible,blocked:ledger.counts.blocked,candidateChanges:undo.length,unchangedResolverRows,changedResolverRows,productionApplied:0,rollbackVerified:true,undo};
  write('candidate-report.json',result);fs.renameSync(tmp,target);console.log('REPAIR_PHASE_B '+JSON.stringify({...result,undo:undefined}));
 }catch(e){fs.rmSync(tmp,{recursive:true,force:true});throw e;}
}
if(require.main===module)main();
module.exports={apply,rollback,validate};
