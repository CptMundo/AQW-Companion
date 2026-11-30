'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const portable=require('../js/portable-progress.js');
const region=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
const source=region('function validate(json,','async function refresh(){')+region('function clearInventoryData(){','const enhancementHelp=');
const stamp='2026-11-30T12:00:00Z',row={ID:'1',Name:'Void Aura',Type:'Item',Count:100,Bank:0};
const old={uid:'old',fileName:'Old.json',exportedAt:stamp,items:[row]};
const incoming={uid:'backup',fileName:'Backup.json',exportedAt:'2026-11-29T12:00:00Z',items:[{...row,Count:50}]};
const wishlistKey='aqw-companion-unlocks',plannerKey='aqw-companion-planner-v09',goalKey='aqw-companion-goals',storyKey='aqw-companion-story',activeKey='aqwc-active-snapshot-v1',recoveryKey='aqwc-inventory-recovery-v1';
const backup={format:'AQW Companion backup v0.9.3',snapshots:[incoming],activeSnapshotUid:'backup',goals:[{id:'g',name:'Void Aura',target:200}],unlocks:[{id:'p',name:'Goal',type:'Weapon',steps:[{id:'st',label:'Own item',kind:'owned',item:'Example',target:1,status:'done',source:'https://aqwwiki.wikidot.com/example',requirementKind:'possess'}]}],planner:{pinned:[{id:'daily',name:'Daily'}],checks:{'d:2026-11-30|daily':true}},storyStatuses:{chapter:'done'}};
function fixture({failKey=null,failDB=false,confirm=true}={}){
 const original={[wishlistKey]:'[{"id":"old-project"}]',[plannerKey]:'{"pinned":[],"checks":{"old":true}}',[goalKey]:'[]',[storyKey]:'{"old":"done"}',[activeKey]:'old',[recoveryKey]:'prior recovery','unrelated':'keep'};
 const store=new Map(Object.entries(original));let seq=0,failOnce=failKey,writes=[],clears=0;
 const localStorage={getItem:k=>store.get(k)??null,setItem(k,v){if(k===failOnce){failOnce=null;throw Error('quota')}store.set(k,v)},removeItem:k=>store.delete(k)};
 const db={transaction(){const staged=[];const tx={objectStore:()=>({add:x=>{staged.push(x);if(staged.length===1)queueMicrotask(()=>{if(failDB){tx.error=Error('DB quota');tx.onabort()}else{writes.push(...staged);tx.oncomplete()}})}}),abort(){}};return tx}};
 const ctx=vm.createContext({window:{AQWCPortableProgress:portable,AQWCWishlistRoutes:{url:s=>/^https:\/\/aqwwiki\.wikidot\.com\/[a-z-]+$/.test(s||'')}},localStorage,confirm:()=>confirm,crypto:{randomUUID:()=> 'new-'+(++seq)},db,STORE:'snapshots',snapshots:[old],current:old,items:old.items,goals:[],unlocks:[{id:'old-project'}],pinnedTasks:[],taskChecks:{old:true},storyStatuses:{old:'done'},plannerKey,ACTIVE_SNAPSHOT_KEY:activeKey,INVENTORY_RECOVERY_KEY:recoveryKey,inventoryStorageMode:'IndexedDB',inventoryStorageError:'',saveActiveSnapshotId:id=>localStorage.setItem(activeKey,id),saveInventoryRecoveryCopy:x=>localStorage.setItem(recoveryKey,JSON.stringify(x)),updateInventoryStorageStatus(){},renderPlanner(){},console,txn:async()=>{if(failDB)throw Error('DB quota');clears++}});
 const api=vm.runInContext(source+'\n({importFile,clearInventoryData,state:()=>({current,items,snapshots,unlocks,taskChecks})})',ctx);
 return {api,store,original,writes,clears:()=>clears};
}
const file=x=>({name:'backup.json',size:100,text:async()=>JSON.stringify(x)});
const checkPrior=f=>{assert.deepEqual(Object.fromEntries(f.store),f.original);assert.equal(f.api.state().current,old);assert.equal(f.writes.length,0)};
(async()=>{
 let f=fixture({confirm:false});await assert.rejects(f.api.importFile(file(backup)),/cancelled/);checkPrior(f);
 f=fixture();await assert.rejects(f.api.importFile(file({...backup,planner:{pinned:[],checks:{bad:42}}})),/Invalid backup section/);checkPrior(f);
 f=fixture({failKey:plannerKey});await assert.rejects(f.api.importFile(file(backup)),/rolled back/);checkPrior(f);
 f=fixture({failDB:true});await assert.rejects(f.api.importFile(file(backup)),/DB quota/);checkPrior(f);
 f=fixture();await f.api.importFile(file(backup));assert.equal(f.writes.length,1);assert.equal(f.api.state().items[0].Count,50);assert.equal(JSON.parse(f.store.get(wishlistKey))[0].steps[0].id,'st');assert.equal(JSON.parse(f.store.get(wishlistKey))[0].steps[0].source,'https://aqwwiki.wikidot.com/example');assert.equal(JSON.parse(f.store.get(wishlistKey))[0].steps[0].requirementKind,'possess');assert.equal(f.api.state().taskChecks['d:2026-11-30|daily'],true);assert.equal(f.store.get('unrelated'),'keep');
 f=fixture({failDB:true});await assert.rejects(f.api.clearInventoryData(),/Local fields restored/);checkPrior(f);
 f=fixture();await f.api.clearInventoryData();assert.equal(f.clears(),1);assert.equal(f.api.state().current,null);assert.equal(f.api.state().items.length,0);assert.equal(f.api.state().snapshots.length,0);assert.equal(f.store.get(activeKey),undefined);assert.equal(f.store.get(recoveryKey),undefined);assert.equal(f.store.get('unrelated'),'keep');
 // Legacy and portable fields share one rollback.
 const store=new Map([[wishlistKey,'prior'],['aqwc-site-theme-v1','dark']]);const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const undo=portable.applyEntries(storage,[[wishlistKey,'[]'],...portable.storageEntries({theme:'light'})]);assert.equal(store.get('aqwc-site-theme-v1'),'light');undo();assert.equal(store.get(wishlistKey),'prior');assert.equal(store.get('aqwc-site-theme-v1'),'dark');
 assert.throws(()=>portable.applyEntries(storage,[['unrelated','bad']]),/Invalid backup storage plan/);
 console.log('BACKUP_RECOVERY_INTEGRITY_PASSED: preflight, legacy cancellation, failed progress write, DB rollback, restore identity/source, clear rollback and recovery removal');
})().catch(e=>{console.error(e);process.exitCode=1});
