'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {buildTasks,auxiliaryTasks,advance,summary,compatible}=require('./autonomous_catalog_audit.cjs');
const src=n=>'https://aqwwiki.wikidot.com/'+n;
const db={items:[['a',{name:'Blade (Sword)',type:'swords',slug:src('blade-sword'),flags:[]}],['b',{name:'House',type:'houses',slug:src('house'),flags:[]}],['c',{name:'Mage',type:'Class',slug:src('mage'),flags:[]}],['d',{name:'Coin',type:'misc-items',slug:src('coin'),flags:[]}]],acquisition:[['a',{name:'Blade (Sword)',type:'Other',wiki:src('blade-sword'),methods:[{type:'Merge/Shop',title:'Shop',url:src('shop'),join:'/join town',joinVerified:true}],ingredients:[['Coin',2],['Coin',3]],questRoutes:[{quest:'Unlock',source:src('quest'),ingredients:[['Coin',1]],prerequisites:[]}]}],['missing',{name:'Blade',type:'Other',wiki:src('blade'),methods:[],ingredients:[]}]],locations:[['mob',[{name:'Town',join:'/join town'}]]]};
const art=[{name:'Blade (Sword)',type:'Weapon',source:src('blade-sword'),image:'https://i.imgur.com/example.png',credit:'fixture'},{name:'House',type:'Armor',source:src('house'),image:'https://i.imgur.com/example.png',credit:'fixture'}];
const routes={reviewedData:()=>({name:'Blade (Sword)',type:'Weapon',source:src('blade-sword')})};
const report={queue:[{name:'Blade',type:'Other',status:'unverified',findings:['no-resolved-checklist'],steps:[]}]};
const {tasks,sources}=buildTasks(db,art,report,routes);
const find=(d,n)=>tasks.find(t=>t.domain===d&&t.name===n);
assert.equal(find('acquisition','Blade (Sword)').proposal.to,'Sword');
assert.equal(find('acquisition','Blade').proposal,null,'No variant inference');
assert.ok(find('recipes','Blade (Sword)').findings.includes('base:conflicting-quantity'));
assert.equal(find('artwork-coverage','Blade (Sword)').findings.length,0);
assert.ok(find('artwork-coverage','House').findings.includes('art-identity-or-source-unconfirmed'));
assert.ok(find('classes','Mage'));assert.ok(find('housing','House'));assert.ok(find('quest-routes','Blade (Sword)'));assert.ok(find('shops','Blade (Sword)'));
assert.ok(!find('artwork-coverage','Coin'));assert.equal(new Set(sources).size,sources.length);
assert.equal(compatible('swords','Weapon'),true);assert.equal(compatible('swords','daggers'),false);

const aux=auxiliaryTasks(db,{
 badges:[{id:'cp-1',name:'Badge',category:'Hero',source:'https://aqwwiki.wikidot.com/charpage:1',image:'https://example.com/badge.png',detailStatus:'requirements-not-found',requirements:[]}],
 story:{chapters:[{id:'chapter',name:'Chapter',status:'manual',rules:[{badge:'cp-2',source:src('quest')}]}]},
 routine:{entries:[{id:'daily',name:'Daily',freq:'daily',wiki:src('quest'),join:'/join town'}],indexedEntries:[]},
 builds:{classes:['Mage'],get:()=>({source:src('mage'),guide:src('mage'),builds:{solo:{}}})},
 dependencies:{wiki:src('quest'),stages:[{id:'s',name:'Stage',requires:['missing'],rows:[{item:'Coin',count:0}]}]},
 calendar:{events:[{name:'Event',date:'2026-12-10',endDate:'2026-12-01',url:src('event')}]},
 boostArt:{images:{'missing-slug':'https://example.com/art.png'}}
});
assert.ok(aux.tasks.find(t=>t.domain==='badges').findings.includes('badge-requirements-unconfirmed'));
assert.ok(aux.tasks.find(t=>t.domain==='story-badge-links').findings.includes('unmatched-story-badge'));
assert.ok(aux.tasks.find(t=>t.domain==='routine-quests'));
assert.equal(aux.tasks.find(t=>t.domain==='class-build-links').findings.length,0);
assert.ok(aux.tasks.find(t=>t.domain==='curated-quest-dependencies').findings.includes('invalid-stage-dependency'));
assert.ok(aux.tasks.find(t=>t.domain==='calendar-events').findings.includes('invalid-calendar-end'));
assert.ok(aux.tasks.find(t=>t.domain==='boost-artwork').findings.includes('boost-art-catalog-slug-unconfirmed'));
assert.ok(find('misc-artwork','Coin'));
assert.equal(tasks.filter(t=>t.proposal).length,1);

const state=fs.mkdtempSync(path.join(os.tmpdir(),'aqwc-audit-'));
try{
 const signature='a'.repeat(64);
 const first=advance(state,signature,tasks,3,2);assert.equal(first.cursor,3);
 const second=advance(state,signature,tasks,100000,2);assert.equal(second.cursor,tasks.length);
 const third=advance(state,signature,tasks,100000,2);assert.deepEqual(third,second);
 assert.equal(Object.values(third.domains).reduce((n,d)=>n+d.scanned,0),tasks.length);
 const s=summary(state,third,{catalogHash:'fixture',sourceBaseline:'fixture',sources});assert.equal(s.complete,true);assert.equal(s.independentLiveChecks,0);
 const shard=path.join(state,'runs',signature,third.shards[0].file);fs.appendFileSync(shard,'corrupt');
 assert.throws(()=>advance(state,signature,tasks,1000),/corrupt shard/);
}finally{fs.rmSync(state,{recursive:true,force:true});}
console.log('Autonomous audit fixtures: exact variants, art type/source, housing/class/quest coverage, recipe conflict, resume/idempotence and corrupt checkpoint passed.');
