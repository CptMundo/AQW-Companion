'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../extension/account-capture.js'),'utf8');
async function simulate(latency){
 const total=4490,origin='https://account.aq.com';
 let now=0,waited=0;
 const starts=[];
 const capture=vm.runInNewContext(source+'\ncaptureAccountInventory',{
  URL,AbortSignal,location:{origin,pathname:'/AQW/Inventory'},
  performance:{now:()=>now,getEntriesByType:()=>[{name:origin+'/AQW/InventoryData'}]},
  setTimeout(fn,ms){waited+=ms;now+=ms;fn()},
  async fetch(url){
   const params=new URL(url).searchParams;
   const skip=Number(params.get('skip'));
   if(params.has('sort')&&skip%200===0){
    starts.push(now);
    await Promise.resolve();
    now+=latency;
   }
   const data=Array.from({length:Math.min(100,total-skip)},(_,i)=>({
    ID:skip+i+1,Name:'Item',Type:'Item',Count:1,Bank:i%2
   }));
   return {ok:true,json:async()=>({data,totalCount:total})};
  }
 });
 const result=await capture();
 assert.equal(result.items.length,total);
 assert.ok(result.items.every((row,i)=>row.ID===String(i+1)));
 assert.equal(starts.length,23);
 assert.ok(starts.every((start,i)=>start===i*Math.max(150,latency)));
 assert.equal(waited,22*Math.max(0,150-latency));
 console.log({latency,waited,before:23*latency+22*150,after:now});
}
(async()=>{for(const ms of [0,80,150,250,600])await simulate(ms)})().catch(e=>{console.error(e);process.exitCode=1});
