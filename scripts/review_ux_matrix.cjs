// Isolated desktop/mobile UX review. No real accounts, credentials or external requests.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'review_output','ux-polish');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!p.startsWith(root+path.sep)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
const themes=['companion','dark','light','cas','stars'];
const views={home:['overview'],projects:['unlocks','goals'],planner:['planner','planner-pinned','planner-discover','planner-history'],ultras:['ultras','boss-guides'],builds:['builds','forge'],story:['story'],badges:['badge-hunter'],explore:['discover','boost-finder','collections','database'],inventory:['account-stats','alerts','milestones','inventory','compare','history']};
async function main(){
 fs.mkdirSync(out,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const rows=[],errors=[],guest=[];
 try{
  const context=await browser.newContext({viewport:{width:1360,height:900},deviceScaleFactor:1,serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!document.querySelector('#overview').hasAttribute('data-inventory-booting'),null,{timeout:45000});
  await page.locator('#aqwc-getting-started').waitFor({state:'visible',timeout:45000});
  await page.locator('#aqwc-privacy-notice-close').click();
  const selectTheme=async theme=>{await page.locator('#aqwc-site-theme').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},theme);assert.equal(await page.locator('html').getAttribute('data-aqwc-background'),theme)};
  const capture=async name=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(out,name+'.png'),animations:'disabled'})};
  const dimensions=async()=>page.evaluate(()=>{
   const w=document.documentElement.clientWidth,nav=document.querySelector('.primarynav');
   const r=nav.getBoundingClientRect(),current=[...nav.querySelectorAll('[aria-current="page"]')];
   const navButtons=[...nav.querySelectorAll('button')].filter(e=>e.getClientRects().length);
   return {width:w,documentOverflow:Math.max(0,document.documentElement.scrollWidth-w),navFits:r.left>=-1&&r.right<=w+1&&navButtons.every(e=>{const b=e.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1}),navCount:navButtons.length,navRows:new Set(navButtons.map(e=>Math.round(e.getBoundingClientRect().top))).size,current:current.map(e=>e.dataset.group),subCurrent:[...document.querySelectorAll('.subnav [aria-current="page"]')].map(e=>e.dataset.tab)};
  });
  for(const width of [1360,390]){
   await page.setViewportSize({width,height:width===390?844:900});
   for(const theme of themes){
    await selectTheme(theme);
    const d=await dimensions();assert.ok(d.navFits&&d.navCount===9);assert.equal(d.navRows,width===1360?1:3);assert.deepEqual(d.current,['home']);
    if(theme==='light')assert.ok(await page.locator('#aqwc-start-title').evaluate(e=>getComputedStyle(e).color===getComputedStyle(document.querySelector('#aqwc-getting-started')).color),'Light mode title must use readable card text color');
    assert.ok(await page.locator('#welcome').isHidden(),'Duplicate guest welcome visible');
    assert.equal(await page.locator('.aqwc-start-option:visible').count(),3);
    const fit=await page.locator('#aqwc-getting-started').evaluate(e=>e.scrollWidth<=e.clientWidth+2);assert.ok(fit,theme+' guest '+width);
    guest.push({width,theme,...d});
    await capture('guest-'+theme+'-'+width);
   }
  }
  await selectTheme('companion');
  await page.locator('#aqwc-start-explore').click();assert.ok(await page.locator('#discover.active').isVisible());
  await page.locator('.primarynav [data-group="home"]').click();
  const chooser=page.waitForEvent('filechooser');await page.locator('#aqwc-start-import').click();const file=await chooser;
  const items=[{ID:'demo1',Name:'Void Aura',Type:'Misc',Count:180,Bank:0},{ID:'demo2',Name:'Diamond of Nulgath',Type:'Misc',Count:1000,Bank:0},{ID:'demo3',Name:'Gem of Nulgath',Type:'Misc',Count:75,Bank:1},{ID:'demo4',Name:'Legion Revenant',Type:'Class',Count:1,Bank:0},{ID:'demo5',Name:'ArchPaladin',Type:'Class',Count:1,Bank:0}];
  await file.setFiles({name:'Synthetic_UX_Inventory.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({items:items.map((x,i)=>({...x,ID:String(900000000+i)})),reportedTotal:items.length,exportedAt:'2026-01-01T12:00:00Z'}))});
  await page.locator('#dashboard').waitFor({state:'visible',timeout:45000});await page.locator('#aqwc-tour').waitFor({state:'visible'});await page.keyboard.press('Escape');
  assert.ok(await page.locator('#aqwc-getting-started').isHidden());
  // Navigate using the app's existing controls. Internal views use the corresponding
  // real button handler even when the subtab is hidden; no claim of a visible route.
  const go=async(group,tab)=>{
   const primary=page.locator('.primarynav [data-group="'+group+'"]');await primary.click();
   if(tab!=='overview'&&!await page.locator('#'+tab+'.active').count()){
    const sub=page.locator('.subnav [data-tab="'+tab+'"]');
    if(await sub.isVisible())await sub.click();else await sub.evaluate(e=>e.click());
   }
   await page.locator('#'+tab+'.active').waitFor({state:'visible',timeout:20000});
  };
  for(const width of [1360,390]){
   await page.setViewportSize({width,height:width===390?844:900});
   for(const theme of themes){
    await selectTheme(theme);
    for(const [group,tabs] of Object.entries(views))for(const tab of tabs){
     await go(group,tab);
     const d=await dimensions();assert.ok(d.navFits&&d.navCount===9,group+' '+theme+' '+width);
     assert.equal(d.navRows,width===1360?1:3);assert.deepEqual(d.current,[group]);assert.deepEqual(d.subCurrent,tab==='overview'?[]:[tab]);
     rows.push({group,tab,theme,...d});
     if(theme==='companion')await capture(tab+'-'+width);
    }
   }
  }
  await require('../tests/class-decisions.browser.cjs')(page,selectTheme,capture);
  const report={scope:'Synthetic inventory; external requests blocked; 1360/390 viewport widths, not physical device. Hidden/internal views invoked through existing handlers. Whole-page horizontal overflow is a release regression; intentional internal scroll regions are not certified.',guest,rows,errors};
  fs.writeFileSync(path.join(out,'matrix.json'),JSON.stringify(report,null,2)+'\n');
  console.log('UX_MATRIX '+JSON.stringify({guest:guest.length,views:rows.length,overflow:rows.filter(r=>r.documentOverflow>2).map(r=>[r.tab,r.theme,r.width,r.documentOverflow]),errors}));
  assert.deepEqual(errors,[],'Unhandled browser errors');
  assert.deepEqual([...guest,...rows].filter(r=>r.documentOverflow>2),[],'Unexpected horizontal page overflow');
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1});
