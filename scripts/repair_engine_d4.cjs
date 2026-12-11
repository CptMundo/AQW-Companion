#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const audit=require('./autonomous_catalog_audit.cjs'),{wiki}=require('../js/wishlist-collections.js');
function plan(db,art){
 const norm=s=>String(s??'').normalize('NFC').trim().toLowerCase(),group=(rows,key)=>{const m=new Map();for(const x of rows){const k=key(x);m.set(k,(m.get(k)||[]).concat([x]));}return m;},items=group(db.items,x=>norm(x[1].name)),sources=group(db.items,x=>wiki(x[1].slug)),byName=group(art,x=>norm(x.name)),out=[];
 for(const [key,v] of db.items){
  const source=wiki(v.slug),type=audit.canonical(v.type),named=byName.get(norm(v.name))||[],exact=named.filter(a=>a.name===v.name&&wiki(a.source)===source&&audit.canonical(a.type)===type&&!a.representative&&typeof a.image==='string'&&/^https:\/\//.test(a.image)&&a.credit);
  if(!named.length)continue;
  const unique=source&&type&&items.get(norm(v.name))?.length===1&&sources.get(source)?.length===1;
  const reason=!unique?'identity-ambiguous':exact.length!==1?'no-unique-exact-credited-reference':null;
  out.push({key,name:v.name,source,type,status:reason?'blocked':'reference-matched',reason:reason||'existing exact credited artwork reference; image not independently checked',image:reason?null:exact[0].image,credit:reason?null:exact[0].credit});
 }
 return out;
}
function selftest(){
 const source='https://aqwwiki.wikidot.com/example',db={items:[['example',{name:'Example',type:'Sword',slug:source}]]},a={name:'Example',type:'Sword',source,image:'https://example.com/art.png',credit:'Example'};
 assert.equal(plan(db,[a])[0].status,'reference-matched');assert.equal(plan(db,[a,a])[0].status,'blocked');assert.equal(plan(db,[{...a,representative:true}])[0].status,'blocked');
}
function main(){if(process.argv[2]==='--test'){selftest();console.log('D4 fixtures passed');return;}const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'),'utf8')),ledger=plan(db,audit.artwork(fs.readFileSync(path.join(root,'index.html'),'utf8'))),counts={};for(const row of ledger)counts[row.status]=(counts[row.status]||0)+1;const out=path.join(root,'review_output','repair-d4.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({schema:1,rule:'d4.artwork',scope:'Local evidence only, no production edits or independent game verification',counts,ledger},null,2)+'\n');console.log('REPAIR_D4 '+JSON.stringify(counts));}
if(require.main===module)main();
module.exports={plan};
