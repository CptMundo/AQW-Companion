#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{join,wiki}=require('../js/wishlist-collections.js');
const norm=s=>String(s??'').normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase().replace(/\s+/g,' ');
function plan(db){
 const locs=new Map(),keys=new Map(),names=new Map(),inc=(m,k)=>m.set(k,(m.get(k)||0)+1),ledger=[];
 for(const [key,rows] of db.locations){const k=norm(key);if(!locs.has(k))locs.set(k,[]);locs.get(k).push(rows);}
 for(const [key,v] of db.acquisition){inc(keys,key);inc(names,norm(v.name));}
 for(const [index,[key,v]] of db.acquisition.entries())for(const [methodIndex,m] of (v.methods||[]).entries()){
  if(!m||norm(m.type)!=='mob drop')continue;
  const mob=m.mob||m.title,groups=locs.get(norm(mob))||[],rows=groups.length===1&&Array.isArray(groups[0])?groups[0]:[],distinct=[...new Set(rows.map(x=>join(x?.join)).filter(Boolean))],current=join(m.join);
  let status='blocked',reason='no-unique-exact-location';
  if(groups.length===1&&rows.length&&rows.every(x=>join(x?.join))&&distinct.length===1){
   if(current!==distinct[0])reason=current?'join-conflict':'missing-join-evidence';
   else if(m.joinVerified!==true)reason='local-match-not-independent-verification';
   else if(!wiki(v.wiki)||!wiki(m.url)||keys.get(key)!==1||names.get(norm(v.name))!==1)reason='ambiguous-acquisition-identity';
   else if(m.join===current){status='consistent';reason='existing verified join matches unique local map';}
   else{status='eligible';reason='format-only canonicalization of existing verified join';}
  }
  ledger.push({index,methodIndex,key,name:v.name,source:wiki(v.wiki),mob,field:'join',before:m.join??null,after:status==='eligible'?current:null,status,reason,localJoins:distinct});
 }
 return ledger;
}
function selftest(){
 const url='https://aqwwiki.wikidot.com/example',m={type:'Mob Drop',mob:'Mob',url,join:'/join TEST',joinVerified:true},db={acquisition:[['example',{name:'Example',wiki:url,methods:[m]}]],locations:[['mob',[{join:'/join test'}]]]};
 assert.equal(plan(db)[0].status,'eligible');
 assert.equal(plan({...db,locations:[['mob',[{join:'/join test'},{join:'/join other'}]]]} )[0].status,'blocked');
 const unverified={...db,acquisition:[['example',{...db.acquisition[0][1],methods:[{...m,joinVerified:false}]}]]};assert.equal(plan(unverified)[0].status,'blocked');
 const missing={...db,acquisition:[['example',{...db.acquisition[0][1],methods:[{...m,join:null}]}]]};assert.equal(plan(missing)[0].status,'blocked');
}
function main(){if(process.argv[2]==='--test'){selftest();console.log('D5 fixtures passed');return;}const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'),'utf8')),ledger=plan(db),counts={};for(const row of ledger)counts[row.status]=(counts[row.status]||0)+1;const out=path.join(root,'review_output','repair-d5.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({schema:1,rule:'d5.existing-verified-join-format',scope:'Offline consistency only; no new map verification or production changes',counts,ledger},null,2)+'\n');console.log('REPAIR_D5 '+JSON.stringify(counts));}
if(require.main===module)main();
module.exports={plan};
