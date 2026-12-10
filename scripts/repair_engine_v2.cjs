#!/usr/bin/env node
'use strict';
// Phase A: reproducible read-only repair proposals. Never modify catalog or guide files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),audit=require('./autonomous_catalog_audit.cjs'),resolver=require('./audit_wishlist_resolver.cjs'),routes=require('../js/wishlist-routes.js'),{wiki}=require('../js/wishlist-collections.js');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),fingerprint=x=>hash(JSON.stringify(x)),norm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[’‘]/g,"'");
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const RULE=Object.freeze({id:'category.exact-reviewed-source',version:1,scope:'acquisition.type only',evidence:'existing reviewed route, not independently verified'});
const grouped=(rows,key)=>{const m=new Map();for(const row of rows){const k=key(row);if(!m.has(k))m.set(k,[]);m.get(k).push(row)}return m};
function plan(db,findings,routeApi=routes){
 const acq=db.acquisition,meta=db.items;
 if(!Array.isArray(acq)||!Array.isArray(meta))throw Error('Invalid catalog');
 const byKey=grouped(acq,x=>x[0]),byName=grouped(acq,x=>norm(x[1]?.name)),bySource=grouped(acq,x=>wiki(x[1]?.wiki)),metadata=grouped(meta,x=>x[0]),metadataNames=grouped(meta,x=>norm(x[1]?.name)),metadataSources=grouped(meta,x=>wiki(x[1]?.slug));
 const candidates=findings.filter(f=>f.proposal),byId=grouped(candidates,f=>f.domain+'|'+f.id),ledger=[];
 for(const f of candidates){
  const p=f.proposal,i=Number(f.id),pair=acq[i],key=pair?.[0],v=pair?.[1],src=wiki(v?.wiki),route=routeApi.reviewedData(v?.name),target=audit.canonical(p.to);
  const row={rule:RULE.id,ruleVersion:RULE.version,id:f.id,key:key??null,name:f.name,source:src,field:'type',before:v?.type??null,after:target??null,evidence:p.evidence,recordFingerprint:pair?fingerprint(pair):null,routeFingerprint:route?fingerprint(route):null};
  let reason=null;
  if(f.domain!=='acquisition'||p.kind!=='category-candidate'||p.evidence!=='exact-reviewed-route')reason='unsupported-rule-or-evidence';
  else if(!/^(0|[1-9]\d*)$/.test(f.id)||!Number.isSafeInteger(i)||!pair||!v||typeof key!=='string')reason='invalid-record';
  else if(byId.get(f.domain+'|'+f.id).length!==1||byKey.get(key).length!==1||byName.get(norm(v.name)).length!==1)reason='ambiguous-record';
  else if(!src||src!==f.source||src!==p.source||bySource.get(src).length!==1)reason='ambiguous-or-conflicting-source';
  else if(v.name!==f.name||v.type!==f.type||v.type!==p.from||v.type!=='Other'||!target||target!==p.to)reason='stale-or-unsupported-precondition';
  else if(!route||route.name!==v.name||wiki(route.source)!==src||audit.canonical(route.type)!==target)reason='reviewed-route-mismatch';
  else if((metadata.get(key)||[]).length||(metadataNames.get(norm(v.name))||[]).length||(metadataSources.get(src)||[]).length)reason='metadata-present-review-identity';
  else if((f.findings||[]).some(x=>/conflict|collision|ambiguous/.test(x)))reason='reported-conflict';
  ledger.push({...row,status:reason?'blocked':'eligible-proposal',reason:reason||'exact unique acquisition name/key/source and matching reviewed route'});
 }
 // Count check-unit signals separately; deduplicate within a record, never claim they are bugs.
 const groups=new Map();
 for(const f of findings){
  if(!Array.isArray(f.findings))throw Error('Invalid finding');
  for(const signal of new Set(f.findings)){
   const group=f.domain+':'+signal;
   if(!groups.has(group))groups.set(group,new Set());
   groups.get(group).add(String(f.id));
  }
 }
 return {schema:2,rule:RULE,scope:'Dry run only; no fixes applied, no independent live evidence, no automated combat guide changes',counts:{candidates:ledger.length,eligible:ledger.filter(x=>x.status==='eligible-proposal').length,blocked:ledger.filter(x=>x.status==='blocked').length,applied:0},groups:[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([group,ids])=>({group,checkUnits:ids.size})),ledger};
}
function loadState(state,expectedSha,catalogHash){
 const s=read(path.join(state,'summary.json')),active=read(path.join(state,'active.json'));
 if(s.schema!==1||s.complete!==true||s.remaining!==0||s.scanned!==s.total||s.catalogHash!==catalogHash||s.codeSha!==expectedSha||active.signature!==s.signature||active.active!==false||active.complete!==true||active.cancelled||!/^[a-f0-9]{64}$/.test(s.signature))throw Error('Audit missing, incomplete or stale; run against this checkout');
 const dir=path.join(state,'runs',s.signature),m=read(path.join(dir,'manifest.json'));
 if(m.schema!==1||m.signature!==s.signature||m.cursor!==s.total||m.total!==s.total||!Array.isArray(m.shards))throw Error('Invalid complete manifest');
 let cursor=0;const findings=[];
 for(const shard of m.shards){
  if(shard.start!==cursor||!Number.isSafeInteger(shard.end)||shard.end<=cursor||shard.end>m.total||shard.file!=='findings-'+String(cursor).padStart(8,'0')+'-'+shard.end+'.json')throw Error('Invalid shard range');
  const bytes=fs.readFileSync(path.join(dir,shard.file));if(hash(bytes)!==shard.sha256)throw Error('Corrupt shard');
  const rows=JSON.parse(bytes);if(!Array.isArray(rows)||rows.length>shard.end-cursor)throw Error('Invalid shard rows');
  findings.push(...rows);cursor=shard.end;
 }
 if(cursor!==m.total||findings.filter(x=>x.proposal).length!==s.categoryCandidates||s.categoryCandidates!==m.proposals)throw Error('Incomplete proposal ledger');
 return {summary:s,findings};
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',v={name:'Example',type:'Other',wiki:source},db={items:[],acquisition:[['example',v]]};
 const f={domain:'acquisition',id:'0',name:v.name,type:v.type,source,findings:['unknown-category'],proposal:{kind:'category-candidate',from:'Other',to:'Sword',source,evidence:'exact-reviewed-route'}};
 const api={reviewedData:()=>({name:'Example',type:'Sword',source})};
 const before=fingerprint(db),run=(d=db,fs=[f],a=api)=>plan(d,fs,a);
 assert.equal(run().counts.eligible,1);assert.equal(run().counts.applied,0);assert.equal(fingerprint(db),before);assert.deepEqual(run(),run());
 assert.equal(run(db,[f,f]).counts.eligible,0);
 assert.equal(run({...db,acquisition:[...db.acquisition,['different',v]]}).counts.eligible,0);
 assert.equal(run({...db,items:[['example',{name:'Example',type:'Armor'}]]}).counts.eligible,0);
 assert.equal(run(db,[{...f,source:'https://aqwwiki.wikidot.com/wrong'}]).counts.eligible,0);
 assert.equal(run(db,[{...f,findings:['source-identity-conflict']}]).counts.eligible,0);
 assert.equal(run(db,[f],{reviewedData:()=>({name:'Example',type:'Armor',source})}).counts.eligible,0);
 assert.equal(run({...db,acquisition:[['example',{...v,type:'Sword'}]]}).counts.eligible,0);
 assert.equal(run(db,[{...f,id:'01'}]).counts.eligible,0);
 assert.equal(run(db,[{...f,domain:'boss-guides'}]).counts.eligible,0);
 assert.equal(run(db,[{...f,findings:['unknown-category','unknown-category']}]).groups[0].checkUnits,1);
 console.log('Repair v2 dry-run fixtures passed (identity, stale rows, source conflicts, duplicates, protected domains, idempotence)');
}
function main(){
 if(process.argv[2]==='--test')return selftest();
 const [state,out]=process.argv.slice(2);if(!state||!out)throw Error('Usage: repair_engine_v2.cjs <fresh audit-state> <report.json>');
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const db=read(path.join(root,'data/companion_database.json')),report=resolver.audit(db);
 const {summary,findings}=loadState(state,sha,report.catalogHash);
 const ledger=plan(db,findings),result={...ledger,baseSha:sha,auditSignature:summary.signature,catalogHash:summary.catalogHash,sourceBaseline:summary.sourceBaseline};
 const target=path.resolve(out);if(!target.startsWith(path.join(root,'review_output')+path.sep))throw Error('Report must stay in review_output');
 fs.mkdirSync(path.dirname(target),{recursive:true});const tmp=target+'.tmp';fs.writeFileSync(tmp,JSON.stringify(result,null,2)+'\n');fs.renameSync(tmp,target);
 console.log('REPAIR_V2 '+JSON.stringify(result.counts));
}
if(require.main===module)main();
module.exports={plan,loadState};
