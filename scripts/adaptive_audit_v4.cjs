#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),v1=require('./adaptive_audit_engine.cjs'),v2=require('./adaptive_audit_v2.cjs'),v3=require('./adaptive_audit_v3.cjs'),e3=require('./repair_engine_e3.cjs'),e4=require('./repair_engine_e4.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function routeSummary(pages,queue){
 const byId=new Map(queue.map(q=>[q.id,q]));assert.equal(byId.size,queue.length);
 const seen=new Set(),sources=new Set(),counts={};
 for(const p of pages){assert.ok(!sources.has(p.source));sources.add(p.source);for(const t of p.targets.filter(t=>t.kind==='evidence')){
  const q=byId.get(t.requestId);assert.ok(q);assert.equal(q.fingerprint,t.fingerprint);assert.equal(q.sourceHint,p.source);assert.ok(t.families.includes(q.family));assert.ok(!seen.has(q.id));seen.add(q.id);counts[q.family]=(counts[q.family]||0)+1;
 }}
 const unrouted=queue.filter(q=>!seen.has(q.id)).map(q=>({id:q.id,family:q.family,reason:'no-routable-source'}));return {uniquePages:pages.length,totalRequests:queue.length,routedRequests:seen.size,unroutedRequests:unrouted.length,counts,unrouted};
}
function rejectSynthetic(rows){for(const r of rows){assert.equal(r.mode,'simulation');assert.equal(r.productionEligible,false);assert.equal(r.independentlyVerified,false);}return {syntheticRows:rows.length,syntheticReviewLeads:rows.filter(r=>r.status==='synthetic-review-lead').length,syntheticBlocked:rows.filter(r=>r.status==='blocked').length,importedEvidence:0};}
async function simulation(dir){
 const source='https://aqwwiki.wikidot.com/fixture',q={id:'a'.repeat(64),fingerprint:'b'.repeat(64),name:'Fixture Sword',sourceHint:source,family:'category',priority:1},db={items:[['fixture',{name:q.name,type:'Sword',slug:source}]],acquisition:[],locations:[]},pages=v1.plan(db,[q]),c={...v2.DEFAULT,initialPages:1,maxPages:1},stateFile=path.join(dir,'synthetic-state.json');
 const content='**Name:** Fixture Sword\n**Category:** Sword\n**Seasonal:** Seasonal',transport={simulation:true,meta:async urls=>({status:200,revisions:Object.fromEntries(urls.map(u=>[u,'fixture-v1']))}),page:async(u,revision)=>({status:200,revision,content})};let t=100000000;const clock={now:()=>t,sleep:async n=>{t+=n;}};
 const a=await v2.withState(stateFile,c,(s,save)=>v2.run(c,s,pages,transport,clock,save));t+=c.refreshMs+1;const b=await v2.withState(stateFile,c,(s,save)=>v2.run(c,s,pages,transport,clock,save));
 assert.equal(a.stats.contentReads,1);assert.equal(b.stats.cacheHits,1);const rows=v3.distribute(pages[0],v3.parse(a.out[0]),[q]);const isolation=rejectSynthetic(rows);assert.ok(isolation.syntheticReviewLeads>0);
 const mem=e3.reconcile(null,[q],{schema:1,submissions:[]});assert.equal(mem.entries.length,0);assert.equal(e4.plan(db,[q],mem,{schema:1,reviews:[]}).length,0);
 assert.throws(()=>rejectSynthetic([{...rows[0],productionEligible:true}]));assert.throws(()=>routeSummary(pages,[{...q,fingerprint:'c'.repeat(64)}]));
 return {...isolation,simulatedCalls:a.stats.calls+b.stats.calls,simulatedContentReads:a.stats.contentReads+b.stats.contentReads,simulatedCacheHits:b.stats.cacheHits};
}
async function main(){
 const [requestFile,planFile,evidenceSummary,out]=process.argv.slice(2);assert.ok(requestFile&&planFile&&evidenceSummary&&out);const dir=path.resolve(out);assert.ok(dir.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(dir));fs.mkdirSync(dir,{recursive:true});
 const queue=read(requestFile).queue,pages=read(planFile),source=read(evidenceSummary),sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),db=read(path.join(root,'data/companion_database.json'));assert.equal(source.baseSha,sha);assert.equal(source.total,queue.length);const classEngine=require('./class_data_engine.cjs'),classReport=classEngine.inspect(db);assert.deepEqual(pages,v1.plan(db,queue,classReport.requests));const classCoverage=classEngine.verifyRouting(classReport,pages);
 const routing=routeSummary(pages,queue),sim=await simulation(dir),memory=e3.reconcile(null,queue,read(path.join(root,'data/repair_evidence_submissions.json'))),reviews=e4.plan(db,queue,memory,read(path.join(root,'data/repair_evidence_reviews.json')));
 const summary={schema:1,mode:'offline-integration',baseSha:sha,catalogHash:source.catalogHash,auditSignature:source.auditSignature,uniquePages:routing.uniquePages,totalRequests:routing.totalRequests,routedRequests:routing.routedRequests,unroutedRequests:routing.unroutedRequests,routedByFamily:routing.counts,classCoverage,simulation:sim,manualEvidence:memory.counts,reviewedCandidates:reviews.length,eligibleReviewedCandidates:reviews.filter(r=>r.status==='eligible').length,externalCalls:0,productionApplied:0,liveAccessEnabled:false,scope:'Current local plan and manual evidence preflight; synthetic test outputs never enter evidence intake. No source verification, candidate application or publication.'};
 fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(summary,null,2)+'\n');fs.writeFileSync(path.join(dir,'unrouted.json'),JSON.stringify(routing.unrouted,null,2)+'\n');console.log('ADAPTIVE_V4 '+JSON.stringify(summary));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});module.exports={routeSummary,rejectSynthetic};
