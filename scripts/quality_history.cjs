#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const hex=/^[a-f0-9]{40}$/,hash=/^[a-f0-9]{64}$/,integer=n=>Number.isSafeInteger(n)&&n>=0;
function snapshot(s,runId,at){
 assert.match(s.baseSha,hex);assert.match(s.catalogHash,hash);assert.ok(/^\d+$/.test(runId));assert.ok(Number.isFinite(Date.parse(at)));
 const a=s.adaptive;assert.ok(a&&a.baseSha===s.baseSha&&a.catalogHash===s.catalogHash&&a.liveAccessEnabled===false);
 const metrics={checks:s.audit.scanned,totalChecks:s.audit.total,requests:s.evidence.total,routed:a.routedRequests,unrouted:a.unroutedRequests,missingArt:s.artwork.counts['missing-exact-reference']||0,identityReview:s.artwork.counts['identity-review']||0,seasonalUnassigned:s.seasonal.knownSeasonalMetadata-s.seasonal.assignedToSeedMaps,externalCalls:a.externalCalls,productionApplied:a.productionApplied};
 assert.ok(Object.values(metrics).every(integer));assert.equal(metrics.routed+metrics.unrouted,metrics.requests);assert.equal(metrics.externalCalls,0);assert.equal(metrics.productionApplied,0);
 return {runId,at:new Date(at).toISOString(),baseSha:s.baseSha,catalogHash:s.catalogHash,metrics};
}
function history(old,row){assert.equal(old.schema,1);assert.ok(Array.isArray(old.runs)&&old.runs.length<=120);for(const r of old.runs){assert.match(r.baseSha,hex);assert.match(r.catalogHash,hash);assert.ok(/^\d+$/.test(r.runId)&&Number.isFinite(Date.parse(r.at)));assert.ok(Object.values(r.metrics).every(integer));}const runs=old.runs.filter(r=>r.runId!==row.runId);runs.push(row);runs.sort((a,b)=>a.at.localeCompare(b.at)||a.runId.localeCompare(b.runId));return {schema:1,runs:runs.slice(-120)};}
function selftest(){const s={baseSha:'a'.repeat(40),catalogHash:'b'.repeat(64),audit:{scanned:9,total:10},evidence:{total:3},artwork:{counts:{'missing-exact-reference':4}},seasonal:{knownSeasonalMetadata:5,assignedToSeedMaps:2}};s.adaptive={baseSha:s.baseSha,catalogHash:s.catalogHash,liveAccessEnabled:false,routedRequests:2,unroutedRequests:1,externalCalls:0,productionApplied:0};const r=snapshot(s,'123','2026-12-11T12:00:00Z'),h=history({schema:1,runs:[]},r);assert.deepEqual(history(h,r),h);assert.throws(()=>snapshot({...s,adaptive:{...s.adaptive,externalCalls:1}},'123',r.at));console.log('QUALITY_HISTORY fixtures passed');}
function main(){if(process.argv[2]==='--test')return selftest();const [summary,output,run,at]=process.argv.slice(2);assert.ok(summary&&output&&run&&at);const row=snapshot(JSON.parse(fs.readFileSync(summary)),run,at),old=fs.existsSync(output)?JSON.parse(fs.readFileSync(output)):{schema:1,runs:[]},next=history(old,row);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.tmp',JSON.stringify(next,null,2)+'\n');fs.renameSync(output+'.tmp',output);console.log('QUALITY_HISTORY '+JSON.stringify({runs:next.runs.length,latest:next.runs.at(-1)}));}
if(require.main===module)main();module.exports={snapshot,history};
