#!/usr/bin/env node
'use strict';
// No network, no automatic source approval, no edits to the working tree.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),prefix='https://aqwwiki.wdfiles.com/local--files/classes-skills/';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function queue(rows,existing,api,embedded){
 const files=new Map(),kits=[];
 for(const r of rows){
  const missing=new Set();
  for(const s of api.skills(r,existing)){
   const src=api.skillIcon(r,s,embedded);
   if(typeof src!=='string'||!src.startsWith(prefix))continue;
   const name=src.slice(prefix.length);assert.match(name,/^[\w-]+\.png$/);
   missing.add(name);const affected=files.get(name)||[];affected.push({className:r.name,source:r.source,slot:s[0],skill:s[1]});files.set(name,affected);
  }
  if(missing.size)kits.push([...missing]);
 }
 return {files,kits};
}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function checkPng(b){
 assert.ok(Buffer.isBuffer(b)&&b.length>=45&&b.length<=4*1024*1024,'Invalid PNG size');
 assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a','PNG signature');
 let off=8,header=false,body=false,end=false;
 while(off<b.length){
  assert.ok(off+12<=b.length,'Truncated PNG chunk');const len=b.readUInt32BE(off),stop=off+12+len;assert.ok(stop<=b.length,'Truncated PNG data');
  const type=b.toString('ascii',off+4,off+8);assert.equal(crc32(b.subarray(off+4,off+8+len)),b.readUInt32BE(off+8+len),'PNG CRC');
  if(!header){assert.equal(type,'IHDR');assert.equal(len,13);const w=b.readUInt32BE(off+8),h=b.readUInt32BE(off+12);assert.ok(w>=32&&h>=32&&w<=1024&&h<=1024,'Unexpected icon dimensions');header=true;}
  else assert.notEqual(type,'IHDR');
  if(type==='IDAT'&&len)body=true;
  if(type==='IEND'){assert.equal(len,0);assert.equal(stop,b.length);end=true;break;}
  off=stop;
 }
 assert.ok(header&&body&&end,'Incomplete PNG');
}
function plan(q,manifest,read,original,already=()=>false){
 assert.equal(manifest.schema,1);assert.ok(Array.isArray(manifest.files)&&manifest.files.length>0&&manifest.files.length<=500);
 const re=/const bundledSkillIcons=new Set\((\[[^\n]+\])\);/g;
 const matches=[...original.matchAll(re)];assert.equal(matches.length,1,'Unexpected local icon registry');
 const local=JSON.parse(matches[0][1]),seen=new Set(),entries=[];
 for(const item of manifest.files){
  const {filename,source,sha256,reviewNote}=item;assert.match(filename,/^[\w-]+\.png$/);
  assert.ok(q.files.has(filename)&&!local.includes(filename)&&!seen.has(filename)&&!already(filename),'Not an exact pending filename: '+filename);
  assert.equal(source,prefix+filename);assert.match(sha256,/^[a-f0-9]{64}$/);
  assert.ok(item.reviewed===true&&typeof reviewNote==='string'&&reviewNote.trim().length>=10,'Manual source and artwork review required');
  const b=read(filename);checkPng(b);assert.equal(hash(b),sha256,'Source file hash mismatch: '+filename);
  entries.push({filename,source,sha256,reviewNote,placements:q.files.get(filename).length,bytes:b});seen.add(filename);
 }
 const updated=original.replace(re,'const bundledSkillIcons=new Set('+JSON.stringify([...local,...seen].sort())+');');
 const summary={schema:1,files:entries.map(({bytes,...r})=>r),localSlotGain:entries.reduce((a,x)=>a+x.placements,0),completeKitGain:q.kits.filter(k=>k.every(n=>seen.has(n))).length,remainingRemoteFiles:q.files.size-seen.size,scope:'Human-reviewed supplied originals; structural and hash checks are not independent visual or permission verification. Candidate only, no publication.'};
 return {updated,entries,summary};
}
function main(){
 const [manifestPath,input,out]=process.argv.slice(2);assert.ok(manifestPath&&input&&out,'Usage: node scripts/stage_class_icons.cjs reviewed.json input-directory new-output-directory');
 const dest=path.resolve(out);assert.ok(dest.startsWith(path.join(root,'review_output')+path.sep)&&!fs.existsSync(dest),'Use a fresh review_output directory');
 const api=require('../js/class-index.js'),db=require('../data/companion_database.json'),inputs=require('./class_data_engine.cjs').readInputs();
 require('../assets/drakath-skill-icons.js');
 const rows=api.build(new Map(db.items),new Map(db.acquisition),[],false,inputs.art);
 const q=queue(rows,inputs.skills,api,globalThis.AQW_DRAKATH_SKILL_ICONS);
 const original=fs.readFileSync(path.join(root,'js/class-index.js'),'utf8');
 const staged=plan(q,JSON.parse(fs.readFileSync(manifestPath,'utf8')),n=>{const p=path.join(input,n);assert.ok(fs.lstatSync(p).isFile(),'Regular file required');return fs.readFileSync(p);},original,n=>fs.existsSync(path.join(root,'assets/class-skills',n)));
 fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(path.join(dest,'assets/class-skills'),{recursive:true});fs.mkdirSync(path.join(dest,'js'));
 for(const e of staged.entries)fs.writeFileSync(path.join(dest,'assets/class-skills',e.filename),e.bytes,{flag:'wx'});
 fs.writeFileSync(path.join(dest,'js/class-index.js'),staged.updated,{flag:'wx'});
 fs.writeFileSync(path.join(dest,'report.json'),JSON.stringify(staged.summary,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify(staged.summary));
}
if(require.main===module)main();
module.exports={queue,plan,checkPng,hash};
