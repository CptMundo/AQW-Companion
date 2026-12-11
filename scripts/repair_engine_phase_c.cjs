#!/usr/bin/env node
'use strict';
// Phase C1: persistent incremental downstream checkpoint. Full offline audit
// still recomputes its tasks on a changed input signature; never reuse old
// findings as game evidence or skip cross-record validation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const SCHEMA=1, HEX=/^[a-f0-9]{64}$/;
const itemDomains=new Set(['items','classes','housing','misc-artwork','unknown-artwork','artwork-coverage']);
const acqDomains=new Set(['acquisition','class-acquisition','housing-acquisition','misc-acquisition-artwork','unknown-acquisition-artwork','acquisition-artwork','quest-routes','merge-routes','recipes','drops','shops','quest-methods','other-methods']);
function recordInput(t,db,art,report){
 const i=Number(String(t.id).split(':')[0]);
 if(itemDomains.has(t.domain))return db.items[i];
 if(acqDomains.has(t.domain))return db.acquisition[i];
 if(t.domain==='locations')return db.locations[i];
 if(t.domain==='artwork-registry')return art[i];
 if(t.domain==='resolver')return report.queue[i];
 return null;
}
function index(tasks,db,art,report){
 const records=Object.create(null);
 for(const t of tasks){
  const key=JSON.stringify([t.domain,String(t.id)]);
  assert.ok(!Object.hasOwn(records,key),'Duplicate check-unit key: '+key);
  records[key]=hash([t,recordInput(t,db,art,report)]);
 }
 return records;
}
function validate(snapshot){
 assert.equal(snapshot.schema,SCHEMA);assert.match(snapshot.signature,HEX);
 assert.ok(snapshot.records&&typeof snapshot.records==='object'&&!Array.isArray(snapshot.records));
 assert.equal(snapshot.count,Object.keys(snapshot.records).length);
 assert.equal(hash(snapshot.records),snapshot.recordsHash,'Corrupt record index');
 for(const h of Object.values(snapshot.records))assert.match(h,HEX);
}
function reconcile(previous,signature,tasks,db,art,report){
 assert.match(signature,HEX);
 if(previous)validate(previous);
 const records=index(tasks,db,art,report),old=previous?.records||{},counts={added:0,changed:0,unchanged:0,removed:0},domains=Object.create(null),pending=[];
 const count=(key,status)=>{counts[status]++;const domain=JSON.parse(key)[0];const d=domains[domain]??(domains[domain]={added:0,changed:0,unchanged:0,removed:0});d[status]++};
 for(const t of tasks){const key=JSON.stringify([t.domain,String(t.id)]),status=!Object.hasOwn(old,key)?'added':old[key]===records[key]?'unchanged':'changed';count(key,status);if(status!=='unchanged'&&(t.findings.length||t.proposal))pending.push({domain:t.domain,id:t.id,name:t.name,fingerprint:records[key],source:t.source,signals:t.findings,proposal:!!t.proposal});}
 for(const key of Object.keys(old))if(!Object.hasOwn(records,key))count(key,'removed');
 assert.equal(counts.added+counts.changed+counts.unchanged,tasks.length);
 const snapshot={schema:SCHEMA,signature,count:tasks.length,recordsHash:hash(records),records};
 const delta={schema:SCHEMA,signature,previousSignature:previous?.signature||null,counts,domains,changedFlagged:pending.length,independentLiveChecks:0,scope:'Offline check-unit result and primary record fingerprints; changed/new flagged units only, not verified repairs or a durable evidence backlog',pending};
 return {snapshot,delta};
}
// A queue is a record of unresolved offline signals, not a list of verified bugs.
// No retry, fix or external verification is inferred from observing a snapshot.
function validateQueue(q){
 assert.equal(q.schema,1);assert.match(q.signature,HEX);assert.match(q.recordsHash,HEX);
 assert.ok(Array.isArray(q.entries));assert.equal(q.entriesHash,hash(q.entries),'Corrupt evidence queue');
 const seen=new Set();
 for(const e of q.entries){assert.ok(!seen.has(e.key));seen.add(e.key);assert.match(e.fingerprint,HEX);assert.match(e.firstSeen,HEX);assert.match(e.lastChanged,HEX);assert.ok(['awaiting-rule-review','awaiting-permitted-evidence'].includes(e.state));}
 assert.equal(q.counts.open,q.entries.length);
}
function buildQueue(previous,snapshot,tasks){
 if(previous)validateQueue(previous);
 const prior=new Map((previous?.entries||[]).map(e=>[e.key,e])),entries=[],counts={open:0,new:0,changed:0,retained:0,noLongerFlagged:0,proposal:0,evidence:0};
 for(const t of tasks){
  if(!t.findings.length&&!t.proposal)continue;
  const key=JSON.stringify([t.domain,String(t.id)]),fingerprint=snapshot.records[key],old=prior.get(key),same=old?.fingerprint===fingerprint;
  assert.match(fingerprint,HEX);
  counts[!old?'new':same?'retained':'changed']++;
  // Position-based keys invalidate conservatively; reset provenance on changed identity.
  entries.push({key,domain:t.domain,id:String(t.id),name:t.name,source:t.source,signals:[...new Set(t.findings)].sort(),fingerprint,firstSeen:same?old.firstSeen:snapshot.signature,lastChanged:same?old.lastChanged:snapshot.signature,state:t.proposal?'awaiting-rule-review':'awaiting-permitted-evidence'});
  counts[t.proposal?'proposal':'evidence']++;prior.delete(key);
 }
 counts.noLongerFlagged=prior.size;counts.open=entries.length;
 entries.sort((a,b)=>(a.state==='awaiting-rule-review'?0:1)-(b.state==='awaiting-rule-review'?0:1)||a.key.localeCompare(b.key));
 const q={schema:1,signature:snapshot.signature,recordsHash:snapshot.recordsHash,entriesHash:hash(entries),counts,scope:'Unresolved overlapping offline signals, not verified bugs; no longer flagged does not mean repaired',entries};
 validateQueue(q);return q;
}
function validateCheckpoint(state,signature){
 const dir=path.join(state,'repair-v2'),files=['records.json','delta.json','queue.json'];
 if(files.some(p=>!fs.existsSync(path.join(dir,p))))return false;
 const [r,d,q]=files.map(p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8')));
 validate(r);validateQueue(q);
 return r.signature===signature&&d.signature===signature&&q.signature===signature&&d.recordsHash===r.recordsHash&&q.recordsHash===r.recordsHash&&r.queueHash===q.entriesHash&&r.deltaHash===hash(d);
}
function save(state,signature,tasks,db,art,report){
 const dir=path.join(state,'repair-v2'),file=path.join(dir,'records.json'),out=path.join(dir,'delta.json'),queueFile=path.join(dir,'queue.json');
 fs.mkdirSync(dir,{recursive:true});
 const previous=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;
 if(validateCheckpoint(state,signature))return JSON.parse(fs.readFileSync(out,'utf8'));
 const oldQueue=fs.existsSync(queueFile)?JSON.parse(fs.readFileSync(queueFile,'utf8')):null;
 // A partial interrupted write cannot supply prior provenance unless it matches the committed record index.
 const priorQueue=oldQueue&&previous&&oldQueue.signature===previous.signature&&oldQueue.recordsHash===previous.recordsHash&&oldQueue.entriesHash===previous.queueHash?oldQueue:null;
 const {snapshot,delta}=reconcile(previous,signature,tasks,db,art,report);
 const queue=buildQueue(priorQueue,snapshot,tasks);
 delta.recordsHash=snapshot.recordsHash;delta.queueCounts=queue.counts;
 snapshot.queueHash=queue.entriesHash;snapshot.deltaHash=hash(delta);
 // Publish the record index last as commit marker. A mismatched bundle is never a no-op.
 for(const [p,value] of [[out,delta],[queueFile,queue],[file,snapshot]]){fs.writeFileSync(p+'.tmp',JSON.stringify(value)+'\n');fs.renameSync(p+'.tmp',p);}
 return delta;
}
// Cache complete pure task partitions, not source verification or resolver gate.
// A key includes the exact inputs and code dependencies declared by the caller.
function partition(state,name,dependencies,compute){
 assert.ok(['catalog','auxiliary'].includes(name));
 const zlib=require('node:zlib'),dir=path.join(state,'repair-v2','cache'),file=path.join(dir,name+'.json.gz'),key=hash([1,process.versions.node,dependencies]);
 fs.mkdirSync(dir,{recursive:true});
 if(fs.existsSync(file)){
  const saved=JSON.parse(zlib.gunzipSync(fs.readFileSync(file),{maxOutputLength:160*1024*1024}).toString('utf8'));
  assert.equal(saved.schema,1);assert.match(saved.key,HEX);assert.equal(saved.contentHash,hash(saved.value),'Corrupt task partition');
  if(saved.key===key){assert.ok(Array.isArray(saved.value.tasks)&&Array.isArray(saved.value.sources));return {value:saved.value,reused:true};}
 }
 const value=compute();assert.ok(Array.isArray(value.tasks)&&Array.isArray(value.sources));
 const payload={schema:1,key,contentHash:hash(value),value};
 fs.writeFileSync(file+'.tmp',zlib.gzipSync(JSON.stringify(payload)));fs.renameSync(file+'.tmp',file);
 return {value,reused:false};
}
function selftest(){
 const a={domain:'items',id:'0',name:'A',type:'Sword',source:null,findings:[]},b={...a,id:'1',name:'B',findings:['unknown']};
 const db={items:[['a',{name:'A',quantity:1}],['b',{name:'B'}]],acquisition:[],locations:[]},empty={queue:[]};
 const first=reconcile(null,'a'.repeat(64),[a,b],db,[],empty);assert.deepEqual(first.delta.counts,{added:2,changed:0,unchanged:0,removed:0});assert.equal(first.delta.pending.length,1);
 const same=reconcile(first.snapshot,'b'.repeat(64),[a,b],db,[],empty);assert.equal(same.delta.counts.unchanged,2);assert.equal(same.delta.pending.length,0);
 const updated={...db,items:[['a',{name:'A',quantity:2}],db.items[1]]};
 const next=reconcile(first.snapshot,'c'.repeat(64),[a],updated,[],empty);assert.equal(next.delta.counts.changed,1);assert.equal(next.delta.counts.removed,1);
 assert.throws(()=>reconcile(first.snapshot,'d'.repeat(64),[a,a],db,[],empty));
 assert.throws(()=>validate({...first.snapshot,recordsHash:'bad'}));
 const q1=buildQueue(null,first.snapshot,[a,b]);assert.equal(q1.counts.open,1);assert.equal(q1.counts.new,1);
 const q2=buildQueue(q1,same.snapshot,[a,b]);assert.equal(q2.counts.retained,1);assert.equal(q2.entries[0].firstSeen,first.snapshot.signature);
 const q3=buildQueue(q2,next.snapshot,[a]);assert.equal(q3.counts.noLongerFlagged,1);assert.equal(q3.counts.open,0);
 const changedB={...b,findings:['different']},changed=reconcile(first.snapshot,'e'.repeat(64),[a,changedB],db,[],empty);
 const q4=buildQueue(q1,changed.snapshot,[a,changedB]);assert.equal(q4.counts.changed,1);assert.equal(q4.entries[0].firstSeen,changed.snapshot.signature);
 assert.throws(()=>validateQueue({...q1,entriesHash:'bad'}));
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'repair-c-'));
 try{const d=save(dir,'a'.repeat(64),[a,b],db,[],empty);assert.equal(d.queueCounts.open,1);assert.ok(validateCheckpoint(dir,'a'.repeat(64)));assert.deepEqual(save(dir,'a'.repeat(64),[a,b],db,[],empty),JSON.parse(JSON.stringify(d)));fs.unlinkSync(path.join(dir,'repair-v2','queue.json'));assert.equal(validateCheckpoint(dir,'a'.repeat(64)),false);
 let calls=0;const compute=()=>{calls++;return {tasks:[a,b],sources:[]}};
 assert.equal(partition(dir,'catalog',['a'],compute).reused,false);assert.equal(partition(dir,'catalog',['a'],compute).reused,true);assert.equal(calls,1);
 assert.equal(partition(dir,'catalog',['b'],compute).reused,false);assert.equal(calls,2);
 fs.writeFileSync(path.join(dir,'repair-v2','cache','catalog.json.gz'),'bad');assert.throws(()=>partition(dir,'catalog',['b'],compute));}finally{fs.rmSync(dir,{recursive:true,force:true});}
 console.log('Phase C record checkpoint and durable queue fixtures passed');
}
if(require.main===module)selftest();
module.exports={save,reconcile,validate,validateQueue,validateCheckpoint,buildQueue,partition};
