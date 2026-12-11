#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),c=require('../js/wishlist-collections.js'),q=require('./quality_center.cjs');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),norm=s=>c.norm(s).replace(/\s+\(location\)$/,'');
function build(db){
 const report=q.seasonal(db),acq=new Map(),meta=new Map(),maps=new Map(),seeds=new Map(),group=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
 for(const [key,v] of db.items)group(meta,key,v);for(const [key,v] of db.acquisition)group(acq,key,v);
 for(const rows of db.locations.map(x=>x[1]))for(const l of rows||[]){const j=c.join(l.join);if(j&&l.name){if(!maps.has(j))maps.set(j,new Set());maps.get(j).add(norm(l.name));}}
 for(const e of c.events)for(const m of e.maps)group(seeds,norm(m),{event:e.name,map:m,eventSource:e.mapSource||e.source});
 const assigned=[],pending=[],pageTargets=new Map();
 for(const row of report.unassigned){
 const matches=(acq.get(row.key)||[]).filter(v=>v.name===row.name&&c.wiki(v.wiki)===c.wiki(row.source)),m=(meta.get(row.key)||[]).filter(v=>v.name===row.name&&c.wiki(v.slug)===c.wiki(row.source)),leads=[];
 if(matches.length===1&&m.length===1&&(meta.get(row.key)||[]).length===1&&(acq.get(row.key)||[]).length===1){
 for(const method of matches[0].methods||[]){const j=c.join(method.join),names=maps.get(j),type=c.norm(method.type),source=c.wiki(method.url);if(!j||!names||names.size!==1||!source)continue;
 const name=[...names][0],events=seeds.get(name)||[];if(events.length!==1)continue;
 let verified=method.joinVerified===true;
 if(type==='mob drop'){const loc=db.locations.filter(([k])=>c.norm(k)===c.norm(method.mob||method.title)).flatMap(x=>x[1]||[]),joins=new Set(loc.map(l=>c.join(l.join)).filter(Boolean));verified=verified&&loc.length>0&&loc.every(l=>c.join(l.join))&&joins.size===1&&joins.has(j);}
 leads.push({...events[0],join:j,methodSource:source,verifiedLocalJoin:verified});}
 }
 const distinct=new Set(leads.map(l=>l.event)),status=leads.length&&distinct.size===1&&leads.every(l=>l.verifiedLocalJoin)?'local-association-candidate':leads.length?'needs-map-or-event-review':'no-exact-local-association';
 const r={...row,status,leads,availability:'unverified'};(status==='local-association-candidate'?assigned:pending).push(r);
 const source=c.wiki(row.source);if(source){if(!pageTargets.has(source))pageTargets.set(source,{source,priority:3,families:['seasonal'],targets:[]});pageTargets.get(source).targets.push({kind:'seasonal-review',id:hash([row.key,row.name,source]),name:row.name,key:row.key,families:['seasonal']});}
 }
 const missingMaps=report.events.flatMap(e=>e.pendingMaps.map(map=>({event:e.name,map,sourceHint:c.wiki(e.source),status:'needs-source-review'})));
 return {summary:{unassigned:report.unassigned.length,localCandidates:assigned.length,pending:pending.length,missingSeedMaps:missingMaps.length,sharedPages:pageTargets.size,externalCalls:0,productionApplied:0},assigned,pending,missingMaps,pageTargets:[...pageTargets.values()],scope:'Local association leads only; no current availability or automatic membership changes'};
}
function selftest(){const src='https://aqwwiki.wikidot.com/example',db={items:[['x',{name:'X',slug:src,type:'Sword',flags:['Seasonal']}]],acquisition:[['x',{name:'X',wiki:src,methods:[{type:'Shop',title:'Example',url:src,join:'/join frostvale',joinVerified:false}]}]],locations:[['mob',[{name:'Frostvale',join:'/join frostvale'}]]]};const r=build(db);assert.equal(r.summary.unassigned,1);assert.equal(r.pending[0].status,'needs-map-or-event-review');assert.equal(r.summary.localCandidates,0);assert.equal(r.pageTargets[0].source,src);console.log('SEASONAL_V2 fixtures passed');}
function main(){if(process.argv[2]==='--test')return selftest();const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'))),r=build(db),out=path.join(root,'review_output','seasonal-v2');fs.mkdirSync(out,{recursive:true});for(const [k,v] of Object.entries(r))fs.writeFileSync(path.join(out,k+'.json'),JSON.stringify(v,null,2));console.log('SEASONAL_V2 '+JSON.stringify(r.summary));}
if(require.main===module)main();module.exports={build};
