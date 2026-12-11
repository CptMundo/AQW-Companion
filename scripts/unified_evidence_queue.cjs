#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),{wiki}=require('../js/wishlist-collections.js'),adaptive=require('./adaptive_audit_engine.cjs'),artwork=require('./artwork_engine_v2.cjs'),seasonal=require('./seasonal_engine_v2.cjs'),audit=require('./autonomous_catalog_audit.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function combine(inputs){
 const groups=new Map(),counts={},unrouted=[],seenEvidence=new Set();
 for(const [origin,pages] of Object.entries(inputs)){
  assert.ok(Array.isArray(pages));counts[origin]={pages:pages.length,targets:0};
  const seenPages=new Set();
  for(const page of pages){
   assert.ok(page.source&&wiki(page.source)===page.source&&!seenPages.has(page.source));seenPages.add(page.source);
   assert.ok(Number.isSafeInteger(page.priority)&&page.priority>0&&page.targets.length);
   if(!groups.has(page.source))groups.set(page.source,{source:page.source,priority:page.priority,families:new Set(),targets:[],origins:new Set()});
   const g=groups.get(page.source);g.priority=Math.min(g.priority,page.priority);g.origins.add(origin);
   for(const t of page.targets){
    assert.ok(t.kind&&Array.isArray(t.families)&&t.families.length);
    for(const f of t.families){assert.ok(['identity','category','recipe','acquisition','artwork','seasonal','join'].includes(f));g.families.add(f);}
    if(t.kind==='evidence'){assert.ok(t.requestId&&t.fingerprint&&!seenEvidence.has(t.requestId));seenEvidence.add(t.requestId);}
    g.targets.push({...t,origin});counts[origin].targets++;
   }
  }
 }
 const pages=[...groups.values()].map(g=>({...g,families:[...g.families].sort(),origins:[...g.origins].sort()})).sort((a,b)=>a.priority-b.priority||a.source.localeCompare(b.source));
 return {pages,counts,seenEvidence,unrouted};
}
function build(db,art,queue){
 const a=artwork.build(db,art,queue),s=seasonal.build(db);
 const artPages=new Map();
 for(const r of a.requests.filter(r=>r.route==='source-linked')){
  if(!artPages.has(r.source))artPages.set(r.source,{source:r.source,priority:r.priority,targets:[]});
  const p=artPages.get(r.source);p.priority=Math.min(p.priority,r.priority);p.targets.push({kind:'artwork-review',id:r.id,key:r.key,name:r.name,type:r.type,status:r.status,existingEvidence:r.existingEvidence,families:['artwork']});
 }
 const {pages,counts,seenEvidence}=combine({adaptive:adaptive.plan(db,queue),artwork:[...artPages.values()],seasonal:s.pageTargets});
 const qById=new Map(queue.map(q=>[q.id,q]));assert.equal(qById.size,queue.length);
 for(const p of pages)for(const t of p.targets.filter(t=>t.kind==='evidence')){const q=qById.get(t.requestId);assert.ok(q&&q.sourceHint===p.source&&q.fingerprint===t.fingerprint&&t.families.includes(q.family));}
 const unresolved={evidence:queue.filter(q=>!seenEvidence.has(q.id)).map(q=>({id:q.id,fingerprint:q.fingerprint,name:q.name,target:q.target,family:q.family,reason:'no-routable-source'})),artwork:a.requests.filter(r=>r.route!=='source-linked'),seasonal:s.missingMaps};
 const routedSeasonal=new Set(s.pageTargets.flatMap(p=>p.targets.map(t=>JSON.stringify([t.key,t.name,p.source]))));
 unresolved.seasonalItems=[...s.assigned,...s.pending].filter(r=>!routedSeasonal.has(JSON.stringify([r.key,r.name,wiki(r.source)])));
 assert.equal(counts.artwork.targets+unresolved.artwork.length,a.requests.length);
 assert.equal(counts.seasonal.targets+unresolved.seasonalItems.length,s.summary.unassigned);
 assert.equal(seenEvidence.size+unresolved.evidence.length,queue.length);
 const sourceGroups=Object.values(counts).reduce((n,c)=>n+c.pages,0),targetLinks=Object.values(counts).reduce((n,c)=>n+c.targets,0);
 return {pages,unresolved,summary:{schema:1,mode:'offline-plan',uniquePages:pages.length,sourceGroups,targetLinks,duplicatePageGroups:sourceGroups-pages.length,multiEnginePages:pages.filter(p=>p.origins.length>1).length,counts,evidenceRequests:queue.length,evidenceRouted:seenEvidence.size,evidenceUnrouted:unresolved.evidence.length,artworkIdentityReview:unresolved.artwork.length,seasonalMissingMaps:unresolved.seasonal.length,seasonalUnrouted:unresolved.seasonalItems.length,externalCalls:0,productionApplied:0,liveAccessEnabled:false,scope:'Grouped local page hints only; not verified facts or measured saved calls.'}};
}
function test(){
 const src='https://aqwwiki.wikidot.com/fixture',p=(kind,priority)=>({source:src,priority,targets:[{kind,families:['artwork']}]});
 const r=combine({adaptive:[p('item',5)],artwork:[p('artwork-review',1)],seasonal:[p('seasonal-review',3)]});
 assert.equal(r.pages.length,1);assert.equal(r.pages[0].priority,1);assert.equal(r.pages[0].targets.length,3);assert.equal(r.pages[0].origins.length,3);
 assert.throws(()=>combine({adaptive:[p('item',1),p('item',2)]}));assert.throws(()=>combine({adaptive:[{...p('item',1),source:'https://example.com/'}]}));
 const db={items:[['a',{name:'A',type:'Sword',slug:src,flags:['Seasonal']}]],acquisition:[],locations:[]};
 const q={id:'a',fingerprint:'f',name:'A',family:'category',priority:1,sourceHint:null,target:{key:'a'}};
 const b=build(db,[],[q]);assert.equal(b.summary.evidenceUnrouted,1);assert.equal(b.summary.externalCalls,0);assert.equal(b.summary.uniquePages,1);assert.equal(b.summary.multiEnginePages,1);assert.equal(b.pages[0].targets.length,3);
 console.log('Unified queue fixtures passed');
}
function main(){if(process.argv[2]==='--test')return test();const [req,summaryFile,out]=process.argv.slice(2);assert.ok(req&&summaryFile&&out);const dir=path.resolve(out);assert.ok(dir.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(dir));const q=read(req).queue,e=read(summaryFile),sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.equal(e.baseSha,sha);assert.equal(e.total,q.length);const db=read(path.join(root,'data/companion_database.json')),r=build(db,audit.artwork(fs.readFileSync(path.join(root,'index.html'),'utf8')),q);Object.assign(r.summary,{baseSha:sha,catalogHash:e.catalogHash,auditSignature:e.auditSignature});fs.mkdirSync(dir,{recursive:true});for(const [k,v] of Object.entries(r))fs.writeFileSync(path.join(dir,k+'.json'),JSON.stringify(v));console.log('UNIFIED_QUEUE '+JSON.stringify(r.summary));}
if(require.main===module)main();module.exports={combine,build};
