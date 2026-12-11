#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),policy=require('./repair_engine_e2.cjs');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),hex=/^[a-f0-9]{64}$/,read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function observationId(e){return hash([e.requestId,e.fingerprint,e.sourceId,e.sourceUrl,e.observedOn,e.method,e.observation,e.provenance,e.permissionBasis,e.claim??null]);}
function validate(m){assert.equal(m.schema,1);assert.ok(Array.isArray(m.entries));assert.equal(m.entriesHash,hash(m.entries));const ids=new Set();for(const e of m.entries){assert.match(e.id,hex);assert.equal(e.id,observationId(e.observation));assert.ok(!ids.has(e.id));ids.add(e.id);}return m;}
function reconcile(previous,queue,manifest){
 if(previous)validate(previous);
 assert.equal(manifest.schema,1);assert.ok(Array.isArray(manifest.submissions)&&manifest.submissions.length<=500);
 const byId=new Map(queue.map(q=>[q.id,q])),byObs=new Map((previous?.entries||[]).map(e=>[e.id,e.observation]));
 const supplied=new Set();
 for(const e of manifest.submissions){
  assert.match(e.requestId,hex);assert.match(e.fingerprint,hex);
  const id=observationId(e);assert.ok(!supplied.has(id),'Exact duplicate observation');supplied.add(id);
  byObs.set(id,e);
 }
 const entries=[];
 for(const [id,e] of byObs){
  const q=byId.get(e.requestId),p=q?policy.check(e.sourceId,e.sourceUrl,e.method,q.family):null;
  const str=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
  const date=typeof e.observedOn==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.observedOn)&&!Number.isNaN(Date.parse(e.observedOn))&&new Date(e.observedOn).toISOString().slice(0,10)===e.observedOn;
  const reason=!q?'request-not-current':q.fingerprint!==e.fingerprint?'stale-context':!supplied.has(id)?'withdrawn-submission':p.reason||(!date||!str(e.observation,2000)||!str(e.provenance,1000)||!str(e.permissionBasis,1000)?'incomplete-provenance':null);
  entries.push({id,observation:e,status:reason?'inactive':'ready-for-human-review',reason,lineage:reason?null:p.lineage,independentConfirmed:false});
 }
 entries.sort((a,b)=>a.id.localeCompare(b.id));
 const groups=new Map();for(const e of entries.filter(e=>e.status==='ready-for-human-review')){const k=e.observation.requestId;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e);}
 const comparisons=[...groups].map(([requestId,rows])=>({requestId,observations:rows.length,lineages:[...new Set(rows.map(e=>e.lineage))].sort(),distinctClaims:new Set(rows.map(e=>hash(e.observation.claim??e.observation.observation))).size,status:'human-review-required'})).sort((a,b)=>a.requestId.localeCompare(b.requestId));
 return validate({schema:1,entriesHash:hash(entries),entries,comparisons,counts:{stored:entries.length,active:entries.filter(e=>e.status==='ready-for-human-review').length,inactive:entries.filter(e=>e.status==='inactive').length,requestsWithObservations:comparisons.length,possibleConflicts:comparisons.filter(x=>x.distinctClaims>1).length,independentlyVerified:0}});
}
function selftest(){const q={id:'a'.repeat(64),fingerprint:'b'.repeat(64),family:'recipe'},e={requestId:q.id,fingerprint:q.fingerprint,sourceId:'aqw-wiki',sourceUrl:'https://aqwwiki.wikidot.com/example',method:'manual-source-review',observedOn:'2026-12-11',observation:'fixture',provenance:'fixture',permissionBasis:'fixture'},m={schema:1,submissions:[e,{...e,sourceId:'solaris',sourceUrl:'https://solarisaqw.lol/guides/example',observation:'different'}]};const a=reconcile(null,[q],m);assert.equal(a.counts.active,2);assert.equal(a.counts.possibleConflicts,1);assert.deepEqual(reconcile(a,[q],m),a);assert.equal(reconcile(a,[{...q,fingerprint:'c'.repeat(64)}],m).counts.active,0);assert.equal(reconcile(a,[q],{schema:1,submissions:[]}).counts.active,0);assert.throws(()=>reconcile(null,[q],{schema:1,submissions:[e,e]}));assert.throws(()=>validate({...a,entriesHash:'bad'}));console.log('E3 multi-source, history, withdrawal, stale-context and integrity fixtures passed');}
function main(){if(process.argv[2]==='--test')return selftest();const [requests,out]=process.argv.slice(2);assert.ok(requests&&out);const file=path.resolve(out),prev=fs.existsSync(file)?read(file):null;const next=reconcile(prev,read(requests).queue,read(path.resolve(__dirname,'../data/repair_evidence_submissions.json')));fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2)+'\n');fs.renameSync(file+'.tmp',file);console.log('REPAIR_E3 '+JSON.stringify(next.counts));}
if(require.main===module)main();module.exports={reconcile,validate,observationId};
