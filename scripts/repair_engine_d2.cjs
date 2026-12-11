#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const audit=require('./autonomous_catalog_audit.cjs'),routes=require('../js/wishlist-routes.js'),{wiki}=require('../js/wishlist-collections.js');
function plan(db){
 const norm=x=>String(x??'').normalize('NFC').trim().toLowerCase(),group=(rows,key)=>{const m=new Map();for(const x of rows){const k=key(x);m.set(k,(m.get(k)||[]).concat([x]));}return m;};
 const mk=group(db.items,x=>x[0]),mn=group(db.items,x=>norm(x[1].name)),ms=group(db.items,x=>wiki(x[1].slug)),ak=group(db.acquisition,x=>x[0]),an=group(db.acquisition,x=>norm(x[1].name)),as=group(db.acquisition,x=>wiki(x[1].wiki)),out=[];
 for(const [i,[key,v]] of db.acquisition.entries()){
  if(v.type!=='Other')continue;
  const m=mk.get(key)?.[0]?.[1],target=audit.canonical(m?.type),source=wiki(v.wiki);
  if(!m||!target)continue;
  const r=routes.reviewedData(v.name);
  const reason=(!source||m.name!==v.name||wiki(m.slug)!==source)?'identity-source-mismatch':([mk.get(key),mn.get(norm(v.name)),ms.get(source),ak.get(key),an.get(norm(v.name)),as.get(source)].some(x=>x?.length!==1))?'nonunique-identity':r&&(r.name!==v.name||wiki(r.source)!==source||audit.canonical(r.type)!==target)?'reviewed-route-conflict':null;
  out.push({index:i,key,name:v.name,source,field:'type',before:v.type,after:target,status:reason?'blocked':'eligible',reason:reason||'exact unique local metadata; not independent evidence'});
 }
 return out;
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',v={name:'Example',type:'Other',wiki:source},m={name:'Example',type:'Sword',slug:source},db={items:[['example',m]],acquisition:[['example',v]]};
 assert.equal(plan(db)[0].status,'eligible');assert.equal(plan({...db,items:[['example',{...m,slug:'https://aqwwiki.wikidot.com/other'}]]})[0].status,'blocked');assert.equal(plan({...db,items:[...db.items,['other',m]]})[0].status,'blocked');
}
function main(){if(process.argv[2]==='--test'){selftest();console.log('D2 fixtures passed');return;}const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'),'utf8')),ledger=plan(db),counts={};for(const row of ledger)counts[row.status]=(counts[row.status]||0)+1;const out=path.join(root,'review_output','repair-d2.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({schema:1,rule:'d2.identity',scope:'Local evidence only, no production edits or independent game verification',counts,ledger},null,2)+'\n');console.log('REPAIR_D2 '+JSON.stringify(counts));}
if(require.main===module)main();
module.exports={plan};
