#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const routes=require('../js/wishlist-routes.js'),{wiki}=require('../js/wishlist-collections.js');
const valid=a=>Array.isArray(a)&&a.length>0&&a.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].trim()&&Number.isSafeInteger(x[1])&&x[1]>0)&&new Set(a.map(x=>x[0])).size===a.length;
function plan(db,api=routes){
 const keyCounts=new Map(),nameCounts=new Map(),sourceCounts=new Map(),norm=s=>String(s??'').normalize('NFC').trim().toLowerCase(),inc=(m,k)=>m.set(k,(m.get(k)||0)+1),out=[];
 for(const [k,v] of db.acquisition){inc(keyCounts,k);inc(nameCounts,norm(v.name));inc(sourceCounts,wiki(v.wiki));}
 const materials=new Map();for(const [,m] of db.items)inc(materials,norm(m.name));
 for(const [i,[key,v]] of db.acquisition.entries()){
  const r=api.reviewedData(v.name);if(!r||r.name!==v.name||!valid(r.ingredients)||JSON.stringify(v.ingredients)===JSON.stringify(r.ingredients))continue;
  const source=wiki(v.wiki),methods=v.methods||[],sameNames=valid(v.ingredients)&&JSON.stringify(v.ingredients.map(x=>x[0]).sort())===JSON.stringify(r.ingredients.map(x=>x[0]).sort());
  const reason=!source||source!==wiki(r.source)||keyCounts.get(key)!==1||nameCounts.get(norm(v.name))!==1||sourceCounts.get(source)!==1?'identity-source-conflict':r.kind!=='merge'||r.alternatives?.length||v.questRoutes?.length||v.cleanupMergeRoutes?.length||methods.length!==1||!['Merge/Shop','Merge'].includes(methods[0].type)||methods[0].title!==r.title||wiki(methods[0].url)!==source?'route-not-unique':!sameNames?'ingredient-set-not-identical':r.ingredients.some(x=>materials.get(norm(x[0]))!==1)?'ingredient-identity-unconfirmed':null;
  out.push({index:i,key,name:v.name,source,field:'ingredients',before:v.ingredients??null,after:r.ingredients,status:reason?'blocked':'eligible',reason:reason||'same single reviewed merge route and exact ingredient identities; local transcription only'});
 }
 return out;
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',r={name:'Example',kind:'merge',title:'Merge',source,ingredients:[['Ore',3]]},api={reviewedData:()=>r},v={name:r.name,wiki:source,ingredients:[['Ore',2]],methods:[{type:'Merge/Shop',title:r.title,url:source}]},db={items:[['ore',{name:'Ore'}]],acquisition:[['example',v]]};
 assert.equal(plan(db,api)[0].status,'eligible');assert.equal(plan({...db,acquisition:[['example',{...v,questRoutes:[{}]}]]},api)[0].status,'blocked');assert.equal(plan({...db,acquisition:[['example',{...v,ingredients:[['Other',2]]}]]},api)[0].status,'blocked');
}
function main(){if(process.argv[2]==='--test'){selftest();console.log('D3 fixtures passed');return;}const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'),'utf8')),ledger=plan(db),counts={};for(const row of ledger)counts[row.status]=(counts[row.status]||0)+1;const out=path.join(root,'review_output','repair-d3.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({schema:1,rule:'d3.recipes',scope:'Local evidence only, no production edits or independent game verification',counts,ledger},null,2)+'\n');console.log('REPAIR_D3 '+JSON.stringify(counts));}
if(require.main===module)main();
module.exports={plan};
