"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const analytics=fs.readFileSync(path.join(__dirname,"../js/umami-analytics.js"),"utf8");

const noticeStart=html.indexOf('<div class="notice" id="aqwc-privacy-notice"><div><strong>🔒 Your game data stays in this browser.');
assert.ok(noticeStart>=0,"Local data notice is available by default");
const notice=html.slice(noticeStart,html.indexOf("</div>",noticeStart));
assert.ok(notice.includes("Inventory, Wishlist and progress are stored locally."));
assert.ok(!/Google Analytics|Backups|Use <b>Backup|Review your export/i.test(notice),"Top notice should be short and not discuss Analytics or backup");
assert.ok(notice.includes("Cookie-free visit statistics via Umami"));
assert.ok(notice.includes('href="privacy.html"'));assert.ok(html.includes('id="aqwc-privacy-notice-close"'));assert.ok(html.includes('<a href="privacy.html">🔒 Privacy details</a>'));
assert.ok(!html.includes('id="aqw-analytics-banner"'));
assert.ok(html.includes('src="js/umami-analytics.js"'));
assert.ok(analytics.includes("6991fe97-a5a7-49ab-9619-384710fba182"));

const menu=html.match(/<select id="discoveryfilter">([\s\S]*?)<\/select>/);
assert.ok(menu,"Explore category selector exists");
for(const [value,label] of [["all","All types"],["Class","Classes"],["Weapon","Weapons"],
["Armor","Armors"],["Helm","Helms"],["Cape","Capes"],["Misc","Misc"],["Unknown","Unknown"],["Pet","Pets"],["Housing","Housing"],["Accessory","Accessories"]]){
 assert.ok(menu[1].includes('<option value="'+value+'">'+label+'</option>'),"Missing explore option: "+label);
}
assert.ok(!menu[1].includes('>Other</option>'),"Visible menu label should use Misc");
assert.ok(html.includes("if(q||filter!=='all')"),
 "Helm/Cape/Misc can browse items without a typed search");
assert.ok(html.includes("type:canonicalWishlistType(x.name,x.type)")&&html.includes("itemTypeGroup(item.type)!==filter"),
 "Explore filter must use normalized types");
assert.ok(html.includes("results=limitDiscoveryResults(results,filter,hide);"),
 "Explore uses bounded filter before rendering");
assert.ok(html.includes("itemTypeNode(canonicalWishlistType(project.name,project.type))"),"Wishlist cards use shared Explore icons with reviewed category");
assert.ok(html.includes("itemTypeNode(candidate.type)"),"Wishlist suggestions use shared Explore icons");
assert.ok(html.includes("itemTypeLabel(canonicalWishlistType(project.name,project.type))"),"Wishlist headings display the reviewed category");
assert.ok(html.includes("<option>Helm</option><option>Cape</option>"),
 "Wishlist can preserve new equipment types");

const helperStart=html.indexOf("function itemTypeGroup(");
const helperEnd=html.indexOf("function renderDiscover()",helperStart);
assert.ok(helperStart>0&&helperEnd>helperStart);
const classSvg=fs.readFileSync(path.join(__dirname,"../assets/class-armor-icon.svg"),"utf8");
assert.ok(classSvg.includes('viewBox="0 0 96 96"'),"Class icon scales cleanly to high-DPI screens");
assert.ok(classSvg.includes('<radialGradient')&&classSvg.includes('<linearGradient'),"Class icon uses layered vector detail");
assert.ok((classSvg.match(/<path\b/g)||[]).length>=10,"Class armor has detailed vector elements");
assert.ok(!classSvg.includes('href="http'),"Class asset must not fetch remote images");
for(const asset of ["armor-shield-icon","helm-icon","weapon-icon"]){
 const svg=fs.readFileSync(path.join(__dirname,"../assets/"+asset+".svg"),"utf8");
 assert.ok(svg.startsWith('<svg')&&svg.includes('viewBox="0 0 96 96"'),asset+" must be a scalable SVG");
 assert.ok(svg.split("<path").length-1>=6,asset+" must retain recognizable detail");
 assert.ok(svg.includes('<linearGradient')&&svg.includes('<radialGradient'),asset+" must use crisp layered vector shading");
 assert.ok(!svg.includes("<script")&&!svg.includes("<foreignObject")&&!svg.includes('href="http'),asset+" must be self-contained without scripts or remote images");
}
const context=vm.createContext({
 document:{createElement(tag){return {tagName:tag.toUpperCase(),src:"",alt:"",className:"",width:0,height:0}}},
 node(tag,body,className){return {tagName:tag.toUpperCase(),textContent:body,className}}
});
vm.runInContext(html.slice(helperStart,helperEnd),context,{timeout:2000});
context.canonicalWishlistType=(name,type)=>name==='Alias helm'?'Helm':type;
context.owned=name=>name==='Owned helm';
const discoveryRows=[...Array.from({length:100},(_,i)=>({name:'Sword '+i,type:'Sword'})),{name:'Alias helm',type:'Other'},{name:'Owned helm',type:'Helm'},...Array.from({length:90},(_,i)=>({name:'Helm '+i,type:'Helm'}))];
const limited=context.limitDiscoveryResults(discoveryRows,'Helm',true);
assert.equal(limited.length,80,"Filter before limit");
assert.equal(limited[0].name,'Alias helm',"Use canonical type");
assert.ok(limited.every(r=>r.type==='Helm'&&r.name!=='Owned helm'));
assert.equal(limited[79].name,'Helm 78',"Preserve order and exact cap");
for(const [raw,expected,icon] of [
 ["Class","Class","⚔️"],["Sword","Weapon","🗡️"],
 ["Weapon","Weapon","🗡️"],["Armor","Armor","🛡️"],
 ["Helm","Helm","🪖"],["Helmet","Helm","🪖"],["Cape","Cape","🦸"],
 ["Other","Unknown","📦"],["Misc","Misc","📦"],["Pet","Pet","🐾"],
 ["House Item","Housing","🏠"]
]){
 assert.equal(context.itemTypeGroup(raw),expected,"Type category mismatch for "+raw);
 assert.equal(context.itemTypeIcon(raw),icon,"Type icon mismatch for "+raw);
}
const clazz=context.itemTypeNode("Class");
assert.equal(clazz.tagName,"IMG","Class displays high-definition armor icon");
assert.equal(clazz.src,"assets/class-armor-icon.svg");
assert.equal(clazz.alt,"Class");
assert.equal(clazz.width,24);
assert.equal(clazz.height,24);
assert.ok(clazz.className.includes("class-item-icon"));
assert.equal(context.itemTypeIcon("Class"),"⚔️","Keep safe emoji fallback");
const cape=context.itemTypeNode("Cape");
assert.equal(cape.tagName,"IMG","Cape displays a real illustration instead of a jacket emoji");
assert.equal(cape.src,"assets/cape-icon.svg");
assert.equal(cape.alt,"Cape");
assert.equal(cape.width,24);
assert.equal(cape.height,24);
assert.ok(cape.className.includes("cape-item-icon"));
for(const [raw,asset,category] of [
 ["Armor","armor-shield-icon","Armor"],
 ["Helm","helm-icon","Helm"],
 ["Helmet","helm-icon","Helm"],
 ["Weapon","weapon-icon","Weapon"],
 ["Sword","weapon-icon","Weapon"],
 ["Bow","weapon-icon","Weapon"]
]){
 const icon=context.itemTypeNode(raw);
 assert.equal(icon.tagName,"IMG",raw+" should use high-resolution illustration");
 assert.equal(icon.src,"assets/"+asset+".svg");
 assert.equal(icon.alt,category);
 assert.equal(icon.width,24);
 assert.equal(icon.height,24);
 assert.ok(icon.className.includes(category.toLowerCase()+"-item-icon"));
}
const misc=context.itemTypeNode("Other");
assert.equal(misc.tagName,"SPAN");
assert.equal(misc.textContent,"📦");
assert.equal(context.itemTypeLabel("Other"),"Unknown");
assert.equal(context.itemTypeLabel("Misc"),"Misc");
assert.equal(context.itemTypeLabel("Cape"),"Cape");

const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
for(const [i,m] of scripts.entries())if(!m[1].includes("src=")&&m[2].trim())new vm.Script(m[2],{filename:"index-inline-"+i});
console.log("Detailed Armor, Helm, Weapon, Class and Cape SVG rendering + privacy regressions passed");
