#!/usr/bin/env node
'use strict';
// Join complete offline audit, persistent queue and the existing exact-rule planner.
// This is triage and candidate verification, never a production change or live evidence.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const planner=require('./repair_engine_v2.cjs'),phaseC=require('./repair_engine_phase_c.cjs'),resolver=require('./audit_wishlist_resolver.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const key=(domain,id)=>JSON.stringify([domain,String(id)]);
function triage(db,findings,records,queue,ledger,routeApi){
 phaseC.validate(records);phaseC.validateQueue(queue);
 assert.equal(queue.signature,records.signature);assert.equal(queue.recordsHash,records.recordsHash);
 assert.equal(records.queueHash,queue.entriesHash);
 const fresh=planner.plan(db,findings,routeApi);
 assert.deepEqual(ledger.ledger,fresh.ledger);assert.deepEqual(ledger.counts,fresh.counts);
 const expected=new Map();
 for(const f of findings){const k=key(f.domain,f.id);assert.ok(!expected.has(k),'Duplicate audit finding');expected.set(k,f);}
 assert.equal(expected.size,queue.entries.length,'Queue must cover all flagged check units');
 const rows=new Map();
 for(const e of queue.entries){
  const f=expected.get(e.key);assert.ok(f,'Queue entry absent from current audit');assert.equal(e.key,key(e.domain,e.id));assert.equal(e.name,f.name);assert.equal(e.source,f.source);
  assert.deepEqual(e.signals,[...new Set(f.findings)].sort());assert.equal(e.fingerprint,records.records[e.key]);
  assert.equal(e.state,f.proposal?'awaiting-rule-review':'awaiting-permitted-evidence');
  if(f.proposal){
   assert.equal(f.domain,'acquisition');assert.equal(e.fingerprint,hash([f,db.acquisition[Number(f.id)]]),'Stale acquisition fingerprint');
   rows.set(e.key,e);
  }
 }
 assert.equal(rows.size,fresh.counts.candidates);
 const decisions=[],reasons=new Map();
 for(const row of fresh.ledger){
  const k=key('acquisition',row.id),entry=rows.get(k);assert.ok(entry);rows.delete(k);
  const disposition=row.status==='eligible-proposal'?'eligible-for-isolated-validation':'blocked';
  decisions.push({key:k,catalogKey:row.key,name:row.name,source:row.source,fingerprint:entry.fingerprint,signals:entry.signals,proposalHash:hash(expected.get(k).proposal),rule:row.rule,ruleVersion:row.ruleVersion,recordFingerprint:row.recordFingerprint,routeFingerprint:row.routeFingerprint,before:row.before,after:row.after,disposition,reason:row.reason});
  reasons.set(row.reason,(reasons.get(row.reason)||0)+1);
 }
 assert.equal(rows.size,0);
 return {schema:1,auditSignature:records.signature,recordsHash:records.recordsHash,queueHash:queue.entriesHash,ledgerHash:hash(ledger),scope:'Offline queue triage only; no production changes or independent verification',counts:{open:queue.entries.length,proposals:fresh.counts.candidates,eligible:fresh.counts.eligible,blocked:fresh.counts.blocked,awaitingEvidence:queue.entries.length-fresh.counts.candidates,productionApplied:0},reasons:[...reasons].sort(([a],[b])=>a.localeCompare(b)).map(([reason,count])=>({reason,count})),decisions};
}
function verifyCandidate(t,c){
 assert.equal(c.baseSha,t.baseSha);assert.equal(c.auditSignature,t.auditSignature);assert.equal(c.beforeCatalogHash,t.catalogHash);assert.equal(c.rollbackVerified,true);assert.equal(c.productionApplied,0);
 const eligible=new Map(t.decisions.filter(d=>d.disposition==='eligible-for-isolated-validation').map(d=>[d.key,d]));
 assert.equal(c.eligible,t.counts.eligible);assert.equal(c.blocked,t.counts.blocked);assert.equal(c.candidateChanges,eligible.size);assert.equal(c.undo.length,eligible.size);
 for(const u of c.undo){const k=key('acquisition',u.id),d=eligible.get(k);assert.ok(d);assert.equal(u.name,d.name);assert.equal(u.before,d.before);assert.equal(u.after,d.after);assert.equal(u.beforeFingerprint,d.recordFingerprint);eligible.delete(k);}
 assert.equal(eligible.size,0);
 return {schema:1,baseSha:t.baseSha,auditSignature:t.auditSignature,triageHash:hash(t),candidateHash:hash(c),candidateChanges:c.candidateChanges,afterCatalogHash:c.afterCatalogHash,productionApplied:0,scope:'Queue-to-candidate reconciliation; regression tests and publisher still required'};
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',db={items:[],acquisition:[['example',{name:'Example',type:'Other',wiki:source}]],locations:[]},f={domain:'acquisition',id:'0',name:'Example',type:'Other',source,findings:['unknown-category'],proposal:{kind:'category-candidate',from:'Other',to:'Sword',source,evidence:'exact-reviewed-route'}},api={reviewedData:()=>({name:'Example',type:'Sword',source})};
 const {snapshot}=phaseC.reconcile(null,'a'.repeat(64),[f],db,[],{queue:[]}),q=phaseC.buildQueue(null,snapshot,[f]);snapshot.queueHash=q.entriesHash;
 const ledger=planner.plan(db,[f],api),t=triage(db,[f],snapshot,q,ledger,api);
 assert.equal(t.counts.eligible,1);assert.equal(t.counts.productionApplied,0);assert.throws(()=>triage(db,[],snapshot,q,ledger,api));assert.throws(()=>triage(db,[f],snapshot,q,{...ledger,counts:{eligible:0}},api));
 const full={...t,baseSha:'base',catalogHash:'catalog'},c={baseSha:'base',auditSignature:t.auditSignature,beforeCatalogHash:'catalog',rollbackVerified:true,productionApplied:0,eligible:1,blocked:0,candidateChanges:1,undo:[{id:'0',name:'Example',before:'Other',after:'Sword',beforeFingerprint:ledger.ledger[0].recordFingerprint}]};
 assert.equal(verifyCandidate(full,c).candidateChanges,1);assert.throws(()=>verifyCandidate(full,{...c,undo:[{...c.undo[0],after:'Armor'}]}));
 console.log('Phase C3 queue coverage, stale ledger and exact candidate reconciliation fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const [state,ledgerPath,candidatePath,out]=process.argv.slice(2);assert.ok(state&&ledgerPath&&candidatePath&&out);
 const target=path.resolve(out);assert.ok(target.startsWith(path.join(root,'review_output')+path.sep));assert.ok(!fs.existsSync(target));
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),db=read(path.join(root,'data/companion_database.json')),report=resolver.audit(db);
 const {summary,findings}=planner.loadState(state,sha,report.catalogHash);assert.ok(phaseC.validateCheckpoint(state,summary.signature),'Incomplete queue checkpoint');
 const ledger=read(ledgerPath);assert.equal(ledger.baseSha,sha);assert.equal(ledger.auditSignature,summary.signature);assert.equal(ledger.catalogHash,summary.catalogHash);
 const t={...triage(db,findings,read(path.join(state,'repair-v2/records.json')),read(path.join(state,'repair-v2/queue.json')),ledger),baseSha:sha,catalogHash:summary.catalogHash};
 const c=read(candidatePath),reconciliation=verifyCandidate(t,c);
 fs.writeFileSync(target,JSON.stringify({triage:t,reconciliation},null,2)+'\n',{flag:'wx'});console.log('REPAIR_PHASE_C3 '+JSON.stringify(t.counts));
}
if(require.main===module)main();
module.exports={triage,verifyCandidate};
