#!/usr/bin/env node
'use strict';
// Phase E1: precise offline evidence requests and intake. Never fetch or modify game data.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hex=/^[a-f0-9]{64}$/;
const {wiki}=require('../js/wishlist-collections.js'),audit=require('./autonomous_catalog_audit.cjs'),resolver=require('./audit_wishlist_resolver.cjs'),planner=require('./repair_engine_v2.cjs'),d3=require('./repair_engine_d3.cjs'),d4=require('./repair_engine_d4.cjs'),d5=require('./repair_engine_d5.cjs');
const sourcePolicy=require('./repair_engine_e2.cjs');
const fields={category:'Confirm exact item variant, canonical category and source.',recipe:'Confirm the exact acquisition route and complete ingredient quantities, including alternatives.',artwork:'Confirm exact item variant, image URL, credit and permission to reuse.',join:'Confirm exact monster, drop relationship and all applicable map joins.'};
const priority={recipe:1,category:2,join:3,artwork:4};
function requests(db,art,categories,recipes,artwork,joins){
 const out=[],ids=new Set();
 function add(family,row,target,context){
  const id=hash([family,target]),fingerprint=hash([family,target,context]);
  assert.ok(!ids.has(id),'Duplicate evidence request identity');ids.add(id);
  const source=wiki(row.source);
  out.push({id,fingerprint,family,priority:priority[family],name:row.name,sourceHint:source,reason:row.reason,request:fields[family],target,context,suggestedSources:sourcePolicy.suggestions(family),status:'awaiting-evidence'});
 }
 for(const row of categories.filter(x=>x.status==='blocked')){
  const pair=db.acquisition[Number(row.id)];assert.ok(pair);
  add('category',row,{key:pair[0],name:pair[1].name,source:wiki(pair[1].wiki),index:Number(row.id)},{record:pair,proposal:row});
 }
 for(const row of recipes.filter(x=>x.status==='blocked')){
  const pair=db.acquisition[row.index];assert.ok(pair);
  add('recipe',row,{key:row.key,name:row.name,source:wiki(row.source),index:row.index},{record:pair,comparison:row});
 }
 for(const row of artwork.filter(x=>x.status==='blocked')){
  // Include every matching item variant; duplicate local keys cannot be resolved by guessing.
  const matches=db.items.map((p,i)=>({p,i})).filter(x=>x.p[0]===row.key&&x.p[1].name===row.name&&wiki(x.p[1].slug)===wiki(row.source));
  assert.ok(matches.length);
  for(const {p,i} of matches){
   const refs=art.filter(a=>String(a.name).toLowerCase()===String(row.name).toLowerCase());
   const target={key:row.key,name:row.name,source:wiki(row.source),index:i};
   if(ids.has(hash(['artwork',target])))continue;
   add('artwork',row,target,{record:p,references:refs,comparison:row});
  }
 }
 for(const row of joins.filter(x=>x.status==='blocked')){
  const pair=db.acquisition[row.index],method=pair?.[1]?.methods?.[row.methodIndex];assert.ok(method);
  const norm=s=>String(s??'').normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase().replace(/\s+/g,' ');
  const locations=db.locations.filter(p=>norm(p[0])===norm(row.mob));
  add('join',row,{key:row.key,name:row.name,source:wiki(row.source),index:row.index,methodIndex:row.methodIndex,mob:row.mob,methodSource:wiki(method.url)},{method,locations,comparison:row});
 }
 return out.sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
}
function intake(queue,manifest){
 assert.equal(manifest.schema,1);assert.ok(Array.isArray(manifest.submissions)&&manifest.submissions.length<=500);
 const byId=new Map(queue.map(q=>[q.id,q])),seen=new Set(),results=[];
 for(const e of manifest.submissions){
  assert.ok(e&&typeof e==='object');assert.match(e.requestId,hex);assert.match(e.fingerprint,hex);
  const observationId=require('./repair_engine_e3.cjs').observationId(e);assert.ok(!seen.has(observationId),'Duplicate submitted observation');seen.add(observationId);
  const q=byId.get(e.requestId);
  const policy=q?sourcePolicy.check(e.sourceId,e.sourceUrl,e.method,q.family):null;
  const validDate=typeof e.observedOn==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.observedOn)&&!Number.isNaN(Date.parse(e.observedOn))&&new Date(e.observedOn).toISOString().slice(0,10)===e.observedOn;
  const validText=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n;
  const reason=!q?'unknown-or-resolved-request':q.fingerprint!==e.fingerprint?'stale-request':policy.reason?policy.reason:!validDate||!validText(e.provenance,1000)||!validText(e.permissionBasis,1000)||!validText(e.observation,2000)?'incomplete-provenance':null;
  results.push({requestId:e.requestId,observationId,sourceId:e.sourceId??null,lineage:reason?null:policy.lineage,independentConfirmed:false,status:reason?'blocked':'ready-for-human-review',reason:reason||'Submitted evidence matches current request; source accuracy and permission still require review'});
 }
 return results;
}
function groups(queue){
 const map=new Map();
 for(const q of queue){
  // A hint groups research visits, never transfers evidence between distinct items.
  const key=q.sourceHint||'unlocated:'+q.id;
  if(!map.has(key))map.set(key,{sourceHint:q.sourceHint,requests:[],priority:q.priority});
  const g=map.get(key);g.requests.push(q.id);g.priority=Math.min(g.priority,q.priority);
 }
 return [...map.values()].sort((a,b)=>a.priority-b.priority||b.requests.length-a.requests.length||String(a.sourceHint).localeCompare(String(b.sourceHint)));
}
function selftest(){
 const src='https://aqwwiki.wikidot.com/example',db={items:[],acquisition:[['example',{name:'Example',type:'Other',wiki:src}]],locations:[]};
 const cats=[{id:'0',name:'Example',source:src,status:'blocked',reason:'identity'}],q=requests(db,[],cats,[],[],[]);
 assert.equal(q.length,1);assert.deepEqual(q,requests(db,[],cats,[],[],[]));
 const changed=requests({...db,acquisition:[['example',{...db.acquisition[0][1],flags:['Rare']}]]},[],cats,[],[],[]);
 assert.equal(q[0].id,changed[0].id);assert.notEqual(q[0].fingerprint,changed[0].fingerprint);
 const entry={requestId:q[0].id,fingerprint:q[0].fingerprint,sourceId:'aqw-wiki',sourceUrl:src,method:'manual-source-review',observedOn:'2026-12-11',provenance:'fixture',permissionBasis:'fixture',observation:'fixture'};
 assert.equal(intake(q,{schema:1,submissions:[entry]})[0].status,'ready-for-human-review');
 assert.equal(intake(changed,{schema:1,submissions:[entry]})[0].reason,'stale-request');
 assert.equal(intake(q,{schema:1,submissions:[{...entry,sourceUrl:'https://example.com/'}]})[0].status,'blocked');
 assert.throws(()=>intake(q,{schema:1,submissions:[entry,entry]}));
 assert.equal(groups(q).length,1);console.log('E1 evidence queue, stale input and provenance fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const [state,out]=process.argv.slice(2);assert.ok(state&&out);
 const target=path.resolve(out);assert.ok(target.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(target));
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),db=read(path.join(root,'data/companion_database.json')),report=resolver.audit(db),{summary,findings}=planner.loadState(state,sha,report.catalogHash);
 const art=audit.artwork(fs.readFileSync(path.join(root,'index.html'),'utf8')),queue=requests(db,art,planner.plan(db,findings).ledger,d3.plan(db),d4.plan(db,art),d5.plan(db)),submitted=intake(queue,read(path.join(root,'data/repair_evidence_submissions.json'))),batches=groups(queue);
 const counts={};for(const q of queue)counts[q.family]=(counts[q.family]||0)+1;
 const result={schema:1,baseSha:sha,catalogHash:summary.catalogHash,auditSignature:summary.signature,counts,total:queue.length,sourceGroups:batches.length,submissions:submitted.length,readyForHumanReview:submitted.filter(x=>x.status==='ready-for-human-review').length,independentlyVerified:0,productionApplied:0,scope:'Offline requests and submission preflight only; source hints and matching fingerprints do not verify game facts or permissions'};
 fs.mkdirSync(target,{recursive:true});for(const [p,v] of [['summary.json',result],['requests.json',{queue,batches,submitted}]])fs.writeFileSync(path.join(target,p),JSON.stringify(v,null,2)+'\n',{flag:'wx'});
 console.log('REPAIR_E1 '+JSON.stringify(result));
}
if(require.main===module)main();
module.exports={requests,intake,groups};
