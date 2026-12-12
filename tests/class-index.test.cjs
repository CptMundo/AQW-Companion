'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),api=require('../js/class-index.js'),db=require('../data/companion_database.json');
const url=s=>'https://aqwwiki.wikidot.com/'+s,meta=new Map([['a',{name:'A',type:'Class',slug:url('a')}],['b',{name:'A (AC)',type:'Class',slug:url('b')}],['s',{name:'Sword',type:'Sword',slug:url('s')}]]),acq=new Map([['a',{name:'A',type:'Class',wiki:url('a')}],['c',{name:'C',type:'Class',wiki:url('c')}]]);
const r=api.build(meta,acq,[{Name:'A',Type:'Class',Count:1}],true,[{name:'A',type:'Class',source:url('a'),image:'https://example.com/a.png',credit:'fixture'}]);
assert.equal(r.filter(x=>['A','A (AC)','C'].includes(x.name)).length,3);assert.equal(r.find(x=>x.name==='A').ownership,'Owned');assert.equal(r.find(x=>x.name==='A (AC)').ownership,'Not owned');assert.equal(r.find(x=>x.name==='A (AC)').art,null);assert.ok(r.find(x=>x.name==='A').art);assert.equal(api.filter(r,'A','all','Owned').length,1);
assert.ok(api.build(meta,acq,[],false,[]).every(x=>x.ownership==='Unknown'));assert.equal(api.skills({name:'ShadowScythe General (Class) (Merge)',source:url('shadowscythe-general-class-merge')},{}).length,8);assert.equal(api.skills({name:'ShadowScythe General (Class) (Merge)',source:url('wrong')},{}).length,0);
const html=fs.readFileSync('index.html','utf8'),art=JSON.parse(html.match(/const WISHLIST_ART=Object\.freeze\((\[.*?\])\);/)[1]),existing=JSON.parse(html.match(/const workbookSkillDetails=(.*?);\n/)[1]);
const all=api.build(new Map(db.items),new Map(db.acquisition),[],false,art);assert.ok(all.length>=200);assert.ok(all.filter(x=>api.skills(x,existing).length).length>=6);assert.ok(all.some(x=>x.name==='Legion Revenant (Class)'&&api.skills(x,existing).length===8));assert.ok(html.includes("if(tab==='class-index')renderClassIndex()"));assert.ok(html.includes('data-ci-detail'));console.log('CLASS_INDEX '+JSON.stringify({catalogVariants:all.length,exactArt:all.filter(x=>x.art).length,skills:all.filter(x=>api.skills(x,existing).length).length,roleLabels:all.filter(x=>x.roles.length).length}));

// Exercise the actual navigation wiring with a small DOM and a browser-history model.
const vm=require('node:vm');
const historyEntries=[{external:'preserve'}];let cursor=0,pop;
const history={get state(){return historyEntries[cursor]},pushState(state,title,...url){assert.equal(url.length,0,'preserve extension hash / URL');historyEntries.splice(++cursor,Infinity,state)},replaceState(state,title,...url){assert.equal(url.length,0);historyEntries[cursor]=state},back(){if(cursor>0)pop({state:historyEntries[--cursor]})},forward(){if(cursor+1<historyEntries.length)pop({state:historyEntries[++cursor]})}};
function element(dataset={},id=''){const set=new Set();return {dataset,id,hidden:false,classList:{toggle(k,v){if(v)set.add(k);else set.delete(k)},contains:k=>set.has(k)},setAttribute(){},removeAttribute(){},addEventListener(type,fn){this[type]=fn}};}
const groups=['home','builds','planner','explore'].map(group=>element({group}));
const tabs=[['overview','home'],['class-index','builds'],['builds','builds'],['forge','builds'],['planner','planner'],['discover','explore']].map(([tab,parent])=>element({tab,parent}));
const views=tabs.map(t=>element({},t.dataset.tab));const ids=new Map();
const indexMode={value:'tier'};
const doc={querySelector:s=>s==='[data-ci-mode]'?indexMode:tabs.find(t=>s==='[data-tab="'+t.dataset.tab+'"]'),querySelectorAll:s=>s==='[data-group]'?groups:s==='[data-tab]'?tabs:views};
let chosen=null,rendered=[];const wrapped={...api,setSelection(id){api.setSelection(id);chosen=id}};
const env={document:doc,history,window:{AQWCClassIndex:wrapped,addEventListener(type,fn){if(type==='popstate')pop=fn}},$:id=>{if(!ids.has(id))ids.set(id,element());return ids.get(id)},renderClassIndex(){rendered.push(chosen)},renderPlanner(){},renderBoostFinder(){},renderCollections(){}};
const defaults=html.match(/const groupDefaults=\{[^\n]+\};\nlet lastTabByGroup=\{\};/)[0];
const nav=html.slice(html.indexOf('function activateTab('),html.indexOf("$('opencommunityadvanced').onclick="));
vm.runInNewContext(defaults+'\n'+nav,env);
const group=name=>groups.find(x=>x.dataset.group===name),tab=name=>tabs.find(x=>x.dataset.tab===name);
assert.equal(history.state.external,'preserve');assert.equal(history.state.aqwcNavigation.tab,'overview');
group('builds').click();assert.equal(indexMode.value,'index');assert.equal(rendered.at(-1),null);assert.equal(history.state.aqwcNavigation.tab,'class-index');
const exact=r.find(x=>x.name==='A (AC)').id;vm.runInNewContext('activateTab("class-index",{classId:'+JSON.stringify(exact)+'})',env);assert.equal(rendered.at(-1),exact);
const depth=historyEntries.length;history.back();assert.equal(rendered.at(-1),null);history.forward();assert.equal(rendered.at(-1),exact);assert.equal(historyEntries.length,depth,'popstate must not push entries');
group('builds').click();assert.equal(rendered.at(-1),null);history.back();assert.equal(rendered.at(-1),exact);
tab('forge').click();assert.ok(views.find(x=>x.id==='forge').classList.contains('active'));group('builds').click();assert.equal(rendered.at(-1),null);
vm.runInNewContext('activateTab("class-index",{classId:'+JSON.stringify(exact)+'})',env);indexMode.value='tier';tab('class-index').click();assert.equal(indexMode.value,'index');assert.equal(rendered.at(-1),null);const before=historyEntries.length;tab('class-index').click();assert.equal(historyEntries.length,before,'repeated index click must not duplicate history');
assert.equal(api.readRoute({aqwcNavigation:{tab:'forge',classId:exact}}).classId,null);assert.equal(api.readRoute({aqwcNavigation:{tab:'bad selector'}}),null);
console.log('Class Index history / navigation integration passed');

// Documentary pilot: preserve exact ownership even across equivalent skill families.
const pilot=api.build(new Map(),new Map(),[{Name:'CardClasher',Type:'Class',Count:1},{Name:'Alpha Omega (Legend)',Type:'Class',Count:1}],true,[]);
const cc=pilot.find(x=>x.name==='CardClasher (Class)');assert.equal(cc.source,url('cardclasher-class'));assert.equal(cc.ownership,'Owned');assert.equal(api.skills(cc,{}).length,8);assert.ok(cc.art);
const alpha=api.groupClasses(pilot).find(g=>g.label==='Alpha Omega');assert.equal(alpha.variants.length,3);assert.equal(alpha.variants.filter(v=>v.ownership==='Owned').length,1);assert.equal(alpha.primary.name,'Alpha Omega (Legend)');assert.ok(alpha.variants.every(v=>api.skills(v,{}).length===8));
assert.equal(api.skills({name:'Alpha DOOMmega',source:url('wrong')},{}).length,0);assert.equal(api.skills({name:'CardClasher (Armor)',source:url('cardclasher-class')},{}).length,0);assert.equal(api.skills(pilot.find(x=>x.name==='Arcana Invoker'),{}).length,8);
assert.equal(api.build(new Map(),new Map(),[{Name:'CardClasher',Type:'Armor',Count:1}],true,[]).find(x=>x.name==='CardClasher (Class)').ownership,'Not owned');
const audit=api.coverage(all,existing);assert.equal(audit.entries,all.length);assert.ok(audit.groups<=audit.entries);assert.ok(audit.skillProfiles>=11);assert.ok(audit.unresolved.every(x=>x.missing.length));console.log('CLASS_COVERAGE '+JSON.stringify({...audit,unresolved:audit.unresolved.length}));

// Pin reviewed name + URL pairs without collapsing ownership, inventory or other feeds.
const ownedVariants=api.build(new Map(db.items),new Map(db.acquisition),[
 {Name:'ArchFiend (0 AC)',Type:'Class',Count:1},
 {Name:'Yami no Ronin (Armor)',Type:'Armor',Count:1},
 {Name:'BladeMaster',Type:'Class',Count:1}
],true,art);
const variant=name=>ownedVariants.find(x=>x.name===name);
assert.equal(variant('ArchFiend (0 AC)').source,url('archfiend-0-ac'));
assert.equal(variant('ArchFiend (0 AC)').ownership,'Owned');
assert.equal(variant('ArchFiend (AC)').ownership,'Not owned');
assert.equal(variant('Yami no Ronin (Class)').ownership,'Not owned');
assert.equal(variant('BladeMaster').source,null);
assert.equal(variant('BladeMaster (Class) (0 AC)').ownership,'Not owned');
assert.equal(variant('Bard (Class)').source,url('bard'));
assert.equal(variant('Drakel Warlord (Legend)').source,url('drakel-warlord-legend'));
assert.equal(variant('ArchPaladin (Class) (AC)').canonical,'ArchPaladin');
assert.equal(ownedVariants.filter(x=>x.name==='Alpha Omega (Legend)').length,1);
assert.ok(!all.some(x=>['Giftbox (Helm)','Yami no Ronin (Armor)','DragonSoul Shinobi (Armor)','ProtoSartorium (Armor)','Legion Evolved Dark Caster (Armor)','Frost SpiritReaver (Armor)'].includes(x.name)));
const unrelated=api.build(new Map([['a',{name:'Bard (Class)',type:'Class',slug:url('alternate')}]]),new Map(),[],false,[]);
assert.equal(unrelated.find(x=>x.name==='Bard (Class)').source,url('alternate'));
assert.equal(api.skillStats(null,null,'Passive'),'Passive');
assert.equal(api.skillStats(null,2,'Physical'),'Mana unconfirmed · 2s · Physical');
assert.equal(api.skillStats(0,2,'Physical'),'0 mana · 2s · Physical');

// Full catalog checks use exact identities, including the case-only pair.
const catalogById=new Map(all.map(row=>[row.id,row]));
assert.equal(catalogById.size,all.length);
for(const name of ['PaladinSlayer','PALADINSLAYER']){
 const rows=api.build(new Map(db.items),new Map(db.acquisition),[{Name:name,Type:'Class',Count:1}],true,art)
   .filter(row=>row.name.toLowerCase()==='paladinslayer');
 assert.equal(rows.length,2);
 assert.deepEqual(rows.filter(row=>row.ownership==='Owned').map(row=>row.name),[name]);
 assert.equal(new Set(rows.map(row=>row.source)).size,2);
}
const kit=name=>api.skills(all.find(row=>row.name===name),existing);
assert.equal(kit('Giftbox (Class)').length,1);
assert.equal(kit('Hobo Highlord (Class)').length,4);
assert.equal(kit('Infinity Hero').length,3);
assert.equal(kit('Eternal Inversionist (Class) (AC)').find(row=>row[1]==='Ancient Wrap')[3],12);
assert.equal(kit('Eternal Inversionist (Class) (Non-AC)').find(row=>row[1]==='Ancient Wrap')[3],12);
assert.equal(kit('Mythic Elemental Warrior (Class)').length,8);
assert.equal(kit('Troll Spellsmith (Non-AC)').find(row=>row[1]==='Spellsmith Sigil')[4],2);
assert.equal(kit('Troll Spellsmith (AC)').find(row=>row[1]==='Spellsmith Sigil')[4],5);
assert.deepEqual(kit('KS Alpha Pirate').map(s=>s[1]),['Auto Attack','Cutlass Combo','Plunder','Hand Cannon','Sea Legs','Buried Treasure','Cannon Fire','Sharpened Steel']);
assert.deepEqual(all.find(x=>x.name==='KS Alpha Pirate').roles,['Solo DPS']);
assert.deepEqual(kit('KS Alpha Pirate')[1].slice(3,5),[4,3]);
assert.equal(kit('CTR Aegis').length,0);
const additions=require('../data/class_evidence_batches.json').integrated.filter(b=>['legacy-20261212','variants-20261212','directory-a-20261212','directory-b-20261212'].includes(b.id));
assert.equal(additions.length,4);
const skillClaims=additions.flatMap(b=>b.submissions.map(o=>o.claim)).filter(c=>c.family==='class-skills');
assert.equal(skillClaims.length,160);
assert.equal(skillClaims.reduce((n,x)=>n+x.value.length,0),1228);
// Exact source-reviewed corrections preserve every other historical field.
const defaultManaCases=[["The Collector (Class) (Merge)","the-collector-class-merge","Auto Attack"],["The Collector (Class) (AC)","the-collector-class-ac","Auto Attack"],["The Collector (Class) (0 AC)","the-collector-class-0-ac","Auto Attack"],["Vindicator Of They (Merge)","vindicator-of-they-merge","Auto Attack"],["Vindicator Of They (AC)","vindicator-of-they-ac","Auto Attack"],["PaladinSlayer","paladinslayer-1","BLADE OF MASSIVE DESTRUCTION"],["PALADINSLAYER","paladinslayer-2","BLADE OF MASSIVE DESTRUCTION"]];
const defaultManaById=new Map(defaultManaCases.map(([name,slug,skill])=>[JSON.stringify([name,url(slug)]),skill]));
const corroboratedCases=[["Cryomancer Mini Pet Coming Soon","cryomancer-mini-pet-coming-soon","2","Decisive Strike",2,15,"Heavy weapon strike. Historical test-class value; the item became a pet in December 2014."],["Eternal Inversionist (Class) (AC)","eternal-inversionist-class-ac","3","Ancient Wrap",5,12,"Apply an 8s DoT. Raise damage taken and cut accuracy by 25%."]];
const corroboratedById=new Map(corroboratedCases.map(([name,slug,...fields])=>[JSON.stringify([name,url(slug)]),fields]));
for(const claim of skillClaims){
 const row=all.find(r=>r.name===claim.name&&r.source===claim.source);
 assert.ok(row,claim.name);
 const skillName=defaultManaById.get(JSON.stringify([row.name,row.source]));
 const extra=corroboratedById.get(JSON.stringify([row.name,row.source]));
 const expected=claim.value.map(s=>{
  if(s[3]!==null||s[5]!=='Physical')return s;
  if(skillName&&s[0]==='1'&&s[1]===skillName&&s[4]===2)return [...s.slice(0,3),0,...s.slice(4)];
  if(extra&&s[0]===extra[0]&&s[1]===extra[1]&&s[4]===extra[2])return [...s.slice(0,3),extra[3],s[4],s[5],extra[4]];
  return s;
 });
 assert.deepEqual(api.historicalSkills(row,existing),claim.value,claim.name+' historical replay');
 assert.deepEqual(api.skills(row,existing),expected,claim.name);
}
for(const [name,slug,skill] of defaultManaCases){
 const row=all.find(r=>r.name===name&&r.source===url(slug));
 assert.ok(row,name);const found=api.skills(row,existing).find(s=>s[0]==='1'&&s[1]===skill);
 assert.equal(found[3],0,name);assert.equal(api.skillStats(found[3],found[4],found[5]),'0 mana · 2s · Physical');
 assert.equal(api.historicalSkills(row,existing).find(s=>s[0]==='1'&&s[1]===skill)[3],null,name+' historical value');
 const wrong={...row,source:url('unrelated-fixture')};const wrongSkill=api.skills(wrong,existing).find(s=>s[0]==='1'&&s[1]===skill);
 if(wrongSkill)assert.equal(wrongSkill[3],null,'No cross-source correction');
}
for(const [name,slug,slot,skill,cd,mana,effect] of corroboratedCases){
 const row=all.find(r=>r.name===name&&r.source===url(slug));assert.ok(row,name);
 const old=api.historicalSkills(row,existing),current=api.skills(row,existing),index=old.findIndex(s=>s[0]===slot&&s[1]===skill);
 assert.ok(index>=0);assert.equal(old[index][3],null);assert.equal(current[index][3],mana);
 assert.equal(current[index][4],cd);assert.equal(current[index][6],effect);
 assert.deepEqual(current.filter((_,i)=>i!==index),old.filter((_,i)=>i!==index));
 assert.deepEqual(api.withConfirmedDefaultMana({...row,source:url('unrelated-fixture')},old),old);
 const known=old.map((s,i)=>i===index?[...s.slice(0,3),99,...s.slice(4)]:s);
 assert.deepEqual(api.withConfirmedDefaultMana(row,known),known);
}
assert.equal(all.flatMap(r=>api.skills(r,existing)).filter(s=>s[5]!=='Passive'&&s[3]===null).length,0);
console.log('Seven exact official-source default mana corrections passed');

// Search matches the same variant that passes the ownership and role filters.
const results=(q,rows=all,role='all',ownership='all')=>api.searchGroups(rows,q,role,ownership,existing);
assert.deepEqual(results('  ').map(x=>x.primary.id),api.groupClasses(all).map(x=>x.primary.id));
assert.equal(results('vHL').length,2);
assert.equal(results('vdk')[0].primary.name,'Verus DoomKnight (Class)');
assert.deepEqual(results('LoO').map(g=>g.variants.map(v=>v.source).sort()),[['lord-of-order-0-ac','lord-of-order-ac','lord-of-order-quest'].map(url)]);
assert.deepEqual(results('AP').map(g=>[g.label,g.variants.length]),[['ArchPaladin',2]]);
assert.equal(results('CAV').length,1);
assert.equal(results('CSH').length,1);
for(const [alias,expected] of [['LR','Legion Revenant'],['SC','StoneCrusher'],['SSG','ShadowScythe General'],['SWoT','ShadowWalker of Time'],['SSoT','ShadowStalker of Time']]){
 const matches=results(alias);
 assert.ok(matches.length&&matches.every(g=>g.primary.name.startsWith(expected)),alias);
}
assert.equal(results('vhl',[{...all[0],name:'Unverified',source:null}]).length,0);
assert.deepEqual(results('Hymn of Light').map(g=>[g.label,g.variants.length]),[['ArchPaladin',2]]);
assert.ok(results('Hymn of Light').every(g=>g.skill[1]==='Hymn of Light'));
assert.ok(results('restitution').every(g=>g.skill[5]==='Passive'));
assert.equal(results('raise the stakes')[0].skill[1],'Duel');
assert.ok(results('blaze')[0].label.startsWith('Blaze Binder'));
assert.ok(results('blaze').some(g=>g.skill?.[1]==='Legacy Ablaze'));
assert.equal(results('Hymn of Light',all,'Tank').length,0);
assert.equal(results('healing word',all,'all','Owned').length,0);
assert.deepEqual(results('fiendish strike',ownedVariants,'all','Owned').map(g=>g.primary.name),['ArchFiend (0 AC)']);
assert.equal(results("Cantor’s Lament").length,results("Cantor's Lament").length);
assert.ok(results("Cantor’s Lament").length>0);
assert.equal(results('<script>').length,0);
assert.deepEqual(api.previewSkills(kit('Giftbox (Class)')).map(s=>s[1]),['Simple Strike']);
assert.ok(api.previewSkills(kit('ArchPaladin (Class) (AC)')).every(s=>s[5]!=='Passive'));
assert.equal(all.find(x=>x.name==='Lich (Class)').art?.source,url('lich-class'));
assert.equal(all.find(x=>x.name==='Frostval Barbarian (AC)').art.source,url('frostval-barbarian-ac'));
assert.equal(unrelated.find(x=>x.name==='Bard (Class)').art,null);

// Catalog media is bound to the exact name, source and ability slot.
const digest=require('node:crypto'),images=new Set(),icons=new Set();
const primaryImages=new Set(),alternateImages=new Set();
let totalSkills=0,alternateCount=0;
for(const row of all){
 const a=row.art;
 assert.ok(a&&a.source===row.source&&a.name===row.name&&a.credit,row.name);
 primaryImages.add(a.image);
 if(a.alternate){
  assert.notEqual(a.alternate.image,a.image,row.name);
  assert.notEqual(a.alternate.original,a.original,row.name);
  alternateImages.add(a.alternate.image);
  alternateCount++;
 }
 for(const view of [a,a.alternate].filter(Boolean)){
  assert.match(view.original,/^https:\/\/(?:i\.imgur\.com|aqwwiki\.wdfiles\.com\/local--files)\/[a-zA-Z0-9%/-]+\.png$/);
  assert.match(view.image,/^assets\/classes\/[a-f0-9]{16}\.png$/);
  if(!images.has(view.image)){
   const bytes=fs.readFileSync(view.image);
   assert.equal(bytes.readUInt32BE(0),0x89504e47);
   assert.ok(bytes.readUInt32BE(16)>100&&bytes.readUInt32BE(20)>150);
   assert.ok(view.image.endsWith(digest.createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.png'));
   images.add(view.image);
  }
 }
 const current=api.skills(row,existing);
 if(row.source!==url('ctr-aegis'))assert.ok(current.length,row.name);
 for(const skill of current){
  const image=api.skillIcon(row,skill);
  assert.ok(image, row.name+' · '+skill[1]);
  if(image.startsWith('assets/'))assert.ok(fs.existsSync(image));
  else assert.match(image,/^https:\/\/aqwwiki\.wdfiles\.com\/local--files\/classes-skills\/[a-zA-Z0-9_-]+\.png$/);
  assert.equal(api.skillIcon(row,['wrong',skill[1]]),null);
  assert.equal(api.skillIcon(row,[skill[0],'renamed']),null);
  icons.add(image);totalSkills++;
 }
}
assert.equal(primaryImages.size,245);
assert.equal(alternateCount,355);
assert.equal(alternateImages.size,234);
assert.equal(images.size,477);
assert.equal(images.size,fs.readdirSync('assets/classes').filter(x=>x.endsWith('.png')).length);
assert.equal(audit.artReferences,375);
assert.equal(audit.skillProfiles,374);
assert.equal(totalSkills,2901);
assert.equal(icons.size,536);
assert.equal(api.skillIcon({name:'Unknown',source:null},['1','Auto Attack']),null);
console.log('CLASS_VISUALS',{portraits:images.size,icons:icons.size,totalSkills});

// Count icon uses separately from unique PNGs. Never count a remote URL as local.
require('../assets/drakath-skill-icons.js');
const copies=new Set(),sources=new Set();
let localUses=0,completeKits=0;
for(const r of all){
 const ss=api.skills(r,existing);
 let complete=ss.length>0;
 for(const s of ss){
  const src=api.skillIcon(r,s,globalThis.AQW_DRAKATH_SKILL_ICONS);
  if(src.startsWith('https:')){complete=false;continue;}
  localUses++;sources.add(src);
  if(src.startsWith('data:image/png;base64,'))continue;
  assert.match(src,/^assets\/class-skills\/[\w-]+\.png$/);
  if(!copies.has(src)){
   const b=fs.readFileSync(src);
   assert.equal(b.readUInt32BE(0),0x89504e47,src);
   assert.ok(b.readUInt32BE(16)>=32&&b.readUInt32BE(20)>=32,src);
   copies.add(src);
  }
 }
 if(complete)completeKits++;
}
assert.deepEqual([...copies].sort(),fs.readdirSync('assets/class-skills').filter(x=>x.endsWith('.png')).map(x=>'assets/class-skills/'+x).sort());
assert.ok(localUses>=2086&&completeKits>=212&&sources.size>=209);
assert.ok(results('Cutlass Combo').every(g=>g.primary.art&&api.skillIcon(g.primary,g.skill).startsWith('assets/')));
for(const r of results('VHL').map(g=>g.primary))assert.ok(api.skills(r,existing).every(s=>api.skillIcon(r,s).startsWith('assets/')));
console.log('LOCAL_SKILL_ICONS',{localUses,completeKits,distinct:sources.size});

// Families are presentation only. Account, route and evidence IDs stay exact.
{
 const cards=api.groupClasses(all),families=cards.filter(g=>g.variants.length>1);
 assert.equal(cards.length,292);
 assert.equal(families.length,74);
 assert.equal(families.flatMap(g=>g.variants).length,157);
 assert.deepEqual(cards.flatMap(g=>g.variants.map(v=>v.id)).sort(),all.map(v=>v.id).sort());
 const family=name=>families.find(g=>g.label===name);
 assert.deepEqual(family('Abyssal Angel').variants.map(v=>v.name),['Abyssal Angel (Legend)','Abyssal Angel (Non-Legend)']);
 assert.equal(family('Legion DoomKnight').variants.length,4);
 assert.equal(family('Classic Legion DoomKnight').variants.length,3);
 assert.equal(family('ArchPaladin').variants.length,2);
 assert.equal(results('ArchPaladin (Class) (AC)')[0].primary.source,url('archpaladin-ac'));
 assert.equal(results('ArchFiend',ownedVariants)[0].primary.ownership,'Owned');
 assert.deepEqual(results('ArchFiend',ownedVariants,'all','Not owned')[0].variants.map(v=>v.name),['ArchFiend (AC)']);
 const pair=family('ArchFiend').variants;
 for(const patch of [{source:null},{source:url('archfiend-wrong')},{name:'Other (AC)'}]){
  assert.equal(api.groupClasses([pair[0],{...pair[1],...patch}]).length,2);
 }
 assert.ok(cards.some(g=>g.label==='Void Highlord Tester'&&g.variants.length===1));
 assert.equal(cards.filter(g=>g.label.toLowerCase()==='paladinslayer').length,2);
}

// Render the website with the actual catalog and a minimal DOM.
{
 const node=tag=>({tag,children:[],attributes:{},value:'all',append(...items){this.children.push(...items);},
  replaceChildren(...items){this.children=items;},setAttribute(k,v){this.attributes[k]=v;},focus(){}});
 const controls={},root={querySelector:key=>controls[key]??=node(key)};
 const get=key=>root.querySelector('[data-ci-'+key+']');
 const search=get('search'),grid=get('grid'),detail=get('detail');
 const find=(n,cls)=>[n,...(n.children||[]).flatMap(c=>find(c,cls))].filter(x=>x.className?.split(' ').includes(cls));
 const collect=(n,cls)=>[n,...(n.children||[]).flatMap(c=>collect(c,cls))].filter(x=>x.tag===cls);
 get('alternate').parentElement=node('label');
 search.value='';get('mode').value='index';
 const oldDocument=globalThis.document;
 globalThis.document={createElement:node};
 try{
  api.setSelection(null);
  api.render(root,{meta:new Map(db.items),acq:new Map(db.acquisition),inventory:[{Name:'ArchFiend (AC)',Type:'Class',Count:1}],
   loaded:true,art,skillRows:existing,icons:globalThis.AQW_DRAKATH_SKILL_ICONS,presets:()=>[]});
  assert.equal(find(grid,'ci-card').length,48);
  const strips=find(grid,'ci-strip');
  assert.ok(strips.length>0);
  const artUrls=strips.flatMap(n=>collect(n,'img')).map(n=>n.src);
  assert.ok(artUrls.length&&artUrls.every(s=>s.startsWith('assets/')||s.startsWith('data:image/')));
  get('remote-icons').checked=true;get('remote-icons').onchange();
  assert.ok(find(grid,'ci-strip').flatMap(n=>collect(n,'img')).some(n=>n.src.startsWith('https://aqwwiki.wdfiles.com/local--files/classes-skills/')));
  get('remote-icons').checked=false;get('remote-icons').onchange();
  search.value='ArchFiend';search.oninput();
  const card=find(grid,'ci-card')[0];
  assert.deepEqual(find(card,'ci-types')[0].children.map(n=>n.textContent),['0 AC','AC']);
  card.onclick();
  assert.equal(collect(detail,'h2')[0].textContent,'ArchFiend (AC)');
  const choices=find(detail,'ci-variant');
  assert.deepEqual(choices.map(n=>n.disabled),[false,true]);
  choices[0].onclick();
  assert.equal(collect(detail,'h2')[0].textContent,'ArchFiend (0 AC)');
  assert.equal(collect(detail,'a')[0].href,url('archfiend-0-ac'));
  assert.deepEqual(find(detail,'ci-variant').map(n=>n.disabled),[true,false]);
  detail.children[0].onclick();
  assert.equal(search.value,'ArchFiend');
  assert.equal(grid.hidden,false);
  get('own').value='Owned';get('own').onchange();
  assert.equal(find(grid,'ci-types')[0].children.length,1);
  find(grid,'ci-card')[0].onclick();
  assert.equal(find(detail,'ci-variant').length,2);
 }finally{
  api.setSelection(null);
  if(oldDocument===undefined)delete globalThis.document;
  else globalThis.document=oldDocument;
 }
}

for(const name of ['ArchFiend (AC)','ArchFiend (0 AC)','Arcana Invoker','ArchMage (Class)','Frostval Barbarian (AC)','Frostval Barbarian (0 AC)','Legion DoomKnight (Class) (Merge) (2)']){
 const row=all.find(v=>v.name===name);
 assert.ok(row&&api.skills(row,existing).length,name);
 for(const skill of api.skills(row,existing)){
  assert.ok(!api.skillIcon(row,skill,globalThis.AQW_DRAKATH_SKILL_ICONS).startsWith('https:'),name+' · '+skill[1]);
 }
}

// Collection and planning must use exact records, never ownership from a sibling.
{
 const state=api.catalogState(ownedVariants);
 assert.equal(state.total,292);
 // BladeMaster is now a documented generic family reference; no exact edition is inferred.
 assert.equal(state.owned,2);
 assert.equal(state.collected,1);
 assert.ok(variant('BladeMaster').reference);
 assert.equal(variant('BladeMaster (Class) (0 AC)').ownership,'Not owned');
 assert.ok(!state.absent.has(variant('ArchFiend (AC)').id));
 assert.ok(!state.absent.has(variant('BladeMaster (Class) (0 AC)').id));
 assert.equal(api.catalogState(all).absent.size,0);
 const exact=name=>all.find(r=>r.name===name);
 const testCtx={loaded:true,stock:(item,type)=>item==='Abyssal Contract'&&type==='Misc'?1:0,goals:[]};
 assert.equal(api.classPlan(exact('ArchFiend (0 AC)'),testCtx).ready,true);
 assert.equal(api.classPlan(exact('ArchFiend (AC)'),testCtx),null);
 assert.equal(api.classPlan({...exact('ArchFiend (0 AC)'),source:url('wrong')},testCtx),null);
 assert.equal(api.classPlan(exact('ArchFiend (0 AC)'),{...testCtx,loaded:false}).fraction,null);
 assert.equal(api.stockProgress([['Coin',6],['Coin',6]],()=>10).ready,false);
 assert.equal(api.stockProgress([['Coin',6]],()=>null).fraction,null);
 assert.equal(api.stockProgress([],()=>0).ready,false);
 assert.ok(api.accessFor(exact('Frostval Barbarian (AC)')).has('Seasonal'));
 assert.ok(api.accessFor(exact('Chrono ShadowHunter')).has('HeroMart'));
 assert.ok(!api.accessFor(exact('ArchFiend (0 AC)')).has('Farmable')||!api.accessFor(exact('ArchFiend (0 AC)')).has('Rare'));
 const group={title:'Encounter',activity:'Ultras',ratings:[{name:'ArchFiend',rating:5,role:'Support'}],url:'https://example.org',team:[{cls:'ArchFiend',slots:['Praxis','Lucky','Anima','Vainglory']}]};
 assert.equal(api.evidenceFor(exact('ArchFiend (AC)'),'Ultras',group).grade,'S+');
 assert.equal(api.evidenceFor(exact('ArchFiend (0 AC)'),'Ultras',group),null);
 assert.equal(api.evidenceFor(exact('ArchMage (Class)'),'Farming').grade,'S');
 assert.equal(api.evidenceFor(exact('ArchMage (Class)'),'PvP',group),null);
 assert.equal(api.setupsFor(exact('ArchFiend (AC)'),{fights:[group]})[0].slots.length,4);
 assert.equal(api.setupsFor(exact('ArchFiend (AC)'),{fights:[{...group,restriction:'❌ Vainglory'}]}).length,0);
 assert.equal(api.setupsFor(exact('ArchFiend (0 AC)'),{fights:[group]}).length,0);
 assert.equal(api.forgeState('Helm','Base Forge',{forge:[{slot:'Helm',id:'x',name:'Forge'}],unlocked:new Set(['x'])}).marked,true);
 assert.equal(api.forgeState('Weapon','Base Forge',{forge:[{slot:'Helm',id:'x',name:'Forge'}]}),null);
 const plans=new Map(ownedVariants.map(r=>[r.id,api.classPlan(r,testCtx)]));
 const recommended=api.recommend(ownedVariants,testCtx,state.absent,plans);
 assert.ok(!recommended.some(i=>i.name.includes('ArchFiend')));
 assert.equal(api.recommend(ownedVariants,{...testCtx,loaded:false},state.absent,plans).length,0);
 const gear={name:'Test Cape',type:'Cape',wishlistPinned:true,steps:[{kind:'manual',status:'done'},{kind:'manual',label:'Reach Rank 10'}]};
 const ranking=api.recommend([],{...testCtx,goals:[gear]},new Set(),new Map());
 assert.equal(ranking[0].goal,gear);
 assert.ok(ranking[0].reasons.some(x=>x.includes('Rank 10')));
 const fights=['workbookUltraFights','workbookOtherFights'].flatMap((key,i)=>Object.entries(JSON.parse(html.split('const '+key+'=')[1].split(';\n')[0])).filter(([,f])=>f.kind==='group'&&f.ratings).map(([id,f])=>({...f,id,activity:i?'Group Boss':'Ultras'})));
 assert.equal(fights.length,22);
 const scores=fights.flatMap(f=>all.map(r=>api.evidenceFor(r,f.activity,f)).filter(Boolean));
 console.log('CLASS_DECISIONS',{encounters:fights.length,ratings:scores.length,setups:all.flatMap(r=>api.setupsFor(r,{fights})).length});
 assert.ok(scores.length>200);
}

 // Generic inventory names from the owner's screenshot: keep exact version ownership separate.
 {
  const names=['Antique Hunter','ArchPaladin','Bard'];
  const rows=api.build(new Map(db.items),new Map(db.acquisition),names.map(Name=>({Name,Type:'Class',Count:1})),true,art);
  for(const name of names){
   const generic=rows.find(r=>r.name===name&&r.source===null);
   assert.ok(generic?.reference,name+' has documented reference');
   assert.ok(generic.art&&generic.roles.length&&api.skills(generic,existing).length,name+' has art, roles, skills');
   assert.equal(generic.ownership,'Owned');
   const group=api.groupClasses(rows).find(g=>g.label===name);
   assert.ok(group.variants.includes(generic));
   assert.ok(group.variants.filter(r=>r.source).every(r=>r.ownership==='Not owned'));
   assert.ok(api.skills(generic,existing).every(s=>api.skillIcon(generic,s,globalThis.AQW_DRAKATH_SKILL_ICONS)));
  }
  assert.equal(api.catalogState(rows).collected,0);
  assert.equal(api.catalogState(rows).total,292);
  const unrelated=api.build(new Map(),new Map(),[{Name:'Antique Hunter',Type:'Armor',Count:1}],true,[]);
  assert.ok(!unrelated.some(r=>r.reference));
 }

// Historical/test kits are intentionally not assigned competitive roles.
{
 const historical=all.filter(r=>!r.roles.length);
 assert.equal(historical.length,9);
 assert.ok(historical.every(r=>api.roleLabel(r)==='Historical / test kit'));
 const ap=all.find(r=>r.name==='ArchPaladin (0 AC)'&&r.source===url('archpaladin-0-ac'));
 assert.ok(api.displayRoles(ap).includes('Healer'));
 assert.equal(api.roleLabel({roles:[],source:null}),'Role not classified');
}

 // Exact catalog display references: class-group possession and edition possession stay separate.
 {
  const mappings=[["Alpha Pirate","alpha-pirate-class","Alpha Pirate (Class)"],["ArchMage","archmage-class","ArchMage (Class)"],["Assassin","assassin-class","Assassin (Class)"],["BattleMage","battlemage-class","BattleMage (Class)"],["Brutal Berserker","brutal-berserker-class","Brutal Berserker (Class)"],["CardClasher Ace","cardclasher-ace-class","CardClasher Ace (Class)"],["Chaos Champion Prime","chaos-champion-prime-class","Chaos Champion Prime (Class)"],["Chaos Shaper","chaos-shaper-class","Chaos Shaper (Class)"],["Chrono DragonKnight","chrono-dragonknight-class","Chrono DragonKnight (Class)"],["Chrono ShadowSlayer","chrono-shadowslayer-class","Chrono ShadowSlayer (Class)"],["Continuum Chronomancer","continuum-chronomancer-class","Continuum Chronomancer (Class)"],["Corrupted Chronomancer","corrupted-chronomancer-class","Corrupted Chronomancer (Class)"],["Dark Caster","dark-caster-class","Dark Caster (Class)"],["Debris Highlord","debris-highlord-class","Debris Highlord (Class)"],["Dragon Knight","dragon-knight-class","Dragon Knight (Class)"],["Dragon of Time","dragon-of-time-class","Dragon of Time (Class)"],["Dragonlord","dragonlord-class","Dragonlord (Class)"],["Dragonslayer","dragonslayer-class","Dragonslayer (Class)"],["DragonSoul Shinobi","dragonsoul-shinobi-class","DragonSoul Shinobi (Class)"],["Enchanted Vampire Lord","enchanted-vampire-lord-class","Enchanted Vampire Lord (Class)"],["Eternal Chronomancer","eternal-chronomancer-class","Eternal Chronomancer (Class)"],["FireLord Summoner","firelord-summoner-class","FireLord Summoner (Class)"],["Flame Dragon Warrior","flame-dragon-warrior-class","Flame Dragon Warrior (Class)"],["Frost SpiritReaver","frost-spiritreaver-class","Frost SpiritReaver (Class)"],["Glacial Warlord","glacial-warlord-class","Glacial Warlord (Class)"],["Grim Necromancer","grim-necromancer-class","Grim Necromancer (Class)"],["Guardian","guardian-class","Guardian (Class)"],["Infinity Titan","infinity-titan-class","Infinity Titan (Class)"],["Legendary Hero","legendary-hero-class","Legendary Hero (Class)"],["Legion Evolved Dark Caster","legion-evolved-dark-caster-class","Legion Evolved Dark Caster (Class)"],["Legion Paladin","legion-paladin-class","Legion Paladin (Class)"],["Legion Revenant","legion-revenant-class","Legion Revenant (Class)"],["Lich","lich-class","Lich (Class)"],["LightCaster","lightcaster-class","LightCaster (Class)"],["Love Caster","love-caster-class","Love Caster (Class)"],["Martial Artist","martial-artist-class","Martial Artist (Class)"],["Mythic Elemental Warrior","mythic-elemental-warrior-class","Mythic Elemental Warrior (Class)"],["Naval Commander","naval-commander-class","Naval Commander (Class)"],["Ninja","ninja-class","Ninja (Class)"],["Ninja Warrior","ninja-warrior-class","Ninja Warrior (Class)"],["Obsidian Paladin Chronomancer","obsidian-paladin-chronomancer-class","Obsidian Paladin Chronomancer (Class)"],["Paladin","paladin-class","Paladin (Class)"],["Paladin Chronomancer","paladin-chronomancer-class","Paladin Chronomancer (Class)"],["Phantom Chronomancer","phantom-chronomancer-class","Phantom Chronomancer (Class)"],["Pink Romancer","pink-romancer-class","Pink Romancer (Class)"],["Prismatic ClawSuit","prismatic-clawsuit-class","Prismatic ClawSuit (Class)"],["ProtoSartorium","protosartorium-class","ProtoSartorium (Class)"],["Quantum Chronomancer","quantum-chronomancer-class","Quantum Chronomancer (Class)"],["Sakura Cryomancer","sakura-cryomancer-class","Sakura Cryomancer (Class)"],["Scion of Flames","scion-of-flames-class","Scion of Flames (Class)"],["Shadow Ripper","shadow-ripper-class","Shadow Ripper (Class)"],["ShadowFlame DragonLord","shadowflame-dragonlord-class","ShadowFlame DragonLord (Class)"],["ShadowStalker of Time","shadowstalker-of-time-class","ShadowStalker of Time (Class)"],["ShadowWalker of Time","shadowwalker-of-time-class","ShadowWalker of Time (Class)"],["Troubador of Love","troubador-of-love-class","Troubador of Love (Class)"],["Underworld Chronomancer","underworld-chronomancer-class","Underworld Chronomancer (Class)"],["Verus DoomKnight","verus-doomknight-class","Verus DoomKnight (Class)"],["Void Highlord","void-highlord-class","Void Highlord (Class)"],["Warrior","warrior-class","Warrior (Class)"],["Yami no Ronin","yami-no-ronin-class","Yami no Ronin (Class)"]];
  const rows=api.build(new Map(db.items),new Map(db.acquisition),mappings.map(([Name])=>({Name,Type:'Class',Count:1})),true,art);
  for(const [name,slug,exactName] of mappings){
   const generic=rows.find(r=>r.name===name&&r.source===null);
   const exact=rows.find(r=>r.name===exactName&&r.source===url(slug));
   assert.ok(exact,name+' exact catalog page');
   assert.ok(generic?.reference,name+' display reference');
   assert.equal(generic.reference.source,exact.source);
   assert.equal(generic.ownership,'Owned');
   assert.equal(exact.ownership,'Not owned');
   assert.ok(generic.art&&generic.roles.length&&api.skills(generic,existing).length,name);
   const group=api.groupClasses(rows).find(g=>g.label===exactName);
   assert.ok(group?.variants.includes(generic)&&group.variants.includes(exact),name);
  }
  const state=api.catalogState(rows);
  assert.equal(state.total,292);
  assert.equal(state.owned,mappings.length);
  assert.equal(state.collected,0);
  assert.equal(api.catalogState(api.build(new Map(db.items),new Map(db.acquisition),[{Name:'ArchMage',Type:'Armor',Count:1}],true,art)).owned,0);
 }


// Offline reviewed icon batch staging: exact source, original bytes, no network.
{
 const stage=require('../scripts/stage_class_icons.cjs');
 const q=stage.queue(all,existing,api,globalThis.AQW_DRAKATH_SKILL_ICONS);
 assert.equal(q.files.size,536-sources.size);
 assert.equal([...q.files.values()].reduce((n,r)=>n+r.length,0),totalSkills-localUses);
 assert.equal(q.kits.length,audit.skillProfiles-completeKits);
 // A synthetic fixture uses a known valid local PNG; it is never written to the catalog.
 const png=fs.readFileSync('assets/class-skills/Skill01.png'),name='Fixture.png';
 const fake={files:new Map([[name,[{className:'Fixture',skill:'Hit'}]]]),kits:[[name]]};
 const original='const bundledSkillIcons=new Set(["Skill01.png"]);';
 const item={filename:name,source:'https://aqwwiki.wdfiles.com/local--files/classes-skills/'+name,sha256:stage.hash(png),reviewed:true,reviewNote:'Synthetic fixture only'};
 const plan=items=>stage.plan(fake,{schema:1,files:items},()=>png,original);
 const p=plan([item]);assert.equal(p.summary.localSlotGain,1);assert.equal(p.summary.completeKitGain,1);assert.equal(p.summary.remainingRemoteFiles,0);
 assert.ok(p.updated.includes('"Fixture.png"'));assert.deepEqual(p.entries[0].bytes,png);
 for(const bad of [{...item,reviewed:false},{...item,source:item.source+'x'},{...item,sha256:'0'.repeat(64)},{...item,filename:'../Fixture.png'}])assert.throws(()=>plan([bad]));
 assert.throws(()=>plan([item,item]));assert.throws(()=>stage.checkPng(png.subarray(0,40)));
 const corrupt=Buffer.from(png);corrupt[30]^=1;assert.throws(()=>stage.checkPng(corrupt));
 assert.throws(()=>stage.plan(fake,{schema:1,files:[item]},()=>png,original,()=>true));
 console.log('Reviewed class icon batch staging fixtures passed');
}

// Owner-supplied WebP copies, decoded without pixel changes to local PNGs.
{
 const stage=require('../scripts/stage_class_icons.cjs');
 const expected=[['Dark Cryomancer','Flash Freeze','Skill152.png'],['Sakura Cryomancer (Class)','Flash Freeze','Skill152.png'],['Evolved Shaman (AC)','Freezing Flame','Skill53.png'],['Evolved Shaman (Non-AC)','Freezing Flame','Skill53.png']];
 for(const [name,skill,file] of expected){const r=all.find(x=>x.name===name);assert.ok(r,name);const kit=api.skills(r,existing);const s=kit.find(x=>x[1]===skill);assert.ok(s,name);assert.equal(api.skillIcon(r,s),'assets/class-skills/'+file);assert.ok(kit.every(x=>!api.skillIcon(r,x,globalThis.AQW_DRAKATH_SKILL_ICONS).startsWith('https:')),name);}
 for(const [name,sha] of [["Skill53.png","7b143e27e948013cad005cf0d005fe82ac52936417b4020dc327a35e17f75f9d"],["Skill152.png","764560d0e33aca08f3815f59343deede8333c76f32967af6324700ab835a7d95"]]){const b=fs.readFileSync('assets/class-skills/'+name);stage.checkPng(b);assert.equal(stage.hash(b),sha,name);}
 console.log('Owner-supplied class skill icon pilot passed');
}
