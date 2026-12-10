#!/usr/bin/env node
'use strict';
// Read-only release regression gate. Explicitly reviewed checkpoint changes are required
// when data or reviewed identities change. This is NOT live game certification.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const reviewed=new Set(['direct-source-match','method-source-reviewed','non-item-source-reviewed']);
const signals=new Set(['known-ingredients-not-in-checklist','checklist-differs-from-all-catalog-candidates','resolver-error']);
const identity=row=>JSON.stringify([row.name,row.type,row.status]);
function verify(report,checkpoint,build,manifest){
 assert.equal(checkpoint.schemaVersion,1,'Unsupported checkpoint schema');
 assert.equal(report.schemaVersion,1,'Unsupported audit schema');
 assert.equal(report.catalogHash,checkpoint.catalogHash,'Catalog changed: independently review and update checkpoint');
 assert.equal(report.catalogHash,build.sha256,'Catalog/report hash mismatch');
 assert.equal(report.metrics.generatedAt,build.generatedAt,'Catalog/report generation date mismatch');
 for(const [key,metric] of [['items','publicItemRecords'],['acquisition','publicAcquisitionRecords'],['locations','publicLocationRecords']])
  assert.equal(report.metrics[metric],build[key].current,'Build count mismatch: '+key);
 assert.equal(manifest.source,'R41CY/AQWikiTools','Unexpected upstream source');
 assert.equal(manifest.branch,'main','Unexpected upstream branch');
 assert.ok(typeof manifest.baseline==='string'&&manifest.baseline.includes('not verified against live upstream commit'),'Source limitations must remain explicit');
 for(const name of ['WikiItems.json','Classes.json','locations.json','merge_shops.json','quests.json']){
  const entry=manifest.files[name];
  assert.ok(entry&&/^[a-f0-9]{64}$/.test(entry.sha256)&&Number.isSafeInteger(entry.bytes)&&entry.bytes>0&&Number.isSafeInteger(entry.topLevelEntries)&&entry.topLevelEntries>0,'Invalid source metadata: '+name);
 }
 for(const name of ['WikiItems.json','Classes.json','locations.json'])
  assert.equal(manifest.files[name].topLevelEntries,build.stats[name],'Source/build count mismatch: '+name);
 assert.equal(report.total,checkpoint.total,'Audit total changed');
 assert.equal(report.queue.length,report.total,'Audit queue length mismatch');
 const counts={},identities=new Set();
 for(const row of report.queue){
  const key=JSON.stringify([row.name,row.type]);
  assert.ok(!identities.has(key),'Duplicate audit identity: '+key);
  identities.add(key);
  assert.ok(Object.hasOwn(checkpoint.statusCounts,row.status),'Unexpected review status: '+row.status);
  counts[row.status]=(counts[row.status]||0)+1;
  assert.ok(!row.findings.includes('resolver-error'),'Resolver error: '+row.name);
  assert.ok(!row.findings.includes('direct-source-mismatch'),'Reviewed direct source mismatch: '+row.name);
 }
 // Diagnostic only: retain every assertion below. Expose the exact candidate migration
 // on a failing gate so reviewers can verify it without publishing the entire queue.
 if(JSON.stringify(Object.entries(counts).sort())!==JSON.stringify(Object.entries(checkpoint.statusCounts).sort())){
  const proposed=['Radiant Euphoria Blade','Northlands Dragonsworn','Northlands Dragonsworn Morph','Castle Dragon Statue'];
  const newRows=report.queue.filter(r=>proposed.includes(r.name)&&reviewed.has(r.status));
  const previousRows=report.queue.filter(r=>reviewed.has(r.status)&&!proposed.includes(r.name));
  const project=r=>JSON.stringify([r.name,r.type,r.priority]);
  const oldSignals=new Set(checkpoint.unresolvedSignals.map(project));
  const currentSignals=new Set(report.queue.filter(r=>r.status==='unverified'&&r.findings.some(f=>signals.has(f))).map(project));
  console.log('REVIEW_CHECKPOINT_DIAGNOSTIC '+JSON.stringify({counts,newRows:newRows.map(r=>({name:r.name,type:r.type,status:r.status,steps:r.steps,reviewedSource:r.reviewedSource,sourceComparison:r.sourceComparison,findings:r.findings})),previousIdentityHash:hash(previousRows.map(identity).sort()),expectedPreviousIdentityHash:checkpoint.reviewedIdentitySha256,newIdentityHash:hash(report.queue.filter(r=>reviewed.has(r.status)).map(identity).sort()),removedSignals:[...oldSignals].filter(x=>!currentSignals.has(x)),addedSignals:[...currentSignals].filter(x=>!oldSignals.has(x))}));
 }
 assert.deepEqual(counts,checkpoint.statusCounts,'Review status counts changed');
 assert.equal(hash(report.queue.filter(r=>reviewed.has(r.status)).map(identity).sort()),checkpoint.reviewedIdentitySha256,'Reviewed identity/status coverage changed');
 const project=r=>JSON.stringify([r.name,r.type,r.priority]);
 const unresolved=report.queue.filter(r=>r.status==='unverified'&&r.findings.some(f=>signals.has(f))).map(project).sort();
 assert.deepEqual(unresolved,checkpoint.unresolvedSignals.map(project).sort(),'Unresolved signal set changed: review explicitly');
 return {catalogHash:report.catalogHash,total:report.total,statusCounts:counts,unresolvedSignals:checkpoint.unresolvedSignals,sourceBaseline:manifest.baseline,scope:'Static catalog and reviewed coverage regression only; no live-source or in-game certification'};
}
if(require.main===module){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
 const result=verify(read('review_output/wishlist-audit/wishlist-audit.json'),read('data/recipe_release_checkpoint.json'),read('data/build_report.json'),read('data/source_manifest.json'));
 fs.writeFileSync(path.join(root,'review_output/wishlist-audit/release-gate.json'),JSON.stringify(result,null,2)+'\n');
 console.log('CATALOG_RELEASE_GATE '+JSON.stringify(result));
}
module.exports={verify,hash};
