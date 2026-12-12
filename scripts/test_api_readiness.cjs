#!/usr/bin/env node
'use strict';
// Offline synthetic contract tests. No credentials, endpoints, or real observations.
const assert=require('node:assert/strict'),e2=require('./repair_engine_e2.cjs'),e3=require('./repair_engine_e3.cjs'),e4=require('./repair_engine_e4.cjs'),v2=require('./adaptive_audit_v2.cjs'),v3=require('./adaptive_audit_v3.cjs');
const url=s=>'https://aqwwiki.wikidot.com/'+s,src=url('fixture-sword'),route=url('fixture-shop');
function fixture(modify=()=>{}){
 const db={items:[['ore',{name:'Ore',slug:url('ore'),type:'Misc'}]],acquisition:[['sword',{name:'Fixture Sword',wiki:src,type:'Sword',ingredients:[['Ore',2]],methods:[{type:'Merge',title:'Fixture shop',url:route}]}]],locations:[]};modify(db);
 const q={id:'a'.repeat(64),fingerprint:'b'.repeat(64),family:'recipe',name:'Fixture Sword',sourceHint:src,target:{index:0,key:'sword',source:src},context:{record:db.acquisition[0]}};
 const o={requestId:q.id,fingerprint:q.fingerprint,sourceId:'aqw-wiki',sourceUrl:src,method:'manual-source-review',observedOn:'2026-12-11',observation:'Synthetic test only',permissionBasis:'Synthetic fixture, no external access',provenance:'Synthetic fixture',claim:{family:'recipe',name:q.name,source:src,routeTitle:'Fixture shop',routeSource:route,ingredients:[['Ore',3]]}};
 const run=(obs=[o],review={})=>{const m=e3.reconcile(null,[q],{schema:1,submissions:obs}),r={requestId:q.id,fingerprint:q.fingerprint,observationId:e3.observationId(obs[0]),decision:'approved-for-isolated-validation',reviewer:'fixture',note:'synthetic test only',...review};return {m,rows:e4.plan(db,[q],m,{schema:1,reviews:[r]})};};
 return {db,q,o,run};
}
function recipes(){
 const f=fixture(),r=f.run();assert.equal(r.rows[0].status,'eligible');const {next,undo}=e4.apply(f.db,r.rows);assert.deepEqual(next.acquisition[0][1].ingredients,[['Ore',3]]);assert.equal(undo.length,1);assert.deepEqual(f.db.acquisition[0][1].ingredients,[['Ore',2]]);
 for(const mutate of [d=>d.acquisition[0][1].methods.push({type:'Merge',title:'Alternate',url:url('alternate')}),d=>d.acquisition[0][1].questRoutes=[{quest:'Alternate',source:url('alternate')}],d=>d.acquisition[0][1].cleanupMergeRoutes=[{}],d=>d.items.push(['ore2',{name:'Ore',slug:url('ore-2')}])]){
  assert.equal(fixture(mutate).run().rows[0].reason,'recipe-route-or-material-ambiguity');
 }
 assert.equal(fixture(d=>d.acquisition.push(['other',{name:'Fixture Sword',wiki:url('other')}])).run().rows[0].reason,'catalog-identity-conflict');
 for(const claim of [{routeTitle:'Other'},{routeSource:url('other')},{ingredients:[['Ore',0]]},{ingredients:[['Ore',3],['Ore',4]]},{ingredients:[['Other',3]]}]){
  assert.equal(f.run([{...f.o,claim:{...f.o.claim,...claim}}]).rows[0].reason,'recipe-route-or-material-ambiguity');
 }
 assert.equal(f.run([f.o,{...f.o,observation:'conflict',claim:{...f.o.claim,ingredients:[['Ore',4]]}}]).rows[0].reason,'conflicting-or-unstructured-observations');
 assert.equal(f.run([f.o],{fingerprint:'c'.repeat(64)}).rows[0].reason,'stale-or-inactive-review');
 assert.equal(f.run([{...f.o,method:'api'}]).m.counts.active,0);
 assert.equal(f.run([{...f.o,sourceUrl:url('different')}]).rows[0].reason,'exact-primary-source-required');
 assert.equal(e2.check('aqw-wiki',src,'automated-api','recipe').reason,'collection-method-not-approved');
}
async function simulation(){
 const c={...v2.DEFAULT,initialPages:1,maxPages:1},f=fixture(),p={source:src,priority:1,families:['recipe'],targets:[{kind:'evidence',requestId:f.q.id,fingerprint:f.q.fingerprint,families:['recipe']}]};
 let now=100000000,reads=0;const clock={now:()=>now,sleep:async n=>{now+=n;}};
 const make=code=>({simulation:true,meta:async()=>({status:code,retryAfterMs:120000,revisions:{[src]:'r1'}}),page:async()=>{reads++;return {status:200,revision:'r1',content:'**Name:** Fixture Sword\n**Recipe:** Ore: 3'};}});
 for(const [code,status] of [[401,'access-denied'],[403,'access-denied'],[429,'rate-limited'],[503,'service-error']]){
  const a=await v2.run(c,v2.fresh(c),[p],make(code),clock,()=>{});assert.equal(a.stats.status,status);assert.equal(a.stats.externalCalls,0);assert.equal(a.out.length,0);const again=await v2.run(c,a.state,[p],make(200),clock,()=>{});assert.equal(again.stats.calls,0);
 }
 assert.equal(reads,0);await assert.rejects(v2.run(c,v2.fresh(c),[p],{...make(200),simulation:false},clock,()=>{}));
 const a=await v2.run(c,v2.fresh(c),[p],make(200),clock,()=>{}),rows=v3.distribute(p,v3.parse(a.out[0]),[f.q]);assert.equal(rows[0].status,'synthetic-review-lead');assert.equal(rows[0].productionEligible,false);assert.equal(rows[0].independentlyVerified,false);
 const content=a.out[0].content+'\n[[include alternative-recipe]]',parsed=v3.parse({...a.out[0],content,digest:v2.hash(content)});assert.equal(v3.distribute(p,parsed,[f.q])[0].status,'blocked');
 // A synthetic claim cannot enter the E3/E4 production path through the API method.
 assert.equal(f.run([{...f.o,method:'simulation'}]).m.counts.active,0);
}
(async()=>{recipes();await simulation();console.log('API readiness synthetic fixtures passed: alternatives, identity, provenance, review, transport failures, cooldown, simulation isolation');})().catch(e=>{console.error(e);process.exitCode=1;});
