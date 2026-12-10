'use strict';
// Read-only catalog audit. Never promotes candidates or modifies user data.
const fs=require('node:fs');
const path=require('node:path');
const c=require('../js/wishlist-collections.js');
function audit(c,bundle){
 const meta=new Map(bundle.items),acquisition=new Map(bundle.acquisition),locations=new Map(bundle.locations);
 const index=c.buildIndex(meta,acquisition,locations);
 const mapName=s=>c.norm(s).replace(/\s+\(location\)$/,'');
 const mapRows=new Map();
 for(const rows of locations.values())for(const l of rows||[]){
  const j=c.join(l.join);if(!j||!l.name)continue;
  const k=mapName(l.name);if(!mapRows.has(k))mapRows.set(k,new Set());mapRows.get(k).add(j);
 }
 const byJoin=new Map(index.filter(g=>g.kind==='map').map(g=>[g.join,g]));
 return {catalogItems:meta.size,sourceGroups:index.length,coverage:'partial catalog only; no live availability or exhaustive event verification',events:c.events.map(event=>{
  const picked=c.eventGroups(index,event),byName=new Map(picked.map(g=>[mapName(g.title),g]));
  const maps=event.maps.map(name=>{
   const key=mapName(name),group=byName.get(key),joins=[...(mapRows.get(key)||[])].sort();
   const related=joins.map(j=>byJoin.get(j)).filter(Boolean);
   const alternativeCandidates=new Set(related.flatMap(g=>g.rows.filter(r=>r.seasonal).map(r=>r.source)));
   const sourceOnly=new Set(index.filter(g=>g.kind!=='map'&&joins.includes(g.join)).flatMap(g=>g.rows.filter(r=>r.seasonal).map(r=>r.source)));
   return {name,joins,selectedCandidates:group?.rows.length||0,relatedMapCandidates:alternativeCandidates.size,sourceCandidates:sourceOnly.size,status:group?'matched':!joins.length?'no location evidence':alternativeCandidates.size?'review map name mismatch':sourceOnly.size?'review unassigned sources':'no eligible seasonal candidates'};
  });
  return {name:event.name,seedMaps:maps.length,matchedMaps:maps.filter(m=>m.status==='matched').length,uniqueSelectedCandidates:new Set(picked.flatMap(g=>g.rows.map(r=>r.source))).size,maps};
 })};
}
module.exports=audit;
if(require.main===module){const bundle=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../data/companion_database.json'),'utf8'));console.log(JSON.stringify(audit(c,bundle),null,2));}
