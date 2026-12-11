#!/usr/bin/env node
'use strict';
// Trusted offline orchestration. No external requests, secrets or main writes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),memory=require('./repair_engine_e3.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=x=>crypto.createHash('sha256').update(x).digest('hex'),atomic=(p,v)=>{fs.writeFileSync(p+'.tmp',JSON.stringify(v,null,2)+'\n');fs.renameSync(p+'.tmp',p);};
function eligible(active,summary,sha){return active?.complete===true&&!active.active&&!active.cancelled&&summary?.complete===true&&summary.codeSha===sha&&active.signature===summary.signature;}
function selftest(){const a={complete:true,signature:'a'},s={complete:true,codeSha:'b',signature:'a'};assert.ok(eligible(a,s,'b'));assert.ok(!eligible({...a,cancelled:true},s,'b'));assert.ok(!eligible(a,s,'c'));assert.ok(!eligible({...a,active:true},s,'b'));console.log('E5 cancellation and provenance fixtures passed');}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const state=path.resolve(process.argv[2]||'');assert.ok(process.argv[2]);const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const active=read(path.join(state,'active.json')),summary=read(path.join(state,'summary.json'));
 if(!eligible(active,summary,sha)){console.log('REPAIR_E5 deferred: incomplete, cancelled or stale audit');return;}
 const dir=path.join(state,'repair-v2','evidence');fs.mkdirSync(dir,{recursive:true});
 const review=path.join(root,'review_output');fs.mkdirSync(review,{recursive:true});const work=fs.mkdtempSync(path.join(review,'e5-')),req=path.join(work,'requests'),mem=path.join(work,'memory.json'),candidate=path.join(work,'candidate');
 const run=(script,...args)=>execFileSync(process.execPath,[path.join(root,'scripts',script),...args],{cwd:root,stdio:'inherit'});
 try{
  run('repair_engine_e1.cjs',state,req);
  const old=path.join(dir,'memory.json');if(fs.existsSync(old))fs.copyFileSync(old,mem);
  run('repair_engine_e3.cjs',path.join(req,'requests.json'),mem);
  run('repair_engine_e4.cjs',path.join(req,'requests.json'),mem,candidate);
  const e1=read(path.join(req,'summary.json')),m=memory.validate(read(mem)),e4=read(path.join(candidate,'report.json'));
  assert.equal(e1.baseSha,sha);assert.equal(e1.auditSignature,summary.signature);assert.equal(e1.catalogHash,summary.catalogHash);assert.equal(e4.beforeCatalogHash,summary.catalogHash);assert.equal(e4.productionApplied,0);
  // Candidates are isolated reports only. Do not auto-publish or merge E4 data.
  const result={schema:1,baseSha:sha,auditSignature:summary.signature,catalogHash:summary.catalogHash,requests:e1.counts,totalRequests:e1.total,sourceGroups:e1.sourceGroups,memory:m.counts,candidate:{status:e4.status,reviewed:e4.reviewed,eligible:e4.eligible,isolatedChanges:e4.candidateChanges,productionApplied:0},externalAccessEnabled:false,inputsHash:hash(JSON.stringify([e1,m.entriesHash,e4]))};
  atomic(path.join(dir,'memory.json'),m);atomic(path.join(dir,'requests.json'),read(path.join(req,'requests.json')));atomic(path.join(dir,'summary.json'),result);
  // Preserve generated candidate for artifact inspection; only state summaries enter audit-state.
  if(e4.candidateChanges){const pending=path.join(review,'e5-candidate');assert.ok(!fs.existsSync(pending));fs.renameSync(candidate,pending);}
  console.log('REPAIR_E5 '+JSON.stringify(result));
 }finally{fs.rmSync(work,{recursive:true,force:true});}
}
if(require.main===module)main();module.exports={eligible};
