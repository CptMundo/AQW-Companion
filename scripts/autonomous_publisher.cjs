#!/usr/bin/env node
'use strict';
// Trusted D6 candidate handoff. Creates no commits, opens no PRs and never merges.
const assert=require('node:assert/strict'),fs=require('node:fs');
const SHA=/^[a-f0-9]{40}$/,HASH=/^[a-f0-9]{64}$/;
const files=['data/build_report.json','data/companion_database.json','data/recipe_release_checkpoint.json'];
function plan(report,base){
 assert.match(base,SHA);assert.equal(report.schema,1);assert.equal(report.baseSha,base);assert.equal(report.productionApplied,0);assert.equal(report.rollbackVerified,true);
 assert.match(report.beforeCatalogHash,HASH);assert.match(report.afterCatalogHash,HASH);
 assert.ok(Number.isSafeInteger(report.candidateChanges)&&report.candidateChanges>=0&&report.candidateChanges<=100);
 const rules=report.ruleResults;assert.ok(Array.isArray(rules));assert.deepEqual(rules.map(r=>r.id).sort(),['D1','D2','D3','D4','D5']);
 assert.ok(rules.every(r=>Number.isSafeInteger(r.candidateChanges)&&r.candidateChanges>=0&&(!r.candidateChanges||r.status==='isolated-validated')));
 assert.equal(rules.reduce((sum,r)=>sum+r.candidateChanges,0),report.candidateChanges);
 assert.equal(rules.find(r=>r.id==='D4').candidateChanges,0);
 if(!report.candidateChanges){assert.equal(report.afterCatalogHash,report.beforeCatalogHash);assert.deepEqual(report.dataHashes,{});return {state:'no-changes',branch:null,changes:0,mergeAllowed:false};}
 assert.notEqual(report.afterCatalogHash,report.beforeCatalogHash);assert.deepEqual(Object.keys(report.dataHashes).sort(),files);for(const v of Object.values(report.dataHashes))assert.match(v,HASH);
 const changes=rules.filter(r=>r.candidateChanges).map(r=>({rule:r.id,count:r.candidateChanges}));
 return {state:'review-pr-ready',branch:'repair-d-candidate/'+base+'-'+report.afterCatalogHash,base,changes:report.candidateChanges,rules:changes,review:changes.some(r=>r.rule==='D3')?'recipe-review-required':'deterministic-local-review',mergeAllowed:false,files};
}
function verifyHead(published,actual,main,expected){
 assert.match(published,SHA);assert.equal(actual,published);assert.equal(main,expected);return true;
}
function test(){
 const base='a'.repeat(40),before='b'.repeat(64),after='c'.repeat(64),rules=['D1','D2','D3','D4','D5'].map(id=>({id,candidateChanges:0,status:'no-eligible-proposals'})),r={schema:1,baseSha:base,beforeCatalogHash:before,afterCatalogHash:before,candidateChanges:0,rollbackVerified:true,productionApplied:0,dataHashes:{},ruleResults:rules};
 assert.equal(plan(r,base).state,'no-changes');
 const candidate={...r,afterCatalogHash:after,candidateChanges:1,dataHashes:Object.fromEntries(files.map(f=>[f,after])),ruleResults:rules.map(x=>x.id==='D2'?{...x,candidateChanges:1,status:'isolated-validated'}:x)};
 const p=plan(candidate,base);assert.equal(p.state,'review-pr-ready');assert.equal(p.branch,'repair-d-candidate/'+base+'-'+after);assert.equal(p.mergeAllowed,false);
 assert.equal(plan({...candidate,ruleResults:rules.map(x=>x.id==='D3'?{...x,candidateChanges:1,status:'isolated-validated'}:x)},base).review,'recipe-review-required');
 for(const bad of [{...candidate,productionApplied:1},{...candidate,rollbackVerified:false},{...candidate,candidateChanges:101},{...candidate,dataHashes:{...candidate.dataHashes,'index.html':after}},{...candidate,ruleResults:rules.map(x=>x.id==='D4'?{...x,candidateChanges:1,status:'isolated-validated'}:x)}])assert.throws(()=>plan(bad,base));
 assert.throws(()=>plan(candidate,'d'.repeat(40)));assert.throws(()=>verifyHead(base,'d'.repeat(40),base,base));assert.throws(()=>verifyHead(base,base,'d'.repeat(40),base));assert.ok(verifyHead(base,base,base,base));
 console.log('Autonomous Publisher v1 fixtures passed: no-op, allowlist, rollback, recipe review, stale head/base and no automatic merge');
}
if(require.main===module){if(process.argv[2]==='--test')test();else {const [file,base]=process.argv.slice(2);console.log(JSON.stringify(plan(JSON.parse(fs.readFileSync(file,'utf8')),base)));}}
module.exports={plan,verifyHead};

// Separate from D6. Class evidence can only produce a review handoff.
function classReview(r,base,candidate){
 assert.match(base,SHA);assert.equal(r.baseSha,base);
 assert.equal(r.schema,1);assert.equal(r.mode,'manual-class-review');
 assert.equal(r.productionApplied,0);assert.equal(r.externalCalls,0);assert.equal(r.rollbackVerified,true);
 assert.match(r.beforeHash,HASH);assert.match(r.afterHash,HASH);
 assert.equal(require('node:crypto').createHash('sha256').update(candidate).digest('hex'),r.afterHash);
 assert.equal(r.pendingFields,r.changes.length);assert.ok(Array.isArray(r.pendingBatches)&&r.pendingBatches.length<=100);
 let cursor=0,previous=r.beforeHash;
 const ids=new Set(),seen=new Set();
 for(const batch of r.pendingBatches){
  assert.match(batch.id,/^[a-z0-9-]{1,64}$/);
  assert.ok(!ids.has(batch.id));ids.add(batch.id);
  assert.ok(Number.isSafeInteger(batch.fields)&&batch.fields>0&&batch.fields<=100);
  assert.equal(batch.beforeHash,previous);assert.match(batch.afterHash,HASH);
  assert.notEqual(batch.afterHash,previous);previous=batch.afterHash;
  for(let i=0;i<batch.fields;i++){
   const change=r.changes[cursor++];
   assert.equal(change.batchId,batch.id);
   const key=JSON.stringify([change.name,change.source,change.field]);
   assert.ok(!seen.has(key));seen.add(key);
  }
 }
 assert.equal(cursor,r.pendingFields);assert.equal(previous,r.afterHash);
 assert.equal(r.beforeHash===r.afterHash,r.pendingFields===0);
 for(const c of r.changes)assert.ok(['skills','roles'].includes(c.field)&&c.before.length===0&&c.after.length>0);
 return {baseSha:base,status:r.pendingFields?'review-required':'no-change',pendingFields:r.pendingFields,batches:r.pendingBatches.map(({id,fields})=>({id,fields})),
  candidateHash:r.afterHash,autoPublish:false,autoMerge:false};
}
module.exports.classReview=classReview;
