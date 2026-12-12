#!/usr/bin/env node
'use strict';
// Only explicit, current, reviewed Wiki observations can enter isolated candidate validation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),memory=require('./repair_engine_e3.cjs'),audit=require('./autonomous_catalog_audit.cjs'),resolver=require('./audit_wishlist_resolver.cjs'),d1=require('./repair_engine_phase_d.cjs'),gate=require('./verify_recipe_release.cjs');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const validIngredients=a=>Array.isArray(a)&&a.length>0&&a.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].trim()&&Number.isSafeInteger(x[1])&&x[1]>0)&&new Set(a.map(x=>x[0])).size===a.length;
function plan(db,queue,m,registry){
 memory.validate(m);assert.equal(registry.schema,1);assert.ok(Array.isArray(registry.reviews)&&registry.reviews.length<=100);
 const ids=new Set(),qs=new Map(queue.map(q=>[q.id,q])),obs=new Map(m.entries.map(e=>[e.id,e])),active=new Map(),out=[];
 for(const x of m.entries.filter(e=>e.status==='ready-for-human-review')){const k=x.observation.requestId;if(!active.has(k))active.set(k,[]);active.get(k).push(x);}
 for(const r of registry.reviews){
  assert.ok(!ids.has(r.requestId),'Duplicate review target');ids.add(r.requestId);
  const q=qs.get(r.requestId),e=obs.get(r.observationId),o=e?.observation,claim=o?.claim,rec=q&&db.acquisition[q.target.index],name=q?.name;
  let reason=null,field=null,after=null;
  if(!q||q.fingerprint!==r.fingerprint||e?.status!=='ready-for-human-review'||o.requestId!==q.id||o.fingerprint!==q.fingerprint)reason='stale-or-inactive-review';
  else if(r.decision!=='approved-for-isolated-validation'||typeof r.reviewer!=='string'||!r.reviewer.trim()||typeof r.note!=='string'||!r.note.trim()||r.reviewer.length>100||r.note.length>1000)reason='missing-explicit-review';
  else if(o.sourceId!=='aqw-wiki'||o.sourceUrl!==q.target.source)reason='exact-primary-source-required';
  else if(!claim||claim.family!==q.family||claim.name!==name||claim.source!==q.target.source)reason='claim-identity-mismatch';
  else if((active.get(q.id)||[]).some(x=>!eq(x.observation.claim,claim)))reason='conflicting-or-unstructured-observations';
  else if(!['category','recipe'].includes(q.family))reason='rule-not-supported';
  else if(!rec||rec[0]!==q.target.key||rec[1].name!==name||!eq(rec,q.context.record)||db.acquisition.filter(p=>p[0]===rec[0]||p[1].name===name||p[1].wiki===rec[1].wiki).length!==1)reason='catalog-identity-conflict';
  else if(q.family==='category'){
   field='type';after=claim.value;
   if(audit.canonical(rec[1].type)||!audit.canonical(after)||audit.canonical(after)!==after)reason='not-unknown-to-canonical-category';
   else if(db.items.some(p=>p[0]===rec[0]&&(p[1].name!==name||p[1].slug!==rec[1].wiki||audit.canonical(p[1].type)!==after)))reason='metadata-conflict';
  }else{
   field='ingredients';after=claim.ingredients;const v=rec[1],routes=v.methods||[];
   if(routes.length!==1||!['Merge','Merge/Shop'].includes(routes[0].type)||v.questRoutes?.length||v.cleanupMergeRoutes?.length||claim.routeTitle!==routes[0].title||claim.routeSource!==routes[0].url||!validIngredients(v.ingredients)||!validIngredients(after)||!eq(v.ingredients.map(x=>x[0]),after.map(x=>x[0]))||after.some(x=>db.items.filter(p=>p[1].name===x[0]).length!==1))reason='recipe-route-or-material-ambiguity';
  }
  if(!reason&&eq(rec[1][field],after))reason='no-change';
  out.push({requestId:r.requestId,observationId:r.observationId,index:q?.target.index??null,name:name??null,field,before:field?rec?.[1]?.[field]:null,after,recordHash:rec?hash(rec):null,status:reason?'blocked':'eligible',reason});
 }
 return out;
}
function apply(db,rows){const next=clone(db),undo=[],seen=new Set();for(const r of rows.filter(x=>x.status==='eligible')){assert.ok(!seen.has(r.index));seen.add(r.index);assert.ok(['type','ingredients'].includes(r.field));const p=next.acquisition[r.index];assert.equal(hash(p),r.recordHash);assert.deepEqual(p[1][r.field],r.before);const previous=clone(p);p[1][r.field]=clone(r.after);undo.push({index:r.index,previous,afterHash:hash(p)});}const restored=clone(next);for(const u of undo){assert.equal(hash(restored.acquisition[u.index]),u.afterHash);restored.acquisition[u.index]=u.previous;}assert.deepEqual(restored,db);return {next,undo};}
function selftest(){
 const src='https://aqwwiki.wikidot.com/example',record=['x',{name:'X',wiki:src,type:'Other'}],db={items:[],acquisition:[record],locations:[]},q={id:'a'.repeat(64),fingerprint:'b'.repeat(64),family:'category',name:'X',target:{index:0,key:'x',source:src},context:{record}},o={requestId:q.id,fingerprint:q.fingerprint,sourceId:'aqw-wiki',sourceUrl:src,method:'manual-source-review',observedOn:'2026-12-11',observation:'fixture',permissionBasis:'fixture',provenance:'fixture',claim:{family:'category',name:'X',source:src,value:'Sword'}},m=memory.reconcile(null,[q],{schema:1,submissions:[o]}),r={requestId:q.id,fingerprint:q.fingerprint,observationId:m.entries[0].id,decision:'approved-for-isolated-validation',reviewer:'fixture',note:'fixture'};
 const rows=plan(db,[q],m,{schema:1,reviews:[r]});assert.equal(rows[0].status,'eligible');assert.equal(apply(db,rows).next.acquisition[0][1].type,'Sword');assert.equal(plan(db,[q],m,{schema:1,reviews:[{...r,fingerprint:'c'.repeat(64)}]})[0].status,'blocked');
 const conflict=memory.reconcile(null,[q],{schema:1,submissions:[o,{...o,observation:'other',claim:{...o.claim,value:'Axe'}}]});assert.equal(plan(db,[q],conflict,{schema:1,reviews:[r]})[0].status,'blocked');console.log('E4 explicit review, exact identity, conflict and rollback fixtures passed');
}
function main(){if(process.argv[2]==='--test')return selftest();const [req,mem,out]=process.argv.slice(2);assert.ok(req&&mem&&out);const target=path.resolve(out);assert.ok(target.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(target));const db=read(path.join(root,'data/companion_database.json')),queue=read(req).queue,manifest=read(path.join(root,'data/repair_evidence_submissions.json')),m=memory.reconcile(read(mem),queue,manifest),rows=plan(db,queue,m,read(path.join(root,'data/repair_evidence_reviews.json'))),before=resolver.audit(db),checkpoint=read(path.join(root,'data/recipe_release_checkpoint.json')),build=read(path.join(root,'data/build_report.json')),sources=read(path.join(root,'data/source_manifest.json'));gate.verify(before,checkpoint,build,sources);const {next,undo}=apply(db,rows);let status='no-eligible-proposals',validated=null,after=before,impact=null;
 if(undo.length){after=resolver.audit(next);try{impact=require('./dependency_impact_gate.cjs').inspect(db,next,rows.filter(r=>r.status==='eligible'));validated=d1.validate(before,after,checkpoint,build,sources);status='isolated-validated';}catch(e){if(e.code!=='ERR_ASSERTION')throw e;status='blocked-by-regression-gate';}}
 fs.mkdirSync(target,{recursive:true});if(validated){fs.mkdirSync(path.join(target,'data'));for(const [p,v] of [['companion_database.json',next],['build_report.json',validated.build],['recipe_release_checkpoint.json',validated.checkpoint]])fs.writeFileSync(path.join(target,'data',p),JSON.stringify(v,null,2)+'\n');fs.writeFileSync(path.join(target,'undo.json'),JSON.stringify(undo,null,2)+'\n');}
 const summary={schema:1,status,reviewed:rows.length,eligible:undo.length,candidateChanges:validated?undo.length:0,productionApplied:0,impact,beforeCatalogHash:before.catalogHash,afterCatalogHash:validated?after.catalogHash:before.catalogHash,rows};fs.writeFileSync(path.join(target,'report.json'),JSON.stringify(summary,null,2)+'\n');console.log('REPAIR_E4 '+JSON.stringify({...summary,rows:undefined}));}
if(require.main===module)main();module.exports={plan,apply};
