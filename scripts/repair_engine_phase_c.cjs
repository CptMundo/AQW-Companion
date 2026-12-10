#!/usr/bin/env node
'use strict';
// Phase C1: persistent incremental downstream checkpoint. Full offline audit
// still recomputes its tasks on a changed input signature; never reuse old
// findings as game evidence or skip cross-record validation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const SCHEMA=1, HEX=/^[a-f0-9]{64}$/;
const itemDomains=new Set(['items','classes','housing','misc-artwork','unknown-artwork','artwork-coverage']);
const acqDomains=new Set(['acquisition','class-acquisition','housing-acquisition','misc-acquisition-artwork','unknown-acquisition-artwork','acquisition-artwork','quest-routes','merge-routes','recipes','drops','shops','quest-methods']);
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
function save(state,signature,tasks,db,art,report){
 const dir=path.join(state,'repair-v2'),file=path.join(dir,'records.json'),out=path.join(dir,'delta.json');
 fs.mkdirSync(dir,{recursive:true});
 const previous=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;
 if(previous?.signature===signature&&fs.existsSync(out)){validate(previous);const d=JSON.parse(fs.readFileSync(out,'utf8'));if(d.signature===signature&&d.recordsHash===previous.recordsHash)return d;}
 const {snapshot,delta}=reconcile(previous,signature,tasks,db,art,report);
 delta.recordsHash=snapshot.recordsHash;
 // Write report first: if interrupted, a differing signature/hash forces a rebuild.
 for(const [p,value] of [[out,delta],[file,snapshot]]){fs.writeFileSync(p+'.tmp',JSON.stringify(value)+'\n');fs.renameSync(p+'.tmp',p);}
 return delta;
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
 console.log('Phase C1 record checkpoint fixtures passed');
}
if(require.main===module)selftest();
module.exports={save,reconcile,validate};
