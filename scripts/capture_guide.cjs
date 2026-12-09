// Generate guide captures from the real UI, in fresh isolated demo profiles.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),ext=path.join(root,'extension'),out=path.join(ext,'guide-images');
const version=JSON.parse(fs.readFileSync(path.join(ext,'manifest.json'),'utf8')).version;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!p.startsWith(root+path.sep)||!fs.statSync(p).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
const shot=async(page,name,locator=null,full=false)=>{
 const dest=path.join(out,'guide-'+name+'.png');await page.evaluate(()=>document.fonts.ready);
 if(locator){
  await locator.waitFor({state:'visible'});await locator.evaluate(el=>el.scrollIntoView({block:'start',inline:'nearest'}));
  if(full){await locator.screenshot({path:dest,animations:'disabled',timeout:20000});}
  else{
   const b=await locator.boundingBox(),v=page.viewportSize();if(!b||!v)throw Error('No screenshot bounds '+name);
   const x=Math.max(0,Math.floor(b.x)),y=Math.max(0,Math.floor(b.y)),width=Math.min(Math.floor(b.width),v.width-x),height=Math.min(Math.ceil(b.height),v.height-y,1000);
   if(width<200||height<150)throw Error('Screenshot bounds too small '+name);
   await page.screenshot({path:dest,clip:{x,y,width,height},animations:'disabled'});
  }
 }else{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:dest,animations:'disabled'});}
 assert.ok(fs.statSync(dest).size>5000,'Screenshot '+name+' too small');console.log('Captured',name);
};
async function main(){
 fs.mkdirSync(out,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:1360,height:1100},deviceScaleFactor:1});
  // No logged-in sessions or analytics. External image requests omitted; fallback artwork stays visible.
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const page=await context.newPage();
  page.on('pageerror',e=>console.error('Guide page:',e.message));
  const metrics={environment:'isolated Chromium, local HTTP, external requests blocked; routing disables HTTP cache',viewport:'1360x1100',fixture:'synthetic demo'};
  const readyMs=()=>page.evaluate(()=>Math.round(performance.now()));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#overview')&&!document.querySelector('#overview').hasAttribute('data-inventory-booting'),null,{timeout:45000});
  await page.locator('#aqwc-getting-started').waitFor({state:'visible'});
  metrics.coldHomeReadyMs=await readyMs();
  // The real app keeps its functions private in an IIFE. Drive its public JSON
  // input and navigation controls rather than reaching into private internals.
  const items=[{ID:'demo1',Name:'Void Aura',Type:'Misc',Count:180,Bank:0},{ID:'demo2',Name:'Diamond of Nulgath',Type:'Misc',Count:1000,Bank:0},{ID:'demo3',Name:'Gem of Nulgath',Type:'Misc',Count:75,Bank:1},{ID:'demo4',Name:'Legion Revenant',Type:'Class',Count:1,Bank:0},{ID:'demo5',Name:'ArchPaladin',Type:'Class',Count:1,Bank:0},{ID:'demo6',Name:'Blood Gem of the Archfiend',Type:'Misc',Count:12,Bank:0}];
  items.push(...Array.from({length:5},(_,i)=>({ID:'new-demo-'+i,Name:'Discovery '+(i+1),Type:'Misc',Count:1,Bank:0})));
  const stamp='2026-01-01T12:00:00Z';
  const material=(item,target)=>({label:item+' ×'+target,kind:'material',item,target,status:'unknown'});
  const backup={format:'AQW Companion backup v0.9.3',snapshots:[{fileName:'Demo earlier.json',exportedAt:'2025-12-31T12:00:00Z',items:items.filter(i=>!i.ID.startsWith('new-demo-')&&i.ID!=='demo4').map(i=>({...i,Count:i.Type==='Misc'?Math.max(1,i.Count-5):i.Count}))},{fileName:'Demo_Inventory.json',exportedAt:stamp,items}],unlocks:[{name:'Sin of the Abyss',type:'Weapon',steps:[material('Blood Gem of the Archfiend',50),material('Diamond of Nulgath',500),material('Gem of Nulgath',150)]},{name:'Necrotic Sword of Doom',type:'Weapon',steps:[material('Void Aura',800)]},{name:'Legion Revenant',type:'Class',steps:[{label:'Own Legion Revenant',kind:'owned',item:'Legion Revenant',status:'unknown'}]}]};
  const importStarted=Date.now();
  const demoConfirm1 = page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Restore this Companion backup/);await d.accept()});
  await page.locator('#file').setInputFiles({name:'Demo_Backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await demoConfirm1;
  await page.locator('#dashboard').waitFor({state:'visible',timeout:45000});
  metrics.demoBackupDashboardVisibleMs=Date.now()-importStarted;
  const tour=page.locator('#aqwc-tour');await tour.waitFor({state:'visible'});assert.ok(await page.locator('#aqwc-getting-started').isHidden());
  await shot(page,'tour',tour,true);
  await page.locator('#aqwc-tour-next').click();assert.ok(await page.locator('#unlocks.active').isVisible());
  await page.locator('#aqwc-tour-back').click();assert.ok(await page.locator('#overview.active').isVisible());
  await page.keyboard.press('Escape');assert.ok(await tour.isHidden());
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible',timeout:45000});metrics.savedHomeVisibleMs=await readyMs();assert.ok(await tour.isHidden());
  // Restore the same two dated snapshots again: no duplicate history.
  const demoConfirm2 = page.waitForEvent('dialog').then(async d=>{assert.match(d.message(),/Restore this Companion backup/);await d.accept()});
  await page.locator('#file').setInputFiles({name:'Demo_Backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await demoConfirm2;
  await page.waitForFunction(()=>document.querySelector('#alert')?.textContent.includes('Imported 1 file(s)'));
  assert.equal(await page.locator('#historylist .historyitem').count(),2);
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible',timeout:45000});
  assert.equal(await page.locator('#historylist .historyitem').count(),2);
  await page.locator('#aqwc-privacy-notice-close').click();assert.ok(await page.locator('#aqwc-privacy-notice').isHidden());await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible',timeout:45000});assert.ok(await page.locator('#aqwc-privacy-notice').isHidden());
  await page.locator('.inventory-advanced > summary').click();assert.ok(await page.locator('.aqwc-options-main a[href="privacy.html"]').isVisible());
  const data=page.locator('#aqwc-data-management'),getExtension=page.locator('#aqwc-get-extension');assert.ok(await getExtension.isVisible());assert.ok(await page.locator('#backup').isHidden());await data.locator('summary').click();assert.ok(await page.locator('#backup').isVisible());assert.ok(await page.locator('#aqwc-account-import').isVisible());await data.locator('summary').click();assert.ok(await page.locator('#backup').isHidden());
  await page.locator('#aqwc-sync-status').evaluate(e=>e.dataset.state='ready');assert.ok(await getExtension.isHidden());await page.locator('#aqwc-sync-status').evaluate(e=>e.dataset.state='error');assert.ok(await getExtension.isVisible());await page.locator('#aqwc-sync-status').evaluate(e=>delete e.dataset.state);
  await page.locator('#aqwc-tour-replay').click();assert.ok(await tour.isVisible());
  await page.setViewportSize({width:390,height:844});const bounds=await tour.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=390&&bounds.y>=0&&bounds.y+bounds.height<=844);await page.locator('#aqwc-tour-skip').click();assert.ok(await tour.isHidden());await page.setViewportSize({width:1360,height:1100});
  await page.evaluate(stamp=>{const api=window.AQWCAccountProgress;if(!api)throw Error('Account progress module not loaded');api.save({section:'summary',capturedAt:stamp,created:'2021-01-01',months:12,purchased:20000,bonus:5000,total:25000});api.save({section:'sagas',capturedAt:stamp,rows:[{name:'Prologue',state:'colored'},{name:'Shadowfall',state:'colored'},{name:'Chiral Valley',state:'unknown'}]});api.save({section:'membership',capturedAt:stamp,rows:[{name:'1 Month',state:'colored',evidence:'threshold'},{name:'12 Months',state:'colored',evidence:'threshold'},{name:'2 Years',state:'gray',evidence:'threshold'}]})},stamp);
  const go=async(group,tab)=>{await page.locator('.primarynav [data-group="'+group+'"]').click();if(tab&&tab!=='overview'){const button=page.locator('.subnav [data-tab="'+tab+'"]');if(!await page.locator('#'+tab+'.active').count())await button.click();await page.locator('#'+tab+'.active').waitFor({state:'visible',timeout:15000})}};
  // An overflow-only assertion missed a 28px text track. Verify the actual
  // content box fills its card's usable width, at every tested viewport.
  const assertColumns=async(selector,sideBySide,label)=>{
   const m=await page.locator(selector).evaluate(grid=>{
    const a=grid.querySelector('.guide-v2-personal'),b=grid.querySelector('.guide-v2-shared');
    if(!a||!b)return null;
    const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
    return {ax:x.left,ay:x.top,ar:x.right,ab:x.bottom,bx:y.left,by:y.top};
   });
   assert.ok(m,label+': missing columns');
   if(sideBySide)assert.ok(Math.abs(m.ay-m.by)<=3&&m.bx>=m.ar-1,label+': columns not side by side '+JSON.stringify(m));
   else assert.ok(Math.abs(m.ax-m.bx)<=3&&m.by>=m.ab-1,label+': mobile columns not stacked '+JSON.stringify(m));
  };
  const assertGuideWidth=async(selector,label)=>{
   const isUltra=selector==='#ultradetail';
   const metrics=await page.locator(selector+' .guide-v2-step:visible').evaluateAll(steps=>steps.map(step=>{
    const body=step.querySelector('.ultra-role-step-body'),p=body?.querySelector('p'),s=getComputedStyle(step);
    const inner=step.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);
    const width=body?.getBoundingClientRect().width||0, textWidth=p?.getBoundingClientRect().width||0;
    return {inner,width,textWidth,title:body?.querySelector('h4')?.textContent||'',height:p?.getBoundingClientRect().height||0,length:p?.textContent?.length||0};
   }));
   if(isUltra){
    const overflow=await page.locator('#ultradetail .ultra-class-browser-grid,#ultradetail .ultra-personal-gear-grid,#ultradetail .ultra-critical-card,#ultradetail .guide-v2-class-buttons,#ultradetail .ultra-strategy-cards,#ultradetail .ultra-best-group-grid,#ultradetail .ultra-team-and-gear').evaluateAll(es=>es.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>e.className));
    assert.deepEqual(overflow,[],label+': visual card overflow');

   }
   assert.ok(metrics.length,label+': no visible instruction cards');
   for(const m of metrics){
    assert.ok(m.inner>=100&&m.width>=m.inner*.95&&m.textWidth>=m.inner*.90,label+': compressed instruction '+JSON.stringify(m));
    assert.ok(m.height<=Math.max(84,Math.ceil(m.length/Math.max(10,Math.floor(m.textWidth/10)))*30+50),label+': abnormal text wrapping '+JSON.stringify(m));
   }
  };
  // Workbook-only public route. The archived multi-source catalogue must not leak into any fight.
  await go('ultras','ultras');
  const sourceHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const ultra=JSON.parse(sourceHtml.match(/const workbookUltraFights=(.*?);\n/)[1]),other=JSON.parse(sourceHtml.match(/const workbookOtherFights=(.*?);\n/)[1]);
  const detail=page.locator('#ultradetail'),boss=page.locator('#bossguidedetail'),allUltraCards=page.locator('#ultracards button'),allBossCards=page.locator('#ultracatalog button');
  const checkWidth=async(root,label)=>{const overflow=await root.locator('.ultra-class-browser-grid,.ultra-gear-columns,.ultra-personal-gear-grid,.ultra-critical-section,.workbook-fight-line,.ultra-strategy-panel').evaluateAll(es=>es.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>e.className));assert.deepEqual(overflow,[],label+' overflow');};
  const checkFooter=async(root,data)=>{const footer=root.locator(':scope > .ultra-source-footer');assert.equal(await footer.count(),1);assert.equal(await root.locator(':scope > :last-child').getAttribute('class'),await footer.getAttribute('class'));assert.equal(await root.locator('.ultra-personal-loadout details,.ultra-critical-section details').count(),0);if(data.kind==='group'){const skills=root.locator(':scope > .workbook-skill-footer');assert.equal(await skills.count(),1);assert.equal(await skills.evaluate(e=>e.nextElementSibling?.classList.contains('ultra-source-footer')),true);if(data.title!=='Champion Drakath')assert.ok(await skills.isHidden())}assert.equal(await footer.evaluate(e=>e.open),false);await footer.locator('summary').click();const urls=await footer.locator('a').evaluateAll(es=>es.map(e=>e.href));assert.ok(urls.length);assert.ok(urls.every(u=>u.startsWith('https://docs.google.com/spreadsheets/d/1yytxo6x0XlvbTIYLLD6TCEF_v1EKV59e_N-gas9Fi8Y/edit#gid=')||data.communityStrategy&&['https://nandixer.github.io/tyndarius/','https://www.reddit.com/r/AQW/comments/117va34/guide_one_simple_strategy_for_each_ultra/'].includes(u)));if(data.communityStrategy){assert.ok(urls.includes('https://nandixer.github.io/tyndarius/'));assert.ok(urls.includes('https://www.reddit.com/r/AQW/comments/117va34/guide_one_simple_strategy_for_each_ultra/'));}assert.ok(urls.some(u=>u.endsWith('gid='+data.gid)));await footer.locator('summary').click();};
  const checkEncounterLayout=async(root,mobile=false)=>{
   const strategy=root.locator('.companion-encounter-strategy'),mechanics=root.locator('.companion-encounter-mechanics');
   assert.equal(await strategy.count(),1);assert.equal(await mechanics.count(),1);
   assert.deepEqual(await strategy.locator('.workbook-prep-card h4').allTextContents(),['Your responsibility','Before the fight']);
   assert.ok(await strategy.locator('.dage-role-steps li').count()>0);
   assert.ok(await strategy.evaluate(e=>e.nextElementSibling?.classList.contains('ultra-team-and-gear')&&e.nextElementSibling.nextElementSibling?.classList.contains('companion-encounter-mechanics')));
   const rows=await mechanics.locator('.companion-mechanic-row').evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),c=e.querySelector('.dage-mechanic-cue').getBoundingClientRect(),a=e.querySelector('.dage-mechanic-action').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cr:c.right,cb:c.bottom,ax:a.x,ay:a.y}}));
   for(let i=1;i<rows.length;i++){assert.ok(Math.abs(rows[i].x-rows[0].x)<3&&Math.abs(rows[i].w-rows[0].w)<3);assert.ok(rows[i].y>=rows[i-1].y+rows[i-1].h-1)}
   for(const g of rows){if(mobile)assert.ok(g.ay>=g.cb-1);else assert.ok(g.ax>=g.cr-1)}
   await root.getByRole('button',{name:'Combat mode',exact:true}).click();assert.ok(await strategy.locator('.workbook-prep-card').first().isVisible());assert.ok(await mechanics.isVisible());assert.ok(await root.locator('.guide-v2-builder').isHidden());await root.getByRole('button',{name:'Exit combat mode',exact:true}).click();
  };
  const checkGroup=async(root,data,label)=>{
    const community=label.startsWith('tyndarius ');if(community)data={...data,communityStrategy:true,team:['Lord of Order','ArchPaladin','Legion Revenant','Dragon of Time'].map(cls=>({cls})),recommended:['Lord of Order','ArchPaladin','Legion Revenant','DPS'],mechanics:["Tyndarius: ArchPaladin solo taunts. Lord of Order loop taunt is optional.","Left Orb: Legion Revenant taunts.","Right Orb: Dragon of Time or other DPS taunts.","Kill the orbs quickly!"]};
   const pick=root.locator('[aria-label="Strategy & Team"]'),team=root.locator('.ultra-best-group-grid'),browse=root.locator('.ultra-class-browser');
   await pick.selectOption('best');assert.deepEqual(await team.locator('[data-class]').evaluateAll(es=>es.map(e=>e.dataset.class)),data.team.map(x=>x.cls));
   assert.equal(await pick.locator('option').count(),2+(data.charts?.length||0));assert.equal(await root.locator('.ultra-personal-loadout .ultra-enchant-column .ultra-personal-gear-cell').count(),community?0:4);assert.deepEqual(await pick.locator('option').allTextContents().then(a=>a.slice(0,2)),['Best Team','Build Your Team']);
   for(let i=0;i<data.team.length;i++){await team.locator('button[data-slot="'+i+'"]').click();assert.equal(await root.locator('.guide-v2-builder').getAttribute('data-selected-class'),data.team[i].cls);if(community){assert.match(await root.locator('.ultra-personal-loadout').innerText(),/No exact enhancements/);assert.equal(await team.locator('button[data-slot="'+i+'"] .workbook-role-note').innerText(),['Support / Healer','Boss taunt','Left Orb taunt','Right Orb taunt'][i]);assert.equal(await root.locator('.workbook-prep-card').count(),2);assert.deepEqual(await root.locator('.workbook-mechanics-item').allTextContents(),data.mechanics)}else assert.deepEqual(await root.locator('.ultra-enchant-column .ultra-personal-gear-cell > .ultra-inline-forge-value > strong').allTextContents(),data.team[i].slots)}
   await browse.evaluate(e=>e.open=true);const expected=data.ratings.filter(r=>!data.team.some(t=>t.cls.toLowerCase().replace(/[^a-z0-9]/g,'')===r.name.toLowerCase().replace(/[^a-z0-9]/g,''))).map(r=>[r.name,r.role,String(r.rating)].join('|')).sort();
   const actual=await browse.locator('[data-source-class]').evaluateAll(es=>es.map(e=>[e.dataset.sourceClass,e.dataset.role,e.dataset.sourceRating].join('|')).sort());assert.deepEqual(actual,expected);
   assert.equal(await browse.locator('button.workbook-class-card').count(),0);await checkWidth(root,label+' expanded options');await browse.evaluate(e=>e.open=false);
   await pick.selectOption('recommended');assert.deepEqual(await team.locator(':scope > * > strong').allTextContents(),data.recommended);assert.equal(await root.locator('.ultra-team-and-gear').isHidden(),!community);assert.equal(await team.locator('.workbook-role-placeholder').count(),data.recommended.filter(x=>/^(?:DPS|Support|Healer)(?:\s*\/\s*(?:DPS|Support|Healer))?$/i.test(x)).length);
   const selected=team.locator('button.workbook-class-card[aria-pressed="true"]');assert.equal(await selected.count(),1);
   assert.equal(await selected.locator(':scope > :first-child').innerText(),'Selected');
   assert.equal(await selected.locator(':scope > :first-child').getAttribute('class'),'workbook-selection-header');
   assert.equal(await selected.locator(':scope > :last-child').getAttribute('class'),'workbook-card-evidence');
   assert.equal(await selected.locator('.guide-v2-you').count(),0);
   assert.equal(await selected.evaluate(e=>getComputedStyle(e,'::after').content),'none');
   assert.equal(await team.locator('.workbook-selection-header').count(),data.recommended.length);
   const needs=root.locator('.workbook-team-needs');if(community){assert.ok(await needs.isHidden());assert.equal(await needs.locator('.workbook-team-need').count(),0);assert.equal(await root.locator('.workbook-prep-card').count(),2);assert.equal(await root.locator('.workbook-mechanics-panel').count(),1)}else{assert.ok(await needs.isVisible());assert.ok(await needs.locator('.workbook-team-need').count()>0);assert.ok(await root.locator('.workbook-combat-restriction').isHidden());const needsDisclosure=needs.locator('details.workbook-team-needs-disclosure');assert.equal(await needsDisclosure.evaluate(e=>e.open),false);assert.ok(await needs.locator('.workbook-needs-preview').isVisible());await needsDisclosure.locator('summary').click();assert.ok(await needs.locator('.workbook-team-need').first().isVisible());assert.equal(await needs.locator('.workbook-team-need').first().evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');await needsDisclosure.locator('summary').click();}assert.match(await root.locator('.ultra-team-strategy-row a').getAttribute('href'),/#gid=/);assert.equal(await root.locator('.ultra-team-strategy-row a').innerText(),'Simplified Bosses Guide');assert.deepEqual(await root.locator('.workbook-mechanics-item').allTextContents(),data.mechanics);
   assert.equal(await team.locator('.workbook-team-label.is-flexible').count(),await team.locator('.workbook-role-placeholder').count());
   assert.ok((await team.locator('.workbook-class-card .workbook-team-label').allTextContents()).every(x=>x===(community?'Fixed Class':'Recommended Class')));
   if(!community)assert.match(await needs.locator('a').getAttribute('href'),/&range=A\d+$/);
   const empty=team.locator('button.workbook-role-placeholder').first();
   const slotIndex=Number(await empty.getAttribute('data-slot')),slotLabel=data.recommended[slotIndex],roles=slotLabel.split(' / ');
   await empty.click();const chooser=root.locator('.workbook-slot-picker');assert.ok(await chooser.isVisible());
   const norm=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
   const expectedSlot=data.ratings.filter(r=>r.rating>=3&&(!community||!['Starting Classes','Other Chronomancers'].includes(r.name))&&!data.recommended.some(n=>norm(n)===norm(r.name))&&(roles.includes(r.role)||roles.includes('DPS')&&r.role.endsWith(' DPS'))).map(r=>[r.name,r.role,String(r.rating)].join('|')).sort();
   assert.deepEqual(await chooser.locator('[data-source-class]').evaluateAll(es=>es.map(e=>[e.dataset.sourceClass,e.dataset.role,e.dataset.sourceRating].join('|')).sort()),expectedSlot);
   assert.equal(await chooser.locator('[data-source-rating="0"],[data-source-rating="1"],[data-source-rating="2"]').count(),0);
   await checkWidth(root,label+' slot picker');
   const candidate=chooser.locator('button[data-source-class]').first();const chosen=await candidate.getAttribute('data-class'),chosenRole=await candidate.getAttribute('data-role');
   await candidate.click();assert.ok(await chooser.isHidden());assert.equal(await team.locator('[data-slot="'+slotIndex+'"]').getAttribute('data-class'),chosen);assert.equal(await team.locator('[data-slot="'+slotIndex+'"] .ultra-team-role').innerText(),chosenRole);
   assert.equal(await root.locator('.guide-v2-builder').getAttribute('data-selected-class'),chosen);assert.equal(await root.locator('.ultra-team-and-gear').isHidden(),!community);if(community){assert.equal(await team.locator('[data-slot="'+slotIndex+'"] .workbook-role-note').innerText(),'Right Orb taunt');assert.equal(await root.locator('.workbook-prep-card').count(),2)}
   await pick.selectOption('best');assert.deepEqual(await team.locator('[data-class]').evaluateAll(es=>es.map(e=>e.dataset.class)),data.team.map(x=>x.cls));
   await pick.selectOption('recommended');assert.equal(await team.locator('[data-slot="'+slotIndex+'"]').getAttribute('data-class'),chosen);
   assert.equal(await team.locator('.workbook-remove-slot').count(),1);await team.locator('.workbook-remove-slot').click();assert.ok(await chooser.isHidden());assert.deepEqual(await team.locator(':scope > * > strong').allTextContents(),data.recommended);
   if(data.charts)for(let i=0;i<data.charts.length;i++){await pick.selectOption('chart-'+i);assert.equal(await root.locator('.guide-v2-timing-table tbody tr:not(.workbook-repeat-row)').count(),data.charts[i].rows.length);assert.equal(await root.locator('.workbook-repeat-row').count(),1);assert.ok(await root.locator('.ultra-team-and-gear').isHidden());await checkWidth(root,label+' chart '+i)}
   await pick.selectOption('best');await checkEncounterLayout(root);await checkFooter(root,data);await checkWidth(root,label);
  };
  // Dage uses the role-first team UI, not the old workbook mode selector.
  const checkDage=async(root,mobile=false)=>{
   const team=root.locator('.ultra-best-group-grid'),chooser=root.locator('.workbook-slot-picker'),strategy=root.locator('.dage-class-strategy'),footer=root.locator(':scope > .ultra-source-footer'),best=['Chaos Avenger','Legion DoomKnight','ArchPaladin','Lord of Order'];
   const classes=()=>team.locator('button[data-slot]').evaluateAll(es=>es.map(e=>e.dataset.class));
   const reset=root.getByRole('button',{name:'Reset Best Team',exact:true});if(await reset.isVisible())await reset.click();
   assert.deepEqual(await classes(),best);assert.equal(await root.locator('[aria-label="Strategy & Team"],.ultra-class-browser').count(),0);
   assert.equal(await team.locator('button[data-change-slot]').count(),3);
   assert.equal(await strategy.locator('.workbook-prep-card').count(),2);assert.equal(await strategy.locator('.workbook-insight-group').count(),3);
   assert.deepEqual(await strategy.locator('.workbook-prep-card h4').allTextContents(),['Your responsibility','Before the fight']);
   const mechanicRows=root.locator('.dage-mechanic-row');assert.equal(await mechanicRows.count(),6);
   const geometry=await mechanicRows.evaluateAll(rows=>rows.map(e=>{const b=e.getBoundingClientRect();const c=e.querySelector('.dage-mechanic-cue').getBoundingClientRect();const a=e.querySelector('.dage-mechanic-action').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cx:c.x,cy:c.y,cr:c.right,cb:c.bottom,ax:a.x,ay:a.y}}));
   for(let i=1;i<geometry.length;i++){assert.ok(Math.abs(geometry[i].x-geometry[0].x)<3&&Math.abs(geometry[i].w-geometry[0].w)<3);assert.ok(geometry[i].y>=geometry[i-1].y+geometry[i-1].h-1)}
   for(const g of geometry){if(mobile)assert.ok(g.ay>=g.cb-1);else assert.ok(g.ax>=g.cr-1)}
   assert.ok(await strategy.locator('.dage-role-cue').isVisible());assert.ok(await strategy.locator('.dage-role-steps li').count()>=2);

   assert.ok(await root.locator('.dage-class-strategy').evaluate(e=>e.nextElementSibling?.classList.contains('ultra-team-and-gear')&&e.nextElementSibling.nextElementSibling?.classList.contains('dage-fight-mechanics')));
   for(let i=0;i<best.length;i++){await team.locator('button[data-slot="'+i+'"]').click();assert.equal(await strategy.getAttribute('data-class'),best[i]);assert.ok(await strategy.locator('.dage-role-steps li').count()>=2);if(i===1)assert.match(await strategy.locator('.dage-role-cue').innerText(),/full power of the Legion/);assert.match(await strategy.locator('[data-kind="before"]').innerText(),/Health Vamp/);if(i<3)assert.match(await root.locator('.dage-weapon-alternative').innerText(),/Health Vamp/);else assert.equal(await root.locator('.dage-weapon-alternative').count(),0);assert.equal(await root.locator('.ultra-enchant-column .ultra-personal-gear-cell').count(),4);assert.equal(await root.locator('.ultra-consumable-column .ultra-personal-gear-cell').count(),3);}
   await team.locator('button[data-change-slot="2"]').click();assert.ok(await chooser.isVisible());assert.deepEqual(await chooser.locator('button[data-class]').evaluateAll(es=>es.map(e=>e.dataset.class)),['ArchPaladin','Legion Revenant','Verus DoomKnight']);await checkWidth(root,'Dage chooser '+(mobile?'mobile':'desktop'));
   await chooser.locator('button[data-class="Legion Revenant"]').click();assert.ok(await chooser.isHidden());assert.equal((await classes())[2],'Legion Revenant');assert.equal(await strategy.getAttribute('data-class'),'Legion Revenant');assert.ok(await root.locator('.workbook-team-needs').isHidden());assert.match(await strategy.locator('[data-kind="before"]').innerText(),/Wizard Health Vamp/);assert.match(await root.locator('.dage-weapon-alternative').innerText(),/Wizard Health Vamp/);
   await team.locator('button[data-change-slot="1"]').click();assert.equal(await chooser.locator('button[data-class="Legion Revenant"]').count(),0);await chooser.getByRole('button',{name:'Close class choices'}).click();await reset.click();assert.deepEqual(await classes(),best);
   assert.equal(await footer.count(),1);assert.ok(await footer.isHidden()||!await footer.evaluate(e=>e.open));await footer.locator('summary').click();assert.ok(await footer.locator('a[href^="https://aqwwiki.wikidot.com/"]').count());assert.ok(await footer.locator('a[href*="docs.google.com/spreadsheets/"]').count());assert.match(await footer.innerText(),/not gameplay validated/);await footer.locator('summary').click();
   assert.ok(!(await strategy.innerText()).includes('not gameplay validated'));await checkWidth(root,'Dage '+(mobile?'mobile':'desktop'));
   await root.getByRole('button',{name:'Combat mode',exact:true}).click();assert.ok(await strategy.locator('.workbook-prep-card').first().isVisible());assert.ok(await strategy.locator('.dage-strategy-insights').isHidden());assert.ok(await root.locator('.dage-fight-mechanics').isVisible());await root.getByRole('button',{name:'Exit combat mode',exact:true}).click();
  };

  const checkNulgath=async(root,mobile=false)=>{
   const team=root.locator('.ultra-best-group-grid'),chooser=root.locator('.workbook-slot-picker'),strategy=root.locator('.dage-class-strategy'),best=['ArchPaladin','Legion Revenant','Lord of Order','Void Highlord'];
   const classes=()=>team.locator('button[data-slot]').evaluateAll(es=>es.map(e=>e.dataset.class));
   const reset=root.getByRole('button',{name:'Reset Best Team',exact:true});if(await reset.isVisible())await reset.click();
   assert.deepEqual(await classes(),best);assert.equal(await team.locator('button[data-change-slot]').count(),2);
   assert.deepEqual(await strategy.locator('.workbook-prep-card h4').allTextContents(),['Your responsibility','Before the fight']);
   assert.equal(await strategy.locator('.workbook-insight-group').count(),3);
   const rows=root.locator('.dage-mechanic-row');assert.equal(await rows.count(),6);
   const geometry=await rows.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),c=e.querySelector('.dage-mechanic-cue').getBoundingClientRect(),a=e.querySelector('.dage-mechanic-action').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cr:c.right,cb:c.bottom,ax:a.x,ay:a.y}}));
   for(let i=1;i<geometry.length;i++){assert.ok(Math.abs(geometry[i].x-geometry[0].x)<3&&Math.abs(geometry[i].w-geometry[0].w)<3);assert.ok(geometry[i].y>=geometry[i-1].y+geometry[i-1].h-1)}
   for(const g of geometry){if(mobile)assert.ok(g.ay>=g.cb-1);else assert.ok(g.ax>=g.cr-1)}
   for(let i=0;i<best.length;i++){await team.locator('button[data-slot="'+i+'"]').click();assert.equal(await strategy.getAttribute('data-class'),best[i]);assert.ok(await strategy.locator('.dage-role-steps li').count()>=3);assert.equal(await root.locator('.ultra-enchant-column .ultra-personal-gear-cell').count(),4);assert.equal(await root.locator('.ultra-consumable-column .ultra-personal-gear-cell').count(),3);if(i===1)assert.match(await strategy.locator('.dage-role-cue').innerText(),/Behold/);}
   await team.locator('button[data-change-slot="0"]').click();assert.ok(await chooser.isVisible());await chooser.locator('button[data-class="Chaos Avenger"]').click();assert.equal((await classes())[0],'Chaos Avenger');assert.match(await root.locator('.workbook-team-needs').innerText(),/Conditional lineup/);await reset.click();
   for(const cls of ['Dragon of Time','Chrono ShadowHunter']){await team.locator('button[data-change-slot="3"]').click();await chooser.locator('button[data-class="'+cls+'"]').click();assert.equal(await strategy.getAttribute('data-class'),cls);assert.match(await strategy.locator('.dage-role-steps').innerText(),/Blade/);await checkWidth(root,'Nulgath '+cls);}
   await reset.click();assert.deepEqual(await classes(),best);assert.ok(!(await strategy.innerText()).includes('Noxious Decay'));await checkWidth(root,'Nulgath '+(mobile?'mobile':'desktop'));
   await root.getByRole('button',{name:'Combat mode',exact:true}).click();assert.ok(await strategy.locator('.workbook-prep-card').first().isVisible());assert.ok(await strategy.locator('.dage-strategy-insights').isHidden());assert.ok(await root.locator('.dage-fight-mechanics').isVisible());await root.getByRole('button',{name:'Exit combat mode',exact:true}).click();
  };

  assert.equal(await allUltraCards.count(),12);
  for(let i=0;i<12;i++){await allUltraCards.nth(i).click();const key=await detail.locator('.guide-v2-party').getAttribute('data-boss');if(key==='dage')await checkDage(detail);else if(key==='nulgath')await checkNulgath(detail);else await checkGroup(detail,ultra[key],key+' desktop')}
  await allUltraCards.filter({hasText:'Champion Drakath'}).click();assert.match(await detail.innerText(),/every 2m HP lost/i);assert.ok(!(await detail.innerText()).includes('2M HP · Meteor'));
  {const pick=detail.locator('[aria-label="Strategy & Team"]'),team=detail.locator('.ultra-best-group-grid'),insight=detail.locator('.workbook-class-insights'),skills=detail.locator(':scope > .workbook-skill-footer');await pick.selectOption('best');
   for(let i=0;i<ultra.drakath.team.length;i++){await team.locator('button[data-slot="'+i+'"]').click();assert.equal(await insight.getAttribute('data-class'),ultra.drakath.team[i].cls);assert.equal(await insight.locator('.workbook-insight-group').count(),3);assert.equal(await insight.locator('details').count(),0);assert.equal(await skills.evaluate(e=>e.open),false);await skills.locator('summary').click();assert.ok((await skills.locator('a').count())>=2);assert.equal(await skills.locator('[data-skill-slot]').count(),8);assert.match(await skills.locator('[data-skill-slot="1"]').innerText(),/Basic attack/);assert.equal(await skills.locator('.workbook-skill-icon').count(),8);assert.deepEqual(await skills.locator('.workbook-skill-section-title').allTextContents(),['Active skills','Passive skills']);assert.ok((await skills.locator('[data-skill-slot^="P"] strong').allTextContents()).every(t=>t.startsWith('Passive · ')));await skills.locator('.workbook-skill-icon img').last().scrollIntoViewIfNeeded();await skills.locator('.workbook-skill-icon img').first().scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const imgs=[...document.querySelectorAll('#ultradetail .workbook-skill-footer .workbook-skill-icon img')];return imgs.length===8&&imgs.every(img=>img.complete&&img.naturalWidth>0&&img.src.startsWith('data:image/png;base64,'))},null,{timeout:10000});assert.equal(await skills.locator('.workbook-skill-fallback:visible').count(),0);assert.equal(await skills.evaluate(e=>e.nextElementSibling?.classList.contains('ultra-source-footer')),true);assert.equal(await detail.locator('.workbook-prep-card').count(),2);}
   await page.setViewportSize({width:390,height:844});assert.equal(await insight.evaluate(e=>e.scrollWidth<=e.clientWidth+3),true);await page.setViewportSize({width:1360,height:1100});
   await pick.selectOption('recommended');await team.locator('button.workbook-role-placeholder').first().click();const chooser=detail.locator('.workbook-slot-picker');await chooser.locator('button[data-source-class="ArchPaladin"]').first().click();assert.match(await insight.innerText(),/not reviewed yet/);assert.equal(await insight.locator('.workbook-insight-group').count(),0);assert.ok(await skills.isHidden());
   await team.locator('.workbook-remove-slot').first().click();await pick.selectOption('best');}

  await allUltraCards.filter({hasText:'God of the Depths'}).click();assert.match(await detail.innerText(),/You cannot resist/);
  const gearBounds=()=>detail.locator('.ultra-gear-columns').evaluate(e=>{const a=e.querySelector('.ultra-enchant-column').getBoundingClientRect(),b=e.querySelector('.ultra-consumable-column').getBoundingClientRect();return {a:a.left,b:b.left,r:a.right,t:a.top,u:b.top,d:a.bottom}});
  let geometry=await gearBounds();assert.ok(Math.abs(geometry.t-geometry.u)<3&&geometry.b>=geometry.r-1);
  await detail.getByRole('button',{name:'Combat mode',exact:true}).click();assert.ok(await detail.locator('.guide-v2-builder').isHidden());assert.ok(await detail.locator('.ultra-source-footer').isHidden());await detail.getByRole('button',{name:'Exit combat mode',exact:true}).click();
  await page.setViewportSize({width:390,height:844});geometry=await gearBounds();assert.ok(geometry.u>=geometry.d-1&&Math.abs(geometry.a-geometry.b)<3);
  for(let i=0;i<12;i++){await allUltraCards.nth(i).click();const key=await detail.locator('.guide-v2-party').getAttribute('data-boss');await checkWidth(detail,key+' mobile');if(key==='dage')await checkDage(detail,true);else if(key==='nulgath')await checkNulgath(detail,true);else{await checkEncounterLayout(detail,true);await detail.locator('.ultra-class-browser').evaluate(e=>e.open=true);await checkWidth(detail,key+' mobile options');await detail.locator('.ultra-class-browser').evaluate(e=>e.open=false)}}
  await page.setViewportSize({width:1360,height:1100});
  await go('ultras','boss-guides');assert.equal(await allBossCards.count(),40);let published=0;
  for(let i=0;i<await allBossCards.count();i++){
   const name=await allBossCards.nth(i).locator('strong').innerText();await allBossCards.nth(i).click();assert.ok(await boss.locator('.ultra-copy-join').count());
   if(!other[name]){assert.match(await boss.innerText(),/Guide pending/);assert.equal(await boss.locator('.ultra-critical-section').count(),0);continue}
   const d=other[name];published++;if(d.kind==='group')await checkGroup(boss,d,name+' desktop');else{assert.ok(await boss.getByText('Recommended classes',{exact:true}).count());assert.deepEqual(await boss.locator('.workbook-class-card').evaluateAll(es=>es.map(e=>e.dataset.class)),d.options.flatMap(x=>x.classes));await boss.locator('button[data-solo-slot]').last().click();assert.equal(await boss.locator('.companion-encounter-strategy').getAttribute('data-class'),d.options.flatMap(x=>x.classes).at(-1));await checkEncounterLayout(boss);await checkFooter(boss,d);await checkWidth(boss,name+' desktop')}
  }assert.equal(published,28);
  await page.setViewportSize({width:390,height:844});
  for(let i=0;i<await allBossCards.count();i++){const name=await allBossCards.nth(i).locator('strong').innerText();await allBossCards.nth(i).click();if(other[name]){await checkEncounterLayout(boss,true);await checkWidth(boss,name+' mobile')}}
  for(const theme of ['dark','light','companion']){
   await page.locator('#aqwc-site-theme').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},theme);
   await page.waitForFunction(v=>document.documentElement.dataset.aqwcBackground===v,theme);
   await allBossCards.filter({hasText:'Temple Shrine — Middle'}).click();await checkWidth(boss,'Boss '+theme+' mobile');
   await go('ultras','ultras');await allUltraCards.filter({hasText:'Ultra Avatar Tyndarius'}).click();await checkWidth(detail,'Ultra '+theme+' mobile');
   await page.setViewportSize({width:1360,height:1100});await checkWidth(detail,'Ultra '+theme+' desktop');
   await go('ultras','boss-guides');await allBossCards.filter({hasText:'Temple Shrine — Middle'}).click();await checkWidth(boss,'Boss '+theme+' desktop');await page.setViewportSize({width:390,height:844});
  }
  await page.setViewportSize({width:1360,height:1100});
  console.log('Workbook-only public route: all 12 Ultra and 28 other published fights, exact ratings/gear/role templates, source-only footers and responsive layout checked.');
  await go('builds','forge');
  assert.ok(await page.locator('[data-tab="builds"]').isVisible(),'Class Builds navigation restored');
  assert.ok(await page.locator('#forge-list').isVisible(),'Forge progress remains accessible');
  await go('builds','builds');
  assert.ok(await page.locator('#builds.active').isVisible());
  assert.ok(await page.locator('#build-class option').count()>0,'Class options initialized');
  await page.locator('#build-search').fill('Chrono ShadowHunter');
  assert.equal(await page.locator('#build-class').inputValue(),'Chrono ShadowHunter');
  assert.ok((await page.locator('#build-results').innerText()).trim().length>0);
  await page.locator('#build-search').fill('');
  await go('builds','forge');
  assert.ok(await page.locator('#forge-list').isVisible());
  await go('planner','planner-discover');
  for(let i=0;i<5;i++){const pin=page.locator('#planner-suggestions .planner-pin-action.is-unpinned').first();await pin.click({timeout:15000})}
  await go('planner','planner');
  const mySearch=page.locator('#planner-my-search'),myCards=page.locator('#planner-my-tasks .planner-quest-card');const beforeSearch=await myCards.count();assert.ok(beforeSearch>0);
  const firstQuest=await myCards.first().locator('.task-title').innerText();await mySearch.fill(firstQuest);assert.ok(await myCards.count()>0);assert.ok((await myCards.allTextContents()).every(x=>x.toLowerCase().includes(firstQuest.toLowerCase())));
  await mySearch.fill('zzzznonexistentquest');assert.equal(await myCards.count(),0);await page.locator('#planner-my-search-clear').click();assert.equal(await myCards.count(),beforeSearch);
  // Closed cards must not grow with long names, rewards, missing rewards or long joins.
  const assertUniformQuestCards=async selector=>{const measurements=await page.locator(selector).evaluateAll(cards=>cards.filter(c=>!c.querySelector('details[open]')).map(c=>{const r=c.getBoundingClientRect();return {w:r.width,h:r.height}}));assert.ok(measurements.length>0);for(const a of measurements)for(const b of measurements)if(Math.abs(a.w-b.w)<2)assert.ok(Math.abs(a.h-b.h)<2,'Unequal closed quest cards: '+JSON.stringify([a,b]))};
  await assertUniformQuestCards('#planner-my-tasks .planner-quest-card');
  await myCards.first().evaluate(card=>{const clone=card.cloneNode(true);clone.id='planner-card-overflow-fixture';clone.querySelector('.task-title').textContent='Very long quest title '.repeat(15);clone.querySelector('.planner-quest-meta').textContent='Long category '.repeat(15);clone.querySelector('.planner-reward-preview').textContent='Very long reward description '.repeat(20);const reward=clone.querySelector('.planner-quest-rewards');if(reward)reward.append(document.createTextNode('Full reward remains visible '.repeat(20)));card.after(clone);const empty=card.cloneNode(true);empty.id='planner-card-empty-fixture';empty.querySelector('.planner-reward-preview').textContent='';clone.after(empty)});
  await assertUniformQuestCards('#planner-my-tasks .planner-quest-card');
  const overflowCard=page.locator('#planner-card-overflow-fixture');const truncated=await overflowCard.locator('.planner-reward-preview').evaluate(e=>({clamp:getComputedStyle(e).webkitLineClamp,overflow:e.scrollHeight>e.clientHeight}));assert.equal(truncated.clamp,'2');assert.ok(truncated.overflow);
  const collapsedHeight=(await overflowCard.boundingBox()).height;await overflowCard.locator('summary').click();assert.ok((await overflowCard.boundingBox()).height>collapsedHeight);await overflowCard.locator('summary').click();await assertUniformQuestCards('#planner-my-tasks .planner-quest-card');
  await page.setViewportSize({width:390,height:844});await assertUniformQuestCards('#planner-my-tasks .planner-quest-card');await page.setViewportSize({width:1360,height:1100});
  await page.locator('#planner-card-overflow-fixture,#planner-card-empty-fixture').evaluateAll(es=>es.forEach(e=>e.remove()));
  await go('planner','planner-discover');await assertUniformQuestCards('#planner-suggestions .planner-quest-card');
  const routeCard=page.locator('#planner-suggestions .planner-quest-card[data-quest-id="guide-ultra-ezrajal"]');
  assert.equal(await routeCard.count(),1);
  const frontJoins=routeCard.locator('.planner-front-joins .ultra-copy-join');
  assert.equal(await frontJoins.count(),2);
  assert.deepEqual(await frontJoins.evaluateAll(es=>es.map(e=>e.getAttribute('aria-label'))),['Copy /join timeinn · Quest NPC','Copy /join ultraezrajal · Farm / boss']);
  assert.equal(await routeCard.locator('.planner-quest-details .ultra-copy-join,.planner-quest-actions .ultra-copy-join').count(),0);
  assert.equal(await routeCard.locator('details').evaluate(e=>e.open),false);
  assert.ok(await frontJoins.first().isVisible());
  const addQuest=page.locator('#planner-suggestions .planner-pin-action.is-unpinned').first();
  assert.equal((await addQuest.innerText()).trim(),'✓ Add quest');
  await go('planner','planner');
  await page.locator('#planner-my-tasks .planner-complete-action').first().click({timeout:15000});
  await go('home','overview');
  const homeQuests=page.locator('#homeactivities .home-quest-tile');
  assert.ok(await homeQuests.count()>0);const completedTile=homeQuests.filter({has:page.locator('.home-quest-action[aria-pressed="true"]')}).first();assert.ok(await completedTile.isVisible());
  const questId=await completedTile.getAttribute('data-quest-id'),countBefore=await homeQuests.count();
  const questTile=page.locator('#homeactivities .home-quest-tile').filter({has:page.locator('.home-quest-action[aria-pressed="true"]')}).first();
  assert.ok(await questTile.locator('.home-quest-visual').isVisible());assert.ok(await homeQuests.locator('.ultra-copy-join').count()>0);
  const locator=page.locator('#homeactivities .home-quest-tile').and(page.locator('[data-quest-id='+JSON.stringify(questId)+']'));
  await locator.locator('.home-quest-action').click();assert.equal(await locator.locator('.home-quest-action').getAttribute('aria-pressed'),'false');
  await locator.locator('.home-quest-action').click();assert.equal(await locator.locator('.home-quest-action').getAttribute('aria-pressed'),'true');assert.equal(await homeQuests.count(),countBefore);
  const cols=()=>page.locator('#homeactivities .home-quest-grid').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
  assert.equal(await cols(),3);
  const spacing=()=>page.locator('#homeactivities .home-quest-tile').filter({has:page.locator('.ultra-copy-join')}).first().evaluate(e=>{const art=e.querySelector('.home-quest-visual').getBoundingClientRect(),name=e.querySelector('.home-quest-name').getBoundingClientRect(),join=e.querySelector('.home-quest-joins .ultra-copy-join').getBoundingClientRect();return {art:art.height,spacing:join.top-name.bottom,artSpacing:name.top-art.bottom,fit:getComputedStyle(e.querySelector('.home-quest-visual img')||e.querySelector('.home-quest-visual')).objectFit}});
  const inlineJoins=()=>page.locator('#homeactivities .home-quest-joins.has-multiple').evaluateAll(es=>es.map(e=>{const buttons=[...e.querySelectorAll('button')],r=buttons[0].getBoundingClientRect();return {count:buttons.length,sameRow:buttons.every(b=>Math.abs(b.getBoundingClientRect().top-r.top)<1),fullCommands:buttons.every(b=>b.getAttribute('aria-label').startsWith('Copy /join ')),shortLabels:buttons.every(b=>!b.querySelector('.ultra-copy-command').textContent.startsWith('/join ')),fits:e.getBoundingClientRect().width<=e.closest('.home-quest-tile').getBoundingClientRect().width,contained:buttons.every(b=>{const box=b.getBoundingClientRect(),cmd=b.querySelector('.ultra-copy-command').getBoundingClientRect(),icon=b.querySelector('.ultra-copy-icon').getBoundingClientRect();return cmd.left>=box.left&&cmd.right<=box.right&&icon.left>=box.left&&icon.right<=box.right&&cmd.right<=icon.left+1}),equal:buttons.length!==2||Math.abs(buttons[0].getBoundingClientRect().width-buttons[1].getBoundingClientRect().width)<1,noTwoOverflow:buttons.length!==2||e.scrollWidth<=e.clientWidth+1,expandable:!!e.querySelector('details')}}));
  // Long labels must truncate within the capsule, not push the copy icon outside.
  const stressJoin=page.locator('#homeactivities .home-quest-joins.has-multiple .ultra-copy-command').first();
  const originalJoin=await stressJoin.textContent();await stressJoin.evaluate(e=>e.textContent='verylongmapnamefortestingoverflow');
  assert.ok(await stressJoin.evaluate(e=>e.scrollWidth>e.clientWidth&&getComputedStyle(e).textOverflow==='ellipsis'));
  await stressJoin.evaluate((e,value)=>e.textContent=value,originalJoin);
  const desktopJoins=await inlineJoins();assert.ok(desktopJoins.length>0&&desktopJoins.every(x=>x.count>1&&x.sameRow&&x.fullCommands&&x.shortLabels&&x.fits&&x.contained&&x.equal&&x.noTwoOverflow&&!x.expandable),JSON.stringify(desktopJoins));
  const desktopSpacing=await spacing();assert.ok(desktopSpacing.art>=109&&desktopSpacing.spacing<=5&&desktopSpacing.spacing>=0&&desktopSpacing.artSpacing<=7,JSON.stringify(desktopSpacing));
  await page.setViewportSize({width:390,height:844});assert.equal(await cols(),2);const mobileJoins=await inlineJoins();assert.ok(mobileJoins.length>0&&mobileJoins.every(x=>x.sameRow&&x.fits&&x.contained&&x.equal&&x.noTwoOverflow),JSON.stringify(mobileJoins));const mobileSpacing=await spacing();assert.ok(mobileSpacing.art>=79&&mobileSpacing.spacing<=5&&mobileSpacing.spacing>=0,JSON.stringify(mobileSpacing));assert.ok(await page.locator('#homeactivities').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  await page.evaluate(()=>{const api=window.AQWCBadgeHunter,cat=window.AQWCBadgeCatalog;const file=b=>b.image?.split(/[?#]/)[0].split('/').pop().toLowerCase();const matches=cat.filter(b=>!b.placeholder&&file(b)&&/^[a-z0-9_.%()-]{1,220}\.(?:png|jpe?g|gif|webp)$/i.test(file(b))&&cat.filter(c=>!c.placeholder&&file(c)===file(b)).length===1).slice(0,3).map(b=>({file:file(b),label:b.name}));if(matches.length!==3)throw Error('Missing unique demo badge fixtures');for(const [day,badges] of [[1,matches.slice(0,1)],[2,matches]]){const res=api.applyCapture({character:'DemoHero',capturedAt:'2026-01-0'+day+'T12:00:00Z',badges});if(!res.ok)throw Error(res.error||'Demo capture failed')}});
  const badgeBox=page.locator('#home-badge-discoveries');assert.equal(await badgeBox.locator('.home-badge-discovery-count strong').innerText(),'+2');assert.ok((await badgeBox.innerText()).includes('One of 2 latest detected badges'));assert.ok(await badgeBox.locator('.home-badge-discovery-art').isVisible());
  assert.equal(await page.locator('#home-milestone-highlights .home-milestone-tile').count(),1);assert.ok(await page.locator('#home-next-milestone progress').isVisible());assert.equal(await page.locator('#home-achievement-grid .home-milestone-art').count(),1);assert.ok(await page.locator('#home-next-milestone .home-milestone-art').isVisible());const achievementRects=await page.locator('#home-achievement-grid').evaluate(g=>{const [a,b]=Array.from(g.children,e=>e.getBoundingClientRect());return {sameRow:Math.abs(a.top-b.top)<=2,sideBySide:b.left>=a.right-1,equalWidth:Math.abs(a.width-b.width)<=2}});assert.ok(achievementRects.sameRow&&achievementRects.sideBySide&&achievementRects.equalWidth);await page.locator('#home-milestone-highlights .home-milestone-art').evaluate(img=>img.decode());
  const alerts=page.locator('#home-alert-grid'),wishlist=alerts.locator('#home-wishlist-achievements'),stacks=alerts.locator('#home-stack-card');assert.ok(await wishlist.isVisible());assert.ok(await stacks.isVisible());assert.ok((await wishlist.innerText()).includes('Legion Revenant'));assert.ok((await stacks.innerText()).replace(/\s+/g,' ').includes('1 maxed'));const alertRects=await alerts.evaluate(g=>{const [a,b]=Array.from(g.children,e=>e.getBoundingClientRect());const milestone=g.parentElement.querySelector('#home-next-milestone'),prev=milestone.getBoundingClientRect();return {sameRow:Math.abs(a.top-b.top)<=2,sideBySide:b.left>=a.right-1,equalWidth:Math.abs(a.width-b.width)<=2,below:prev.bottom<=a.top+1,nextId:g.previousElementSibling.previousElementSibling.id}});assert.ok(alertRects.sameRow&&alertRects.sideBySide&&alertRects.equalWidth&&alertRects.below&&alertRects.nextId==='home-next-milestone',JSON.stringify(alertRects));await alerts.evaluate(g=>g.firstElementChild.classList.add('hidden'));assert.ok(await stacks.evaluate(e=>Math.abs(e.getBoundingClientRect().width-e.parentElement.getBoundingClientRect().width)<=2));await alerts.evaluate(g=>{g.lastElementChild.classList.add('hidden')});assert.ok(await alerts.isHidden());assert.ok(await page.locator('.home-highlights-label').isHidden());await alerts.evaluate(g=>{for(const e of g.children)e.classList.remove('hidden')});
  assert.deepEqual(await page.locator('.home-inventory-changes .home-section-label').allTextContents(),['Your progress','Highlights','Inventory changes']);assert.ok(await page.locator('.home-next-remaining').isVisible());assert.ok(await page.locator('.home-quantity-changes .home-delta-highlight-head .home-quantity-more').isVisible());assert.equal(await page.locator('#home-alert-grid .home-highlight-metric').count(),2);
  const homeHeights=()=>page.locator('#overview .home-main-grid').evaluate(g=>{const a=g.querySelector('.home-inventory-changes').getBoundingClientRect(),b=g.querySelector('.homeseason').getBoundingClientRect(),c=g.querySelector('.home-changes-content');return {left:a.height,right:b.height,visible:c.clientHeight,content:c.scrollHeight,overflow:getComputedStyle(c).overflowY,bottom:c.getBoundingClientRect().bottom,cardBottom:a.bottom}});
  const before=await homeHeights();assert.ok(Math.abs(before.left-before.right)<=2&&before.overflow==='visible'&&before.content<=before.visible+1&&before.bottom<=before.cardBottom+1&&before.visible>50,'Calendar aligned: '+JSON.stringify(before));
  const centered=await alerts.evaluate(g=>Array.from(g.children,e=>({text:getComputedStyle(e).textAlign,align:getComputedStyle(e).alignContent,head:getComputedStyle(e.querySelector('.home-delta-highlight-head,.homehead')).justifyContent,metric:getComputedStyle(e.querySelector('.home-highlight-metric')).justifyContent})));
  assert.ok(centered.every(e=>e.text==='center'&&e.align==='center'&&e.head==='center'&&e.metric==='center'),JSON.stringify(centered));
  const quantityCard=page.locator('#homeinventorydelta .home-quantity-changes');
  assert.ok(await quantityCard.evaluate(e=>{const s=getComputedStyle(e);return parseFloat(s.borderTopWidth)>0&&parseFloat(s.borderTopLeftRadius)>0&&parseFloat(s.paddingLeft)>0&&e.querySelectorAll('.home-quantity-row').length===3&&!!e.querySelector('.home-quantity-more')}));
  assert.equal(await page.locator('.home-quantity-row').count(),3);assert.equal(await page.locator('.home-delta-new-item').count(),4);
  const discoveries=await page.locator('.home-delta-new-grid').evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length);assert.equal(discoveries,2);
  const more=page.locator('.home-quantity-more');await more.click();const dialog=page.locator('.home-quantity-dialog');assert.ok(await dialog.isVisible());assert.equal(await dialog.locator('.home-quantity-row').count(),4);assert.equal(await page.locator('#homeinventorydelta .home-quantity-row').count(),3);const expanded=await homeHeights();assert.ok(Math.abs(expanded.left-before.left)<=2&&Math.abs(expanded.right-before.right)<=2);await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});assert.ok(await more.evaluate(e=>document.activeElement===e));
  await page.setViewportSize({width:390,height:844});const mobile=await page.locator('.home-inventory-changes').evaluate(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,content:e.scrollHeight,visible:e.clientHeight,overflow:getComputedStyle(e.querySelector('.home-changes-content')).overflowY}));assert.ok(mobile.width<=390&&mobile.content<=mobile.visible+1&&mobile.overflow==='visible','Mobile compact Home: '+JSON.stringify(mobile));await page.setViewportSize({width:1360,height:1100});
  await shot(page,'home',page.locator('#dashboard'));
  for(const [group,tab,name] of [['projects','unlocks','wishlist'],['planner','planner','quests'],['ultras','ultras','ultras'],['builds','forge','builds'],['story','story','story'],['badges','badge-hunter','badges'],['explore','discover','explore'],['inventory','inventory','inventory'],['inventory','account-stats','stats'],['inventory','milestones','milestones']]){
   await go(group,tab);if(tab==='milestones'){const art=page.locator('#milestones .aqwm-art');assert.ok(await art.count()>=50);await art.first().evaluate(img=>img.decode());continue}await page.waitForTimeout(200);await shot(page,name,page.locator('#'+tab));
  }
  const popup=await context.newPage();await popup.setViewportSize({width:440,height:760});
  await popup.addInitScript(version=>{
   const store={};const listen={addListener(){},removeListener(){}};const reply=m=>m.type==='inventory-summary'?{ok:true,count:6,source:'full',syncedAt:Date.parse('2026-01-01T12:00:00Z')}:m.type==='wiki-appearance-read'?{ok:true,appearance:{background:'companion'}}:{ok:true};
   globalThis.chrome={runtime:{id:'guide-fixture',getManifest:()=>({version}),getURL:x=>x,onMessage:listen,sendMessage(m,cb){const r=reply(m);if(cb){queueMicrotask(()=>cb(r));return}return Promise.resolve(r)}},storage:{local:{get:async k=>({[k]:store[k]}),set:async v=>Object.assign(store,v),remove:async k=>delete store[k]},onChanged:listen},tabs:{query:async()=>[]},permissions:{contains:async()=>false},scripting:{}};
  },version);
  await popup.goto(origin+'/extension/popup.html',{waitUntil:'domcontentloaded'});await popup.locator('#one-click-inventory').waitFor({state:'visible'});await popup.waitForTimeout(300);await shot(popup,'popup-home');
  await popup.locator('[data-view=settings]').click();await popup.locator('#appearance-background').waitFor({state:'visible'});await shot(popup,'popup-settings');
  // Verify existing Wishlist alias upgrade in an isolated fixture without modifying the guide captures.
  await page.evaluate(()=>{const key='aqw-companion-unlocks',all=JSON.parse(localStorage.getItem(key)||'[]');all.push({id:'vdk-demo',name:'Verus DoomKnight (Class)',type:'Class',steps:[{id:'vdk-old',kind:'owned',item:'Verus DoomKnight (Class)',label:'Own Verus DoomKnight (Class)',target:1,status:'unknown'}]});localStorage.setItem(key,JSON.stringify(all))});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible'});await go('projects','unlocks');const vdk=page.locator('.unlockcard').filter({hasText:'Verus DoomKnight'});const nextPreview=vdk.locator('.wishlist-compact-quest').filter({hasText:/Next quest/});assert.equal(await nextPreview.count(),1);assert.ok(await nextPreview.getByText(/Next quest/).isVisible());assert.ok(await nextPreview.getByRole('button',{name:'Copy /join terminatemple'}).isVisible());const vdkDetails=vdk.locator('.wishlist-card-details');assert.equal(await vdkDetails.evaluate(e=>e.open),false);await vdkDetails.locator(':scope > summary').click();const vdkAcquisition=vdk.locator('.wishlist-extra-panel').filter({has:page.locator('.wishlist-questline')});assert.equal(await vdkAcquisition.count(),1);assert.equal(await vdkAcquisition.evaluate(e=>e.open),false);await vdkAcquisition.locator(':scope > summary').click();await vdk.locator('.dependency-stage').first().waitFor();assert.equal(await vdk.locator('.dependency-stage').count(),8);assert.ok(await vdk.locator('.dependency-stage[data-stage=body]').getByText('Titanic Spine ×13').isVisible());assert.ok(!await vdk.getByText('Acquisition not verified').count());
  await page.setViewportSize({width:390,height:844});assert.ok(await vdk.locator('.dependency-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  // Check reviewed merge and gate requirements against synthetic Wishlist entries.
  await page.evaluate(()=>{const key='aqw-companion-unlocks',all=JSON.parse(localStorage.getItem(key)||'[]');for(const name of ['Void Highlord','Drakath the Eternal','Necrotic Sword of the Abyss'])if(!all.some(p=>p.name===name))all.push({id:'dep-'+name,name,type:name==='Void Highlord'?'Class':'Armor',steps:[]});localStorage.setItem(key,JSON.stringify(all))});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible'});await go('projects','unlocks');
  const reviewedVhl=page.locator('.unlockcard').filter({has:page.locator('h3').filter({hasText:/^\s*Void Highlord\s*$/})});
   const reviewedDrakath=page.locator('.unlockcard').filter({has:page.locator('h3').filter({hasText:/^\s*Drakath the Eternal\s*$/})});
   assert.equal(await page.locator('#unlocks .wishlist-controls').isVisible(),false);assert.equal(await page.locator('#unlocklist').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),4);
   for(const card of [reviewedVhl,reviewedDrakath]){
    assert.ok(await card.locator('.wishlist-compact-material').count()<=3);
    assert.equal(await card.locator('.wishlist-card-details').evaluate(e=>e.open),false);
    const obtain=card.getByRole('button',{name:'How to obtain',exact:true}),details=card.locator('.wishlist-card-details > summary');const ob=await obtain.boundingBox(),db=await details.boundingBox();assert.ok(ob&&db&&Math.abs(ob.y-db.y)<=2&&db.x>=ob.x+ob.width-1,'Wishlist actions share a row');
    await card.locator('.wishlist-card-details > summary').click();
    assert.equal(await card.locator('.wishlist-card-details').evaluate(e=>e.open),true);
    const stepList=card.locator('.unlocksteps');assert.equal(await stepList.count(),1);
    const visibleSteps=stepList.locator('.unlockstep:not([hidden])');if(await visibleSteps.count())await visibleSteps.first().waitFor({state:'visible'});
    else assert.ok(await stepList.evaluate(e=>e.closest('details').open),'Empty checklist remains in expanded details');
    const expanded=await card.locator('.wishlist-card-details').boundingBox(),footer=await card.locator('.wishlist-inline-footer').boundingBox();assert.ok(expanded&&footer&&Math.abs(expanded.width-footer.width)<=2,'Expanded details span both columns');
    await card.locator('.wishlist-card-details > summary').click();
    assert.equal(await card.locator('.reviewed-merge-plan').count(),0,'Reviewed requirements must not clutter Wishlist cards');
    assert.equal(await card.getByText(/^(Reviewed route · checklist differs|Reviewed direct route)$/).count(),0,'Reviewed source panel belongs in item details');
   }
   const reviewedItemDialog=page.locator('#detailcontent');
   await reviewedVhl.getByRole('button',{name:/How to obtain/}).click();
   await reviewedItemDialog.locator('.reviewed-merge-plan > summary').click();
   assert.ok(await reviewedItemDialog.getByText('Void Crystal A ×1',{exact:true}).first().isVisible());
   await reviewedItemDialog.locator('.nested-merge-plan > summary').click();
   assert.ok(await reviewedItemDialog.getByText('Inputs for this selected route',{exact:true}).isVisible());
   await page.locator('#closedetails').click();
   await reviewedDrakath.getByRole('button',{name:/How to obtain/}).click();
   await reviewedItemDialog.getByText(/^(Reviewed route · checklist differs|Reviewed direct route)$/).click();
   assert.ok(await reviewedItemDialog.getByText('Source: Eternal Drakath Set',{exact:true}).isVisible());
   await reviewedItemDialog.locator('.reviewed-merge-plan > summary').click();
   assert.ok(await reviewedItemDialog.getByText('Possession requirements (not counted as ingredients)',{exact:true}).isVisible());
   await page.locator('#closedetails').click();
  // Quest preview uses the actual seasonal route, and manual completion is not inferred.
  await page.evaluate(()=>{const k='aqw-companion-unlocks',all=JSON.parse(localStorage.getItem(k)||'[]');if(!all.some(p=>p.name==='Frostval Barbarian (0 AC)'))all.push({id:'frost-preview-demo',name:'Frostval Barbarian (0 AC)',type:'Class',steps:[{id:'frost-q',kind:'manual',label:'Choose eligible seasonal quest or chest claim',status:'unknown'},{id:'frost-claim',kind:'owned',label:'Own Frostval Barbarian (0 AC)',item:'Frostval Barbarian (0 AC)',target:1,status:'unknown'}]});localStorage.setItem(k,JSON.stringify(all))});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible'});await go('projects','unlocks');
  const frost=page.locator('.unlockcard').filter({has:page.locator('h3').filter({hasText:/^\s*Frostval Barbarian \(0 AC\)\s*$/})});
  const frostQuest=frost.locator('.wishlist-compact-quest');assert.ok(await frostQuest.getByText('Unleash the Frostvale Barbarian',{exact:true}).isVisible());assert.ok(await frostQuest.getByRole('button',{name:'Copy /join frostvale'}).isVisible());assert.ok(await frostQuest.getByText('Not confirmed',{exact:true}).isVisible());
  assert.ok(await frost.getByText('Claim reward',{exact:true}).isVisible());assert.equal(await frost.locator('.wishlist-card-details').evaluate(e=>e.open),false);
  // Combined requirements are opt-in and direct-only.
  const shared=page.locator('#shared-wishlist-plan');await shared.locator(':scope > summary').click();
  await shared.locator('input[data-goal="void highlord"]').check();await shared.locator('input[data-goal="necrotic sword of the abyss"]').check();
  const crystals=shared.locator('[data-material="void crystal a"]');assert.ok(await crystals.getByText('Void Crystal A ×2',{exact:true}).isVisible());
  assert.ok(await shared.locator('[data-material="roentgenium of nulgath"]').getByText('Roentgenium of Nulgath ×17',{exact:true}).isVisible());
  const farmRoute=shared.locator('.shared-farm-route');assert.equal(await farmRoute.isVisible(),false);await shared.getByRole('button',{name:'Farming Route',exact:true}).click();assert.equal(await shared.locator('#shared-materials-view').isVisible(),false);assert.ok(await farmRoute.isVisible());
  const farmStop=farmRoute.locator('[data-join="/join tercessuinotlim"]');
  assert.equal(await farmStop.locator('[data-kind="goal"]').count(),2);
  assert.ok(await farmStop.getByRole('link',{name:'Source ↗'}).first().isVisible());
  assert.ok(await farmRoute.getByText(/Missing items without a reviewed destination/).isVisible());
  await shared.locator('input[data-goal="void highlord"]').uncheck();assert.equal(await farmStop.locator('[data-kind="goal"]').count(),1);assert.ok(await farmRoute.isVisible());await shared.getByRole('button',{name:'Materials',exact:true}).click();assert.ok(await crystals.getByText('Void Crystal A ×1',{exact:true}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await shared.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  await shared.getByRole('button',{name:'Clear selection',exact:true}).click();assert.equal(await shared.locator('.shared-plan-row').count(),0);
  await shared.locator('input[data-goal="verus doomknight"]').check();const stageRoute=shared.locator('.shared-farm-route');await shared.getByRole('button',{name:'Farming Route',exact:true}).click();
  assert.ok(await stageRoute.locator('.shared-farm-stage[data-stage="body"]').isVisible());
  assert.ok(await stageRoute.locator('.shared-farm-summary').isVisible());assert.equal(await stageRoute.locator('.shared-farm-metric').count(),0);
  assert.ok(await stageRoute.locator('[data-join="/join titanattack"]').getByText('Titanic Spine',{exact:false}).first().isVisible());
  assert.equal(await stageRoute.locator('[data-join="/join necrodungeon"]').count(),0);
  assert.ok(await stageRoute.locator('[data-join="/join terminatemple"]').getByText('Accept / turn in stage',{exact:false}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await stageRoute.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  await shared.getByRole('button',{name:'Clear selection',exact:true}).click();
  // Owned gear: isolated synthetic state via the actual finder renderer.
  await go('explore','boost-finder');
  const ownedGear=page.locator('.bf-owned-gear');await ownedGear.locator('.bf-gear-slot').first().waitFor({state:'visible'});
  assert.equal(await ownedGear.locator('.bf-gear-slot').count(),5);
  await page.evaluate(()=>window.AQWCBoostFinder.render(()=>({loaded:true,tracked:[],items:[{ID:'boost-demo1',Name:'Burning Blade',Type:'Sword',Count:1,Bank:1},{ID:'boost-demo2',Name:'Cape of Awe',Type:'Cape',Count:1,Bank:0},{ID:'boost-demo3',Name:'Radiant Goddess of War',Type:'Armor',Count:1,Bank:1}]}),null));
  const gearWeapon=ownedGear.locator('.bf-gear-slot[data-slot="weapons"]');
  assert.ok(await gearWeapon.getByRole('link',{name:'Burning Blade',exact:true}).isVisible());
  assert.ok(await gearWeapon.getByText('+15%',{exact:true}).isVisible());
  assert.ok(await gearWeapon.getByText('Bank',{exact:true}).isVisible());
  const gearLoadout=ownedGear.locator('.bf-loadout');
  await ownedGear.getByRole('combobox',{name:'Compare owned gear by boost'}).selectOption('dragon');
  assert.ok(await gearLoadout.getByText('+72.5%',{exact:true}).isVisible());
  assert.equal(await gearLoadout.locator('.bf-loadout-piece').count(),2);
  assert.ok(await gearLoadout.getByRole('link',{name:'Official AQW boost guide ↗'}).isVisible());
  await ownedGear.getByRole('combobox',{name:'Compare owned gear by boost'}).selectOption('tagged');
  assert.ok(await gearLoadout.getByText('All Tagged is a group',{exact:false}).isVisible());
  await ownedGear.getByRole('combobox',{name:'Compare owned gear by boost'}).selectOption('xp');
  assert.ok(await gearLoadout.getByText('+25%',{exact:true}).first().isVisible());
  const gearCape=ownedGear.locator('.bf-gear-slot[data-slot="capes-back-items"]');
  assert.ok(await gearCape.getByRole('link',{name:'Cape of Awe',exact:true}).isVisible());
  assert.ok(await gearCape.getByText('+25%',{exact:true}).isVisible());
  await gearCape.getByRole('button',{name:'View 1 owned match(es)',exact:true}).click();
  assert.ok(await page.locator('.bf-results').getByRole('link',{name:'Cape of Awe',exact:true}).isVisible());
  assert.ok(await ownedGear.getByText('Percentages are individual',{exact:false}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await ownedGear.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  // Changing the active provider must not reuse a preceding draw's ownership.
  await page.evaluate(()=>window.AQWCBoostFinder.render(()=>({loaded:true,tracked:[],items:[]}),null));
  assert.ok(await gearLoadout.getByText('No unambiguous owned candidates',{exact:false}).isVisible());
  assert.equal(await ownedGear.locator('.bf-gear-candidate').count(),0);
  await page.evaluate(()=>window.AQWCBoostFinder.render(()=>({loaded:false,tracked:[],items:[]}),null));
  assert.ok(await ownedGear.getByText('Import a full Inventory & Bank snapshot',{exact:false}).isVisible());
  await go('projects','unlocks');await go('explore','boost-finder'); // restore actual demo snapshot provider
  // Collections reuse the actual selected snapshot, local recipe and badge catalogs.
  await go('explore','collections');
  const collectionsView=page.locator('#collections-content');await collectionsView.locator('.collection-card').first().waitFor({state:'visible'});
  const voidCollection=collectionsView.locator('details[data-collection="merge:https://aqwwiki.wikidot.com/void-highlord-merge-shop"]');
  assert.ok(await voidCollection.getByText('0 / 5 reviewed outputs matched',{exact:true}).isVisible());
  await voidCollection.locator('summary').click();assert.ok(await voidCollection.getByRole('button',{name:'Void Crystal A',exact:true}).isVisible());
  assert.ok(await collectionsView.locator('[data-category="Epic Hero"]').isVisible());
  assert.ok(await collectionsView.getByText('Recorded windows come from',{exact:false}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await collectionsView.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  for(const theme of ['companion','dark','light','cas','stars']){
   await page.locator('#aqwc-site-theme').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},theme);
   await page.waitForFunction(v=>document.documentElement.dataset.aqwcBackground===v,theme);
   for(const width of [390,1360]){
    await page.setViewportSize({width,height:900});
    await go('explore','collections');assert.ok(await collectionsView.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Collections '+theme+' '+width);
    await go('explore','boost-finder');assert.ok(await ownedGear.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Gear '+theme+' '+width);
   }
  }
  await page.locator('#aqwc-site-theme').evaluate(e=>{e.value='companion';e.dispatchEvent(new Event('change',{bubbles:true}))});
  await page.setViewportSize({width:1360,height:1100});await go('explore','collections');
  await collectionsView.locator('[data-category="Epic Hero"]').getByRole('button',{name:'Open badge category ↗'}).click();
  assert.equal(await page.locator('#badge-hunter-category').inputValue(),'Epic Hero');
  // Add a reviewed recipe whose existing catalog includes a quantified weekly reward.
  await page.evaluate(()=>{const k='aqw-companion-unlocks',all=JSON.parse(localStorage.getItem(k)||'[]');if(!all.some(p=>p.name==='Sin of the Abyss'))all.push({id:'next-routine-sin',name:'Sin of the Abyss',type:'Weapon',steps:[]});localStorage.setItem(k,JSON.stringify(all))});
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#dashboard').waitFor({state:'visible'});
  // Select Sin of the Abyss and verify the actual catalog-backed Ultra Nulgath opportunity.
  await go('projects','unlocks');
  const recurringShared=page.locator('#shared-wishlist-plan');if(!await recurringShared.evaluate(e=>e.open))await recurringShared.locator(':scope > summary').click();
  await recurringShared.locator('input[data-goal="sin of the abyss"]').check();
  const recurringRoute=recurringShared.locator('.shared-farm-route');await recurringShared.getByRole('button',{name:'Farming Route',exact:true}).click();
  const ultraRoute=recurringRoute.locator('[data-join="/join ultranulgath"] .shared-farm-quest[data-quest-id="ultra-nulgath"]');
  assert.equal(await ultraRoute.count(),1);assert.ok(await ultraRoute.getByText('Nulgath Insignia ×5',{exact:false}).isVisible());
  assert.ok(await ultraRoute.getByText('Stack limit:',{exact:false}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await recurringRoute.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  await ultraRoute.getByRole('button',{name:'View quest ↗'}).click();assert.ok(await page.locator('#planner-discover').isVisible());
  assert.equal(await page.locator('#planner-suggestions .planner-quest-card:focus').getAttribute('data-quest-id'),'ultra-nulgath');
  await page.locator('#plannersearch').fill('');
  // What's Next uses the same Home card and reviewed stage evidence.
  await go('home','overview');
  const next=page.locator('#homeprojectslist');assert.ok(await page.getByRole('heading',{name:"🎯 Your Wishlist",exact:true}).isVisible());
  assert.ok(await next.locator('.home-next-project').count()>0);
  const routine=next.locator('.home-next-routines');assert.ok(await routine.isVisible());assert.equal(await routine.evaluate(e=>e.open),false);await routine.locator(':scope > summary').click();
  assert.ok(await routine.locator('.home-next-routine').count()<=3);
  assert.ok(await routine.getByRole('link',{name:'Quest source ↗'}).first().isVisible());
  assert.equal(await next.locator('.home-next-metric,.home-next-status').count(),0);
  assert.ok(await next.locator('.home-wishlist-progress progress').first().isVisible());
  assert.ok(await next.locator('.home-next-action-detail').first().isVisible());
  const nextQuestId=await routine.locator('.home-next-routine').first().getAttribute('data-quest-id');
  await routine.locator('.home-next-routine').first().getByRole('button',{name:'View quest ↗'}).click();
  assert.ok(await page.locator('#planner-discover').isVisible());
  assert.equal(await page.locator('#planner-suggestions .planner-quest-card:focus').getAttribute('data-quest-id'),nextQuestId);
  await page.locator('#plannersearch').fill('');
  await go('home','overview');
  assert.ok(await next.getByText('Your saved goals, sorted by checklist progress.',{exact:false}).isVisible());
  await page.setViewportSize({width:390,height:844});assert.ok(await next.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await page.setViewportSize({width:1360,height:1100});
  await next.locator('.home-next-project').first().getByRole('button',{name:'View goal ↗'}).click();assert.ok(await page.locator('#unlocks').isVisible());assert.equal(await page.locator('#unlocksearch').inputValue(),'');assert.ok(await page.locator('.unlockcard:focus').count());assert.ok(await page.locator('.unlockcard').count()>1);
  // Actual download -> fresh isolated profile -> restore, with synthetic progress only.
  const expectedProgress=await page.evaluate(stamp=>{
   const badge=window.AQWCBadgeCatalog.find(b=>!b.placeholder&&b.image).id;
   const progress={forge:['weapon:forge'],badges:{[badge]:'tracked'},badgeCapture:{character:'Demo Hero',capturedAt:stamp,ids:[badge],storyGroups:[],ambiguous:0,unknown:0,discovery:{newIds:null,latestIds:[],latestAt:null}},accountProgress:{summary:{section:'summary',capturedAt:stamp,created:'2021-01-01',months:12,purchased:20000,bonus:5000,total:25000},sagas:{section:'sagas',capturedAt:stamp,rows:[{name:'Prologue',state:'colored'},{name:'Shadowfall',state:'unknown'}]},membership:{section:'membership',capturedAt:stamp,rows:[{name:'1 Month',state:'colored',evidence:'threshold'}]},ac:{section:'ac',capturedAt:stamp,rows:[{name:'500 ACs',state:'colored',evidence:'threshold'}]},playtime:{section:'playtime',capturedAt:stamp,rows:[{name:'1 Week',state:'colored',evidence:'threshold'}]}},stackCaps:{'void aura':800},publicInventory:{source:'character-page',character:'Demo Hero',capturedAt:stamp,reportedTotal:1,items:[{name:'ArchPaladin',type:'Class',quantity:null,rank:10}]},theme:'dark'};
   window.AQWCPortableProgress.apply(localStorage,progress);return progress;
  },stamp);
  await page.locator('#backup').evaluate(b=>{b.closest('details').open=true;b.closest('.inventory-advanced').open=true});
  const downloadPromise=page.waitForEvent('download');await page.locator('#backup').click();const download=await downloadPromise;const bytes=fs.readFileSync(await download.path()),portableBackup=JSON.parse(bytes.toString());
  assert.deepEqual(portableBackup.progressV1,expectedProgress);assert.ok(portableBackup.activeSnapshotUid);
  const restored=await browser.newContext({viewport:{width:1360,height:1100}});await restored.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const fresh=await restored.newPage();await fresh.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await fresh.waitForFunction(()=>window.AQWCBadgeHunter&&window.AQWCAccountProgress&&!document.querySelector('#overview').hasAttribute('data-inventory-booting'));
  await fresh.evaluate(()=>localStorage.setItem('fixture-private-consent','keep'));
  const cancel=fresh.waitForEvent('dialog').then(d=>d.dismiss());await fresh.locator('#file').setInputFiles({name:'Portable.json',mimeType:'application/json',buffer:bytes});await cancel;
  await fresh.waitForFunction(()=>document.querySelector('#alert')?.textContent.includes('cancelled'));assert.equal(await fresh.locator('#historylist .historyitem').count(),0);
  const accept=fresh.waitForEvent('dialog').then(d=>d.accept());await fresh.locator('#file').setInputFiles({name:'Portable.json',mimeType:'application/json',buffer:bytes});await accept;
  await fresh.waitForFunction(()=>document.querySelector('#alert')?.textContent.includes('Imported 1 file(s)'));
  await fresh.reload({waitUntil:'domcontentloaded'});await fresh.locator('#dashboard').waitFor({state:'visible'});
  const roundTrip=await fresh.evaluate(()=>Object.fromEntries(Object.entries(window.AQWCPortableProgress.keys).map(([field,key])=>[field,field==='theme'?localStorage.getItem(key):JSON.parse(localStorage.getItem(key))])));
  assert.deepEqual(roundTrip,expectedProgress);assert.equal(await fresh.evaluate(()=>localStorage.getItem('fixture-private-consent')),'keep');assert.equal(await fresh.locator('#historylist .historyitem').count(),2);
  // Cancel a conflicting backup in a populated profile, not just an empty one.
  const localBefore=await fresh.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
  const conflict=structuredClone(portableBackup);conflict.progressV1.theme='light';conflict.progressV1.forge=[];conflict.unlocks=[];
  const secondCancel=fresh.waitForEvent('dialog').then(d=>d.dismiss());
  await fresh.locator('#file').setInputFiles({name:'Conflicting.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(conflict))});await secondCancel;
  await fresh.waitForFunction(()=>document.querySelector('#alert')?.textContent.includes('cancelled'));
  await fresh.reload({waitUntil:'domcontentloaded'});await fresh.locator('#dashboard').waitFor({state:'visible'});
  const afterCancel=await fresh.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(localBefore));
  for(const key of Object.values(await fresh.evaluate(()=>window.AQWCPortableProgress.keys)))assert.equal(afterCancel[key],localBefore[key],key+' changed on cancel');
  assert.equal(await fresh.locator('#historylist .historyitem').count(),2);
  assert.equal(await fresh.evaluate(()=>localStorage.getItem('aqw-companion-unlocks')),localBefore['aqw-companion-unlocks']);
  console.log('PORTABLE_BACKUP_ROUNDTRIP: download, cancel (empty and populated), confirmed restore, reload and seven progress sections passed');
  await restored.close();await context.close();
  // The production Wiki assistant is loaded against an explicit fictional Wiki fixture.
  const wc=await browser.newContext({viewport:{width:1300,height:1050}});const wiki=await wc.newPage();await wiki.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'}):r.abort());
  await wiki.goto('https://aqwwiki.wikidot.com/example-sword');await wiki.setContent('<div id="page-title">Example Sword</div><div id="breadcrumbs"><a href="/items">Items</a> <a href="/swords">Swords</a></div><div id="page-content"><p><strong>Location:</strong> <a href="/museum">Museum</a><br><strong>Price:</strong> 300 AC<br><strong>Sellback:</strong> 75 AC<br><strong>Rarity:</strong> Awesome Rarity<br><strong>Description:</strong> Fictional demonstration item.</p><ul><li>Also see:<ul><li><a href="/related-sword">Related Sword</a></li></ul></li></ul></div>');
  await wiki.evaluate(version=>{const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{...o,mode:'open'})};const data={ok:true,comparison:{synced:true,boost:{all:15},best:{all:{name:'Example Sword',slug:'example-sword',value:15}}},goals:{rows:[]},hub:{recipeCount:1,recipes:[{name:'Example Upgrade',source:'https://aqwwiki.wikidot.com/example-shop',owned:'not-found',ready:1,total:2,required:1,materials:[{name:'Void Aura',missing:20}]}],related:[{name:'Related Sword',slug:'related-sword',kind:'related',state:'not-found'}],loadouts:{all:{percent:15,gear:[{name:'Example Sword',slug:'example-sword',category:'weapons'}]}},spending:[],goalsSynced:true}};globalThis.chrome={runtime:{getManifest:()=>({version}),sendMessage(m,cb){const r=m.type==='wiki-item-assistant'?data:m.type==='wiki-item-lookup'?{ok:true,state:'owned',inventory:1,bank:0,total:1,syncedAt:Date.parse('2026-01-01T12:00:00Z')}:m.type==='hub-note-read'?{ok:true,note:{text:'',priority:'normal'}}:m.type==='goal-status-read'?{ok:true,state:'absent',at:1}:{ok:false};if(cb){cb(r);return}return Promise.resolve(r)}}}},version);
  for(const name of ['companion-theme.js','bridge.js','wishlist-link.js','wiki-materials.js','wiki-items.js'])await wiki.addScriptTag({path:path.join(ext,name)});
  const hub=wiki.locator('#aqwc-item-status');await hub.getByText('Used in recipes (1)').waitFor({timeout:15000});await shot(wiki,'wiki',hub,true);await wc.close();
  metrics.filesBytes=Object.fromEntries(['index.html','css/site.css','data/companion_database.json'].map(p=>[p,fs.statSync(path.join(root,p)).size]));
  console.log('CONSOLIDATION_BASELINE '+JSON.stringify(metrics));
  console.log('Generated all guide screenshots');
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1});
