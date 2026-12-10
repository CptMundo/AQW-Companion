"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "css/recipe-coverage.css"), "utf8");
const start = html.indexOf("function renderUnlocks()");
const end = html.indexOf("function renderDiscover()", start);
assert.ok(start >= 0 && end > start, "Wishlist render function must exist");
const wishlist = html.slice(start, end);

const previewStart=html.indexOf('function wishlistPreviewSteps('),compactStart=html.indexOf('function wishlistCompactMaterial(',previewStart),compactEnd=html.indexOf('// Lightweight collections',compactStart);
assert.ok(previewStart>=0&&compactStart>previewStart&&compactEnd>compactStart);
const preview=vm.runInNewContext(html.slice(previewStart,compactStart)+'\nwishlistPreviewSteps');
const steps=[{kind:'material',item:'A',status:'done'},{kind:'owned',item:'B',status:'unknown'},{kind:'manual',label:'Custom',status:'done'},{kind:'manual',label:'Integrated',status:'unknown'},{kind:'manual',label:'Acquisition route not yet in the catalog',status:'unknown'}];
assert.deepEqual(Array.from(preview({steps},new Set([steps[3]]),null)),steps.slice(0,3),"Completed, owned and custom requirements remain; integrated stages render separately");
assert.ok(wishlist.includes("for(const step of sortedSteps)steps.append(wishlistCompactMaterial(step,project,stepRead,true,delta))"), "All non-integrated required steps rendered in details");
const compact=html.slice(compactStart,compactEnd);
assert.ok(wishlist.includes("project.steps"), "Existing step list and status tracking remain");
assert.ok(compact.includes("step.kind==='material'"), "Material tracking must remain");
assert.ok(compact.includes("step.kind==='owned'"), "Owned-item steps must remain");
assert.ok(!(wishlist+compact).includes("remove-step-quiet"), "No small X/remove control inside a checklist step");
assert.ok(!(wishlist+compact).includes("Remove this checklist step"), "No step removal tooltip");
assert.ok(!(wishlist+compact).includes("Remove step: "), "No step removal aria label");
assert.ok(!(wishlist+compact).includes("project.steps=project.steps.filter(s=>s.id!==step.id)"), "No direct deletion handler for a required step");
assert.ok(wishlist.includes("const rm=node('button','×','smallbutton wishlist-dismiss')"),
  "Top-level Wishlist goal removal must stay as an X");
assert.ok(wishlist.includes("unlocks=unlocks.filter(u=>u.id!==project.id)"),
  "Top-level Wishlist goal removal still functions");
assert.ok(!css.includes(".remove-step-quiet.wishlist-dismiss"), "Remove obsolete step-delete-only CSS");
assert.ok(css.includes("#unlocks .wishlist-dismiss"), "Top-level X keeps its styling");

for (const [i, script] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries()) {
  if (!script[1].includes("src=") && script[2].trim()) {
    new vm.Script(script[2], { filename: "index-inline-" + i });
  }
}
console.log("Wishlist step controls verified: no per-step X, steps and top-level X preserved.");

// BLoD: separate final turn-in from optional farming gear, migrate without losing custom work.
{const a=html.indexOf('const blodFinalIngredients='),b=html.indexOf('const catalogExtras=',a);const api=vm.runInNewContext(html.slice(a,b)+'\n({blodRecipe,blodAcquisition,upgradeBlodProject,isBlodProject})');const final=Array.from(api.blodRecipe.steps.filter(s=>s.kind==='material'),s=>[s.item,s.target]);assert.deepEqual(final,[['Spirit Orb',500],['Loyal Spirit Orb',250],['Bright Aura',125],['Brilliant Aura',75],['Blinding Aura',1],['Ultimate Weapon Kit',1]]);assert.equal(api.blodAcquisition.methods.length,9);assert.ok(api.isBlodProject('Blinding Light of Destiny (Axe)'));assert.ok(!api.isBlodProject('Blinding Mace of Destiny'));let id=0;const fresh=s=>({...s,id:'new-'+(++id),status:'unknown'});const p={id:'old',name:'Blinding Light of Destiny',steps:[{kind:'manual',label:'Collect Spirit Orbs (check actual recipe requirements)',status:'unknown'},{kind:'manual',label:'Acquire and craft Destiny metal / weapon chain',status:'done',id:'keep'},{kind:'manual',label:'Complete final BLoD crafting steps',status:'unknown'},{kind:'manual',label:'My custom note',status:'done',id:'custom'}]};assert.equal(api.upgradeBlodProject(p,fresh),true);assert.equal(p.id,'old');assert.ok(p.steps.some(s=>s.id==='custom'&&s.status==='done'));assert.ok(p.steps.some(s=>s.id==='keep'&&s.status==='done'));assert.ok(!p.steps.some(s=>s.label==='Collect Spirit Orbs (check actual recipe requirements)'));assert.equal(api.upgradeBlodProject(p,fresh),false);assert.ok(html.includes('if(isBlodProject(name))return blodAcquisition'));console.log('BLoD final requirements and non-destructive legacy migration checked.');}

{const start=html.indexOf('function wishlistDeltaReader('),end=html.indexOf('function wishlistDeltaChip(',start);
 const read=vm.runInNewContext(html.slice(start,end)+'\nwishlistDeltaReader',{inventoryRecipeKey:s=>String(s).toLowerCase()});
 const stock=require('../js/merge-dependencies.js').stockIndex;
 const row=(name,id,count,bank=0)=>({Name:name,ID:id,Count:count,Type:'Misc',Bank:bank});
 const snap=(uid,day,items)=>({uid,exportedAt:'2026-11-'+day+'T10:00:00Z',items});
 const prev=snap('p','27',[row('Gem','1',100),row('Spent','2',50),row('Moved','3',25),row('Replaced','4',8),row('Unknown','6',10),row('Unknown','7',10)]);
 const next=snap('n','28',[row('Gem','1',130),row('Moved','3',25,1),row('Replaced','5',10),row('New','8',7),row('Unknown','6',11)]);
 const future=snap('f','29',[row('Gem','1',500)]);
 const delta=read(next,[future,next,prev],stock);
 assert.equal(delta('Gem',130).diff,30);assert.equal(delta('Spent',0).diff,-50);assert.equal(delta('New',7).diff,7);assert.equal(delta('Moved',25),null);assert.equal(delta('Replaced',10),null);assert.equal(delta('Unknown',11),null);assert.equal(delta('Gem',131),null);assert.equal(read(prev,[prev,next],stock)('Gem',100),null);
 assert.equal(read(next,[prev,{...prev,uid:'duplicate'},next],stock)('Gem',130),null);
 assert.ok(html.slice(previewStart,compactStart).includes('integratedSteps.has(s)'));assert.ok(html.includes("shown.add(step)"));assert.ok(html.includes("step.status=selector.value;saveUnlocks();renderUnlocks()"));assert.ok(html.includes('return shown;'));
 const dense=fs.readFileSync(path.join(root,'css/site.css'),'utf8');assert.ok(dense.includes('gap:5px!important;margin:7px 0'));console.log('Wishlist snapshot delta, moved stock, new/removed stock, unknown/identity conflicts and integrated quest controls checked.');
}
