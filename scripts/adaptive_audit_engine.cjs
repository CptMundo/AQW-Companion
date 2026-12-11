#!/usr/bin/env node
'use strict';
// Offline controller and shared source plan. No network client or credentials.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{wiki}=require('../js/wishlist-collections.js');
const root=path.resolve(__dirname,'..'),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const FAMILIES=['identity','category','recipe','acquisition','artwork','seasonal','join'];
function plan(db,queue=[],classQueue=[]){
 const pages=new Map(),add=(url,target,families,priority)=>{
  const source=wiki(url);if(!source)return;
  if(!pages.has(source))pages.set(source,{source,priority,targets:new Map(),families:new Set()});
  const p=pages.get(source),k=JSON.stringify(target);p.priority=Math.min(p.priority,priority);
  if(!p.targets.has(k))p.targets.set(k,{...target,families:new Set()});
  for(const f of families){p.families.add(f);p.targets.get(k).families.add(f);}
 };
 for(const q of queue){const f=q.family==='category'?['identity','category']:q.family==='recipe'?['identity','recipe','acquisition']:q.family==='join'?['identity','acquisition','join']:q.family==='artwork'?['identity','artwork']:[];if(f.length)add(q.sourceHint,{kind:'evidence',requestId:q.id,fingerprint:q.fingerprint},f,q.priority);}
 for(const q of classQueue){assert.ok(['identity','artwork','class-skills','class-roles'].includes(q.family));assert.equal(q.productionEligible,false);add(q.sourceHint,{kind:'class-evidence',requestId:q.id,fingerprint:q.fingerprint,name:q.name},['identity',q.family],q.priority);}
 for(const [i,[key,v]] of db.items.entries())add(v.slug,{kind:'item',index:i,key,name:v.name},['identity','category','artwork','seasonal'],v.type==='Class'||v.type==='Classes'?2:6);
 for(const [i,[key,v]] of db.acquisition.entries()){add(v.wiki,{kind:'acquisition',index:i,key,name:v.name},['identity','category','recipe','acquisition','artwork','seasonal'],5);for(const [j,m] of (v.methods||[]).entries())add(m.url,{kind:'method',index:i,methodIndex:j,key,name:v.name},['acquisition','join'],5);}
 return [...pages.values()].map(p=>({source:p.source,priority:p.priority,families:[...p.families].sort(),targets:[...p.targets.values()].map(t=>({...t,families:[...t.families].sort()}))})).sort((a,b)=>a.priority-b.priority||a.source.localeCompare(b.source));
}
function config(c){assert.equal(c.schema,1);assert.equal(c.mode,'simulation');for(const k of ['maxCallsPerRun','maxPagesPerRun','minIntervalMs','initialPages'])assert.ok(Number.isSafeInteger(c[k])&&c[k]>0);assert.ok(c.initialPages<=c.maxPagesPerRun&&c.maxPagesPerRun<=1000&&c.maxCallsPerRun<=2000&&c.minIntervalMs>=100);return c;}
function makeState(c){config(c);return {schema:1,target:c.initialPages,cache:{},notBefore:0,healthyRuns:0};}
function validate(s,c){assert.equal(s.schema,1);assert.ok(Number.isSafeInteger(s.target)&&s.target>=1&&s.target<=c.maxPagesPerRun);assert.ok(Number.isSafeInteger(s.notBefore)&&s.notBefore>=0);assert.ok(Number.isSafeInteger(s.healthyRuns)&&s.healthyRuns>=0&&s.healthyRuns<=2);assert.ok(s.cache&&typeof s.cache==='object'&&!Array.isArray(s.cache));for(const [url,e] of Object.entries(s.cache)){assert.equal(wiki(url),url);assert.ok(typeof e.revision==='string'&&e.revision.length>0);assert.equal(e.digest,hash(e.observation));}return s;}
async function run(c,previous,pages,transport,clock){
 config(c);const s=JSON.parse(JSON.stringify(validate(previous,c))),stats={calls:0,pages:0,cacheHits:0,observations:0,deferred:0,errors:0,status:'complete'},out=[];
 assert.ok(transport&&transport.simulation===true); // real transport intentionally unsupported
 let last=-Infinity,slow=false;
 const call=async(fn,...args)=>{assert.ok(stats.calls<c.maxCallsPerRun);const delay=Math.max(0,last+c.minIntervalMs-clock.now());if(delay)await clock.sleep(delay);last=clock.now();stats.calls++;const r=await fn(...args);if(clock.now()-last>2000)slow=true;return r;};
 const stop=(r)=>{stats.errors++;stats.status=r.status===429?'rate-limited':r.status===401||r.status===403?'access-denied':'service-error';s.target=Math.max(1,Math.floor(s.target/2));s.healthyRuns=0;s.notBefore=clock.now()+Math.max(60000,Number.isSafeInteger(r.retryAfterMs)&&r.retryAfterMs>=0?r.retryAfterMs:0);};
 if(clock.now()<s.notBefore)return {state:s,stats:{...stats,status:'cooldown',deferred:pages.length},out};
 const seen=new Set();for(const p of pages){assert.equal(wiki(p.source),p.source);assert.ok(!seen.has(p.source));seen.add(p.source);}
 // Rotate past completed sources, but periodically recheck revisions in later runs.
 const ordered=[...pages.filter(p=>!s.cache[p.source]),...pages.filter(p=>s.cache[p.source])].slice(0,s.target);
 for(let i=0;i<ordered.length;i+=10){
  if(stats.calls>=c.maxCallsPerRun)break;
  const batch=ordered.slice(i,i+10),meta=await call(transport.meta.bind(transport),batch.map(p=>p.source));
  if(meta.status!==200){stop(meta);break;}
  for(const p of batch){
   const rev=meta.revisions?.[p.source];if(typeof rev!=='string'||!rev){stats.errors++;continue;}
   const cached=s.cache[p.source];
   if(cached?.revision===rev){stats.pages++;stats.cacheHits++;out.push({source:p.source,revision:rev,digest:cached.digest,families:p.families,targets:p.targets,observation:cached.observation});continue;}
   if(stats.calls>=c.maxCallsPerRun)break;
   const res=await call(transport.page.bind(transport),p.source,rev);
   if(res.status!==200){stop(res);break;}
   if(res.revision!==rev||typeof res.content!=='string'||res.content.length>1000000){stats.errors++;continue;}
   // Shared normalized input for all downstream consumers; not parsed or verified game facts.
   const observation={contentHash:hash(res.content),characters:res.content.length,scope:'synthetic-fixture-only'};
   const entry={revision:rev,observation,digest:hash(observation)};s.cache[p.source]=entry;
   stats.pages++;stats.observations++;out.push({source:p.source,revision:rev,digest:entry.digest,families:p.families,targets:p.targets,observation});
  }
  if(stats.status!=='complete')break;
 }
 stats.deferred=pages.length-stats.pages;
 if(stats.status==='complete'){if(slow||stats.errors){s.target=Math.max(1,Math.floor(s.target/2));s.healthyRuns=0;}else if(stats.pages===s.target){s.healthyRuns++;if(s.healthyRuns===3){s.target=Math.min(c.maxPagesPerRun,s.target+Math.max(1,Math.floor(s.target/4)));s.healthyRuns=0;}}}
 return {state:validate(s,c),stats,out};
}
async function selftest(){
 const src='https://aqwwiki.wikidot.com/example',db={items:[['a',{name:'A',type:'Class',slug:src}]],acquisition:[['a',{name:'A',wiki:src,methods:[{url:src}]}]]},pages=plan(db);
 assert.equal(pages.length,1);assert.equal(pages[0].targets.length,3);assert.deepEqual(pages[0].families,[...FAMILIES].sort());
 const cp=plan(db,[],[{id:'c',fingerprint:'f',name:'A',sourceHint:src,family:'class-skills',priority:2,productionEligible:false}]);assert.equal(cp.length,1);assert.equal(cp[0].targets.filter(t=>t.kind==='class-evidence').length,1);assert.ok(cp[0].families.includes('class-skills'));
 const c={schema:1,mode:'simulation',initialPages:1,maxPagesPerRun:10,maxCallsPerRun:10,minIntervalMs:100};let now=1000,rev='r1',code=200;const times=[],clock={now:()=>now,sleep:async n=>{now+=n}},transport={simulation:true,meta:async urls=>{times.push(now);return {status:code,revisions:Object.fromEntries(urls.map(u=>[u,rev])),retryAfterMs:120000}},page:async()=>{times.push(now);return {status:200,revision:rev,content:'fixture'}}};
 let a=await run(c,makeState(c),pages,transport,clock);assert.equal(a.stats.calls,2);assert.equal(a.stats.observations,1);assert.ok(times[1]-times[0]>=100);let b=await run(c,a.state,pages,transport,clock);assert.equal(b.stats.calls,1);assert.equal(b.stats.cacheHits,1);let d=await run(c,b.state,pages,transport,clock);assert.equal(d.state.target,2);rev='r2';d=await run(c,d.state,pages,transport,clock);assert.equal(d.stats.observations,1);code=429;d=await run(c,d.state,pages,transport,clock);assert.equal(d.stats.status,'rate-limited');assert.equal(d.state.target,1);assert.equal((await run(c,d.state,pages,transport,clock)).stats.calls,0);
 await assert.rejects(run(c,makeState(c),pages,{...transport,simulation:false},clock));const limited={...c,maxCallsPerRun:1};code=200;assert.equal((await run(limited,makeState(limited),pages,transport,clock)).stats.calls,1);assert.throws(()=>validate({...a.state,cache:{[src]:{...a.state.cache[src],digest:'bad'}}},c));
 console.log('Adaptive audit fixtures passed: dedup, fan-out, pacing, budget, cache, revision, growth, 429 and integrity');
}
async function main(){if(process.argv[2]==='--test')return selftest();const [requests,out]=process.argv.slice(2);assert.ok(requests&&out);const dir=path.resolve(out);assert.ok(dir.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(dir));const db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'),'utf8')),queue=JSON.parse(fs.readFileSync(requests,'utf8')).queue,classReport=require('./class_data_engine.cjs').inspect(db),pages=plan(db,queue,classReport.requests),classCoverage=require('./class_data_engine.cjs').verifyRouting(classReport,pages),counts={};for(const p of pages)for(const f of p.families)counts[f]=(counts[f]||0)+1;const targets=pages.reduce((n,p)=>n+p.targets.length,0),summary={schema:1,mode:'offline-plan',uniquePages:pages.length,targetLinks:targets,sharedPageTargetsSaved:targets-pages.length,multiFamilyPages:pages.filter(p=>p.families.length>1).length,classCoverage,evidenceRequests:queue.length,evidencePages:pages.filter(p=>p.targets.some(t=>t.kind==='evidence')).length,familyPageCounts:counts,externalCalls:0,productionApplied:0,scope:'Local URL grouping only; target links are not measured API calls or verified game facts'};fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(summary,null,2)+'\n');fs.writeFileSync(path.join(dir,'plan.json'),JSON.stringify(pages,null,2)+'\n');fs.writeFileSync(path.join(dir,'class-evidence.json'),JSON.stringify(classReport,null,2)+'\n');console.log('ADAPTIVE_AUDIT '+JSON.stringify(summary));}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});module.exports={plan,config,makeState,validate,run};
