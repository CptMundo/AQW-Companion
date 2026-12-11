#!/usr/bin/env node
'use strict';
// Persist exact-rule decisions, not external evidence or production repairs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const planner=require('./repair_engine_v2.cjs'),phaseC=require('./repair_engine_phase_c.cjs'),bridge=require('./repair_engine_phase_c3.cjs'),resolver=require('./audit_wishlist_resolver.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),hex=/^[a-f0-9]{64}$/;
const identity=d=>JSON.stringify([d.rule,d.catalogKey,d.name,d.source]);
function verify(s){
 assert.equal(s.schema,1);assert.match(s.auditSignature,hex);assert.match(s.ruleCodeHash,hex);assert.ok(Array.isArray(s.entries));
 assert.equal(s.entriesHash,hash(s.entries),'Corrupt decisions');assert.equal(s.counts.current,s.entries.length);assert.equal(new Set(s.entries.map(e=>e.identity)).size,s.entries.length);
 for(const e of s.entries){assert.match(e.decisionHash,hex);assert.match(e.firstSeen,hex);assert.match(e.lastChanged,hex);}
}
function reconcile(previous,t,ruleCodeHash){
 if(previous)verify(previous);assert.match(t.auditSignature,hex);assert.match(ruleCodeHash,hex);
 const old=new Map((previous?.entries||[]).map(e=>[e.identity,e])),duplicates=new Map(),entries=[],counts={current:0,new:0,changed:0,retained:0,noLongerProposed:0,eligible:0,blocked:0};
 for(const d of t.decisions){const id=identity(d);duplicates.set(id,(duplicates.get(id)||0)+1);}
 for(const d of t.decisions){
  const base=identity(d),ambiguous=duplicates.get(base)>1||!d.catalogKey||!d.source;
  const id=ambiguous?JSON.stringify([base,d.key,t.auditSignature]):base;
  const prior=old.get(id),{key,fingerprint,...stable}=d,decisionHash=hash([ruleCodeHash,stable]);
  const same=!ambiguous&&prior?.decisionHash===decisionHash;
  counts[!prior?'new':same?'retained':'changed']++;
  counts[d.disposition==='blocked'?'blocked':'eligible']++;
  entries.push({identity:id,ambiguous,decisionHash,firstSeen:same?prior.firstSeen:t.auditSignature,lastChanged:same?prior.lastChanged:t.auditSignature,decision:d});
  old.delete(id);
 }
 counts.noLongerProposed=old.size;counts.current=entries.length;
 assert.equal(counts.eligible,t.counts.eligible);assert.equal(counts.blocked,t.counts.blocked);
 entries.sort((a,b)=>a.identity.localeCompare(b.identity));
 const result={schema:1,auditSignature:t.auditSignature,catalogHash:t.catalogHash,queueHash:t.queueHash,ruleCodeHash,counts,entriesHash:hash(entries),scope:'Freshly recomputed exact-rule decisions; retained means unchanged, not independently verified or applied; no longer proposed is not proof of repair',entries};
 verify(result);return result;
}
function selftest(){
 const d={key:'["acquisition","0"]',catalogKey:'example',name:'Example',source:'https://aqwwiki.wikidot.com/example',rule:'category.exact-reviewed-source',ruleVersion:1,recordFingerprint:'r',routeFingerprint:'s',disposition:'blocked',reason:'conflict'},t={auditSignature:'a'.repeat(64),catalogHash:'c',queueHash:'q',counts:{eligible:0,blocked:1},decisions:[d]},code='f'.repeat(64);
 const first=reconcile(null,t,code);assert.equal(first.counts.new,1);
 const moved={...t,auditSignature:'b'.repeat(64),decisions:[{...d,key:'["acquisition","4"]'}]};
 const next=reconcile(first,moved,code);assert.equal(next.counts.retained,1);assert.equal(next.entries[0].firstSeen,t.auditSignature);
 assert.equal(reconcile(next,moved,'e'.repeat(64)).counts.changed,1);
 assert.equal(reconcile(next,{...moved,counts:{eligible:0,blocked:0},decisions:[]},code).counts.noLongerProposed,1);
 assert.throws(()=>verify({...first,entriesHash:'bad'}));
 console.log('Persistent decision identity, invalidation and corruption fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const state=path.resolve(process.argv[2]||'');assert.ok(process.argv[2]);
 const active=read(path.join(state,'active.json')),summary=read(path.join(state,'summary.json'));
 if(active.cancelled||active.active||!active.complete||!summary.complete){console.log('REPAIR_DECISIONS deferred: incomplete or cancelled audit');return;}
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 if(summary.codeSha!==sha){console.log('REPAIR_DECISIONS deferred: audit belongs to another checkout');return;}
 const db=read(path.join(root,'data/companion_database.json')),report=resolver.audit(db);
 const {findings}=planner.loadState(state,sha,report.catalogHash);assert.ok(phaseC.validateCheckpoint(state,summary.signature));
 const ledger=planner.plan(db,findings),t={...bridge.triage(db,findings,read(path.join(state,'repair-v2/records.json')),read(path.join(state,'repair-v2/queue.json')),ledger),catalogHash:summary.catalogHash};
 const codeHash=hash(['scripts/repair_engine_v2.cjs','scripts/repair_engine_phase_c3.cjs','scripts/repair_engine_decisions.cjs','scripts/autonomous_catalog_audit.cjs','js/wishlist-routes.js','js/wishlist-collections.js'].map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
 const file=path.join(state,'repair-v2','decisions.json'),prior=fs.existsSync(file)?read(file):null;
 const next=reconcile(prior,t,codeHash);
 if(prior&&prior.auditSignature===next.auditSignature&&prior.queueHash===next.queueHash&&prior.ruleCodeHash===next.ruleCodeHash&&prior.entriesHash===next.entriesHash){console.log('REPAIR_DECISIONS unchanged checkpoint');return;}
 fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2)+'\n');fs.renameSync(file+'.tmp',file);
 console.log('REPAIR_DECISIONS '+JSON.stringify(next.counts));
}
if(require.main===module)main();
module.exports={reconcile,verify};
