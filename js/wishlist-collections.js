/* Source-indexed Wishlist collections. AQW Wiki catalog data: CC BY-SA 3.0.
 * Coverage is partial by design; current snapshot ownership is not historical ownership. */
(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFC').replace(/[’‘]/g,"'").trim().toLowerCase().replace(/\s+/g,' ');
const wiki=s=>typeof s==='string'&&/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9][a-z0-9-]{0,199}$/.test(s)?s:null;
const join=s=>typeof s==='string'&&/^\/join [a-z0-9-]{2,50}$/i.test(s)?s.toLowerCase():null;
const clean=(s,n=350)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[\u0000-\u001f\u007f]/.test(s)?s.trim():null;
// Hosted catalog categories are plural Wiki labels, while inventory Types are singular.
const types=Object.freeze({class:'Class',classes:'Class',armor:'Armor',armors:'Armor',cape:'Cape',capes:'Cape','capes-back-items':'Cape',helm:'Helm',helmet:'Helm',helmets:'Helm','helmets-hoods':'Helm',pet:'Pet',pets:'Pet','battle pet':'Pet','battle-pets':'Pet',weapon:'Weapon',weapons:'Weapon',sword:'Sword',swords:'Sword',axe:'Axe',axes:'Axe',bow:'Bow',bows:'Bow',dagger:'Dagger',daggers:'Dagger',gauntlet:'Gauntlet',gauntlets:'Gauntlet',gun:'Gun',guns:'Gun',handgun:'HandGun',handguns:'HandGun',mace:'Mace',maces:'Mace',polearm:'Polearm',polearms:'Polearm',rifle:'Rifle',rifles:'Rifle',staff:'Staff',staffs:'Staff',wand:'Wand',wands:'Wand',whip:'Whip',whips:'Whip',house:'House',houses:'House','house item':'House Item','house floor item':'House Floor Item','floor item':'House Floor Item','floor-items':'House Floor Item','house wall item':'House Wall Item','wall item':'House Wall Item','wall-items':'House Wall Item',ground:'Ground',grounds:'Ground',necklace:'Necklace',necklaces:'Necklace',housing:'House Item'});
const canonicalType=t=>Object.hasOwn(types,norm(t))?types[norm(t)]:null;
const collectible={test:t=>!!canonicalType(t)};
const events=[{name:'Frostval',source:'https://aqwwiki.wikidot.com/frostval',mapSource:'https://aqwwiki.wikidot.com/frostval-map',maps:['Frostvale','Ice Cave','Toy Factory','Snow Globe','Golden Ruins','Alpine','Ice Volcano','Snowy Vale','Frost Deep','Battlefield','IceRise Keep','Darkwinter','Ultra Frostfang','IceRise Past (Location)','Frozen Tower','Frozen Ruins','Cryostorm Tundra','Cryostorm War (Location)','Icewind Pass','Karok Vs Kezeroth!','Frostval 2016','ColdWind Valley','Ice Storm','Frostval in Peril','Light Festival','Frozensoul Queen (Location)', "Howard's Hill",'Winter Horror','Gifthulu (Location)']}];
// Additional partial map seeds from the linked Wiki event/region indexes; availability and item membership are not audited.
events.push(...[{"name":"Nulgath's Birthday","source":"https://aqwwiki.wikidot.com/nulgath-s-birthday-event","maps":["Arch Portal","Fiendshard","Originul","Fiend Past","CraggleRock"]},{"name":"Heroes Heart Day","source":"https://aqwwiki.wikidot.com/heroes-heart-day-map","maps":["Love","Love's Curse","Tournament of Hearts","Beleen's Dream","Necromance (Location)","Love Lockdown (Location)","Wheel of Love (Location)","Swaggy's Chateau","Wubbles","Canal Shore","Fezzini","Love Spell"]},{"name":"Dage's Birthday","source":"https://aqwwiki.wikidot.com/dage-s-dark-birthday","maps":["Dark Birthday","Undervoid","Dark Fortress (1)","Future Legion","Future War","Dark Path","Void Vault","Abyssal Lair","Seven Circles"]},{"name":"Lucky Day","source":"https://aqwwiki.wikidot.com/good-luck-day","maps":["Shamrock Fair","Pooka (Location)"]},{"name":"Talk Like a Pirate Day","source":"https://aqwwiki.wikidot.com/talk-like-a-pirate-day","maps":["Blood Isles","Blood Testament Isles","Pirate Blood War Hub","Pirate Blood War (Lycan)","Pirate Blood War (Vampire)","Deep Terror War (Location)","Hidden Depths","Talk Like a Pirate Day (Location)"]},{"name":"Mogloween","source":"https://aqwwiki.wikidot.com/portal-to-mogloween-event","maps":["BakeShop of Horrors","Candy Corn","Candy Shoppe","Cask","Castle Alnswick","Chromafection (Location)","Crescent Moon","Crusher","Eldritch Battletown","Franken","Masquerade","Mogloween Grave","Mystcroft","Mystcroft Forest (Location)","Necro Carnival","Necronaut (Location)","Poe Hub","That (Location)","Trick or Treat","Tricktown","Twig's Arcade","Ultra Franken","Voltabolt (Location)","Wyvern (Location)","Zorbot (Location)"]}]);
events.push(...[{"name":"New Year","source":"https://aqwwiki.wikidot.com/new-years-map","maps":["New Year","New Year's Lab","Darksun","Frostmane","Grim Attack","Everfrost Valley","Chrono Phoenix (Location)","Time Ritual (Location)"]},{"name":"Grenwog","source":"https://aqwwiki.wikidot.com/releases-2026","maps":["Grenwog (Location)","Grenwog Warren","Infinity Grenwog (Location)","Elixir Grenwog (Location)"]},{"name":"Harvest Day","source":"https://aqwwiki.wikidot.com/harvest-day","maps":["Mana Harvest","Birds with Harms","EbilCorp Mech","EbilCorp Takeover","Banquet","Fear Feast","Feast","Feast Boss","Feast of Souls","Foul Farm","Foulest Fowl (Location)","Grams","Harvest","Harvest Floats","Harvest Slayer","Harvest Zombie","Killer Kitchen","Memento","Turdraken (Location)"]}]);
const mapNorm=s=>norm(s).replace(/\s+\(location\)$/,'');
function sanitizeMeta(v){
 if(!v||typeof v!=='object'||!clean(v.key,500)||!['map','drop','shop','quest','item'].includes(v.kind))return null;
 return {key:clean(v.key,500),kind:v.kind,source:wiki(v.source),join:join(v.join),event:clean(v.event)||'',coverage:'partial'};
}
function sanitizeStep(v){
 const type=canonicalType(v?.collectionType),source=wiki(v?.source),group=clean(v?.collectionGroup);
 if(!type||!collectible.test(type)||!source||!group||v.kind!=='owned'||!clean(v.item))return null;
 return {collectionType:type,collectionGroup:group,collectionJoin:join(v.collectionJoin)};
}
function identity(s){return wiki(s.source)||null}
function isCollection(p){return p?.type==='Collection'&&!!sanitizeMeta(p.collection)}
function buildIndex(meta,acquisition,locations){
 const groups=new Map(),mapNames=new Map(),seenItems=new Set(),ambiguous=new Set();
 const entries=[...(meta?.values?.()||[])];
 for(const item of entries){if(!item?.name||!collectible.test(item.type||''))continue;const k=norm(item.name)+'|'+norm(canonicalType(item.type));if(seenItems.has(k))ambiguous.add(k);seenItems.add(k)}
 for(const arr of locations?.values?.()||[])for(const l of arr||[]){const j=join(l.join),n=clean(l.name);if(j&&n){if(!mapNames.has(j))mapNames.set(j,n);else if(mapNorm(mapNames.get(j))!==mapNorm(n))mapNames.set(j,j.slice(6))}}
 const add=(kind,title,src,j,row)=>{
  if(!clean(title))return;const key=kind+'|'+(kind==='map'?j:src||norm(title)+'|'+(j||''));
  let g=groups.get(key);if(!g){g={key,kind,title,source:src,join:j,rows:new Map()};groups.set(key,g)}
  if(!g.rows.has(row.source))g.rows.set(row.source,row);
 };
 for(const [k,a] of acquisition?.entries?.()||[]){
  const m=meta.get(k);if(!m||norm(m.name)!==norm(a?.name)||!clean(m.name)||!collectible.test(m.type||'')||!wiki(m.slug)||ambiguous.has(norm(m.name)+'|'+norm(canonicalType(m.type))))continue;
  const flags=Array.isArray(m.flags)?m.flags.map(norm):[];
  if(flags.includes('rare')||flags.includes('pseudo rare')||flags.includes('special offer')||flags.includes('beta'))continue;
  for(const method of a?.methods||[]){
   const type=norm(method.type),title=clean(method.mob||method.title),src=wiki(method.url),j=join(method.join);
   const kind=type==='mob drop'?'drop':/merge|shop/.test(type)?'shop':/quest reward/.test(type)?'quest':null;
   if(!kind||!title)continue;
   // Mob Drop URLs are often item pages, not monster pages. Group by exact mob title instead.
   const groupSource=kind==='drop'?null:src;
   const row={name:m.name,type:canonicalType(m.type),source:m.slug,group:(kind==='drop'?'Drops':kind==='shop'?'Shops':'Quest rewards')+' · '+title,join:j,seasonal:flags.includes('seasonal')};
   add(kind,title,groupSource,j,row);
   if(j){
    // A first-match monster location supplied by the legacy index is not enough
    // to assign a drop to a specific map when the monster occurs in several maps.
    const locs=kind==='drop'?(locations?.get(norm(method.mob||title))||[]):[];
    const distinct=new Set(locs.map(x=>join(x.join)).filter(Boolean));
    if(method.joinVerified===true&&(kind!=='drop'||distinct.size===1)){
     add('map',mapNames.get(j)||j.slice(6),null,j,row);
    }
   }
  }
 }
 const result=[...groups.values()].map(g=>({...g,rows:[...g.rows.values()].sort((a,b)=>a.name.localeCompare(b.name))})).sort((a,b)=>a.title.localeCompare(b.title));
 return result;
}
function search(index,q,exact=false){
 q=norm(q);if(!q)return [];
 return index.filter(g=>[g.title,g.join?.slice(6),g.source?.split('/').pop()].some(v=>v&&(exact?norm(v)===q:norm(v).includes(q)))).slice(0,exact?50:20);
}
function eventGroups(index,event){
 const accepted=new Set(event.maps.map(mapNorm));
 return index.filter(g=>g.kind==='map'&&accepted.has(mapNorm(g.title))).map(g=>({...g,event:event.name,rows:g.rows.filter(r=>r.seasonal)})).filter(g=>g.rows.length);
}
function wikiSelection(meta,request){
 if(!request||!['drop','shop','quest'].includes(request.kind)||!wiki(request.source)||!clean(request.title)||!Array.isArray(request.slugs)||request.slugs.length>500)return null;
 const targets=new Set(request.slugs.filter(x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,199}$/.test(x)));
 const rows=[],seen=new Set(),byName=new Map();
 for(const item of meta?.values?.()||[]){if(!item?.name||!collectible.test(item.type||''))continue;const k=norm(item.name)+'|'+norm(canonicalType(item.type));byName.set(k,(byName.get(k)||0)+1)}
 for(const item of meta?.values?.()||[]){
  const src=wiki(item?.slug),k=norm(item?.name)+'|'+norm(canonicalType(item?.type)),flags=Array.isArray(item?.flags)?item.flags.map(norm):[];
  if(!src||!targets.has(src.split('/').pop())||!clean(item.name)||!collectible.test(item.type||'')||byName.get(k)!==1||seen.has(src)||flags.some(f=>['rare','pseudo rare','special offer','beta'].includes(f)))continue;
  seen.add(src);rows.push({name:item.name,type:canonicalType(item.type),source:src,group:'Wiki listing · '+request.title,join:null,seasonal:flags.includes('seasonal')})
 }
 return {key:request.kind+'|'+request.source,kind:request.kind,title:request.title,source:request.source,join:null,rows:rows.sort((a,b)=>a.name.localeCompare(b.name))};
}
function parseLink(hash){
 if(typeof hash!=='string'||!hash.startsWith('#aqwc-collection?')||hash.length>65000)return null;
 const p=new URLSearchParams(hash.slice('#aqwc-collection?'.length)),kind=p.get('kind'),title=clean(p.get('title')),source=wiki(p.get('source'));
 if(!['event','map','drop','shop','quest'].includes(kind)||!title||!source)return null;
 const slugs=p.getAll('item');if(slugs.length>500||slugs.some(x=>! /^[a-z0-9][a-z0-9-]{0,199}$/.test(x)))return null;
 return {kind,title,source,slugs};
}
function makeProject(group,rows,id,now){
 const collection=sanitizeMeta({key:group.key,kind:group.kind,source:group.source,join:group.join,event:group.event});
 if(!collection||!clean(group.title)||!Array.isArray(rows))throw Error('Invalid collection');
 const seen=new Set(),steps=[];
 for(const row of rows){const source=wiki(row.source);if(!source||seen.has(source)||!clean(row.name)||!collectible.test(row.type||'')||!clean(row.group))continue;seen.add(source);steps.push({id:id(),kind:'owned',label:row.name,item:row.name,target:1,status:'unknown',source,collectionType:canonicalType(row.type),collectionGroup:row.group,collectionJoin:join(row.join)})}
 if(!steps.length)throw Error('No eligible items');
 return {id:id(),name:(group.event?group.event+' — ':'')+group.title,type:'Collection',createdAt:now,steps,collection};
}
function addGroups(projects,groups,id,now){
 const next=projects.slice(),already=new Set();
 for(const p of next)if(isCollection(p))for(const s of p.steps||[])if(identity(s))already.add(identity(s));
 let added=0,created=0;
 for(const g of groups){const rows=g.rows.filter(r=>!already.has(r.source));if(!rows.length)continue;
  const p=makeProject(g,rows,id,now),i=next.findIndex(x=>isCollection(x)&&x.collection.key===p.collection.key&&x.collection.event===p.collection.event);
  if(i>=0)next[i]={...next[i],steps:[...next[i].steps,...p.steps]};else{next.push(p);created++}
  for(const s of p.steps){already.add(identity(s));added++}
 }
 return {projects:next,added,created};
}
function state(step,read){if(!sanitizeStep(step))return 'unknown';const n=read(step.item,step.collectionType);return n===null||n===undefined?'unknown':n>0?'owned':'missing'}
function progress(p,read){const states=(p.steps||[]).map(s=>state(s,read));return {total:states.length,owned:states.filter(s=>s==='owned').length,unknown:states.filter(s=>s==='unknown').length}}
function milestones(projects,read){
 const unique=new Set(),completed=new Set();
 for(const p of projects.filter(isCollection)){const steps=p.steps||[];for(const s of steps)if(state(s,read)==='owned')unique.add(identity(s));const v=progress(p,read);if(v.total&&v.total===v.owned)completed.add(p.collection.key+'|'+p.collection.event)}
 return [{name:'The Collector',value:unique.size,goal:25,detail:'Unique tracked items currently owned'},{name:'Loot Master',value:unique.size,goal:100,detail:'Unique tracked items currently owned'},{name:'Collection Hunter',value:completed.size,goal:10,detail:'Selected collections currently complete'}];
}
const api={norm,wiki,join,canonicalType,events,sanitizeMeta,sanitizeStep,isCollection,buildIndex,search,eventGroups,wikiSelection,parseLink,makeProject,addGroups,state,progress,milestones};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AQWCWishlistCollections=api;
})(typeof globalThis==='object'?globalThis:this);
