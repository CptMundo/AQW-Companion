'use strict';
// Run from a full repository checkout: node scripts/benchmark_boost_finder.cjs
// Optional argument: path to the pre-B3 boost-finder.js for shallow checkouts.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const baseline=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):execFileSync('git',['show','3078eef4c546932dc777b8463fabee3dca7ddd27:js/boost-finder.js'],{cwd:root,encoding:'utf8'});
function load(source){
 const end=source.indexOf('if(typeof document===');assert.ok(end>0);
 const sandbox={};vm.runInNewContext(source.slice(0,end)+'\nglobalThis.internal={inventoryIndex,norm};})();',sandbox);
 return {...sandbox.AQWCBoostFinderHelpers,...sandbox.internal};
}
const old=load(baseline),next=load(fs.readFileSync(path.join(root,'js/boost-finder.js'),'utf8'));
const cats=['weapons','armors','capes-back-items','helmets-hoods','pets'],types=['Sword','Armor','Cape','Helm','Pet'];
const rows=Array.from({length:1404},(_,i)=>({name:'Gear '+i,slug:'gear-'+i,category:cats[i%5],flags:[],boost:{all:10+i%50,dragon:5+i%75,xp:5+i%20}}));
const inv=Array.from({length:1800},(_,i)=>({Name:i<700?'Gear '+i:'Other '+i,Type:types[i%5],Count:1,ID:'item-'+i,Bank:i%2}));
function before(){
 const gear=old.ownedGearBySlot(rows,inv,true,'dragon'),loadout=old.bestOwnedLoadout(rows,inv,true,'dragon'),duplicates=new Map();
 for(const r of rows){const k=r.category+'|'+old.norm(old.candidate(r).name);duplicates.set(k,(duplicates.get(k)||0)+1)}
 const idx=old.inventoryIndex(inv),owned=rows.map(r=>old.ownership(r,inv,true,(duplicates.get(r.category+'|'+old.norm(old.candidate(r).name))||0)>1,idx));
 return {gear,loadout,owned};
}
function after(){const e=next.createOwnershipContext(rows,inv,true);return {gear:next.ownedGearBySlot(rows,inv,true,'dragon',e),loadout:next.bestOwnedLoadout(rows,inv,true,'dragon',e),owned:rows.map(r=>e.get(r).state)}}
assert.equal(JSON.stringify(before()),JSON.stringify(after()));
for(let i=0;i<3;i++){before();after()}
const a=[],b=[];for(let j=0;j<5;j++){for(const [fn,out] of (j%2?[[after,b],[before,a]]:[[before,a],[after,b]])){const t=performance.now();for(let i=0;i<10;i++)fn();out.push(performance.now()-t)}}
const median=v=>[...v].sort((x,y)=>x-y)[Math.floor(v.length/2)];
console.log(JSON.stringify({rows:rows.length,inventory:inv.length,iterationsPerSample:10,beforeMs:a,afterMs:b,beforeMedian:median(a),afterMedian:median(b),identical:true},null,2));
// No machine-dependent threshold: this measures calculations, not DOM, I/O, startup or import.
