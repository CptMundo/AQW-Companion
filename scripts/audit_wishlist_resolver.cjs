#!/usr/bin/env node
'use strict';
// Read-only audit. Run the actual pure resolver extracted from index.html, without starting
// the site, reading browser data or fetching the network. Fail if extraction anchors drift.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
const structural=require('./audit_recipe_catalog.cjs');
const norm=s=>String(s??'').trim().toLowerCase().replace(/[’‘]/g,"'");
function extract(html,start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 if(a<0||b<0||html.indexOf(start,a+start.length)!==-1)throw Error('Resolver extraction anchor changed: '+start);
 return html.slice(a,b);
}
function runtime(db,html=fs.readFileSync(path.join(root,'index.html'),'utf8')){
 const api=require('../js/recipe-integrity.js'),deps=require('../js/quest-dependencies.js'),routes=require('../js/wishlist-routes.js');
 const code=[
  extract(html,'const starterProjects=[','function normalizedName'),
  extract(html,'function normalizedName','function wikiCommunityUrl'),
  extract(html,'function communityProject(name)','function normalizeCommunityData'),
  extract(html,'function getRecipe(name)','function getSuggestions'),
  extract(html,'const acquisitionCatalog = [','// AQWWiki uses category suffixes')
 ].join('\n');
 const ctx=vm.createContext({window:{AQWCRecipeIntegrity:api,AQWCDependencies:deps,AQWCWishlistRoutes:routes},input:db});
 vm.runInContext(code+'\ncommunityItems=new Map(input.items);communityAcquisition=new Map(input.acquisition);globalThis.auditRuntime={getRecipe,communityKey,acquisitionFor,catalog,acquisitionCatalog};',ctx,{timeout:5000});
 return ctx.auditRuntime;
}
const rows=x=>Array.isArray(x)?x:[];
const valid=([name,n])=>typeof name==='string'&&name.trim()&&Number.isSafeInteger(n)&&n>0;
function materialMap(list){
 const result=new Map();
 for(const row of rows(list)){if(!Array.isArray(row)||!valid(row))continue;const k=norm(row[0]);result.set(k,(result.get(k)||0)+row[1]);}
 return result;
}
function compare(actual,expected){const a=materialMap(actual),b=materialMap(expected);
 return {missing:[...b].filter(([k])=>!a.has(k)),different:[...b].filter(([k,n])=>a.has(k)&&a.get(k)!==n).map(([k,n])=>({item:k,expected:n,actual:a.get(k)})),extra:[...a].filter(([k])=>!b.has(k))};
}
const same=d=>!d.missing.length&&!d.different.length&&!d.extra.length;
const positive=list=>rows(list).filter(r=>Array.isArray(r)&&valid(r));
function candidates(entry){
 const out=[];function add(kind,source,ingredients){if(positive(ingredients).length)out.push({kind,source:source||null,ingredients:rows(ingredients)});}
 if(entry?.complete==='community-merge')add('compiled-merge',entry.wiki,entry.ingredients);
 else if(entry?.complete!=='community-quest')add('compiled-ingredients',entry?.wiki,entry?.ingredients);
 for(const r of rows(entry?.cleanupMergeRoutes))add('merge-shop',r?.source,r?.ingredients);
 for(const r of rows(entry?.questRoutes))add('quest',r?.source,r?.ingredients);
 return out;
}
const evidence=[{name:'Sovereign of Storms',source:'https://aqwwiki.wikidot.com/sovereign-of-storms',checked:'2026-11-30',scope:'Direct merge only; indexed Wiki text, not in-game confirmation; dependencies/access not reviewed.',ingredients:[["Lothian's Lightning",10],["StormKing's Storm Bolt",1],["Skye Warden of the East",1],["Skye Warden of the West",1],["Skye Warden of the South",1],["Queen Iona's Royal Attire",1]]}];
// Explicit source transcription; leave Bright Blade of Destiny unresolved because its numbered ingredient is not an established inventory alias.
evidence.push(...[
 {
  "name": "Blade of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Blessed Barium of Destiny",
    1
   ],
   [
    "Spirit Orb (Misc)",
    15
   ],
   [
    "Loyal Spirit Orb",
    1
   ],
   [
    "Brilliant Aura",
    1
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Blinding Blade of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Blade of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Broadsword of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Glorious Gold of Destiny",
    1
   ],
   [
    "Spirit Orb (Misc)",
    20
   ],
   [
    "Loyal Spirit Orb",
    1
   ],
   [
    "Brilliant Aura",
    1
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Bright Broadsword of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Broadsword of Destiny",
    1
   ],
   [
    "Advanced Weapon Kit",
    1
   ],
   [
    "Bright Aura",
    1
   ],
   [
    "Undead Energy",
    25
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Blinding Broadsword of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Broadsword of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Daggers of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Almighty Aluminum of Destiny",
    1
   ],
   [
    "Spirit Orb (Misc)",
    50
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Bright Daggers of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Undead Energy",
    50
   ],
   [
    "Daggers of Destiny",
    1
   ],
   [
    "Advanced Weapon Kit",
    1
   ],
   [
    "Spirit Orb (Misc)",
    75
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Blinding Daggers of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Daggers of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Bow of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Sanctified Silver of Destiny",
    1
   ],
   [
    "Undead Energy",
    17
   ],
   [
    "Spirit Orb (Misc)",
    13
   ],
   [
    "Loyal Spirit Orb",
    1
   ],
   [
    "Brilliant Aura",
    1
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Bright Bow of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bow of Destiny",
    1
   ],
   [
    "Advanced Weapon Kit",
    1
   ],
   [
    "Loyal Spirit Orb",
    3
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Blinding Bow of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Bow of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Mace of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Celestial Copper of Destiny",
    1
   ],
   [
    "Undead Energy",
    7
   ],
   [
    "Spirit Orb (Misc)",
    20
   ],
   [
    "Loyal Spirit Orb",
    1
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Bright Mace of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Mace of Destiny",
    1
   ],
   [
    "Advanced Weapon Kit",
    1
   ],
   [
    "Bright Aura",
    2
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Blinding Mace of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Mace of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Scythe of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Basic Weapon Kit",
    1
   ],
   [
    "Immortal Iron of Destiny",
    1
   ],
   [
    "Undead Energy",
    10
   ],
   [
    "Spirit Orb (Misc)",
    10
   ],
   [
    "Loyal Spirit Orb",
    2
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Bright Scythe of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Scythe of Destiny",
    1
   ],
   [
    "Advanced Weapon Kit",
    1
   ],
   [
    "Brilliant Aura",
    2
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Blinding Scythe of Destiny",
  "type": "Weapon",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Scythe of Destiny",
    1
   ],
   [
    "Ultimate Weapon Kit",
    1
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Bright Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Loyal Spirit Orb",
    50
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Brilliant Aura",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Bright Aura",
    25
   ]
  ],
  "aliases": {}
 },
 {
  "name": "Loyal Spirit Orb",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Spirit Orb (Misc)",
    100
   ]
  ],
  "aliases": {
   "spirit orb": "spirit orb (misc)"
  }
 },
 {
  "name": "Spirit Orb (Misc)",
  "type": "Misc",
  "source": "https://aqwwiki.wikidot.com/light-merge",
  "checked": "2026-11-30",
  "scope": "Direct Light Merge shop listing; other routes and inventory item identity not certified.",
  "ingredients": [
   [
    "Undead Energy",
    50
   ]
  ],
  "aliases": {}
 }
]);
const reviewedNonItems=[
 {
  "name": "#1 Battle Babysitter Character Page Badge",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/blinding-light-of-destiny-s-quests",
  "note": "Character page badge, not inventory reward. Sir Kut Defeated ×1; second source https://aqwwiki.wikidot.com/kyger-s-quests confirms Meet Kyger at the Axe ×1. No material recipe.",
  "checked": "2026-11-30"
 },
 {
  "name": "Drakath's Epic Armor Character Page Badge",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/confrontation-s-quests",
  "note": "Character page badge, not inventory reward. Build Drakath's Armor requires Chaos rank 10 and owning BLoD; alternative Drakath's Armor Badge requires Original Drakath Armor and no items. Do not require expensive turn-in for existing armor owners.",
  "checked": "2026-11-30"
 },
 {
  "name": "Fowl Victory Character Page Badge",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/cysero-s-quests",
  "note": "Character page badge, not inventory reward. Flaming Feather ×1; historical rare section, completion only once where indicated. Source lines 3017–3024, 3095–3115.",
  "checked": "2026-11-30"
 },
 {
  "name": "Frost Defanged Character Page Badge",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/yorumi-eienyuki-s-quests",
  "note": "Character page badge, not inventory reward. Frostfang Defeated ×1; Good and Evil routes, second source https://aqwwiki.wikidot.com/issik-the-vile-s-quests. No inventory recipe.",
  "checked": "2026-11-30"
 },
 {
  "name": "Golden Laurel Character Page Badge",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/aranx-s-quests",
  "note": "Character page badge, not inventory reward. Golden Laurel Challenge follows previous stage and requires Golden Laurel ×1 from Queen of Hope. Do not conflate Aeriel Laurel with final badge.",
  "checked": "2026-11-30"
 },
 {
  "name": "Defend Castle",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/rufus-quests",
  "note": "False acquisition candidate: Defend Castle is a mini-game referenced in reward notes for Throwing Axes, Ice Storm and Fireball. Not the reward of those quests.",
  "checked": "2026-11-30"
 },
 {
  "name": "Lost Celebration Items",
  "type": "Other",
  "source": "https://aqwwiki.wikidot.com/akiba-guard-s-quests",
  "note": "False acquisition candidate: quest link referenced by Bathed Lion, Crate full of lettuce and Crate full of fireworks reward notes, not an item granted by those quests.",
  "checked": "2026-11-30"
 }
];
const isClass=type=>/^(?:class|classes)$/i.test(String(type||''));
function compareSource(actual,verified){const aliases=verified.aliases||{};return compare(actual.map(([name,count])=>[Object.hasOwn(aliases,norm(name))?aliases[norm(name)]:name,count]),verified.ingredients);}
function audit(db,resolver=runtime(db)){
 const base=structural.audit(db);
 const acq=new Map(db.acquisition),itemMap=new Map(db.items),names=new Map();
 const add=(key,value)=>{const name=value?.name||key;if(typeof name!=='string'||!name.trim())return;const id=norm(name)+'|'+String(value?.type||'');if(!names.has(id))names.set(id,{name,type:value?.type||null,key});};
 for(const [k,v] of db.items)add(k,v);
 // Include acquisition-only names, without losing distinct item/category variants.
 for(const [k,v] of db.acquisition)if(!itemMap.has(k))add(k,v);
 for(const v of [...resolver.catalog,...resolver.acquisitionCatalog])if(![...names.values()].some(x=>norm(x.name)===norm(v.name)))add(norm(v.name),v);
 for(const e of evidence)if(![...names.values()].some(x=>norm(x.name)===norm(e.name)))add(norm(e.name),{name:e.name,type:e.type||'Class'});
 const queue=[],counts=Object.create(null),byType=Object.create(null),resolved=new Map(),duplicateKeys=new Map();
 for(const [k,v] of db.items){const key=resolver.communityKey(v?.name||k);duplicateKeys.set(key,(duplicateKeys.get(key)||0)+1);}
 const resolve=name=>{if(!resolved.has(name)){try{resolved.set(name,{recipe:resolver.getRecipe(name)})}catch(e){resolved.set(name,{error:String(e.message)})}}return resolved.get(name)};
 for(const v of names.values()){
  const entry=acq.get(resolver.communityKey(v.name)),ref=resolver.acquisitionFor(v.name),routes=candidates(entry),result=resolve(v.name),steps=rows(result.recipe?.steps);
  const actual=steps.filter(s=>s&&s.requirementKind!=='possess'&&['material','owned'].includes(s.kind)&&s.item&&norm(s.item)!==norm(v.name)&&!(s.kind==='owned'&&/^verus doomknight(?: \(class\))?$/.test(norm(v.name))&&/^verus doomknight(?: \(class\))?$/.test(norm(s.item)))).map(s=>[s.item,s.target??1]);
  const findings=[];const flag=x=>{if(!findings.includes(x))findings.push(x)};
  if(result.error)flag('resolver-error');
  if(!result.recipe)flag('no-resolved-checklist');
  if(result.recipe&&!actual.length&&steps.every(s=>s?.kind==='owned'&&norm(s.item)===norm(v.name)))flag('ownership-only');
  if(routes.length&&!actual.length)flag('known-ingredients-not-in-checklist');
  const comparisons=routes.map(r=>({kind:r.kind,source:r.source,diff:compare(actual,r.ingredients)}));
  if(routes.length&&actual.length&&!comparisons.some(x=>same(x.diff)))flag('checklist-differs-from-all-catalog-candidates');
  if(new Set(routes.map(r=>JSON.stringify([...materialMap(r.ingredients)].sort()))).size>1)flag('multiple-candidate-routes');
  if(rows(entry?.cleanupMergeRoutes).some(r=>positive(r.ingredients).length)&&!positive(entry?.ingredients).length)flag('merge-shop-ingredients-only-in-secondary-field');
  if(!entry&&!ref)flag('no-acquisition-record');
  if(!ref?.wiki&&!rows(ref?.methods).some(m=>m?.url))flag('no-source-link');
  if((duplicateKeys.get(resolver.communityKey(v.name))||0)>1)flag('normalized-identity-collision');
  if(actual.some(r=>!valid(r)))flag('invalid-resolved-quantity');
  const reviewedRow=require('../js/wishlist-routes.js').reviewedData(v.name);
  const verified=evidence.find(e=>norm(e.name)===norm(v.name))||(reviewedRow?{ingredients:reviewedRow.ingredients,scope:'direct-only'}:null);
  const sourceComparison=verified?compareSource(actual,verified):null;
  if(verified&&!same(sourceComparison))flag('direct-source-mismatch');
  // Direct quantities/methods transcribed from source pages; comparison is regression against that transcription, not a fresh independent source fetch.
  const nonItem=!verified&&reviewedNonItems.find(x=>norm(x.name)===norm(v.name)&&x.type===v.type);
  const status=verified?(same(sourceComparison)?(reviewedRow&&!reviewedRow.ingredients.length?'method-source-reviewed':'direct-source-match'):'direct-source-mismatch'):nonItem&&!result.error&&!actual.length?'non-item-source-reviewed':'unverified';
  const priority=verified||result.error||findings.includes('known-ingredients-not-in-checklist')?1:isClass(v.type)?2:findings.length?3:4;
  for(const f of findings)counts[f]=(counts[f]||0)+1;
  const type=v.type||'Unknown';const bucket=byType[type]??(byType[type]={total:0,withFindings:0});bucket.total++;if(findings.length)bucket.withFindings++;
  queue.push({...v,priority,status,findings,source:ref?.wiki||entry?.wiki||null,steps:actual,possessionSteps:steps.filter(s=>s?.requirementKind==='possess').map(s=>[s.item,s.target??1]),manualSteps:steps.filter(s=>s?.kind==='manual').map(s=>s.label),candidateRoutes:comparisons,sourceComparison,reviewedSource:verified?.source||reviewedRow?.source||nonItem?.source||null,reviewScope:verified?.scope||reviewedRow?.note||nonItem?.note||null,sourceComparisonAliases:verified?.aliases||null});
 }
 queue.sort((a,b)=>a.priority-b.priority||a.name.localeCompare(b.name)||String(a.type).localeCompare(String(b.type)));
 return {schemaVersion:1,scope:'Full public catalog and curated resolver coverage; structural and runtime audit, not full live source review',catalogHash:base.publicationDataSha256,metrics:base.metrics,total:queue.length,counts,byType,evidence,queue,structuralIssues:base.issues};
}
function markdown(r){return ['# Wishlist resolver audit','',r.scope,'','Catalog hash: '+r.catalogHash,'Review rows: '+r.total,'','| Finding | Occurrences |','|---|---:|',...Object.entries(r.counts).sort((a,b)=>b[1]-a[1]).map(([k,n])=>'| '+k+' | '+n+' |'),'','Counts overlap. Missing recipes can be normal for drops, purchases, rare items or entitlement rewards. Candidate differences are review signals, not proven game errors. Direct reviewed rows are compared to transcribed source evidence, not fresh live fetches. No complete dependency chain is certified.','','## Sovereign of Storms',...r.queue.filter(x=>norm(x.name)==='sovereign of storms').map(x=>'- '+x.status+': '+JSON.stringify(x.sourceComparison)),'','Full per-item queue: wishlist-audit.json.'].join('\n')+'\n'}
if(require.main===module){const file=process.argv[2]||path.join(root,'data','companion_database.json'),out=process.argv[3]||path.join(root,'review_output','wishlist-audit');const db=JSON.parse(fs.readFileSync(file,'utf8'));const report=audit(db);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'wishlist-audit.json'),JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(out,'wishlist-audit.md'),markdown(report));const classes=report.queue.filter(r=>isClass(r.type));fs.writeFileSync(path.join(out,'class-review-queue.json'),JSON.stringify({catalogHash:report.catalogHash,total:classes.length,rows:classes},null,2)+'\n');console.log(markdown(report));console.log('Class review rows: '+classes.length+'; direct/method reviewed: '+classes.filter(r=>r.status==='direct-source-match'||r.status==='method-source-reviewed').length);}
module.exports={runtime,audit,compare,compareSource,isClass,candidates,evidence,markdown};
