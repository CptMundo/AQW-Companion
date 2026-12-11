#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),audit=require('./autonomous_catalog_audit.cjs'),quality=require('./quality_center.cjs'),{wiki}=require('../js/wishlist-collections.js'),adaptive=require('./adaptive_audit_engine.cjs');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function build(db,art,queue){
 const report=quality.artwork(db,art),existing=new Set(queue.filter(q=>q.family==='artwork').map(q=>JSON.stringify([q.target.key,q.name,q.sourceHint]))),pages=new Map(adaptive.plan(db,queue).map(p=>[p.source,p])),meta=new Map();for(const [k,v] of db.items){if(!meta.has(k))meta.set(k,[]);meta.get(k).push(v);}
 const requests=[],seen=new Set();
 for(const row of report.requests){
 const identity=JSON.stringify([row.key,row.name,row.source]),id=hash([row.origin,identity,row.type]);if(seen.has(id))continue;seen.add(id);
 const p=pages.get(row.source),m=(meta.get(row.key)||[]).filter(v=>v.name===row.name&&wiki(v.slug)===row.source),seasonal=m.length===1&&(m[0].flags||[]).some(f=>String(f).toLowerCase()==='seasonal');
 const priority=row.type==='Class'?1:seasonal?3:row.type==='Misc'||row.type==='Resource'?4:5;
 const route=p&&row.status==='missing-exact-reference'?'source-linked':'identity-review';requests.push({id,key:row.key,name:row.name,type:row.type,source:row.source,priority,seasonal,route,existingEvidence:existing.has(identity),status:row.status});
 }
 requests.sort((a,b)=>a.priority-b.priority||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
 const grouped=new Map();for(const r of requests.filter(r=>r.route==='source-linked'&&!r.existingEvidence)){if(!grouped.has(r.source))grouped.set(r.source,{source:r.source,priority:r.priority,families:['artwork'],targets:[]});const p=grouped.get(r.source);p.priority=Math.min(p.priority,r.priority);p.targets.push({kind:'artwork-review',id:r.id,key:r.key,name:r.name,type:r.type,families:['artwork']});}
 const suspicious=art.filter(a=>{try{const u=new URL(a.image);return u.protocol!=='https:'||!!u.username||!!u.password||!a.credit;}catch{return true;}}).map(a=>({name:a.name,source:a.source,reason:'invalid-url-or-credit'}));
 return {requests,sharedPages:[...grouped.values()],suspicious,sharedImageReferences:report.sharedImages,summary:{requests:requests.length,linked:requests.filter(r=>r.route==='source-linked').length,existingEvidence:requests.filter(r=>r.existingEvidence).length,identityReview:requests.filter(r=>r.route==='identity-review').length,newArtworkPages:grouped.size,classes:requests.filter(r=>r.type==='Class').length,seasonal:requests.filter(r=>r.seasonal).length,externalCalls:0,productionApplied:0}};
}
function selftest(){const src='https://aqwwiki.wikidot.com/fixture',db={items:[['a',{name:'A',slug:src,type:'Class',flags:['Seasonal']}]],acquisition:[],locations:[]};const r=build(db,[],[]);assert.equal(r.summary.linked,1);assert.equal(r.sharedPages[0].source,src);assert.equal(r.requests[0].priority,1);assert.equal(build(db,[],[{id:'a',fingerprint:'f',sourceHint:src,family:'artwork',priority:1,name:'A',target:{key:'a'}}]).sharedPages.length,0);console.log('ARTWORK_V2 fixtures passed');}
function main(){if(process.argv[2]==='--test')return selftest();const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(p)),db=read(path.join(root,'data/companion_database.json')),q=read(process.argv[2]).queue,art=audit.artwork(fs.readFileSync(path.join(root,'index.html'),'utf8')),r=build(db,art,q),out=path.join(root,'review_output','artwork-v2');fs.mkdirSync(out,{recursive:true});for(const [k,v] of Object.entries(r))fs.writeFileSync(path.join(out,k+'.json'),JSON.stringify(v,null,2));console.log('ARTWORK_V2 '+JSON.stringify(r.summary));}
if(require.main===module)main();module.exports={build};
