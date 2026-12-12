#!/usr/bin/env node
'use strict';
// Read-only, bounded history of actual committed public game data. Never execute historical code.
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const paths=['data/companion_database.json','index.html','js/class-index.js','js/routine-library.js'],MAX_COMMITS=20,MAX_ROWS=1000;
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:150*1024*1024});
const fields={recipe:'ingredients',category:'type',quest:'questRoutes',acquisition:'methods'};
// Restricted data-only literal reader: no evaluation of historical scripts.
// Accept JSON, single-quoted strings and bare object keys; reject expressions.
function parseDataLiteral(raw){
 try{return JSON.parse(raw)}catch{}
 const token=/\s+|"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*'|[A-Za-z_$][\w$]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}\[\],:]/gy;
 let pos=0,out='';
 while(pos<raw.length){
  token.lastIndex=pos;const m=token.exec(raw);if(!m)throw Error('Unsupported data literal');
  const t=m[0];pos=token.lastIndex;
  if(t[0]==="'"){
   const inner=t.slice(1,-1);
   let value='';for(let i=0;i<inner.length;i++){
    if(inner[i]!=='\\'){value+=inner[i];continue}
    const ch=inner[++i];if(ch==="'"){value+="'";continue}
    if(ch==='u'){const hex=inner.slice(i+1,i+5);if(!/^[0-9a-f]{4}$/i.test(hex))throw Error('Invalid Unicode escape');value+=String.fromCharCode(parseInt(hex,16));i+=4;continue}
    if(!['"','\\','/','b','f','n','r','t'].includes(ch))throw Error('Unsupported string escape');
    value+=JSON.parse('"\\'+ch+'"');
   }
   out+=JSON.stringify(value);
  }else if(/^[A-Za-z_$]/.test(t)){
   if(/^\s*:/.test(raw.slice(pos)))out+=JSON.stringify(t);
   else if(['true','false','null'].includes(t))out+=t;
   else throw Error('Unsupported data expression');
  }else out+=t;
 }
 return JSON.parse(out);
}
const jsonLiteral=(text,re)=>{const m=text.match(re);return m?parseDataLiteral(m[1]):null;};
function collect(path,text){
 const rows=new Map(),ambiguous=new Set();
 function add(kind,id,name,source,value,field){
  if(value==null)return;const key=JSON.stringify([kind,id,field]);
  if(rows.has(key)){rows.delete(key);ambiguous.add(key);return;}if(!ambiguous.has(key))rows.set(key,{kind,name,source:typeof source==='string'?source:null,field,value});
 }
 function skills(profiles){for(const [name,ss] of Object.entries(profiles||{}))for(const row of ss)add('skill',[name,row[0],row[1]],name,null,row.slice(2),row[1]);}
 function artwork(list){for(const a of list||[])add('artwork',[a.name,a.type,a.source],a.name,a.source,{image:a.image,alternates:a.alternates||[],credit:a.credit},'Artwork');}
 if(path===paths[0]){
  const db=JSON.parse(text);
  for(const [key,v] of db.acquisition||[])for(const [kind,field] of Object.entries(fields))if(v[field]!=null)add(kind,[key,v.name,v.wiki],v.name,v.wiki,v[field],field);
  for(const [key,v] of db.items||[])add('item',[key,v.name,v.slug],v.name,v.slug,{type:v.type,flags:v.flags,stack:v.stack},'Item metadata');
 }else if(path==='index.html'){
  artwork(jsonLiteral(text,/const WISHLIST_ART=Object\.freeze\((\[.*?\])\);/));
  skills(jsonLiteral(text,/const workbookSkillDetails=(.*?);\n/));
  for(const q of jsonLiteral(text,/const extraReviewedTasks=(\[.*?\]);/)||[])add('quest',q.id,q.name,q.wiki,{frequency:q.freq,join:q.join,rewards:q.rewards},'Recurring quest');
 }else if(path==='js/routine-library.js'){
  const quests=jsonLiteral(text,/const entries=(\[[\s\S]*?\]);/);
  if(!Array.isArray(quests))throw Error('Unsupported routine catalog');
  for(const q of quests)add('quest',q.id,q.name,q.wiki,{frequency:q.freq,join:q.join,rewards:q.rewards,note:q.note},'Recurring quest');
 }else if(path==='js/class-index.js'){
  skills(jsonLiteral(text,/const reviewedSkills=(.*?);\n/));
  const ssg=jsonLiteral(text,/\bssg=(\[\[.*?\]\]);/);if(ssg)skills({'ShadowScythe General':ssg});
  const records=jsonLiteral(text,/const reviewedRecords=(.*?);\n/)||[];artwork(records.map(r=>r.art).filter(Boolean));
  for(const r of records)add('class',[r.name,r.source],r.name,r.source,{family:r.family,baseEnhancement:r.base},'Class profile');
 }
 return {rows,ambiguous};
}
function compare(a,b){
 const out=[];for(const k of new Set([...a.rows.keys(),...b.rows.keys()])){
  if(a.ambiguous.has(k)||b.ambiguous.has(k))continue;
  const x=a.rows.get(k),y=b.rows.get(k);if(JSON.stringify(x?.value)===JSON.stringify(y?.value))continue;
  const r=y||x;out.push({kind:r.kind,name:r.name,source:r.source,field:r.field,action:!x?'added':!y?'removed':'updated',before:x?.value??null,after:y?.value??null});
 }return out;
}
function summarize(base){
 assert.match(base,/^[a-f0-9]{40}$/);const commits=git('rev-list','--first-parent','--max-count='+String(MAX_COMMITS+1),base).trim().split('\n');
 const batches=[],counts={},warnings=[];let total=0,retained=0;
 for(let i=0;i<commits.length-1;i++){
  const head=commits[i],parent=commits[i+1],changed=git('diff','--name-only',parent,head,'--',...paths).trim().split('\n').filter(p=>paths.includes(p));
  const changes=[];for(const p of changed){
   const read=sha=>{try{return git('show',sha+':'+p);}catch(e){const present=git('ls-tree',sha,'--',p).trim();if(present)throw e;return null;}};
   try{const before=read(parent),after=read(head),empty={rows:new Map(),ambiguous:new Set()};changes.push(...compare(before==null?empty:collect(p,before),after==null?empty:collect(p,after)));}catch(e){warnings.push({commit:head,path:p,reason:'Source format unavailable or unsupported'});}
  }
  if(!changes.length)continue;
  const byKind={};for(const c of changes){byKind[c.kind]=(byKind[c.kind]||0)+1;counts[c.kind]=(counts[c.kind]||0)+1;}
  total+=changes.length;const selected=changes.slice(0,Math.max(0,MAX_ROWS-retained)).map(c=>({...c,before:compact(c.before),after:compact(c.after)}));retained+=selected.length;
  batches.push({commit:head,at:git('show','-s','--format=%cI',head).trim(),counts:byKind,total:changes.length,changes:selected});
 }
 return {schema:1,baseSha:base,scope:'Tracked public data merged in recent first-parent Git history; not deployment or engine authorship verification. Selected structured sources only.',commitsCompared:Math.max(0,commits.length-1),total,retained,counts,batches,warnings};
}
function compact(v){if(v==null)return null;const s=JSON.stringify(v);return s.length<=1800?v:{preview:s.slice(0,1800),truncated:true};}
function test(){
 const db=v=>JSON.stringify({items:[],acquisition:[['a',{name:'Fixture',wiki:'https://aqwwiki.wikidot.com/fixture',type:'Sword',ingredients:[['Ore',v]],methods:[]}]]});
 const a=collect(paths[0],db(1)),b=collect(paths[0],db(2)),c=compare(a,b);assert.equal(c.length,1);assert.equal(c[0].kind,'recipe');assert.deepEqual(c[0].before,[['Ore',1]]);assert.deepEqual(c[0].after,[['Ore',2]]);assert.equal(compare(a,a).length,0);
 const x=collect('index.html','const workbookSkillDetails={"A":[["1","Hit","icon",0,2,"Physical","Effect"]]};\nconst extraReviewedTasks=[{"id":"q","name":"Quest","freq":"daily"}];');assert.equal(x.rows.size,2);assert.equal(compare({rows:new Map(),ambiguous:new Set()},x).length,2);
 const duplicate=collect(paths[0],JSON.stringify({acquisition:[...JSON.parse(db(1)).acquisition,...JSON.parse(db(1)).acquisition]}));assert.equal(compare(a,duplicate).length,0);
 const routine=collect('js/routine-library.js','const entries=[{"id":"q","name":"Named Quest","freq":"daily","join":"/join fixture"}];');assert.equal(routine.rows.size,1);assert.ok([...routine.rows.values()].some(r=>r.name==='Named Quest'));
 const mixed=collect('index.html', "const extraReviewedTasks=[{\"id\":\"a\",\"name\":\"First\"},{id:'b',name:'Second',freq:'daily',rewards:['Token ×2']}];");assert.equal(mixed.rows.size,2);
 assert.throws(()=>parseDataLiteral("[{id:danger()}]"));
 assert.throws(()=>parseDataLiteral("[{id:undefined}]"));
 const current=fs.readFileSync('index.html','utf8');assert.ok([...collect('index.html',current).rows.values()].some(r=>r.kind==='quest'&&r.name==='Trial of the Vessel (Weekly Quest)'));
 assert.ok(compact('x'.repeat(2000)).truncated);console.log('Engine change journal fixtures passed');
}
if(require.main===module){if(process.argv[2]==='--test')test();else{const [base,out]=process.argv.slice(2);const report=summarize(base);fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log('ENGINE_CHANGE_JOURNAL '+JSON.stringify({commits:report.commitsCompared,total:report.total,retained:report.retained,counts:report.counts,warnings:report.warnings.length}));}}
module.exports={collect,compare,summarize};