const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const manifest=JSON.parse(read('extension/manifest.json'));
assert.equal(manifest.manifest_version,3);
assert.deepEqual(manifest.content_scripts[0].matches,['https://cptmundo.github.io/AQW-Companion/extension-connect.html']);
assert.deepEqual(manifest.permissions,['storage','activeTab','scripting']);assert.equal(manifest.background.service_worker,'worker.js');assert.deepEqual(manifest.content_scripts[1].matches,['https://cptmundo.github.io/AQW-Companion/','https://cptmundo.github.io/AQW-Companion/index.html']);assert.equal(manifest.host_permissions,undefined);
const origin='https://cptmundo.github.io', pathname='/AQW-Companion/extension-connect.html';
const sent=[],listeners={};const win={addEventListener(k,f){listeners[k]=f},postMessage(msg,target){sent.push({msg,target})}};
const ctx={window:win,location:{origin,pathname},chrome:{runtime:{getManifest:()=>manifest}}};
vm.runInNewContext(read('extension/bridge.js'),ctx);
const ping={channel:'aqwc-foundation',type:'ping',nonce:'a'.repeat(32)};
listeners.message({source:win,origin:'https://example.org',data:ping});assert.equal(sent.length,0);
listeners.message({source:{},origin,data:ping});assert.equal(sent.length,0);
listeners.message({source:win,origin,data:{...ping,type:'inventory'}});assert.equal(sent.length,0);
listeners.message({source:win,origin,data:{...ping,nonce:'bad'}});assert.equal(sent.length,0);
listeners.message({source:win,origin,data:ping});assert.equal(sent.length,1);assert.equal(sent[0].msg.type,'pong');assert.equal(sent[0].msg.nonce,ping.nonce);assert.equal(sent[0].target,origin);
let inserted=[];const doc={getElementById:id=>id==='aqwc-foundation-badge'?inserted[0]:id==='page-title'||id==='page-content'?{}:null,createElement:()=>({style:{}}),body:{prepend:x=>inserted.push(x)}};
const wiki={document:doc,window:win,location:{origin:'https://aqwwiki.wikidot.com',pathname:'/necrotic-sword-of-doom'},chrome:ctx.chrome};
vm.runInNewContext(read('extension/bridge.js'),wiki);vm.runInNewContext(read('extension/bridge.js'),wiki);
assert.equal(inserted.length,1);assert.equal(inserted[0].href,origin+pathname);
vm.runInNewContext(read('extension/bridge.js'),{...wiki,document:{...doc,getElementById:()=>null,createElement:()=>{throw Error('Error page must remain untouched')}}});
const status={dataset:{},textContent:''},button={addEventListener(k,f){this[k]=f}};let nextTimer,posted;
const pageWindow={addEventListener(k,f){this[k]=f},postMessage(msg,target){posted={msg,target}}};
vm.runInNewContext(read('extension-connect.js'),{window:pageWindow,location:{origin},document:{getElementById:id=>id==='connection-status'?status:button},crypto:{getRandomValues:a=>a.fill(7)},setTimeout:f=>{nextTimer=f;return 1},clearTimeout:()=>{nextTimer=null}});
button.click();assert.equal(status.dataset.state,'checking');assert.equal(posted.target,origin);
pageWindow.message({source:pageWindow,origin,data:{...posted.msg,type:'pong',nonce:'bad',version:'0.1.0'}});assert.equal(status.dataset.state,'checking');
pageWindow.message({source:pageWindow,origin,data:{...posted.msg,type:'pong',version:'0.1.0'}});assert.equal(status.dataset.state,'connected');
button.click();nextTimer();assert.equal(status.dataset.state,'missing');
assert.ok(read('extension/quick-start.html').includes('https://cptmundo.github.io/AQW-Companion/extension-connect.html'));
console.log('Extension foundation: scope, handshake, wiki badge, timeout and navigation passed.');

(async()=>{
 const stored={},chromeMock={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async set(obj){Object.assign(stored,obj)},async get(k){return {[k]:stored[k]}},async remove(k){delete stored[k]}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,cleanSnapshot})',{chrome:chromeMock,URL,TextEncoder});
 const row={ID:'1',Name:'Void Aura',Type:'Item',Count:750,Bank:1,secret:'must not persist'};
 const snap={exportedAt:'2026-11-24',items:[row]};
 const main={url:origin+'/AQW-Companion/',frameId:0},popup={url:'chrome-extension://test/popup.html'};
 assert.equal((await api.handle({type:'sync-inventory',snapshot:snap},{url:'https://aqwwiki.wikidot.com/x',frameId:0})).ok,false);
 assert.equal((await api.handle({type:'sync-inventory',snapshot:snap},{...main,frameId:1})).ok,false);
 assert.equal((await api.handle({type:'sync-inventory',snapshot:snap},{url:origin+'/other/',frameId:0})).ok,false);
 assert.equal((await api.handle({type:'sync-inventory',snapshot:snap},main)).count,1);
 assert.equal(stored['aqwc-inventory-v1'].items[0].secret,undefined);
 assert.equal(stored['aqwc-inventory-v1'].items[0].Count,750);
 assert.throws(()=>api.cleanSnapshot({exportedAt:'x',items:[{...row,Count:-1}]}));
 assert.throws(()=>api.cleanSnapshot({exportedAt:'x',items:Array(20001).fill(row)}));
 assert.equal((await api.handle({type:'inventory-summary'},main)).ok,false);
 assert.equal((await api.handle({type:'inventory-summary'},popup)).count,1);
 assert.equal((await api.handle({type:'clear-inventory'},popup)).ok,true);
 assert.equal((await api.handle({type:'inventory-summary'},popup)).count,null);
 const mainHtml=read('index.html');assert.ok(mainHtml.includes('id="aqwc-sync-inventory"'));assert.ok(mainHtml.includes("items:items.map(x=>({ID:x.ID,Name:x.Name,Type:x.Type,Count:x.Count,Bank:x.Bank}))"));
 assert.ok(read('extension/sync.js').includes('if(!event.isTrusted||pending)return'));
 console.log('Inventory sync: scope, sanitized snapshot, storage, summary and clear passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

(async()=>{
 const stored={},chromeMock={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async get(k){return {[k]:stored[k]}}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,matchWikiItem})',{chrome:chromeMock,URL,TextEncoder});
 const row=(ID,Name,Type,Count,Bank)=>({ID,Name,Type,Count,Bank});
 const snap={items:[row('1','Void Aura','Item',750,1),row('1','Void Aura','Item',25,0),row('2','Necrotic Sword of Doom','Sword',1,0),row('3','StoneCrusher','Class',1,0),row('4','Same Name','Sword',1,0),row('5','Same Name','Sword',1,1)],syncedAt:'2026-11-24',exportedAt:'2026-11-24'};
 const match=(name,category)=>api.matchWikiItem(snap,{name,category});
 assert.equal(match('Void Aura','misc-items').total,775);assert.equal(match('Void Aura','misc-items').bank,750);assert.equal(match('Void Aura','misc-items').inventory,25);
 assert.equal(match('Necrotic Sword of Doom (Sword)','swords').state,'owned');
 assert.equal(match('StoneCrusher (Merge)','classes').state,'ambiguous');
 assert.equal(match('Same Name','swords').state,'ambiguous');
 assert.equal(match('Unknown','swords').state,'not-found');
 assert.equal(match('Void Aura','shops').state,'unsupported');
 assert.equal(match('Void Aura','swords').state,'ambiguous');
 assert.equal(api.matchWikiItem(undefined,{name:'Void Aura',category:'misc-items'}).state,'unsynced');
 const msg={type:'wiki-item-lookup',query:{name:'Void Aura',category:'misc-items'}};
 stored['aqwc-inventory-v1']=snap;
 assert.equal((await api.handle(msg,{url:'https://evil.example/void-aura',frameId:0})).ok,false);
 assert.equal((await api.handle(msg,{url:'https://aqwwiki.wikidot.com/void-aura',frameId:1})).ok,false);
 const result=await api.handle(msg,{url:'https://aqwwiki.wikidot.com/void-aura',frameId:0});
 assert.equal(result.total,775);assert.equal(result.items,undefined);
 const runWiki=(crumbs,body='Sellback: 0 AC; Description: item',response=result,name='Void Aura',tags=[])=>{
  let request,inserted,closed;
  function el(){return {style:{},children:[],addEventListener(){},setAttribute(){},querySelectorAll(){return []},querySelector(){return null},replaceChildren(...x){this.children=x},append(...x){this.children.push(...x)},attachShadow({mode}){closed=mode;return el()}}}
  const title={textContent:name,insertAdjacentElement(_,host){inserted=host}},content={textContent:body},crumb=crumbs===null?null:{querySelectorAll(){return crumbs.map(x=>typeof x==='string'?{href:'https://aqwwiki.wikidot.com/'+x}:{href:'https://aqwwiki.wikidot.com/'+x.slug,textContent:x.label})}};
  const doc={getElementById:id=>({'page-title':title,'page-content':content,'breadcrumbs':crumb}[id]||null),createElement:el,querySelectorAll:()=>tags.map(textContent=>({textContent}))};
  const context={URL,URLSearchParams,location:{origin:'https://aqwwiki.wikidot.com',pathname:'/void-aura',href:'https://aqwwiki.wikidot.com/void-aura'},document:doc,window:{addEventListener(){}},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},chrome:{runtime:{sendMessage(m,cb){if(m.type==='hub-note-read')return Promise.resolve({ok:false});if(m.type==='goal-status-read')return Promise.resolve({ok:true,state:'unknown'});if(m.type==='wiki-item-assistant')return Promise.resolve({ok:false});request=m;cb(response)}}}};
  vm.runInNewContext(read('extension/wishlist-link.js'),context);vm.runInNewContext(read('extension/wiki-items.js'),context);
  return {request,inserted,closed};
 };
 assert.ok(runWiki(['items','misc-items']).inserted);
 assert.equal(runWiki(['items','misc-items']).closed,'closed');
 assert.equal(runWiki(['world','shops']).request,undefined);
 assert.equal(runWiki(['items','weapons'],'List of swords').request,undefined);
 assert.equal(runWiki(['items','swords'],'Void Aura usually refers to:').request,undefined);
 assert.ok(runWiki(['items','misc-items'],'Sellback: 0 AC; Description: item',{ok:true,state:'unsupported'}).inserted);
 assert.ok(runWiki(['items','misc-items'],'Sellback: 0 AC; Description: item',{ok:false}).inserted);
 assert.equal(runWiki(null,'Sellback: 0 AC\nType: Item\nDescription: Material').request.query.category,'misc-items');
 assert.equal(runWiki(null,'Sellback: 0 AC\nBase Damage: 27-33\nDescription: Sword',result,'Necrotic Sword of Doom (Sword)').request.query.category,'swords');
 assert.equal(runWiki([{slug:'items',label:'Items'},{slug:'category-alias',label:'Misc. Items'}]).request.query.category,'misc-items');
 assert.equal(runWiki(null,'Sellback: 0 AC\nDescription: Gear',result,'Sword',['sword']).request.query.category,'swords');
 assert.equal(runWiki(['world','shops'],'Sellback: 0 AC\nType: Item\nDescription: Shop').request,undefined);
 assert.equal(runWiki(null,'Sellback: 0 AC\nDescription: Unknown').inserted,undefined);
 assert.equal(runWiki(null,'Sellback: 0 AC\nDescription: Unknown').request,undefined);
 assert.equal(runWiki(['items','houses'],'Sellback: 0 AC; Description: House',result,'Astral Beach Tent (AC)').inserted,undefined);
 assert.match(manifest.version,/^\d+\.\d+\.\d+$/);assert.equal(manifest.name,'AQW Companion');assert.equal(manifest.action.default_title,'AQW Companion');assert.ok(read('extension/popup.html').includes('<h1>AQW Companion</h1>'));assert.ok(!read('extension/popup.html').includes('AQW Wiki Companion'));assert.ok(!read('extension/quick-start.html').includes('AQW Wiki Companion'));assert.equal(manifest.content_scripts.length,4);assert.equal(manifest.content_scripts[2].run_at,'document_end');assert.equal(manifest.content_scripts[3].run_at,'document_start');assert.deepEqual(manifest.content_scripts[3].js,['wiki-first-paint.js']);assert.deepEqual(manifest.content_scripts[3].matches,['https://aqwwiki.wikidot.com/*']);assert.deepEqual(manifest.content_scripts[2].matches,['https://aqwwiki.wikidot.com/*']);assert.deepEqual(manifest.content_scripts[2].js,['companion-theme.js','wiki-theme.js','bridge.js','wishlist-link.js','wiki-materials.js','wiki-list-ownership.js','wiki-items.js','wiki-collections.js','wiki-quest-shop.js','wiki-directory.js','wiki-boosts.js','wiki-navigation.js']);
 console.log('Wiki item lookup: quantities, category scope, variant ambiguity, sender checks and DOM injection passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

const wishlistContext={URLSearchParams};vm.runInNewContext(read('extension/wishlist-link.js'),wishlistContext);
const wl=wishlistContext.AQWCWikiWishlist;
const item={name:'Necrotic Sword of Doom (Sword)',slug:'necrotic-sword-of-doom-sword',category:'swords'};
const link=wl.build(item);assert.ok(link.startsWith('https://cptmundo.github.io/AQW-Companion/#aqwc-wishlist?'));
assert.equal(wl.parse(new URL(link).hash).name,item.name);
assert.equal(wl.target(item).name,'Necrotic Sword of Doom');assert.equal(wl.target(item).type,'Sword');
assert.equal(wl.target({...item,name:'StoneCrusher (Merge)',category:'classes'}).variant,true);
assert.equal(wl.target({...item,name:'Void Aura',category:'misc-items'}).type,'Item');
assert.equal(wl.build({...item,slug:'https://example.com'}),null);
assert.equal(wl.build({...item,category:'shops'}),null);
assert.equal(wl.parse('#aqwc-wishlist?name=x&name=y&slug=a&category=swords'),null);
assert.equal(wl.parse('#aqwc-wishlist?name=x&slug=a&category=swords&extra=1'),null);
assert.equal(wl.parse('#other'),null);
assert.ok(read('extension/wiki-items.js').includes("link.textContent='+ Add to Wishlist'"));
const site=read('index.html'),review=site.slice(site.indexOf('function showWikiWishlistReview(){'),site.indexOf('async function init(){'));
assert.ok(review.includes('add.onclick=()=>{'));assert.ok(review.includes('addProjectByName(name,target.type);clear()'));assert.ok(review.includes('if(target.variant)'));assert.ok(review.includes('loadUnlocks();'));
assert.ok(site.includes('extension/wishlist-link.js?v=126'));assert.ok(site.includes('showWikiWishlistReview();window.addEventListener'));
assert.ok(read('js/umami-analytics.js').includes("url:'/AQW-Companion/'"));
console.log('Wiki Wishlist: scoped links, category suffixes, variant guard and explicit confirmation checked.');

(async()=>{
 const origin='https://aqwwiki.wikidot.com',ctx={URL};
 vm.runInNewContext(read('extension/wiki-materials.js'),ctx);
 const api=ctx.AQWCWikiMaterials;
 const row=(name,slug,count)=>({tagName:'LI',textContent:name+' x'+count,querySelector:()=>null,querySelectorAll:()=>[{href:origin+'/'+slug,textContent:name}]});
 const group=rows=>({tagName:'UL',children:rows,textContent:rows.map(r=>r.textContent).join(' ')});
 const marker=rows=>{const ul=group(rows);return {tagName:'LI',childNodes:[{nodeType:3,textContent:'Merge the following:'},{nodeType:1,tagName:'UL',textContent:ul.textContent}],children:[ul]}};
 const blocks=[marker([row("Necrotic Sword's Blade",'necrotic-sword-s-blade',1),row('Void Aura','void-aura',800)]),marker([row('Dual Necrotic Swords of Doom','dual-necrotic-swords-of-doom',1)])];
 const parsed=api.parse({querySelectorAll:()=>blocks},origin);
 assert.equal(parsed.groups.length,2);assert.equal(parsed.groups[0][1].target,800);assert.equal(parsed.groups[1].length,1);
 assert.equal(api.parse({querySelectorAll:()=>[marker([row('Void Aura','void-aura','7,500')])]},origin).groups[0][0].target,7500);
 assert.equal(api.parse({querySelectorAll:()=>[marker([row('Bad','bad','1 or 2')])]},origin).incomplete,true);
 assert.equal(api.parse({querySelectorAll:()=>[marker([row('A','a',1),row('A','a',2)])]},origin).groups.length,0);
 assert.equal(api.parse({querySelectorAll:()=>[]},origin).groups.length,0);
 const req=(name,slug,target)=>({name,slug,target});
 const ms=new Map([['Parent',{state:'owned',itemId:'p',total:1}],['Aura',{state:'owned',itemId:'a',total:5}],['Aura (Item)',{state:'owned',itemId:'a',total:5}],['Other',{state:'not-found'}],['Unknown',{state:'ambiguous'}]]);
 const selections=new Map([['0.0',{choice:0,groups:[[req('Aura (Item)','aura-item',3),req('Other','other',1)]]}],['0.0.1',{choice:0,groups:[[req('Parent','parent',1)]]}]]);
 const planned=api.plan([req('Parent','parent',3),req('Aura','aura',4)],selections,ms,'root');
 assert.equal(planned.root[0].missing,2);assert.equal(planned.root[1].allocated,4);
 assert.equal(planned.root[0].children[0].target,6);assert.equal(planned.root[0].children[0].allocated,1);
 assert.equal(planned.root[0].children[1].children[0].reason,'Circular dependency');
 assert.equal(api.plan([req('Aura','aura',5)],new Map(),ms,'root',1).root[0].allocated,5);
 assert.equal(api.plan([req('Unknown','unknown',1)],new Map(),ms,'root').root[0].allocated,null);
 assert.equal(api.plan([req('Parent','parent',1)],selections,ms,'root').root[0].children.length,0);
 assert.equal(api.plan([req('Parent','parent',3)],new Map([['0.0',{choice:-1,groups:[[req('Aura','aura',3)],[req('Other','other',1)]]}]]),ms,'root').root[0].children.length,0);

 const stored={items:[{ID:'1',Name:'Void Aura',Type:'Item',Count:12,Bank:0},{ID:'1',Name:'Void Aura',Type:'Item',Count:8,Bank:1},{ID:'2',Name:'Necrotic Sword of Doom',Type:'Sword',Count:1,Bank:0},{ID:'3',Name:'Same',Type:'Item',Count:1,Bank:0},{ID:'4',Name:'Same',Type:'Sword',Count:1,Bank:1}],syncedAt:'2026-11-24'};
 const chromeMock={runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:stored}}}}};
 const worker=vm.runInNewContext(read('extension/worker.js')+'\n({matchWikiMaterial,handle})',{chrome:chromeMock,URL,TextEncoder});
 assert.equal(worker.matchWikiMaterial(stored,'Void Aura').total,20);
 assert.equal(worker.matchWikiMaterial(stored,'Void Aura').bank,8);
 assert.equal(worker.matchWikiMaterial(stored,'Necrotic Sword of Doom (Sword)').total,1);
 assert.equal(worker.matchWikiMaterial(stored,'Same').state,'ambiguous');
 assert.equal(worker.matchWikiMaterial(stored,'Same (Sword)').total,1);
 assert.equal(worker.matchWikiMaterial(stored,'Void Aura (Sword)').state,'ambiguous');
 assert.equal(worker.matchWikiMaterial({items:[{ID:'9',Name:'Example Axe',Type:'Weapon',Count:1,Bank:0}]},'Example Axe (Axe)').total,1);
 assert.equal(worker.matchWikiMaterial(stored,'Absent').state,'not-found');
 assert.equal(worker.matchWikiMaterial(null,'Void Aura').state,'unsynced');
 const msg={type:'wiki-material-lookup',names:['Void Aura','Absent']},sender={url:origin+'/necrotic-sword-of-doom-sword',frameId:0};
 const response=await worker.handle(msg,sender);assert.equal(response.matches[0].total,20);assert.equal(response.matches[0].itemId,'1');assert.equal(response.matches[1].state,'not-found');assert.equal(response.items,undefined);
 assert.equal((await worker.handle(msg,{...sender,frameId:1})).ok,false);
 assert.equal((await worker.handle(msg,{url:'https://example.org/item',frameId:0})).ok,false);
 assert.equal((await worker.handle({...msg,names:Array(81).fill('x')},sender)).ok,false);
 assert.ok(read('extension/wiki-items.js').includes('api?.render(card,content,location.origin,(hint,plan)=>'));
 console.log('Direct material progress: separate merge lists, strict counts, bounded local lookup and ambiguity passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

(async()=>{
 const accountOrigin='https://account.aq.com',rows=Array.from({length:101},(_,i)=>({ID:i+1,Name:'Item '+i,Type:'Item',Count:1,Bank:i%2,Added:'2026-11-24',secret:'not copied'}));
 let calls=[];
 const ctx={URL,AbortSignal,location:{origin:accountOrigin,pathname:'/AQW/Inventory'},performance:{getEntriesByType:()=>[{name:accountOrigin+'/AQW/InventoryData?filter=ignored'}]},setTimeout:f=>f(),fetch:async (url,opts)=>{const u=new URL(url);calls.push(u);assert.equal(opts.method,'GET');assert.equal(opts.credentials,'same-origin');assert.equal(u.searchParams.has('filter'),false);return {ok:true,json:async()=>({data:rows.slice(Number(u.searchParams.get('skip')),Number(u.searchParams.get('skip'))+Number(u.searchParams.get('take'))),totalCount:101})}}};
 const capture=vm.runInNewContext(read('extension/account-capture.js')+'\ncaptureAccountInventory',ctx);
 const snap=await capture();assert.equal(snap.items.length,101);assert.equal(calls.length,2);assert.equal(snap.items[0].secret,undefined);assert.equal(snap.items[0].Added,'2026-11-24');
 ctx.location.pathname='/AQW/Account';await assert.rejects(capture(),/Inventory tab/);ctx.location.pathname='/AQW/Inventory';
 ctx.fetch=async()=>({ok:true,json:async()=>({data:rows.slice(0,1),totalCount:101})});await assert.rejects(capture(),/Incomplete/);
 ctx.performance.getEntriesByType=()=>[{name:'https://example.com/InventoryData'}];await assert.rejects(capture(),/endpoint/);
 const injectedError=await capture(null,'test-job');assert.match(injectedError.captureError,/endpoint/);assert.equal(injectedError.items,undefined);
 ctx.performance.getEntriesByType=()=>[{name:accountOrigin+'/AQW/InventoryData'}];ctx.chrome={runtime:{sendMessage(){throw Error('Extension context invalidated.')}}};ctx.fetch=async(url)=>{const u=new URL(url);return {ok:true,json:async()=>({data:rows.slice(Number(u.searchParams.get('skip')),Number(u.searchParams.get('skip'))+Number(u.searchParams.get('take'))),totalCount:101})}};assert.equal((await capture(null,'test-job')).items.length,101);
 const stored={},chromeMock={runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:stored[k]}},async set(x){Object.assign(stored,x)},async remove(k){delete stored[k]}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,cleanAccountSnapshot})',{chrome:chromeMock,URL,TextEncoder,crypto:{randomUUID:()=>'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'}});
 const popup={url:'chrome-extension://test/popup.html'},main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0},wiki={url:'https://aqwwiki.wikidot.com/item',frameId:0};
 assert.throws(()=>api.cleanAccountSnapshot({...snap,reportedTotal:100}));
 assert.equal((await api.handle({type:'account-stage',snapshot:snap},wiki)).ok,false);
 assert.equal((await api.handle({type:'account-stage',snapshot:snap},{url:'https://account.aq.com/AQW/Account',frameId:0})).ok,false);
 assert.equal((await api.handle({type:'account-stage',snapshot:snap},{url:'https://account.aq.com/AQW/Inventory',frameId:1})).ok,false);
 assert.equal((await api.handle({type:'account-stage',snapshot:snap},{url:'https://account.aq.com/AQW/Inventory',frameId:0})).count,101);
 assert.equal((await api.handle({type:'account-stage-read'},{url:'https://account.aq.com/AQW/Inventory',frameId:0})).ok,false);
 assert.equal((await api.handle({type:'account-stage',snapshot:snap},popup)).count,101);
 assert.equal(stored['aqwc-inventory-v1'],undefined);
 assert.equal((await api.handle({type:'account-stage-read'},wiki)).ok,false);
 const pending=await api.handle({type:'account-stage-read'},main);assert.equal(pending.snapshot.items.length,101);
 assert.equal((await api.handle({type:'account-stage-commit',id:'wrong'},main)).ok,false);
 assert.equal((await api.handle({type:'account-stage-commit',id:pending.id},main)).ok,true);
 assert.equal(stored['aqwc-inventory-v1'].items.length,101);assert.equal(stored['aqwc-account-stage-v1'],undefined);
 const html=read('index.html');assert.ok(html.includes('const saved=await importFile(file);'));assert.ok(html.includes("type:'imported',nonce,id:stageId"));assert.ok(html.includes("if(!confirm('Import '"));assert.ok(read('extension/account-bridge.js').includes('if(e.isTrusted)gesture=Date.now()'));
 assert.equal(manifest.host_permissions,undefined);assert.deepEqual(manifest.content_scripts[1].js,['sync.js','account-bridge.js','mini-tracker.js','wishlist-queue.js','badge-bridge.js','unified-sync.js','theme-sync.js']);
 console.log('Account import: pagination, completeness, scope, allowlisted fields, staging and commit checked.');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 const stored={},chromeMock={runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:stored[k]}},async set(x){Object.assign(stored,x)}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle})',{chrome:chromeMock,URL,TextEncoder,crypto:{randomUUID:()=>'test-id'}});
 const wiki={url:'https://aqwwiki.wikidot.com/void-aura',frameId:0},main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0};
 const item={name:'Void Aura',slug:'void-aura',category:'misc-items',secret:'ignored'},msg={type:'wishlist-queue-add',item};
 assert.equal((await api.handle(msg,main)).ok,false);
 assert.equal((await api.handle({...msg,item:{...item,slug:'other'}},wiki)).ok,false);
 const [first,second]=await Promise.all([api.handle(msg,wiki),api.handle(msg,wiki)]);assert.ok(first.ok&&second.ok);assert.equal(second.already,true);
 assert.equal((await api.handle({type:'wishlist-queue-read'},wiki)).ok,false);
 const queue=await api.handle({type:'wishlist-queue-read'},main);assert.equal(queue.entries.length,1);assert.equal(queue.entries[0].item.secret,undefined);
 assert.equal((await api.handle({type:'wishlist-queue-ack',ids:['test-id']},wiki)).ok,false);
 assert.equal((await api.handle({type:'wishlist-queue-ack',ids:['test-id']},main)).ok,true);assert.equal((await api.handle({type:'wishlist-queue-read'},main)).entries.length,0);
 const html=read('index.html'),section=html.slice(html.indexOf('function initWikiWishlistQueue'),html.indexOf('function initAccountInventoryImport'));
 assert.ok(section.includes('localStorage.setItem(key,JSON.stringify(latest))'));assert.ok(!section.includes('confirm('));assert.ok(!section.includes('selectTab('));
 const js=read('extension/wiki-items.js');assert.ok(js.includes("type:'wishlist-queue-add'"));assert.ok(!js.includes("link.target='_blank'"));
 console.log('One-click Wishlist queue: scoped sender, duplicate suppression, persistence acknowledgement and no navigation.');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.deepEqual(manifest.optional_host_permissions,['https://account.aq.com/*']);
const header129=read('index.html').split('</header>')[0];
for(const id of ['aqwc-account-import','aqwc-sync-inventory','aqwc-sync-status','aqwc-account-status','file','backup','clear'])assert.equal((header129.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert.ok(header129.includes('Inventory tools'));assert.ok(header129.includes('Import JSON / Restore backup'));
const accountPage129=read('extension/account-page.js');assert.ok(accountPage129.includes('if(!e.isTrusted||button.disabled)return'));assert.ok(accountPage129.includes("type:'account-stage',snapshot"));
assert.ok(read('extension/account-permission.js').includes("matches=['https://account.aq.com/AQW/Inventory*']"));
assert.ok(read('extension/account-permission.js').includes('chrome.permissions.request'));assert.ok(read('extension/account-permission.js').includes('chrome.permissions.remove'));
console.log('Inventory UX: header actions, optional permission, exact-page export scope and fallback checks passed.');

const header130=read('index.html').split('</header>')[0],css130=read('css/site.css');
assert.ok(header130.includes('role="group" aria-label="Inventory tools"'));
assert.ok(!header130.includes('<details class="inventory-tools"'));
assert.ok(css130.includes('contain:inline-size'));assert.ok(css130.includes('margin-left:auto'));
assert.ok(read('extension/account-page.js').includes("grid.parentElement.insertBefore(host,grid)"));
assert.ok(read('extension/account-permission.js').includes('Button not detected after injection.'));
assert.ok(read('extension/popup.html').includes('id="repair-account-button"'));
assert.ok(read('extension/worker.js').includes('chrome.tabs?.onUpdated?.addListener'));
console.log('Stable header strip and Account Manager injection diagnostics checked.');

(async()=>{
 const src=read('extension/account-page.js');
 function fixture(pathname,withGrid){
  let inserted=null,placement=null,reads=0,writes=0;
  const el=()=>({style:{},children:[],append(...nodes){this.children.push(...nodes)},attachShadow(){return this.shadow=el()},setAttribute(){},removeAttribute(name){delete this[name]},addEventListener(type,fn){this[type]=fn}});
  const grid={parentElement:{insertBefore(host,before){assert.equal(before,grid);inserted=host;placement='grid'}}};
  const doc={getElementById:()=>inserted,createElement:el,querySelector:()=>withGrid?grid:null,body:{append(host){inserted=host;placement='fallback'}}};
  const ctx={document:doc,location:{origin:'https://account.aq.com',pathname},captureAccountInventory:async report=>{reads++;report({phase:'connecting'});report({phase:'bulk',read:0,total:2390});report({phase:'reading',read:100,total:2390});const bar=inserted.shadow.children[0].children[3];assert.equal(bar.value,100);assert.equal(bar.max,2390);report({phase:'reading',read:2390,total:2390});assert.equal(bar.value,undefined);return {items:[]}},chrome:{runtime:{sendMessage:async m=>{writes++;assert.equal(m.type,'account-stage');return {ok:true,count:2390}}}}};
  return {ctx,state:()=>({inserted,placement,reads,writes})};
 }
 const a=fixture('/AQW/Inventory',true);assert.equal(vm.runInNewContext(src,a.ctx),true);assert.equal(a.state().placement,'grid');assert.equal(a.state().reads,0);
 const host=a.state().inserted,button=host.shadow.children[0].children[0];
 assert.equal(vm.runInNewContext(src,a.ctx),true);assert.equal(a.state().inserted,host);
 await button.click({isTrusted:false});assert.equal(a.state().reads,0);
 await button.click({isTrusted:true});assert.equal(a.state().reads,1);assert.equal(a.state().writes,1);assert.equal(button.textContent,'✓ Export ready');const bar=host.shadow.children[0].children[3];assert.equal(bar.value,100);assert.equal(bar.max,100);assert.equal(bar.style.accentColor,'#75e3a4');assert.ok(host.shadow.children[0].children[1].textContent.includes('Import & Sync'));a.ctx.chrome.runtime.sendMessage=async()=>({ok:false,error:'test failure'});await button.click({isTrusted:true});assert.equal(bar.hidden,true);assert.ok(host.shadow.children[0].children[1].textContent.includes('Existing inventory unchanged.'));
 const b=fixture('/AQW/Inventory',false);assert.equal(vm.runInNewContext(src,b.ctx),true);assert.equal(b.state().placement,'fallback');
 const c=fixture('/AQW/Account',true);assert.equal(vm.runInNewContext(src,c.ctx),false);assert.equal(c.state().inserted,null);
 console.log('Account page DOM: grid placement, fallback, idempotence, trusted-click capture and route guard passed.');
})().catch(error=>{console.error(error);process.exitCode=1});

const header131=read('index.html').split('</header>')[0],advanced131=header131.slice(header131.indexOf('<details class="inventory-advanced">'),header131.indexOf('</details>'));
assert.ok(header131.includes('Import &amp; Sync'));
for(const id of ['aqwc-sync-inventory','file','clear'])assert.ok(advanced131.includes('id="'+id+'"'));
assert.ok(!advanced131.includes('extension-connect.html'));assert.ok(advanced131.includes('id="aqwc-data-management"'));
assert.ok(advanced131.includes('id="backup"'));assert.ok(!header131.slice(0,header131.indexOf('<details class="inventory-advanced">')).includes('id="backup"'));
assert.ok(advanced131.includes('Sync to extension'));assert.ok(advanced131.includes('id="aqwc-account-import"'));assert.ok(header131.includes('id="aqwc-get-extension"'));
const flow131=read('index.html').split('function initAccountInventoryImport(){')[1].split('async function init(){')[0];
assert.ok(flow131.indexOf('const saved=await importFile(file);')<flow131.indexOf("type:'imported',nonce,id:stageId"));
assert.ok(flow131.includes("if(m.ok)"));assert.ok(flow131.includes("synced.dataset.state='success'"));assert.ok(flow131.includes("synced.dataset.state='error'"));
assert.ok(read('css/site.css').includes('.inventory-advanced:not([open]) .inventory-advanced-menu{display:none}'));
console.log('Import & Sync primary action, advanced tools and confirmed sync feedback checked.');

{
 const ctx={URL};vm.runInNewContext(read('extension/wiki-quest-shop.js'),ctx);
 const api=ctx.AQWCQuestShop;
 const a=(name,slug)=>({textContent:name,getAttribute:()=>'/'+slug,querySelector:()=>null,closest:()=>null,nodeType:1,tagName:'A'});
 const crumb=slugs=>({querySelectorAll:()=>slugs.map(x=>a(x,x))});
 assert.equal(api.pageKind(crumb(['world','quests'])),'quest');
 assert.equal(api.pageKind(crumb(['world','shops','merge-shops'])),'shop');
 assert.equal(api.pageKind(crumb(['items','shops'])),null);
 assert.equal(api.pageKind(crumb(['monsters'])),null);
 assert.equal(api.quantity('x7,500'),7500);assert.equal(api.quantity('x5 for 2'),null);assert.equal(api.quantity('x0'),null);
 const textNode=textContent=>({nodeType:3,textContent}),br={nodeType:1,tagName:'BR'};
 const aura=a('Void Aura','void-aura'),gem=a('Gem of Nulgath','gem-of-nulgath');
 const cell=childNodes=>({childNodes});
 const costs=api.shopCosts(cell([aura,textNode(' x800,'),br,gem,textNode(' x15')]));
 assert.equal(costs.length,2);assert.equal(costs[0].target,800);
 assert.equal(api.shopCosts(cell([aura,textNode(' x5 for 2')])),null);
 assert.equal(api.shopCosts(cell([textNode('100 Gold')])),null);
 assert.equal(api.shopCosts(cell([aura,textNode(' x1'),br,aura,textNode(' x2')])),null);
 const row={childNodes:[aura,textNode(' x800')],querySelectorAll:()=>[aura]};
 assert.equal(api.linkedRow(row).target,800);
 assert.equal(api.linkedRow({childNodes:[textNode('Slain Gorillaphant x50')],querySelectorAll:()=>[]}),null);
 const matches=new Map([['Void Aura',{state:'owned',total:5,itemId:'1'}],['Gem of Nulgath',{state:'owned',total:5,itemId:'1'}]]);
 const group={role:'cost',items:[{name:'Void Aura',target:4},{name:'Gem of Nulgath',target:4}]};
 const result=api.labels(group,matches);assert.equal(result[0].text,'Stock 4/4');assert.equal(result[1].text,'Stock 1/4');
 assert.equal(api.labels({role:'reward',items:[{name:'Void Aura',target:1}]},matches)[0].text,'✓ Owned ×5');
 assert.equal(api.labels({role:'requirement',items:[{name:'Unknown',target:1}]},matches)[0].text,'? Unknown');
 console.log('Quest/shop scoped parsing and independent stock allocation passed.');
}

{
 const ctx={URL};vm.runInNewContext(read('extension/wiki-list-ownership.js'),ctx);
 const api=ctx.AQWCListOwnership;
 assert.equal(api.categoryFor('/classes'),'classes');assert.equal(api.categoryFor('/sort-by-rare-classes'),'classes');
 assert.equal(api.categoryFor('/sort-by-rare-battle-pets'),'battle-pets');
 assert.equal(api.categoryFor('/nulgath-s-quests'),null);assert.equal(api.categoryFor('/archpaladin'),null);
 const a=(name,href,filtered=false)=>({tagName:'A',textContent:name,getAttribute:()=>href,querySelector:()=>null,closest:s=>filtered&&s.includes('list-pages')?{}:null});
 const classLink=a('ArchPaladin','/archpaladin'),nav=a('Rare','/sort-by-rare-classes'),outside=a('NPC','/nulgath');
 const content={querySelectorAll:()=>[outside,nav,{tagName:'H2',textContent:'A'},classLink,a('Back to Top','#top'),a('Wiki','https://example.org/wiki'),{tagName:'H2',textContent:'Notes'},outside]};
 const rows=api.collect(content,'classes',false);assert.equal(rows.length,1);assert.equal(rows[0].name,'ArchPaladin');
 assert.equal(api.collect({querySelectorAll:()=>[a('ArchPaladin','/archpaladin',true),outside]},'classes',true).length,1);
 assert.equal(api.candidate(a('Armors','/armors'),'classes'),null);
 // Wiki indexes can use bold/plain paragraphs and empty named jump targets,
 // rather than semantic headings. These are representative fixtures, not a
 // captured browser DOM.
 const marker=(tag,text,linked=false)=>({tagName:tag,textContent:text,querySelector:s=>linked&&s==='a[href]'?{}:null,closest:()=>null});
 const named=(name)=>({tagName:'A',textContent:'',getAttribute:key=>key==='name'?name:null});
 const numeric=a('00-X Dungeoneer','/00-x-dungeoneer'),arm=a('ArchMage (Class)','/archmage-class');
 const plain={querySelectorAll:()=>[marker('P','Go to #, A, B',true),a('A','#A'),outside,named('#'),marker('STRONG','#'),numeric,a('Back to Top','#top'),outside,marker('P','A'),marker('STRONG','A'),arm,a('Back to Top','#top'),outside]};
 assert.deepEqual(Array.from(api.collect(plain,'classes',false),x=>x.name),['00-X Dungeoneer','ArchMage (Class)']);
 assert.equal(api.sectionMarker(marker('SPAN','A',true)),null);
 assert.equal(api.sectionMarker(named('B')),'start');
 assert.equal(api.sectionMarker(a('A','#A')),null);
 assert.equal(api.collect({querySelectorAll:()=>[marker('P','Auto updating list of all Rare Classes'),classLink]},'classes',true).length,1);
 assert.equal(api.collect({querySelectorAll:()=>[marker('P','A',true),outside]},'classes',false).length,0);
 assert.ok(read('extension/wiki-list-ownership.js').includes('No supported item links detected on this index'));

 const duplicates=api.groupRows([rows[0],{...rows[0],slug:'archpaladin-alt'}]);assert.equal(duplicates.length,1);assert.equal(duplicates[0].slugs.size,2);
 assert.equal(api.label({state:'owned',inventory:1,bank:1,total:2}).text,'✓ Inventory + Bank ×2');
 assert.equal(api.label({state:'owned',inventory:0,bank:1,total:1}).text,'✓ Bank ×1');
 assert.equal(api.label({state:'not-found'}).text,'Not in snapshot');
 assert.equal(api.label({state:'owned',total:1},true).text,'? Unknown');
 const snap={items:[{ID:'1',Name:'ArchPaladin',Type:'Class',Count:1,Bank:0},{ID:'2',Name:'ArchPaladin',Type:'Armor',Count:1,Bank:1},{ID:'3',Name:'Example',Type:'Class',Count:1,Bank:0},{ID:'4',Name:'Example (Class)',Type:'Class',Count:1,Bank:1}],syncedAt:'2026-11-24',exportedAt:'2026-11-24'};
 const chromeMock={runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:snap}}}}};
 const worker=vm.runInNewContext(read('extension/worker.js')+'\n({handle,matchWikiListItem,wikiListCategory})',{chrome:chromeMock,URL,TextEncoder});
 assert.equal(worker.matchWikiListItem(snap,'ArchPaladin','classes').inventory,1);
 assert.equal(worker.matchWikiListItem(snap,'Example (Class)','classes').state,'ambiguous');
 assert.equal(worker.matchWikiListItem(snap,'ArchPaladin (Merge)','classes').state,'ambiguous');
 assert.equal(worker.matchWikiListItem(snap,'Unknown (AC)','classes').state,'not-found');
 assert.equal(worker.matchWikiListItem(snap,'Missing','classes').state,'not-found');
 (async()=>{
  const sender={url:'https://aqwwiki.wikidot.com/classes',frameId:0},msg={type:'wiki-list-lookup',category:'classes',names:['ArchPaladin','Missing']};
  const r=await worker.handle(msg,sender);assert.equal(r.ok,true);assert.equal(r.matches[0].total,1);assert.equal(r.matches[1].state,'not-found');assert.equal(r.items,undefined);
  assert.equal((await worker.handle(msg,{...sender,frameId:1})).ok,false);
  assert.equal((await worker.handle(msg,{...sender,url:'https://aqwwiki.wikidot.com/archpaladin'})).ok,false);
  assert.equal((await worker.handle({...msg,category:'armors'},sender)).ok,false);
  assert.equal((await worker.handle({...msg,names:Array.from({length:81},(_,i)=>'item '+i)},sender)).ok,false);
  console.log('Ownership Everywhere: typed lookup, scoped sender, bounded requests and safe candidates passed.');
 })().catch(e=>{console.error(e);process.exitCode=1});
}

{
 const ctx={URL};vm.runInNewContext(read('extension/wiki-list-ownership.js'),ctx);
 const api=ctx.AQWCListOwnership;
 (async()=>{
  const groups=Array.from({length:1301},(_,i)=>({name:'Item '+i})),sizes=[],offsets=[],seen=[];let yields=0;
  await api.checkAll(groups,'helmets-hoods',async m=>{
   assert.equal(m.category,'helmets-hoods');assert.equal(m.type,'wiki-list-lookup');
   sizes.push(m.names.length);return {ok:true,syncedAt:'2026-11-24',exportedAt:'2026-11-24',matches:m.names.map(name=>({name,state:'not-found'}))};
  },(chunk,matches,p)=>{offsets.push(p.offset);seen.push(...matches.map(m=>m.name))},async()=>{yields++});
  assert.equal(sizes.length,17);assert.ok(sizes.every(n=>n<=80));assert.equal(sizes.at(-1),21);
  assert.equal(offsets.at(-1),1301);assert.equal(seen.length,1301);assert.equal(new Set(seen).size,1301);assert.equal(yields,16);
  let calls=0,annotated=0;
  await assert.rejects(api.checkAll(groups,'helmets-hoods',async m=>({ok:true,syncedAt:String(++calls),exportedAt:'same',matches:m.names.map(()=>({state:'owned'}))}),chunk=>{annotated+=chunk.length},async()=>{}),/Inventory changed/);
  assert.equal(annotated,80);
  await assert.rejects(api.checkAll(groups,'helmets-hoods',async m=>({ok:true,matches:m.names.map(()=>({state:'unsynced'}))}),()=>{},async()=>{}),/Inventory not synced/);
  assert.ok(!read('extension/wiki-list-ownership.js').includes('Check next 400'));
  assert.ok(!read('extension/wiki-list-ownership.js').includes('scheduleScan()'));assert.ok(!read('extension/wiki-list-ownership.js').includes('IntersectionObserver'));assert.ok(read('extension/wiki-list-ownership.js').includes('let groups=null'));
  console.log('Automatic full ownership scan: 1301 names, bounded batches, yielding and snapshot consistency passed.');
 })().catch(e=>{console.error(e);process.exitCode=1});
}

{
 const ctx={URL};vm.runInNewContext(read('extension/wiki-quest-shop.js'),ctx);const api=ctx.AQWCQuestShop;
 assert.equal(api.questQuantity('x3 (Stacks up to 1,000)'),3);assert.equal(api.questQuantity('x3 or x4'),null);assert.equal(api.questQuantity('x3 (Stacks up to 10) extra'),null);
 const snapshot={items:[{ID:'1',Name:'Void Aura',Type:'Item',Count:10,Bank:0},{ID:'1',Name:'Void Aura',Type:'Item',Count:20,Bank:1},{ID:'2',Name:'Example (0 AC)',Type:'Class',Count:1,Bank:0}],syncedAt:'now'};
 const chromeMock={runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:snapshot}}}}};
 const worker=vm.runInNewContext(read('extension/worker.js')+'\n({handle,searchLocalInventory,matchWikiListItem})',{chrome:chromeMock,URL,TextEncoder});
 assert.equal(worker.searchLocalInventory(snapshot,'void','all').total,2);assert.equal(worker.searchLocalInventory(snapshot,'void','bank').rows[0].count,20);
 assert.equal(worker.searchLocalInventory(snapshot,'v','all').total,0);
 assert.equal(worker.matchWikiListItem(snapshot,'Example (AC)','classes').state,'ambiguous');
 assert.equal(worker.matchWikiListItem(snapshot,'Absent (Legend)','classes').state,'not-found');
 (async()=>{const msg={type:'inventory-search',query:'void',location:'all'};assert.equal((await worker.handle(msg,{url:'https://aqwwiki.wikidot.com/classes',frameId:0})).ok,false);assert.equal((await worker.handle(msg,{url:'chrome-extension://test/popup.html'})).total,2)})().catch(e=>{console.error(e);process.exitCode=1});
 assert.ok(read('index.html').includes('function showWikiRoutineReview()'));assert.ok(read('index.html').includes('pinTask(t);showWikiRoutineReview()'));
 assert.ok(read('extension/wiki-list-ownership.js').includes('Add to Wishlist without leaving Wiki'));
}

{
 
 // Existing worker integration tests cover typed lookups; static UI safeguards.
 assert.ok(read('extension/wiki-list-ownership.js').includes("find.addEventListener('click'"));
 assert.ok(read('extension/wiki-quest-shop.js').includes("type:'quest-pin-add'"));
 assert.ok(read('index.html').includes("if(entry.quest)"));
}

{
 const snap={items:[{ID:'1',Name:'Test',Type:'Class',Count:1,Bank:0},{ID:'1',Name:'Test',Type:'Class',Count:1,Bank:0},{ID:'1',Name:'Test',Type:'Class',Count:1,Bank:1}]};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({buildListMatcher})',{chrome:{runtime:{onMessage:{addListener(){}}}},URL,TextEncoder});
 assert.equal(api.buildListMatcher(snap,'classes')('Test').total,2);
}
(async()=>{
 const stored={};let id=0;const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle})',{chrome:{runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:stored[k]}},async set(v){Object.assign(stored,v)}}}},URL,TextEncoder,crypto:{randomUUID:()=>String(++id)}});
 const main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0},wiki={url:'https://aqwwiki.wikidot.com/classes',frameId:0},quest={url:'https://aqwwiki.wikidot.com/daily-quest-board-s-quests',frameId:0};
 const item={name:'Bard',slug:'bard',category:'classes'};
 assert.equal((await api.handle({type:'wishlist-queue-add',item},wiki)).ok,true);
 assert.equal((await api.handle({type:'wishlist-queue-add',item:{...item,category:'armors'}},wiki)).ok,false);
 assert.equal((await api.handle({type:'routine-queue-add',quest:{source:'wrong',name:'Moglin Companions'}},quest)).ok,false);
 const msg={type:'routine-queue-add',quest:{source:'daily-quest-board-s-quests',name:'Moglin Companions'}};
 assert.equal((await api.handle(msg,quest)).ok,true);assert.equal((await api.handle(msg,quest)).already,true);
 assert.equal((await api.handle({type:'wishlist-queue-read'},main)).entries.length,2);
 const story={url:'https://aqwwiki.wikidot.com/general-gravelyn-s-quests',frameId:0},pin={type:'quest-pin-add',quest:{source:'general-gravelyn-s-quests',name:'A Fighting Chance'}};
 assert.equal((await api.handle(pin,story)).ok,true);assert.equal((await api.handle(pin,story)).already,true);
 assert.equal((await api.handle(pin,{...story,frameId:1})).ok,false);
 assert.equal((await api.handle(pin,quest)).ok,false);
 const entries=(await api.handle({type:'wishlist-queue-read'},main)).entries;assert.equal(entries.length,3);assert.equal(entries[2].quest.pin,true);assert.equal(entries[2].quest.name,'A Fighting Chance');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 const api=vm.runInNewContext(read('extension/wiki-list-ownership.js')+'\nAQWCListOwnership',{URL});
 let cancelled=false,sends=0,rendered=0;
 await api.checkAll(Array.from({length:200},(_,i)=>({name:'item '+i})),'misc-items',async m=>{sends++;return {ok:true,syncedAt:'now',matches:m.names.map(()=>({state:'not-found'}))}},chunk=>{rendered+=chunk.length},async()=>{cancelled=true},()=>cancelled);
 assert.equal(sends,1);assert.equal(rendered,80);
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 const stored={};const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle})',{chrome:{runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{async get(k){return {[k]:stored[k]}},async set(v){Object.assign(stored,v)}}}},URL,TextEncoder});
 const wiki={url:'https://aqwwiki.wikidot.com/classes',frameId:0},msg={type:'wiki-list-preference'};
 assert.equal((await api.handle(msg,wiki)).automatic,true);
 assert.equal((await api.handle({...msg,automatic:false},wiki)).automatic,false);
 assert.equal((await api.handle(msg,wiki)).automatic,false);
 assert.equal((await api.handle({...msg,automatic:'false'},wiki)).ok,false);
 assert.equal((await api.handle(msg,{...wiki,frameId:1})).ok,false);
 assert.equal((await api.handle(msg,{...wiki,url:'https://aqwwiki.wikidot.com/void-aura'})).ok,false);
 assert.ok(read('extension/wiki-list-ownership.js').includes('Wishlist search'));
})().catch(e=>{console.error(e);process.exitCode=1});

{
 // The actual init path must not enumerate the page or message the worker.
 const el=()=>({style:{},append(){},replaceChildren(){},setAttribute(){},addEventListener(){},attachShadow(){return el()},insertAdjacentElement(){},hidden:false});
 const title=el(),content={querySelectorAll(){throw Error('List parsed without explicit action')},get textContent(){throw Error('Page text read without explicit action')}};
 const document={getElementById:id=>id==='page-title'?title:id==='page-content'?content:null,querySelector:()=>null,createElement:el,addEventListener(){}};
 const context={URL,location:{origin:'https://aqwwiki.wikidot.com',pathname:'/misc-items'},document,window:{addEventListener(){}},performance:{now:()=>0,getEntriesByType:()=>[]},chrome:{runtime:{sendMessage(){throw Error('Unexpected background lookup')}}}};
 vm.runInNewContext(read('extension/wiki-list-ownership.js'),context);
 vm.runInNewContext(read('extension/wiki-items.js'),context);
}

{
 const runtime=read('extension/wiki-list-ownership.js').split('function init(){')[1];
 assert.ok(!runtime.includes('wiki-list-lookup'));assert.ok(!runtime.includes('checkAll('));assert.ok(!runtime.includes('aqwc-list-ownership'));
 assert.ok(runtime.includes("type:'wishlist-queue-add'"));
 assert.ok(!read('extension/popup.html').includes('activate-wiki'));
 assert.ok(read('extension/wiki-items.js').includes("type:'wiki-item-lookup'"));
 console.log('Restored individual Wiki tools; category pages are Wishlist-only.');
}

{
 const bridge=read('extension/bridge.js');
 assert.ok(bridge.includes('globalThis.AQWCWikiUI='));
 assert.ok(bridge.includes('width>=1080'));assert.ok(bridge.includes('parent.insertBefore(host,content)'));
 assert.ok(!bridge.includes('append(content)'),'Do not move the Wiki article into a wrapper');
 assert.ok(read('extension/wiki-items.js').includes('ui.mount(host,content,title)'));
 assert.ok(read('extension/wiki-quest-shop.js').includes('void checkShop()'));assert.ok(!read('extension/wiki-quest-shop.js').includes('content.prepend(host)'));assert.ok(!read('extension/wiki-quest-shop.js').includes('ui.mount(host,content,title)'),'Shop inventory must not reserve a floating sidebar');
 assert.ok(read('extension/popup.html').includes('class="quick-links"'));
 assert.ok(read('extension/wiki-materials.js').includes('materials ready'));
}

{
 const bridge=read('extension/bridge.js'),popup=read('extension/popup.html');
 assert.ok(bridge.includes('AQW Wiki Companion'));assert.ok(bridge.includes('data:image/png;base64,'));
 assert.ok(bridge.includes('width-590'));assert.ok(popup.includes('Sync Inventory')&&popup.includes('id="capture-account"'));
 assert.ok(read('extension/wiki-items.js').includes('Inventory snapshot'));
 assert.ok(!read('extension/wiki-items.js').includes('aqwc-facts'));
 assert.ok(popup.includes('id="capture-account"'));assert.ok(popup.includes('id="enable-account-button"'));
 assert.ok(!manifest.content_scripts[2].js.includes('ownership-auto.js'));
}

{
 const js=read('extension/wiki-items.js');
 assert.ok(js.includes("stackable?'✓ Owned · '+result.total.toLocaleString()+' total':'✓ Owned'"));
 assert.ok(js.includes("stackable?'0 total':'Not owned'"));
 assert.ok(!js.includes('Inventory ×'));assert.ok(!js.includes('Bank ×'));
 const api=vm.runInNewContext(read('extension/wiki-quest-shop.js')+'\nAQWCQuestShop',{URL});
 const panel={},outside={},content={ownerDocument:{getElementById:id=>id==='quest1'?panel:outside},contains:x=>x===panel};
 const tab=(name,href)=>({textContent:name,getAttribute:k=>k==='href'?href:null});
 assert.equal(api.questScope(content,[tab('First','#quest1')],'First'),panel);
 assert.equal(api.questScope(content,[tab('First','#other')],'First'),null);
 assert.equal(api.questScope(content,[tab('First','#quest1'),tab('First','#quest1')],'First'),null);
 assert.ok(!read('extension/wiki-quest-shop.js').includes('Page-wide stock (not an individual quest)'));
 assert.ok(read('extension/wiki-quest-shop.js').includes('revision!==scopeRevision'));
}

(async()=>{
 const stored={},chromeMock={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async get(k){return {[k]:stored[k]}},async set(v){Object.assign(stored,v)}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,normalizeAppearance})',{chrome:chromeMock,URL,TextEncoder});
 const popup={url:'chrome-extension://test/popup.html'},wiki={url:'https://aqwwiki.wikidot.com/classes',frameId:0};
 assert.equal((await api.handle({type:'wiki-appearance-read'},wiki)).appearance.background,'companion');
 assert.equal((await api.handle({type:'wiki-appearance-save',appearance:{background:'void'}},wiki)).ok,false);
 assert.equal((await api.handle({type:'wiki-appearance-read'},{...wiki,frameId:1})).ok,false);
 assert.equal((await api.handle({type:'wiki-appearance-read'},{url:'https://evil.example/',frameId:0})).ok,false);
 const result=await api.handle({type:'wiki-appearance-save',appearance:{background:'midnight',banner:'prometheus',panel:'blue',private:'ignored'}},popup);
 assert.equal(result.appearance.background,'companion');assert.equal(result.appearance.private,undefined);for(const background of ['companion','dark','light','cas','stars']){const saved=await api.handle({type:'wiki-appearance-save',appearance:{background}},popup);assert.equal(saved.appearance.background,background);assert.equal((await api.handle({type:'wiki-appearance-read'},wiki)).appearance.background,background)}
 assert.equal((await api.handle({type:'wiki-appearance-read'},wiki)).appearance.banner,'prometheus');
 assert.equal(api.normalizeAppearance({background:'url(evil)',banner:'<script>',panel:'unknown'}).background,'companion');
 const attrs={},styles=[];let listener,respond;
 const root={setAttribute(k,v){attrs[k]=v}},head={append(x){styles.push(x)}},document={documentElement:root,head,getElementById:()=>({}),createElement:()=>({remove(){styles.splice(styles.indexOf(this),1)}})};
 const runtime={id:'id',getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(f){listener=f}},sendMessage(m,cb){respond=cb}};
 vm.runInNewContext(read('extension/wiki-theme.js'),{document,location:{origin:'https://aqwwiki.wikidot.com'},chrome:{runtime}});
 respond({ok:true,appearance:{background:'original',banner:'original',panel:'integrated'}});assert.equal(styles.length,1);assert.equal(attrs['data-aqwc-panel-theme'],'integrated');
 listener({type:'aqwc-appearance-preview',appearance:{background:'void',banner:'prometheus',panel:'blue'}},{id:'bad',url:popup.url});assert.equal(styles.length,1);
 listener({type:'aqwc-appearance-preview',appearance:{background:'void',banner:'prometheus',panel:'blue'}},{id:'id',url:popup.url});assert.equal(styles.length,1);assert.ok(styles[0].textContent.includes('div#container-wrap'));assert.ok(styles[0].textContent.includes('radial-gradient(ellipse at 50% 100%'));assert.ok(styles[0].textContent.includes('100% clamp(150px,10vw,210px)'));assert.ok(!styles[0].textContent.includes('#header::before'));assert.ok(styles[0].textContent.includes('#0b1420'));assert.ok(styles[0].textContent.includes('#main-content .page-tags'));assert.ok(styles[0].textContent.includes('#footer,#license-area{background-color:#0b1420'));
 listener({type:'aqwc-appearance-preview',appearance:{}},{id:'id',url:popup.url});assert.equal(styles.length,1);
 const worker={id:'id',url:'chrome-extension://test/worker.js'};
 for(const background of ['dark','light','cas','companion']){
  let answer;assert.equal(listener({type:'aqwc-theme-changed'},worker,r=>answer=r),true);
  respond({ok:true,appearance:{background}});
  assert.equal(answer.ok,true);assert.equal(attrs['data-aqwc-background'],background);assert.equal(styles.length,1);
  assert.equal(attrs['data-aqwc-banner'],'prometheus');
  assert.ok(styles[0].textContent.includes('.collapsible-block-folded,.collapsible-block-unfolded-link'));assert.ok(styles[0].textContent.includes('a.collapsible-block-link:focus-visible'));assert.ok(styles[0].textContent.includes('background:var(--aqwc-theme-panel2,#1c2c3d)!important'));
 }
 listener({type:'aqwc-theme-changed'},{id:'bad'},()=>{throw Error('untrusted message')});
 assert.equal(attrs['data-aqwc-background'],'companion');
 listener({type:'aqwc-theme-changed'},worker,()=>{});const oldReply=respond;
 listener({type:'aqwc-theme-changed'},worker,()=>{});respond({ok:true,appearance:{background:'light'}});
 oldReply({ok:true,appearance:{background:'dark'}});assert.equal(attrs['data-aqwc-background'],'light');
 assert.ok(!read('extension/popup.js').includes('chrome.tabs.query'));
 console.log('Wiki appearance: worker notifications without storage access, reset, untrusted sender and stale reply passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{
 const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 const link=(name,href)=>({textContent:name,getAttribute:()=>href});
 const line=(text,links)=>({childNodes:[{nodeType:3,textContent:text}],querySelectorAll:()=>links,tagName:'LI'});
 const content={querySelectorAll:()=>[
  line('Location: Luna Cove',[link('Luna Cove','/luna-cove')]),
  line('Dropped by: Horde Lycan',[link('Horde Lycan','/horde-lycan')]),
  line("Reward from the 'Retrieve Void Auras' quest",[link('Retrieve Void Auras','/sally-s-quests#1')]),
  line('Used in the following quests:',[link('Not a reward','/wrong')]),
  line('Dropped by evil',[link('External','https://evil.example/')]),
 ]};
 const s=api.parseSources(content,'https://aqwwiki.wikidot.com');
 assert.equal(s.locations[0].slug,'luna-cove');assert.equal(s.drops.length,1);assert.equal(s.quests[0].hash,'#1');assert.equal(s.quests.length,1);
 assert.equal(api.reviewedSources('moon-rock-fragments').locations[0].join,'lunacove');
 assert.equal(api.reviewedSources('unknown'),null);
 assert.ok(!api.mergeSources(s,api.reviewedSources('moon-rock-fragments')).drops.some(x=>x.name==='External'));
 assert.ok(read('extension/wiki-theme.js').includes('div#container-wrap'));
 assert.ok(read('extension/wiki-materials.js').includes('navigator.clipboard.writeText'));
}

{
 const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 assert.equal(api.mapCommand({textContent:'Map Name: lunacove Room Limit: 6 /join lunacove'}),'lunacove');
 assert.equal(api.mapCommand({textContent:'Map Name: fake /join different'}),null);
 assert.equal(api.mapCommand({textContent:'Map Name: a Map Name: b /join a'}),null);
}

{
 const materials=read('extension/wiki-materials.js'),bridge=read('extension/bridge.js'),theme=read('extension/wiki-theme.js');
 for(const phrase of ['How progress is calculated','(separate recipe)','nested progress below'])assert.ok(!materials.includes(phrase));
 assert.ok(materials.includes('if(i!==activeOption)return'));
 assert.ok(materials.includes('aria-pressed'));assert.ok(bridge.includes('.aqwc-material-row'));
 assert.ok(theme.includes('div#container-wrap'));assert.ok(!theme.includes('bannerLayer'));
 assert.ok(!theme.includes('header.prepend'));
}

{
 const bridge=read('extension/bridge.js'),items=read('extension/wiki-items.js');
 assert.ok(bridge.includes('Math.min(560,Math.max(380,Math.floor(width*.38)),Math.floor(width-590))'));
 assert.ok(bridge.includes('max-width:560px'));
 assert.ok(bridge.includes('function mountFarm(panel,content,sourceShadow)'));assert.ok(bridge.includes('content.append(workspace)'));assert.ok(read('extension/wiki-items.js').includes('mountFarm?.(farming,content,shadow)'));assert.ok(!read('extension/wiki-theme.js').includes('width:max-content!important'));assert.ok(read('extension/wiki-quest-shop.js').includes("g.role==='requirement'?main:aside"));assert.ok(bridge.includes('data-aqwc-layout'));assert.ok(bridge.includes('.aqwc-quest-choice[aria-pressed'));
 assert.ok(read('extension/wiki-theme.js').includes('aqwc-showcase-image'));assert.ok(read('extension/wiki-items.js').includes('img.naturalWidth>=200'));
 assert.ok(items.includes('heading.append(itemTitle,line)'));
 assert.ok(bridge.includes('.aqwc-item-heading .aqwc-state'));
 assert.ok(bridge.includes('.aqwc-meta[hidden]{display:none!important}'));
}

{
 const theme=read('extension/wiki-theme.js');
 assert.ok(theme.includes('data-aqwc-banner'));
 assert.ok(theme.includes('background-image:'+'')); 
 assert.ok(!theme.includes('background-image:none !important'));
 assert.ok(!theme.includes('header.style'));
 assert.ok(!theme.includes('header.prepend'));
}

// Block release until the owner-selected binary artwork is actually present.
{
 const art=fs.readFileSync(path.join(__dirname,'..','extension/image_2026-11-24_232002011.png'));
 assert.equal(art.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(art.toString('ascii',12,16),'IHDR');assert.ok(art.readUInt32BE(16)>0 && art.readUInt32BE(20)>0);
 assert.ok(art.length>10000 && art.length<15000000);
 assert.deepEqual(manifest.web_accessible_resources,[{resources:['image_2026-11-24_232002011.png','prometheus-helm.svg','category-icons.png','boost-index.json'],matches:['https://aqwwiki.wikidot.com/*']}]);
}

{
 const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 assert.equal(api.recipeLabel([{slug:'dual-necrotic-swords-of-doom',name:'Dual Necrotic Swords of Doom'}],1,'necrotic-sword-of-doom'),'Exchange weapon');
 assert.equal(api.recipeLabel([{name:'Example',slug:'example'}],0,'other'),'Example');
 assert.ok(!read('extension/wiki-materials.js').includes('Find /join'));
 assert.ok(read('extension/wiki-quest-shop.js').includes('questCards(panel,content,title)'));
 assert.ok(read('extension/wiki-theme.js').includes('target.style.setProperty(bannerProps[i]'));
 assert.ok(read('extension/wiki-theme.js').includes('restoreInline()'));
}

{
 const api=vm.runInNewContext(read('extension/wiki-quest-shop.js')+'\nAQWCQuestShop',{URL});
 const a={textContent:'Rotten to the Corps',getAttribute:()=> 'javascript:;'},b={textContent:'A Fighting Chance',getAttribute:()=> 'javascript:;'};
 const classList=k=>({contains:v=>v===k}),p1={tagName:'DIV'},p2={tagName:'DIV'},nav={classList:classList('yui-nav'),children:[{tagName:'LI',querySelector:()=>a},{tagName:'LI',querySelector:()=>b}]},panes={classList:classList('yui-content'),children:[p1,p2]},group={children:[nav,panes]};
 a.closest=b.closest=()=>nav;nav.closest=()=>group;
 const content={contains:x=>[group,p1,p2].includes(x),ownerDocument:{getElementById:()=>null}};
 assert.equal(api.questScope(content,[a,b],'Rotten to the Corps'),p1);
 assert.equal(api.questScope(content,[a,b],'A Fighting Chance'),p2);
 panes.children.pop();assert.equal(api.questScope(content,[a,b],'A Fighting Chance'),null);
 assert.ok(!read('extension/wiki-quest-shop.js').includes('Open Daily / Weekly Tracker'));
 assert.ok(read('index.html').includes('aqwc-pinned-wiki-quests-v1'));assert.ok(read('index.html').includes('entry.quest.pin===true'));
 assert.ok(read('extension/wiki-theme.js').includes('aqwc-prometheus-artwork'));
}

{
 const api=vm.runInNewContext(read('extension/wiki-quest-shop.js')+'\nAQWCQuestShop',{URL});
 // Representative YUI pane based on the public General Gravelyn quest:
 // unlinked temporary objectives, linked monster and non-drop action.
 const link={textContent:'Corrosive Crawler',getAttribute:()=>'/corrosive-crawler',querySelector:()=>null,closest:()=>null};
 const sub=(text,links=[])=>({tagName:'LI',textContent:text,querySelectorAll:()=>links});
 const objective=(text,nested)=>({tagName:'LI',childNodes:[{nodeType:3,textContent:text}],children:[{tagName:'UL',children:nested}],querySelectorAll:()=>[]});
 const rows=[objective('Sharp Stinger x8',[sub('Dropped by Corrosive Crawler',[link])]),objective('AntiTitans Armed x8',[sub('Click blue arrows on screens 2, 3, 4 and 10')])];
 const list={tagName:'UL',children:rows};
 const marker={tagName:'P',textContent:'Items Required:',children:[],nextElementSibling:list};
 const rewards={tagName:'P',textContent:'Rewards:',children:[],nextElementSibling:{tagName:'UL',children:[objective('3,000 Gold',[])]}};
 const choices={tagName:'P',textContent:'You may also choose one of:',children:[],nextElementSibling:{tagName:'UL',children:[objective('Legion Beast Guard (R)',[])]}};
 const result=api.questLists({querySelectorAll:()=>[marker,rewards,choices]});
 assert.equal(result.length,3);assert.equal(result[2].label,'You may also choose one of');assert.equal(result[2].rows[0].text,'Legion Beast Guard (R)');assert.equal(api.questIntro([{text:'Display your skill to the Legion Beast'},{text:'Items Required:'},{text:'ignored'}])[0].text,'Display your skill to the Legion Beast');assert.equal(result[0].rows[0].text,'Sharp Stinger x8');assert.equal(result[0].rows[0].drops[0].name,'Corrosive Crawler');
 assert.equal(result[0].rows[1].instructions[0],'Click blue arrows on screens 2, 3, 4 and 10');
 assert.equal(result[1].rows[0].text,'3,000 Gold');assert.equal(result[0].rows[0].linked,null);
}

{
 const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 assert.equal(api.compactData('necrotic-sword-s-blade').merge[1][1],200);
 assert.equal(api.compactData('void-aura').sources.quests.length,5);
 assert.equal(api.compactData('doom-heart').sources.locations[0].join,'sepulchurebattle');
 assert.equal(api.compactData('unknown').sources,null);
 const actual={groups:[[{name:'Updated material',target:2}]],sources:{locations:[],quests:[],drops:[],shops:[]}};
 assert.equal(api.compactData('necrotic-sword-s-blade',actual).merge[0][0],'Updated material');
 assert.ok(read('extension/wiki-materials.js').includes('slice(0,6)'));
 assert.ok(!read('extension/wiki-items.js').includes('farming.open=false'));assert.ok(read('extension/wiki-materials.js').includes('panel.open=true'));
 assert.ok(read('extension/wiki-quest-shop.js').includes('content.parentElement.insertBefore(host,content)'));
 assert.ok(read('extension/wiki-theme.js').includes('top:var(--aqwc-banner-height)'));
 assert.ok(read('extension/wiki-theme.js').includes('#0b1420'));
}

{
 const bridge=read('extension/bridge.js'),quest=read('extension/wiki-quest-shop.js'),materials=read('extension/wiki-materials.js');
 assert.ok(bridge.includes('display:none;width:fit-content'));
 assert.ok(quest.includes('layout.append(sidebar,selected);panel.append(layout)'));assert.ok(quest.includes('Find a quest…'));assert.ok(quest.includes('max-height: min(58vh,520px)'));
 assert.ok(quest.includes('content.hidden=!content.hidden'));
 assert.ok(materials.includes('Show less'));
 assert.ok(read('extension/wiki-theme.js').includes('aqwc-banner-backdrop'));
 assert.ok(read('extension/wishlist-queue.js').includes('status-request'));
 assert.ok(read('index.html').includes('entry.quest.complete===true'));
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({cleanGoalStatus,goalStatus})',{chrome:{runtime:{onMessage:{addListener(){}}}},URL,TextEncoder});
 const state=api.cleanGoalStatus({goals:[{name:'Sword',progress:42,secret:'discard'}],pins:[{name:'Quest',source:'page',completed:false}],complete:true});
 assert.equal(state.goals[0].secret,undefined);assert.equal(api.goalStatus(state,{kind:'item',name:'Sword'},'').progress,42);
 assert.equal(api.goalStatus(state,{kind:'quest',name:'Quest'},'page').completed,false);assert.equal(api.goalStatus(state,{kind:'quest',name:'Quest'},'other').state,'absent');
 assert.equal(api.goalStatus({...state,complete:false},{kind:'item',name:'Missing'},'').state,'unknown');
 assert.equal(api.cleanGoalStatus({goals:[{name:'Sword',progress:999}],pins:[]}),null);
}

{
 const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 assert.equal(api.compactData('revenant-s-spellscroll').sources.quests[0].name,'Legion Fealty 1');
 assert.equal(api.compactData('exalted-crown').sources.quests.length,2);
 assert.equal(api.compactData('conquest-wreath').sources.locations[1].join,'ultradage');
}

// Visual refinements retain the original article and native menu.

{
 const bridge=read('extension/bridge.js');
 const fn=bridge.slice(bridge.indexOf('  function priceAnchor('),bridge.indexOf('  function mountFarm('));
 const priceAnchor=vm.runInNewContext(fn+'\npriceAnchor',{});
 const br={nodeName:'BR'},p={nodeName:'P'},marker={textContent:'Price:',nextSibling:{nodeName:'#text',nextSibling:br},closest:()=>p};
 const content={querySelectorAll:s=>s==='strong,b'?[marker]:[],contains:x=>x===p};
 assert.equal(priceAnchor(content).node,br);assert.equal(priceAnchor(content).where,'afterend');
 marker.textContent='Price';marker.nextSibling={nodeName:'#text',nextSibling:null};assert.equal(priceAnchor(content).node,p);
 marker.textContent='Rarity:';const ul={textContent:'Merge the following: Blade x1'};content.querySelectorAll=s=>s==='strong,b'?[marker]:[ul];assert.equal(priceAnchor(content).node,ul);assert.equal(priceAnchor(content).where,'beforebegin');
 content.querySelectorAll=()=>[];assert.equal(priceAnchor(content).node,content);
 assert.ok(read('extension/wiki-materials.js').includes("'mermaid-sushi':'mermaidsushi'"));
 assert.ok(read('extension/wiki-items.js').includes('joinControl(r,map,location.origin)'));
 assert.ok(read('extension/wiki-theme.js').includes('aqwc-faithful-wordmark'));
 const svg=read('extension/prometheus-helm.svg'),data=svg.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);assert.ok(data);const bytes=Buffer.from(data[1],'base64');assert.equal(bytes.length,3516);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
}

{const bridge=read('extension/bridge.js'),items=read('extension/wiki-items.js'),materials=read('extension/wiki-materials.js'),quests=read('extension/wiki-quest-shop.js');assert.ok(bridge.includes('workspace.append(host,statusHost)'));assert.ok(items.includes('if(!aligned)mountStatus()'));assert.ok(bridge.includes('function styleItem(content,providedStatus)'));assert.ok(materials.includes('Sub-recipe · Craft'));assert.ok(quests.includes('content.hidden=false; /* Keep the complete source visible'));assert.ok(quests.includes('panel.append(original);original.addEventListener'));assert.ok(read('extension/wiki-theme.js').includes('aqwc-wordmark-accent'));}

{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const origin='https://aqwwiki.wikidot.com';const link={textContent:'Monsters',getAttribute:()=>'/monsters'};const img=(src)=>({getAttribute:()=>src,closest:()=>null});const doc=(images,monster=true)=>({querySelector:s=>s==='#page-content'?{querySelectorAll:s=>s==='strong,b'?[]:images}:{querySelectorAll:()=>monster?[link]:[]}});assert.equal(api.monsterImage(doc([img('https://i.imgur.com/H21Es6B.png'),img('/acsmall.png')]),origin,'supply-caravan'),'https://i.imgur.com/H21Es6B.png');assert.equal(api.monsterImage(doc([img('https://evil.example/a.png')]),origin,'x'),null);assert.equal(api.monsterImage(doc([img('https://i.imgur.com/a.png'),img('https://i.imgur.com/b.png')]),origin,'x'),null);assert.equal(api.monsterImage(doc([img('https://i.imgur.com/a.png')],false),origin,'x'),null);assert.ok(read('extension/bridge.js').includes('left.append(info)'));assert.ok(read('extension/wiki-theme.js').includes('aqwc-helm-frame'));}

{const bridge=read('extension/bridge.js'),theme=read('extension/wiki-theme.js'),quests=read('extension/wiki-quest-shop.js');assert.ok(bridge.includes('grid-template-columns:minmax(0,3fr) minmax(0,2fr)'));assert.ok(bridge.includes('minmax(92px,25%)'));assert.ok(bridge.includes('align-self:stretch;height:100%'));assert.ok(quests.includes("strip.className='aqwc-quest-targets';body.append(strip)"));assert.ok(bridge.includes('grid-area:targets'));assert.ok(theme.includes('aqwc-helm-frame::before'));assert.ok(!theme.includes("artwork=document.createElement('img')"));assert.ok(theme.includes('overflow:hidden!important'));}

{const bridge=read('extension/bridge.js');const fn=bridge.slice(bridge.indexOf('  function itemField('),bridge.indexOf('  function styleItem('));const itemField=vm.runInNewContext(fn+'\nitemField',{});const marker=(label,value)=>({textContent:label,nextSibling:{nodeName:'#text',textContent:value,nextSibling:{nodeName:'BR'}}});const fixture={querySelectorAll:()=>[marker('Rarity:',' Champion Rarity'),marker('Base Damage:',' 27-33')]};assert.equal(itemField(fixture,'Rarity'),'Champion Rarity');assert.equal(itemField(fixture,'Base Damage'),'27-33');assert.equal(itemField(fixture,'Sellback'),null);assert.equal(itemField({querySelectorAll:()=>[marker('Rarity:','Rare'),marker('Rarity:','Epic')]},'Rarity'),null);assert.ok(bridge.includes("disclosure.className='aqwc-native-details'"));assert.ok(bridge.includes('.aqwc-card.aqwc-inline-farm{height:100%'));assert.ok(read('extension/wiki-quest-shop.js').includes('+ Add screenshot'));}

{const theme=read('extension/wiki-theme.js'),materials=read('extension/wiki-materials.js'),bridge=read('extension/bridge.js');assert.ok(theme.includes("aria-controls','side-bar"));assert.ok(theme.includes('aqwc-wiki-sidebar-expanded-v1'));assert.ok(theme.includes('margin-left:18px!important'));assert.ok(theme.includes('border-radius:0 0 11px 11px'));assert.ok(bridge.includes('grid-column:1/-1;order:2'));assert.ok(materials.includes('monsterRequests>=64'));}

{const bridge=read('extension/bridge.js'),theme=read('extension/wiki-theme.js');assert.ok(bridge.includes('flex:1 1 145px'));assert.ok(bridge.includes('flex:0 0 100%'));assert.ok(theme.includes('if(sidebarActive){rules.push'));assert.ok(!theme.includes('#footer{display:none'));assert.ok(!theme.includes('#license-area{display:none'));}

{const api=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(api.indexKind('/items'),'categories');assert.equal(api.indexKind('/classes'),'alphabetic');assert.equal(api.indexKind('/quests'),'alphabetic');assert.equal(api.indexKind('/general-gravelyn-s-quests'),null);assert.equal(api.indexKind('/necrotic-sword-of-doom-sword'),null);assert.equal(api.indexKind('/sort-by-rare-classes'),'alphabetic');const origin='https://aqwwiki.wikidot.com',make=(name,href,extra='')=>({tagName:'P',textContent:name+extra,querySelector:()=>null,querySelectorAll:()=>[{textContent:name,querySelector:()=>null,getAttribute:()=>href}]});assert.equal(api.rowName(make('Acolyte','/acolyte'),origin),'Acolyte');assert.equal(api.rowName(make('Back to Top','#top'),origin),null);assert.equal(api.rowName(make('Acolyte','/acolyte',' is a class'),origin),null);assert.equal(api.runs({children:[make('Acolyte','/acolyte'),make('ArchFiend','/archfiend'),make('Back to Top','#top')]},origin).length,1);assert.ok(read('extension/wiki-quest-shop.js').includes('aqwc-monster-art-v1:'));}

{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const origin='https://aqwwiki.wikidot.com',link={textContent:'Monsters',getAttribute:()=>'/monsters'};const img=(src,after)=>({after,getAttribute:k=>k==='src'?src:null,closest:()=>null});const event=img('https://aqwwiki.wdfiles.com/local--files/humankind/event.png',false),art=img('https://i.imgur.com/H21Es6B.png',true);const heading={textContent:'Items Dropped:',compareDocumentPosition:i=>i.after?4:2};const doc={querySelector:s=>s==='#page-content'?{querySelectorAll:q=>q==='strong,b'?[heading]:[event,art]}:{querySelectorAll:()=>[link]}};assert.equal(api.monsterImage(doc,origin,'supply-caravan'),art.getAttribute('src'));const directory=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(directory.letter('Ælfred'), '#');assert.equal(directory.letter('Éclair'),'E');assert.ok(read('extension/wiki-directory.js').includes('perPage=96'));assert.ok(read('extension/wiki-quest-shop.js').includes('remaining.slice(1)'));}

{const api=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const a=(name,href)=>({textContent:name,getAttribute:()=>href,querySelector:()=>null,closest:()=>null});const list=[a('All','/sort-by-all-quests'),...['A','B','C','D','E'].map(x=>a(x,'/quests#'+x)),a('General Gravelyn’s Quests','/general-gravelyn-s-quests'),a('Back to Top','#top'),a('Titanic Quests','/titanic-quests')];const rows=api.directoryEntries({querySelectorAll:()=>list},'https://aqwwiki.wikidot.com');assert.equal(rows.length,2);assert.equal(rows[0].name,'General Gravelyn’s Quests');assert.equal(rows[1].name,'Titanic Quests');}

{const source=read('extension/wiki-first-paint.js');function bootFixture(){
 let timer,reply,removed=0,style,requestCount=0;const ctx={location:{origin:'https://aqwwiki.wikidot.com'},document:{documentElement:{append(x){style=x}},createElement(){return{remove(){removed++}}}},setTimeout(fn,ms){assert.equal(ms,1500);timer=fn;return 1},clearTimeout(){},chrome:{runtime:{sendMessage(msg,cb){assert.equal(msg.type,'wiki-appearance-read');requestCount++;reply=cb}}}};
 vm.runInNewContext(source,ctx);return {api:ctx.AQWCWikiBoot,reply:r=>reply(r),expire:()=>timer(),removed:()=>removed,style:()=>style.textContent,requests:()=>requestCount};
}
 const a=bootFixture();assert.ok(a.style().includes('opacity:0'));assert.equal(a.requests(),1);let pref;a.reply({ok:true,appearance:{background:'cas',banner:'prometheus'}});a.api.read(v=>pref=v);assert.equal(pref.background,'cas');assert.ok(a.style().includes('#000000'));a.api.themeReady();assert.equal(a.removed(),0);a.api.layoutReady();assert.equal(a.removed(),1);a.expire();assert.equal(a.removed(),1);
 const b=bootFixture();b.expire();assert.equal(b.removed(),1);b.reply({ok:true,appearance:{background:'neutral',banner:'prometheus'}});b.api.themeReady();b.api.layoutReady();assert.equal(b.removed(),1);
 const c=bootFixture();c.reply({ok:false});assert.equal(c.removed(),1);
 const d=bootFixture();d.reply({ok:true,appearance:{background:'original',banner:'original'}});assert.equal(d.removed(),1);
 const e=bootFixture();let received;e.api.read(v=>received=v);e.api.layoutReady();e.reply({ok:true,appearance:{background:'midnight',banner:'prometheus'}});assert.equal(received.background,'midnight');assert.equal(e.removed(),0);e.api.themeReady();assert.equal(e.removed(),1);
 assert.ok(read('extension/wiki-theme.js').includes('if(boot)boot.read(finish)'));assert.ok(read('extension/wiki-directory.js').includes('AQWCWikiBoot?.layoutReady()'));
}

{const api=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(api.mapSectionName('NPCs:'),'NPCs');assert.equal(api.mapSectionName('Access Points:'),'Access Points');assert.equal(api.mapSectionName('Notes:'),null);const heading={tagName:'P',textContent:'Monsters:',querySelector:()=>null};const list={tagName:'UL',previousElementSibling:heading};assert.equal(api.mapSections({children:[heading,list]}).length,1);assert.equal(api.mapSections({children:[{tagName:'UL',previousElementSibling:{...heading,textContent:'Notes:'}}]}).length,0);assert.ok(read('extension/wiki-directory.js').includes("getElementById('aqwc-list-wishlist')?.remove()"));assert.ok(read('extension/wiki-theme.js').includes('aqwc-directory-aligned'));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(JSON.stringify(d.nameTags('Example (0 AC) (Legend)')),'["0 AC","Legend"]');assert.equal(JSON.stringify(d.nameTags('Example (Non-AC)')),'["Non-AC"]');assert.equal(JSON.stringify(d.tagLabels('Pseudo-Rare Seasonal Special Offer')),'["Pseudo-Rare","Seasonal","Special Offer"]');assert.equal(d.factionName('Faction Items:'),'Faction Items');assert.equal(d.factionName('Description:'),null);assert.ok(read('extension/bridge.js').includes('media.append(gallery)'));assert.ok(read('extension/wiki-directory.js').includes('moveRoomGallery(content)'));assert.ok(read('extension/wiki-materials.js').includes('previewPool(limit=3,maxQueued=12)'));assert.ok(!read('extension/wiki-materials.js').includes('itemArtRequests>=48'));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(d.factionHeading('Leader: Kyron Locations:'),'Locations');assert.equal(d.factionHeading('Faction Quests: Repeatable quests are Bold'),'Faction Quests');assert.equal(d.factionHeading('Faction Items:'),'Faction Items');assert.equal(d.factionHeading('Description:'),null);const src=read('extension/wiki-directory.js');assert.ok(src.includes('mapNavigation(content)'));assert.ok(src.includes('Search wars or year'));assert.ok(src.includes('getComputedStyle(el)'));assert.ok(!src.includes('content.prepend(inventory)'));assert.ok(read('extension/wiki-theme.js').includes("title=document.getElementById('page-title')||document.getElementById('page-content')"));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(d.searchUrl('  '),null);const u=new URL(d.searchUrl('Necrotic Sword of Doom'));assert.equal(u.origin,'https://www.google.com');assert.equal(u.searchParams.get('q'),'site:aqwwiki.wikidot.com Necrotic Sword of Doom');assert.equal(new URL(d.searchUrl('Void Aura',true)).searchParams.get('q'),'site:aqwwiki.wikidot.com "Void Aura"');assert.ok(read('extension/wiki-directory.js').includes('layoutRoomVariants(content)'));assert.ok(read('extension/wiki-theme.js').includes('.aqwc-room-variant-open'));assert.ok(read('extension/wiki-directory.js').includes('original.append(...nodes)'));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});for(const n of ['Rooms','NPCs','Quests','Shops'])assert.equal(d.isMapOverviewSection(n),true);for(const n of ['Monsters','Access Points','Notes & History'])assert.equal(d.isMapOverviewSection(n),false);const s=read('extension/wiki-directory.js');assert.ok(s.includes('mapOverview(content,sections)'));assert.ok(!s.includes("sectionNav(content,sections,'Rooms')"));assert.ok(s.includes('panel.hidden=true'));assert.ok(s.includes('aria-expanded'));assert.ok(read('extension/wiki-theme.js').includes('.aqwc-map-overview-single'));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const origin='https://aqwwiki.wikidot.com';assert.equal(d.indexKind('/swords/p/14'),'alphabetic');assert.equal(d.indexKind('/sort-by-non-rare-ac-swords/p/6'),'alphabetic');assert.equal(d.matchesDirectory({name:'Necrotic Sword of Doom (Sword)',url:origin+'/necrotic-sword-of-doom-sword'},'Necrotic Sword of Doom'),true);assert.equal(d.matchesDirectory({name:'King’s Blade (AC)',url:origin+'/king-s-blade'},'Kings Blade'),true);assert.equal(d.matchesDirectory({name:'Café',url:origin+'/cafe'},'cafe'),true);const a=href=>({getAttribute:()=>href});assert.equal(JSON.stringify(d.paginationLinks({querySelectorAll:()=>[a('/swords/p/2'),a('/swords/p/14'),a('/guns/p/99'),a('https://evil.example/swords/p/100')]},origin,'/swords')),JSON.stringify(Array.from({length:14},(_,i)=>i+1)));assert.equal(d.isMapOverviewSection('Locations'),true);assert.ok(!read('extension/wiki-list-ownership.js').includes("if(typeof document!=='undefined')init()"));assert.ok(read('extension/wiki-directory.js').includes('styleRegion(content)'));assert.ok(read('extension/wiki-directory.js').includes('styleWeapons(content)'));}

{const materials=read('extension/wiki-materials.js'),bridge=read('extension/bridge.js');for(const name of ['aqwc-farm-overview','aqwc-progress-count','aqwc-progress-detail','aqwc-progress-meter']){assert.ok(materials.includes(name));assert.ok(bridge.includes(name))}assert.ok(materials.includes("n.missing.toLocaleString()+' missing'"));assert.ok(materials.includes('Acquisition details below'));assert.ok(bridge.includes('@container(max-width:620px)'));}

{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const origin='https://aqwwiki.wikidot.com',link=(name,href)=>({textContent:name,getAttribute:()=>href});const rows=[{text:'Location: Fire Avatar',links:[link('Fire Avatar','/fire-avatar')],listDepth:0},{text:"Price: N/A (Reward from the 'Avatar’s Rage' quest)",links:[link('Avatar’s Rage','/galanoth-s-quests#8')],listDepth:0},{text:'Sellback: 0 AC',links:[],listDepth:0},{text:'Notes:',links:[],listDepth:0},{text:'Used to merge War Blade of Strength',links:[link('War Blade of Strength','/war-blade-of-strength')],listDepth:1},{text:'Used to merge items in FireAvatar Merge shop',links:[link('FireAvatar Merge','/fireavatar-merge')],listDepth:1}];const result=api.parseAcquisitionLines(rows,origin);assert.equal(result.locations.length,1);assert.equal(result.quests.length,1);assert.equal(result.quests[0].slug,'galanoth-s-quests');assert.equal(result.shops.length,0);const groups=api.acquisitionGroups({sources:result});assert.equal(groups[0].title,'Quest rewards');assert.equal(groups[1].title,'Locations');assert.equal(api.acquisitionKind('Price: N/A (Dropped by Beast)'), 'drops');const d=read('extension/wiki-directory.js');assert.ok(d.includes('Promise.all(batch.map'));assert.ok(d.includes('readDirectoryCache'));assert.ok(d.includes('attempts.get(n)||0)<2'));assert.ok(read('extension/bridge.js').includes('aqwc-acquisition-grid'));}

{const api=vm.runInNewContext(read('extension/wiki-quest-shop.js')+'\nAQWCQuestShop',{URL});const tab=(href,controls)=>({getAttribute:k=>k==='href'?href:controls});const choices=[{name:'First',tab:tab('#one')},{name:'Second',tab:tab('#two','two')}];assert.equal(api.initialQuestIndex([]),-1);assert.equal(api.initialQuestIndex(choices),0);assert.equal(api.initialQuestIndex(choices,'#two'),1);assert.equal(api.initialQuestIndex(choices,'#unknown'),0);assert.equal(api.initialQuestIndex([{name:'Get some Help',tab:null}]),0);const src=read('extension/wiki-quest-shop.js');assert.ok(src.includes('void openers[initial]()'));assert.ok(src.includes("cards.style.display='none'"));assert.ok(src.includes("if(e.isTrusted)void openQuest()"));assert.ok(src.includes("type:'quest-pin-add',quest:{source,name}"));}

{const html=read('extension/popup.html'),js=read('extension/popup.js');for(const id of ['view-home','view-settings','appearance-background','capture-account','clear-inventory','discard-account'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);for(const tab of ['home','settings']){assert.ok(html.includes('data-view="'+tab+'"'));assert.ok(html.includes('data-panel="'+tab+'"'))}assert.ok(js.includes("showView('home')"));assert.ok(!html.includes('data-panel="sync"'));assert.ok(html.includes('data-panel="settings" hidden'));}

{const popup=read('extension/popup.html');assert.ok(popup.includes('html{color-scheme:dark;width:420px;min-width:420px}'));assert.ok(popup.includes('body{width:420px;min-width:420px;'));assert.ok(!popup.includes('max-width:100vw'));}

{const theme=vm.runInNewContext(read('extension/companion-theme.js')+'\nAQWCTheme');const root=[...read('css/site.css').matchAll(/:root\s*\{([^}]+)\}/g)].at(-1)[1];for(const m of root.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi))assert.equal(theme.tokens[m[1]],m[2]);assert.ok(theme.rootCss.includes('html[data-aqwc-background="companion"]'));const css=theme.recolor('#page-content{background:#171e24;color:#e5f3ff;border:1px solid #40535c}');assert.ok(css.includes('var(--aqwc-theme-panel,#171e24)'));assert.ok(css.startsWith('#page-content{'));assert.equal(theme.recolor('a{color:#ff0000}'),'a{color:#ff0000}');assert.ok(read('extension/popup.html').includes('Cas B Neophyte'));assert.equal(theme.casTokens.selected,'#ff00ff');assert.equal(theme.lightTokens.bg,'#f5f6f8');assert.equal(theme.darkTokens.bg,'#101010');assert.equal(theme.darkTokens.panel,'#181818');assert.ok(theme.rootCss.includes('html[data-aqwc-background="dark"]'));assert.ok(read('extension/popup.html').includes('Companion (default)'));assert.ok(read('extension/popup.js').includes("background:bg.value,banner:'prometheus',panel:'integrated'"));assert.ok(read('extension/wiki-first-paint.js').includes("companion:'#0b1420'"));assert.ok(read('extension/worker.js').includes("'companion','dark','light','cas'"));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});assert.equal(JSON.stringify(d.exactCandidates('Necrotic Sword of Doom','/swords')),'["necrotic-sword-of-doom","necrotic-sword-of-doom-sword"]');assert.equal(JSON.stringify(d.exactCandidates('Infernal Flame Pyromancer','/armors')),'["infernal-flame-pyromancer","infernal-flame-pyromancer-armor"]');assert.equal(d.exactCandidates('Example','/sort-by-rare-swords').length,0);}

{const html=read('extension/popup.html'),js=read('extension/popup.js'),directory=read('extension/wiki-directory.js');assert.ok(html.includes('id="first-sync" hidden'));assert.ok(html.includes('quick-start.html'));assert.ok(!html.includes('id="quick-search"'));assert.ok(html.includes('#aqwc-open-wishlist'));assert.ok(html.includes('#aqwc-open-tracker'));assert.ok(read('extension/sync.js').includes("'unlocks'"));assert.ok(read('extension/sync.js').includes("'planner'"));assert.ok(html.indexOf('id="appearance-background"')<html.indexOf('class="action guide-link"'));assert.ok(html.includes('id="revoke-account-button"'));assert.ok(read('extension/account-permission.js').includes('chrome.permissions.remove'));for(const [size,path] of Object.entries(manifest.icons)){assert.ok(read(path.startsWith('extension/')?path:'extension/'+path));assert.equal(manifest.action.default_icon[size]||path,path);}assert.ok(directory.includes('exactController?.abort()'));assert.ok(directory.includes('readWikiHtml(r)'));assert.ok(directory.includes('hydrateCached();load.addEventListener'));assert.ok(read('extension/quick-start.md').includes('Browser QA before public release'));}

(async()=>{
 const origin='https://aqwwiki.wikidot.com',enc=new TextEncoder(),dec=new TextDecoder();
 let title='Necrotic Sword of Doom (Sword)',category='/swords',requests=0;
 const ctx={URL,AbortController,TextDecoder,setTimeout,clearTimeout,document:{createElement:()=>({content:{querySelector:s=>s==='#page-title'?{textContent:title}:s==='#page-content'?{}:null,querySelectorAll:()=>[{getAttribute:()=>category}]}})},fetch:async()=>{requests++;return {ok:true,headers:{get:()=> 'text/html'},body:{getReader:()=>{let read=false;return {read:async()=>read?{done:true}:(read=true,{done:false,value:enc.encode('<html>fixture</html>')}),releaseLock(){}}}}}}};
 const fixtureDocument=ctx.document;delete ctx.document;const api=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',ctx);ctx.document=fixtureDocument;
 let matches=[];const result=await api.lookupExactDirectory('Necrotic Sword of Doom','/swords',origin,new AbortController().signal,r=>matches.push(r));
 assert.equal(result.name,title);assert.ok(matches.length>=1);assert.equal(requests,2);
 category='/armors';matches=[];assert.equal(await api.lookupExactDirectory('Necrotic Sword of Doom','/swords',origin,new AbortController().signal,r=>matches.push(r)),null);assert.equal(matches.length,0);
 const controller=new AbortController();controller.abort();const before=requests;assert.equal(await api.lookupExactDirectory('Necrotic Sword of Doom','/swords',origin,controller.signal),null);assert.equal(requests,before);
 let cancelled=false,released=false;await assert.rejects(api.readWikiHtml({body:{getReader:()=>({read:async()=>({done:false,value:new Uint8Array(4000001)}),cancel:async()=>{cancelled=true},releaseLock(){released=true}})}}),/Page too large/);assert.ok(cancelled&&released);
 console.log('Exact directory search: category validation, cancellation, early results and bounded response passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{const theme=vm.runInNewContext(read('extension/companion-theme.js')+'\nAQWCTheme');assert.equal(theme.recolor('a{color:#fff;background:#000}'),'a{color:var(--aqwc-theme-whiteText,#fff);background:var(--aqwc-theme-blackSurface,#000)}');assert.equal(theme.lightTokens.whiteText,'#172b40');assert.equal(theme.lightTokens.blackSurface,'#ffffff');for(const selector of ['#top-bar','#aqwc-banner-backdrop','.aqwc-index-entry','.aqwc-item-artwork','.aqwc-home-surface','.aqwc-map-directory-card','.aqwc-faction-card','.aqwc-shop-preview'])assert.ok(theme.lightWikiCss.includes(selector));for(const selector of ['.aqwc-inline-farm','.aqwc-quest-card','.aqwc-acquisition-card'])assert.ok(theme.lightShadowCss.includes(selector));assert.ok(read('extension/wiki-theme.js').includes('theme.lightWikiCss'));assert.equal((read('extension/bridge.js').match(/lightShadowCss/g)||[]).length,2);assert.ok(read('extension/popup.js').includes('theme.lightPopupCss'));assert.ok(!read('extension/bridge.js').includes("card.className='aqwc-card'+"));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const origin='https://aqwwiki.wikidot.com';assert.equal(d.categoryIconKey('/housing',origin),'houses');assert.equal(d.categoryIconKey('/capes-back-items',origin),'capes-back-items');assert.equal(d.categoryIconKey('/swords',origin),null);assert.equal(d.categoryIconKey('https://evil.example/armors',origin),null);assert.equal(d.categoryImageUrl('javascript:alert(1)',origin),null);assert.equal(d.categoryImageUrl('https://evil.example/a.png',origin),null);const img={getAttribute:k=>k==='src'?'https://aqwwiki.wdfiles.com/local--files/main/armor.png':null};const a={getAttribute:k=>k==='href'?'/armors':null,querySelectorAll:()=>[img],parentElement:null};assert.equal(d.homepageIcons({querySelectorAll:()=>[a]},origin).armors,'https://aqwwiki.wdfiles.com/local--files/main/armor.png');assert.ok(read('extension/wiki-theme.js').includes('.aqwc-category-home-icon'));assert.ok(read('extension/wiki-directory.js').includes('addCategoryIcon(a,key)'));}

{const t=vm.runInNewContext(read('extension/companion-theme.js')+'\nAQWCTheme');assert.equal(t.lightTokens.bg,'#f5f6f8');assert.equal(t.lightTokens.panel,'#ffffff');assert.equal(t.lightTokens.panel2,'#edf0f3');for(const css of [t.lightWikiCss,t.lightPopupCss]){assert.ok(css.includes('background:var(--aqwc-theme-bg)!important'));assert.ok(css.includes('color:var(--aqwc-theme-txt)!important'));assert.ok(css.includes('::placeholder'))}assert.ok(t.lightWikiCss.includes('#main-content'));assert.ok(t.lightPopupCss.includes('#inventory-summary[data-synced="true"]'));}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});for(const [i,key] of ['armors','capes-back-items','classes','enhancements','grounds','helmets-hoods','houses','floor-items','wall-items','misc-items','necklaces','pets','weapons'].entries())assert.equal(d.categorySpriteIndex(key),i);assert.equal(d.categorySpriteIndex('unknown'),-1);assert.ok(JSON.parse(read('extension/manifest.json')).web_accessible_resources[0].resources.includes('category-icons.png'));assert.ok(read('extension/wiki-directory.js').includes("li.querySelector(':scope > ul')"));assert.ok(read('extension/wiki-directory.js').includes("a.querySelector(':scope > .aqwc-category-glyph')"));assert.ok(read('extension/wiki-theme.js').includes('background-size:1300% 100%'));}

{const sprite=fs.readFileSync(path.join(__dirname,'..','extension/category-icons.png'));assert.equal(sprite.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(sprite.readUInt32BE(16),338);assert.equal(sprite.readUInt32BE(20),26);const ctx=vm.createContext({URL,chrome:{runtime:{getURL:p=>'chrome-extension://fixture/'+p}}});const d=vm.runInContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',ctx);ctx.document={createElement:()=>({style:{},dataset:{},children:[],append(x){this.children.push(x)},setAttribute(){}})};const a={children:[],querySelector(){return this.children.find(x=>x.className.includes('aqwc-category-glyph'))},prepend(x){this.children.unshift(x)},classList:{add(){}}};d.addCategoryIcon(a,'armors');d.addCategoryIcon(a,'armors',true);assert.equal(a.children.length,1);assert.equal(a.children[0].children.length,1);assert.equal(a.children[0].children[0].style.backgroundPosition,'0% 50%');}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const pending=[];let count=0;const schedule=d.coalescedUpdate(()=>count++,fn=>pending.push(fn));schedule();schedule();schedule();assert.equal(pending.length,1);pending.shift()();assert.equal(count,1);schedule();pending.shift()();assert.equal(count,2);}
(async()=>{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const cache=new Map();let time=1000,calls=0;const now=()=>time;const request=()=>{calls++;if(calls===1)throw Error('temporary');return ['art.png']};const first=api.previewCacheRequest(cache,'a',request,now);assert.equal(first,api.previewCacheRequest(cache,'a',request,now));assert.equal((await first).length,0);assert.equal((await api.previewCacheRequest(cache,'a',request,now)).length,0);assert.equal(calls,1);time+=15001;assert.equal((await api.previewCacheRequest(cache,'a',request,now))[0],'art.png');time+=60000;assert.equal((await api.previewCacheRequest(cache,'a',request,now))[0],'art.png');assert.equal(calls,2);console.log('Preview cache: in-flight deduplication, transient failure cooldown and successful reuse passed.');})().catch(e=>{console.error(e);process.exitCode=1});

// Compact trackers: real saved checks, rollover, bounded read-only projection and sender scope.
(async()=>{
 const mini=vm.runInNewContext(read('extension/mini-tracker.js')+'\nAQWCMiniTracker');
 const now=new Date('2026-11-27T05:00:00Z');
 assert.equal(mini.period('daily',now),'d:2026-11-27');assert.equal(mini.period('weekly',now),'w:2026-11-20');
 assert.equal(mini.period('weekly',new Date('2026-11-27T05:01:00Z')),'w:2026-11-27');
 const sample={pinned:[{id:'a',name:'Daily quest',freq:'daily',acceptJoin:'/join timeinn',join:'/join ultraezrajal',secret:'private'},{id:'gramiel-weekly',name:'Gramiel',freq:'weekly'},{id:'b',name:'Weekly quest',freq:'weekly',join:'/join ultradage',acceptJoin:'/join bad;command'},{id:'a',name:'Duplicate',freq:'daily'},{id:'legion-ex',name:'Legacy',freq:'daily'}],checks:{'d:2026-11-27|a':true,'w:2026-11-20|gramiel-echoes-weekly':true,'w:2026-11-13|b':true}};
 const routines=mini.readRoutines({getItem(k){assert.equal(k,'aqw-companion-planner-v09');return JSON.stringify(sample)}},now);
 assert.equal(JSON.stringify(routines.entries),JSON.stringify([{id:'a',name:'Daily quest',freq:'daily',state:'done',join:'/join timeinn'},{id:'gramiel-weekly',name:'Gramiel',freq:'weekly',state:'alternative'},{id:'b',name:'Weekly quest',freq:'weekly',state:'todo',join:'/join ultradage'}]));
 assert.equal(mini.readRoutines({getItem(){return '{broken'}},now),null);
 assert.equal(mini.readRoutines({getItem(){return JSON.stringify({pinned:Array(251).fill(sample.pinned[0])})}},now),null);
 const store={},chromeMock={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async set(obj){Object.assign(store,obj)},async get(k){return {[k]:store[k]}}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,cleanGoalStatus})',{chrome:chromeMock,URL,TextEncoder});
 const main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0},popup={url:'chrome-extension://test/popup.html'},wiki={url:'https://aqwwiki.wikidot.com/void-aura',frameId:0};
 const query={type:'mini-tracker-read'},status={goals:[{name:'Goal',progress:43}],pins:[],complete:true,routines};
 assert.equal((await api.handle(query,popup)).snapshot,null);
 assert.equal((await api.handle({type:'goal-status-publish',status},wiki)).ok,false);
 assert.equal((await api.handle({type:'goal-status-publish',status},main)).ok,true);
 assert.equal((await api.handle(query,wiki)).ok,false);assert.equal((await api.handle(query,main)).ok,false);
 const snapshot=(await api.handle(query,popup)).snapshot;assert.equal(snapshot.goals[0].progress,43);assert.equal(snapshot.routines.entries[0].state,'done');assert.equal(snapshot.pins,undefined);assert.equal(snapshot.routines.entries[0].join,'/join timeinn');assert.equal(snapshot.routines.entries[2].join,'/join ultradage');assert.equal(api.cleanGoalStatus({...status,routines:{...routines,entries:[{name:'Bad',freq:'daily',state:'todo',join:'/join bad\ncommand'}]}}).routines.entries[0].join,undefined);
 assert.equal(api.cleanGoalStatus({...status,routines:{...routines,entries:[{name:'a',freq:'monthly',state:'done'}]}}).routines,null);
 assert.equal(api.cleanGoalStatus({...status,routines:undefined}).routines,null);
 const html=read('extension/popup.html');assert.ok(html.includes('height:560px;max-height:560px'));assert.ok(html.includes('class="panel-shell"'));assert.ok(html.includes('id="mini-goals"'));assert.ok(html.includes('id="mini-routines"'));
 assert.ok(read('extension/wishlist-queue.js').includes('AQWCMiniTracker?.readRoutines(localStorage)'));
 console.log('Mini trackers: saved manual checks, reset boundaries, exclusive alternative, validation and popup-only access passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Popup list previews: independent expansion, live refresh, accurate remainder counts.
(async()=>{
 class El{constructor(tag){this.tag=tag;this.children=[];this.style={};this.dataset={};this.attrs={};this.hidden=false;this.events={}}append(...children){this.children.push(...children)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}}
 const goals=new El('div'),routines=new El('div'),updated=new El('p');const nodes={'mini-goals':goals,'mini-routines':routines,'mini-updated':updated};
 const doc={getElementById:id=>nodes[id],createElement:t=>new El(t),addEventListener(){},hidden:false};
 let snapshot={goals:Array.from({length:6},(_,i)=>({name:'Goal '+i,progress:i*10})),complete:true,at:1,routines:{dailyPeriod:'d',weeklyPeriod:'w',entries:[...Array.from({length:7},(_,i)=>({name:'D'+i,freq:'daily',state:'todo',...(i===1?{join:'/join invalid;command'}:i===2?{}:{join:'/join daily'+i})})),...Array.from({length:5},(_,i)=>({name:'W'+i,freq:'weekly',state:'done',join:'/join weekly'+i}))]}};
 let poll,copied=[],reset,failCopy=false;vm.runInNewContext(read('extension/mini-popup.js'),{document:doc,AQWCMiniTracker:{period:f=>f==='daily'?'d':'w'},chrome:{runtime:{sendMessage:async()=>({ok:true,snapshot})}},setInterval:f=>{poll=f},navigator:{clipboard:{async writeText(value){if(failCopy)throw Error('blocked');copied.push(value)}}},setTimeout:f=>{reset=f;return 1},clearTimeout(){}});await new Promise(r=>setImmediate(r));
 const list=(root,key)=>root.children.find(x=>x.id==='mini-rows-'+key), visible=(root,key)=>list(root,key).children.filter(x=>!x.hidden).length, toggle=(root,key)=>root.children.find(x=>x.attrs['aria-controls']==='mini-rows-'+key);
 assert.equal(visible(goals,'wishlist'),4);assert.equal(visible(routines,'daily'),4);assert.equal(visible(routines,'weekly'),4);
 const copy=(freq,i)=>list(routines,freq).children[i].children.find(x=>x.className==='mini-join');
 assert.equal(copy('daily',1),undefined);assert.equal(copy('daily',2),undefined);assert.equal(copy('daily',0).title,'Copy /join daily0');
 await copy('daily',0).events.click();assert.equal(copied[0],'/join daily0');assert.equal(copy('daily',0).textContent,'Copied ✓');reset();assert.equal(copy('daily',0).textContent,'/join daily0 ⧉');
 await copy('weekly',0).events.click();assert.equal(copied[1],'/join weekly0');failCopy=true;await copy('weekly',1).events.click();assert.equal(copy('weekly',1).textContent,'Copy failed · retry');failCopy=false;
 assert.equal(toggle(goals,'wishlist').textContent,'Show 2 more +');assert.equal(toggle(routines,'daily').textContent,'Show 3 more +');assert.equal(toggle(routines,'weekly').textContent,'Show 1 more +');
 toggle(routines,'daily').events.click();assert.equal(visible(routines,'daily'),7);assert.equal(visible(routines,'weekly'),4);await copy('daily',6).events.click();assert.equal(copied[2],'/join daily6');assert.equal(toggle(routines,'daily').attrs['aria-expanded'],'true');
 snapshot={...snapshot,at:2};await poll();assert.equal(visible(routines,'daily'),7);toggle(routines,'daily').events.click();assert.equal(visible(routines,'daily'),4);
 snapshot={...snapshot,goals:snapshot.goals.slice(0,4)};await poll();assert.equal(visible(goals,'wishlist'),4);assert.equal(toggle(goals,'wishlist'),undefined);
 console.log('Mini tracker previews: four rows, independent expansion/collapse, refresh persistence and no unnecessary button passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

// Bidirectional recurring checks: queue, exact pinned task, reset, conflicts, acknowledgement and undo.
(async()=>{
 const stored={},chromeMock={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async set(obj){Object.assign(stored,obj)},async get(k){return {[k]:stored[k]}}}}};
 let serial=0;const fixed=new Date('2026-11-27T05:01:00Z');class FixedDate extends Date{constructor(...args){super(...(args.length?args:[fixed.getTime()]))}static now(){return fixed.getTime()}}
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,currentRoutinePeriod})',{chrome:chromeMock,URL,TextEncoder,Date:FixedDate,crypto:{randomUUID:()=>String(++serial)}});
 const mini=vm.runInNewContext(read('extension/mini-tracker.js')+'\nAQWCMiniTracker',{Date:FixedDate});
 const main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0},popup={url:'chrome-extension://test/popup.html'},wiki={url:'https://aqwwiki.wikidot.com/void-aura',frameId:0};
 const daily=mini.period('daily',fixed),weekly=mini.period('weekly',fixed);
 const catalog=[{id:'a',freq:'daily',name:'A'},{id:'b',freq:'weekly',name:'B'},{id:'gramiel-weekly',freq:'weekly',name:'Gramiel',exclusiveGroup:'g'},{id:'gramiel-echoes-weekly',freq:'weekly',name:'Echoes',exclusiveGroup:'g'}];
 let planner={pinned:catalog.slice(0,3),checks:{[weekly+'|gramiel-echoes-weekly']:true}};
 const source=read('index.html'),start=source.indexOf('function applyExtensionRoutineChecks('),end=source.indexOf('function initWikiWishlistQueue()',start);
 const apply=vm.runInNewContext(source.slice(start,end)+'\napplyExtensionRoutineChecks',{taskPeriod:(f,n)=>mini.period(f,n),taskCatalog:catalog,routineIsRecurring:()=>true,Date:FixedDate});
 const projection=()=>({...mini.readRoutines({getItem:()=>JSON.stringify(planner)},fixed),canEdit:true});
 const status=()=>({goals:[{name:'Goal',progress:20}],pins:[],complete:true,routines:projection()});
 const pub=()=>api.handle({type:'goal-status-publish',status:status()},main),snapshot=()=>api.handle({type:'mini-tracker-read'},popup),queue=()=>api.handle({type:'routine-check-read'},main);
 await api.handle({type:'goal-status-publish',status:{...status(),routines:{...projection(),canEdit:false}}},main);
 const set=(taskId,freq,done,period=freq==='daily'?daily:weekly,sender=popup)=>api.handle({type:'routine-check-set',taskId,freq,period,done},sender);
 assert.equal((await set('a','daily',true)).ok,false);await pub();
 assert.equal((await set('a','daily',true,daily,wiki)).ok,false);assert.equal((await set('a','daily',true,daily,main)).ok,false);assert.equal((await queue()).entries.length,0);
 assert.equal((await set('a','daily',true,'d:2026-11-26')).ok,false);assert.equal((await set('missing','daily',true)).ok,false);assert.equal((await set('gramiel-weekly','weekly',true)).ok,false);
 assert.equal((await set('a','daily',true)).pending,true);assert.equal((await set('a','daily',true)).pending,true);assert.equal((await set('b','weekly',true)).pending,true);
 assert.equal((await queue()).entries.length,2);assert.equal((await snapshot()).pending.length,2);assert.equal((await snapshot()).snapshot.routines.entries[0].state,'todo');
 assert.equal((await api.handle({type:'routine-check-read'},wiki)).ok,false);
 async function sync(){const entries=(await queue()).entries;const r=apply(planner,entries,fixed);planner={...planner,checks:r.checks};assert.equal((await api.handle({type:'routine-check-ack',results:r.results,routines:projection()},popup)).ok,false);assert.equal((await api.handle({type:'routine-check-ack',results:r.results,routines:projection()},main)).ok,true);return r;}
 let r=await sync();assert.equal(r.changed,true);assert.equal(planner.checks[daily+'|a'],true);assert.equal(planner.checks[weekly+'|b'],true);assert.equal((await snapshot()).pending.length,0);assert.equal((await snapshot()).snapshot.routines.entries[0].state,'done');assert.equal((await snapshot()).snapshot.goals[0].progress,20);
 await set('a','daily',false);await sync();assert.equal(planner.checks[daily+'|a'],false);assert.equal((await snapshot()).snapshot.routines.entries[0].state,'todo');
 await set('a','daily',true);planner.pinned=planner.pinned.filter(t=>t.id!=='a');r=await sync();assert.equal(r.results[0].status,'missing');assert.equal((await snapshot()).notice,'A quest is no longer pinned.');
 r=apply(planner,[{id:'z',taskId:'b',freq:'weekly',period:'w:2026-11-20',done:false},{id:'y',taskId:'gramiel-weekly',freq:'weekly',period:weekly,done:true}],fixed);assert.equal(r.results[0].status,'reset');assert.equal(r.results[1].status,'conflict');assert.equal(r.changed,false);assert.equal(r.checks[weekly+'|b'],true);
 console.log('Popup check roundtrip: trusted scope, readiness, queued/confirmed separation, duplicates, undo, reset, unpin, conflicts and snapshot integrity passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
(async()=>{
 class El{constructor(){this.children=[];this.style={};this.dataset={};this.attrs={};this.events={};this.hidden=false}append(...items){this.children.push(...items)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}}
 const goals=new El(),routines=new El(),updated=new El(),nodes={'mini-goals':goals,'mini-routines':routines,'mini-updated':updated};
 const snap={goals:[],complete:true,at:1,routines:{canEdit:true,dailyPeriod:'d',weeklyPeriod:'w',entries:[{id:'a',name:'Quest A',freq:'daily',state:'todo',join:'/join timeinn'},{id:'b',name:'Quest B',freq:'weekly',state:'done'}]}};
 let pending=[],poll,requests=[];const document={getElementById:id=>nodes[id],createElement:()=>new El(),addEventListener(){},hidden:false};
 const sendMessage=async msg=>{if(msg.type==='mini-tracker-read')return {ok:true,snapshot:snap,pending};requests.push(msg);pending=[{taskId:msg.taskId,freq:msg.freq,period:msg.period,done:msg.done}];return {ok:true,pending:true}};
 vm.runInNewContext(read('extension/mini-popup.js'),{document,AQWCMiniTracker:{period:f=>f==='daily'?'d':'w'},chrome:{runtime:{sendMessage}},setInterval:f=>poll=f});await new Promise(r=>setImmediate(r));
 const button=f=>routines.children.find(x=>x.id==='mini-rows-'+f).children[0].children[0];
 assert.equal(button('daily').attrs['aria-pressed'],'false');assert.equal(button('daily').textContent,'✓');assert.equal(button('daily').dataset.state,'todo');await button('daily').events.click();assert.equal(requests[0].done,true);assert.equal(button('daily').textContent,'…');assert.equal(button('daily').disabled,true);
 snap.routines.entries[0].state='done';pending=[];await poll();assert.equal(button('daily').attrs['aria-pressed'],'true');assert.equal(button('daily').textContent,'✓');assert.equal(button('daily').dataset.state,'done');await button('daily').events.click();assert.equal(requests[1].done,false);
 pending=[];snap.routines.canEdit=false;await poll();assert.equal(button('daily').disabled,true);assert.equal(button('weekly').disabled,true);
 console.log('Popup controls: mark, pending, confirmed, undo and old-site disabled state passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 const stored={},sent=[];let restricted=false;
 const chrome={runtime:{id:'id',getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(v){restricted=v.accessLevel==='TRUSTED_CONTEXTS'},async set(v){Object.assign(stored,v)},async get(k){return {[k]:stored[k]}}}},tabs:{async query(){return [{id:1,url:'https://aqwwiki.wikidot.com/void-aura'},{id:2,url:'https://example.org/'},{id:3},{id:4,url:'https://aqwwiki.wikidot.com/classes'},{id:5,url:'https://cptmundo.github.io/AQW-Companion/'}]},async sendMessage(id,msg,opts){sent.push({id,msg,opts});if(id===3)throw Error('No receiving end');return {ok:true}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle,notifyTabs})',{chrome,URL,TextEncoder});
 const result=await api.handle({type:'wiki-appearance-save',appearance:{background:'light'}},{url:'chrome-extension://test/popup.html'});
 assert.equal(restricted,true);assert.equal(result.delivered,3);assert.deepEqual(sent.map(x=>x.id),[1,3,4,5]);assert.ok(sent.every(x=>x.msg.type==='aqwc-theme-changed'&&Object.keys(x.msg).length===1&&x.opts.frameId===0));
 assert.equal((await api.handle({type:'wiki-appearance-read'},{url:'https://aqwwiki.wikidot.com/classes',frameId:0})).appearance.background,'light');
 const main={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0};assert.equal((await api.handle({type:'wiki-appearance-save',appearance:{background:'stars'}},main)).appearance.background,'stars');assert.equal((await api.handle({type:'wiki-appearance-read'},{url:'https://aqwwiki.wikidot.com/classes',frameId:0})).appearance.background,'stars');assert.equal((await api.handle({type:'wiki-appearance-save',appearance:{background:'dark'}},{...main,frameId:1})).ok,false);
 console.log('Theme notification dispatch: all eligible tabs, absent receivers, trusted storage restriction, readback passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.ok(!read("extension/popup.html").includes("appearance-reset"));assert.ok(!read("extension/popup.js").includes("appearance-reset"));assert.ok(read("extension/popup.html").includes('value="companion"'));assert.ok(read("extension/popup.html").includes("#75e3a4"));

// Pending intent moves rows immediately, without falsely confirming checks or mixing frequencies.
(async()=>{
 class El{constructor(){this.children=[];this.style={};this.dataset={};this.attrs={};this.events={};this.hidden=false}append(...items){this.children.push(...items)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}}
 const goals=new El(),routines=new El(),updated=new El(),nodes={'mini-goals':goals,'mini-routines':routines,'mini-updated':updated};
 const task=(id,freq,state='todo')=>({id,name:id,freq,state,join:'/join timeinn'});
 const snapshot={goals:[],complete:true,at:1,routines:{canEdit:true,dailyPeriod:'d',weeklyPeriod:'w',entries:[task('D1','daily'),task('D2','daily','done'),task('D3','daily'),task('D4','daily'),task('D5','daily'),task('D6','daily','alternative'),task('W1','weekly'),task('W2','weekly','done'),task('W3','weekly')]}};
 let pending=[],poll,dailyPeriod='d';const doc={getElementById:id=>nodes[id],createElement:()=>new El(),addEventListener(){},hidden:false};
 const sendMessage=async m=>{if(m.type==='mini-tracker-read')return {ok:true,snapshot,pending};pending=[{taskId:m.taskId,freq:m.freq,period:m.period,done:m.done}];return {ok:true,pending:true}};
 vm.runInNewContext(read('extension/mini-popup.js'),{document:doc,AQWCMiniTracker:{period:f=>f==='daily'?dailyPeriod:'w'},chrome:{runtime:{sendMessage}},setInterval:f=>poll=f});await new Promise(r=>setImmediate(r));
 const rows=f=>routines.children.find(x=>x.id==='mini-rows-'+f).children;
 const names=f=>rows(f).map(x=>x.children[1].textContent);
 const button=(f,id)=>rows(f).find(x=>x.children[1].textContent===id).children[0];
 const group=f=>routines.children.find(x=>x.className==='mini-group'&&x.children[0].textContent===f).children[1].textContent;
 assert.deepEqual(names('daily'),['D1','D3','D4','D5','D6','D2']);
 await button('daily','D1').events.click();assert.deepEqual(names('daily'),['D3','D4','D5','D6','D1','D2']);assert.equal(button('daily','D1').dataset.state,'pending');assert.equal(button('daily','D1').attrs['aria-pressed'],'false');assert.equal(group('Daily'),'1 checked · 6 pinned');assert.equal(rows('daily').filter(x=>!x.hidden).length,4);assert.deepEqual(names('weekly'),['W1','W3','W2']);
 snapshot.routines.entries[0].state='done';pending=[];await poll();assert.equal(group('Daily'),'2 checked · 6 pinned');assert.equal(button('daily','D1').dataset.state,'done');
 await button('daily','D1').events.click();assert.equal(names('daily')[0],'D1');assert.equal(button('daily','D1').dataset.state,'pending');assert.equal(group('Daily'),'2 checked · 6 pinned');
 // Rejected/cleared undo rolls back to confirmed ordering.
 pending=[];await poll();assert.deepEqual(names('daily'),['D3','D4','D5','D6','D1','D2']);
 await button('weekly','W1').events.click();assert.deepEqual(names('weekly'),['W3','W1','W2']);assert.deepEqual(names('daily'),['D3','D4','D5','D6','D1','D2']);
 pending=[{taskId:'D3',freq:'daily',period:'old',done:true}];await poll();assert.equal(names('daily')[0],'D3');
 dailyPeriod='new';await poll();assert.deepEqual(names('daily'),['D1','D2','D3','D4','D5','D6']);assert.equal(button('daily','D3').dataset.state,'unknown');
 console.log('Completed quests last: independent stable ordering, pending check/undo, confirmed counts, rollback, reset and four-row preview passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{const guide=read("extension/quick-start.html");assert.ok(guide.includes("Import &amp; Sync"));assert.ok(guide.includes("Enable inventory export"));for(const name of ["sync","appearance","tracker"])assert.ok(read("extension/guide-images/"+name+".png"));assert.ok(read("index.html").includes("extension/quick-start.html"));assert.equal(manifest.icons["128"],"icons/store128.png");console.log("Release guide, store icon and site link checked.");}

(async()=>{
 // Reproduce a moving default order across pages, with a stable sort fallback.
 const origin='https://account.aq.com',count=2392;
 const rows=Array.from({length:count},(_,i)=>({ID:i+1,Name:'Item '+i,Type:'Item',Count:1,Bank:i%2}));
 const calls=[];let mode='bulk',inFlight=0,peak=0;
 const ctx={URL,AbortSignal,location:{origin,pathname:'/AQW/Inventory'},performance:{getEntriesByType:()=>[{name:origin+'/AQW/InventoryData?filter=ignored&sort=ignored'}]},setTimeout:f=>f(),fetch:async(url)=>{
  const u=new URL(url),skip=Number(u.searchParams.get('skip')),take=Number(u.searchParams.get('take')),sort=u.searchParams.get('sort');calls.push({skip,take,sort});
  assert.equal(u.searchParams.has('filter'),false);
  if(sort){inFlight++;peak=Math.max(peak,inFlight);await Promise.resolve();inFlight--;}
  if(mode==='reject-bulk'&&take>100)return {ok:false,status:400};
  const limit=(mode==='cap'||mode==='overlap'||mode==='incomplete')?Math.min(100,take):take;
  let data=rows.slice(skip,skip+limit);
  if(skip===100&&mode==='overlap')data=rows.slice(99,199);
  if(skip===100&&mode==='incomplete')data=data.slice(0,99);
  if(mode==='duplicate'&&take===count)data[100]={...data[99]};
  if(mode==='invalid-id'&&take===count)data[100]={...data[100],ID:' '};
  return {ok:true,json:async()=>({data,totalCount:mode==='changed'&&take===count?count+1:count})};
 }};
 const capture=vm.runInNewContext(read('extension/account-capture.js')+'\ncaptureAccountInventory',ctx);
 const events=[];assert.equal((await capture(e=>events.push(e))).items.length,count);assert.deepEqual(events.map(e=>e.phase),['connecting','bulk','reading']);assert.equal(events.at(-1).read,count);assert.equal(calls.length,2);assert.equal(calls[1].take,count);
 for(const fallback of ['cap','reject-bulk']){
  mode=fallback;calls.length=0;events.length=0;peak=0;const snap=await capture(e=>events.push(e));assert.equal(events.find(e=>e.phase==='reading').read,0);assert.equal(events.at(-1).read,count);assert.ok(events.some(e=>e.phase==='reading'&&e.read===100&&e.total===count));assert.ok(events.filter(e=>e.phase==='reading').every((e,i,a)=>i===0||e.read>=a[i-1].read));assert.equal(snap.items.length,count);assert.equal(new Set(snap.items.map(x=>x.ID)).size,count);
  assert.equal(calls.length,26);assert.equal(peak,2);for(const call of calls.slice(2))assert.deepEqual(JSON.parse(call.sort),[{selector:'ID',desc:false},{selector:'Bank',desc:false}]);
 }
 for(const [failure,expected] of [['duplicate',/Repeated item ID\/location at row 101 of 2392/],['overlap',/Repeated item ID\/location at row 101 of 2392/],['invalid-id',/Invalid item ID at row 101/],['incomplete',/Incomplete inventory page at offset 100/],['changed',/total changed/]]){mode=failure;await assert.rejects(capture(),expected);}
 console.log('Account capture RC: full 2392-row response, capped and rejected bulk fallback, stable pagination, repeated/invalid rows, incomplete page and total drift checked.');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.ok(read("extension/popup.html").includes('id="account-progress"'));assert.ok(read("extension/account-popup.js").includes("progress.removeAttribute('value')"));console.log("Export progress: pending, real row counts, acknowledged success and failure checked.");

{
 const capture=require('../extension/badge-capture.js');
 const img=(src,alt)=>({getAttribute:k=>k==='src'?src:k==='alt'?alt:null,currentSrc:src});
 const doc={querySelectorAll:()=>[img('https://game.aq.com/game/gamefiles/badges/charbadge-legionrevenant.jpg','Legion Revenant'),img('https://game.aq.com/game/gamefiles/badges/charbadge-legionrevenant.jpg','Legion Revenant'),img('https://evil.example/badges/fake.jpg','Fake'),img('https://game.aq.com/other/avatar.jpg','Avatar')]};
 const value=capture(doc,'https://account.aq.com/CharPage?id=Example');
 assert.equal(value.character,'Example');assert.equal(value.badges.length,1);
 assert.throws(()=>capture(doc,'https://account.aq.com/AQW/Inventory'),/Character Page/);
 assert.throws(()=>capture({querySelectorAll:()=>[]},'https://account.aq.com/CharPage?id=Example'),/No recognized/);
 assert.ok(read('extension/badge-bridge.js').includes("e.origin!==ORIGIN"));
}

(async()=>{
 const snapshot={character:'Example',capturedAt:'2026-11-26T09:00:00Z',badges:[{file:'a.jpg',label:'A'}]};
 let restricted=false;
 const chrome={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){restricted=true},async get(k){return {[k]:snapshot}}}}};
 const api=vm.runInNewContext(read('extension/worker.js')+'\n({handle})',{chrome,URL,TextEncoder});
 const origin='https://cptmundo.github.io',main={url:origin+'/AQW-Companion/',frameId:0};
 assert.equal((await api.handle({type:'badge-stage-read'},main)).snapshot,snapshot);assert.equal(restricted,true);
 for(const sender of [{...main,frameId:1},{...main,url:origin+'/other/'},{...main,url:'https://aqwwiki.wikidot.com/'}])assert.equal((await api.handle({type:'badge-stage-read'},sender)).ok,false);
 let posted;const win={addEventListener(k,f){this[k]=f},postMessage(m){posted=m}};win.top=win;
 vm.runInNewContext(read('extension/badge-bridge.js'),{window:win,location:{origin,pathname:'/AQW-Companion/'},chrome:{runtime:{sendMessage:m=>api.handle(m,main)},storage:{local:{get(){throw Error('untrusted storage blocked')}}}}});
 await win.message({source:win,origin,data:{channel:'aqwc-badge-capture-v1',type:'request',requestId:'test-1'}});assert.equal(posted.snapshot,snapshot);
 console.log('Protected badge storage regression: service worker + bridge roundtrip passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{const h=read('extension/popup.html');const home=h.slice(h.indexOf('id="view-home"'),h.indexOf('id="view-settings"'));const settings=h.slice(h.indexOf('id="view-settings"'));for(const id of ['one-click-inventory','one-click-badges','one-click-inventory-progress','one-click-badges-progress','one-click-inventory-status','one-click-badges-status'])assert.ok(home.includes('id="'+id+'"'));for(const id of ['enable-account-button','repair-account-button','discard-badges','capture-account','capture-badges','account-progress'])assert.ok(settings.includes('id="'+id+'"'));assert.ok(home.indexOf('id="one-click-inventory"')<home.indexOf('id="mini-goals"'));assert.ok(!h.includes('data-view="sync"'));assert.ok(read('index.html').includes('id="aqwc-unified-progress"'));console.log('Unified sync buttons, progress and manual fallback verified.');}

(async()=>{
 const stored={}, sent=[],states=[];
 const snapshot={items:[{ID:'1',Name:'Void Aura',Type:'Item',Count:100,Bank:0}],reportedTotal:1,exportedAt:'2026-11-26T09:00:00Z'};
 const tab={id:7,url:'https://account.aq.com/AQW/Inventory',status:'complete'},site={id:8,url:'https://cptmundo.github.io/AQW-Companion/'};
 let fail=false,api,random=0,injectedResult=snapshot;
 const chrome={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},permissions:{contains:async()=>false},storage:{local:{async setAccessLevel(){},async get(k){return {[k]:stored[k]}},async set(obj){Object.assign(stored,obj);if(obj['aqwc-one-click-status-v1'])states.push(JSON.parse(JSON.stringify(obj['aqwc-one-click-status-v1'])));},async remove(k){delete stored[k]}}},tabs:{async get(){return tab},async query(){return [site]},async sendMessage(id,m){sent.push(m);if(m.type==='one-click-ping')return {ready:true};return fail?{id:m.id,ok:false,saved:false,error:'Test save failure'}:{id:m.id,ok:true,saved:true,count:1}}},scripting:{async executeScript(o){if(o.args?.length===1)return [{result:true}];await api.handle({type:'one-click-progress',id:o.args[1],progress:{phase:'reading',read:1,total:1}},{url:tab.url,frameId:0,tab:{id:7}});return [{result:injectedResult}]}}};
 const context={chrome,URL,TextEncoder,crypto:{randomUUID:()=>('00000000-0000-4000-8000-'+String(++random).padStart(12,'0'))},setTimeout,clearTimeout,captureAccountInventory:()=>{},captureCharacterBadges:()=>{}};
 api=vm.runInNewContext(read('extension/unified-sync.js')+'\n'+read('extension/worker.js')+'\n({handle})',context);
 const popup={url:'chrome-extension://test/popup.html'};
 assert.equal((await api.handle({type:'one-click-start',kind:'inventory',tabId:7},{url:site.url,frameId:0})).ok,false);
 const result=await api.handle({type:'one-click-start',kind:'inventory',tabId:7},popup);assert.equal(result.ok,true);
 assert.equal(stored['aqwc-inventory-v1'].items[0].Count,100);assert.equal(stored['aqwc-account-stage-v1'],undefined);
 assert.ok(states.some(x=>x.inventory?.read===1&&x.inventory?.total===1));assert.equal(states.at(-1).inventory.phase,'done');
 fail=true;snapshot.items[0].Count=200;
 const failed=await api.handle({type:'one-click-start',kind:'inventory',tabId:7},popup);
 assert.equal(failed.ok,false);assert.equal(stored['aqwc-inventory-v1'].items[0].Count,100);assert.equal(stored['aqwc-account-stage-v1'].snapshot.items[0].Count,200);assert.equal(states.at(-1).inventory.phase,'error');
 assert.equal(sent.filter(x=>x.type==='one-click-apply').length,2);
 injectedResult={captureError:'Incomplete inventory page. No inventory was changed.'};const captureFail=await api.handle({type:'one-click-start',kind:'inventory',tabId:7},popup);assert.equal(captureFail.ok,false);assert.match(captureFail.error,/Incomplete inventory page/);
 injectedResult=undefined;const missing=await api.handle({type:'one-click-start',kind:'inventory',tabId:7},popup);assert.equal(missing.ok,false);assert.match(missing.error,/did not return an inventory snapshot/);assert.equal(stored['aqwc-inventory-v1'].items[0].Count,100);assert.equal(stored['aqwc-account-stage-v1'].snapshot.items[0].Count,200);assert.equal(sent.filter(x=>x.type==='one-click-apply').length,2);
 console.log('One-click worker: real read count, confirmed commit, failed save preservation and sender restriction passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{const b=vm.runInNewContext(read('extension/wiki-boosts.js')+'\nAQWCBoosts',{URL});const j=x=>JSON.stringify(x);assert.equal(j(b.notes('When equipped, this item does 51% more damage to all monsters.')),'{"all":51}');assert.equal(j(b.notes('Gives 25% more rep, gold, XP and class points when equipped.')),'{"cp":25,"gold":25,"rep":25,"xp":25}');assert.equal(b.notes('When equipped, this item does 75% more damage to Undead Monsters.').undead,75);assert.equal(b.keys('All Tagged').includes('orc'),false);assert.equal(b.keys('All Tagged').includes('drakath'),false);const rows=b.parseRows([{text:'51%',links:[]},{text:'Example',links:[{name:'Example',href:'/example'}],flags:[]},{text:'External',links:[{name:'External',href:'https://evil.example/x'}],flags:[]}],['all'],'weapons');assert.equal(rows.length,1);assert.equal(b.filter(rows,{boosts:['all'],min:51}).length,1);assert.equal(b.filter(rows,{boosts:['all','undead']}).length,0);assert.equal(b.filter(rows,{ownership:'owned',owned:{example:'ambiguous'}}).length,0);assert.equal(b.filter(rows,{min:52}).length,0);console.log('Boost Finder parsing and filtering checked.');}

{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const exchange=[{name:'Dual Blinding Light of Destiny',slug:'dual-blinding-light-of-destiny',target:1}];const parsed={groups:[exchange],incomplete:false};const r=api.reviewedRoutes(parsed,'blinding-light-of-destiny-axe');assert.equal(r.groups.length,2);assert.equal(JSON.stringify(r.groups[0].map(x=>x.target)),'[125,75,1,500,250,1]');assert.equal(api.recipeLabel(r.groups[0],0,'blinding-light-of-destiny-axe'),'Original quest');assert.equal(api.recipeLabel(r.groups[1],1,'blinding-light-of-destiny-axe'),'Exchange dual weapon');assert.equal(api.reviewedRoutes(parsed,'other-item'),parsed);assert.ok(read('extension/wiki-items.js').includes('globalThis.AQWCOriginalItemText=raw'));assert.ok(read('extension/wiki-boosts.js').includes('globalThis.AQWCOriginalItemText||content.textContent'));console.log('BLoD primary route and pre-layout boost text checked.');}

{const b=vm.runInNewContext(read('extension/wiki-boosts.js')+'\nAQWCBoosts',{URL});assert.equal(b.itemTag({getAttribute:k=>k==='src'?'https://aqwwiki.wdfiles.com/local--files/key/aclarge.png':''}),true);assert.equal(b.itemTag({getAttribute:k=>k==='src'?'https://i.imgur.com/art.png':''}),false);assert.ok(!read('extension/wiki-boosts.js').includes("id='aqwc-boost-finder'"));const d=JSON.parse(read('extension/boost-index.json'));assert.ok(d.rows.length>300);assert.equal(d.rows.find(r=>r.slug==='cape-of-awe').boost.xp,25);assert.equal(d.rows.find(r=>r.slug==='blinding-light-of-destiny-axe').boost.undead,75);assert.equal(d.rows.find(r=>r.slug==='necrotic-sword-of-doom-sword').boost.all,51);const h=vm.runInNewContext(read('js/boost-finder.js')+'\nAQWCBoostFinderHelpers',{});const r=d.rows.find(x=>x.slug==='blinding-light-of-destiny-axe');assert.equal(h.ownership(r,[{Name:'Blinding Light of Destiny',Type:'Axe',Count:1,ID:1}],true),'owned');assert.equal(h.ownership(r,[],false),'unknown');assert.equal(h.ownership(r,[],true),'not-found');assert.ok(read('index.html').includes('data-tab="boost-finder" data-parent="explore"'));console.log('Native Boost Finder, index, ownership and Wiki tag checks passed.');}

{const m=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const origin='https://aqwwiki.wikidot.com';const a=(textContent,href)=>({textContent,getAttribute:k=>k==='href'?href:null});const row=(text,links=[],listDepth=0)=>({text,links,listDepth});const cape=[row('Location: Armor of Awe (Shop) - Museum',[a('Armor of Awe (Shop)','/armor-of-awe-shop'),a('Museum','/museum')]),row('Price: N/A'),row('Merge the following:',[],1),row('Cape Relic x1',[a('Cape Relic','/cape-relic')],2),row('Sellback: 0 AC'),row('Description: An AWE-some cape.'),row('Notes:'),row('Required to accept the following quests:'),row('Unrelated quest',[a('Unrelated quest','/other-quests')],1)];const c=m.itemSummary(cape,origin,'cape-of-awe');assert.equal(c.description,'An AWE-some cape.');assert.equal(c.prices.length,0);assert.equal(c.locations[0].links.length,2);assert.equal(c.methods[0].label,'Merge shop');assert.equal(c.methods[0].links[0].slug,'armor-of-awe-shop');const quest=m.itemSummary([row("Price: N/A (Reward from the 'Ultra Engineer' quest)",[a('Ultra Engineer','/timeinn-quests#3')]),row('Description: Proof')],origin,'engineer-insignia');assert.equal(quest.methods[0].label,'Quest reward');assert.equal(quest.methods[0].links[0].hash,'#3');assert.equal(quest.prices.length,0);assert.equal(m.itemSummary([row('Price: 500 AC'),row('Sellback: 125 AC')],origin,'example').prices[0],'500 AC');assert.equal(m.itemSummary([row('Price: 0 AC')],origin,'example').prices[0],'0 AC');assert.equal(m.itemSummary([row('Price: N/A')],origin,'example').prices.length,0);const b=m.itemSummary([row('Price:'),row('0 AC',[],1),row('Merge the following:',[],1),row('Description: An axe')],origin,'blinding-light-of-destiny-axe');assert.equal(b.methods[0].label,'Quest unlock');assert.equal(b.methods[1].label,'Reward shop');assert.equal(b.methods[2].label,'Merge shop');assert.equal(b.prices.length,0);assert.equal(m.itemSummary([row('Description: One'),row('Description: Two')],origin,'example'),null);assert.ok(read('extension/bridge.js').includes('compactItemInformation(info,details,summary)'));console.log('Compact item description, native location links and acquisition methods checked.');}

{const theme=vm.runInNewContext(read('extension/companion-theme.js')+'\nAQWCTheme');assert.equal(theme.starsTokens.bg,'#080910');assert.ok(theme.rootCss.includes('html[data-aqwc-background="stars"]'));assert.ok(theme.starsArt.includes('data:image/svg+xml'));assert.ok(theme.starsCss.includes('aqwc-helm-frame::after'));const h=read('index.html');assert.ok(h.includes('id="aqwc-site-theme"'));assert.ok(!h.includes('id="aqwc-open-boosts"'));assert.ok(h.includes('aqwc-theme-tools aqwc-options-theme'));assert.ok(h.includes('data-tab="boost-finder" data-parent="explore"'));const bridge=read('extension/theme-sync.js');assert.ok(bridge.includes('!e.isTrusted'));assert.ok(bridge.includes('wiki-appearance-save'));assert.ok(bridge.includes('wiki-appearance-read'));assert.ok(bridge.includes('sender.id!==chrome.runtime.id'));assert.ok(read('extension/worker.js').includes("!mainSender(sender)&&!(wiki"));assert.ok(read('extension/bridge.js').includes('right.append(status)'));assert.ok(read('js/site-theme.js').includes('aqwc-site-theme-v1'));console.log('Stars artwork, synchronized theme controls and artwork-first layout checked.');}

{const b=vm.runInNewContext(read('js/boost-finder.js')+'\nAQWCBoostFinderHelpers',{URL});assert.equal(b.artworkUrl('https://i.imgur.com/sample.png'),'https://i.imgur.com/sample.png');assert.equal(b.artworkUrl('https://evil.example/sample.png'),null);assert.equal(b.artworkUrl('javascript:alert(1)'),null);assert.equal(b.artworkUrl('https://i.imgur.com:8443/sample.png'),null);assert.equal(b.artworkUrl('https://i.imgur.com/sample.gif'),null);assert.ok(read('css/boost-finder.css').includes('aspect-ratio:1/1'));assert.ok(read('extension/bridge.js').includes('.aqwc-item-right>.aqwc-item-artwork{background:'));assert.ok(read('extension/companion-theme.js').includes('feTurbulence'));console.log('Artwork grid, validated image hosts, shared night sky and nested artwork frame checked.');}

{const theme=vm.runInNewContext(read('extension/companion-theme.js')+'\nAQWCTheme');assert.equal(theme.starsTokens.panel,'#10131f');assert.equal(theme.starsTokens.panel2,'#191a2b');assert.equal(theme.starsTokens.selectedBorder,'#c5b7ff');assert.ok(theme.starsCss.includes('rgba(16,19,31,.93)'));const b=vm.runInNewContext(read('js/boost-finder.js')+'\nAQWCBoostFinderHelpers',{URL});assert.equal(b.artworkUrl('https://aqwwiki.wdfiles.com/local--files/image-tags/aqwbirthday.png'),null);assert.ok(read('css/boost-finder.css').includes('min-height:140px'));assert.ok(read('extension/wiki-theme.js').includes('#top-bar>ul{display:inline-flex'));assert.ok(read('extension/bridge.js').includes('max-width:1480px'));console.log('Obsidian palette, reserved artwork space and responsive navigation checked.');}

{const nav=vm.runInNewContext(read('extension/wiki-navigation.js')+'\nAQWCWikiNav',{URL});const rows=[{name:'Cape of Awe',slug:'cape-of-awe'},{name:'Armor of Awe',slug:'armor-of-awe'},{name:'Awe Cape',slug:'awe-cape'},{name:'Invalid',slug:'//evil.example'}];assert.equal(nav.matches(rows,'awe')[0].slug,'awe-cape');assert.equal(nav.matches(rows,'Cape of Awe')[0].slug,'cape-of-awe');assert.equal(nav.matches(rows,'a').length,0);assert.equal(nav.validItem(rows[3]),false);assert.equal(new URL(nav.wikiSearchUrl('Void Aura & Gold')).searchParams.get('q'),'site:aqwwiki.wikidot.com Void Aura & Gold');const source=read('extension/wiki-navigation.js');assert.ok(source.includes('header.after(shell);shell.append(bar)'));assert.ok(source.includes('min-width:1960px'));assert.ok(source.includes("parent.insertBefore(side,main)"));assert.ok(source.includes('dockSidebar();'));assert.ok(source.includes('--aqwc-dock-offset'));assert.ok(source.includes("bar?.querySelector('ul')"));assert.ok(source.includes("runtime?.getURL('boost-index.json')")&&source.includes('fetch(url)'));assert.ok(read('extension/wiki-theme.js').includes("matchMedia('(min-width: 1400px)')"));console.log('Native navigation, docked sidebar and local quick search checked.');}

{const nav=read('extension/wiki-navigation.js'),bridge=read('extension/bridge.js');new vm.Script(nav);new vm.Script(bridge);assert.ok(nav.includes('function unifyMenu()'));assert.ok(nav.includes('lists.flatMap'));assert.ok(nav.includes('unified.append(...entries.sort'));assert.ok(nav.includes('flex-wrap:nowrap!important'));assert.ok(nav.includes('aqwc-menu-toggle'));assert.ok(bridge.includes('if(farm)left.append(farm)'));assert.ok(bridge.includes('right.append(status)'));assert.ok(bridge.includes('aqwc-independent-stacks'));assert.ok(bridge.includes('grid-template-areas:\\"left right\\"'));console.log('Single-row Wiki navigation and independent item card stacks checked.');}

{const nav=read('extension/wiki-navigation.js'),theme=read('extension/wiki-theme.js'),items=read('extension/wiki-items.js'),h=read('index.html');new vm.Script(nav);new vm.Script(theme);new vm.Script(items);assert.ok(nav.includes("shell.prepend(sideToggle)"));assert.ok(nav.includes("parent.style.removeProperty('--aqwc-dock-offset')"));assert.ok(theme.includes("sidebarButton.setAttribute('aria-label',label)"));assert.ok(h.includes('class="badge-advanced-tools"'));for(const id of ['badge-character-import','badge-character-clear','badge-hunter-export','badge-hunter-import'])assert.ok(h.includes('id="'+id+'"'));assert.ok(items.includes('Inventory: '));assert.ok(items.includes("result.state==='owned'||result.state==='not-found'"));console.log('Aligned sidebar, compact badge tools and collection counts checked.');}

{const b=read('extension/bridge.js');assert.ok(b.includes("if(left)left.append(disclosure)"));assert.ok(b.includes('.aqwc-item-left>.aqwc-native-details{width:100%'));console.log('Native Wiki details remain in the independent farming column.');}

{const api=vm.runInNewContext(read('extension/worker.js')+'\n({assistantBoosts,assistantGoals,cleanGoalStatus})',{chrome:{runtime:{onMessage:{addListener(){}}}},URL,TextEncoder});const rows=[{name:'Cape A',slug:'cape-a',category:'capes-back-items',boost:{xp:25}},{name:'Cape B',slug:'cape-b',category:'capes-back-items',boost:{xp:15}}];const snap={syncedAt:1,items:[{Name:'Cape B',Type:'Cape',Count:1,Bank:0,ID:1},{Name:'Void Aura',Type:'Item',Count:10,Bank:0,ID:2}]};assert.equal(api.assistantBoosts(rows,'cape-a',snap).best.xp.value,15);assert.equal(api.assistantBoosts(rows,'cape-a',null).synced,false);const goals=api.cleanGoalStatus({goals:[{name:'Sword',progress:42,materials:[{name:'Void Aura',target:20,private:'discard'}]}],pins:[],complete:true});assert.equal(goals.goals[0].materials[0].private,undefined);assert.equal(api.assistantGoals(goals,{name:'Void Aura'},snap).rows[0].missing,10);assert.equal(api.assistantGoals(goals,{name:'Other'},snap).rows.length,0);console.log('Item assistant matches owned same-slot boosts and synced Wishlist requirements.');}

{const b=read('extension/bridge.js'),i=read('extension/wiki-items.js');assert.ok(b.includes('aqwc-unified-item'));assert.ok(b.includes('if(prior){if(farm)farm.remove()'));assert.ok(b.includes('const ambiguous=!summary'));assert.ok(b.includes('gallery.parentElement?.closest(gallerySelector)'));assert.ok(i.includes('ui.styleItem(content,host)'));console.log('Unified item shell no longer requires farming, prices or top-level artwork.');}

{const b=read('extension/bridge.js'),w=read('extension/wiki-boosts.js');assert.ok(b.includes('disclosure.open=false'));assert.ok(b.includes("aqwc-tag-"+'kind')||b.includes("'aqwc-tag-'+kind"));assert.ok(w.includes('row.append(host)'));console.log('Collapsed details and original Wiki logos beside boosts checked.');}

{const b=read('extension/bridge.js');assert.ok(b.includes('tagRow.append(eventRow)'));assert.ok(b.includes('aqwc-item-quick-facts'));assert.ok(b.includes("kind==='event'?eventRow:tagRow"));assert.ok(b.includes("setProperty('max-height','48px','important')"));console.log('Compact event badge disclosure preserves native logos and boosts.');}

{const api=vm.runInNewContext(read('extension/worker.js')+'\n({hubRecipes,hubLoadouts,hubSpending})',{chrome:{runtime:{onMessage:{addListener(){}}}},URL,TextEncoder});
 const snap={syncedAt:1,items:[{Name:'NSoD',Type:'Sword',Count:1,Bank:0,ID:'1'},{Name:'Racial Armor',Type:'Armor',Count:1,Bank:1,ID:'2'},{Name:'Racial Sword',Type:'Sword',Count:1,Bank:0,ID:'3'},{Name:'Void Aura',Type:'Item',Count:10,Bank:0,ID:'4'}]};
 const gear=[{name:'NSoD',slug:'nsod',category:'weapons',boost:{all:51}},{name:'Racial Armor',slug:'racial-armor',category:'armors',boost:{undead:50}},{name:'Racial Sword',slug:'racial-sword',category:'weapons',boost:{undead:75}}];
 assert.equal(api.hubLoadouts(gear,snap).undead.percent,126.5);
 assert.equal(api.hubLoadouts(gear,null),null);
 const goals={goals:[{name:'Other goal',progress:40,materials:[{name:'Void Aura',target:10}]}]};
 assert.equal(api.hubSpending(goals,[{name:'Void Aura',target:4}],snap,'Different goal')[0].extra,4);
 assert.equal(api.hubSpending(goals,[{name:'Void Aura',target:4}],snap,'Other goal').length,0);
 const recipes=[{name:'New weapon',type:'Weapon',source:'https://aqwwiki.wikidot.com/test-shop',ingredients:[['Void Aura',4],['Void Aura',7]]}];
 const r=api.hubRecipes(recipes,{name:'Void Aura'},snap,goals)[0];assert.equal(r.required,11);assert.equal(r.materials[0].missing,1);assert.equal(r.stockReady,false);
 const bundled=JSON.parse(read('extension/hub-recipes.json'));assert.equal(bundled.rows.length,42);assert.ok(bundled.rows.some(r=>r.name==='Necrotic Sword of the Abyss'));
 console.log('Smart Hub: recipe stock aggregation, slot-safe boost multiplier and spending impact checked.');
}

{const capture=vm.runInNewContext(read('extension/account-capture.js')+'\ncapturePublicInventory',{URL});const row=(type,name,qty)=>({closest:()=>({previousElementSibling:{textContent:type}}),querySelector:()=>({textContent:name+(qty?' x'+qty:''),querySelector:()=>qty?{textContent:'x'+qty}:null})});const rows=[row('Class','Example Class (Rank 10)'),row('Resource','Example Dust',250),row('Sword','Example Blade')];const doc={getElementById:id=>id==='countInventory'?{textContent:'(3)'}:{querySelectorAll:()=>rows}};const s=capture(doc,'https://account.aq.com/CharPage?id=Example');assert.equal(s.items.length,3);assert.equal(s.items[0].rank,10);assert.equal(s.items[1].quantity,250);assert.equal(s.items[2].quantity,null);assert.throws(()=>capture(doc,'https://example.org/CharPage?id=Example'));rows.pop();assert.throws(()=>capture(doc,'https://account.aq.com/CharPage?id=Example'),/incomplete/);console.log('Public inventory parser: rank, quantity, unknown equipment quantity and incomplete capture verified.');}

{const api=vm.runInNewContext(read('extension/worker.js')+'\n({cleanPublicSnapshot,handle})',{URL,TextEncoder,chrome:{runtime:{onMessage:{addListener(){}},getURL:x=>'chrome-extension://test/'+x},storage:{local:{get:async k=>k==='aqwc-public-inventory-v1'?{[k]:{character:'Example',capturedAt:'2026-11-26T12:00:00Z',items:[{name:'Example Blade',type:'Sword',quantity:null,rank:null}]}}:{}}}}});const snapshot={source:'character-page',character:'Example',capturedAt:'2026-11-26T12:00:00Z',reportedTotal:1,items:[{name:'Example Blade',type:'Sword',quantity:null,rank:null}]};assert.equal(api.cleanPublicSnapshot(snapshot).items[0].quantity,null);assert.throws(()=>api.cleanPublicSnapshot({...snapshot,reportedTotal:2}));(async()=>{const sender={url:'https://aqwwiki.wikidot.com/example-blade',frameId:0};const a=await api.handle({type:'wiki-item-lookup',query:{name:'Example Blade',category:'swords'}},sender);assert.equal(a.state,'public-owned');const b=await api.handle({type:'wiki-item-lookup',query:{name:'Absent',category:'swords'}},sender);assert.equal(b.state,'public-unknown')})().catch(e=>{console.error(e);process.exitCode=1});}

{const h=read('extension/popup.html');const sync=h.slice(h.indexOf('<section class="quick-sync sync-grid"'),h.indexOf('<nav class="quick-links"'));assert.equal((sync.match(/class="sync-column"/g)||[]).length,3);for(const kind of ['inventory','public','badges'])for(const suffix of ['', '-progress','-status'])assert.equal((sync.match(new RegExp('id="one-click-'+kind+suffix+'"','g'))||[]).length,1);assert.ok(h.includes('grid-template-columns:repeat(3,minmax(0,1fr))'));console.log('Three-column sync layout and unique controls verified.');}

{const h=read('extension/popup.html'),s=read('extension/unified-sync.js');for(const label of ['Requires AQW Account Manager login. Syncs bag, bank &amp; progress.','No login required. Syncs public inventory without bank.','No login required. Syncs character achievements.'])assert.ok(h.includes(label));for(const label of ['↻ Full Sync','↻ Public Sync','↻ Sync Badges']){assert.ok(h.includes(label));assert.ok(s.includes(label));}console.log('Three independent sync modes with clear descriptions verified.');}

{const bh=require('../js/badge-hunter.js');const catalog=[{id:'cp-576',name:'Master of Fate',category:'Battle'},{id:'cp-577',name:'A Requiem for the Wicked',category:'Battle'},{id:'cp-66',name:'2nd Chaos Lord',category:'Battle'},{id:'cp-65',name:'Chaos Harpy',category:'Battle'},{id:'cp-309',name:'Chaos Escherion',category:'HeroMart',paid:true}];const cap={character:'Example',capturedAt:'2026-11-26T12:00:00Z',ids:catalog.map(b=>b.id)};const e=bh.storyEvidence(cap,catalog);assert.deepEqual(Object.keys(e).sort(),['chaos:xiang','other:darkon','shadows:fireplanewar','shadows:ruinedcrown']);assert.deepEqual(bh.storyEvidence(null,catalog),{});assert.deepEqual(bh.storyEvidence({...cap,ids:['cp-309','cp-65']},catalog),{});assert.ok(read('index.html').includes('Completed via Badge'));assert.ok(read('extension/unified-sync.js').includes("info?.source==='full'"));console.log('Reviewed story badge evidence, no paid/intermediate inference, full snapshot warning verified.');}

{const h=read('extension/popup.html'),s=read('extension/unified-sync.js');assert.ok(h.includes('.sync-column+.sync-column .sync-heading::before'));assert.ok(!h.includes('.sync-column+.sync-column{border-left'));assert.ok(h.indexOf('class="sync-badge-link"')<h.indexOf('id="one-click-badges-status"'));assert.ok(s.includes("'⚠ '+s.read+' confirmed · review':'✓ '+s.read+' badges'"));assert.ok(s.includes("s.text.includes('Review required')"));assert.ok(s.includes("status.title=compact?s.text:''"));console.log('Compact badge status, tooltip, header separators and Badge Hunter link order verified.');}

{const bh=require('../js/badge-hunter.js');const catalog=[{id:'cp-29',name:'Champion of Chaos',category:'Epic Hero',image:'https://game.aq.com/game/gamefiles/badges/chaos-champion.jpg'},{id:'cp-30',name:'Champion of Chaos',category:'Epic Hero',image:'https://game.aq.com/game/gamefiles/badges/chaos-champion.jpg'},{id:'cp-436',name:'Dragon of Time',category:'Epic Hero',image:'https://game.aq.com/game/gamefiles/badges/charbadge-edotr1.jpg'},{id:'cp-576',name:'Master of Fate',category:'Battle',image:'https://game.aq.com/game/gamefiles/badges/charbadge-sow-finale.jpg'}];const cap=bh.matchCapture({character:'Example',capturedAt:'2026-11-26T12:00:00Z',badges:[{file:'chaos-champion.jpg',label:'Champion of Chaos'},{file:'charbadge-edotr1.jpg',label:'Dragon of Time'},{file:'charbadge-sow-finale.jpg',label:'Master of Fate'}]},catalog);assert.equal(cap.ambiguous,1);assert.deepEqual(cap.storyGroups,['champion-of-chaos']);assert.ok(!cap.ids.includes('cp-29')&&!cap.ids.includes('cp-30'));const e=bh.storyEvidence(cap,catalog);assert.equal(Object.keys(e).filter(k=>k.startsWith('chaos:')).length,13);assert.ok(e['chaos:escherion'][0].prerequisite);assert.ok(e['chaos:finale'].some(b=>b.id==='champion-of-chaos'));assert.ok(e['shadows:ruinedcrown']);assert.ok(!e['chaos:tutorial']&&!e['chaos:prologue']);assert.equal(Object.keys(bh.storyEvidence({...cap,ids:[]},catalog)).length,1);const h=read('index.html');assert.ok(h.includes('id="aqwc-unified-progress-close"'));assert.ok(h.includes('panel.hidden=dismissed'));console.log('Story prerequisite and ambiguous badge common evidence; dismissible sync notification verified.');}

{const h=read('index.html'),css=read('css/site.css');for(const x of ['id="storydetail"','data-story-state="progress"','storySelected','storyChapterView','storyCounts','STORY_ART','Completed via Badge','storyStatuses[key]=sel.value','saveStory();renderStory()','https://cms.aq.com/aqw/images/'])assert.ok(h.includes(x),x);assert.ok(css.includes('#story #storydetail .story-chapter-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important'));assert.ok(h.includes("node('div',undefined,'story-chapter-grid')"));assert.ok(!h.includes("node('div',undefined,'chapters story-chapter-grid')"));assert.ok(css.includes('.story-chapter-grid[data-view=list]'));console.log('Illustrated saga selection, state controls, official artwork and chapter grid checked.');}

{const bh=require('../js/badge-hunter.js');const vm=require('node:vm');const catalog=vm.runInNewContext(read('js/badge-catalog.js')+'\nAQWCBadgeCatalog');const h=read('index.html');const story=vm.runInNewContext(h.slice(h.indexOf('const storyData='),h.indexOf('const verifiedAccessChecks='))+'\nstoryData');const keys=story.flatMap(s=>s.chapters.map(c=>s.id+':'+c[0]));const audit=JSON.parse(read('data/story-badge-audit.json'));assert.equal(keys.length,63);assert.equal(audit.chapters.length,63);assert.equal(audit.catalogCount,catalog.length);assert.deepEqual([...audit.chapters.map(c=>c.id)].sort(),Array.from(keys).sort());const cap={character:'Audit',capturedAt:'2026-11-26T20:00:00Z',ids:Array.from(catalog,b=>b.id)};const ev=bh.storyEvidence(cap,catalog),hints=bh.storyHints(cap,catalog);assert.equal(Object.keys(ev).length,21);for(const ch of audit.chapters){assert.equal(ch.status,ev[ch.id]?'automatic':hints[ch.id]?'partial':'manual');assert.ok(keys.includes(ch.id));}const only=(...ids)=>({...cap,ids});assert.ok(bh.storyEvidence(only('cp-31'),catalog)['chaos:finale']);assert.ok(bh.storyEvidence(only('cp-61'),catalog)['chaos:iadoa']);assert.ok(bh.storyEvidence(only('cp-635'),catalog)['other:darkon']);assert.ok(bh.storyEvidence(only('cp-591'),catalog)['ruin:sea']);assert.ok(bh.storyEvidence(only('cp-712'),catalog)['ruin:thunder']);assert.ok(bh.storyEvidence(only('cp-576'),catalog)['shadows:fireplanewar']);assert.equal(Object.keys(bh.storyHints(only('cp-436'),catalog)).length,7);assert.ok(!bh.storyEvidence(only('cp-436'),catalog)['dragons:gluttony']);for(const id of ['cp-54','cp-65','cp-646','cp-744','cp-27','cp-423','cp-84','cp-594','cp-9'])assert.deepEqual(bh.storyEvidence(only(id),catalog),{});assert.deepEqual(bh.storyHints(only('cp-84','cp-594','cp-9'),catalog),{});assert.equal(Object.keys(bh.storyEvidence(only(),catalog)).length,0);assert.ok(bh.storyEvidence(only('cp-471'),catalog)['shadows:forestreach']);assert.ok(!bh.storyEvidence(only('cp-471'),catalog)['shadows:shadowoff']);assert.ok(bh.storyEvidence(only('cp-490'),catalog)['chaos:finale']);assert.ok(bh.storyEvidence(only('cp-597'),catalog)['shadows:ruinedcrown']);assert.ok(!bh.storyEvidence(only('cp-490'),catalog)['chaos:escherion']);assert.ok(!bh.storyEvidence(only('cp-74'),catalog)['chaos:tutorial']);assert.ok(bh.storyHints(only('cp-74'),catalog)['chaos:tutorial']);for(const id of ['cp-51','cp-59']){assert.ok(bh.storyHints(only(id),catalog)['other:doomwood']);assert.ok(!bh.storyEvidence(only(id),catalog)['other:doomwood']);}assert.ok(bh.storyHints(only('cp-468'),catalog)['throne:vaden']);for(const id of ['cp-468','cp-507','cp-598'])assert.ok(!bh.storyEvidence(only(id),catalog)['throne:stranger']);assert.equal(audit.chapters.filter(ch=>ch.status==='partial').length,11);assert.ok(h.includes('Progress evidence · '));console.log('Story badge audit: 63 chapter dispositions; 21 automatic and 11 hint-only, no completion from weak evidence.');}

{const bh=require('../js/badge-hunter.js');const full=[{Name:"Ascended Avatar's Blade",Type:'Sword',Count:1,Bank:1},{Name:'Peanut',Type:'Item',Count:1,Bank:0},{Name:'Arcana Invoker',Type:'Class',Count:1,Bank:0},{Name:'Phoenix Hunter Quiver',Type:'Cape',Count:1,Bank:0},{Name:'Phoenix Hunter Quiver',Type:'Cape',Count:1,Bank:1},{Name:'Rocker Locks',Type:'Armor',Count:1,Bank:0},{Name:'Dark Summoner',Type:'Armor',Count:0,Bank:0},{Name:'PaladinSlayer Daimyo (IoDA)',Type:'Pet',Count:1,Bank:0}];const blocked=bh.storyInventoryEvidence(full,'full',false);assert.deepEqual(blocked.verified,{});assert.ok(blocked.hints['chaos:prologue']);const r=bh.storyInventoryEvidence(full,'full',true);assert.ok(r.verified['chaos:prologue']);assert.ok(r.verified['other:j6']);assert.equal(r.verified['chaos:escherion'].length,1);assert.deepEqual(r.verified['chaos:escherion'][0].locations,['Inventory','Bank']);assert.ok(r.hints['other:darkon']);assert.ok(!r.verified['other:darkon']);for(const id of ['chaos:kimberly','chaos:lionfang','chaos:xiang'])assert.ok(!r.verified[id]);const pub=bh.storyInventoryEvidence([{name:'Invoker Staff',type:'Staff',quantity:null}],'public',true);assert.ok(pub.verified['chaos:ledgermayne']);assert.deepEqual(bh.storyInventoryEvidence([], 'public',true),{verified:{},hints:{}});assert.deepEqual(bh.storyBookSelection(['Swordhaven Savior','Tutorial','Tutorial','Chaos Lord Poster','Unrelated']),['chaos:tutorial','chaos:prologue']);const audit=JSON.parse(read('data/story-badge-audit.json'));const keys=new Set(audit.chapters.map(ch=>ch.id));assert.equal(bh.storyItemRules.length,20);assert.ok(bh.storyItemRules.every(r=>keys.has(r.chapter)));assert.ok(bh.storyBookRules.every(r=>keys.has(r.chapter)));const h=read('index.html');assert.ok(h.includes('storyItemEvidence[id]?.length'));assert.ok(h.includes('Public inventory is for a different character'));assert.ok(h.includes('Confirm active inventory for story evidence'));assert.ok(h.includes('renderPublic();renderStory();publicPanel.open=true'));console.log('Story item evidence: exact type, ownership, bank dedupe, IoDA suffix rejection, trust gate and manual Book of Lore selection verified.');}

{const h=read('index.html'),css=read('css/site.css');for(const x of ['story-gate-identity','story-gate-actions','link.title=gate.note','Access check for ','saveStory()'])assert.ok(h.includes(x));assert.ok(css.includes('#story #storyaccess .story-gate-row{display:flex;flex-direction:row'));console.log('Compact story access row retains requirements, join and manual status.');}

{const p=require('../js/account-progress.js');const stamp='2026-11-26T12:00:00Z';const s=p.clean({section:'summary',capturedAt:stamp,created:'2012-01-15',months:24,purchased:50000,bonus:10000,total:60000,secret:'discard'});assert.equal(s.total,60000);assert.ok(!('secret'in s));assert.throws(()=>p.clean({...s,total:0}));assert.throws(()=>p.clean({...s,created:'2010-02-31'}));const v={section:'sagas',capturedAt:stamp,rows:[{name:'Prologue',state:'colored'},{name:'Shadowfall',state:'colored'},{name:'Mirror Realm',state:'unknown'}]};assert.deepEqual(p.selectedChapters(v,['Prologue','Shadowfall','Mirror Realm','Chiral Valley']),['chaos:prologue','chaos:xiang']);assert.throws(()=>p.clean({...v,rows:[...v.rows,v.rows[0]]}));assert.throws(()=>p.clean({...v,rows:[{name:'unrelated',state:'colored'}]}));const h=read('index.html'),sync=read('extension/unified-sync.js'),c=read('extension/progress-capture.js');assert.ok(h.includes('Confirm selected saga completions'));assert.ok(h.includes('window.AQWCAccountProgress.save(m.snapshot)'));assert.ok(sync.includes('captureAccountProgress'));assert.ok(c.includes("location.origin!=='https://account.aq.com'"));assert.ok(c.includes('getImageData'));assert.ok(c.includes("state='unknown'"));console.log('Account progress allowlist, exact totals, conservative mapping, local-only staged review and source scope checked.');}

{const {captureAccountProgress}=require('../extension/progress-capture.js');const vm=require('node:vm');const run=(body,origin='https://account.aq.com')=>vm.runInNewContext('('+captureAccountProgress.toString()+')()', {location:{origin},document:{body:{innerText:body},images:[]},Date});const v=run('Progress Badges\nProgress Summary\nCharacter Created: 2012-01-15\nMembership\nPurchased: 24 Months\nAdventureCoins\nPurchased: 50,000\nBonus Coins: 10,000\nTOTAL: 60,000');assert.equal(v.total,60000);assert.throws(()=>run('Progress Badges\nProgress Summary','https://example.com'));assert.throws(()=>run('Sign in'));const rows=run('Progress Badges\nSagas Completed\nPrologue\nShadowfall\nChiral Valley');assert.equal(rows.rows.length,3);assert.ok(rows.rows.every(r=>r.state==='unknown'));console.log('Capture fixture: summary values, missing page, origin restriction and unknown saga fallback.');}

{const {readProgressNavigation}=require('../extension/progress-capture.js');const run=(links,body='Progress Badges\nSagas Completed')=>vm.runInNewContext('('+readProgressNavigation.toString()+')()', {URL,location:{origin:'https://account.aq.com',href:'https://account.aq.com/progress/playtime.aspx'},document:{body:{innerText:body},querySelectorAll:()=>links.map(([innerText,href])=>({innerText,href,getClientRects:()=>[1]}))}});const nav=run([['Saga Progress','https://account.aq.com/progress/sagas.aspx'],['Member Loyality','https://account.aq.com/progress/membership.aspx'],['AC Loyalty','https://evil.example/progress/ac'],['Summary','https://account.aq.com/progress/logout'],['PlayTime','https://account.aq.com/progress/playtime.aspx']]);assert.equal(nav.section,'sagas');assert.equal(nav.links.sagas,'https://account.aq.com/progress/sagas.aspx');assert.equal(nav.links.membership,'https://account.aq.com/progress/membership.aspx');assert.ok(!nav.links.ac&&!nav.links.summary);assert.ok(!run([['Summary','https://account.aq.com/progress/a'],['Summary','https://account.aq.com/progress/b']]).links.summary);const h=read('extension/popup.html'),s=read('extension/unified-sync.js');assert.ok(!h.includes('id="one-click-progress"'));assert.ok(h.includes('id="sync-loyalty-opt-in"'));assert.ok(s.includes("syncAccountProgress(source,target)"));assert.ok(s.indexOf('await chrome.storage.local.remove(ACCOUNT_STAGE)')<s.indexOf('let result;try{result=await syncAccountProgress'));assert.ok(s.includes("await chrome.tabs.remove(tabId)"));console.log('Automatic progress link discovery: same-origin, ambiguity, private opt-in, independent inventory commit, tab cleanup and three buttons verified.');}

(async()=>{
 const store={},messages=[],closed=[],navigated=[],pages={sagas:15,playtime:20,membership:20,ac:16};let next=0,failSection=null,permission=true,existingSource=false,ownedActive=false,ownedMoved=false,failedSave=false;
 const inv={id:7,url:'https://account.aq.com/AQW/Inventory',status:'complete'},site={id:8,url:'https://cptmundo.github.io/AQW-Companion/'},entry='https://account.aq.com/progress/playtime.aspx';
 const links=Object.fromEntries(['sagas','playtime','summary','membership','ac'].map(k=>[k,'https://account.aq.com/progress/'+k+'.aspx']));
 let current=entry,previous=null;
 const account={items:[{ID:'1',Name:'Example',Type:'Item',Count:2,Bank:0}],reportedTotal:1,exportedAt:'2026-11-26T09:00:00Z'};
 function readProgressNavigation(){} function captureAccountProgress(){} function captureAccountInventory(){}
 const section=url=>url.split('/').at(-1).replace('.aspx','');
 const chrome={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},permissions:{contains:async()=>permission},storage:{local:{async setAccessLevel(){},async get(k){return {[k]:store[k]}},async set(o){Object.assign(store,o)},async remove(k){delete store[k]}}},tabs:{async get(id){if(id===7)return inv;if(id===8)return site;if(id===10)return {id,url:ownedMoved?'https://account.aq.com/AQW/Account':inv.url,status:'complete',active:ownedActive};return {id,url:current,status:'complete'}},async query(){return existingSource?[site,inv]:[site]},async create(o){navigated.push(o.url);if(o.url===inv.url)return {id:10,url:o.url,active:o.active};current=o.url;return {id:9,url:current}},async update(id,o){assert.equal(id,9);previous=current;current=o.url;navigated.push(o.url)},async remove(id){closed.push(id)},async sendMessage(id,m){if(m.type==='one-click-ping')return {ready:true};messages.push(m);return {id:m.id,ok:!failedSave,saved:!failedSave,count:1}}},scripting:{async executeScript(o){if(o.func===readProgressNavigation){if(o.target.tabId===7||o.target.tabId===10)return [{result:{section:null,links:{tracker:entry}}}];const url=previous||current;previous=null;return [{result:{section:section(url),links}}]}if(o.func===captureAccountProgress){const k=section(current);if(k===failSection)return [{result:null}];return [{result:{section:k,rows:Array.from({length:pages[k]||0},()=>({}))}}]}if(o.func===captureAccountInventory)return [{result:account}];return [{result:true}]}}};
 const context={chrome,URL,TextEncoder,crypto:{randomUUID:()=>('00000000-0000-4000-8000-'+String(++next).padStart(12,'0'))},setTimeout:fn=>{fn();return 0},clearTimeout,readProgressNavigation,captureAccountProgress,captureAccountInventory,captureCharacterBadges:()=>{}};
 const api=vm.runInNewContext(read('extension/unified-sync.js')+'\n'+read('extension/worker.js')+'\n({handle})',context),popup={url:'chrome-extension://test/popup.html'};
 const run=()=>api.handle({type:'one-click-start',kind:'inventory',tabId:7},popup);
 let r=await run();assert.equal(r.ok,true);assert.equal(r.partial,false);assert.deepEqual(Array.from(r.progress.completed),['sagas','playtime']);assert.equal(messages[0].kind,'inventory');assert.deepEqual(messages.slice(1).map(x=>x.snapshot.section),['sagas','playtime']);assert.deepEqual(closed,[9]);assert.equal(store['aqwc-inventory-v1'].items[0].Count,2);
 store['aqwc-import-loyalty-v1']=true;messages.length=0;failSection='membership';r=await run();assert.equal(r.ok,true);assert.equal(r.partial,true);assert.deepEqual(Array.from(r.progress.failed),['membership']);assert.deepEqual(messages.filter(x=>x.kind==='progress').map(x=>x.snapshot.section),['summary','sagas','playtime','ac']);assert.deepEqual(closed,[9,9]);
 permission=false;r=await run();assert.equal(r.ok,true);assert.equal(r.partial,true);assert.equal(r.progress.completed.length,0);assert.equal(closed.length,2);assert.equal((await api.handle({type:'one-click-start',kind:'progress',tabId:7},popup)).ok,false);
 permission=true;failSection=null;store['aqwc-import-loyalty-v1']=false;closed.length=0;
 const backgroundRun=()=>api.handle({type:'one-click-start',kind:'inventory',tabId:8},popup);
 r=await backgroundRun();assert.equal(r.ok,true);assert.equal(r.partial,false);assert.deepEqual(closed,[9,10],'Close only after progress tab completes');
 closed.length=0;existingSource=true;r=await backgroundRun();assert.equal(r.ok,true);assert.deepEqual(closed,[9],'Do not close a pre-existing Inventory tab');existingSource=false;
 closed.length=0;ownedActive=true;r=await backgroundRun();assert.equal(r.ok,true);assert.deepEqual(closed,[9],'Do not close a user-focused tab');ownedActive=false;
 closed.length=0;failSection='sagas';r=await backgroundRun();assert.equal(r.partial,true);assert.deepEqual(closed,[9],'Keep source on partial progress');failSection=null;
 closed.length=0;failedSave=true;r=await backgroundRun();assert.equal(r.ok,false);assert.deepEqual(closed,[],'Keep source on failed import');failedSave=false;
 closed.length=0;permission=false;r=await backgroundRun();assert.equal(r.ok,false);assert.deepEqual(closed,[],'Keep manually opened sign-in tab');
 console.log('Full Sync end-to-end fixture: background tab, stale navigation retry, privacy opt-in, partial failure preservation, cleanup and permission fallback passed.');
})().catch(e=>{console.error(e);process.exitCode=1});

{const h=read('index.html'),css=read('css/site.css');const raw=h.match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/);assert.ok(raw);const art=JSON.parse(raw[1]);assert.equal(art.length,1296);assert.equal(new Set(art.map(a=>a.name)).size,art.length);for(const a of art){assert.ok(/^https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.png$/.test(a.image)||(/^https:\/\/aqwwiki\.wdfiles\.com\/local--files\/[a-z0-9-]+\/[A-Za-z0-9_()'-]+\.png$/.test(a.image)&&a.image.startsWith('https://aqwwiki.wdfiles.com/local--files/'+new URL(a.source).pathname.slice(1)+'/')),a.name);assert.match(a.source,/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9-]+$/);assert.ok(a.credit);for(const alt of a.alternates||[]){assert.ok(/^https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.png$/.test(alt)||(/^https:\/\/aqwwiki\.wdfiles\.com\/local--files\/[a-z0-9-]+\/[A-Za-z0-9_()'-]+\.png$/.test(alt)&&alt.startsWith('https://aqwwiki.wdfiles.com/local--files/'+new URL(a.source).pathname.slice(1)+'/')),a.name);assert.notEqual(alt,a.image)}assert.equal(new Set(a.alternates||[]).size,(a.alternates||[]).length)}for(const name of ['Drakath the Eternal','Sin of the Abyss','Necrotic Sword of the Abyss','Infernal Flame Pyromancer','King\x27s Echo','Arcana Invoker','SoulForge Hammer','Sovereign of Storms','Hollowborn Sword of Doom (Sword)','Frostval Barbarian (0 AC)','Dual Exalted Apotheosis','Apostate Alpha','Apostate Omega','Apostate Ultima','Bright Blade of Destiny','Blinding Blade of Destiny','Blinding Broadsword of Destiny','Blinding Daggers of Destiny','Blinding Bow of Destiny','Blinding Mace of Destiny'])assert.ok(art.some(a=>a.name===name),name);assert.ok(h.includes("JSON.stringify([normalizedName(a.name),a.type])"));assert.ok(h.includes("wishlistArtLookup.get(JSON.stringify([key,group]))"));assert.ok(h.includes("wishlistRegisteredArt(key,group,exactType)"));assert.ok(h.includes("image.loading='lazy'"));assert.ok(h.includes("image.referrerPolicy='no-referrer'"));assert.ok(h.includes("image.remove();fallback.hidden=false"));assert.ok(h.includes('if(remaining.length){image.src=remaining.shift();return}'));assert.ok(h.includes('if(!art)return link'));assert.ok(h.includes("row.classList.toggle('wishlist-step-complete',status==='done')"));assert.ok(h.indexOf('identity.append(title,wishlistItemArt(project))')<h.indexOf("card.classList.add('wishlist-completed-card')"));assert.ok(css.includes('object-fit:contain'));for(const mode of ['light','dark','stars','cas'])assert.ok(css.includes('html[data-aqwc-background="'+mode+'"]{--aqwc-success-bg:rgb('));for(const marker of ['account-progress-metrics','account-progress-sections','Need review','Review in Story Tracker'])assert.ok(h.includes(marker));assert.ok(!h.includes("+' color detected / '+"));console.log('Expanded item art, success markers, account dashboard and unknown badge semantics verified.');}

{const h=read('index.html'),p=read('extension/popup.html'),w=read('extension/wiki-items.js');const order=['<strong>Theme</strong>','<strong>Account sync privacy</strong>','<summary>Manual export fallback</summary>','<summary>Troubleshooting &amp; privacy</summary>','class="action guide-link"'].map(x=>p.indexOf(x));assert.ok(order.every((v,i)=>v>=0&&(i===0||v>order[i-1])));assert.ok(h.includes('identity.append(title,wishlistItemArt(project))'));assert.ok(w.includes("panel('Related Wiki links ('"));assert.ok(!w.includes("quick('Related item'"));assert.ok(w.includes('+ Add to Wishlist'));const feed=JSON.parse(read('data/aqw-calendar.json'));for(const name of ['Double ALL Boost (Nov 25)','Double ALL Boost (Nov 27)','Double Unidentified 34 & 35 quantity','Frostval AC gifting event'])assert.ok(feed.events.some(e=>e.name===name));const a=require('../js/account-progress.js');const value=a.clean({section:'membership',capturedAt:'2026-11-26T12:00:00Z',rows:[{name:'1 Month',state:'colored',evidence:'threshold',art:'https://account.aq.com/progress/badge.png'},{name:'4 Years',state:'gray',art:'https://evil.example/badge.png'}]});assert.equal(value.rows[0].evidence,'threshold');assert.ok(value.rows[0].art);assert.ok(!value.rows[1].art);assert.ok(!a.clean({section:'sagas',capturedAt:'2026-11-26T12:00:00Z',rows:[{name:'Prologue',state:'unknown',evidence:'threshold'}]}).rows[0].evidence);console.log('Wishlist large art, Settings order, Wiki related decisions, calendar dates and restricted progress artwork passed.');}

{const {captureAccountProgress}=require('../extension/progress-capture.js');const summary={section:'summary',capturedAt:new Date().toISOString(),created:'2012-01-15',months:37,total:199000};const run=(body,images=[],s=null)=>vm.runInNewContext('('+captureAccountProgress.toString()+')(summary)',{summary:s,URL,Date,location:{origin:'https://account.aq.com'},document:{body:{innerText:body},images},getComputedStyle:el=>({filter:el.filter||'none'})});const member=run('Progress Badges\nMembership Progress\n3 Years\n4 Years',[],summary);assert.equal(member.rows[0].state,'colored');assert.equal(member.rows[1].state,'gray');assert.equal(member.rows[0].evidence,'threshold');const ac=run('Progress Badges\nAdventureCoins Progress\n100,000 ACs\n200,000 ACs',[],summary);assert.deepEqual(Array.from(ac.rows,r=>r.state),['colored','gray']);const age=run('Progress Badges\nTime Played\n1 Week\n15 Years',[],summary);assert.equal(age.rows[0].state,'colored');assert.equal(age.rows[1].state,Date.now()>=Date.parse('2027-01-15')?'colored':'gray');const saga=run('Progress Badges\nSagas Completed\nPrologue',[],summary);assert.equal(saga.rows[0].state,'unknown');const stale=run('Progress Badges\nMembership Progress\n3 Years',[],{...summary,capturedAt:'2000-01-01'});assert.equal(stale.rows[0].state,'unknown');const make=(name,cls,filter)=>{const card={innerText:name,parentElement:null,getAttribute:k=>k==='class'?cls:null,querySelectorAll:()=>[img]},img={parentElement:card,filter,complete:true,naturalWidth:90,getClientRects:()=>[1],getAttribute:()=>null,src:'https://account.aq.com/progress/badges/example.png'};return img};const state=run('Progress Badges\nSagas Completed\nPrologue\nShadowfall',[make('Prologue','unlocked','none'),make('Shadowfall','','grayscale(1)')]);assert.equal(state.rows[0].state,'colored');assert.equal(state.rows[1].state,'gray');assert.ok(state.rows[0].art);console.log('Official badge thresholds, stale summary exclusion, saga uncertainty and explicit DOM states passed.');}

{const guide=read('extension/quick-start.html'),build=read('scripts/build_public_extension.py'),pages=read('.github/workflows/static.yml');for(const id of ['install','sync','companion','wiki','settings','help'])assert.ok(guide.includes('id="'+id+'"'));for(const shot of ['popup-home','popup-settings','home','wishlist','quests','ultras','builds','story','badges','explore','inventory','stats','wiki'])assert.ok(guide.includes('guide-images/guide-'+shot+'.png'));for(const text of ['Full Sync','Public Sync','Sync Badges','Load unpacked','manifest.json','+ Add to Wishlist','Options → Data Management → Download backup','Fictional' ].slice(0,7))assert.ok(guide.includes(text),text);assert.ok(guide.includes('/downloads/AQW_Companion.zip'));assert.ok(build.includes("'git','ls-files','-z','extension'"));assert.ok(pages.indexOf('scripts/build_public_extension.py')<pages.indexOf('upload-pages-artifact'));assert.ok(read('index.html').includes('Visual guide &amp; download'));console.log('Visual guide paths, current sync labels, package whitelist and Pages deployment build verified.');}

{const api=require('../js/onboarding.js');const make=()=>{const o={};return{getItem:k=>o[k]||null,setItem:(k,v)=>o[k]=v}};const store=make(),first=api.createState(store);first.init(false);assert.equal(first.saved(false),false);assert.equal(first.saved(true),true);assert.equal(first.saved(true),false);const reload=api.createState(store);reload.init(true);assert.equal(reload.saved(true),false);const legacy=api.createState(make());legacy.init(true);assert.equal(legacy.saved(true),false);const skip=api.createState(make());skip.init(false);skip.manual();assert.equal(skip.saved(true),false);const denied=api.createState({getItem(){throw Error()},setItem(){throw Error()}});denied.init(false);assert.equal(denied.saved(true),true);assert.equal(denied.saved(true),false);const h=read('index.html');assert.ok(h.includes("onboarding?.init(!!current?.items?.length)"));assert.equal((h.match(/onboarding\?\.saved\(/g)||[]).length,3);assert.ok(h.includes('id="aqwc-tour-replay"'));assert.ok(h.includes('id="aqwc-tour" class="aqwc-tour" role="region"'));assert.equal(api.STEPS.length,6);console.log('Onboarding: first saved inventory only, existing player migration, manual replay, storage failure and no repeat.');}

{const h=read('index.html').split('</header>')[0],css=read('css/site.css');const options=h.indexOf('<details class="inventory-advanced">'),data=h.indexOf('id="aqwc-data-management"');assert.ok(options>0&&data>options);for(const id of ['backup','file','clear','aqwc-account-import','aqwc-sync-inventory']){const pos=h.indexOf('id="'+id+'"');assert.ok(pos>data,id)}assert.ok(h.indexOf('Guide &amp; Download')<data);assert.ok(h.indexOf('id="aqwc-tour-replay"')<data);assert.ok(!h.includes('href="https://account.aq.com/AQW/Inventory"'));assert.ok(css.includes('data-state="ready"'));assert.ok(css.includes('.aqwc-data-management:not([open])>.aqwc-data-actions{display:none}'));console.log('Compact Options: preserved recovery tools and extension detection.');}

{const v=manifest.version,stage=manifest.version_name?.slice(v.length+1);assert.ok(['Alpha','Beta','Stable'].includes(stage));assert.equal(manifest.version_name,v+' '+stage);assert.ok(read('index.html').includes('class="tag">'+stage.toUpperCase()+' '+v+'</span>'));assert.ok(read('index.html').includes(' · v'+v+' '+stage+'</div>'));assert.ok(read('extension/popup.html').includes('v'+v+' '+stage+' · Your adventure, connected'));assert.ok(read('extension/quick-start.html').includes('Manual preview build · v'+v+' '+stage));assert.ok(read('README.md').startsWith('# AQW Companion — '+stage+' '+v+'\n'));console.log('Unified release version: site, manifest, popup, guide and README match.');}

{const nav=vm.runInNewContext(read('extension/wiki-navigation.js')+'\nAQWCWikiNav',{URL});assert.equal(nav.catalogUrl({getURL(){throw Error('Extension context invalidated.')}}),null);assert.equal(nav.catalogUrl(undefined),null);assert.equal(nav.catalogUrl({getURL:x=>'chrome-extension://test/'+x}),'chrome-extension://test/boost-index.json');assert.match(nav.wikiSearchUrl('Void Aura'),/google.com/);console.log('Stale Wiki extension context: native search fallback retained, no uncaught getURL exception.');}

// Regression: exact accessible badge labels and uncertainty on duplicated, conflicting images.
{const {captureAccountProgress}=require('../extension/progress-capture.js');const make=(name,cls,filter,complete=true)=>({parentElement:{parentElement:null,querySelectorAll:()=>[{},{}],getAttribute:()=>null},filter,complete,naturalWidth:complete?90:0,getClientRects:()=>[1],getAttribute:k=>k==='alt'?name:k==='class'?cls:null,src:'https://account.aq.com/progress/badges/example.png'});const run=images=>vm.runInNewContext('('+captureAccountProgress.toString()+')()', {URL,Date,location:{origin:'https://account.aq.com'},document:{body:{innerText:'Progress Badges\nSagas Completed\nPrologue\nShadowfall'},images},getComputedStyle:el=>({filter:el.filter||'none'})});const result=run([make('Prologue','unlocked','none',false),make('Shadowfall','','grayscale(1)')]);assert.deepEqual(Array.from(result.rows,r=>r.state),['colored','gray']);const conflict=run([make('Prologue','unlocked','none'),make('Prologue','locked','none')]);assert.equal(conflict.rows[0].state,'unknown');const html=read('index.html');assert.ok(!html.includes('Badge names were imported successfully'));assert.ok(html.includes('classInExampleTeam(exampleNames,cls)'));assert.ok(html.includes('classInExampleTeam(team,cls)'));console.log('Badge accessible-name and duplicate conflict fixtures; guide example team guard.');}

// Guides V2: intact source variants, class selection isolated to the active roster.
{const h=read('index.html');assert.ok(h.includes('function ultraStrategyVariants'));assert.ok(h.includes('fillStrategyClasses(select,allNames,selectedUltraClasses.get(b.id)'));assert.ok(h.includes('const compatible=classInExampleTeam(candidate.names,select.value)'));assert.ok(h.includes('lineups.find(v=>v.id===strategySelect.value)'));assert.ok(!h.includes('if(!classInExampleTeam(v.names,select.value))preferExampleClass(select,v.names)'));assert.ok(h.includes("if(!variants.length)"));assert.ok(h.includes("const matches=!bestOnly&&classInExampleTeam(exampleNames,cls)"));assert.ok(h.includes("if(!matches&&!bestOnly)return"));assert.ok(h.includes("appendConsolidatedSpeakerChart(sequence,variant,cls)"));assert.ok(h.includes("return !p.name.includes('DPS taunt skill')"));assert.ok(h.includes("guideDisclosure('Sources & strategy notes')"));console.log('Guide V2 source separation and rotation guard checked.');}

{const h=read('index.html');assert.ok(h.includes('id="planner-my-search"'));assert.ok(h.includes("myQuestSearch.addEventListener('input'"));assert.ok(h.includes('info?.targets?.length'));assert.ok(h.includes('board-shadow-embargo'));assert.ok(h.includes('/join bludrut2'));const d=h.slice(h.indexOf('function renderUltraDetail(b)'),h.indexOf("$('ultrasearch').addEventListener"));assert.ok(!d.includes('Show all teams'));assert.ok(d.includes("const chip=node('div',undefined,'ultra-team-chip')"));assert.ok(d.includes("if(e.target.closest('button,select,option,a'))return;play.click()"));}

{const h=read('index.html');assert.ok(h.includes("['Owned',names.filter(ultraOwned)]"));assert.ok(h.includes('strategySelect.disabled=lineups.length===1&&!!bestVariant'));assert.ok(h.includes("play.onclick=()=>{select.value=name"));assert.ok(h.includes("const shownSlots=bestOnly?sourceGroup.team:v.slots"));assert.ok(!h.includes("if(mine){select.value=next.slots[index];selectedSlot=index}"));assert.ok(h.includes("if(next){chosen=next;updateStrategy();chips.querySelector"));assert.ok(h.includes("node('h4','Your responsibility · '+cls)"));assert.ok(h.includes("variant.roles[cls]||'No individual assignment documented."));assert.ok(!h.includes("Viewing teammate only. Your selected class and loadout have not changed."));}

{const bh=require('../js/badge-hunter.js');const a={character:'Example',capturedAt:'2026-11-25T12:00:00Z',ids:['a','b']};const b={character:'example',capturedAt:'2026-11-26T12:00:00Z',ids:['b','c','d']};assert.deepEqual(bh.badgeSyncDelta(null,a),{newIds:null,latestIds:[],latestAt:null});const delta=bh.badgeSyncDelta(a,b);assert.deepEqual(delta,{newIds:['c','d'],latestIds:['c','d'],latestAt:b.capturedAt});const saved={...b,ids:['a','b','c','d'],discovery:delta};assert.deepEqual(bh.badgeSyncDelta(saved,b),delta);assert.deepEqual(bh.badgeSyncDelta(saved,{...b,capturedAt:'2026-11-27T12:00:00Z',ids:['c']}),{newIds:[],latestIds:['c','d'],latestAt:b.capturedAt});assert.throws(()=>bh.badgeSyncDelta(saved,a),/Older/);assert.deepEqual(bh.badgeSyncDelta(saved,{...b,character:'Different'}),{newIds:null,latestIds:[],latestAt:null});const h=read('index.html');assert.ok(h.includes('drawChanges(list,changed.slice(0,3))'));assert.ok(h.includes('dialog.showModal()'));assert.ok(h.includes('home-changes-content'));assert.ok(!h.includes('home-changes-scroll'));assert.ok(h.includes('added.slice(0,4)'));assert.ok(h.includes('aqwc-privacy-notice-dismissed-v1'));assert.ok(h.includes('home-badge-discoveries'));console.log('Home badge sync baseline, delta, duplicate, missing and cross-character safeguards checked.');}

{const api=require('../js/account-statistics.js');const rows=n=>Array.from({length:n},(_,i)=>({ID:'class'+i,Type:'Class',Name:'Class '+i}));const snapshots=[{uid:'a',exportedAt:'2026-11-25T12:00:00Z',items:rows(20)},{uid:'b',exportedAt:'2026-11-26T12:00:00Z',items:rows(26)},{uid:'c',exportedAt:'2026-11-27T12:00:00Z',items:rows(30)}];const stats=api.analyze({current:snapshots[2],snapshots});const result=api.homeMilestoneHighlights(stats,snapshots);assert.equal(result.latest.milestone.id,'class25');assert.equal(result.latest.observedAt,Date.parse(snapshots[1].exportedAt));assert.equal(result.next.id,'snapshots5');const baseline=api.homeMilestoneHighlights(api.analyze({current:snapshots[2],snapshots:[snapshots[2]]}),[snapshots[2]]);assert.equal(baseline.latest.milestone.id,'import');assert.equal(api.homeMilestoneHighlights({milestones:[{id:'forge5',group:'Forge',unlocked:true,goal:5,value:5}]},snapshots).latest,null);console.log('Home milestone history and next-goal ranking checked.');}

(async()=>{const capture=vm.runInNewContext(read('extension/badge-capture.js')+'\n captureCharacterBadges',{module:{exports:{}},URL,Date,setTimeout:fn=>{fn();return 0}});let clicks=0,reads=0;const control={textContent:'+ Badges',getAttribute:()=>null,click(){clicks++;this.textContent='− Badges'}};const lazy={getAttribute:k=>k==='data-src'?'https://game.aq.com/game/gamefiles/badges/charbadge-legionrevenant.jpg':k==='alt'?'Legion Revenant':null,currentSrc:''};const doc={querySelectorAll(sel){if(sel==='img'){reads++;return clicks&&reads>1?[lazy]:[]}return sel==='span,div'?[]:[control]}};const result=await capture(doc,'https://account.aq.com/CharPage?id=Example',true);assert.equal(clicks,1);assert.equal(result.badges.length,1);assert.equal(result.badges[0].file,'charbadge-legionrevenant.jpg');const already={querySelectorAll:sel=>sel==='img'?[lazy]:[]};assert.equal((await capture(already,'https://account.aq.com/CharPage?id=Example',true)).badges.length,1);await assert.rejects(capture({querySelectorAll:()=>[]},'https://account.aq.com/CharPage?id=Example',true),/Badge list did not load/);const sync=read('extension/unified-sync.js');assert.ok(sync.includes("if(kind==='badges')return;"));assert.ok(sync.includes("kind==='badges'?[null,null,true]:[]"));console.log('Collapsed, lazy, already expanded and missing badge list tested.');})().catch(e=>{console.error(e);process.exitCode=1});

{const {captureAccountProgress}=require('../extension/progress-capture.js');const card=(name,state,conflict=false)=>{const outer={innerText:name,parentElement:null,getAttribute:()=>null,querySelectorAll:()=>[img]},inner={innerText:'',parentElement:outer,getAttribute:k=>k==='data-completed'?state:null,querySelectorAll:()=>[img]},img={parentElement:inner,getClientRects:()=>[1],getAttribute:k=>k==='alt'?name:k==='class'&&conflict?'badge-locked':null,complete:false,naturalWidth:0,src:'https://account.aq.com/progress/badges/example.png'};return img};const run=images=>vm.runInNewContext('('+captureAccountProgress.toString()+')()', {URL,Date,location:{origin:'https://account.aq.com'},document:{body:{innerText:'Progress Badges\nSagas Completed\nPrologue\nShadowfall'},images},getComputedStyle:()=>({filter:'none'})});assert.deepEqual(Array.from(run([card('Prologue','true'),card('Shadowfall','false')]).rows,r=>r.state),['colored','gray']);assert.equal(run([card('Prologue','true',true)]).rows[0].state,'unknown');const sync=read('extension/unified-sync.js');assert.ok(sync.includes("section==='sagas'?20:8"));assert.ok(sync.includes("snapshot=bestSaga"));assert.ok(read('index.html').includes('account-progress-status-grid'));console.log('Saga wrapper state, conflicting evidence, bounded retry and status tiles checked.');}

 // Actual owner-provided Saga DOM: li#sagas10 and a versioned background sprite.
 {const {captureAccountProgress}=require('../extension/progress-capture.js');
 const make=(id,name,inline,computed=inline,visible=true)=>({id,innerText:name,style:{backgroundImage:inline},computed,getClientRects:()=>visible?[1]:[]});
 const run=els=>vm.runInNewContext('('+captureAccountProgress.toString()+')()', {URL,Date,location:{origin:'https://account.aq.com'},document:{body:{innerText:'Progress Badges\nSagas Completed\nPrologue\nBloodtusk\nMirror Realm'},images:[],querySelectorAll:()=>els},getComputedStyle:el=>({backgroundImage:el.computed})});
 const unlocked='url("/images/aqw/progress/sagas-unlocked.png?ver=5")',locked='url("/images/aqw/progress/sagas-locked.png?ver=5")';
 const result=run([make('sagas10','Bloodtusk',unlocked,'url("https://account.aq.com/images/aqw/progress/sagas-unlocked.png?ver=5")'),make('sagas1','Prologue',locked),make('sagas14','Mirror\nRealm','none')]);
 assert.equal(result.rows.find(r=>r.name==='Bloodtusk').state,'colored');
 assert.equal(result.rows.find(r=>r.name==='Prologue').state,'gray');
 assert.equal(result.rows.find(r=>r.name==='Mirror Realm').state,'unknown');
 for(const bad of [make('sagas10','Bloodtusk',unlocked,locked),make('sagas10','Bloodtusk','url("https://evil.example/images/aqw/progress/sagas-unlocked.png")'),make('sagas10','Bloodtusk','url("/images/aqw/progress/unrelated.png")'),make('sagas1','Bloodtusk',unlocked),make('sagas10','Bloodtusk',unlocked,unlocked,false)]){
  assert.equal(run([bad]).rows.find(r=>r.name==='Bloodtusk').state,'unknown');
 }
 assert.equal(run([make('sagas10','Bloodtusk',unlocked),make('sagas10','Bloodtusk',locked)]).rows.find(r=>r.name==='Bloodtusk').state,'unknown');
 console.log('Official Saga li sprite: exact IDs, versioned paths, conflicting, hidden and unrelated evidence checked.');}

{const api=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const pool=api.previewPool(3,12);let running=0,peak=0;const calls=[];const work=Array.from({length:60},(_,i)=>pool(async()=>{running++;peak=Math.max(peak,running);calls.push(i);await Promise.resolve();running--;return [i]}));Promise.all(work).then(result=>{assert.ok(peak<=3);assert.ok(calls.includes(59));assert.equal(result[59][0],59)}).catch(e=>{console.error(e);process.exitCode=1})}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const origin='https://aqwwiki.wikidot.com';const link=(name,href,skip=false)=>({textContent:name,getAttribute:k=>k==='href'?href:null,querySelector:()=>null,closest:()=>skip?{}:null,nextSibling:null});const links=[link('AQWorlds Wiki','/start',true),link('Dragon King Chest 2017','/dragon-king-chest-2017'),link('Shark Seeker Warhead','/shark-seeker-warhead'),link('Dage’s Warforge Collection','/dage-s-warforge-collection'),link('Dragon King Chest 2017','/dragon-king-chest-2017'),link('External','https://example.com/x')];const rows=d.collectionChestEntries({querySelectorAll:()=>links},origin);assert.equal(rows.length,3);assert.equal(rows[0].year,'2017');assert.equal(rows[1].name,'Shark Seeker Warhead');assert.equal(rows[1].year,'');const source=read('extension/wiki-directory.js');assert.ok(source.includes('while(running<3&&pending.size)'));assert.ok(source.includes('styleCollectionChests(content)||styleSearch(content)'));assert.ok(read('extension/wiki-theme.js').includes('.aqwc-chest-card[hidden]'));console.log('Collection gallery preserves non-chest names, order, duplicate handling and bounded artwork loading.');}

{const d=vm.runInNewContext(read('extension/wiki-directory.js')+'\nAQWCDirectory',{URL});const m=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 for(const [slug,id] of [['icestorm-collection-chest-pet-2018','msEMcOD'],['twig-s-sweetest-dream-collection-2020','r7rlXcE'],['eternal-dragon-collection-chest-2020','en0NNFh'],['nulgath-2021-collection-chest','LrtAQIq']])assert.equal(d.reviewedChestArt(slug)[0],'https://i.imgur.com/'+id+'.png');
 assert.equal(d.reviewedChestArt('unknown').length,0);assert.equal(d.reviewedChestArt('constructor').length,0);
 assert.equal(m.normalizeItemArtworkUrl(new URL('https://imgur.com/msEMcOD.png')).href,'https://i.imgur.com/msEMcOD.png');
 for(const u of ['https://imgur.com/a/abc.png','https://example.com/abc.png','https://user@imgur.com/abc.png','https://imgur.com:123/abc.png','https://imgur.com/abc'])assert.equal(m.normalizeItemArtworkUrl(new URL(u)).href,u);
 const card={hidden:false,dataset:{state:'empty',retryAt:'16000'}};assert.equal(d.chestArtEligible(card,15999),false);assert.equal(d.chestArtEligible(card,16000),true);card.hidden=true;assert.equal(d.chestArtEligible(card,16000),false);card.hidden=false;for(const state of ['ready','loading']){card.dataset.state=state;assert.equal(d.chestArtEligible(card,16000),false)}card.dataset.state='idle';assert.equal(d.chestArtEligible(card,0),true);
 console.log('Collection chest reviewed artwork references, narrow Imgur normalization and retry eligibility checked.');}

{const api=vm.runInNewContext(read('extension/wiki-quest-shop.js')+'\nAQWCQuestShop',{URL});
 assert.equal(api.isStoryPilot('/story:rumbling-of-cold-thunder'),true);assert.equal(api.isStoryPilot('/story%3Arumbling-of-cold-thunder'),true);assert.equal(api.isStoryPilot('/story:other'),false);assert.equal(api.isStoryPilot('/rumbling-of-cold-thunder'),false);
 const meta=api.storyMeta([{text:'Quest Location: Balemorale',links:[]},{text:'Quests Begun From: Lord Henry Vaughn III',links:[]},{text:"Requirements: Must have completed the 'Estrangement' quest.",links:[]},{text:'Note:: These quests can only be completed once.',links:[]}]);
 assert.equal(meta.location.text,'Balemorale');assert.equal(meta.npc.text,'Lord Henry Vaughn III');assert.ok(meta.requirements.text.includes('Estrangement'));assert.equal(meta.note.text,'These quests can only be completed once.');assert.equal(api.storyMeta([]).location,null);
 assert.equal(api.storyReward('15,000 Gold').value,'15,000');assert.equal(api.storyReward('72,000 Exp').label,'XP');assert.equal(api.storyReward('1,000 Rep : Skye').label,'Rep : Skye');assert.equal(api.storyReward('Random item'),null);
 const source=read('extension/wiki-quest-shop.js');assert.ok(source.includes('if(pilot&&!story.length)'));assert.ok(source.includes('if(pilot){aside.hidden=!aside.children.length}else if(name)'));console.log('Story pilot namespace, explicit metadata and reward classification checked.');}

{const source=read('extension/wiki-quest-shop.js');assert.ok(source.includes("group=document.createElement('details')"));assert.ok(source.includes('sidebar.append(search,cards)'));assert.ok(source.includes('selected.append(storyNav)'));assert.ok(source.includes('choices.length===displayed.length&&displayed.every'));assert.ok(source.includes('return scope&&questLists(scope).length>0'));assert.ok(source.includes('if(complete&&(!pilot||story.length===tabs.length))setOriginal(false)'));assert.ok(source.includes('targetTiles.get(d.slug)'));assert.ok(source.includes('if(pilot&&g.role===\'requirement\'&&x.drops.length)'));console.log('Story clean layout keeps group disclosures, guarded native fallback and objective-scoped enemy images.');}


// A slow catalog cannot block the local sync listener.
{
 const h=read('index.html'),start=h.indexOf('async function init(){',h.indexOf('function initUnifiedSync(){')),end=h.indexOf('function finishInventoryStartup(){',start),init=h.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(init.indexOf('finishInventoryStartup();')<init.indexOf('try{initUnifiedSync()}'));
 assert.ok(init.indexOf('try{initUnifiedSync()}')<init.indexOf('await loadCommunity()'));
 assert.ok(init.indexOf('try{initAccountInventoryImport()}')<init.indexOf('await loadCommunity()'));
 assert.equal((init.match(/initUnifiedSync\(\)/g)||[]).length,1);
 console.log('Local sync bridge is initialized independently of optional catalog downloads.');
}
(async()=>{
 const source={id:7,url:'https://account.aq.com/CharPage?id=Example',status:'complete'};
 const url='https://cptmundo.github.io/AQW-Companion/',stale={id:8,url,active:true},ready={id:9,url,active:false},fresh={id:10,url,active:false};
 const snapshot={character:'Example',badges:[{file:'charbadge-legionrevenant.jpg'}]};
 const store={},messages=[],opened=[];let mode='alternate',api,seq=0;
 const chrome={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async get(k){return {[k]:store[k]}},async set(o){Object.assign(store,o)},async remove(k){delete store[k]}}},tabs:{
  async get(){return source},
  async query(){return mode==='alternate'?[stale,ready]:[stale]},
  async create(o){assert.equal(o.url,url);assert.equal(o.active,false);opened.push(o);return fresh},
  async sendMessage(id,m){messages.push([id,m.type]);if(m.type==='one-click-ping'){
   if(id===8)throw Error('Receiving end does not exist');
   return {ready:mode!=='fail'};
  }return {id:m.id,ok:true,saved:true,count:1}}
 },scripting:{async executeScript(){return [{result:snapshot}]}}};
 const context={chrome,URL,TextEncoder,crypto:{randomUUID:()=>('00000000-0000-4000-8000-'+String(++seq).padStart(12,'0'))},setTimeout:fn=>{fn();return 0},clearTimeout(){},captureCharacterBadges:()=>{}};
 api=vm.runInNewContext(read('extension/unified-sync.js')+'\n'+read('extension/worker.js')+'\n({handle})',context);
 const popup={url:'chrome-extension://test/popup.html'};
 assert.equal((await api.handle({type:'one-click-state'},popup)).active,null);
 assert.equal((await api.handle({type:'one-click-state'},{url,frameId:0})).ok,false);
 const run=()=>api.handle({type:'one-click-start',kind:'badges',tabId:7},popup);
 let pending=run(),state=await api.handle({type:'one-click-state'},popup);
 assert.equal(state.active.kind,'badges');assert.equal((await pending).ok,true);
 assert.equal(opened.length,0);assert.ok(messages.some(([id,type])=>id===9&&type==='one-click-apply'));
 assert.equal((await api.handle({type:'one-click-state'},popup)).active,null);
 mode='fresh';messages.length=0;assert.equal((await run()).ok,true);assert.equal(opened.length,1);assert.ok(messages.some(([id,type])=>id===10&&type==='one-click-apply'));
 mode='fail';messages.length=0;const result=await run();assert.equal(result.ok,false);assert.match(result.error,/Companion is not ready/);assert.equal(opened.length,2);assert.equal(messages.filter(([,type])=>type==='one-click-apply').length,0);
 assert.equal(store['aqwc-badge-stage-v1'].character,'Example');assert.equal(store['aqwc-one-click-status-v1'].badges.phase,'error');
 assert.equal((await api.handle({type:'one-click-state'},popup)).active,null);
 console.log('Sync recovery: stale tab, second ready tab, one fresh tab, failed handshake retains capture and worker state protected.');
})().catch(e=>{console.error(e);process.exitCode=1});

;{
 const m=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});
 const origin='https://aqwwiki.wikidot.com';
 const a=(textContent,href)=>({textContent,getAttribute:k=>k==='href'?href:null});
 const row=(text,links=[],listDepth=0)=>({text,links,listDepth});
 const lr=m.itemSummary([row('Location: Revenant (Location)',[a('Revenant (Location)','/revenant-location')]),row("Price: N/A (Reward from the 'Legion Fealty 4' quest)",[a('Legion Fealty 4','/legion-fealty-quests#4')]),row('Weapon Damage: 57%, 1.5 speed'),row('Description: Recommended enhancement: Wizard.'),row('Stat Model: Offensive Caster'),row('Special Effects: Regains mana from hits.'),row('Skills:'),row('Description: An unrelated skill.'),row('Notes:')],origin,'legion-revenant-class');
 assert.equal(lr.description,'Recommended enhancement: Wizard.');assert.equal(lr.fields['weapon damage'],'57%, 1.5 speed');assert.equal(lr.fields['stat model'],'Offensive Caster');assert.equal(lr.methods[0].links[0].name,'Legion Fealty 4');assert.equal(lr.locations[0].links[0].slug,'revenant-location');
 const material=[row('Price: N/A'),row('Reward from the following quests:',[],1),row('Daily reward',[a('Daily reward','/daily-quest-board-s-quests#1')],2),row('Reward from Gravelyn for increasing your Friendship Meter:',[a('Gravelyn','/gravelyn-npc'),a('Friendship Meter','/friendship-meter')],1),row('Notes:')];
 assert.equal(m.parseAcquisitionLines(material,origin).quests.length,1);assert.equal(m.itemSummary(material,origin,'example').methods[0].links[0].name,'Daily reward');
 const g=m.groupQuestAcceptance('void-aura',[{name:'Retrieve Void Auras',slug:'braeus-quests'},{name:'Glimpse Into The Dark (Daily)',slug:'braeus-quests'},{name:'Unverified quest',slug:'unknown-quest'}]);
 assert.equal(g.groups.length,2);assert.equal(g.groups.find(x=>x.map.join==='shadowfall').items.length,2);assert.equal(g.groups.find(x=>x.map.join==='yulgar').items.length,1);assert.equal(g.unknown.length,1);assert.equal(m.groupQuestAcceptance('other-material',[{name:'Retrieve Void Auras'}]).groups.length,0);
 console.log('Wiki real-account regressions: class fields, reward boundaries and explicit acceptance maps passed');
}

;{const m=vm.runInNewContext(read('extension/wiki-materials.js')+'\nAQWCWikiMaterials',{URL});const grouped=m.groupQuestAcceptance('gem-of-nulgath',[{name:'Nulgath (NPC)',slug:'nulgath-s-quests'},{name:'Assisting Drudgen',slug:'tendurrr-the-assistant-s-quests'},{name:'Unknown',slug:'unknown'}]);assert.equal(grouped.groups.find(g=>g.map.slug==='tercessuinotlim').items.length,1);assert.equal(grouped.groups.find(g=>g.map.slug==='pet-inventory').items.length,1);assert.equal(grouped.unknown.length,1);assert.equal(m.groupQuestAcceptance('legion-token',[{name:'First Class Entertainment',slug:'axeros-quests'}]).groups[0].map.slug,'legion-arena');console.log('Verified Gem and Legion acceptance filters passed.');}


 // Badge reliability: explicit total, distinct references, unresolved candidates, no invented ownership.
 {const bh=require('../js/badge-hunter.js');const catalog=[{id:'one',name:'One',image:'https://game.aq.com/badges/one.jpg'},{id:'a',name:'Shared',image:'https://game.aq.com/badges/shared.jpg'},{id:'b',name:'Shared',image:'https://game.aq.com/badges/shared.jpg'}];
 const snapshot={character:'Example',capturedAt:'2026-12-01T12:00:00Z',declaredTotal:4,badges:[{file:'one.jpg',label:'One'},{file:'shared.jpg',label:'Shared'},{file:'missing.jpg',label:'Missing'}]};
 const r=bh.matchCapture(snapshot,catalog);assert.deepEqual(r.ids,['one']);assert.equal(r.declaredTotal,4);assert.equal(r.detected,3);assert.equal(r.matchedLatest,1);assert.equal(r.ambiguous,1);assert.equal(r.unknown,1);assert.deepEqual(r.unresolved[0].candidates.map(x=>x.id),['a','b']);assert.deepEqual(r.unresolved[1].candidates,[]);assert.equal(bh.matchCapture({...snapshot,declaredTotal:undefined},catalog).declaredTotal,null);
 const capture=require('../extension/badge-capture.js');const img={getAttribute:k=>k==='src'?'https://game.aq.com/badges/one.jpg':k==='alt'?'One':null,currentSrc:''};
 const doc={querySelectorAll:sel=>sel==='img'?[img]:[{textContent:'− Achievements (77)'}]};assert.equal(capture(doc,'https://account.aq.com/CharPage?id=Example').declaredTotal,77);
 const conflicting={querySelectorAll:sel=>sel==='img'?[img]:[{textContent:'Achievements (77)'},{textContent:'Achievements (78)'}]};assert.equal(capture(conflicting,'https://account.aq.com/CharPage?id=Example').declaredTotal,null);
 console.log('BADGE_RELIABILITY_DIAGNOSTICS_PASSED');}


 // Variant identity: exact evidence intersection; no guesses from shared image or title.
 {const bh=require('../js/badge-hunter.js'),catalog=require('../js/badge-catalog.js'),capture=require('../extension/badge-capture.js');
 const scan=(file,label,labels)=>bh.matchCapture({character:'Example',capturedAt:'2026-12-01T12:00:00Z',badges:[{file,label,labels}]},catalog);
 assert.deepEqual(scan('ptr-server-tester.jpg','', ['Awarded to players that helped test a new AQW game server with Captain Rhubarb.']).ids,['cp-718']);
 assert.deepEqual(scan('ptr-server-tester.jpg','generic', ['PTR Server Tester']).ids,['cp-40']);
 assert.deepEqual(scan('ptr-server-tester.jpg','PTR Server Tester',['PTRrrrr Tester']).ids,[]);
 assert.deepEqual(scan('nulgath-voidrider.jpg',"Nulgath's VoidRider and Pet",[]).ids,['cp-180']);
 assert.deepEqual(scan('ultimatedragonslayer.jpg','Battle Gems Founder',[]).ids,['cp-428']);
 assert.deepEqual(scan('chaos-champion.jpg','Champion of Chaos',[]).ids,[]);
 assert.deepEqual(scan('draconic-doomknight.jpg','Draconic DoomKnight',[]).ids,[]);
 assert.deepEqual(scan('ultimatedragonslayer.jpg','Ultimate DragonSlayer',[]).ids,[]);
 const img={getAttribute:k=>({src:'https://game.aq.com/badges/ptr-server-tester.jpg',title:'Generic tooltip',alt:'PTRrrrr Tester','data-original-title':'Awarded to players that helped test a new AQW game server with Captain Rhubarb.'})[k]||null,currentSrc:''};
 const snapshot=capture({querySelectorAll:sel=>sel==='img'?[img]:[]},'https://account.aq.com/CharPage?id=Example');
 assert.ok(snapshot.badges[0].labels.includes('PTRrrrr Tester'));assert.deepEqual(bh.matchCapture(snapshot,catalog).ids,['cp-718']);
 assert.throws(()=>scan('ptr-server-tester.jpg','', ['x'.repeat(501)]),/Invalid badge labels/);
 console.log('BADGE_VARIANT_EVIDENCE_PASSED');}


 // Regression reconstructed from CptMundo's live Character Page DOM, 2026-12-01.
 {const bh=require('../js/badge-hunter.js'),catalog=require('../js/badge-catalog.js'),capture=require('../extension/badge-capture.js');
 const node=(tagName,attrs)=>({tagName,getAttribute:k=>attrs[k]??null});
 const badge=(file,title,desc,toggle='popover')=>({...node('IMG',{alt:'',src:'https://game.aq.com/game/gamefiles/badges/'+file}),currentSrc:'',parentElement:node('A',{'data-bs-toggle':toggle,'data-bs-trigger':'hover','data-bs-placement':'bottom','data-bs-content':desc,'aria-label':title,'data-bs-original-title':title})});
 const chaos=badge('chaos-champion.jpg','Champion of Chaos',"You've beaten the Champion of Chaos... but that is not the end of the story! What comes next?!?!");
 const ptr=badge('ptr-server-tester.jpg','Server Tester','You were awarded this badge for helping test in the Server PTR, Phase 2 or found Bugs in the ServerTest server.');
 const unique=catalog.filter(b=>!b.placeholder&&b.image&&catalog.filter(x=>!x.placeholder&&x.image?.split('/').pop().toLowerCase()===b.image.split('/').pop().toLowerCase()).length===1).slice(0,75);
 const images=[...unique.map(b=>({...node('IMG',{src:b.image,alt:b.name}),currentSrc:''})),chaos,ptr];
 const doc={querySelectorAll:sel=>sel==='img'?images:[{textContent:'Achievements (77)'}]};
 const snapshot=capture(doc,'https://account.aq.com/CharPage?id=Example');
 const r=bh.matchCapture(snapshot,catalog);assert.equal(snapshot.declaredTotal,77);assert.equal(r.detected,77);assert.equal(r.matchedLatest,76);assert.equal(r.confirmedFamilyCount,1);assert.equal(r.ambiguous,1);assert.equal(r.unknown,0);
 assert.ok(r.ids.includes('cp-40'));assert.ok(!r.ids.some(x=>['cp-29','cp-30','cp-718'].includes(x)));assert.deepEqual(r.storyGroups,['champion-of-chaos']);
 assert.ok(snapshot.badges.find(b=>b.file==='ptr-server-tester.jpg').labels.includes(ptr.parentElement.getAttribute('data-bs-content')));
 const unrelated=badge('ptr-server-tester.jpg','Server Tester',ptr.parentElement.getAttribute('data-bs-content'),'tooltip');
 const isolated=capture({querySelectorAll:sel=>sel==='img'?[unrelated]:[]},'https://account.aq.com/CharPage?id=Example');assert.equal(bh.matchCapture(isolated,catalog).ids.length,0);
 console.log('LIVE_BADGE_POPOVER_REGRESSION_PASSED');}

 // Cardinality regression: separate real popovers can have identical public metadata.
 {const bh=require('../js/badge-hunter.js'),catalog=require('../js/badge-catalog.js'),capture=require('../extension/badge-capture.js'),collections=require('../js/collections.js');
 const node=(tagName,attrs)=>({tagName,getAttribute:k=>attrs[k]??null});
 const chaos=()=>{const parent=node('A',{'data-bs-toggle':'popover','aria-label':'Champion of Chaos','data-bs-original-title':'Champion of Chaos','data-bs-content':"You've beaten the Champion of Chaos... but that is not the end of the story! What comes next?!"});return {...node('IMG',{src:'https://game.aq.com/game/gamefiles/badges/chaos-champion.jpg',alt:''}),currentSrc:'https://game.aq.com/game/gamefiles/badges/chaos-champion.jpg',parentElement:parent}};
 const unique=catalog.filter(b=>!b.placeholder&&b.image&&catalog.filter(x=>!x.placeholder&&x.image?.split('/').pop().toLowerCase()===b.image.split('/').pop().toLowerCase()).length===1).slice(0,76);
 const base=unique.map(b=>({...node('IMG',{src:b.image,alt:b.name}),currentSrc:''}));
 const scan=(imgs,n)=>capture({querySelectorAll:sel=>sel==='img'?imgs:[{textContent:'Achievements ('+n+')'}]},'https://account.aq.com/CharPage?id=Example');
 const first=chaos(),second=chaos();
 const one=bh.matchCapture(scan([...base,first,first],77),catalog);assert.equal(one.detected,77);assert.equal(one.matchedLatest,76);assert.equal(one.confirmedFamilyCount,1);assert.equal(one.ambiguous,1);assert.ok(!one.ids.some(id=>['cp-29','cp-30'].includes(id)));
 const two=bh.matchCapture(scan([...base,first,second],78),catalog);assert.equal(two.detected,78);assert.equal(two.matchedLatest,78);assert.equal(two.confirmedFamilyCount,0);assert.equal(two.ambiguous,0);assert.ok(two.ids.includes('cp-29')&&two.ids.includes('cp-30'));
 const partial=bh.matchCapture(scan([...base,first,second],79),catalog);assert.equal(partial.matchedLatest,76);assert.ok(!partial.ids.some(id=>['cp-29','cp-30'].includes(id)));assert.equal(partial.unresolved[0].occurrences,2);
 const legacy=scan([...base,first,second],78);legacy.badges=legacy.badges.map(({popover,...row})=>row);assert.equal(bh.matchCapture(legacy,catalog).matchedLatest,76);
 const progress={available:true,observed:one.ids,manual:{},confirmedFamilyCount:1};
 assert.equal(collections.badgeGroups(catalog,progress).find(g=>g.category==='Epic Hero').family,1);
 assert.equal(collections.badgeGroups(catalog,{...progress,manual:{'cp-29':'owned'}}).find(g=>g.category==='Epic Hero').family,undefined);
 assert.equal(collections.badgeGroups(catalog,{...progress,observed:[...one.ids,'cp-30']}).find(g=>g.category==='Epic Hero').family,undefined);
 console.log('BADGE_CARDINALITY_RECONCILIATION_PASSED');}


 // Search branding contract and verified achievement family UI filters.
 {const bh=require('../js/badge-hunter.js'),catalog=require('../js/badge-catalog.js'),h=read('index.html');
 const base='https://cptmundo.github.io/AQW-Companion/',head=h.split('</head>')[0];
 assert.ok(head.includes('itemtype="https://schema.org/WebPage"'));
 assert.ok(head.includes('itemprop="primaryImageOfPage" href="'+base+'assets/brand-logo.png"'));
 assert.ok(h.includes('itemtype="https://schema.org/WebSite"'));
 assert.ok(h.includes('itemtype="https://schema.org/Organization"'));
 assert.ok(h.includes('itemprop="logo" src="assets/brand-logo.png"'));
 assert.ok(head.includes('sizes="64x64" href="'+base+'assets/brand-favicon.png"'));
 assert.ok(head.includes('rel="apple-touch-icon" href="'+base+'assets/brand-logo.png"'));
 const cap={storyGroups:['champion-of-chaos']},day='2026-12-02',query='Champion of Chaos';
 const view=(state,status,q=query,category='all')=>bh.badgeFamilyView(catalog,state,cap,q,category,status,day);
 assert.equal(view({},'owned').familyEligible,true);
 assert.equal(view({},'all').familyEligible,true);
 assert.ok(!view({},'all').result.some(b=>['cp-29','cp-30'].includes(b.id)));
 assert.equal(view({},'unmarked').familyEligible,false);assert.ok(!view({},'unmarked').result.some(b=>['cp-29','cp-30'].includes(b.id)));
 assert.equal(view({},'owned','Dragon of Time').familyEligible,false);
 assert.equal(view({},'owned',query,'Battle').familyEligible,false);
 assert.equal(view({'cp-30':'owned'},'owned').familyEligible,false);
 assert.ok(view({'cp-30':'owned'},'owned').result.some(b=>b.id==='cp-30'));
 assert.equal(bh.badgeFamilyView(catalog,{},null,query,'all','all',day).result.filter(b=>['cp-29','cp-30'].includes(b.id)).length,2);
 console.log('SEARCH_BRANDING_AND_BADGE_FAMILY_VIEW_PASSED');}

{const h=read('index.html'),art=JSON.parse(h.match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/)[1]);assert.equal(art.find(x=>x.name==='Hollowborn Sword of Doom (Sword)').type,'Weapon');assert.equal(art.find(x=>x.name==='Frostval Barbarian (0 AC)').representative,true);assert.ok(h.includes("normalizedName(n)===key"));const feed=JSON.parse(read('data/aqw-calendar.json'));assert.ok(Array.isArray(feed.events)); // Dated boost parsing is tested by update_aqw_calendar.py --self-test; historical entries can expire.
assert.ok(h.includes('feed.designNotesCheckedAt'));console.log('Wishlist identity, representative art and dated weekend boost fixtures.');}

{const h=read('index.html');const registry=JSON.parse(h.match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/)[1]);const source=h.slice(h.indexOf('function wishlistArtworkType('),h.indexOf('function wishlistItemArt('));const type=h.slice(h.indexOf('function itemTypeGroup('),h.indexOf('function itemTypeLabel('));const lookup=vm.runInNewContext(type+'\n'+source+'\nwishlistArtFor',{WISHLIST_ART:registry,normalizedName:x=>String(x).toLowerCase().trim(),canonicalItemName:x=>x});for(const [name,kind] of [['+10 Pts Shark Pet','pets'],['10 Floating Pixels Cape','capes-back-items'],['10th Anniversary Birthday Cake!','floor-items'],['1 Dimensional Armor','armors'],['#1 Seraph Fan','swords'],['UndeadSlayer (AC)','Class']])assert.equal(lookup(name,kind).name,name);assert.equal(lookup('10th Anniversary Birthday Cake!','Misc'),null);assert.equal(lookup('10th Anniversary Birthday Cake!','wall-items'),null);assert.equal(lookup('UndeadSlayer (0 AC)','Class'),null);assert.equal(lookup('+10 Pts Shark Pet','Weapon'),null);console.log('Wishlist exact identity and expanded artwork category tests passed.');}

{const h=read('index.html'),css=read('css/site.css');
 const source=h.slice(h.indexOf('function wishlistViewRows('),h.indexOf('function resetWishlistFilters('));
 const view=vm.runInNewContext(source+'\nwishlistViewRows');
 const rows=[{name:'Alpha',owned:false,progress:80,category:'Class',pinned:false,index:0},{name:'Beta',owned:false,progress:0,category:'Weapon',pinned:true,index:1},{name:'Gamma',owned:true,progress:100,category:'Weapon',pinned:false,index:2}];
 const names=(q,s,c,o)=>Array.from(view(rows,q,s,c,o),x=>x.name);
 assert.deepEqual(names('','all','all','progress'),['Beta','Gamma','Alpha']);
 assert.deepEqual(names('','near','all','default'),['Alpha']);
 assert.deepEqual(names('','new','Weapon','default'),['Beta']);
 assert.deepEqual(names('','owned','Weapon','default'),['Gamma']);
 assert.deepEqual(names('alp','all','Class','default'),['Alpha']);
 assert.deepEqual(names('','active','Weapon','default'),['Beta']);
 assert.ok(h.includes('Total Materials to Farm <span id="shared-wishlist-count"'));
 assert.ok(!h.includes('completedRows)row.hidden=!show'));assert.ok(h.includes('const sortedSteps=[...allSteps.filter'));assert.ok(h.includes("stepStatus(s,stepRead)==='done')"));
 assert.ok(css.includes('.unlocksteps>.unlockstep[hidden]{display:none!important}'));
 console.log('Wishlist revamp filters, pinned priority and completed-row visibility passed.');
}

{const h=read('index.html'),css=read('css/site.css');const start=h.indexOf('function wishlistPreviewSteps('),end=h.indexOf('function wishlistCompactMaterial(',start);
 const preview=vm.runInNewContext(h.slice(start,end)+'\nwishlistPreviewSteps',{stepStatus:s=>s.status});
 const a={kind:'material',item:'A',status:'todo'},b={kind:'manual',label:'Quest',status:'unknown'},c={kind:'material',item:'C',status:'done'},d={kind:'manual',label:'Acquisition route not yet in the catalog',status:'unknown'};
 assert.deepEqual(Array.from(preview({steps:[a,b,c,d]},new Set([b]),null),s=>s.item),['A','C']);
 assert.ok(h.includes('previewSteps.slice(0,previewLimit)'));assert.ok(h.includes('const previewLimit=nextQuest?4:5'));assert.ok(h.includes("pending?'+'+pending+' remaining':null"));assert.ok(h.includes("completed?'+'+completed+' completed':null"));assert.ok(h.includes('const previewSteps=sortedSteps,preview='));assert.ok(h.includes('preview.hidden=detailPanel.open'));assert.ok(h.includes('detailPanel.append(steps)'));assert.ok(h.includes('detailPanel.append(custom)'));assert.ok(h.includes('showWishlistRelatedQuests(project,matchedTasks)'));assert.ok(h.includes('detailPanel.append(pbtn)'));assert.ok(h.includes('class="wishlist-controls" hidden'));assert.ok(css.includes('.wishlist-card-details:not([open])>:not(summary){display:none!important}'));
 console.log('Compact Wishlist preview preserves full requirements and hides advanced controls by default.');}

{const h=read('index.html'),css=read('css/site.css');const registry=JSON.parse(h.match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/)[1]);const p=registry.find(a=>a.name==='Exalted Penultima');assert.equal(p.type,'Weapon');assert.equal(p.source,'https://aqwwiki.wikidot.com/exalted-penultima');assert.equal(p.image,'https://i.imgur.com/A3kGo1U.png');assert.equal(p.credit,'Darkfirekiller');assert.ok(h.includes('actionFooter.append(actionsBar,detailPanel)'));assert.ok(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));console.log('Inline Wishlist actions and exact Penultima artwork mapping passed.');}

{const h=read('index.html');const start=h.indexOf('function wishlistQuestPreviewInfo('),end=h.indexOf('function wishlistQuestPreviewRow(',start);const info=vm.runInNewContext(h.slice(start,end)+'\nwishlistQuestPreviewInfo');const frost=info({label:'Choose eligible seasonal quest or chest claim'},{name:'Frostval Barbarian (0 AC)'});assert.equal(frost.title,'Unleash the Frostvale Barbarian');assert.equal(frost.join,'/join frostvale');assert.ok(frost.note.includes('eligible collection chest'));assert.equal(info({label:'My custom reminder'},{name:'Other'}).kind,'Manual step');assert.equal(info({label:'Complete quest: Example — /join example'},{name:'Other'}).join,'/join example');assert.equal(info({label:'Choose eligible seasonal quest or chest claim'},{name:'Different item'}).source,null);assert.ok(h.includes("if(step.kind==='manual'){const info=wishlistQuestPreviewInfo"));assert.ok(h.includes("if(!expanded&&info.kind!=='Seasonal quest')"));assert.ok(h.includes("wishlist-compact-material wishlist-manual-preview"));assert.ok(h.includes("const row=wishlistQuestPreviewRow(info,status,confirmStep)"));assert.ok(h.includes("tick.onclick=confirmStep"));assert.ok(!h.includes('limit=nextQuest?2:3'));assert.ok(h.includes("step.status='done';saveUnlocks();renderUnlocks()"));console.log('Quest previews retain manual semantics and exact seasonal route.');}

{const h=read('index.html'),css=read('css/site.css');assert.ok(h.includes("let sharedWishlistTab='materials'"));assert.ok(h.includes("materialsPanel.hidden=sharedWishlistTab!=='materials'"));assert.ok(h.includes("result.possession.filter(r=>r.missing!==0)"));assert.ok(h.includes('sharedWishlistReadyOpen'));assert.ok(css.includes('#unlocks #unlocklist.unlockgrid{grid-template-columns:repeat(4,minmax(0,1fr))!important'));console.log('Shared farming tabs, stock distinction, collapsed completed rows and four-column Wishlist fixtures passed.');}

{const h=read('index.html'),css=read('css/wishlist-collections.css');const renderer=h.slice(h.indexOf('function renderUnlocks()'),h.indexOf('const currentUnlockColumnCount'));assert.ok(!renderer.includes('observeWishlistCards(list)'));assert.ok(renderer.includes("list.classList.remove('wishlist-masonry')"));assert.ok(css.includes('grid-row:auto!important;grid-column:auto!important'));assert.ok(h.indexOf('id="unlocklist"')<h.indexOf('id="wishlist-seasonal-board"'));assert.ok(h.includes('wishlist-seasonal-atlas'));assert.ok(h.includes('wishlist-seasonal-selected'));console.log('Wishlist row alignment and single-event atlas structure.');}

{const h=read('index.html'),css=read('css/planner-routines.css');const source=h.slice(h.indexOf('function buildSmartQuestPath('),h.indexOf('function renderSmartQuestPath('));const build=vm.runInNewContext(source+'\nbuildSmartQuestPath');const tasks=[{id:'a',name:'A',join:'/join town'},{id:'b',name:'B',join:'/join town'},{id:'c',name:'C',join:'/join other'},{id:'d',name:'D',join:'/join town'},{id:'e',name:'E',join:'/join town',exclusiveGroup:'choice'},{id:'f',name:'F',join:'/join town',targets:['Unknown monster']},{id:'g',name:'G',join:'/join town',targets:['Boss /join x or /join y']},{id:'h',name:'H',kind:'activity',join:'/join town',npc:'NPC'}];const routes={a:{targets:[['Monster','Drop A','/join farm'],['Other','Drop C','/join far']]},b:{targets:[['Monster','Drop B','/join farm']]},c:{targets:[['Monster','Drop A','/join wrong']]}};const p=build(tasks,routes,t=>t.id==='c',t=>t.id==='d',(t,target)=>target==='Other');assert.equal(p.pending,6);assert.equal(p.completed,1);assert.equal(p.accepts[0].join,'/join town');assert.equal(p.farms[0].join,'/join farm');assert.equal(p.farms[0].entries.length,2);assert.equal(p.farms.length,2);assert.equal(p.unknown.length,2);assert.equal(p.alternatives.length,1);assert.ok(!p.farms.some(s=>['/join far','/join wrong','/join x','/join y'].includes(s.join)));assert.ok(h.includes('my.replaceChildren();renderSmartQuestPath();'));assert.ok(css.includes('.smart-path-panel:not([open])>.smart-path-body{display:none}'));console.log('Smart Quest Path separates acceptance and objectives, filters completed/conflicting quests, groups shared monsters, flags ambiguous targets and excludes completed objectives.');}

{const h=read('index.html');const src=h.slice(h.indexOf('function smartPathRemoteStops('),h.indexOf('function renderSmartQuestPath('));const remote=vm.runInNewContext(src+'\nsmartPathRemoteStops');const p={unknown:[{id:'c'}],accepts:[{join:'/join a',entries:[{id:'a'},{id:'b'},{id:'c'}]}],farms:[{join:'/join a',entries:[{id:'a'},{id:'b'},{id:'c'}]},{join:'/join b',entries:[{id:'b'}]}]};assert.deepEqual(Array.from(remote(p)[0].entries,e=>e.id),['b','c']);console.log('Smart Quest Path retains remote and uncertain turn-ins, collapses same-map loops.');}

{const h=read('index.html');const src=h.slice(h.indexOf('function smartPathRemoteStops('),h.indexOf('function renderSmartQuestPath('));const runs=vm.runInNewContext(src+'\nsmartPathRuns');const entry=(id,name=id)=>({id,name,target:name});const tasks=[{id:'encroach',name:'The Encroaching Shadows'},{id:'glimpse',name:'Glimpse Into the Dark'},{id:'wrongturn',name:'Wrong Turn'},{id:'u',name:'Ultra Warden',group:'Ultra Boss'},{id:'l',name:'Daily Exercise 6: Dage'},{id:'d',name:'Ultra Dage',group:'Ultra Boss'}];const plan={unknown:[],accepts:[{join:'/join shadowfall',entries:[entry('encroach'),entry('glimpse')]},{join:'/join originul',entries:[entry('wrongturn')]},{join:'/join timeinn',entries:[entry('u')]},{join:'/join underworld',entries:[entry('l')]},{join:'/join ultradage',entries:[entry('d')]}],farms:[{join:'/join icewing',entries:[entry('encroach')]},{join:'/join ancienttrigoras',entries:[entry('glimpse')]},{join:'/join voidflibbi',entries:[entry('encroach'),entry('wrongturn')]},{join:'/join ultrawarden',entries:[entry('u')]},{join:'/join ultradage',entries:[entry('l'),entry('d')]}]};const out=runs(plan,tasks);assert.equal(out.length,3);assert.equal(out.reduce((n,r)=>n+r.farms.length,0),5);assert.equal(out.reduce((n,r)=>n+r.ids.length,0),6);const shared=out.find(r=>r.ids.includes('wrongturn'));assert.ok(shared.ids.includes('encroach')&&shared.ids.includes('glimpse'));assert.equal(shared.farms.length,3);assert.equal(shared.returns.length,2);assert.ok(out.find(r=>r.ids.includes('d')).ids.includes('l'));console.log('Smart Quest Path mini-runs preserve related quests and combine shared farm maps without duplicating stops.');}

{const h=read('index.html');const src=h.slice(h.indexOf('function smartPathGlobalStops('),h.indexOf('function renderSmartQuestPath('));const route=vm.runInNewContext(src+'\nsmartPathGlobalStops');const e=id=>({id,name:id,target:'Boss'});const plan={unknown:[],accepts:[{join:'/join a',entries:[e('x'),e('y')]},{join:'/join b',entries:[e('z')]}],farms:[{join:'/join b',entries:[e('x'),e('y'),e('z')]}]};const out=route(plan);assert.deepEqual(Array.from(out,v=>v.join),['/join a','/join b','/join a']);assert.equal(out[1].farm.length,3);assert.equal(out[1].accept.length,1);assert.equal(out[1].turn.length,1);assert.equal(out[2].turn.length,2);const ready=route({unknown:[],accepts:[{join:'/join a',entries:[e('x')]}],farms:[]},new Set(['x']));assert.equal(ready.length,1);assert.equal(ready[0].accept.length,0);assert.equal(ready[0].turn.length,1);assert.ok(h.includes("plannerMyFrequency==='all'||t.freq===plannerMyFrequency"));console.log('Global quest route groups shared stops, respects accept/farm/turn-in dependencies and preserves ready turn-ins.');}

{const h=read('index.html');const src=h.slice(h.indexOf('function smartPathGlobalStops('),h.indexOf('function renderSmartQuestPath('));const route=vm.runInNewContext(src+'\nsmartPathGlobalStops');const e=id=>({id,name:id,target:'Boss'});const plan={unknown:[],accepts:[{join:'/join a',entries:[e('x')]},{join:'/join b',entries:[e('y')]}],farms:[{join:'/join a',entries:[e('y')]},{join:'/join b',entries:[e('x')]}]};const out=route(plan);const accepted=new Set(),farmed=new Set(),turned=new Set();for(const v of out){for(const e of v.accept)accepted.add(e.id);for(const e of v.farm){assert.ok(accepted.has(e.id));farmed.add(e.id)}for(const e of v.turn){assert.ok(farmed.has(e.id));turned.add(e.id)}}assert.equal(turned.size,2);assert.equal(out.length,4);const partial=route(plan,new Set(['x','y']));assert.ok(partial.every(v=>v.accept.length===0));assert.ok(h.includes('accepted:true'));console.log('Global route handles circular map dependencies and accepted quest state.');}

{const h=read('index.html');const src=h.slice(h.indexOf('function smartPathVisitGroups('),h.indexOf('function renderSmartQuestPath('));const group=vm.runInNewContext(src+'\nsmartPathVisitGroups');const e={id:'a',name:'Boss quest',target:'Boss',requirement:'Drop'};const result=group({accept:[e],farm:[e,{...e,target:'Other'}],turn:[e]});assert.equal(result.length,1);assert.equal(result[0].accept,true);assert.equal(result[0].turn,true);assert.equal(result[0].farm.length,2);assert.ok(!h.includes('smartPathFocus=true'));assert.ok(!h.includes('smartPathCursor+=delta'));assert.ok(h.includes('smartRoadmapSelected=0'));assert.ok(h.includes("b.setAttribute('aria-pressed',String(i===index))"));const posSrc=h.slice(h.indexOf('function smartRoadmapPosition('),h.indexOf("let smartPathSignature",h.indexOf('function smartRoadmapPosition(')));const pos=vm.runInNewContext(posSrc+'\nsmartRoadmapPosition');for(const cols of [3,4]){const coords=Array.from({length:cols*3},(_,i)=>pos(i,cols));assert.equal(new Set(coords.map(p=>p.row+':'+p.column)).size,cols*3);for(let i=1;i<coords.length;i++)assert.equal(Math.abs(coords[i].row-coords[i-1].row)+Math.abs(coords[i].column-coords[i-1].column),1)}const actions=vm.runInNewContext(h.slice(h.indexOf('function smartRoadmapActions('),h.indexOf('function renderSmartQuestPath('))+'\nsmartRoadmapActions');const mixed=actions({accept:[{id:'a'},{id:'b'}],farm:[{id:'a'},{id:'a'}],turn:[{id:'c'}]});assert.deepEqual(Array.from(mixed,a=>a.kind+':'+a.count),['accept:2','farm:1','turn:1']);assert.equal(actions({accept:[],farm:[],turn:[{id:'a'}]})[0].kind,'turn');assert.equal(actions({accept:[],farm:[],turn:[]}).length,0);const done=vm.runInNewContext(h.slice(h.indexOf('function smartRoadmapEntryDone('),h.indexOf('function smartRoadmapVisitKey('))+'\nsmartRoadmapEntryDone');const entry={id:'a',target:'Boss',requirement:'Drop'},task={objectiveProgress:{period:'today',accepted:true}};assert.equal(done('accept',entry,task,()=>false,[],'today'),true);assert.equal(done('accept',entry,task,()=>false,[],'tomorrow'),false);assert.equal(done('farm',entry,task,()=>false,['["Boss","Drop"]'],'today'),true);assert.equal(done('turn',entry,task,()=>false,['["Boss","Drop"]'],'today'),false);assert.equal(done('turn',entry,task,()=>true,[],'today'),true);assert.equal(done('farm',entry,null,()=>true,[],'today'),false);assert.ok(h.includes('smart-roadmap-filters'));assert.ok(h.includes('smart-roadmap-card-content'));assert.ok(h.includes('smart-roadmap-header'));assert.ok(h.includes('smart-detail-meta'));assert.ok(h.includes('smart-detail-rewards'));assert.ok(h.includes("metaItem('Quest giver'"));assert.ok(h.includes("done.open=false"));const toggle=vm.runInNewContext(h.slice(h.indexOf('function smartRoadmapTogglePending('),h.indexOf('const smartRoadmapHistory',h.indexOf('function smartRoadmapTogglePending(')))+'\nsmartRoadmapTogglePending');const pending=new Map();let committed=0,refreshed=0,delay=0,cancelled=0;const callbacks=[];const schedule=(fn,ms)=>{callbacks.push(fn);delay=ms;return callbacks.length-1},cancel=()=>{cancelled++},refresh=()=>{refreshed++},commit=()=>{committed++};assert.equal(toggle(pending,'a',commit,schedule,cancel,refresh),true);assert.equal(delay,5000);assert.equal(committed,0);assert.equal(toggle(pending,'a',commit,schedule,cancel,refresh),false);assert.equal(cancelled,1);callbacks[0]();assert.equal(committed,0);toggle(pending,'a',commit,schedule,cancel,refresh);callbacks[1]();assert.equal(committed,1);assert.equal(pending.size,0);assert.ok(h.includes('smart-detail-objective'));assert.ok(h.includes('select.append(header);select.onclick=()=>showStop(index)'));const roadCss=read('css/planner-routines.css');assert.ok(roadCss.includes('grid-template-columns:56px minmax(0,1fr);width:100%'));assert.ok(h.includes('const tasks=pinnedTasks.filter(t=>routineIsRecurring(t)'));assert.ok(h.includes('pin=>toggleTask(pin,true)'));const titleFor=vm.runInNewContext(h.slice(h.indexOf('function smartRoadmapCardTitle('),h.indexOf('function renderSmartQuestPath('))+'\nsmartRoadmapCardTitle');assert.equal(titleFor({join:'/join ancienttrigoras',farm:[{target:'Ancient Trigoras',requirement:'Horns'}]},[{name:'Glimpse Into the Dark',farm:[{requirement:'Horns'}]}]),'Ancient Trigoras');assert.equal(titleFor({join:'/join doom',farm:[{target:'Wheel of Doom',requirement:'Activity'}]},[{name:'Wheel of Doom — free weekly spin',farm:[{requirement:'Activity'}]}]),'Wheel of Doom — free weekly spin');assert.equal(titleFor({join:'/join underworld',farm:[]},[{name:'Daily Exercise 5',farm:[]}]),'Daily Exercise 5');assert.ok(h.includes('smart-roadmap-card-title'));const detailHelpers=h.slice(h.indexOf('function smartRoadmapSelectedTitle('),h.indexOf('function renderSmartQuestPath('));const selectedTitle=vm.runInNewContext(detailHelpers+'\nsmartRoadmapSelectedTitle');const detailJoins=vm.runInNewContext(detailHelpers+'\nsmartRoadmapDetailJoins');assert.equal(selectedTitle({join:'/join ultragramiel'},[{name:'Ultra Gramiel'}]),'Ultra Gramiel');assert.equal(selectedTitle({join:'/join timeinn'},[{name:'A'},{name:'B'}]),'2 quests · timeinn');assert.deepEqual(JSON.parse(JSON.stringify(detailJoins('/join ultragramiel','/join ultragramiel',{farm:[{}],turn:true,accept:true}))),[['Accept / Farm / Turn in','/join ultragramiel']]);assert.equal(detailJoins('/join shadowfall','/join ancienttrigoras',{farm:[{}],turn:false}).length,2);assert.ok(!h.includes("a.label+' '+a.count,'road-action-label"));const monsterArt=vm.runInNewContext(h.slice(h.indexOf('const plannerMonsterArtIndex='),h.indexOf('function plannerArt(t)'))+'\nplannerMonsterArt');assert.equal(monsterArt('Ancient Trigoras').url,'https://i.imgur.com/hvfhKtR.png');assert.equal(monsterArt('Hydra Head (Level 90)').url,'https://i.imgur.com/RWmP9q1.png');assert.equal(monsterArt('Hydra Head (Level 85)'),null);assert.equal(monsterArt('constructor'),null);assert.ok(h.includes('exact=plannerMonsterArt(e?.target)'));assert.ok(h.includes("kind==='farm'?'Accept quest first':'Complete objectives first'"));assert.ok(h.includes("action('Ready to turn in'"));assert.ok(h.includes('smart-roadmap-square'));assert.ok(h.includes("controls.append(turnAction(t))"));console.log('Smart Quest Path serpentine roadmap preserves ordered adjacency and grouped quest actions.');}

// Dage role-first team: fixed tank, distinct classes, conditional coverage.
{const html=require('fs').readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');const code=html.slice(html.indexOf('const dageRoleTeam='),html.indexOf('function activeUltraFight('));const api=require('vm').runInNewContext(code+'\n({dageRoleTeam,dageRoleRating,dageTeamChoices,dageTeamIssues})');const best=Array.from(api.dageRoleTeam.best);require('assert').deepStrictEqual(best,['Chaos Avenger','Legion DoomKnight','ArchPaladin','Lord of Order']);require('assert').deepStrictEqual(Array.from(api.dageTeamChoices(0,best)),['Chaos Avenger']);require('assert').ok(!api.dageTeamChoices(3,best).includes('Legion DoomKnight'));require('assert').equal(api.dageTeamIssues(best).length,0);require('assert').ok(api.dageTeamIssues(['Chaos Avenger','Verus DoomKnight','ArchFiend','Great Thief']).some(x=>x.includes('Decay')));require('assert').ok(html.includes('renderDageRoleGroup(root,data,b.id,actions)'));}


 // Dage uses equal role cards and a separate direct swap action, without a mode selector.
 {const html=require('fs').readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');const a=html.indexOf('function renderDageRoleGroup('),b=html.indexOf('function renderWorkbookUltraDetail(',a);const renderer=html.slice(a,b),assert=require('assert');assert.ok(a>=0&&b>a);new (require('vm').Script)(renderer);assert.ok(renderer.includes("dage-direct-team-grid"));assert.ok(renderer.includes("grid.append(wrap)"));assert.ok(!renderer.includes("guide-v2-slot-select"));assert.ok(!renderer.includes("guide-v2-strategy-select"));assert.ok(renderer.includes("workbook-slot-picker"));assert.ok(renderer.includes("Change class"));assert.ok(renderer.includes("Reset Best Team"));assert.ok(renderer.includes("dageTeamChoices(i,team)"));assert.ok(renderer.includes("team.splice(0,4,...spec.best)"));assert.ok(!renderer.includes("guideDisclosure('Team requirements')"));assert.ok(!renderer.includes("guideDisclosure('Other class options')"));assert.ok(renderer.includes("ratings:null"));assert.ok(renderer.includes("dageRoleRating(index,name)"));assert.ok(renderer.includes("ultraStarLabel(rating)"));assert.ok(renderer.includes("warnings.hidden=!issues.length"));assert.ok(renderer.includes("dageTeamIssues(team)"));assert.ok(renderer.includes("Your responsibility"));assert.ok(renderer.includes("spec.slots[selected].role"));assert.ok(read('css/ultra-quote-actions.css').includes('.dage-direct-team-grid{grid-template-columns:repeat(4,minmax(0,1fr))}'));}


// Curated Dage DPS candidates retain only encounter-supported picks; CSH does not supply Decay.
{const h=read('index.html'),code=h.slice(h.indexOf('const dageRoleTeam='),h.indexOf('function activeUltraFight('));const api=vm.runInNewContext(code+'\n({dageRoleTeam,dageRoleRating,dageTeamChoices,dageTeamIssues})');assert.deepStrictEqual(Array.from(api.dageRoleTeam.slots[3].classes),['Lord of Order','Verus DoomKnight','Legion DoomKnight','Chrono ShadowHunter','ArchFiend']);assert.ok(api.dageTeamIssues(['Chaos Avenger','Legion Revenant','ArchPaladin','Chrono ShadowHunter']).some(x=>x.includes('Decay')));assert.ok(!api.dageTeamChoices(3,['Chaos Avenger','Legion DoomKnight','ArchPaladin','Verus DoomKnight']).includes('Legion DoomKnight'));}

{const h=read('index.html'),code=h.slice(h.indexOf('const dageRoleTeam='),h.indexOf('function activeUltraFight('));const api=vm.runInNewContext(code+'\n({dageRoleTeam,dageRoleRating,dageTeamChoices,dageTeamIssues})');for(const [i,slot] of api.dageRoleTeam.slots.entries()){assert.equal(api.dageRoleRating(i,api.dageRoleTeam.best[i]),5);for(const cls of slot.classes)assert.ok([4,5].includes(api.dageRoleRating(i,cls)));}assert.equal(api.dageRoleRating(2,'ArchFiend'),0);assert.equal(api.dageRoleRating(3,'ArchFiend'),4);assert.equal(api.dageRoleRating(1,'Legion Revenant'),4);assert.ok(api.dageTeamChoices(3,['Chaos Avenger','Legion Revenant','ArchPaladin','Verus DoomKnight']).includes('Verus DoomKnight'));}


 // Dage: every selectable role must have its own instructions, insight and four enhancements.
 {const h=read('index.html'),spec=h.slice(h.indexOf('const dageRoleTeam='),h.indexOf('function activeUltraFight(')),profiles=h.slice(h.indexOf('const dageClassProfiles='),h.indexOf('function renderDageClassInsight(')),renderer=h.slice(h.indexOf('function renderDageRoleGroup('),h.indexOf('function renderWorkbookUltraDetail('));const api=vm.runInNewContext(spec+'\n'+profiles+'\n({dageRoleTeam,dageTeamChoices,dageRoleRating,dageProfile})');assert.deepStrictEqual(Array.from(api.dageRoleTeam.slots[2].classes),['ArchPaladin','Legion Revenant','Verus DoomKnight']);assert.equal(api.dageRoleRating(2,'Legion Revenant'),4);assert.equal(api.dageRoleRating(2,'Verus DoomKnight'),4);let count=0;for(const [i,slot] of api.dageRoleTeam.slots.entries()){for(const cls of slot.classes){const p=api.dageProfile(cls,i);assert.ok(p&&p.responsibility&&p.wiki);assert.equal(p.gear.length,4);assert.ok(p.gear.every(Boolean));assert.equal(p.pots.length,3);assert.ok(p.pots[2]);for(const k of ['strengths','limitations','care'])assert.ok(p[k].length>0);count++;}}assert.equal(count,12);assert.equal(api.dageProfile('Chaos Avenger',0).pots[2],'Scroll of Enrage');assert.equal(api.dageProfile('Lord of Order',3).pots[2],'Scroll of Life Steal');assert.notEqual(api.dageProfile('Verus DoomKnight',1).responsibility,api.dageProfile('Verus DoomKnight',2).responsibility);assert.equal(api.dageProfile('ArchFiend',2),null);assert.ok(renderer.includes('setup.append(during,prep)'));assert.ok(renderer.includes('renderDageClassInsight(fight,cls,selected)'));assert.ok(renderer.includes('renderDageLoadout(loadout,cls,selected)'));new vm.Script(renderer);}


 // Dage's approved unified strategy layout keeps gear before shared mechanics.
 {const h=read('index.html'),a=h.indexOf('function renderDageRoleGroup('),b=h.indexOf('function renderWorkbookUltraDetail(',a),renderer=h.slice(a,b),insight=h.slice(h.indexOf('function renderDageClassInsight('),h.indexOf('function renderDageLoadout('));assert.ok(a>=0&&b>a);new vm.Script(renderer);new vm.Script(insight);assert.ok(renderer.includes("builder,fight,gearWrap,mechanics,sources"));assert.ok(renderer.includes("'Class Strategy · '+cls"));assert.ok(renderer.includes("dageRoleRating(selected,cls)"));assert.ok(renderer.includes("setup.append(during,prep)"));assert.ok(renderer.includes("renderDageClassInsight(fight,cls,selected)"));assert.ok(renderer.includes("renderDageCombatMechanics(mechanics)"));assert.ok(!renderer.includes("renderWorkbookMechanics(fight,data,key)"));assert.ok(!insight.includes("'Class Insights'"));assert.ok(!insight.includes("ultraPortrait("));assert.ok(!insight.includes("p.responsibility"));const css=read('css/ultra-quote-actions.css');assert.ok(css.includes('.dage-class-strategy .workbook-insight-grid{grid-template-columns:repeat(3,minmax(0,1fr))'));assert.ok(css.includes('.ultra-combat-mode .dage-class-strategy .workbook-prep-card{display:grid!important}'));assert.ok(css.includes('.ultra-combat-mode .dage-class-strategy .dage-strategy-insights{display:none!important}'));}


 // Dage keeps practical guidance visible while centralizing attribution and validation notes.
 {const h=read('index.html'),a=h.indexOf('function renderDageClassInsight('),b=h.indexOf('function renderWorkbookUltraDetail(',a),src=h.slice(a,b),insight=src.slice(0,src.indexOf('function renderDageLoadout(')),renderer=src.slice(src.indexOf('function renderDageRoleGroup(')),footer=renderer.slice(renderer.indexOf('sources.replaceChildren('));new vm.Script(src);assert.ok(!src.includes('Companion recommendation · role ratings are editorial, not gameplay tested.'));assert.ok(!src.includes('Companion role assignment · confirm execution before pulling.'));assert.ok(!insight.includes('Class skills · AQW Wiki'));assert.ok(!insight.includes('Encounter-specific analysis · not gameplay validated.'));assert.ok(footer.includes('AQW Wiki'));assert.ok(footer.includes('not gameplay validated'));assert.ok(footer.includes('no role-specific enhancement benchmark'));assert.ok(footer.includes('Simplified Bosses Guide'));assert.ok(renderer.includes('Avoid normal heals and HoTs during Noxious Decay.'));assert.ok(renderer.includes('dageTeamIssues(team)'));assert.ok(renderer.includes("renderDageCombatMechanics(mechanics)"));assert.ok(read('css/ultra-quote-actions.css').includes('.dage-class-strategy{row-gap:14px}'));}

// Dage cue-driven duties and independently reviewed mechanics.
{const h=read('index.html'),start=h.indexOf('const dageClassProfiles='),end=h.indexOf('function renderDageClassInsight(',start),profiles=h.slice(start,end),mechanics=h.slice(h.indexOf('const dageCombatMechanics='),h.indexOf('function renderDageRoleGroup('));const api=vm.runInNewContext(profiles+'\n'+mechanics+'\n({dageProfile,dageCombatMechanics})');assert.ok(api.dageProfile('Chaos Avenger',0).responsibility.includes('skull aura expires'));assert.ok(api.dageProfile('Legion DoomKnight',1).responsibility.includes('10-second Decay'));assert.ok(api.dageProfile('Lord of Order',3).responsibility.includes('Noxious Decay-free window'));assert.ok(api.dageProfile('Lord of Order',3).limitations.every(x=>!x.includes('Artix')));assert.ok(api.dageProfile('Legion Revenant',1).care.some(x=>x.includes('6 seconds')));assert.ok(api.dageProfile('ArchPaladin',2).care.some(x=>x.includes("not Dage's healing")));assert.equal(api.dageCombatMechanics.length,6);assert.ok(api.dageCombatMechanics.find(x=>x[0]==='Soul Eater')[2].includes('500,000'));assert.ok(api.dageCombatMechanics.find(x=>x[0]==='Legion Mages')[2].includes('Legionnaire expires'));}


 // Dage uses explicit cue + action lists for every selectable class/role and full-width mechanics rows.
 {const h=read('index.html'),spec=h.slice(h.indexOf('const dageRoleTeam='),h.indexOf('function activeUltraFight(')),data=h.slice(h.indexOf('const dageRoleSteps='),h.indexOf('function dageEmphasize(')),renderer=h.slice(h.indexOf('function renderDageRoleGroup('),h.indexOf('function renderWorkbookUltraDetail(')),mech=h.slice(h.indexOf('function renderDageCombatMechanics('),h.indexOf('function renderDageRoleGroup('));const api=vm.runInNewContext(spec+'\n'+data+'\n({dageRoleTeam,dageRoleInstructions})');let count=0;for(const [i,slot] of api.dageRoleTeam.slots.entries())for(const cls of slot.classes){const r=api.dageRoleInstructions(cls,i);assert.ok(r&&r.cue&&r.steps.length>=2);assert.ok(r.steps.every(x=>typeof x==='string'&&x.length>0));count++;}assert.equal(count,12);assert.match(api.dageRoleInstructions('Legion DoomKnight',1).cue,/full power of the Legion/);assert.ok(renderer.includes('renderDageResponsibility(during,cls,selected)'));assert.ok(mech.includes('dage-mechanics-list'));assert.ok(!mech.includes('workbook-insight-grid'));const css=read('css/ultra-quote-actions.css');assert.ok(css.includes('.dage-mechanics-list{display:grid;grid-template-columns:minmax(0,1fr)'));assert.ok(css.includes('.dage-role-steps li::marker'));new vm.Script(renderer);}


{const h=read('index.html'),a=h.indexOf('const nulgathRoleTeam='),b=h.indexOf('const dageRoleTeam=',a),code=h.slice(a,b),api=vm.runInNewContext(code+'\n({nulgathRoleTeam,nulgathClassProfiles,nulgathCombatMechanics,nulgathRoleRating,nulgathTeamChoices,nulgathTeamIssues,nulgathProfile})');
assert.deepStrictEqual(Array.from(api.nulgathRoleTeam.best),['ArchPaladin','Legion Revenant','Lord of Order','Void Highlord']);assert.equal(api.nulgathTeamIssues(api.nulgathRoleTeam.best).length,0);
let count=0;for(const [i,slot] of api.nulgathRoleTeam.slots.entries())for(const cls of slot.classes){const p=api.nulgathProfile(cls,i);assert.ok(p.cue&&p.steps.length>=3&&p.wiki);assert.equal(p.gear.length,4);assert.equal(p.pots.length,3);assert.ok(p.strengths.length&&p.limitations.length&&p.care.length);if(i<2)assert.equal(p.pots[2],'Scroll of Enrage');else assert.notEqual(p.pots[2],'Scroll of Enrage');count++}
assert.equal(count,7);assert.equal(api.nulgathCombatMechanics.length,6);assert.match(api.nulgathProfile('ArchPaladin',0).cue,/6 seconds/);assert.match(api.nulgathProfile('Legion Revenant',1).cue,/Behold/);assert.match(api.nulgathCombatMechanics[2][2],/ignores taunt/);assert.match(api.nulgathCombatMechanics[4][2],/before the lethal charge completes/);assert.ok(api.nulgathTeamIssues(['Chaos Avenger','Legion Revenant','Lord of Order','Void Highlord']).length);assert.equal(api.nulgathProfile('Lord of Order',0),null);assert.ok(!api.nulgathTeamChoices(0,['ArchPaladin','Legion Revenant','Lord of Order','Chaos Avenger']).includes('Chaos Avenger'));
const renderer=h.slice(h.indexOf('function renderNulgathRoleGroup('),h.indexOf('function renderWorkbookBossDetail('));new vm.Script(renderer);assert.ok(renderer.includes('renderDageCombatMechanics(mechanics,nulgathCombatMechanics,nulgathEmphasize)'));assert.ok(renderer.includes('setup.append(during,prep)'));assert.ok(renderer.includes('slot.classes.length>1'));assert.ok(renderer.includes('chooser.hidden=editing<0'));assert.ok(h.includes("if(b.id==='nulgath'&&data.roleTeam)"));assert.ok(!renderer.includes('Noxious Decay'));assert.ok(!renderer.includes('Dage compositions'));}

{const h=read('index.html'),spec=h.slice(h.indexOf('const dageRoleTeam='),h.indexOf('function activeUltraFight(')),profiles=h.slice(h.indexOf('const dageClassProfiles='),h.indexOf('function renderDageClassInsight('));const api=vm.runInNewContext(spec+'\n'+profiles+'\n({dageTeamIssues,dageWeaponOptions,dageRoleTeam,dageProfile})');assert.equal(api.dageTeamIssues(['Chaos Avenger','Legion DoomKnight','Legion Revenant','ArchFiend']).length,0);assert.ok(api.dageTeamIssues(['Chaos Avenger','Legion Revenant','ArchPaladin','Chrono ShadowHunter']).some(x=>x.includes('Decay')));assert.equal(Object.keys(api.dageWeaponOptions).length,8);for(const [i,slot] of api.dageRoleTeam.slots.entries())for(const cls of slot.classes){const w=api.dageWeaponOptions[cls];assert.match(w.prep,/Health Vamp/);if(api.dageProfile(cls,i).gear[0]==='Dauntless')assert.match(w.alternative,/Health Vamp/);else assert.equal(w.alternative,null)}for(const cls of ['Chaos Avenger','Legion Revenant','ArchFiend'])assert.match(api.dageWeaponOptions[cls].prep,/skill 4/);assert.match(api.dageWeaponOptions.ArchPaladin.prep,/Neither protects allies/);assert.ok(h.includes('spec===dageRoleTeam&&dageWeaponOptions[cls]?.alternative'));assert.ok(h.includes('dageWeaponOptions[cls].prep'));}

// Regression: the shared startup workbook renderer must not reference Dage-only state.
{const h=read('index.html'),a=h.indexOf('function workbookGear('),b=h.indexOf('\nfunction ',a+1),legacy=h.slice(a,b),dage=h.slice(h.indexOf('function renderDageLoadout('),h.indexOf('const dageCombatMechanics='));assert.ok(!legacy.includes('dageWeaponOptions'));assert.ok(dage.includes('spec===dageRoleTeam&&dageWeaponOptions[cls]?.alternative'));const node=()=>({children:[],append(...args){this.children.push(...args)},replaceChildren(){this.children=[]}});const ctx={node,workbookSourceLink:node,document:{createTextNode:node},itemTypeNode:node,ultraForgeEvidence:()=>null,ultraConsumableIcon:node,renderUltraInlineForgeValue:node};const gear=vm.runInNewContext(legacy+'\nworkbookGear',ctx);const root=node();gear(root,{team:[{cls:'ArchPaladin',slots:['Valiance','Lucky','Forge','Penitence'],row:4}]},'drakath',0,'best');assert.equal(root.children.length,1);}

{const h=read('index.html'),a=h.indexOf('function renderUltraInlineForgeValue('),b=h.indexOf('function renderDageLoadout(',a),src=h.slice(a,b);const node=(tag,text,cls)=>({tag,text,cls,dataset:{},children:[],append(...x){this.children.push(...x)}});for(const [value,evidence,expected,state] of [['Dauntless','Dauntless: tracked unlocked','Unlocked','unlocked'],['Anima','Anima: not marked unlocked','Not unlocked','untracked'],['Lucky','',null,null]]){const render=vm.runInNewContext(src+'\nrenderUltraInlineForgeValue',{node,ultraForgeEvidence:()=>evidence});const row=render('Weapon',value);assert.equal(row.children[0].text,value);assert.equal(row.children[1]?.text??null,expected);assert.equal(row.children[1]?.dataset.state??null,state)}const dage=h.slice(b,h.indexOf('const dageCombatMechanics=',b));assert.ok(dage.includes('card.append(head,renderUltraInlineForgeValue(label,value))'));assert.ok(dage.includes('dage-weapon-alternative'));assert.ok(read('css/ultra-quote-actions.css').includes('.ultra-inline-forge-value{display:flex;'));}

{const h=read('index.html'),u=JSON.parse(h.match(/const workbookUltraFights=(.*?);\n/)[1]),o=JSON.parse(h.match(/const workbookOtherFights=(.*?);\n/)[1]),a=h.indexOf('const workbookMechanicLabels='),b=h.indexOf('function renderWorkbookMechanics(',a),rows=vm.runInNewContext(h.slice(a,b)+'\nworkbookEncounterRows');let group=0,solo=0;for(const [key,data] of Object.entries({...u,...o})){if(['dage','nulgath'].includes(key))continue;if(data.kind==='group'){const actual=rows(data,key);assert.deepEqual(Array.from(actual,x=>x[1]),data.mechanics);assert.ok(actual.every(x=>x[0]&&!x[0].startsWith('Mechanic ')));group++}else{assert.ok(data.options.length&&data.tips.length);solo++}}assert.equal(group,20);assert.equal(solo,18);const g=h.slice(h.indexOf('function renderWorkbookGroup('),h.indexOf('// Reuse the live workbook design components'));assert.ok(g.includes('root.append(focus,builder,fight,gearWrap,mechanics,skillFooter,sources)'));assert.ok(g.includes('renderWorkbookStrategyCards(fight,data,key'));assert.ok(g.includes('renderWorkbookMechanics(mechanics,data,key)'));assert.ok(g.includes('workbookCharts(data,chart,fight)'));const soloRenderer=h.slice(h.indexOf('function renderWorkbookSoloGuide('),h.indexOf('function renderWorkbookBossDetail('));new vm.Script(soloRenderer);assert.ok(soloRenderer.includes('root.append(options,fight,gearWrap,mechanics,source)'));assert.ok(soloRenderer.includes('workbookFightSelection.set(key,choice)'));assert.ok(h.includes('renderWorkbookSoloGuide(root,data,entry,actions)'));assert.ok(read('css/ultra-quote-actions.css').includes('.companion-mechanic-row{display:grid;'));}

{const h=read('index.html'),u=JSON.parse(h.match(/const workbookUltraFights=(.*?);\n/)[1]),o=JSON.parse(h.match(/const workbookOtherFights=(.*?);\n/)[1]),a=h.indexOf('const directEncounterSpecs='),b=h.indexOf('function renderDirectEncounterLoadout(',a),e=JSON.parse(h.match(/const workbookTeamEvidence=(.*?);\n/)[1]),norm=n=>String(n).toLowerCase().replace(/[^a-z0-9]/g,''),same=(a,b)=>norm(a)===norm(b);const api=vm.runInNewContext(h.slice(a,b)+'\n({directEncounterSpec,directEncounterChoices,directEncounterProfile,directEncounterLoadout})',{workbookFlexibleRole:n=>/^(DPS|Support|Healer)(?:\s*\/\s*(DPS|Support|Healer))*$/i.test(n||''),workbookRoleEvidence:(k,c)=>e[k]?.roles?.[c]||'',workbookRoleRows:(d,c)=>d.ratings.filter(r=>same(r.name,c)),sameUltraClass:same,workbookEncounterPrep:()=>[],workbookClassInsight:()=>null,workbookEncounterRole:()=>['Follow assigned encounter mechanics.']});let groups=0;for(const [key,d] of Object.entries({...u,...o})){if(d.kind!=='group'||['dage','nulgath'].includes(key))continue;const spec=api.directEncounterSpec(d,key),best=spec.slots.map(s=>s.best);assert.equal(best.length,d.team.length);for(const [i,slot] of spec.slots.entries()){assert.ok(slot.role&&slot.classes.includes(slot.best));for(const c of api.directEncounterChoices(spec,i,best)){const p=api.directEncounterProfile(d,key,c,i,spec),l=api.directEncounterLoadout(d,key,c,i,spec);assert.ok(p.steps.length&&p.strengths.length&&p.limitations.length&&p.care.length);assert.equal(l.gear.length,4);assert.equal(l.pots.length,3)}}groups++}assert.equal(groups,20);assert.deepEqual(Array.from(api.directEncounterSpec(u.speaker,'speaker').slots,s=>s.best),['Lord of Order','Legion Revenant','ArchPaladin','Chrono ShadowHunter']);assert.equal(api.directEncounterSpec(u.speaker,'speaker').chart,1);assert.ok(h.includes('renderDirectEncounterGroup(root,data,b.id,actions)'));assert.ok(h.includes('renderDirectEncounterGroup(root,data,entry.name,actions)'));const renderer=h.slice(h.indexOf('function renderDirectEncounterGroup('),h.indexOf('function renderWorkbookSoloGuide('));new vm.Script(renderer);assert.ok(renderer.includes('renderDageClassInsight(fight,cls,selected,profile)'));assert.ok(renderer.includes('Change class'));assert.ok(!renderer.includes('Strategy & Team'));}


{
 const c=require('../js/wishlist-collections.js'),stock=require('../js/merge-dependencies.js').stockIndex;
 const src=n=>'https://aqwwiki.wikidot.com/'+n, id=(()=>{let i=0;return()=>String(++i)})();
 const meta=new Map([
  ['a',{name:'Winter Armor',type:'Armor',slug:src('winter-armor'),flags:['Seasonal']}],
  ['b',{name:'Old Armor',type:'Armor',slug:src('old-armor'),flags:['Rare']}],
  ['c',{name:'Winter Pet',type:'Pet',slug:src('winter-pet'),flags:['Seasonal']}],
  ['d',{name:'Token',type:'Item',slug:src('token'),flags:['Seasonal']}],
  ['e',{name:'Permanent Blade',type:'Sword',slug:src('permanent-blade'),flags:[]}],
  ['f',{name:'Shared Mob Armor',type:'Armor',slug:src('shared-mob-armor'),flags:['Seasonal']}]
 ]);
 const drop={type:'Mob Drop',title:'Polar Golem',mob:'Polar Golem',join:'/join snowyvale',joinVerified:true};
 const shop={type:'Merge/Shop',title:'Winter Merge',url:src('winter-merge'),join:'/join snowyvale',joinVerified:true};
 const multi={type:'Mob Drop',title:'Shared Mob',mob:'Shared Mob',join:'/join snowyvale',joinVerified:true};
 const acquisition=new Map([['a',{name:'Winter Armor',methods:[drop,shop]}],['b',{name:'Old Armor',methods:[drop]}],['c',{name:'Winter Pet',methods:[shop]}],['d',{name:'Token',methods:[drop]}],['e',{name:'Permanent Blade',methods:[drop]}],['f',{name:'Shared Mob Armor',methods:[multi]}]]);
 const loc=new Map([['polar golem',[{name:'Snowy Vale',join:'/join snowyvale'}]],['shared mob',[{name:'Snowy Vale',join:'/join snowyvale'},{name:'Other Map',join:'/join othermap'}]]]);
 const index=c.buildIndex(meta,acquisition,loc),event=c.eventGroups(index,c.events[0]);
 assert.equal(event.length,1);assert.deepEqual(event[0].rows.map(r=>r.name),['Winter Armor','Winter Pet']);
 assert.equal(c.search(index,'Polar Golem',true)[0].rows.length,2);
 assert.equal(c.search(index,'Winter Merge',true)[0].rows.length,2);
 assert.ok(c.search(index,'Shared Mob',true).length);
 assert.equal(index.find(g=>g.kind==='map').rows.length,3);
 const farm={id:'farm',name:'Necrotic Sword of Doom',type:'Weapon',steps:[]};
 const added=c.addGroups([farm],event,id,'2026-12-10T00:00:00Z');
 assert.equal(added.added,2);assert.equal(added.created,1);assert.strictEqual(added.projects[0],farm);
 const p=added.projects[1];assert.ok(c.isCollection(p));assert.equal(c.addGroups(added.projects,event,id,'2026-12-10').added,0);
 assert.deepEqual(c.progress(p,()=>null),{total:2,owned:0,unknown:2});
 const stockRead=stock([{Name:'Winter Armor',Type:'Armor',ID:'123',Bank:0,Count:1},{Name:'Winter Pet',Type:'Pet',ID:'456',Bank:1,Count:1}]);
 assert.deepEqual(c.progress(p,stockRead),{total:2,owned:2,unknown:0});
 assert.equal(c.milestones(added.projects,stockRead)[0].value,2);
 assert.equal(c.state(p.steps[0],stock([{Name:'Winter Armor',Type:'Armor',ID:'1',Count:1},{Name:'Winter Armor',Type:'Armor',ID:'2',Count:1}])),'unknown');
 assert.deepEqual(c.sanitizeMeta(JSON.parse(JSON.stringify(p.collection))),p.collection);
 assert.ok(p.steps.every(s=>c.sanitizeStep(JSON.parse(JSON.stringify(s)))));
 const link='#aqwc-collection?'+new URLSearchParams({kind:'shop',title:'Winter Merge',source:src('winter-merge')})+'&item=winter-armor&item=old-armor&item=token';
 const request=c.parseLink(link);assert.ok(request);assert.equal(c.wikiSelection(meta,request).rows.length,1);
 assert.equal(c.parseLink(link.replace('https%3A%2F%2Faqwwiki.wikidot.com','https%3A%2F%2Fevil.example')),null);
 assert.equal(c.parseLink(link+'&item=..'),null);
 const html=read('index.html');
 assert.ok(html.includes('renderWishlistCollectionCard(project,read)'));assert.ok(html.includes('renderWishlistCollectionMilestones(root)'));assert.ok(html.includes('sanitizeStep(st)'));assert.ok(html.includes('wishlistCollectionIndexCache=null'));
 assert.ok(manifest.content_scripts[2].js.includes('wiki-collections.js'));
 new vm.Script(read('extension/wiki-collections.js'));
 const bundle=JSON.parse(read('data/companion_database.json')),actual=c.buildIndex(new Map(bundle.items),new Map(bundle.acquisition),new Map(bundle.locations)),frost=c.eventGroups(actual,c.events[0]);
 assert.ok(actual.length>0,'Actual hosted catalog must contain source groups');
 assert.ok(frost.length>0,'Frostval pilot must find real seasonal map candidates in hosted catalog');
 console.log('WISHLIST_COLLECTION_AUDIT '+JSON.stringify({catalogItems:bundle.items.length,sourceGroups:actual.length,frostvalMapSeeds:c.events[0].maps.length,matchedMaps:frost.map(g=>({name:g.title,items:g.rows.length})),uniqueSeasonalCandidates:new Set(frost.flatMap(g=>g.rows.map(r=>r.source))).size,coverage:'partial catalog candidates only'}));
 console.log('Wishlist collections: source filtering, rare exclusion, deduplication, ownership, backup metadata and Wiki link validation passed.');
}


{
 const audit=require('../scripts/audit-seasonal-collections.cjs'),c=require('../js/wishlist-collections.js');
 const bundle=JSON.parse(read('data/companion_database.json'));
 const report=audit(c,bundle),event=report.events.find(e=>e.name==='Frostval');
 assert.equal(event.seedMaps,c.events[0].maps.length);
 assert.equal(event.maps.length,event.seedMaps);
 assert.equal(event.matchedMaps,event.maps.filter(m=>m.selectedCandidates>0).length);
 assert.ok(event.uniqueSelectedCandidates>0);
 assert.ok(event.maps.every(m=>m.selectedCandidates>=0&&m.sourceCandidates>=0));
 assert.ok(event.maps.every(m=>m.status==='matched'||m.selectedCandidates===0));
 const fixture={items:[],acquisition:[],locations:[['x',[{name:'Snowy Vale',join:'/join snowyvale'}]]]};
 const fake={...c,buildIndex:()=>[{kind:'drop',join:'/join snowyvale',rows:[{seasonal:true,source:'a'}]}],eventGroups:()=>[],events:[{name:'Winter',maps:['Snowy Vale','Unknown']}]};
 const diagnostics=audit(fake,fixture).events[0].maps;
 assert.equal(diagnostics[0].status,'review unassigned sources');
 assert.equal(diagnostics[1].status,'no location evidence');
 console.log('SEASONAL_COVERAGE_REPORT '+JSON.stringify(report));
}


{
 const c=require('../js/wishlist-collections.js'),h=read('index.html');
 const start=h.indexOf('const wishlistCollectionMapArt='),end=h.indexOf('function collectionIllustration(',start);
 const art=vm.runInNewContext(h.slice(start,end)+'\n({map:wishlistCollectionMapArt,lookup:collectionMapArt})',{window:{AQWCWishlistCollections:c}});
 const bundle=JSON.parse(read('data/companion_database.json')),frost=c.eventGroups(c.buildIndex(new Map(bundle.items),new Map(bundle.acquisition),new Map(bundle.locations)),c.events[0]);
 assert.ok(frost.length>10);
 for(const g of frost){const a=art.lookup(g);assert.ok(a,'Missing reviewed map artwork for '+g.title);assert.match(a.image,/^https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.png$/);assert.ok(c.wiki(a.source))}
 assert.equal(art.lookup({kind:'drop',title:'Frostvale'}),null);
 assert.equal(art.lookup({kind:'map',title:'__proto__'}),null);
 assert.ok(h.includes('wishlist-seasonal-shortcuts'));
 assert.ok(!h.includes('choose + Collection.'));
 const artworkStart=h.indexOf('const WISHLIST_ART=Object.freeze('),artworkEnd=h.indexOf('function wishlistArtworkType(',artworkStart);
 const itemArt=vm.runInNewContext(h.slice(artworkStart,artworkEnd)+'\nWISHLIST_ART');
 const seasonalStart=h.indexOf('const wishlistCollectionItemArt='),seasonalEnd=h.indexOf('function collectionItemIllustration(',seasonalStart);
 const seasonal=vm.runInNewContext(h.slice(seasonalStart,seasonalEnd)+'\nwishlistCollectionItemArt');
 const candidates=new Set(frost.flatMap(g=>g.rows.map(r=>r.source))),reviewed=new Set([...itemArt,...seasonal].map(a=>a.source));
 assert.equal(seasonal.length,23);assert.equal(new Set(seasonal.map(a=>a.source)).size,seasonal.length);
 for(const a of seasonal){assert.ok(candidates.has(a.source));assert.match(a.image,/^https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.png$/);assert.ok(a.credit)}
 console.log('VISUAL_COLLECTION_ART '+JSON.stringify({mapReferences:frost.length,candidateItems:candidates.size,itemSourceMatches:[...candidates].filter(s=>reviewed.has(s)).length,note:'Item source overlap only; exact typed matches required by renderer'}));
}

{
 const api=require('../js/recipe-integrity.js'),name='Radiant Goddess of War',recipe=api.guidanceRecipe(name);
 assert.equal(recipe.type,'Armor');assert.equal(recipe.steps.length,9);
 assert.deepEqual(recipe.steps.filter(s=>s.requirementKind==='possess').map(s=>s.item),["Fire Champion's Armor","Empowered Drakath Armor","Void Beetle Warlord","Malgor the ShadowLord","Classic Hollowborn Paladin Armor","Awescended"]);
 assert.equal(recipe.steps.find(s=>s.item==='Malgor Insignia').target,5);
 assert.equal(recipe.steps.at(-1).source,'https://aqwwiki.wikidot.com/vohu-s-quests');
 const project={name,steps:[{id:'a',kind:'owned',item:'Goddess Of War'},{id:'b',kind:'material',item:'Malgor Insignia',target:5},{id:'c',kind:'manual',label:'Complete The Goddess of War (confirm in game)',status:'done'}]};
 let id=0;const makeStep=s=>({...s,id:'new'+(++id)});
 assert.ok(api.upgradeGuidance(project,makeStep));assert.equal(project.steps.length,9);assert.equal(project.steps.find(s=>s.id==='c').status,'done');assert.equal(api.upgradeGuidance(project,makeStep),false);
 const art=JSON.parse(read('index.html').match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/)[1]).find(a=>a.name===name);
 assert.equal(art.type,'Armor');assert.equal(art.source,'https://aqwwiki.wikidot.com/radiant-goddess-of-war');assert.equal(art.image,'https://i.imgur.com/nEQngZq.png');
 console.log('Radiant Goddess of War identity, exact artwork and non-destructive prerequisite upgrade.');
}

// Catalog display categories and exact legacy identity recovery.
{const h=read('index.html'),types=h.slice(h.indexOf('function itemTypeGroup('),h.indexOf('function itemTypeIcon(')),resolver=h.slice(h.indexOf('function canonicalWishlistType('),h.indexOf('function newProject('));const routes=require('../js/wishlist-routes.js');const meta=new Map([['example',{name:'Example (Armor)',type:'armors'}]]);const normalizedName=x=>String(x||'').trim().toLowerCase().replace(/[’‘]/g,"'"),communityKey=x=>normalizedName(x).replace(/\s*\((?:Armor|AC|0 AC|Sword)\)$/i,'');const api=vm.runInNewContext(types+'\n'+resolver+'\n({itemTypeGroup,itemTypeLabel,canonicalWishlistType})',{window:{AQWCWishlistRoutes:routes},normalizedName,communityKey,communityItems:meta});for(const [raw,group] of [["helmets-hoods","Helm"],["capes-back-items","Cape"],["pets","Pet"],["battle-pets","Pet"],["floor-items","Housing"],["wall-items","Housing"],["houses","Housing"],["gauntlets","Weapon"],["wands","Weapon"],["grounds","Accessory"],["whips","Weapon"],["necklaces","Accessory"],["rifles","Weapon"],["misc-items","Misc"],["Other","Unknown"],["Failed to retrive","Unknown"]])assert.equal(api.itemTypeGroup(raw),group,raw);assert.equal(api.itemTypeLabel('floor-items'),'Floor Item');assert.equal(api.itemTypeLabel('misc-items'),'Misc');assert.equal(api.itemTypeLabel('Other'),'Unknown');const route=routes.reviewedData("Queen Iona’s Royal Attire");assert.equal(api.canonicalWishlistType(route.name,'Other'),route.type);assert.equal(api.canonicalWishlistType('Example','Other'),'Other');assert.equal(api.canonicalWishlistType('Example (Armor)','Other'),'armors');assert.equal(api.canonicalWishlistType('Example (Armor)','Weapon'),'Weapon');assert.equal(require('../js/wishlist-collections.js').canonicalType('floor-items'),'House Floor Item');}
