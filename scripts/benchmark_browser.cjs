"use strict";
// Synthetic browser benchmark. Never imports a real account or contacts external services.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const os=require("node:os");
const {performance}=require("node:perf_hooks");
const {execFileSync}=require("node:child_process");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".jpg":"image/jpeg",".woff2":"font/woff2"};
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,"http://localhost");
  const p=path.resolve(root,"."+decodeURIComponent(url.pathname==="/" ? "/index.html":url.pathname));
  if(!p.startsWith(root+path.sep)||!fs.statSync(p).isFile())return res.writeHead(404).end();
  res.setHeader("Content-Type",mime[path.extname(p)]||"application/octet-stream");
  fs.createReadStream(p).pipe(res);
 }catch{return res.writeHead(404).end()}
});
function fixture(size){
 return Array.from({length:size},(_,i)=>({ID:String(900000000+i),Name:"Synthetic benchmark item "+i,Type:i%11===0?"Sword":i%7===0?"Class":"Item",Count:i%11===0||i%7===0?1:1+i%100,Bank:i%3===0?1:0}));
}
const round=n=>Math.round(n);
const elapsed=t=>round(performance.now()-t);
function median(values){const a=[...values].sort((a,b)=>a-b);return a[Math.floor(a.length/2)]}
async function runSample(browser,origin,size,viewport){
 const context=await browser.newContext({viewport,deviceScaleFactor:1,acceptDownloads:true,serviceWorkers:"block"});
 const errors=[];
 try{
  await context.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(60000);
  let t=performance.now();
  await page.goto(origin+"/",{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForFunction(()=>document.querySelector("#overview")&&!document.querySelector("#overview").hasAttribute("data-inventory-booting"),null,{timeout:60000});
  await page.locator("#aqwc-getting-started").waitFor({state:"visible"});
  const guestReadyMs=elapsed(t);
  const items=fixture(size);
  const file={name:"Synthetic_Benchmark.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({items,reportedTotal:size,exportedAt:"2026-01-01T12:00:00Z"}))};
  t=performance.now();
  await page.locator("#file").setInputFiles(file);
  await page.waitForFunction(()=>/Imported 1 file\(s\)|Import error:/.test(document.querySelector("#alert")?.textContent||""),null,{timeout:60000});
  assert.match(await page.locator("#alert").textContent(),/Imported 1 file\(s\)/);
  await page.locator("#dashboard").waitFor({state:"visible"});
  const importReadyMs=elapsed(t);
  const count=async selector=>Number((await page.locator(selector).textContent()).replace(/[^0-9]/g,""));
  async function verifyCounts(){
   assert.equal(await count("#s-total"),size);
   assert.equal(await count("#s-bank"),items.filter(i=>i.Bank===1).length);
   assert.equal(await count("#s-out"),items.filter(i=>i.Bank===0).length);
   assert.equal(await page.locator("#historylist .historyitem").count(),1);
   assert.equal(await page.locator("#historylist .historyitem button").textContent(),"✓ Active");
  }
  await verifyCounts();
  // Dismiss the first-import tour outside the measured interval.
  if(await page.locator('#aqwc-tour').isVisible()){await page.keyboard.press('Escape');await page.locator('#aqwc-tour').waitFor({state:'hidden'})}
  t=performance.now();
  await page.reload({waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForFunction(()=>document.querySelector("#overview")&&!document.querySelector("#overview").hasAttribute("data-inventory-booting"),null,{timeout:60000});
  await page.locator("#dashboard").waitFor({state:"visible"});
  const reloadReadyMs=elapsed(t);
  await verifyCounts();
  if(await page.locator('#aqwc-tour').isVisible()){await page.keyboard.press('Escape');await page.locator('#aqwc-tour').waitFor({state:'hidden'})}
  // Verify actual persisted IDs, quantities and locations through the public backup output.
  await page.locator("#backup").evaluate(b=>{b.closest("details").open=true;b.closest(".inventory-advanced").open=true});
  const downloadPromise=page.waitForEvent("download");
  await page.locator("#backup").click();
  const download=await downloadPromise;
  const backup=JSON.parse(fs.readFileSync(await download.path(),"utf8"));
  assert.equal(backup.snapshots.length,1);
  assert.equal(backup.activeSnapshotUid,backup.snapshots[0].uid);
  const project=rows=>rows.map(({ID,Name,Type,Count,Bank})=>({ID:String(ID),Name,Type,Count:Number(Count),Bank:Number(Bank)})).sort((a,b)=>a.ID.localeCompare(b.ID));
  assert.deepEqual(project(backup.snapshots[0].items),project(items));
  assert.deepEqual(errors,[],"Unexpected JavaScript page errors");
  return {guestReadyMs,importReadyMs,reloadReadyMs,fixtureBytes:file.buffer.length};
 }finally{await context.close()}
}
async function main(){
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  const origin="http://127.0.0.1:"+server.address().port;
  const results=[];
  for(const viewport of [{width:1360,height:900},{width:390,height:844}]){
   for(const size of [400,1800]){
    const samples=[];
    for(let i=0;i<3;i++){const sample=await runSample(browser,origin,size,viewport);samples.push(sample);console.log(JSON.stringify({viewport,size,sample:i+1,...sample}));}
    results.push({viewport,size,samples,medianMs:Object.fromEntries(["guestReadyMs","importReadyMs","reloadReadyMs"].map(k=>[k,median(samples.map(s=>s[k]))]))});
   }
  }
  const result={commit:execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim(),node:process.version,chromium:browser.version(),platform:os.platform(),arch:os.arch(),cpus:os.cpus().length,fixture:"synthetic, no real account; 3 isolated contexts per size/viewport, shared Chromium process; local HTTP only, routing disables HTTP cache; wall-clock UI readiness; timings not pass/fail thresholds",results};
  const dest=path.join(root,"artifacts","browser-performance.json");
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(result,null,2)+"\n");
  console.log("BROWSER_PERFORMANCE "+JSON.stringify(result));
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
