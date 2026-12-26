'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function section(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i+1);
 assert.ok(i>=0&&j>i,start);
 return html.slice(i,j);
}
const ctx=vm.createContext({
 window:{},WISHLIST_ART:JSON.parse(html.match(/const WISHLIST_ART=Object\.freeze\((\[.*\])\);/)[1]),
 makeCopyJoin:cmd=>cmd
});
vm.runInContext([
 section('function normalizedName(value)','\n'),
 section('function canonicalItemName(name)','\n'),
 section('function itemTypeGroup(','function itemTypeIcon('),
 section('function canonicalWishlistType(','function newProject('),
 section('function repairWishlistCard(','function stepStatus('),
 section('function wishlistArtworkType(','function wishlistItemArt('),
 section('function safeCommunityJoin(','\n'),
 section('function wishlistQuestPreviewInfo(','function wishlistQuestPreviewRow(')
].join('\n'),ctx);
const name="Fiend's Creed Blade",source='https://aqwwiki.wikidot.com/skew-s-quests';
const project={name,steps:[
 {id:'a',source,kind:'owned',item:'Hot Mama (Pet)',label:'Hot Mama (Pet) ×1'},
 {id:'b',source,kind:'manual',status:'done',label:'Complete Maw of the Void (confirm in game)'},
 {id:'c',source,kind:'manual',label:'Custom reminder'}
]};
assert.equal(ctx.repairWishlistCard(project,[project]),true);
assert.equal(ctx.repairWishlistCard(project,[project]),false);
assert.equal(project.steps[0].item,'Hot Mama');
assert.equal(project.steps[1].status,'done');
assert.equal(project.steps[2].label,'Custom reminder');
assert.deepEqual(project.steps.map(s=>s.id),['a','b','c']);
assert.equal(ctx.canonicalWishlistType(name,'Other'),'Weapon');
assert.equal(ctx.wishlistArtFor(name,'Weapon').source,'https://aqwwiki.wikidot.com/fiend-s-creed-blade');
for(const pet of ['Holiday Elf Fa','Holiday Elf Ballyhoo','Holiday Elf Tara','Holiday Elf Zhoom','Mecha Binky Companion','Battle-Ready Mecha Binky']){
 assert.ok(ctx.wishlistArtFor(pet,'Pet').image);
 assert.equal(ctx.wishlistArtFor(pet,'Weapon'),null);
}
assert.ok(ctx.wishlistArtFor('Ceremonial Void Knight Sword','Pet').representative);
assert.ok(ctx.wishlistArtFor('Frost Lichking Set','Other').representative);
const info=ctx.wishlistQuestPreviewInfo({label:'Fight in /join caroltown. Then /join forge and /join forge.'},project);
assert.equal(info.title,'Fight in caroltown. Then forge and forge.');
const commands=[];
ctx.appendWishlistJoins({append:c=>commands.push(c)},info);
assert.deepEqual(commands,['/join caroltown','/join forge']);
console.log('Wishlist card artwork, repairs and copy commands passed.');
