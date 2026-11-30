'use strict';
const assert=require('node:assert/strict');
const {runtime,audit,compare,evidence}=require('./audit_wishlist_resolver.cjs');
const entries=[['sovereign of storms',{name:'Sovereign of Storms',type:'Class',wiki:evidence[0].source,ingredients:[],cleanupMergeRoutes:[{source:'https://aqwwiki.wikidot.com/lothian-treasury',ingredients:evidence[0].ingredients}],methods:[{type:'Merge/Shop'}]}],['fixture alternative',{name:'Fixture Alternative',type:'Class',ingredients:[],questRoutes:[{quest:'A',ingredients:[['Token A',2]]},{quest:'B',ingredients:[['Token B',3]]}]}],['fixture known',{name:'Fixture Known',type:'Weapon',wiki:'https://aqwwiki.wikidot.com/fixture-known',complete:'community-merge',ingredients:[['Token A',2]]}]];
const db={items:[...entries.map(([k,v])=>[k,{name:v.name,type:v.type}]),['token a',{name:'Token A',type:'Misc'}],['token b',{name:'Token B',type:'Misc'}]],acquisition:entries,locations:[]};
const r=runtime(db);assert.equal(r.getRecipe('Sovereign of Storms').steps.filter(x=>x.item).length,6);
assert.equal(r.getRecipe('Fixture Alternative'),null);
assert.equal(r.getRecipe('Fixture Known').steps[0].target,2);
const report=audit(db,r);const entry=n=>report.queue.find(x=>x.name===n);
assert.equal(entry('Sovereign of Storms').status,'direct-source-match');assert.equal(entry('Sovereign of Storms').sourceComparison.missing.length,0);assert.ok(entry('Sovereign of Storms').findings.includes('merge-shop-ingredients-only-in-secondary-field'));
assert.ok(entry('Fixture Alternative').findings.includes('multiple-candidate-routes'));assert.equal(entry('Fixture Known').status,'unverified');assert.equal(entry('Token A').status,'unverified');
assert.deepEqual(compare([['A',2],['C',1]],[['A',3],['B',1]]),{missing:[['b',1]],different:[{item:'a',expected:3,actual:2}],extra:[['c',1]]});
console.log('WISHLIST_RESOLVER_AUDIT_FIXTURE_PASSED');

const api=require('../js/wishlist-routes.js'),source='https://aqwwiki.wikidot.com/example';
const second={cleanupMergeRoutes:[{source,ingredients:[['Token A',2]]}]};
assert.equal(api.select('Other item','Weapon',second,null).steps[0].target,2);
const quest={questRoutes:[{source,quest:'Final quest',ingredients:[['Token A',3]],prerequisites:[{kind:'level',label:'Reach level 80'}]}]};
assert.equal(api.select('Other item','Class',quest,{name:'Other item',steps:[{kind:'owned',item:'Other item',label:'Own Other item'}]}).steps.find(s=>s.item==='Token A').target,3);
assert.equal(api.select('Other item','Class',{questRoutes:[...quest.questRoutes,{source,quest:'Alternate',ingredients:[['Token B',2]]}]},null),null);
assert.equal(api.select('Other item','Class',{questRoutes:[...quest.questRoutes,{source,quest:'Unknown',ingredients:[]}]},null),null);
assert.equal(api.select('Other item','Class',{cleanupMergeRoutes:[{source,ingredients:[['Other item (Class)',1]]}]},null),null);
assert.equal(api.select('Other item','Class',{cleanupMergeRoutes:[{source,ingredients:[['Token A',1.5]]}]},null),null);
assert.equal(api.select('Other item','Class',{cleanupMergeRoutes:[{source,ingredients:[['Token A',1],['Token A',2]]}]},null),null);
const original={id:'existing',kind:'owned',item:'Sovereign of Storms',label:'Own Sovereign of Storms',target:1,status:'unknown'};
const p={name:'Sovereign of Storms',steps:[original,{kind:'manual',label:api.UNKNOWN,status:'unknown'}]};
assert.ok(api.fill(p,api.reviewed(p.name),s=>({...s,id:s.label,status:'unknown'})));assert.equal(p.steps[0],original);assert.equal(p.steps.length,9);assert.equal(api.fill(p,api.reviewed(p.name),s=>s),false);
const custom={name:p.name,steps:[original,{kind:'manual',label:'My custom step',status:'done'}]};const before=JSON.stringify(custom);assert.equal(api.fill(custom,api.reviewed(custom.name),s=>s),false);assert.equal(JSON.stringify(custom),before);
console.log('WISHLIST_ROUTE_RESOLUTION_PASSED');

assert.equal(api.select('Other item','Misc',{complete:'community-merge',wiki:source,ingredients:[['Token A',2]],questRoutes:[{source,quest:'Unparsed alternate',ingredients:[]}]},null).steps[0].target,2);
assert.equal(api.select('Other item','Misc',{complete:'community-merge',wiki:source,ingredients:[['Token A',2]],cleanupMergeRoutes:[{source,ingredients:[['Token A',1],['Token A',3]]}]},null),null);

const reviewedCases=[
 ['ArchMage',6,'Elemental Binding',250],['Dragon of Time',4,"Icewing's Laurel",30],['Legion Revenant',3,"Revenant's Spellscroll",20],['Lich',3,"Nicto's Necronomicon",1],['Frost SpiritReaver (Class)',2,'Glaceran Attunement',15],['Timeless Dark Caster (Quest)',1,'Bone Sigil',1],
 ['Skye Warden of the East',3,'Liquid Gold Solution',150],['Skye Warden of the West',3,'Solid Gold Alloy',36],['Skye Warden of the South',3,'Golden Catalyst',60],["Queen Iona's Royal Attire",2,"Skye's Lightning",60],["Nicto's Necronomicon",4,'Pristine Skull',66],["Klaatu's Necronomicon",4,'Sapphire Orb',113],['Ice-Ninth',3,'Ice Diamond',3],['Glaceran Attunement',4,'Necrotic Orb',2]
];
for(const [name,count,item,n] of reviewedCases){const r=api.reviewed(name);assert.equal(r.steps.filter(s=>s.item).length,count);assert.equal(r.steps.find(s=>s.item===item).target,n);assert.ok(api.reviewedAcquisition(name).wiki.startsWith('https://aqwwiki.wikidot.com/'));assert.equal(runtime(db).getRecipe(name).source,r.source)}
assert.ok(api.reviewed('Infinite Dark Caster (0 AC)').steps.some(s=>s.label.includes('Bone Sigil')));assert.equal(api.reviewed('Infinite Dark Caster (AC)').steps.some(s=>s.item==='Bone Sigil'),false);assert.ok(api.reviewed('Infinite Dark Caster (AC)').steps.some(s=>s.label.includes('2,000 AC')));
assert.equal(api.reviewed('Giftbox (Armor)'),null);assert.ok(api.reviewed('Giftbox (Class)').steps.some(s=>s.label.includes('ClawSuit')));
assert.equal(api.reviewed('Frost SpiritReaver (Armor)'),null);
assert.equal(api.reviewed('Timeless Dark Caster (Quest)').steps.filter(s=>s.item).length,1);
const lichBaseline={name:'Lich',steps:[{label:'Collect 6,666 Bone Dust for the Klaatu path',kind:'material',item:'Bone Dust',target:6666},{label:'Verify Klaatu, Verata and Nicto quest paths',kind:'manual'},{label:'Complete remaining Lich unlock requirements',kind:'manual'}]};
const lichSaved={name:'Lich',steps:lichBaseline.steps.map(s=>({...s,status:'unknown'}))};assert.ok(api.upgradeLich(lichSaved,lichBaseline,s=>({...s,status:'unknown'})));assert.equal(lichSaved.steps.some(s=>s.item==='Bone Dust'),false);assert.equal(api.upgradeLich(lichSaved,lichBaseline,s=>s),false);
const lichCustom={name:'Lich',steps:lichBaseline.steps.map(s=>({...s,status:'done'}))};assert.equal(api.upgradeLich(lichCustom,lichBaseline,s=>s),false);
console.log('CLASS_DIRECT_REVIEW_BATCH1_PASSED');

const batch3b=[['Chaos Avenger',6,'Fragment of Mount Doomskull',1300],['Arcana Invoker',1,"21 - The World's Voyage",1],['Hollowborn Vindicator',1,'Condensed Grace',4],['LightCaster (Class)',1,"Aranx's Pure Light",1],['Parallel Chaos Amulet',1,'Champion Drakath Insignia',20],['Fragments of the Lords A',6,"Escherion's Robe",1],['Fragments of the Lords B',6,'Xiang Chaos',1]];
for(const [name,count,item,target] of batch3b){const recipe=runtime(db).getRecipe(name);assert.equal(recipe.steps.filter(s=>s.item).length,count);assert.equal(recipe.steps.find(s=>s.item===item).target,target)}
assert.equal(api.reviewedData('Arcana Invoker').stages.flatMap(s=>s.items).length,22);
assert.equal(api.reviewedData('Condensed Grace').alternatives.length,2);assert.equal(api.reviewedData('Condensed Grace').alternatives[1].ingredients.at(-1)[1],5);
assert.equal(api.reviewedData('LightMage').alternatives.length,3);
assert.equal(api.reviewed('Timeless Dark Caster (AC)').steps.some(s=>s.label.includes('2,000 AC')),true);
assert.equal(api.reviewed('Timeless Dark Caster (0 AC)').steps.some(s=>s.label.includes('2,000 AC')),false);
assert.equal(api.reviewed('Lord Of Order (AC)'),null);
const oldCav={name:'Chaos Avenger',steps:[{label:'Reach level 80 (confirm manually)',kind:'manual'},{label:'Unlock Champion Drakath access (confirm story)',kind:'manual'},{label:'Champion Drakath Insignia stock (no final target claimed)',kind:'material',item:'Champion Drakath Insignia',target:1},{label:'Verify and finish the final Chaos Avenger quests',kind:'manual'}]};
const savedCav={name:oldCav.name,steps:oldCav.steps.map(s=>({...s,status:'unknown'}))};assert.ok(api.upgradeLich(savedCav,oldCav,s=>({...s,status:'unknown'})));assert.equal(savedCav.steps.some(s=>s.item==='Champion Drakath Insignia'),false);
console.log('CLASS_DIRECT_REVIEW_BATCH2_PASSED');
