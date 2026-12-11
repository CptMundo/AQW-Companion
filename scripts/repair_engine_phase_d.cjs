#!/usr/bin/env node
'use strict';
// Phase D1: new rule in isolated review mode, never publish or alter tracked files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const resolver=require('./audit_wishlist_resolver.cjs'),gate=require('./verify_recipe_release.cjs'),planner=require('./repair_engine_v2.cjs'),{wiki}=require('../js/wishlist-collections.js');
const root=path.resolve(__dirname,'..'),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'),clone=v=>JSON.parse(JSON.stringify(v)),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const RULE=Object.freeze({id:'acquisition.exact-duplicate-method',version:1,scope:'Exact duplicate drop/shop listing within one unambiguous acquisition record; not quest steps or ingredients'});
const norm=x=>String(x??'').normalize('NFC').trim().toLowerCase();
function plan(db,budget=100){
 assert.ok(Number.isSafeInteger(budget)&&budget>=1&&budget<=100);
 const counts=new Map(),inc=k=>counts.set(k,(counts.get(k)||0)+1);
 for(const [k,v] of db.acquisition){inc('key:'+k);inc('name:'+norm(v.name));}
 const meta=new Map(db.items),ledger=[];let used=0;
 for(const [i,pair] of db.acquisition.entries()){
  const [key,v]=pair,methods=v.methods;if(!Array.isArray(methods))continue;
  const seen=new Set(),indices=[],reasons=[];
  for(const [j,m] of methods.entries()){
   if(!m||typeof m!=='object'||Array.isArray(m))continue;
   const bytes=JSON.stringify(m);if(!seen.has(bytes)){seen.add(bytes);continue;}
   // Identical quest/merge or ingredient rows might encode repeated consumption.
   if(!/^(drop|shop)$/i.test(String(m.type))||!wiki(m.url)||typeof m.title!=='string'||!m.title.trim())reasons.push('unsupported-or-unverified-method');else indices.push(j);
  }
  if(!indices.length&&!reasons.length)continue;
  let reason=null;
  if(!key||!v.name||!wiki(v.wiki)||counts.get('key:'+key)!==1||counts.get('name:'+norm(v.name))!==1)reason='ambiguous-acquisition-identity';
  else if(meta.has(key)&&(meta.get(key).name!==v.name||meta.get(key).type!==v.type||wiki(meta.get(key).slug)!==wiki(v.wiki)))reason='metadata-identity-conflict';
  else if(reasons.length)reason=reasons[0];
  else if(used+indices.length>budget)reason='batch-budget';
  if(!reason)used+=indices.length;
  ledger.push({rule:RULE.id,version:RULE.version,index:i,key,name:v.name,source:wiki(v.wiki),beforeHash:hash(pair),removeIndices:indices,status:reason?'blocked':'eligible-proposal',reason:reason||'byte-identical listing in same unique acquisition record'});
 }
 return {rule:RULE,counts:{records:ledger.length,eligible:ledger.filter(x=>x.status==='eligible-proposal').length,blocked:ledger.filter(x=>x.status==='blocked').length,duplicateListings:used},ledger};
}
function apply(db,proposal,budget=100){
 assert.deepEqual(proposal,plan(db,budget),'Stale or forged proposal');
 const candidate=clone(db),undo=[];
 for(const r of proposal.ledger.filter(x=>x.status==='eligible-proposal')){
  const pair=candidate.acquisition[r.index];assert.equal(hash(pair),r.beforeHash);
  const previous=clone(pair),remove=new Set(r.removeIndices);pair[1].methods=pair[1].methods.filter((_,i)=>!remove.has(i));
  undo.push({index:r.index,previous,afterHash:hash(pair)});
 }
 assert.deepEqual(rollback(candidate,undo),db);return {candidate,undo};
}
function rollback(db,undo){const restored=clone(db);for(const u of undo){assert.equal(hash(restored.acquisition[u.index]),u.afterHash);restored.acquisition[u.index]=clone(u.previous);}return restored;}
function reviewGroups(findings){
 const groups=new Map();
 for(const f of findings){
  const signals=new Set(f.findings);
  for(const signal of signals){
   let family=null;
   if(/ingredient|quantity|recipe|route-source/.test(signal))family='recipes';
   else if(/art-reference|art-identity|art-url|art-source|art-metadata/.test(signal))family='artwork';
   else if(/join/.test(signal))family='joins';
   else if(/category|identity|collision/.test(signal))family='identity';
   if(!family)continue;
   const k=family+':'+f.domain+':'+signal;if(!groups.has(k))groups.set(k,{family,domain:f.domain,signal,count:0,samples:[]});const g=groups.get(k);g.count++;if(g.samples.length<3)g.samples.push({name:f.name,source:f.source});
  }
 }
 return [...groups.values()].sort((a,b)=>b.count-a.count||a.signal.localeCompare(b.signal));
}
function validate(before,after,checkpoint,build,manifest){
 gate.verify(before,checkpoint,build,manifest);
 // Preserve the entire resolver report except catalog digest; do not normalize away behavior changes.
 const {catalogHash:oldHash,...old}=before,{catalogHash:newHash,...next}=after;
 assert.deepEqual(clone(next),clone(old),'Structural or resolver behavior changed');
 const c={...checkpoint,catalogHash:newHash},b={...build,sha256:newHash};
 gate.verify(after,c,b,manifest);return {checkpoint:c,build:b};
}
function selftest(){
 const url='https://aqwwiki.wikidot.com/example',m={type:'Drop',title:'Example',url},db={items:[],acquisition:[['example',{name:'Example',type:'Sword',wiki:url,methods:[m,{...m}]}]]};
 const p=plan(db);assert.equal(p.counts.duplicateListings,1);const a=apply(db,p);assert.equal(a.candidate.acquisition[0][1].methods.length,1);assert.deepEqual(rollback(a.candidate,a.undo),db);assert.equal(plan(a.candidate).counts.eligible,0);
 const bad=clone(p);bad.ledger[0].removeIndices=[0];assert.throws(()=>apply(db,bad));
 const quest=clone(db);quest.acquisition[0][1].methods.forEach(v=>v.type='Quest');assert.equal(plan(quest).counts.eligible,0);
 const changed=clone(db);changed.acquisition[0][1].methods[1].title='Different';assert.equal(plan(changed).counts.eligible,0);
 const ambiguous=clone(db);ambiguous.acquisition.push(['other',clone(db.acquisition[0][1])]);assert.equal(plan(ambiguous).counts.eligible,0);
 assert.throws(()=>plan(db,101));
 console.log('Phase D1 exact-duplicate method, stale plan, rollback, idempotence and ambiguity fixtures passed');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const [state,out]=process.argv.slice(2);assert.ok(state&&out);
 const target=path.resolve(out);assert.ok(target.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(target));
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const db=read(path.join(root,'data/companion_database.json')),before=resolver.audit(db),{summary,findings}=planner.loadState(state,sha,before.catalogHash);
 const checkpoint=read(path.join(root,'data/recipe_release_checkpoint.json')),build=read(path.join(root,'data/build_report.json')),manifest=read(path.join(root,'data/source_manifest.json'));
 gate.verify(before,checkpoint,build,manifest);
 const proposal=plan(db),{candidate,undo}=apply(db,proposal);
 const result={schema:1,baseSha:sha,auditSignature:summary.signature,beforeCatalogHash:before.catalogHash,proposal,reviewGroups:reviewGroups(findings),scope:'Local duplicate-listing rule and offline review signals; no independent game evidence or production changes',candidateStatus:'no-eligible-proposals',candidateChanges:0,productionApplied:0};
 fs.mkdirSync(target,{recursive:true});
 if(undo.length){
  const after=resolver.audit(candidate);
  let validated=null;
  try{validated=validate(before,after,checkpoint,build,manifest);}catch(e){if(e.code!=='ERR_ASSERTION')throw e;result.candidateStatus='blocked-by-regression-gate';result.blockReason=e.message.split('\n')[0].slice(0,240);}
  if(validated){
   result.candidateStatus='isolated-candidate-validated';result.candidateChanges=proposal.counts.duplicateListings;result.afterCatalogHash=after.catalogHash;result.rollbackVerified=true;
   fs.mkdirSync(path.join(target,'data'));
   for(const [p,v] of [['companion_database.json',candidate],['recipe_release_checkpoint.json',validated.checkpoint],['build_report.json',validated.build]])fs.writeFileSync(path.join(target,'data',p),JSON.stringify(v,null,p==='companion_database.json'?undefined:2)+'\n',{flag:'wx'});
   fs.writeFileSync(path.join(target,'undo.json'),JSON.stringify(undo,null,2)+'\n',{flag:'wx'});
  }
 }
 fs.writeFileSync(path.join(target,'report.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 console.log('REPAIR_PHASE_D1 '+JSON.stringify({counts:proposal.counts,candidateStatus:result.candidateStatus,candidateChanges:result.candidateChanges,reviewGroups:result.reviewGroups.length,productionApplied:0}));
}
if(require.main===module)main();
module.exports={plan,apply,rollback,reviewGroups,validate};
