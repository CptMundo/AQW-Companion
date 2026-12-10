#!/usr/bin/env node
'use strict';
// Hash-only comparison of an authorized public Git snapshot; never fetch Wiki pages.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const MAX=100*1024*1024;
const root=path.resolve(__dirname,'..');
function files(dir,base=dir){
 const out=[];
 for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
  if(ent.isSymbolicLink()||ent.name==='.git')continue;
  const p=path.join(dir,ent.name);
  if(ent.isDirectory())out.push(...files(p,base));
  else if(ent.isFile())out.push({path:p,relative:path.relative(base,p).split(path.sep).join('/')});
 }
 return out;
}
function compare(baseline,dir,revision){
 if(baseline.source!=='R41CY/AQWikiTools'||!/^[a-f0-9]{40}$/.test(revision))throw Error('Unexpected source or revision');
 const inventory=files(dir),results=[];
 for(const [name,old] of Object.entries(baseline.files)){
  if(!/^[A-Za-z0-9_.-]+\.json$/i.test(name)||!/^[a-f0-9]{64}$/.test(old.sha256))throw Error('Invalid baseline entry');
  const candidates=inventory.filter(f=>path.basename(f.relative).toLowerCase()===name.toLowerCase());
  const row={name,baselineSha256:old.sha256,baselineBytes:old.bytes,baselineEntries:old.topLevelEntries,candidates:candidates.map(f=>f.relative)};
  if(candidates.length!==1){results.push({...row,status:candidates.length?'ambiguous-file':'missing-file'});continue;}
  const f=candidates[0],size=fs.statSync(f.path).size;
  if(size>MAX){results.push({...row,status:'file-over-budget',bytes:size});continue;}
  const bytes=fs.readFileSync(f.path);
  if(bytes.subarray(0,120).toString().startsWith('version https://git-lfs.github.com/spec/')){results.push({...row,status:'lfs-pointer-unresolved'});continue;}
  const sha256=crypto.createHash('sha256').update(bytes).digest('hex');
  let entries=null;
  try{const data=JSON.parse(bytes.toString('utf8'));if(data&&typeof data==='object')entries=Object.keys(data).length;}catch{}
  results.push({...row,path:f.relative,sha256,bytes:size,entries,status:entries===null?'invalid-json':sha256===old.sha256?'identical-bytes':'changed-bytes'});
 }
 return {schema:1,source:baseline.source,revision,baseline:baseline.baseline,scope:'Upstream community snapshot provenance only; not independent Wiki or artwork evidence; no catalog changes',independentLiveChecks:0,files:results};
}
function selftest(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aqwc-source-'));
 try{
  const data='{"a":1}',sha=crypto.createHash('sha256').update(data).digest('hex'),rev='a'.repeat(40);
  const baseline={source:'R41CY/AQWikiTools',baseline:'fixture',files:{'A.json':{sha256:sha,bytes:data.length,topLevelEntries:1}}};
  const run=()=>compare(baseline,dir,rev).files[0];
  assert.equal(run().status,'missing-file');fs.writeFileSync(path.join(dir,'A.json'),data);
  assert.equal(run().status,'identical-bytes');assert.equal(run().entries,1);
  fs.writeFileSync(path.join(dir,'A.json'),'{"b":2}');assert.equal(run().status,'changed-bytes');
  fs.mkdirSync(path.join(dir,'duplicate'));fs.writeFileSync(path.join(dir,'duplicate','a.json'),data);
  assert.equal(run().status,'ambiguous-file');fs.rmSync(path.join(dir,'duplicate'),{recursive:true});
  fs.writeFileSync(path.join(dir,'A.json'),'not JSON');assert.equal(run().status,'invalid-json');
  fs.writeFileSync(path.join(dir,'A.json'),'version https://git-lfs.github.com/spec/v1\n');assert.equal(run().status,'lfs-pointer-unresolved');
  assert.throws(()=>compare(baseline,dir,'main'));
  console.log('Upstream provenance fixtures passed');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(require.main===module){
 if(process.argv[2]==='--test')selftest();
 else{
  const [dir,revision,output]=process.argv.slice(2);
  if(!dir||!output||!revision)throw Error('Usage: script <upstream checkout> <pinned commit> <report.json>');
  const actual=execFileSync('git',['-C',dir,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
  if(actual!==revision)throw Error('Checkout does not match pinned revision');
  const baseline=JSON.parse(fs.readFileSync(path.join(root,'data/source_manifest.json'),'utf8'));
  const report=compare(baseline,dir,revision);
  fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
 }
}
module.exports={compare};
