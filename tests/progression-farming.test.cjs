'use strict';
const assert=require('node:assert/strict');
const api=require('../js/merge-dependencies.js');
const row=(name,rank,trackedPct,missingTypes)=>({project:{name},recommendation:{rank,missingTypes},stats:{trackedPct}});
const rows=[row('Unknown',3,100),row('Ready',0,0),row('Many',1,99,3),row('Few',1,20,1),row('Check',2,100)];
assert.deepEqual(api.progressionOrder(rows).map(x=>x.project.name),['Ready','Few','Many','Check','Unknown']);
assert.equal(rows[0].project.name,'Unknown');
const accept={join:'/join a',entries:[{type:'goal',item:'Goal A'}],routines:[{roles:[{role:'Accept / check turn-in'}],matches:[{item:'X',missing:3,goals:['A','B','C']}]}]};
const farm={join:'/join z',entries:[{type:'material',kind:'consume',item:'X',count:3,goals:['A','B']}],routines:[{roles:[{role:'Farm / boss'}],matches:[{item:'X',missing:3,goals:['A','B']},{item:'Y',missing:2,goals:['C']}]}]};
assert.deepEqual(api.farmingOpportunity(accept),{goals:0,materials:0});
assert.deepEqual(api.farmingOpportunity(farm),{goals:3,materials:2});
assert.deepEqual(api.farmingOrder([accept,farm]),[farm,accept]);
console.log('Progression and farming opportunity checks passed');
// Account-wide summary: ambiguity, canonical routine duplicates, and blocked alternatives.
const summary=api.accountNextSummary(rows,[
 {id:'A',freq:'daily',done:false},{id:'A',freq:'daily',done:true},
 {id:'B',freq:'daily',blocked:true},{id:'C',freq:'daily'},
 {id:'W',freq:'weekly'},{id:'invalid',freq:'monthly'}
]);
assert.deepEqual(summary,{claim:1,farm:2,check:1,review:1,pending:{daily:1,weekly:1}});
assert.deepEqual(api.accountNextSummary([{recommendation:{rank:null}}],[]),{claim:0,farm:0,check:0,review:1,pending:{daily:0,weekly:0}});
const catalog=[{id:'weapon:forge',slot:'Weapon'},{id:'cape:absolution',slot:'Cape'},{id:'cape:vainglory',slot:'Cape'},{id:'helm:forge',slot:'Helm'},{id:'helm:vim',slot:'Helm'},{id:'helm:examen',slot:'Helm'}];
assert.deepEqual(api.forgeReviewCandidates(catalog,new Set()).map(r=>r.id),['weapon:forge','cape:absolution','helm:forge']);
assert.deepEqual(api.forgeReviewCandidates(catalog,new Set(['weapon:forge','cape:absolution','helm:forge','helm:vim'])).map(r=>r.id),['cape:vainglory','helm:examen']);
assert.deepEqual(api.forgeReviewCandidates(catalog,new Set(catalog.map(r=>r.id))),[]);
const actualFarm={join:'/join actual',entries:[{type:'material',kind:'consume',stageFarm:true,item:'X',count:2,goals:['A','B']}],routines:[]};
assert.deepEqual(api.sessionFocus([accept,actualFarm,farm],1),[{join:'/join z',goals:3,materials:2}]);
assert.deepEqual(api.sessionFocus([accept,actualFarm,farm],3).map(x=>x.join),['/join z','/join actual']);
assert.deepEqual(api.sessionFocus([accept,{join:'/join merge',entries:farm.entries}], 'all'),[]);
assert.deepEqual(api.sessionFocus([{...actualFarm,join:'invalid'}]),[]);
assert.deepEqual(api.sessionFocus([actualFarm,{...actualFarm,join:'/join another'}], 'all').map(x=>x.join),['/join actual','/join another']);
// Compare exactly with the pre-change nested scan on a synthetic large selection.
const {performance}=require('node:perf_hooks');
const goals=Array.from({length:250},(_,i)=>({name:'Goal '+i}));
const needed=new Map(Array.from({length:1000},(_,i)=>['material '+i,{item:'Material '+i,missing:i+1,goals:[goals[i%250],goals[(i+1)%250],goals[i%250]]}]));
const baseline=()=>goals.map(project=>({project,recommendation:{needs:[...needed.values()].filter(r=>r.goals.some(g=>api.key(g.name)===api.key(project.name))).map(r=>({item:r.item,missing:r.missing}))}}));
const indexed=()=>api.routineNeedRows(goals,needed);
assert.deepEqual(indexed(),baseline());
assert.deepEqual(api.routineNeedRows([{name:'goal 0'},{name:'Unknown'}],new Map([['a',{item:'A',missing:2,goals:[{name:'Goal 0'},{name:'goal 0'}]}]])),[{project:{name:'goal 0'},recommendation:{needs:[{item:'A',missing:2}]}},{project:{name:'Unknown'},recommendation:{needs:[]}}]);
const median=fn=>{fn();const ms=[];for(let i=0;i<5;i++){const start=performance.now();fn();ms.push(performance.now()-start)}return ms.sort((a,b)=>a-b)[2]};
console.log('PROGRESSION_ROUTING_BENCHMARK '+JSON.stringify({goals:goals.length,materials:needed.size,baselineMs:median(baseline),indexedMs:median(indexed),scope:'synthetic algorithm only; no browser latency claim'}));
console.log('Account next-action, Forge checks and session focus fixtures passed');
