'use strict';
// Exercise production tracker helpers from all three runtime surfaces.
// Fixed UTC contract used by Companion: daily 05:00, Friday weekly 05:01.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const site=read('index.html'),worker=read('extension/worker.js'),mini=read('extension/mini-tracker.js');
function slice(src,start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a&&src.indexOf(start,a+start.length)===-1,'Changed helper anchor: '+start);
 return src.slice(a,b);
}
const sandbox={Date,taskCatalog:[],routineIdAliases:Object.assign(Object.create(null),{legacy:'canonical'}),messages:[],saved:0,rendered:0,localStorage:{raw:'',getItem(){return this.raw},setItem(k,v){this.raw=v}}};
vm.createContext(sandbox);
vm.runInContext([
 slice(site,'function routineReviewReason(t){','function reconcileRoutineState('),
 slice(site,'let pinnedTasks=[],taskChecks={};','function zurichParts('),
 slice(site,'function aqwServerDay(','function copyJoin('),
 slice(site,'function plannerObjectiveKeys(','function plannerObjectiveHeading('),
 slice(site,'function nextPlannerReset(','function updatePlannerTimers('),
 slice(site,'function applyExtensionRoutineChecks(','function initWikiWishlistQueue('),
 'function message(s){messages.push(s)};function renderPlanner(){rendered++};function renderHomeInsights(){};function renderCleanupAlerts(){};',
 'globalThis.api={taskPeriod,nextPlannerReset,plannerObjectiveKeys,plannerSetObjective,canPinRoutine,routineCanonicalId,loadPlanner,savePlanner,pinTask,unpinTask,toggleTask,applyExtensionRoutineChecks,getPins:()=>pinnedTasks,getChecks:()=>taskChecks,setState:(p,c)=>{pinnedTasks=p;taskChecks=c},setCatalog:t=>taskCatalog=t};'
].join('\n'),sandbox);
const api=sandbox.api;
const mc={Date};vm.runInNewContext(mini,mc);
const wp=vm.runInNewContext(slice(worker,'function currentRoutinePeriod(','let trackerLock=')+'\ncurrentRoutinePeriod',{Date});
const iso=s=>new Date(s);
let boundaryCases=0;
for(let day=0;day<366;day++){
 const midnight=Date.UTC(2026,0,1+day);
 for(const offset of [17999999,18000000,18059999,18060000,86399999]){
  const now=new Date(midnight+offset);
  for(const freq of ['daily','weekly']){
   const p=api.taskPeriod(freq,now),next=api.nextPlannerReset(freq,now);
   assert.equal(p,mc.AQWCMiniTracker.period(freq,now));
   assert.equal(p,wp(freq,now));
   assert.ok(next>now);
   assert.equal(api.taskPeriod(freq,new Date(next.getTime()-1)),p);
   assert.notEqual(api.taskPeriod(freq,next),p);
   assert.equal(next.getUTCHours(),5);
   assert.equal(next.getUTCMinutes(),freq==='weekly'?1:0);
   if(freq==='weekly')assert.equal(next.getUTCDay(),5);
   boundaryCases++;
  }
 }
}
assert.equal(api.taskPeriod('daily',iso('2026-11-27T04:59:59.999Z')),'d:2026-11-26');
assert.equal(api.taskPeriod('daily',iso('2026-11-27T05:00:00Z')),'d:2026-11-27');
assert.equal(api.taskPeriod('weekly',iso('2026-11-27T05:00:59.999Z')),'w:2026-11-20');
assert.equal(api.taskPeriod('weekly',iso('2026-11-27T05:01:00Z')),'w:2026-11-27');
const task=(id,freq='daily')=>({id,name:id,freq});
const legacy=Array.from({length:252},(_,i)=>task('legacy-'+i));
sandbox.localStorage.raw=JSON.stringify({pinned:legacy,checks:{'d:2026-11-26|legacy-251':true}});
api.loadPlanner();assert.equal(api.getPins().length,252);
assert.equal(api.canPinRoutine(api.getPins(),task('new')),false);
api.pinTask(task('new'));assert.equal(api.getPins().length,252);
for(const t of legacy.slice(249))api.unpinTask(t);
assert.equal(api.getPins().length,249);
api.pinTask(task('new'));assert.equal(api.getPins().length,250);
api.pinTask(task('newer'));assert.equal(api.getPins().length,250);
assert.equal(api.getChecks()['d:2026-11-26|legacy-251'],true);
api.loadPlanner();assert.equal(api.getPins().length,250);
assert.equal(api.canPinRoutine([],task('bad','monthly')),false);
assert.equal(api.canPinRoutine([],task('guide-ultra-kathool')),false);
assert.equal(api.canPinRoutine([task('canonical')],task('legacy')),false);
assert.equal(api.routineCanonicalId('constructor'),'constructor');
assert.equal(api.routineCanonicalId('__proto__'),'__proto__');
const daily=task('a'),weekly=task('b','weekly');
const old='d:2026-11-26',current='d:2026-11-27';
api.plannerSetObjective(daily,'one',true,old);
assert.equal(api.plannerObjectiveKeys(daily,old).length,1);
assert.equal(api.plannerObjectiveKeys(daily,current).length,0);
api.plannerSetObjective(daily,'two',true,current);
api.plannerSetObjective(daily,'two',true,current);
assert.deepEqual(Array.from(api.plannerObjectiveKeys(daily,current)),['two']);
api.plannerSetObjective(daily,'two',false,current);
assert.equal(api.plannerObjectiveKeys(daily,current).length,0);
const now=iso('2026-11-27T05:01:00Z');
const planner={pinned:[daily,weekly],checks:{[old+'|a']:true}};
const projection=mc.AQWCMiniTracker.readRoutines({getItem:()=>JSON.stringify(planner)},now);
assert.equal(projection.entries[0].state,'todo');
const result=api.applyExtensionRoutineChecks(planner,[{id:'expired',taskId:'a',freq:'daily',period:old,done:true},{id:'new',taskId:'b',freq:'weekly',period:'w:2026-11-27',done:true},{id:'removed',taskId:'c',freq:'daily',period:current,done:true}],now);
assert.deepEqual(Array.from(result.results,x=>x.status),['reset','saved','missing']);
assert.equal(result.checks[old+'|a'],true);assert.equal(result.checks[current+'|a'],undefined);
assert.equal(result.checks['w:2026-11-27|b'],true);
api.setState([daily],{});api.toggleTask(task('removed'),true);assert.equal(Object.keys(api.getChecks()).length,0);
assert.ok(site.includes('if(taskPeriod(t.freq)!==renderedPeriod)'));
assert.ok(site.includes('if(!canPinRoutine(pinnedTasks,t))return;pinnedTasks.push({...t,sourceProjects:[project.name]}'));assert.ok(site.includes('routineCanonicalId(x.id)===routineCanonicalId(t.id)'));
assert.ok(site.includes('if(!canPinRoutine(pins,t)){unmatched++;continue}'));
assert.ok(site.includes('if(!canPinRoutine(pinnedTasks,task))'));
console.log('Tracker reset parity: '+boundaryCases+' boundary checks; legacy overflow, pin limits, objective period isolation and queued reset/missing cases passed.');
