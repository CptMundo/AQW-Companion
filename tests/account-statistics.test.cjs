"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const api=require("../js/account-statistics.js");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"../css/account-statistics.css"),"utf8");
const js=fs.readFileSync(path.join(__dirname,"../js/account-statistics.js"),"utf8");

const mainNav=html.match(/<nav class="primarynav"[\s\S]*?<\/nav>/)?.[0]||"";
assert.ok(mainNav.includes('data-group="home"'),"Home main tab remains");
const tabs=[...html.matchAll(/<button\b[^>]*data-tab="([^"]+)"[^>]*data-parent="([^"]+)"/g)]
  .map(x=>({tab:x[1],group:x[2]}));
assert.equal(tabs.filter(x=>x.group==="home").length,0,"Home has no secondary tabs");
assert.equal(tabs.filter(x=>x.tab==="account-stats").length,1,"Stats appears exactly once");
assert.deepEqual(tabs.filter(x=>x.group==="inventory").map(x=>x.tab),
  ["account-stats","alerts","milestones","inventory","compare","history"],"Account Statistics belongs with the Inventory subviews");
assert.ok(!html.includes('data-tab="overview"'),"Overview remains the Home main view, not a subtab");
const siteCss=fs.readFileSync(path.join(__dirname,"../css/site.css"),"utf8");
const navCssStart=siteCss.indexOf("/* style: aqw-feedback-nav-v2 */");
const navCss=siteCss.slice(navCssStart,siteCss.indexOf("/* style:",navCssStart+1));
assert.ok(navCssStart>=0,"Custom navigation CSS must be present");
assert.ok(navCss.includes('.subnav button[data-parent="home"]'),"Home single-view secondary navigation must stay hidden");
assert.ok(navCss.includes(':not([data-parent="home"])'),"Home is excluded from multi-view subnav");
assert.ok(siteCss.includes('.tabs.subnav button.group-visible{display:inline-flex}'),"Inventory secondary buttons remain visible");
assert.ok(html.includes("if(!b&&tab!=='overview')return"),"Home must navigate to Overview without a secondary tab");
assert.ok(html.includes("const group=tab==='overview'?'home':b.dataset.parent"),"Home group derived even without a subtab");

// Exercise actual navigation logic without changing persisted user data.
const navStart=html.indexOf("const groupDefaults=");
const navEnd=html.indexOf("document.querySelectorAll('[data-group]').forEach(b=>b.addEventListener",navStart);
assert.ok(navStart>0&&navEnd>navStart,"Navigation function exists");
const classList=()=>({set:new Set(),toggle(name,on){if(on)this.set.add(name);else this.set.delete(name);return !!on},
  contains(name){return this.set.has(name)}});
const makeNav=(id,group)=>({dataset:{tab:id,group:group||id,parent:group},classList:classList(),attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}});
const groupButtons=["home","projects","planner","ultras","builds","story","explore","inventory","badges"].map(g=>makeNav(g));
const tabButtons=tabs.map(({tab,group})=>makeNav(tab,group));
const views=[...html.matchAll(/<section\s+id="([^"]+)"\s+class="view\b/g)]
  .map(m=>({id:m[1],classList:classList()}));
let statsRenderCount=0;
const documentShim={
  querySelector(selector){
    const match=selector.match(/^\[data-tab="([^"]+)"\]$/);
    return match?tabButtons.find(b=>b.dataset.tab===match[1])||null:null;
  },
  querySelectorAll(selector){
    if(selector==="[data-group]")return groupButtons;
    if(selector==="[data-tab]")return tabButtons;
    if(selector===".view")return views;
    throw Error("Unexpected nav query "+selector);
  }
};
const navigate=vm.runInNewContext(html.slice(navStart,navEnd)+"\nactivateTab",{
  document:documentShim,renderAccountStatistics(){statsRenderCount++}
});
function activeGroup(){return groupButtons.find(x=>x.classList.contains("active"))?.dataset.group}
function activeView(){return views.find(x=>x.classList.contains("active"))?.id}
navigate("overview");
assert.equal(activeGroup(),"home");
assert.equal(activeView(),"overview");
assert.equal(tabButtons.filter(x=>x.classList.contains("group-visible")).length,0,"No secondary buttons visible in Home");
navigate("inventory");
assert.equal(activeGroup(),"inventory");
assert.equal(activeView(),"inventory");
assert.deepEqual(groupButtons.filter(b=>b.attrs["aria-current"]==="page").map(b=>b.dataset.group),["inventory"]);
assert.deepEqual(tabButtons.filter(b=>b.attrs["aria-current"]==="page").map(b=>b.dataset.tab),["inventory"]);
assert.deepEqual(tabButtons.filter(x=>x.classList.contains("group-visible")).map(x=>x.dataset.tab),
  ["account-stats","alerts","milestones","inventory","compare","history"]);
navigate("alerts");
assert.equal(activeGroup(),"inventory");
assert.equal(activeView(),"alerts");
assert.ok(html.includes("inventory:'account-stats'"));
navigate("account-stats");
assert.equal(activeGroup(),"inventory");
assert.equal(activeView(),"account-stats");
assert.equal(statsRenderCount,1,"Statistics renders when its Inventory subtab is selected");
navigate("overview");
assert.equal(activeGroup(),"home");
assert.equal(activeView(),"overview");
assert.equal(statsRenderCount,1,"Returning Home should not reopen statistics");
assert.equal(tabButtons.filter(b=>b.attrs["aria-current"]==="page").length,0);

assert.ok(html.includes('<section id="account-stats" class="view">'));
assert.match(html,/href="css\/account-statistics\.css\?v=\d+"/);
assert.match(html,/src="js\/account-statistics\.js\?v=\d+"/);
assert.ok(html.includes("if(tab==='account-stats'||tab==='milestones')renderAccountStatistics()"),"Statistics should refresh when selected");
assert.ok(html.includes("current,snapshots,projects"),"Runtime must use real browser state");
assert.ok(html.includes("metadataLookup:name=>communityItems.get(communityKey(name))"),"Rarity data is community metadata");
assert.ok(html.includes("forgeUnlocked:forgeUnlocked.size"),"Forge count is manual tracker state");
assert.ok(html.includes("renderAll()"),"Existing dashboard is preserved");
assert.ok(css.includes("@media(max-width:520px)"),"Dashboard must be responsive");
assert.ok(!/\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\s*\(|\bgtag\s*\(/i.test(js),"Statistics module cannot transmit account data");
new vm.Script(js,{filename:"account-statistics.js"});
for(const [i,m] of [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].entries())
  if(!m[0].includes("src=")&&m[1].trim())new vm.Script(m[1],{filename:"index-inline-"+i});

function item(ID,Name,Type,Bank=0,Count=1){return {ID:String(ID),Name,Type,Bank,Count};}
function snapshot(uid,exportedAt,items){return {uid,fileName:uid+".json",exportedAt,importedAt:exportedAt,items};}
const old=snapshot("old","2026-11-01T09:00:00Z",[
 item(10,"Highlord","Class",0),item(10,"Highlord","Class",1),
 item(11,"Golden Sword","Sword"),item(12,"Cape of Dawn","Cape",1)
]);
const recent=snapshot("new","2026-11-21T09:00:00Z",[
 item(10,"Highlord","Class",1),item(12,"Cape of Dawn","Cape",1),
 item(13,"Horned Helmet","Helmet"),item(14,"Silver Armor","Armor"),
 item(15,"Pet","Pet")
]);
const before=JSON.stringify({old,recent});
const snapshots=[recent,old]; // deliberately unordered
const projects=[
 {name:"Highlord",type:"Class",owned:true,steps:2,stepsDone:2},
 {name:"Horned Helmet",type:"Helm",owned:false,steps:5,stepsDone:1},
 {name:"Void Saga",type:"Saga",owned:false,steps:0,stepsDone:0}
];
const tags=new Map([
 ["Highlord",{flags:["Rare","AC","Rare"]}],
 ["Cape of Dawn",{flags:["Seasonal"]}],
 ["Horned Helmet",{flags:[]}]
]);
const data=api.analyze({
 current:recent,snapshots,projects,forgeUnlocked:3,forgeTotal:21,
 metadataLookup:name=>tags.get(name)
});
assert.equal(JSON.stringify({old,recent}),before,"Analysis must not mutate input inventories");
assert.equal(data.available,true);
assert.equal(data.uniqueIds,5);
assert.equal(data.recordCount,5);
assert.equal(data.bankRecords,2);
assert.equal(data.elsewhereRecords,3);
assert.equal(data.classes,1);
assert.deepEqual(data.categories.map(c=>[c.type,c.count]),[
 ["Class",1],["Weapon",0],["Armor",1],["Helm",1],["Cape",1],["Misc",1]
]);
assert.equal(data.totalSnapshots,2);
assert.equal(data.history[0].name,"old.json");
assert.equal(data.history[0].total,3,"Bank and outside-bank duplicates count as ONE unique item ID");
assert.equal(data.history[1].total,5);
assert.equal(data.history[1].firstSeen,3);
assert.equal(data.history[1].noLongerPresent,1);
assert.deepEqual(data.latestChange.firstSeenItems.map(x=>x.name),["Horned Helmet","Silver Armor","Pet"]);
assert.equal(data.latestChange.firstSeen,3);
assert.equal(data.latestChange.noLongerPresent,1);
assert.equal(data.wishlist.total,3);
assert.equal(data.wishlist.owned,1);
assert.equal(data.wishlist.active,2);
assert.equal(data.wishlist.stepsTotal,7);
assert.equal(data.wishlist.stepsDone,3);
assert.equal(data.wishlistFinds.count,0,"No inferred Wishlist wins without an imported comparison result");
const withFinds=api.analyze({current:recent,snapshots:[old,recent],projects,
  wishlistFinds:{count:1,recent:[{name:"Horned Helmet",type:"Helm",firstSeenAt:Date.parse(recent.exportedAt)}]}});
assert.equal(withFinds.wishlistFinds.count,1);
assert.equal(withFinds.wishlistFinds.recent[0].name,"Horned Helmet");
assert.equal(data.communityTags.tagged,2);
assert.equal(data.communityTags.unknown,3,"Missing tag is UNKNOWN, not Common");
assert.deepEqual(data.communityTags.counts.map(x=>[x.name,x.count]),[["Rare",1],["AC",1],["Seasonal",1]]);
assert.equal(data.forge.unlocked,3);
assert.equal(data.forge.total,21);
assert.ok(data.milestones.some(m=>m.id==="import"&&m.unlocked));
assert.ok(data.milestones.some(m=>m.id==="class25"&&!m.unlocked));

const historySelected=api.analyze({current:old,snapshots:[recent,old],projects:[]});
assert.equal(historySelected.uniqueIds,3,"Current metrics must follow selected snapshot, not latest saved snapshot");
assert.equal(historySelected.history.at(-1).total,5,"Timeline still covers all snapshots");
assert.equal(historySelected.wishlist.total,0);
const one=api.analyze({current:old,snapshots:[old],projects:[]});
assert.equal(one.history.length,1);
assert.equal(one.latestChange,null);
const empty=api.analyze({current:null,snapshots:[],projects:[],forgeTotal:0});
assert.equal(empty.available,false);
assert.equal(empty.uniqueIds,0);
assert.equal(empty.latestChange,null);
assert.equal(empty.milestones.find(m=>m.id==="import").unlocked,false);
assert.equal(api.category("Bow"),"Weapon");
assert.equal(api.category("Helmet"),"Helm");
assert.equal(api.category("Cape"),"Cape");
assert.equal(api.category("Other"),"Misc");

// DOM smoke test: render with only local DOM primitives, no HTML injection.
function fake(tag){
 return {
  tagName:tag.toUpperCase(),className:"",textContent:"",style:{},children:[],attrs:{},listeners:{},
  append(...nodes){this.children.push(...nodes)},
  replaceChildren(...nodes){this.children=[...nodes]},
  addEventListener(type,fn){this.listeners[type]=fn},
  setAttribute(name,value){this.attrs[name]=value}
 };
}
global.document={createElement:fake,createElementNS:(ns,tag)=>fake(tag)};
const root=fake("section");
let opened=false;
api.render(root,empty,{onImport:()=>{opened=true}});
assert.ok(root.children.length>=2);
function flatten(e){return [e,...(e.children||[]).flatMap(flatten)]}
const emptyButtons=flatten(root).filter(e=>e.tagName==="BUTTON");
assert.equal(emptyButtons.length,1);
emptyButtons[0].listeners.click();
assert.equal(opened,true);
let historyClicked=false,wishlistClicked=false;
api.render(root,data,{onHistory:()=>{historyClicked=true},onWishlist:()=>{wishlistClicked=true}});
const all=flatten(root);
const byText=text=>all.find(x=>x.tagName==="BUTTON"&&x.textContent===text);
assert.ok(byText("Open snapshot history ↗"),"History button must be present");
assert.ok(byText("Open Wishlist ↗"),"Wishlist button must be present");
byText("Open snapshot history ↗").listeners.click();
byText("Open Wishlist ↗").listeners.click();
assert.ok(historyClicked&&wishlistClicked);
assert.ok(all.some(x=>x.tagName==="SVG"),"Growth chart is drawn without chart dependencies");
assert.ok(all.some(x=>x.tagName==="TABLE"),"Exact history table available");
assert.ok(all.some(x=>String(x.textContent).includes("Recent Wishlist Finds")),"Dedicated Wishlist finds section exists");
api.render(root,withFinds,{onWishlist:()=>{wishlistClicked=true}});
assert.ok(flatten(root).some(x=>x.textContent==="Horned Helmet"),"New target shown in Account Statistics");
assert.ok(!all.some(x=>String(x.textContent).includes("Companion Milestones")),"Milestones removed from statistics");
api.render(root,data,{milestonesOnly:true});
assert.ok(flatten(root).some(x=>String(x.textContent).includes("Companion Milestones")),"Milestones clearly branded");
assert.ok(!flatten(root).some(x=>x.tagName==="TABLE"),"Milestones view excludes collection statistics");
console.log("Account Statistics passed: local-only metrics, duplicate IDs, growth, unknown tags, Wishlist, Forge, milestones, history, accessible UI.");

api.renderMilestones(root,data);
assert.ok(flatten(root).some(x=>x.textContent==="Unlocked milestones"));
assert.ok(flatten(root).some(x=>x.textContent==="Next milestones"));
assert.ok(!flatten(root).some(x=>x.tagName==="TABLE"||x.tagName==="SVG"));
assert.ok(html.includes("window.AQWAccountStatistics.renderMilestones(root,stats"));
assert.ok(css.includes("#milestones .aqwm-card.is-unlocked"));

assert.equal(new Set(data.milestones.map(m=>m.id)).size,data.milestones.length);
assert.ok(data.milestones.length>=50);
assert.equal(data.milestones.find(m=>m.id==="rare25").value,1);
assert.equal(data.milestones.find(m=>m.id==="class75").value,1);
assert.ok(data.milestones.every(m=>m.group&&m.percent>=0&&m.percent<=100));
assert.ok(data.milestones.find(m=>m.id==="forge-all").goal===21);

{const full=api.analyze({current:{items:[]},snapshots:[],forgeTotal:21});const artworks=full.milestones.map(m=>api.milestoneArtwork(m));assert.equal(new Set(artworks).size,full.milestones.length);assert.ok(artworks.every(a=>a.startsWith('data:image/svg+xml;charset=utf-8,')&&decodeURIComponent(a).includes('<svg')));console.log('Distinct local vector artwork for '+artworks.length+' milestones checked.');}

// Local quest ledger: duplicate aliases, alternative quests, undo/recheck, reset periods, invalid and unknown records.
{const catalog=[{id:'a',freq:'daily'},{id:'b',freq:'weekly',group:'Ultra Boss'},{id:'x',freq:'weekly',exclusiveGroup:'choice'},{id:'y',freq:'weekly',exclusiveGroup:'choice'}],aliases={old:'a'};
 const checks={'d:2026-11-26|a':true,'d:2026-11-26|old':true,'d:2026-11-27|a':true,'w:2026-11-27|b':true,'w:2026-11-27|x':true,'w:2026-11-27|y':true,'w:2026-11-26|b':true,'d:2026-11-27|missing':true,'d:2026-02-30|a':true};
 assert.deepEqual(api.routineTotals(checks,catalog,aliases),{daily:2,weekly:2,ultra:1});
 checks['d:2026-11-27|a']=false;assert.equal(api.routineTotals(checks,catalog,aliases).daily,1);
 checks['d:2026-11-27|a']=true;assert.equal(api.routineTotals(checks,catalog,aliases).daily,2);
 const m=api.analyze({current:{items:[]},progress:{badges:50,sagas:5,age:10,maxed:5,routines:{daily:100,weekly:25,ultra:10},forge:{Weapon:{total:10,done:10},Cape:{total:6,done:6},Helm:{total:6,done:0}}}});
 assert.ok(m.milestones.find(x=>x.id==='daily100').unlocked);assert.ok(m.milestones.find(x=>x.id==='badge50').unlocked);assert.ok(m.milestones.find(x=>x.id==='saga5').unlocked);assert.ok(m.milestones.find(x=>x.id==='forgew10').unlocked);
 assert.equal(new Set(m.milestones.map(x=>api.milestoneArtwork(x))).size,m.milestones.length);
 console.log('Quest history idempotency and new milestones verified.');}

{const all=api.analyze({current:{items:[]},snapshots:[],forgeTotal:21,progress:{badges:0,sagas:0,maxed:0,age:0,routines:{daily:0,weekly:0,ultra:0},forge:{Weapon:{done:0,total:10},Cape:{done:0,total:5},Helm:{done:0,total:6}}}}).milestones;
 for(const m of all)assert.ok(!api.milestoneRemaining(m).includes('remaining · '),'Missing explicit unit: '+m.id);
 const gc=all.find(m=>m.id==='items3000');assert.equal(api.milestoneRemaining({...gc,value:2673}),'327 unique items remaining');assert.equal(api.milestoneRemaining({...gc,value:2999}),'1 unique item remaining');assert.equal(api.milestoneRemaining({id:'daily50',goal:50,value:45}),'5 more daily quest completions to record');assert.ok(html.includes("api.milestoneRemaining(next)"));assert.ok(html.includes("node('small',next.detail,'muted tiny')"));console.log('Home milestone units checked across every current milestone family.');}
