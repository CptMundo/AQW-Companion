'use strict';
// Exercise the dashboard as shipped, with no network or dependencies.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function element(){
 return {
  value:'',dataset:{},children:[],querySelectorAll:()=>[],
  addEventListener(event,handler){this[event]=handler;},
  replaceChildren(){this.children=[];},
  append(...children){this.children.push(...children);}
 };
}
const nodes={};
const document={
 getElementById:id=>nodes[id]??=element(),createElement:element,addEventListener(){}
};
const current='a'.repeat(40),previous='b'.repeat(40);
const row=(runId,baseSha,classSkills)=>({
 runId,baseSha,metrics:{classSkills,classIconLocal:classSkills===374?2082:0},at:'2026-12-12T11:02:0'+runId+'Z'
});
const history={schema:1,runs:[row('1',current,30),row('2',current,374),row('3',previous,214)]};
const journal={schema:1,baseSha:current,total:0,retained:0,batches:[],warnings:[]};
let unavailable=false;
async function fetch(url){
 const isJournal=url.endsWith('/changes.json');
 return {ok:!(isJournal&&unavailable),json:async()=>isJournal?journal:history};
}
function verify(count,id){
 const tile=nodes.cards.children.find(n=>n.dataset.engine==='Class Data Engine');
 const details=tile.children.at(-1).children;
 const skills=details.find(d=>d.children[0]?.textContent==='Skill profiles');
 assert.equal(skills.children[1].textContent,String(count));
 const icons=details.find(d=>d.children[0]?.textContent==='Local skill icons');assert.equal(icons.children[1].textContent,count===374?'2,082':'0');
 assert.ok(details.at(-1).href.endsWith('/runs/'+id));
 assert.equal(nodes.refresh.disabled,false);
}
(async()=>{
 vm.runInNewContext(fs.readFileSync(require.resolve('../js/quality-center-live.js'),'utf8'),{document,fetch,setInterval(){}});
 await new Promise(resolve=>setImmediate(resolve));
 verify(374,'2');
 assert.ok(nodes.history.children[0].children[0].children[0].href.endsWith('/runs/3'));
 // Journal updates should refresh cards even if the history body is unchanged.
 journal.baseSha=previous;
 await nodes.refresh.click();
 verify(214,'3');
 journal.baseSha='c'.repeat(40);
 await nodes.refresh.click();
 verify(214,'3');
 assert.match(nodes.status.textContent,/match unavailable/);
 journal.baseSha=current;
 await nodes.refresh.click();
 verify(374,'2');
 unavailable=true;
 await nodes.refresh.click();
 verify(214,'3');
 assert.match(nodes.status.textContent,/match unavailable/);
 assert.match(nodes['change-status'].textContent,/not available/);
 history.runs=[];
 await nodes.refresh.click();
 assert.match(nodes.status.textContent,/Report unavailable/);
 assert.equal(nodes.refresh.disabled,false);
 console.log('Quality Center matched audits by journal commit and preserved history and fallback states.');
})().catch(error=>{console.error(error);process.exitCode=1;});
