'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function region(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j);}
const validateSource=region('function validate(json,','// Match only identical observations');
const importSource=region('async function importFile(file){','async function refresh(){');
const clone=x=>JSON.parse(JSON.stringify(x));
const row={ID:'10',Name:'Void Aura',Type:'Item',Count:100,Bank:0};
const full={exportedAt:'2026-11-30T12:00:00Z',items:[row,{...row,Bank:1,Count:200},{ID:'11',Name:'Same',Type:'Sword',Count:1,Bank:0},{ID:'12',Name:'Same',Type:'Armor',Count:1,Bank:1}]};
let writes=[],activeIds=[],prior={uid:'prior',items:[{...row,Count:50}]};
const ctx=vm.createContext({window:{AQWCStackAlerts:require('../js/stack-alerts.js')},crypto:{randomUUID:()=> 'new-'+(writes.length+1)},current:prior,items:prior.items,saveInventorySnapshot:async x=>{writes.push(x)},saveActiveSnapshotId:x=>activeIds.push(x)});
const api=vm.runInContext(validateSource+importSource+'\n({validate,validateCapturedInventory,importFile,state:()=>({current,items,inventoryImportBusy})})',ctx);
const file=data=>({name:'inventory.json',size:1024,text:async()=>JSON.stringify(data)});
(async()=>{
 assert.equal(api.validate(full).length,4);
 assert.deepEqual(clone(api.validate(full).slice(0,2)).map(x=>[x.ID,x.Bank,x.Count]),[['10',0,100],['10',1,200]]);
 for(const data of [{items:[]},{items:[row],reportedTotal:2},{items:[row,row]},{items:[row,{...row,Count:200}]},{items:[row,{...row,Bank:1,Type:'Armor'}]},...[-1,0,1.2,'',null,true,'Infinity',Number.MAX_SAFE_INTEGER+1].map(Count=>({items:[{...row,Count}]})),...[-1,2,undefined,null,true,'unknown'].map(Bank=>({items:[{...row,Bank}]})),...['','   ',{},null].map(ID=>({items:[{...row,ID}]})),{items:[{...row,Name:' '}]},{items:[{...row,Type:''}]}]){
  assert.throws(()=>api.validate(data));await assert.rejects(api.importFile(file(data)));
  assert.equal(writes.length,0);assert.equal(api.state().current,prior);assert.equal(api.state().inventoryImportBusy,false);
 }
 assert.throws(()=>api.validateCapturedInventory({...full,reportedTotal:3}));
 assert.throws(()=>api.validateCapturedInventory({...full,reportedTotal:4,exportedAt:'invalid'}));
 assert.equal(api.validateCapturedInventory({...full,reportedTotal:4}).length,4);
 assert.equal(api.validate({items:[row,row]},{legacy:true}).length,1);
 assert.throws(()=>api.validate({items:[row,{...row,Count:101}]},{legacy:true}));
 assert.equal(api.validate({items:[{...row,Count:'100',Bank:'1'}]})[0].Bank,1);
 await assert.rejects(api.importFile(file({...full,exportedAt:'invalid'})));assert.equal(writes.length,0);
 let release;const blocked=api.importFile({name:'blocked.json',size:1,text:()=>new Promise(resolve=>release=resolve)});
 assert.equal(api.state().inventoryImportBusy,true);
 await assert.rejects(api.importFile(file(full)),/Another inventory import/);
 release(JSON.stringify(full));const result=await blocked;
 assert.equal(writes.length,1);assert.equal(api.state().current,result);assert.equal(api.state().items,result.items);
 assert.equal(api.state().inventoryImportBusy,false);assert.equal(activeIds.at(-1),result.uid);
 ctx.saveInventorySnapshot=async()=>{throw Error('simulated persistence failure')};
 await assert.rejects(api.importFile(file(full)),/simulated persistence failure/);
 assert.equal(api.state().current,result);assert.equal(api.state().items,result.items);assert.equal(api.state().inventoryImportBusy,false);
 const worker=fs.readFileSync(path.join(__dirname,'../extension/worker.js'),'utf8');
 const stored={},chrome={runtime:{getURL:x=>'chrome-extension://test/'+x,onMessage:{addListener(){}}},storage:{local:{async setAccessLevel(){},async set(obj){Object.assign(stored,obj)},async get(k){return {[k]:stored[k]}}}}};
 const ext=vm.runInNewContext(worker+'\n({handle,cleanSnapshot})',{chrome,URL,TextEncoder});
 const sender={url:'https://cptmundo.github.io/AQW-Companion/',frameId:0};
 assert.equal((await ext.handle({type:'sync-inventory',snapshot:full},sender)).count,4);
 const saved=JSON.stringify(stored);
 for(const snapshot of [{...full,items:[]},{...full,items:[row,row]},{...full,items:[row,{...row,Bank:1,Type:'Armor'}]},{...full,exportedAt:'invalid'}]){
  await assert.rejects(ext.handle({type:'sync-inventory',snapshot},sender));assert.equal(JSON.stringify(stored),saved);
 }
 console.log('INVENTORY_IMPORT_INTEGRITY_PASSED: invalid/partial/duplicate, identity collision, bag/bank, concurrent writes, failed persistence and extension preservation');
})().catch(e=>{console.error(e);process.exitCode=1});
