"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const api=require("../js/recipe-integrity.js");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"../css/recipe-coverage.css"),"utf8");
const expected=[
 ["Blood Gem of the Archfiend",50],
 ["Dark Crystal Shard",200],
 ["Diamond of Nulgath",500],
 ["Gem of Nulgath",150],
 ["Nulgath Insignia",20],
 ["Sin of Revontheus (Sword)",1],
 ["Tainted Gem",300],
 ["Totem of Nulgath",50]
];
const recipe=api.getRecipe("Sin of the Abyss");
assert.ok(recipe&&recipe.coverage==="reviewed-ingredients");
assert.equal(recipe.steps.length,8,"All screenshot + AQWWiki components are present");
assert.deepEqual(recipe.steps.map(x=>[x.item,x.target]),expected);
assert.equal(recipe.steps.find(x=>x.item==="Nulgath Insignia").kind,"material");
assert.equal(recipe.steps.find(x=>x.item==="Sin of Revontheus (Sword)").kind,"owned");
assert.equal(api.getRecipe("Unknown Item"),null,"Never invent recipes for unknown items");
const evidence=api.getAcquisition("Sin of the Abyss");
assert.equal(evidence.complete,"final-merge");
assert.equal(evidence.wiki,"https://aqwwiki.wikidot.com/sin-of-the-abyss");
assert.deepEqual(evidence.ingredients,expected);
assert.equal(evidence.methods[0].url,evidence.wiki);
const stock=new Map([
 ["Blood Gem of the Archfiend",34],["Dark Crystal Shard",291],
 ["Diamond of Nulgath",953],["Gem of Nulgath",279],
 ["Nulgath Insignia",10],["Sin of Revontheus (Sword)",1],
 ["Tainted Gem",500],["Totem of Nulgath",37]
]);
const shortfall=recipe.steps.filter(x=>x.kind==="material")
 .map(x=>({item:x.item,missing:Math.max(0,x.target-(stock.get(x.item)||0))}))
 .filter(x=>x.missing>0);
assert.deepEqual(shortfall,[
 {item:"Blood Gem of the Archfiend",missing:16},
 {item:"Nulgath Insignia",missing:10},
 {item:"Totem of Nulgath",missing:13}
]);
assert.equal(shortfall.reduce((sum,x)=>sum+x.missing,0),39);
const old={
 id:"project-original",name:"Sin of the Abyss",type:"Weapon",
 steps:[
  {id:"blood",label:"Collect 50 Blood Gems of the Archfiend",kind:"material",item:"Blood Gem of the Archfiend",target:50,status:"unknown"},
  {id:"totem",label:"Collect 50 Totems of Nulgath",kind:"material",item:"Totem of Nulgath",target:50,status:"unknown"},
  {id:"manual",label:"Verify full Nulgath Insignia and component requirements",kind:"manual",status:"unknown"}
 ]
};
let number=0;
const make=s=>({id:"new-"+ ++number,...s,status:"unknown"});
assert.equal(api.isLegacySin(old),true,"Old untouched checklist recognized");
assert.equal(api.upgradeUntouchedLegacy(old,make),true,"Migration must work");
assert.equal(old.id,"project-original","Project ID unchanged");
assert.equal(old.steps.length,8);
assert.ok(old.steps.some(x=>x.id==="blood"),"Original Blood Gem step ID preserved");
assert.ok(old.steps.some(x=>x.id==="totem"),"Original Totem step ID preserved");
assert.ok(!old.steps.some(x=>x.id==="manual"),"Obsolete incomplete-recipe placeholder removed");
assert.equal(api.inspect(old,evidence).status,"reviewed");
assert.equal(api.upgradeUntouchedLegacy(old,make),false,"Migration idempotent");
const modified={
 id:"custom",name:"Sin of the Abyss",type:"Weapon",steps:[
  {id:"keep",label:"Blood Gems",kind:"material",item:"Blood Gem of the Archfiend",target:40,status:"todo"},
  {id:"custom-note",label:"My personal farm note",kind:"manual",status:"done"},
  {id:"obsolete",label:"Verify full Nulgath Insignia and component requirements",kind:"manual",status:"unknown"}
 ]
};
assert.equal(api.isLegacySin(modified),false,"Do not silently upgrade customized checklists");
assert.equal(api.upgradeUntouchedLegacy(modified,make),false);
assert.equal(modified.steps.length,3);
assert.equal(api.inspect(modified,evidence).status,"needs-sync");
const sync=api.sync(modified,make);
assert.equal(sync.changed,true);
assert.equal(modified.id,"custom");
assert.ok(modified.steps.some(x=>x.id==="custom-note"&&x.status==="done"),"Custom manual progress remains");
assert.ok(modified.steps.some(x=>x.id==="keep"&&x.target===50&&x.status==="todo"),"Correct source quantity, preserve ID and status");
assert.ok(!modified.steps.some(x=>x.id==="obsolete"),"Remove only exact outdated placeholder");
assert.equal(modified.steps.length,9,"Eight official ingredients + custom note");
assert.equal(api.inspect(modified,evidence).status,"reviewed");
assert.equal(api.sync(modified,make).changed,false,"Manual sync is also idempotent");
const unknown={name:"Unknown Challenge",steps:[{kind:"material",item:"One Item",target:10}]};
const unreviewed=api.inspect(unknown,{origin:"community",wiki:"https://aqwwiki.wikidot.com/example",ingredients:[["One Item",10],["Another Item",20]]});
assert.equal(unreviewed.status,"not-reviewed","Community data never labelled verified");
assert.deepEqual(unreviewed.communityExtra,[{item:"Another Item",target:20}]);
assert.ok(!html.includes("Collect 50 Blood Gems of the Archfiend"),"Old hard-coded Sin recipe removed");
assert.ok(html.includes("window.AQWCRecipeIntegrity?.getRecipe(name)"),"Use reviewed recipes before starter catalog");
assert.ok(html.includes("AQWCRecipeIntegrity?.upgradeUntouchedLegacy(p,freshStep)"),"Migrate old saved projects");
assert.ok(html.includes("AQWCRecipeIntegrity.sync(project,freshStep)"),"Manual sync for edited projects");
assert.ok(!html.includes("Starter checklist — complete recipe not independently verified"),"No repetitive unverified banners in Wishlist");
assert.ok(!html.includes("Final merge checked against AQWWiki"),"No repetitive verification badges");
assert.ok(html.includes("Recipe ingredients need updating"),"Only actionable recipe fixes surface a notice");
assert.ok(html.includes("href=\"css/recipe-coverage.css?v=2\""));
assert.ok(html.includes("src=\"js/recipe-integrity.js?v=4\""));
assert.ok(html.includes("AQWCRecipeIntegrity?.reviewedNames"),"Reviewed recipe should remain searchable without community catalog");
assert.ok(!html.includes("Source-reviewed final merge requirements"),"Do not clutter recipe details with verification badges");
assert.ok(html.includes("section.append(node(\'h3\',\'Ingredients\'))"),"Recipe details use a short universal label");
assert.ok(html.includes("Self-dependent quests are later stages"),"Reject self-dependent quest route as recipe");
assert.ok(!html.includes("Verified merge ingredients")&&!html.includes("Verified final merge requirements"),"Unaudited recipes must not be labelled verified");
const registryAt=html.indexOf('src="js/recipe-integrity.js?v=4"'),statsAt=html.search(/src="js\/account-statistics\.js\?v=\d+"/);assert.ok(registryAt>=0&&statsAt>registryAt,"Registry loads before app");
assert.ok(css.includes(".recipe-coverage-line"));
for(const [i,m] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries())
 if(!m[1].includes("src=")&&m[2].trim())new vm.Script(m[2],{filename:"index-inline-"+i});

const forgeMetalNames=[
 "Almighty Aluminum of Destiny","Blessed Barium of Destiny","Celestial Copper of Destiny",
 "Glorious Gold of Destiny","Immortal Iron of Destiny","Pious Platinum of Destiny",
 "Sanctified Silver of Destiny","Accursed Arsenic of Doom","Baneful Beryllium of Doom",
 "Calamitous Chromium of Doom","Malefic Mercury of Doom","Pernicious Palladium of Doom",
 "Reprehensible Rhodium of Doom","Treacherous Thorium of Doom"
];
assert.equal(api.reviewedNames.length,43,"Previous 42 reviewed merges plus Enchanted Nulgath Nation House");
for(const name of forgeMetalNames){
 const entry=api.getRecipe(name);
 assert.equal(entry.steps.length,3,name+" needs the three Forge Metal ingredients");
 assert.ok(!entry.steps.some(s=>s.item===name),"The target itself is not a recipe ingredient");
 assert.ok(!entry.steps.some(s=>s.item==="Forge Key"),"Forge Key belongs to a later BLoD quest");
 assert.equal(api.getAcquisition(name).wiki,"https://aqwwiki.wikidot.com/forge-metal");
}
const copper=api.getRecipe("Celestial Copper of Destiny");
assert.deepEqual(copper.steps.map(s=>[s.item,s.target]),[
 ["Loyal Spirit Orb",5],["Bright Aura",2],["Celestial Copper",1]
]);
let forgeId=0;
const legacyForge={
 id:"old-forge-goal",name:"Celestial Copper of Destiny",type:"Misc",
 steps:[
  {id:"self",label:"Celestial Copper of Destiny ×1",kind:"owned",item:"Celestial Copper of Destiny",target:1,status:"unknown"},
  {id:"key",label:"Forge Key ×1",kind:"owned",item:"Forge Key",target:1,status:"unknown"},
  {id:"quest",label:"Complete Celestial Copper of Destiny (confirm in game)",kind:"manual",status:"unknown"}
 ]
};
assert.equal(api.isLegacyForge(legacyForge),true);
assert.equal(api.upgradeUntouchedLegacy(legacyForge,step=>({id:"copper-"+ ++forgeId,...step,status:"unknown"})),true);
assert.equal(legacyForge.id,"old-forge-goal","Saved wishlist goal ID persists");
assert.deepEqual(legacyForge.steps.map(s=>[s.item,s.target]),[
 ["Loyal Spirit Orb",5],["Bright Aura",2],["Celestial Copper",1]
]);
assert.equal(api.inspect(legacyForge).status,"reviewed");
assert.equal(api.upgradeUntouchedLegacy(legacyForge,()=>{throw Error("must be idempotent")}),false);
const customizedForge={name:"Celestial Copper of Destiny",steps:[
  {id:"self",label:"Celestial Copper of Destiny ×1",kind:"owned",item:"Celestial Copper of Destiny",target:1,status:"unknown"},
  {id:"key",label:"Forge Key ×1",kind:"owned",item:"Forge Key",target:1,status:"unknown"},
  {id:"quest",label:"Complete Celestial Copper of Destiny (confirm in game)",kind:"manual",status:"done"},
  {id:"my-note",kind:"manual",label:"My personal plan",status:"done"}
]};
assert.equal(api.upgradeUntouchedLegacy(customizedForge,()=>{throw Error("must not auto edit")}),false,"Custom project safe");
assert.equal(api.inspect(customizedForge).status,"needs-sync");
api.sync(customizedForge,step=>({id:"added-"+ ++forgeId,...step,status:"unknown"}));
assert.equal(customizedForge.steps.length,4,"Three ingredients plus the custom note");
assert.ok(customizedForge.steps.some(s=>s.id==="my-note"&&s.status==="done"),"Preserve customized step");


const lightRecipes={
 "Blade of Destiny":[["Basic Weapon Kit",1],["Blessed Barium of Destiny",1],["Spirit Orb",15],["Loyal Spirit Orb",1],["Brilliant Aura",1]],
 "Bright Blade of Destiny":[["Blade of Destiny",1],["Advanced Weapon Kit",1],["Brilliant Aura",1]],
 "Blinding Blade of Destiny":[["Bright Blade of Destiny",1],["Ultimate Weapon Kit",1]],
 "Broadsword of Destiny":[["Basic Weapon Kit",1],["Glorious Gold of Destiny",1],["Spirit Orb",20],["Loyal Spirit Orb",1],["Brilliant Aura",1]],
 "Bright Broadsword of Destiny":[["Broadsword of Destiny",1],["Advanced Weapon Kit",1],["Bright Aura",1],["Undead Energy",25]],
 "Blinding Broadsword of Destiny":[["Bright Broadsword of Destiny",1],["Ultimate Weapon Kit",1]],
 "Daggers of Destiny":[["Basic Weapon Kit",1],["Almighty Aluminum of Destiny",1],["Spirit Orb",50]],
 "Bright Daggers of Destiny":[["Undead Energy",50],["Daggers of Destiny",1],["Advanced Weapon Kit",1],["Spirit Orb",75]],
 "Blinding Daggers of Destiny":[["Bright Daggers of Destiny",1],["Ultimate Weapon Kit",1]],
 "Bow of Destiny":[["Basic Weapon Kit",1],["Sanctified Silver of Destiny",1],["Undead Energy",17],["Spirit Orb",13],["Loyal Spirit Orb",1],["Brilliant Aura",1]],
 "Bright Bow of Destiny":[["Bow of Destiny",1],["Advanced Weapon Kit",1],["Loyal Spirit Orb",3]],
 "Blinding Bow of Destiny":[["Bright Bow of Destiny",1],["Ultimate Weapon Kit",1]],
 "Mace of Destiny":[["Basic Weapon Kit",1],["Celestial Copper of Destiny",1],["Undead Energy",7],["Spirit Orb",20],["Loyal Spirit Orb",1]],
 "Bright Mace of Destiny":[["Mace of Destiny",1],["Advanced Weapon Kit",1],["Bright Aura",2]],
 "Blinding Mace of Destiny":[["Bright Mace of Destiny",1],["Ultimate Weapon Kit",1]],
 "Scythe of Destiny":[["Basic Weapon Kit",1],["Immortal Iron of Destiny",1],["Undead Energy",10],["Spirit Orb",10],["Loyal Spirit Orb",2]],
 "Bright Scythe of Destiny":[["Scythe of Destiny",1],["Advanced Weapon Kit",1],["Brilliant Aura",2]],
 "Blinding Scythe of Destiny":[["Bright Scythe of Destiny",1],["Ultimate Weapon Kit",1]],
 "Bright Aura":[["Loyal Spirit Orb",50]],
 "Brilliant Aura":[["Bright Aura",25]],
 "Loyal Spirit Orb":[["Spirit Orb",100]],
 "Spirit Orb":[["Undead Energy",50]]
};
for(const [name,ingredients] of Object.entries(lightRecipes)){
 assert.deepEqual(api.getRecipe(name).steps.map(x=>[x.item,x.target]),ingredients,"Light Merge wiki ingredients for "+name);
 assert.equal(api.getAcquisition(name).wiki,"https://aqwwiki.wikidot.com/light-merge");
 assert.ok(api.getAcquisition(name).methods[0].join==="/join necropolis");
}
assert.deepEqual(api.getRecipe("Spirit Orb (Misc)").steps.map(x=>[x.item,x.target]),[["Undead Energy",50]],"Wiki disambiguation alias resolves to inventory-friendly name");


const voidShop="https://aqwwiki.wikidot.com/void-highlord-merge-shop";
const voidPrices={
 "Necrotic Sword of the Abyss":[["Necrotic Sword of Doom",1],["Roentgenium of Nulgath",2],["Void Crystal A",1],["Void Crystal B",1]],
 "Void Highlord":[["Roentgenium of Nulgath",15],["Void Crystal A",1],["Void Crystal B",1]],
 "The Mortal Coil":[["Roentgenium of Nulgath",4]],
 "Void Crystal A":[["Unidentified 10",200],["Gem of Nulgath",150],["Dark Crystal Shard",200],["Tainted Gem",200]],
 "Void Crystal B":[["Diamond of Nulgath",200],["Blood Gem of the Archfiend",30],["Totem of Nulgath",15],["Elders' Blood",2]]
};
for(const [name,ingredients] of Object.entries(voidPrices)){
 const p=api.getRecipe(name);
 assert.ok(p&&p.steps.length===ingredients.length,"Review "+name);
 assert.deepEqual(p.steps.map(step=>[step.item,step.target]),ingredients,"Exact shop ingredient counts "+name);
 assert.equal(api.getAcquisition(name).wiki,voidShop);
 assert.equal(api.getAcquisition(name).methods[0].join,"/join tercessuinotlim");
 assert.ok(!p.steps.some(step=>step.item===name),"No self-referential merge item");
}
assert.equal(api.getRecipe("Void Highlord (Class)").steps.length,3,"Class-name alias");
const oldSword={
 id:"old-sword-goal",name:"Necrotic Sword of the Abyss",type:"Weapon",
 steps:[
  {id:"target",kind:"owned",label:"Own Necrotic Sword of the Abyss",item:"Necrotic Sword of the Abyss",target:1,status:"unknown"},
  {id:"blank",kind:"manual",label:"Acquisition route not yet in the catalog",status:"unknown"}
 ]
};
assert.equal(api.upgradeUntouchedLegacy(oldSword,s=>({id:"new-"+s.item,...s,status:"unknown"})),true,"Update old autogenerated sword checklist");
assert.equal(oldSword.id,"old-sword-goal","Never replace user project ID");
assert.equal(oldSword.steps.length,4);
assert.deepEqual(oldSword.steps.map(step=>[step.item,step.target]),voidPrices["Necrotic Sword of the Abyss"]);
assert.equal(api.inspect(oldSword).status,"reviewed");
assert.equal(api.upgradeUntouchedLegacy(oldSword,()=>{throw Error("idempotency")}),false);
const customizedSword={name:"Necrotic Sword of the Abyss",steps:[
 {id:"owned",kind:"owned",label:"Own Necrotic Sword of the Abyss",item:"Necrotic Sword of the Abyss",target:1,status:"todo"},
 {id:"my-note",kind:"manual",label:"Remember to visit Nulgath",status:"done"}
]};
assert.equal(api.upgradeUntouchedLegacy(customizedSword,()=>{throw Error("custom project must remain")}),false);
assert.equal(customizedSword.steps.length,2);
api.sync(customizedSword,s=>({id:"new-"+s.item,...s,status:"unknown"}));
assert.ok(customizedSword.steps.some(step=>step.id==="my-note"&&step.status==="done"),"Keep custom progress");
assert.equal(api.inspect(customizedSword).status,"reviewed");

console.log("Wishlist recipe integrity passed: 8 verified components, saved checklists, safe sync and incomplete-recipe warnings");

const mog1=api.getGuidance("Master of Moglins (Class) (1)");
const mog2=api.getGuidance("Master of Moglins (Class) (2)");
assert.equal(mog1.price,"1 AC");assert.equal(mog2.price,"0 AC");assert.equal(mog1.kind,"legacy");
assert.equal(api.guidanceFor("Master of Moglins (Class) (2)",{},{}).kind,"legacy");
assert.equal(api.guidanceFor("fake",{flags:["AC"]},null).kind,"unknown","AC tag is not purchase price");
assert.equal(api.guidanceFor("fake",{flags:["Pseudo Rare"]},null).kind,"unknown","Pseudo Rare is not Rare");
assert.equal(api.guidanceFor("fake",{flags:["Seasonal"]},null).kind,"seasonal");
assert.equal(api.guidanceFor("fake",{flags:["Rare"]},null).kind,"rare");
assert.equal(api.getGuidance("Shaman").requirements[0],"Arcangrove reputation Rank 10");
assert.equal(api.getGuidance("Evolved Shaman (AC)").price,"2,000 AC");
const drakath=api.guidanceRecipe("Drakath the Eternal");
assert.equal(drakath.steps.length,8);
assert.equal(drakath.steps.filter(s=>s.requirementKind==="possess").length,2);
assert.deepEqual(drakath.steps.filter(s=>s.kind==="owned").map(s=>s.item),["Drakath's Sword (Free Player)","Drakath Armor (Permanent)"]);
const savedDrakath={name:drakath.name,id:"saved",steps:[{id:"custom",kind:"manual",label:"my note",status:"done"},...drakath.steps.slice(2).map(make)]};
assert.equal(api.upgradeGuidance(savedDrakath,make),true);assert.equal(savedDrakath.steps.length,9);
assert.equal(api.upgradeGuidance(savedDrakath,make),false);assert.equal(savedDrakath.steps.find(s=>s.id==="custom").status,"done");
const savedMog={name:mog1.name,id:"saved-mog",steps:[{id:"owned",kind:"owned",item:mog1.name,label:"Own "+mog1.name,status:"unknown"},{kind:"manual",label:"Acquisition route not yet in the catalog",status:"unknown"}]};
assert.equal(api.upgradeGuidance(savedMog,make),true);assert.equal(savedMog.steps.find(s=>s.kind==="owned").id,"owned");assert.equal(api.upgradeGuidance(savedMog,make),false);
assert.equal(api.sourceUrl("javascript:alert(1)"),null);
assert.ok(html.includes("appendWishlistGuidance(card,project,delta)"));
assert.ok(html.includes("observeWishlistCards(list)"));
assert.ok(css.includes("grid-auto-flow:row dense"));

{const guide=api.getGuidance("Drakath the Eternal");assert.equal(guide.quest,"Eternal Drakath Set");assert.equal(guide.npc,"Hero");assert.equal(guide.source,"https://aqwwiki.wikidot.com/hero-s-quests");const start=html.indexOf("function wishlistUnlistedRequirements("),end=html.indexOf("function appendWishlistGuidance(",start);const vm=require("node:vm");const missing=vm.runInNewContext(html.slice(start,end)+"\nwishlistUnlistedRequirements",{normalizedName:s=>String(s||"").trim().toLowerCase()});const steps=api.guidanceRecipe(guide.name).steps;assert.equal(missing(guide,steps).length,0);assert.equal(missing(guide,steps.filter(s=>s.item!==guide.requirements[0])).length,1);assert.equal(missing(guide,[{kind:"manual",item:guide.requirements[0]}]).length,2);assert.equal(missing({...guide,community:true},steps).length,2);assert.equal(missing(api.getGuidance("Shaman"),[]).length,1);assert.ok(html.includes("field('Quest',info.quest);field('NPC',info.npc)"));console.log("Wishlist acquisition fields and exact duplicate possession requirements checked.");}

for(const [name,exact,legacy] of [["Sin of the Abyss","Sin of Revontheus (Sword)","Sin of Revontheus"],["Void Crystal B","Elders' Blood","Elder's Blood"]]){
 const p={name,steps:api.getRecipe(name).steps.map((s,i)=>({...s,id:"alias-"+i,status:"done"}))};
 const previous=p.steps.find(s=>s.item===exact),id=previous.id;
 previous.item=legacy;previous.label=legacy+" ×"+previous.target;
 assert.equal(api.sync(p,()=>{throw Error("existing alias must not duplicate")}).changed,true);
 assert.equal(p.steps.find(s=>s.item===exact).id,id);assert.equal(p.steps.find(s=>s.item===exact).status,"done");
 assert.equal(p.steps.some(s=>s.item===legacy),false);
 assert.equal(api.sync(p,()=>{throw Error("idempotent")}).changed,false);
}

// Enchanted Nulgath Nation House — exact source-confirmed merge and saved goal migration.
{
 const name="Enchanted Nulgath Nation House", expected=[["Nulgath Nation House",1],["Pink Star Diamond of Nulgath",1],["Musgravite of Nulgath",2]];
 const recipe=api.getRecipe(name), acquisition=api.getAcquisition(name);
 assert.equal(recipe.type,"House");assert.deepEqual(recipe.steps.map(s=>[s.item,s.target]),expected);
 assert.equal(acquisition.methods[0].join,"/join archportal");assert.equal(acquisition.methods[0].title,"Dirtlicker's Shop — Arch Portal");
 assert.equal(acquisition.wiki,"https://aqwwiki.wikidot.com/enchanted-nulgath-nation-house");
 const saved={id:"saved-house",name,type:"Unknown",steps:[{id:"placeholder",kind:"manual",label:"Claim reward",status:"todo"}]};
 assert.equal(api.upgradeUntouchedLegacy(saved,make),true);assert.equal(saved.id,"saved-house");assert.equal(saved.type,"House");
 assert.deepEqual(saved.steps.map(s=>[s.item,s.target]),expected);assert.equal(api.upgradeUntouchedLegacy(saved,make),false);
 const custom={name,steps:[{id:"custom",kind:"manual",label:"My personal plan",status:"done"},{id:"claim",kind:"manual",label:"Claim reward",status:"todo"}]};
 assert.equal(api.upgradeUntouchedLegacy(custom,make),false);api.sync(custom,make);assert.equal(custom.steps.length,4);
 assert.ok(custom.steps.some(s=>s.id==="custom"&&s.status==="done"));assert.ok(!custom.steps.some(s=>s.id==="claim"));
 const completed={name,steps:[{kind:"manual",label:"Claim reward",status:"done"}]};assert.equal(api.upgradeUntouchedLegacy(completed,make),false);
 assert.equal(api.getRecipe("Nulgath Nation House"),null,"Do not conflate the base house quest with the upgraded merge");
}
