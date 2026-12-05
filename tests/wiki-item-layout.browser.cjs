// Browser regression matrix for the actual extension layout, with native DOM identity checks.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const path=require('node:path');
const root=path.join(__dirname,'../extension');
const origin='https://aqwwiki.wikidot.com';
const svg='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="240"><rect width="300" height="240" fill="#ac7534"/></svg>');
const pic=(id)=>'<img id="'+id+'" src="'+svg+'" width="300" height="240" alt="Equipment art">';
const basic='<p><strong>Location:</strong> <a href="/museum">Museum</a><br><strong>Price:</strong> 300 AC<br><strong>Sellback:</strong> 75 AC<br><strong>Rarity:</strong> Awesome Rarity<br><strong>Description:</strong> A test item.</p>';
const recipe='<ul><li>Merge the following:<ul><li><a href="/void-aura">Void Aura</a> x10</li></ul></li></ul>';
const event='<p><img src="/local--files/image-tags/staffbirthday.png" width="160" height="160" alt="Staff Birthday"><img src="/local--files/image-tags/acsmall.png" width="45" height="26" alt="AC"><img src="/local--files/image-tags/legend.png" width="120" height="30" alt="Legend"></p>';
const gallery='<div class="yui-navset" id="native-gallery"><ul><li><a href="#male">Male</a></li><li><a href="#female">Female</a></li></ul><div id="male"><div class="collapsible-block">Normal'+pic('male-art')+'</div></div><div id="female" hidden><div class="collapsible-block">Animated'+pic('female-art')+'</div></div></div>';
const variants='<div class="yui-navset" id="native-variants"><ul><li><a href="#one">First</a></li><li><a href="#two">Second</a></li></ul><div id="one">'+basic+recipe+'</div><div id="two">'+basic.replace('300 AC','400 AC')+'<img src="/local--files/image-tags/rare.png" alt="Rare">'+recipe+'</div></div>';
const scenarios=[
 ['shop-cape',basic+'<p>'+pic('art')+'</p><p>Thanks to Test.</p>',false,true],
 ['quest-armor',event+basic.replace('300 AC',"N/A (Reward from the <a href='/quests'>Example</a> quest)")+gallery,false,true],
 ['rare-dagger',event+basic+'<p><a href="/image">'+pic('art')+'</a></p>',false,true],
 ['variant-hat',event+variants+'<p>'+pic('art')+'</p>',true,true],
 ['merge-weapon',basic+recipe+'<p>'+pic('art')+'</p>',true,true],
 ['material',basic+recipe,false,false],
 ['multiple-art',basic+'<p>'+pic('art-one')+'</p><p>'+pic('art-two')+'</p>',false,true],
 ['nested-art',basic+'<div><center><a href="/image">'+pic('art')+'</a></center></div>',false,true],
 ['art-with-credit',basic+'<figure>'+pic('art')+'<figcaption>Thanks to Test.</figcaption></figure>',false,true],
 ['mixed-tabs',variants,false,false],
 ['tiny-icon',basic+'<p><img width="16" height="16" src="/small-icon.png"></p>',false,false],
 ['no-price',basic.replace('<strong>Price:</strong> 300 AC<br>','')+gallery,false,true],
];
async function run(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 let count=0;
 try{
  const page=await browser.newPage();
  let errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
    if(r.request().isNavigationRequest())return r.fulfill({body:'<!doctype html><html><head></head><body></body></html>',contentType:'text/html'});
    if(r.request().url().includes('/image-tags/')){const url=r.request().url();const [w,h]=url.includes('staffbirthday')?[160,160]:url.includes('acsmall')?[45,26]:[120,30];return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="#be8a56"/></svg>'})}
    return r.abort();
  });
  for(const [name,body,farm,art] of scenarios)for(const width of [1440,1100,700]){
   await page.setViewportSize({width,height:900});await page.goto(origin+'/'+name);
   await page.setContent('<div id="page-title">Test '+name+'</div><div id="page-content">'+body+'</div>');
   await page.evaluate(()=>{globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:()=>'/boost-index.json'}};window.nativeNodes=[...document.querySelector('#page-content').childNodes];window.originalGallery=document.querySelector('#native-gallery');window.originalVariant=document.querySelector('#native-variants');window.originalText=document.querySelector('#page-content').textContent;});
   await page.addScriptTag({path:path.join(root,'companion-theme.js')});
   await page.addScriptTag({path:path.join(root,'bridge.js')});
   await page.addScriptTag({path:path.join(root,'wiki-materials.js')});
   const result=await page.evaluate(({farm})=>{
    const c=document.querySelector('#page-content'),status=document.createElement('div');status.id='aqwc-item-status';status.textContent='Assistant';
    if(farm){const w=document.createElement('div');w.className='aqwc-item-workspace';const f=document.createElement('div');f.id='aqwc-inline-farm';f.textContent='Farming Progress';w.append(f,status);const anchor=c.querySelector('#one')||c;anchor.append(w)}
    AQWCWikiUI.styleItem(c,status);AQWCWikiUI.styleItem(c,status);
    const q=s=>c.querySelector(s),left=q('.aqwc-item-left'),right=q('.aqwc-item-right'),info=q('.aqwc-item-info'),details=q('.aqwc-native-details'),art=q('.aqwc-item-artwork');
    const original=window.nativeNodes.every(n=>n.isConnected);
    const gap=farm?q('#aqwc-inline-farm').getBoundingClientRect().top-info.getBoundingClientRect().bottom:null;
    const galleryOK=!window.originalGallery||art.contains(window.originalGallery);
    const variantOK=!window.originalVariant||details.contains(window.originalVariant);
    const r={shells:c.querySelectorAll('.aqwc-unified-item').length,info:left.contains(info),details:left.contains(details),status:right.contains(status),farm:farm?left.contains(q('#aqwc-inline-farm')):!q('#aqwc-inline-farm'),art:right.contains(art),artVisible:!q('.aqwc-art-placeholder').hidden,media:art.querySelectorAll('.aqwc-art-media img').length,original,galleryOK,variantOK,gap,overflow:document.documentElement.scrollWidth>innerWidth+2,columns:getComputedStyle(q('.aqwc-unified-item')).gridTemplateAreas};
    r.sharedTagsVisibleInDetails=[...details.querySelectorAll('img')].filter(img=>['AC','Legend','Staff Birthday'].includes(img.alt)&&!img.hidden&&!img.closest('[hidden]')).length;r.variantRarePreserved=!window.originalVariant||!!window.originalVariant.querySelector('img[alt="Rare"]:not([hidden])');r.detailsInitiallyClosed=!details.open;r.rareInSummary=!!info.querySelector('img[alt="Rare"]');r.nativeLogoCount=info.querySelectorAll('.aqwc-tag-logo').length;details.open=true;r.detailsOpen=details.open;details.open=false;return r;
   },{farm});
   // Real boost renderer must put its host inside the shared tag row.
   await page.evaluate(()=>{globalThis.AQWCOriginalItemText='Sellback: 0 AC Description: Example. Notes: When equipped, this item provides a 5% bonus to Gold when battling monsters or turning in quests.'});
   await page.addScriptTag({path:path.join(root,'wiki-boosts.js')});
   assert.ok(await page.locator('.aqwc-item-info .aqwc-item-tags > #aqwc-item-boosts').count(),name+' boosts alongside native tags');
   for(const key of ['info','details','status','farm','art','original','galleryOK','variantOK','detailsOpen','detailsInitiallyClosed'])assert.ok(result[key],name+' '+width+' '+key+' '+JSON.stringify(result));
   assert.equal(result.rareInSummary,false,name+' variant-only rare tag');assert.equal(result.sharedTagsVisibleInDetails,0,name+' duplicate shared tags');assert.ok(result.variantRarePreserved,name+' variant-specific tag preserved');
   if(['quest-armor','rare-dagger','variant-hat'].includes(name))assert.equal(result.nativeLogoCount,2,name+' shared native logos');
   const badgeLayout=await page.evaluate(async()=>{
    const info=document.querySelector('.aqwc-item-info'),event=info.querySelector('.aqwc-item-events'),tags=info.querySelector('.aqwc-item-tags'),boost=tags.querySelector('#aqwc-item-boosts'),logos=[...tags.querySelectorAll('.aqwc-tag-logo')];
    await Promise.all([...info.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
    const rect=n=>n.getBoundingClientRect();return {event:!!event,order:!event||tags.contains(event),eventHeight:event?rect(event.querySelector('img')).height:0,logos:logos.map(n=>n.querySelector('img')?.alt||n.alt),boostAfter:!logos.length||!!(logos.at(-1).compareDocumentPosition(boost)&Node.DOCUMENT_POSITION_FOLLOWING),sameLine:!logos.length||Math.abs((rect(logos.at(-1)).top+rect(logos.at(-1)).bottom)/2-(rect(boost).top+rect(boost).bottom)/2)<3};
   });
   const hasEvent=['quest-armor','rare-dagger','variant-hat'].includes(name);
   assert.equal(badgeLayout.event,hasEvent,name+' event row');
   assert.ok(badgeLayout.order&&badgeLayout.boostAfter,name+' tag order');
   if(hasEvent){assert.deepEqual(badgeLayout.logos,['AC','Legend']);assert.ok(badgeLayout.eventHeight>0&&badgeLayout.eventHeight<=49,name+' compact event size '+badgeLayout.eventHeight);assert.ok(badgeLayout.sameLine,name+' boosts must align with logos')}
   assert.equal(result.shells,1,name+' duplicate shell');
   assert.equal(result.artVisible,!art,name+' art visibility');
   if(farm)assert.ok(Math.abs(result.gap-16)<=1,name+' stack gap '+result.gap);
   assert.ok(!result.overflow,name+' overflow');
   assert.equal(result.columns,width>1050?'"left right"':'"left" "right"',name+' responsive columns');
   console.log('PASS',name,width);count++;
  }
  // Class info must stop before skill descriptions rather than treating them as item variants.
  await page.goto(origin+'/legion-revenant-class');await page.setContent('<div id="page-title">Legion Revenant (Class)</div><div id="page-content"><p><strong>Location:</strong> <a href="/revenant-location">Revenant (Location)</a><br><strong>Price:</strong> N/A (Reward from the <a href="/legion-fealty-quests#4">Legion Fealty 4</a> quest)<br><strong>Weapon Damage:</strong> 57%, 1.5 speed<br><strong>Description:</strong> Recommended enhancement: Wizard.<br><strong>Stat Model:</strong> Offensive Caster<br><strong>Special Effects:</strong> Regains mana from hits.<br><strong>Skills:</strong></p><div class="collapsible-block"><strong>Description:</strong> Different skill description.</div></div>');
  await page.evaluate(()=>{globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:()=>'/boost-index.json'}}});
  for(const name of ['companion-theme.js','bridge.js','wiki-materials.js'])await page.addScriptTag({path:path.join(root,name)});
  await page.evaluate(()=>AQWCWikiUI.styleItem(document.querySelector('#page-content')));
  const classInfo=page.locator('.aqwc-item-info');for(const phrase of ['Revenant (Location)','Legion Fealty 4','57%, 1.5 speed','Recommended enhancement: Wizard.','Offensive Caster','Regains mana from hits.'])assert.ok(await classInfo.getByText(phrase,{exact:false}).first().isVisible(),phrase);
  assert.ok(!(await classInfo.innerText()).includes('Different skill description.'));
  console.log('CLASS_METADATA_BROWSER_PASSED');
  // Regression: real screenshot feedback requires primary acquisition above usage,
  // without large empty grid cells or hiding useful quest links on first load.
  await page.setViewportSize({width:1440,height:900});
  await page.goto(origin+'/void-aura');
  await page.setContent('<div id="page-title">Void Aura</div><div id="page-content"><p><strong>Locations:</strong></p><ul><li><a href="/shadowfall">Shadowfall</a></li><li><a href="/yulgar-s-inn">Yulgar\'s Inn</a></li></ul><p><strong>Price:</strong> N/A</p><ul><li>Reward from the following quests:<ul><li><a href="/braeus-quests#1">Retrieve Void Auras</a></li><li><a href="/braeus-quests#2">Gathering Unstable Essences</a></li></ul></li></ul><p><strong>Description:</strong> Required to create the Necrotic Sword of Doom.<br><strong>Notes:</strong></p><ul><li>Stacks up to 7,500.</li><li>Used in the following quests:<ul><li><a href="/example-quests">Example quest</a></li></ul></li><li>When equipped, this item provides an example bonus.</li><li>Used to merge:<ul><li><a href="/example-weapon">Example weapon</a></li></ul></li><li>Drop quantities are periodically boosted for a limited time from the following quests:<ul><li><a href="/braeus-quests#1">Retrieve Void Auras</a></li></ul></li><li>An ordinary note.</li></ul></div>');
  await page.evaluate(()=>{globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:()=>'/boost-index.json'}}});
  for(const name of ['companion-theme.js','bridge.js','wiki-materials.js'])await page.addScriptTag({path:path.join(root,name)});
  await page.evaluate(()=>AQWCWikiUI.styleItem(document.querySelector('#page-content')));
  const hierarchy=page.locator('.aqwc-item-info');
  assert.ok(await hierarchy.locator('.aqwc-primary-quests').getByText('Retrieve Void Auras',{exact:true}).isVisible());
  assert.ok(await hierarchy.locator('[data-info-kind="Equipment bonus"]').isVisible());
  assert.equal(await hierarchy.locator('[data-info-kind="Equipment bonus"]').evaluate(e=>e.tagName),'SECTION');
  assert.equal(await hierarchy.locator('[data-info-kind="Notes"]').evaluate(e=>e.tagName),'SECTION');
  const order=await hierarchy.locator('[data-info-kind]').evaluateAll(nodes=>nodes.map(n=>n.dataset.infoKind));
  assert.ok(order.indexOf('Stack limit')>=0&&order.indexOf('Stack limit')<order.indexOf('Locations'),JSON.stringify(order));
  assert.ok(order.indexOf('Locations')<order.indexOf('Quests')&&order.indexOf('Quests')<order.indexOf('Used to merge'),JSON.stringify(order));
  assert.ok(order.indexOf('Used to merge')<order.indexOf('Quest uses')&&order.indexOf('Quest uses')<order.indexOf('Periodic drop boosts'),JSON.stringify(order));
  assert.ok(await hierarchy.locator('.aqwc-primary-band [data-info-kind="Used to merge"]').evaluate(e=>e.open));
  assert.ok(await hierarchy.locator('.aqwc-secondary-band [data-info-kind="Periodic drop boosts"]').evaluate(e=>!e.open));
  assert.ok(await hierarchy.locator('.aqwc-item-quick-facts [data-info-kind="Stack limit"]').count());
  await hierarchy.getByRole('group',{name:'Filter quests by acceptance location'}).getByRole('button',{name:/Shadowfall/}).click();
  assert.equal(await hierarchy.getByRole('group',{name:'Filter quests by acceptance location'}).getByRole('button',{name:/Shadowfall/}).getAttribute('aria-pressed'),'true');
  assert.ok(await hierarchy.locator('.aqwc-primary-preview').count());
  const heights=await hierarchy.locator('.aqwc-primary-band>*').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));assert.ok(heights.every(h=>Math.abs(h-heights[0])<2),JSON.stringify(heights));
  assert.ok(await hierarchy.locator('.aqwc-primary-quests').getByText('Retrieve Void Auras',{exact:true}).isVisible());
  assert.equal(await hierarchy.locator('[data-info-kind="Quest uses"]').getByText('Example quest',{exact:true}).isVisible(),false);
  await hierarchy.locator('[data-info-kind="Quest uses"] summary').click();
  assert.ok(await hierarchy.locator('[data-info-kind="Quest uses"]').getByText('Example quest',{exact:true}).isVisible());
  assert.ok(await page.locator('.aqwc-native-details').count());
  console.log('ITEM_INFORMATION_HIERARCHY_PASSED');
  // Regression for native DETAILS: flex children alone do not bound the list.
  for(const width of [1440,1100,700]){
   await page.setViewportSize({width,height:900});await page.goto(origin+'/legion-token');
   const links=(prefix,n)=>Array.from({length:n},(_,i)=>'<li><a href="/'+prefix+'-'+i+'">'+prefix+' '+(i+1)+'</a></li>').join('');
   await page.setContent('<div id="page-title">Legion Token</div><div id="page-content"><p><strong>Locations:</strong></p><ul><li><a href="/legionarena">Legion Arena</a></li></ul><p><strong>Price:</strong> N/A</p><ul><li>Reward from the following quests:<ul>'+links('quest',24)+'</ul></li></ul><p><strong>Description:</strong> Example token.<br><strong>Notes:</strong></p><ul><li>Used to merge items in the following shops:<ul>'+links('shop',37)+'</ul></li><li>Used to merge:<ul>'+links('item',2)+'</ul></li><li>Ordinary note below cards.</li></ul></div>');
   await page.evaluate(()=>{globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:()=>'/boost-index.json'}}});
   for(const name of ['companion-theme.js','bridge.js','wiki-materials.js'])await page.addScriptTag({path:path.join(root,name)});
   await page.evaluate(()=>AQWCWikiUI.styleItem(document.querySelector('#page-content')));
   const merge=page.locator('.aqwc-primary-band [data-info-kind="Merge shops"]'),preview=merge.locator('.aqwc-primary-preview'),more=merge.locator('.aqwc-item-show-more');
   await more.waitFor({state:'visible'});
   assert.equal(await preview.locator('li').count(),37);
   const measure=()=>merge.evaluate(n=>{const p=n.querySelector('.aqwc-primary-preview'),b=n.querySelector('.aqwc-item-show-more'),r=n.getBoundingClientRect();return {height:r.height,scroll:p.scrollHeight,client:p.clientHeight,previewBottom:p.getBoundingClientRect().bottom,buttonBottom:b.getBoundingClientRect().bottom,bottom:r.bottom}});
   const compact=await measure();assert.ok(compact.height<=211&&compact.scroll>compact.client&&compact.previewBottom<=compact.bottom&&compact.buttonBottom<=compact.bottom,JSON.stringify(compact));
   await more.click();const expanded=await measure();assert.ok(expanded.height>compact.height&&expanded.scroll<=expanded.client+2&&expanded.previewBottom<=expanded.bottom,JSON.stringify(expanded));
   await more.click();assert.ok(Math.abs((await measure()).height-compact.height)<=1);
   await merge.locator('summary').click();assert.ok(!(await preview.isVisible()));await merge.locator('summary').click();await more.waitFor({state:'visible'});
   console.log('MATERIAL_OVERFLOW_PASSED',width);
  }

  // Full item entry-point fixture with a synced snapshot and contextual response.
  await page.setViewportSize({width:1440,height:900});await page.goto(origin+'/example-sword');
  await page.setContent('<div id="page-title">Example Sword</div><div id="breadcrumbs"><a href="/items">Items</a> <a href="/swords">Swords</a></div><div id="page-content">'+basic+'<p>'+pic('art')+'</p><ul><li>Also see:<ul><li><a href="/related-sword">Related Sword</a></li></ul></li></ul></div>');
  await page.evaluate(()=>{
   // Inspect the real closed shadow UI in tests without altering production mode.
   const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(options){return attach.call(this,{...options,mode:'open'})};
   window.savedNote=null;window.requests=[];window.testOwned=true;
   const payload={ok:true,comparison:{synced:true,boost:{all:51},best:{all:{name:'Example Sword',slug:'example-sword',value:51}}},goals:{rows:[]},hub:{recipeCount:42,recipes:[{name:'New sword',source:'https://aqwwiki.wikidot.com/example-shop',owned:'not-found',ready:1,total:2,required:1,materials:[{name:'Void Aura',missing:20}]}],related:[{name:'Related Sword',slug:'related-sword',kind:'related',state:'not-found'}],loadouts:{all:{percent:51,gear:[{name:'Example Sword',slug:'example-sword',category:'weapons'}]},undead:{percent:126.5,gear:[{name:'Example Sword',slug:'example-sword',category:'weapons'},{name:'Example Armor',slug:'example-armor',category:'armors'}]}},spending:[],goalsSynced:true}};
   globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),sendMessage(m,cb){window.requests.push(m);let r=m.type==='wiki-item-assistant'?payload:m.type==='wiki-item-lookup'?{ok:true,state:window.testOwned?'owned':'not-found',inventory:window.testOwned?1:0,bank:0,total:window.testOwned?1:0,syncedAt:1}:m.type==='hub-note-read'?{ok:true,note:{text:'Saved note',priority:'normal'}}:m.type==='hub-note-save'?(window.savedNote=m,{ok:true}):m.type==='goal-status-read'?{ok:true,state:'absent',at:1}:{ok:false};if(cb){cb(r);return}return Promise.resolve(r)}}};
  });
  for(const name of ['companion-theme.js','bridge.js','wishlist-link.js','wiki-materials.js','wiki-items.js'])await page.addScriptTag({path:path.join(root,name)});
  const host=page.locator('#aqwc-item-status');await host.getByText('Used in recipes (1)').waitFor();
  assert.equal(await host.getByText('New sword',{exact:true}).isVisible(),false,'Owned item recipe details collapsed by default');await host.getByText('Used in recipes (1)',{exact:true}).click();
  assert.equal(await host.getByText('Your gear',{exact:true}).count(),0,'No redundant owned equipment card');
  assert.ok(await host.getByText('New sword',{exact:true}).isVisible());
  assert.ok(await host.getByText('1/2 ingredients ready',{exact:true}).isVisible());
  assert.equal(await host.locator('.aqwc-insights').evaluate(n=>getComputedStyle(n).borderLeftWidth),'0px');
  assert.ok(await host.locator('.aqwc-hub-name').first().isVisible());
  assert.equal(await host.getByText('Boost upgrade check',{exact:true}).count(),0);
  assert.ok(await host.getByText('Inventory: 1 · Bank: 0 · Total: 1',{exact:true}).isVisible());
  await host.getByText('Best owned boost combination',{exact:true}).click();
  await host.getByLabel('Choose boost or monster type').selectOption('undead');await host.getByText('+126.5% Undeadkind',{exact:true}).waitFor({state:'visible'});assert.ok(await host.getByText('+126.5% Undeadkind',{exact:true}).isVisible());
  // The asynchronous focus refresh must not detach an unchanged loadout selector.
  const loadoutSelector=await host.getByLabel('Choose boost or monster type').elementHandle();
  await loadoutSelector.evaluate(el=>{window.testLoadoutSelector=el;window.testRefreshCount=requests.filter(r=>r.type==='wiki-item-assistant').length;window.dispatchEvent(new Event('focus'))});
  await page.waitForFunction(()=>requests.filter(r=>r.type==='wiki-item-assistant').length>window.testRefreshCount);
  assert.ok(await loadoutSelector.evaluate(el=>el.isConnected&&el===window.testLoadoutSelector&&el.value==='undead'),'Refresh preserves selector identity and selected monster type');
  assert.ok(await host.getByText('+126.5% Undeadkind',{exact:true}).isVisible());
  await host.getByLabel('Choose boost or monster type').selectOption('all');await host.getByText('+51% All monsters',{exact:true}).waitFor({state:'visible'});
  await host.getByText('My notes & priority',{exact:true}).click();await host.getByLabel('Personal item notes').fill('Test reminder');await host.getByLabel('Priority',{exact:true}).selectOption('high');await host.getByText('Save note',{exact:true}).click();
  assert.ok(await host.getByText('Saved locally.',{exact:true}).isVisible());assert.equal(await page.evaluate(()=>savedNote.text),'Test reminder');
  assert.ok(await page.evaluate(()=>requests.some(r=>r.type==='wiki-item-assistant'&&r.related.some(x=>x.slug==='related-sword'))));
  await page.setViewportSize({width:1440,height:900});await page.goto(origin+'/example-sword');
  await page.setContent('<div id="page-title">Example Sword</div><div id="breadcrumbs"><a href="/items">Items</a> <a href="/swords">Swords</a></div><div id="page-content">'+basic+'<p>'+pic('art')+'</p><ul><li>Also see:<ul><li><a href="/related-sword">Related Sword</a></li></ul></li></ul></div>');
  await page.evaluate(()=>{
   // Inspect the real closed shadow UI in tests without altering production mode.
   const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(options){return attach.call(this,{...options,mode:'open'})};
   window.savedNote=null;window.requests=[];window.testOwned=false;
   const payload={ok:true,comparison:{synced:true,boost:{all:5},best:{all:{name:'Better Sword',slug:'better-sword',value:51}}},goals:{rows:[]},hub:{recipeCount:42,recipes:[{name:'New sword',source:'https://aqwwiki.wikidot.com/example-shop',owned:'not-found',ready:1,total:2,required:1,materials:[{name:'Void Aura',missing:20}]}],related:[{name:'Related Sword',slug:'related-sword',kind:'related',state:'not-found'}],loadouts:{all:{percent:51,gear:[{name:'Example Sword',slug:'example-sword',category:'weapons'}]},undead:{percent:126.5,gear:[{name:'Example Sword',slug:'example-sword',category:'weapons'},{name:'Example Armor',slug:'example-armor',category:'armors'}]}},spending:[],goalsSynced:true}};
   globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),sendMessage(m,cb){window.requests.push(m);let r=m.type==='wiki-item-assistant'?payload:m.type==='wiki-item-lookup'?{ok:true,state:window.testOwned?'owned':'not-found',inventory:window.testOwned?1:0,bank:0,total:window.testOwned?1:0,syncedAt:1}:m.type==='hub-note-read'?{ok:true,note:{text:'Saved note',priority:'normal'}}:m.type==='hub-note-save'?(window.savedNote=m,{ok:true}):m.type==='goal-status-read'?{ok:true,state:'absent',at:1}:{ok:false};if(cb){cb(r);return}return Promise.resolve(r)}}};
  });
  for(const name of ['companion-theme.js','bridge.js','wishlist-link.js','wiki-materials.js','wiki-items.js'])await page.addScriptTag({path:path.join(root,name)});
  const unowned=page.locator('#aqwc-item-status');await unowned.getByText('No boost upgrade over your owned gear',{exact:true}).waitFor();
  assert.ok(await unowned.locator('.aqwc-hub-compare').getByText('+5%',{exact:true}).isVisible());assert.ok(await unowned.locator('.aqwc-hub-compare').getByText('+51%',{exact:true}).isVisible());assert.ok(await unowned.getByText('Better Sword',{exact:true}).isVisible());assert.ok(await unowned.getByText('Same equipment slot · 46 percentage points lower.',{exact:true}).isVisible());
  console.log('SMART_HUB_BROWSER_PASSED');
  // Test the real production stylesheet cascade, not just selector strings.
  const storyPage=await browser.newPage();
  try{await storyPage.setContent('<section id="story" class="view active"><div id="storylist" class="sagagrid story-cover-grid">'+Array.from({length:6},()=>'<button class="sagacard story-cover-card">Saga</button>').join('')+'</div><section id="storydetail" class="story-detail"><div class="story-chapter-grid" data-view="grid">'+Array.from({length:6},()=>'<article class="chapter story-chapter-card"><div class="story-art"></div><div class="story-chapter-body">Chapter</div></article>').join('')+'</div></section></section>');await storyPage.addStyleTag({content:fs.readFileSync(path.join(__dirname,'../css/site.css'),'utf8')});
  for(const [width,expected] of [[1440,3],[1024,3],[768,2],[390,1]]){await storyPage.setViewportSize({width,height:900});for(const selector of ['#storylist','.story-chapter-grid']){const n=await storyPage.locator(selector).evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);assert.equal(n,expected,selector+' at '+width);const firstRow=await storyPage.locator(selector).evaluate(el=>{const y=el.children[0].getBoundingClientRect().top;return [...el.children].filter(c=>Math.abs(c.getBoundingClientRect().top-y)<1).length});assert.equal(firstRow,expected,selector+' rendered row at '+width)}await storyPage.locator('.story-chapter-grid').evaluate(el=>el.dataset.view='list');assert.equal(await storyPage.locator('.story-chapter-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),1);await storyPage.locator('.story-chapter-grid').evaluate(el=>el.dataset.view='grid')}
  await storyPage.setViewportSize({width:1024,height:900});await storyPage.locator('#story').evaluate(el=>{const panel=document.createElement('div');panel.className='story-gate-panel';panel.innerHTML='<div id="storyaccess"><div class="story-gate-row"><div class="story-gate-identity"><strong>Ultra Drago</strong><span>Mahapadma · Level 80+</span></div><div class="story-gate-actions"><button class="ultra-copy-join">/join ultradrago</button><a>Requirements</a></div><select><option>Not checked</option></select></div></div>';el.prepend(panel)});const gate=await storyPage.locator('.story-gate-row').evaluate(el=>({height:el.getBoundingClientRect().height,ys:[...el.children].map(c=>c.getBoundingClientRect().top+c.getBoundingClientRect().height/2)}));assert.ok(gate.height<65,'compact access row height '+gate.height);assert.ok(Math.max(...gate.ys)-Math.min(...gate.ys)<3,'access controls share one row');
  console.log('STORY_GRID_BROWSER_PASSED: 3 desktop, 2 tablet, 1 mobile, list override; compact access row');}finally{await storyPage.close()}

  const monsterPage=await browser.newPage();
  try{
   await monsterPage.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body></body></html>'}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="240"><rect width="300" height="240" fill="teal"/></svg>'}));
   await monsterPage.goto(origin+'/bananach-raven');
   await monsterPage.setContent('<div id="main-content"><h1 id="page-title">Bananach Raven</h1><div id="breadcrumbs"><a href="/monsters">Monsters</a></div><div id="page-content"><div id="native-levels" class="yui-navset"><ul class="yui-nav"><li><button id="level64">Level 64</button></li><li><button id="level65">Level 65</button></li></ul><div class="yui-content"><div id="v64"><strong>Location:</strong> Castle Eblana<br><strong>Items Dropped:</strong><ul><li>Raven pet</li></ul></div><div id="v65" hidden><strong>Location:</strong> Naoise Grave<br><strong>Temporary Items Dropped:</strong><ul><li>Corvus Feather</li></ul><strong>Items Dropped:</strong><ul><li>Treasure Chest</li></ul></div></div></div><p><img id="monster-art" src="https://aqwwiki.wdfiles.com/local--files/bananach-raven/raven.png" width="300" height="240"></p><p>Thanks to Test.</p></div></div>');
   await monsterPage.addStyleTag({content:'.yui-navset,.yui-content{width:100%}.yui-content{background:#123;padding:10px}.yui-content>div[hidden]{display:none!important}'});
   await monsterPage.evaluate(()=>{window.originalTabs=document.querySelector('#native-levels');window.originalArt=document.querySelector('#monster-art');for(const id of ['64','65'])document.querySelector('#level'+id).addEventListener('click',()=>{document.querySelector('#v64').hidden=id!=='64';document.querySelector('#v65').hidden=id!=='65'});globalThis.chrome={runtime:{onMessage:{addListener(){}},sendMessage:(m,cb)=>cb({ok:true,appearance:{background:'companion'}}),getURL:x=>x},storage:{local:{get:(k,cb)=>cb({}),set(){}}}}});
   await monsterPage.addScriptTag({path:path.join(root,'companion-theme.js')});
   await monsterPage.addScriptTag({path:path.join(root,'wiki-materials.js')});
   await monsterPage.addScriptTag({path:path.join(root,'wiki-theme.js')});
   await monsterPage.addScriptTag({path:path.join(root,'wiki-directory.js')});
   assert.equal(await monsterPage.locator('.aqwc-monster-split').count(),1);
   for(const width of [1440,1100,700,390]){
    await monsterPage.setViewportSize({width,height:900});
    for(const level of ['64','65']){
     await monsterPage.locator('#level'+level).click();
     const result=await monsterPage.evaluate(()=>{const panel=document.querySelector('.yui-content').getBoundingClientRect(),art=document.querySelector('.aqwc-monster-art').getBoundingClientRect();return {original:document.querySelector('#native-levels')===window.originalTabs&&document.querySelector('#monster-art')===window.originalArt,columns:getComputedStyle(document.querySelector('.aqwc-monster-split')).gridTemplateColumns.split(' ').length,overlap:panel.left<art.right&&panel.right>art.left&&panel.top<art.bottom&&panel.bottom>art.top,overflow:document.documentElement.scrollWidth>innerWidth+2}});
     assert.ok(result.original);assert.equal(result.overlap,false,'monster overlap '+width+' '+level);assert.equal(result.overflow,false,'monster overflow '+width);assert.equal(result.columns,width<=950?1:2);
     assert.ok(await monsterPage.locator('#v'+level).isVisible());assert.ok(await monsterPage.locator('#monster-art').isVisible());
    }
   }
   // Queen Iona-style native collapsibles: ordinary tables with inline white/gray
   // surfaces and a 1% label column (not necessarily .wiki-content-table).
   await monsterPage.evaluate(()=>{
    const fixture=document.createElement('div');fixture.id='attack-fixture';
    for(const [id,title] of [['storm','Storm Surge'],['fulminate','Fulminate']]){
     const block=document.createElement('div');block.className='collapsible-block';
     block.innerHTML='<button id="'+id+'-toggle" aria-expanded="false">'+title+'</button><div id="'+id+'-content" class="collapsible-block-content" hidden><table style="width:100%;background:#fff;table-layout:fixed"><tbody><tr><th colspan="2" style="background:#222;color:white">'+title+'</th></tr><tr><td style="width:1%;background:#ddd;word-break:break-all">Damage</td><td style="width:99%;background:white">225–275</td></tr><tr><td style="background:#ddd">Cooldown</td><td style="background:white">2 seconds</td></tr><tr><td style="background:#ddd">Notes</td><td style="background:white"><p>Applies <strong>Electrocuted</strong> to players, reducing haste.</p></td></tr></tbody></table></div>';
     const toggle=block.querySelector('button'),content=block.querySelector('.collapsible-block-content');
     toggle.onclick=()=>{content.hidden=!content.hidden;toggle.setAttribute('aria-expanded',String(!content.hidden))};fixture.append(block);
    }
    document.querySelector('.aqwc-monster-details').append(fixture);
    window.nativeAttackTable=document.querySelector('#storm-content table');
   });
   for(const mode of ['companion','dark','light','cas','stars']){
    await monsterPage.evaluate(m=>document.documentElement.dataset.aqwcBackground=m,mode);
    for(const width of [1440,1100,700,390]){
     await monsterPage.setViewportSize({width,height:900});
     for(const id of ['storm','fulminate']){
      const toggle=monsterPage.locator('#'+id+'-toggle'),content=monsterPage.locator('#'+id+'-content');
      assert.equal(await content.isVisible(),false);await toggle.click();assert.ok(await content.isVisible());
      const actual=await content.evaluate(el=>{
       const table=el.querySelector('table'),label=table.rows[1].cells[0],value=table.rows[1].cells[1],header=table.rows[0].cells[0];
       const css=getComputedStyle(value),labelCss=getComputedStyle(label),headerCss=getComputedStyle(header);
       const probe=document.createElement('i');probe.style.color='var(--aqwc-theme-txt)';probe.style.backgroundColor='var(--aqwc-theme-panel)';el.append(probe);
       const expected=getComputedStyle(probe),match=css.color===expected.color&&css.backgroundColor===expected.backgroundColor&&labelCss.color===expected.color&&headerCss.color===expected.color;probe.remove();
       const rect=table.getBoundingClientRect(),parent=el.getBoundingClientRect();
       return {match,width:label.getBoundingClientRect().width,labelHeight:label.getBoundingClientRect().height,contained:rect.right<=parent.right+2,original:document.querySelector('#storm-content table')===window.nativeAttackTable};
      });
      assert.ok(actual.match,mode+' '+id+' palette contrast');assert.ok(actual.width>=55,mode+' '+width+' label width '+actual.width);assert.ok(actual.labelHeight<65,mode+' '+width+' label wraps vertically');assert.ok(actual.contained,mode+' '+width+' table overflow');assert.ok(actual.original);
      await toggle.click();assert.equal(await content.isVisible(),false);
     }
    }
   }
   console.log('MONSTER_ATTACK_TABLE_BROWSER_PASSED: five themes, four widths, two native collapsibles');
   assert.ok(await monsterPage.locator('.aqwc-monster-art').getByText('Thanks to Test.').isVisible());
   console.log('MONSTER_LAYOUT_BROWSER_PASSED: native level tabs and artwork never overlap across four viewport widths');
  }finally{await monsterPage.close()}

  const questBadgesPage=await browser.newPage();
  try{
   await questBadgesPage.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:'<!doctype html><html><body></body></html>',contentType:'text/html'}):r.fulfill({status:404,body:''}));
   await questBadgesPage.goto(origin+'/kieran-lathurna-s-quests');
   await questBadgesPage.setContent('<main><h1 id="page-title">Kieran Lathurna’s Quests</h1><div id="breadcrumbs"><a href="/quests">Quests</a></div><div id="page-content"><div class="yui-navset"><ul class="yui-nav"><li><a href="#daily">Iona the Isolated</a></li><li><a href="#legend">Generational Tyranny</a></li><li><a href="#both">Both</a></li><li><a href="#normal">Ordinary Quest</a></li><li><a href="#weekly">Weekly quest</a></li><li><a href="#monthly">Monthly quest</a></li></ul><div class="yui-content"><div id="daily"><p><strong>Note:</strong> This quest can only be completed once per day.</p></div><div id="legend"><p><img src="https://aqwwiki.wdfiles.com/local--files/image-tags/legendlarge.png"></p><p>Defeat Queen Iona.</p></div><div id="both"><p><img alt="Legend" src="/tag.png"></p><p>Note: This quest can only be completed once per day.</p></div><div id="normal"><p>Collect your daily reward from a merchant.</p><p><strong>Items:</strong></p><ul><li><img alt="Legend" src="/tag.png">Legend reward</li></ul></div><div id="weekly"><p>Note: This quest can only be completed once per week.</p></div><div id="monthly"><p>Note: This quest can only be completed once per month.</p></div></div></div></div></main>');
   await questBadgesPage.evaluate(()=>{const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(options){return attach.call(this,{...options,mode:'open'})};globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:x=>x,sendMessage:(m,cb)=>cb?cb({ok:false}):Promise.resolve({ok:false})},storage:{local:{get:()=>Promise.resolve({})}}}});
   for(const name of ['companion-theme.js','bridge.js','wiki-materials.js','wiki-quest-shop.js'])await questBadgesPage.addScriptTag({path:path.join(root,name)});
   const host=questBadgesPage.locator('#aqwc-quest-shop'),buttons=host.locator('.aqwc-quest-choice'),expected=[['daily'],['legend'],['legend','daily'],[],['weekly'],['monthly']];
   assert.equal(await buttons.count(),6);
   for(let i=0;i<expected.length;i++){
    const button=buttons.nth(i);
    assert.deepEqual(await button.locator('.aqwc-quest-status-badge').evaluateAll(es=>es.map(e=>e.dataset.status)),expected[i]);
    await button.click();
    assert.deepEqual(await host.locator('.aqwc-quest-card:visible .aqwc-selected-heading .aqwc-quest-status-badge').evaluateAll(es=>es.map(e=>e.dataset.status)),expected[i]);
   }
   for(const mode of ['companion','dark','light','cas','stars']){
    await questBadgesPage.evaluate(m=>document.documentElement.dataset.aqwcBackground=m,mode);
    for(const width of [1440,700,390]){
     await questBadgesPage.setViewportSize({width,height:900});await buttons.nth(2).click();
     assert.ok(await buttons.nth(2).locator('[data-status="legend"]').isVisible());assert.ok(await buttons.nth(2).locator('[data-status="daily"]').isVisible());
     assert.ok(await host.locator('.aqwc-quest-card:visible .aqwc-selected-heading').evaluate(e=>e.scrollWidth<=e.clientWidth+2));
    }
   }
   assert.ok(await questBadgesPage.locator('#page-content').isVisible());
   console.log('QUEST_STATUS_BADGES_BROWSER_PASSED: individual, combined, negative reward case, four badges, five themes');
  }finally{await questBadgesPage.close()}

  const storyNavigatorPage=await browser.newPage();
  try{
   await storyNavigatorPage.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:'<!doctype html><html><body></body></html>',contentType:'text/html'}):r.fulfill({status:404,body:''}));
   await storyNavigatorPage.goto(origin+'/story:rumbling-of-cold-thunder');
   await storyNavigatorPage.setContent('<main><h1 id="page-title">Rumbling of Cold Thunder</h1><div id="breadcrumbs"><a href="/quests">Quests</a></div><div id="page-content"><p><strong>Quest Location:</strong> <a href="/balemorale">Balemorale</a><br><strong>Quests Begun From:</strong> Tara</p><div class="yui-navset"><ul class="yui-nav"><li><a href="#one">Estrangement</a></li></ul><div class="yui-content"><div id="one"><p>Talk to Lady Nialla.</p><p><strong>Items Required:</strong></p><ul><li>Talk to Lady Nialla x1<ul><li>Go to Screen 10</li></ul></li></ul><p><strong>Rewards:</strong></p><ul><li>5,000 Exp</li></ul></div></div></div><hr><p><strong>Quest Location:</strong> <a href="/balemorale">Balemorale</a><br><strong>Quests Begun From:</strong> Lord Henry Vaughn III</p><div class="yui-navset"><ul class="yui-nav"><li><a href="#two">Searchlights</a></li></ul><div class="yui-content"><div id="two"><p>Stop the Paladins.</p><p><strong>Items Required:</strong></p><ul><li>Paladin Notes x15<ul><li>Dropped by <a href="/lightguard-paladin">Lightguard Paladin (Level 63)</a></li></ul></li></ul><p><strong>Rewards:</strong></p><ul><li>15,000 Gold</li><li>72,000 Exp</li></ul></div></div></div></div></main>');
   await storyNavigatorPage.evaluate(()=>{const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(options){return attach.call(this,{...options,mode:'open'})};window.nativeStory=document.querySelector('#page-content');globalThis.chrome={runtime:{getManifest:()=>({version:'test'}),getURL:x=>x,sendMessage:(m,cb)=>cb?cb({ok:false}):Promise.resolve({ok:false})},storage:{local:{get:()=>Promise.resolve({})}}}});
   for(const name of ['companion-theme.js','bridge.js','wiki-materials.js'])await storyNavigatorPage.addScriptTag({path:path.join(root,name)});
   await storyNavigatorPage.evaluate(art=>{const api=globalThis.AQWCWikiMaterials;globalThis.AQWCWikiMaterials={...api,monsterPreview:async(o,s)=>s==='lightguard-paladin'?[art]:[]}},svg);
   await storyNavigatorPage.addScriptTag({path:path.join(root,'wiki-quest-shop.js')});
   const host=storyNavigatorPage.locator('#aqwc-quest-shop');const selected=host.locator('.aqwc-quest-card:visible');
   await selected.locator('.aqwc-story-meta').waitFor();assert.match(await selected.innerText(),/Go to Screen 10/);assert.equal(await selected.locator('img').count(),0);assert.equal(await host.locator('.aqwc-story-group[open]').count(),1);
   await storyNavigatorPage.waitForFunction(()=>document.querySelector('#page-content').hidden);assert.ok(await storyNavigatorPage.evaluate(()=>window.nativeStory===document.querySelector('#page-content')));
   await host.locator('.aqwc-story-navigation button').last().click();await selected.locator('.aqwc-story-objective-art img').waitFor();assert.match(await selected.innerText(),/Lord Henry Vaughn III/);assert.equal(await selected.locator('.aqwc-story-objective-art img').count(),1);assert.equal(await host.locator('.aqwc-story-group[open]').count(),1);assert.equal(await selected.locator('.aqwc-story-objective-art .aqwc-quest-target>a:visible').count(),0);
   for(const width of [1440,1000,700,390]){await storyNavigatorPage.setViewportSize({width,height:900});assert.equal(await host.locator('.aqwc-story-layout').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),width<=800?1:2);assert.equal(await host.locator('.aqwc-story-layout').evaluate(e=>e.scrollWidth>e.clientWidth+2),false);const objective=await selected.locator('.aqwc-story-objective-with-art').evaluate(e=>{const img=e.querySelector('img').getBoundingClientRect(),text=e.querySelector('.aqwc-story-objective-text').getBoundingClientRect();return {right:img.left>=text.right-1,overlap:img.top<text.bottom&&img.bottom>text.top,height:img.height,rowHeight:e.getBoundingClientRect().height,textHeight:text.height,atEdge:Math.abs(img.right-e.getBoundingClientRect().right)<3}});assert.ok(objective.right&&objective.overlap&&objective.atEdge,'Enemy artwork right aligned beside objective at '+width);assert.equal(objective.height,88);assert.ok(objective.rowHeight<=Math.max(90,objective.textHeight+2)+1,'No extra objective row height at '+width);const compact=await host.locator('.aqwc-story-navigation').evaluate(e=>{const buttons=[...e.querySelectorAll('button')];return buttons.every(b=>b.getBoundingClientRect().width<Math.min(220,e.clientWidth*.48))});assert.ok(compact,'Compact navigation at '+width)}
   await host.locator('.aqwc-story-search').fill('Estrangement');assert.equal(await host.locator('.aqwc-quest-choice:visible').count(),1);await host.getByRole('button',{name:'Estrangement',exact:true}).click();assert.equal(await selected.locator('img').count(),0);await host.locator('.aqwc-original-toggle').click();assert.ok(await storyNavigatorPage.locator('#page-content').isVisible());
   console.log('STORY_NAVIGATOR_BROWSER_PASSED: flat reading, group search, named navigation, native source and enemy-only art');
  }finally{await storyNavigatorPage.close()}

  const successPage=await browser.newPage();
  try{
   await successPage.setContent('<section id="unlocks"><div id="unlocklist"><div class="unlockcard wishlist-completed-card">Completed goal</div><div class="unlockcard"><div class="unlockstep wishlist-step-complete">Completed step</div><div class="unlockstep">Pending</div></div></div></section><section id="planner" class="view active"><div id="planner-my-tasks"><div class="planner-quest-card task-card done">Complete quest</div><div class="planner-quest-card task-card">Pending quest</div></div></section><section id="badge-hunter"><div class="badge-hunter-card badge-owned">Owned badge</div></section><section id="story"><div id="storydetail"><article class="story-chapter-card state-done">Complete story</article></div></section><div id="account-progress-summary"><div class="account-progress-dashboard"><div class="account-progress-metrics">'+Array.from({length:5},()=>'<div class="account-progress-metric">Metric</div>').join('')+'</div><div class="account-progress-sections"><article class="account-progress-section">A</article><article class="account-progress-section">B</article></div></div></div>');
   const allCss=['site.css','planner-routines.css','badge-hunter.css'].map(n=>fs.readFileSync(path.join(__dirname,'../css',n),'utf8')).join('\n');await successPage.addStyleTag({content:allCss});await successPage.addScriptTag({path:path.join(root,'companion-theme.js')});
   await successPage.evaluate(css=>{const style=document.createElement('style');style.textContent=AQWCTheme.recolor(css)+AQWCTheme.rootCss+AQWCTheme.starsCss;document.head.append(style)},allCss);
   const complete=['.wishlist-completed-card','.wishlist-step-complete','.planner-quest-card.done','.badge-owned','.story-chapter-card.state-done'];
   for(const mode of ['companion','light','dark','stars','cas']){await successPage.evaluate(m=>document.documentElement.dataset.aqwcBackground=m,mode);for(const sel of complete){const c=await successPage.locator(sel).evaluate(el=>({actual:getComputedStyle(el).backgroundColor,expected:getComputedStyle(el).getPropertyValue('--aqwc-success-bg').trim()}));assert.equal(c.actual.replace(/\s/g,''),c.expected.replace(/\s/g,''),mode+' '+sel)}const different=await successPage.locator('.wishlist-step-complete').evaluate(el=>getComputedStyle(el).backgroundColor!==getComputedStyle(el.nextElementSibling).backgroundColor);assert.ok(different,mode+' pending state contrast')}
   for(const [width,cols] of [[1440,5],[768,3],[390,2]]){await successPage.setViewportSize({width,height:900});assert.equal(await successPage.locator('.account-progress-metrics').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),cols);assert.equal(await successPage.locator('.account-progress-sections').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),width<=580?1:2)}
   console.log('SUCCESS_THEME_BROWSER_PASSED: five palettes, five completed surfaces, responsive account dashboard');
  }finally{await successPage.close()}

  assert.deepEqual(errors,[]);
  console.log('BROWSER_MATRIX_PASSED',count);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
