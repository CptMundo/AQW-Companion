"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const api=require("../js/stack-alerts.js");
const recipes=require("../js/recipe-integrity.js");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"../css/stack-alerts.css"),"utf8");

const caps=new Map(api.knownCaps.map(x=>[x.name,x]));
assert.equal(caps.get("Void Aura").cap,7500);
assert.equal(caps.get("Dark Crystal Shard").cap,1000);
assert.equal(caps.get("Gem of Nulgath").cap,1000);
assert.equal(caps.get("Totem of Nulgath").cap,100);
assert.equal(caps.get("Legion Token").cap,50000);
assert.equal(caps.get("Nulgath's Approval").cap,5000);
assert.ok(api.knownCaps.length>=15,"Initial caps must be source-linked");
for(const cap of api.knownCaps)assert.ok(/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9-]+$/.test(cap.url));
assert.equal(api.validCap("1000"),1000);
assert.equal(api.validCap(0),null);
assert.equal(api.validCap("unknown"),null);
assert.equal(api.validCap(10000001),null);
assert.equal(api.normalize("Elders' Blood"),api.normalize("Elder's Blood"));
assert.equal(api.normalize("Spirit Orb (Misc)"),api.normalize("Spirit Orb"));
const item=(ID,Name,Count,Bank=0,extra={})=>({ID,Name,Count,Bank,...extra});
const original=[
 item(1,"Dark Crystal Shard",999,0),
 item(1,"Dark Crystal Shard",999,0),// repeated export record must not double-count
 item(1,"Dark Crystal Shard",70,1), // Bank separate from Bag
 item(2,"Gem of Nulgath",1000,0),
 item(3,"Totem of Nulgath",95,0),
 item(4,"Unverified Item",100000,0),
 item(5,"Legion Token",45000,0),
 item(6,"Another Material",50,0,{MaxStack:50}),
 item(7,"My Own Resource",25,0)
];
const copy=JSON.stringify(original);
const result=api.analyze(original,{"my own resource":25});
assert.equal(JSON.stringify(original),copy,"Only analyze inventory, never modify it");
assert.equal(result.maxed,3,"Wiki cap, export cap, manual cap");
assert.equal(result.near,3,"DCS, Totem and Legion Token approach their separate caps");
assert.equal(result.unknown,1,"No guess for uncatalogued item caps");
const dcs=result.alerts.find(x=>x.name==="Dark Crystal Shard");
assert.equal(dcs.qty,999,"Duplicate inventory ID doesn't create fake full stack");
assert.equal(dcs.location,"Bag","Bank amount is separate");
assert.equal(dcs.cap,1000);
assert.equal(dcs.status,"near");
assert.ok(!result.alerts.some(x=>x.name==="Dark Crystal Shard"&&x.location==="Bank"));
assert.equal(result.alerts.find(x=>x.name==="Another Material").capSource,"Export metadata");
assert.equal(result.alerts.find(x=>x.name==="My Own Resource").capSource,"Player limit");
assert.equal(result.alerts.find(x=>x.name==="Gem of Nulgath").capSource,"AQWWiki");
assert.equal(result.alerts.find(x=>x.name==="Gem of Nulgath").sourceUrl,caps.get("Gem of Nulgath").url);
assert.equal(result.alerts.find(x=>x.name==="Totem of Nulgath").status,"near");
assert.equal(api.analyze([item(9,"Unverified Item",999999)]).alerts.length,0,"Don't infer full stacks from large quantities");
assert.equal(api.analyze([item(10,"Common Armor",1,0,{Type:"Armor",MaxStack:1})]).alerts.length,0,"Don't spam maxed alerts for equipped items");
assert.equal(api.analyze([item(10,"Common Armor",1,0,{Type:"Armor",MaxStack:1})]).unknown,0,"Untracked equipment isn't counted as an unknown resource");
assert.equal(api.analyze([item(11,"My Material",100,0,{Type:"Resource",MaxStack:100})]).maxed,1,"Real Resource stacks are checked");

// Reproduce recurring reward stacks reported by the player; no export metadata required.
{
 const rows=[
  item(101,"Dage's Scroll Fragment",13,0,{Type:"Item"}),
  item(102,"Sparrow’s Blood",3,0,{Type:"Use Item"}),
  item(103,"Elders' Blood",17,0,{Type:"Item"})
 ];
 const result=api.analyze(rows);
 assert.equal(result.maxed,2);
 assert.equal(result.near,0,"17/20 is 85%, below the existing 90% near threshold");
 assert.equal(result.unknown,0);
 assert.deepEqual(result.alerts.map(x=>[x.name,x.cap,x.capSource]),[
  ["Dage's Scroll Fragment",13,"AQWWiki"],["Sparrow’s Blood",3,"AQWWiki"]
 ]);
 assert.equal(api.analyze([item(103,"Elder's Blood",18)]).near,1);
 assert.equal(api.analyze([item(103,"Elders' Blood",20)]).maxed,1);
 assert.equal(api.analyze([item(101,"Dage's Scroll Fragment",7),item(101,"Dage's Scroll Fragment",6,1)]).maxed,0);
 assert.equal(api.analyze([rows[0],rows[0]]).alerts[0].qty,13);
 assert.equal(api.analyze([rows[0]],{"dage's scroll fragment":20}).maxed,0);
 for(const [name,cap] of [["Gear of Doom",3],["Treasure Potion",20000],["Glacera Ice Token",300],["Ezrajal Insignia",1000],["Warden Insignia",1000],["Engineer Insignia",1000]]){
  assert.equal(caps.get(name).cap,cap);
  const checked=api.analyze([item(104,name,cap,0,{Type:"Item"})]);
  assert.equal(checked.maxed,1);
  assert.equal(checked.alerts[0].sourceUrl,caps.get(name).url);
 }
}

assert.equal(api.analyze([item(9,"Silver Stack",1000)],{}).maxed,1);
assert.equal(api.analyze([item(9,"Silver Stack",1000)],{"silver stack":1500}).maxed,0,"Explicit player limit overrides Wiki");
assert.equal(api.analyze([item(9,"Test Item",99,0,{MaxStack:100})],{}).near,1);
assert.equal(api.analyze([item(9,"Test Item",99,0,{MaxStack:100})],{}, {near:.99}).near,1);

const reviewed=recipes.reviewedNames.map(name=>{
 const entry=recipes.getAcquisition(name);
 return {name:entry.name,ingredients:entry.ingredients,url:entry.wiki,join:entry.methods?.[0]?.join};
});
const wishlist=[{name:"Sin of the Abyss",steps:[{kind:"material",item:"Dark Crystal Shard",target:200}]}];
const uses=api.uses("Dark Crystal Shard",{reviewed,wishlist});
assert.ok(uses.length>1);
assert.equal(uses[0].kind,"Wishlist","Owned player's projects come first");
assert.ok(uses.some(x=>x.title==="Sin of the Abyss"&&x.kind==="Reviewed merge"&&x.quantity===200));
assert.ok(uses.some(x=>x.title==="Void Crystal A"&&x.kind==="Reviewed merge"));
const community=[
 {name:"Sample Community Armor",complete:"community-merge",
  ingredients:[["Dark Crystal Shard",8]],wiki:"https://aqwwiki.wikidot.com/sample-community-armor",
  methods:[{join:"/join yulgar"}]},
 {name:"Craft Reward",questRoutes:[{quest:"An Old Quest",source:"https://aqwwiki.wikidot.com/an-old-quest",
    ingredients:[["Dark Crystal Shard",5]]}]},
 {name:"Bad Item",complete:"community-merge",ingredients:[["Dark Crystal Shard",20]],
  wiki:"https://evil.example.com",methods:[{join:"/join ../../bad"}]}
];
const more=api.uses("Dark Crystal Shard",{community});
assert.deepEqual(more.map(x=>x.kind),["Quest","Community merge","Community merge"]);
assert.ok(more.every(x=>x.kind!=="Reviewed merge"));
assert.equal(more.find(x=>x.title==="Bad Item").url,null);
assert.equal(more.find(x=>x.title==="Bad Item").join,null);
assert.equal(api.safeWiki("https://evil.example.com"),null);
assert.equal(api.safeJoin("/join yulgar"),"/join yulgar");
assert.equal(api.safeJoin("/join ../../bad"),null);
assert.ok(html.includes('id="stack-alert-list"'));
assert.ok(html.includes('id="home-stack-card"'));
assert.ok(html.includes('id="stack-cap-save"'));
assert.ok(html.includes('id="stack-cap-clear"'));
assert.ok(html.includes('src="js/stack-alerts.js?v=145"'));
assert.ok(html.includes('href="css/stack-alerts.css?v=140"'));
assert.ok(html.includes("renderUnlocks();renderStackAlerts();showUnlockSuggestions()"),"Alerts refresh with inventory snapshots");
assert.ok(html.includes("initStackAlerts();"));
assert.ok(html.includes("MaxStack:window.AQWCStackAlerts?.validCap"));
assert.ok(html.includes("const reviewed=(api && window.AQWCRecipeIntegrity?.reviewedNames||[]).map"));
assert.ok(html.includes("const community=[...communityAcquisition.values()]"));
assert.ok(html.includes("location:'Bag'")===false,"No invented location in inline code");
assert.ok(css.includes(".stack-alert-status.maxed"));
for(const [i,m] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries()){
 if(!m[1].includes("src=")&&m[2].trim())
  new vm.Script(m[2],{filename:"index-inline-"+i});
}
console.log("Stack Alerts: exact wiki caps, bank separation, no inferred limits, private overrides and source-linked uses validated.");

assert.ok(html.includes('<section id="alerts" class="view"><div class="card stack-alerts-card">'));
assert.ok(html.includes("$('homestacks')?.addEventListener('click',()=>selectTab('alerts'))"));
assert.ok(html.includes('id="home-alert-grid"><section id="home-wishlist-achievements" class="home-wishlist-wins hidden" aria-label="Wishlist achievements"></section><div class="home-stack-card hidden" id="home-stack-card">'));

assert.ok(html.includes("wishlist-completion-remove"));
assert.ok(html.includes("Congratulations, Hero!"));
assert.ok(html.indexOf("if(owned(project.name)){\n  card.classList")<html.indexOf("// Only show recipe coverage when there is an actual fix to apply."));
assert.ok(css.includes(".home-warning-icon"));
assert.ok(css.includes(".home-inventory-changes .home-wishlist-win small"));

assert.ok(html.includes("✓ Remove from Wishlist"));
assert.ok(html.includes("home-wishlist-win-badge"));
assert.ok(css.includes("#unlocks #unlocklist .unlockcard.wishlist-completed-card"));
assert.ok(css.includes("#unlocks #unlocklist .wishlist-completion-remove"));

{
 const api=require('../js/stack-alerts.js'),items=[
 {ID:'1',Name:"Necrotic Sword's Blade",Type:'Item',Bank:0,Count:1},
 {ID:'2',Name:'Necrotic Sword of Doom',Type:'Sword',Bank:1,Count:1},
 {ID:'3',Name:'Wheel of Bacon Token',Type:'Item',Bank:0,Count:10},
 {ID:'4',Name:'Gray Matter',Type:'Quest Item',Bank:0,Count:3},
 {ID:'5',Name:'Unknown Material',Type:'Resource',Bank:0,Count:1},
 {ID:'6',Name:'Void Aura',Type:'Item',Bank:0,Count:800},
 {ID:'7',Name:'Bank Only',Type:'Item',Bank:1,Count:1}];
 const result=api.cleanup(items),byName=new Map(result.rows.map(r=>[r.name,r]));
 assert.equal(byName.get("Necrotic Sword's Blade").status,'review');
 assert.equal(byName.get('Wheel of Bacon Token').status,'situational');
 assert.equal(byName.get('Gray Matter').status,'review');
 assert.equal(byName.get('Unknown Material').status,'unknown');
 assert.equal(byName.get('Void Aura').status,'protected');assert.equal(byName.has('Bank Only'),false);
 assert.equal(api.cleanup(items,{wishlist:[{name:'goal',steps:[{kind:'material',item:"Necrotic Sword's Blade"}]}]}).rows.find(r=>r.name==="Necrotic Sword's Blade").status,'protected');
 assert.equal(api.cleanup(items,{routines:[{name:'test',targets:['Wheel of Bacon Token ×1']}]}).rows.find(r=>r.name==='Wheel of Bacon Token').status,'protected');
 assert.equal(api.cleanup(items.filter(r=>r.ID!=='2')).rows.find(r=>r.name==="Necrotic Sword's Blade").status,'protected');
 assert.equal(api.cleanup(items,{reviewed:[{name:'Other goal',ingredients:[["Necrotic Sword's Blade",1]]}]}).rows.find(r=>r.name==="Necrotic Sword's Blade").status,'protected');
}

{
 const api=require('../js/stack-alerts.js'),rows=[{ID:'1',Name:'Aegis Armor',Type:'Item',Count:1,Bank:0},{ID:'2',Name:'Armor of Awe Pass',Type:'Item',Count:1,Bank:0},{ID:'3',Name:'[Class Item] Timepiece of Madness',Type:'Item',Count:99,Bank:0}];
 const by=new Map(api.cleanup(rows).rows.map(r=>[r.name,r]));assert.equal(by.get('Aegis Armor').status,'situational');assert.equal(by.get('Armor of Awe Pass').status,'protected');assert.equal(by.get('[Class Item] Timepiece of Madness').status,'protected');assert.equal(api.cleanup(rows,{wishlist:[{name:'goal',steps:[{kind:'material',item:'Aegis Armor'}]}]}).rows.find(r=>r.name==='Aegis Armor').status,'protected');
}

{
 const api=require('../js/stack-alerts.js'),rows=[{ID:'a',Name:'Mystic Parchment',Type:'Item',Bank:0,Count:2},{ID:'b',Name:'Gear of Doom',Type:'Item',Bank:0,Count:3},{ID:'c',Name:'Unlisted Merge Ingredient',Type:'Item',Bank:0,Count:1}];
 const result=api.cleanup(rows,{community:[{name:'Test Merge',cleanupMergeRoutes:[{source:'https://aqwwiki.wikidot.com/test-shop',ingredients:[['Unlisted Merge Ingredient',2]]}]}]});
 assert.equal(result.rows.find(r=>r.id==='a').status,'situational');assert.equal(result.rows.find(r=>r.id==='b').status,'protected');assert.equal(result.rows.find(r=>r.id==='c').status,'protected');
 assert.ok(result.rows.find(r=>r.id==='c').reason.includes('test merge'));
 assert.ok(html.includes('entry.cleanupMergeRoutes.push({source:link,ingredients})'));assert.ok(html.includes('r.qty??r.quantity'));
}

{
 const result=api.cleanup([{ID:'ink',Name:'ArchMage Ink',Type:'Item',Count:34,Bank:0,Coins:0},{ID:'quill',Name:'Arcane Quill',Type:'Item',Count:18,Bank:0,Coins:1},{ID:'u',Name:'Unclassified',Type:'Item',Count:1,Bank:0}],{community:[{name:'A scroll',ingredients:[['ArchMage Ink',1]]}]});
 const ink=result.rows.find(x=>x.id==='ink'),quill=result.rows.find(x=>x.id==='quill'),unknown=result.rows.find(x=>x.id==='u');
 assert.equal(ink.group,'spellcraft');assert.equal(ink.acTagged,false);assert.ok(ink.knownUses.includes('a scroll'));
 assert.equal(quill.acTagged,true);assert.equal(unknown.group,'unknown');
 const protectedResult=api.cleanup([{ID:'ink',Name:'ArchMage Ink',Type:'Item',Count:34,Bank:0}],{wishlist:[{name:'Scroll',steps:[{kind:'material',item:'ArchMage Ink'}]}]});
 assert.equal(protectedResult.rows[0].group,'protected');
 assert.ok(html.includes('My banking shortlist'));assert.ok(html.includes('fingerprint(r)===key'));assert.ok(html.includes('No item will be moved.'));
 assert.ok(css.includes('.cleanup-group-header'));
}

{
 const rows=api.cleanup([{ID:'sigil',Name:'Ancient Sigil',Type:'Item',Count:15,Bank:0},{ID:'blood',Name:'Enchanted Dark Blood',Type:'Item',Count:1,Bank:0},{ID:'pot',Name:'Potent Battle Elixir',Type:'Item',Count:20,Bank:0}]).rows;
 assert.ok(rows.every(r=>r.status==='protected'&&api.safeWiki(r.url)));
 assert.ok(html.includes('AQW_Unclassified_Materials.json'));
 assert.ok(html.includes("filter(r=>r.status==='unknown').map(r=>({name:r.name,quantity:r.quantity,acTagged:r.acTagged}))"));
}

// Final source recheck: each new explicit cap must resolve at its boundary.
for(const [name,cap] of [["Dage the Evil Insignia",1000],["Champion Drakath Insignia",1000],["Avatar Tyndarius Insignia",1000],["Darkon Insignia",1000],["King Drago Insignia",1000],["Roentgenium of Nulgath",25],["Trace of Chaos",130],["Revenant's Spellscroll",20],["Exalted Crown",11],["Conquest Wreath",7],["Loyal Spirit Orb",10000],["Bright Aura",10000],["Dark Spirit Orb",65000],["Barium of Doom",4],["Arcana's Debris",80],["VIP Coin",100]]){
 assert.equal(caps.get(name).cap,cap,name);
 const at=api.analyze([item(250,name,cap,0,{Type:"Item"})]);
 assert.equal(at.maxed,1,name);assert.equal(at.alerts[0].sourceUrl,caps.get(name).url,name);
 assert.equal(api.analyze([item(250,name,cap-1)]).maxed,0,name);
}
assert.equal(api.knownCaps.length,61);

for(const [name,cap] of [["Shadow Shield",500],["Lothian's Lightning",100],["Void Remnant",500],["A Whisper",2000],["Flame-Forged Metal",500],["Brilliant Aura",10000],["Cinders of a Champion",100],["Prismatic Seams",2000],["Enchanted Scale",250],["Undead Essence",1000],["Bone Dust",10000],["Undead Energy",10000]]){assert.equal(caps.get(name).cap,cap,name);assert.equal(api.analyze([item(260,name,cap)]).maxed,1,name);assert.equal(api.analyze([item(260,name,cap-1)]).maxed,0,name);}

// Same display name is not evidence that two separate item IDs share a cap.
{const a=api.analyze([item(501,"Void Aura",4000,0,{Type:"Item"}),item(502,"Void Aura",4000,0,{Type:"Item"})]);assert.equal(a.maxed,0);assert.equal(a.near,0);assert.equal(a.unknown,1);}
{const a=api.analyze([item(501,"Void Aura",7500,0,{Type:"Item"}),item(502,"Void Aura",1,1,{Type:"Armor"})]);assert.equal(a.alerts.length,0);assert.equal(a.unknown,2);}
{const a=api.analyze([item(501,"Void Aura",7500,0,{Type:"Item"}),item(501,"Void Aura",100,1,{Type:"Item"})]);assert.equal(a.maxed,1);assert.equal(a.alerts[0].location,"Bag");}

 // Explicit AQWWiki limits and unknown/conflicting evidence.
 for(const [name,cap] of [["Malgor Insignia",1000],["Dage's Favor",5000],["Diamond Token of Dage",300],["Darkened Essence",12000],["Legion Combat Trophy",4000],["Combat Trophy",5000],["Chaorrupted Hourglass",31],["Aeacus Empowered",1000]]){
  assert.equal(caps.get(name).cap,cap,name);
  const full=api.analyze([item(601,name,cap,0,{Type:"Item"})]);
  assert.equal(full.maxed,1,name);assert.equal(full.alerts[0].sourceUrl,caps.get(name).url);
  assert.equal(api.analyze([item(601,name,cap-1)]).maxed,0,name);
  assert.equal(api.analyze([item(601,name,Math.ceil(cap*.9))]).near,1,name);
  assert.equal(api.analyze([item(601,name,Math.ceil(cap*.9)-1)]).alerts.length,0,name);
 }
 {
 const a=item(602,"Void Aura",7500,0,{Type:"Item",MaxStack:7500});
 const b={...a,MaxStack:9000};
 for(const rows of [[a,b],[b,a],[{...a,MaxStackSize:9000}],[a,{...a,Count:100}]]){
  const out=api.analyze(rows);assert.equal(out.alerts.length,0);assert.equal(out.unknown,1);
 }
 assert.equal(api.analyze([a,b],{"void aura":7500}).maxed,1);
 assert.equal(api.analyze([a,{...a,Count:100}],{"void aura":7500}).unknown,1);
 assert.equal(api.analyze([a,a]).maxed,1);
 assert.equal(api.analyze([item(603,"Unknown consumable",4,0,{Type:"Use Item"})]).unknown,1);
 assert.equal(api.analyze([item(603,"Known consumable",4,0,{Type:"Use Item",MaxStack:4})]).maxed,1);
 }
 assert.ok(html.includes("unknown or conflicting limit/quantity evidence"));
