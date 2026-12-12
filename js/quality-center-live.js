'use strict';
(()=>{
const root='https://raw.githubusercontent.com/CptMundo/AQW-Companion/quality-history/',gh='https://github.com/CptMundo/AQW-Companion/',el=id=>document.getElementById(id),status=el('status'),cards=el('cards'),table=el('history'),button=el('refresh'),changeStatus=el('change-status'),feed=el('changes'),filter=el('kind'),search=el('change-search'),more=el('more-changes');
const fmt=n=>Number.isSafeInteger(n)&&n>=0?n.toLocaleString('en-US'):'Not measured';
const node=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
const link=(label,url)=>{const a=node('a',label);a.href=url;return a;};
const metric=(label,value)=>{const e=node('div',undefined,'metric');e.append(node('span',label),node('strong',fmt(value)));return e;};
const types={recipe:'Recipe',skill:'Skill',quest:'Quest',artwork:'Artwork',class:'Class profile',item:'Item metadata',category:'Category',acquisition:'Acquisition'};
let historyKey='',journalKey='',journal=null,limit=20,busy=false;
function renderHistory(rows,last){
 const m=last.metrics,opened=new Set(Array.from(cards.querySelectorAll('details[open]')).map(d=>d.parentElement.dataset.engine));
 cards.replaceChildren();
 const defs=[
 ['Audit Engine','Offline checks completed',m.checks,[['Checks planned',m.totalChecks],['Identity review records',m.identityReview]],'Counts are checks in the latest report, not distinct corrected bugs.'],
 ['Adaptive Audit Engine','Requests with a source',m.routed,[['Evidence requests',m.requests],['Without a source',m.unrouted],['Unique source pages',m.sourcePages],['Unified source pages',m.uniquePages],['Consolidated duplicate groups',m.duplicatePageGroups],['Pages shared by engines',m.multiEnginePages],['Unified target links',m.targetLinks],['External calls in this report',m.externalCalls]],'Offline routing only. Live Wiki access is disabled.'],
 ['Artwork coverage','Missing exact references',m.missingArt,[['Catalog records examined',m.artworkRecords],['Identity review records',m.artworkIdentityReview]],'Coverage signals only; missing references are not necessarily broken image files.'],
 ['Class Data Engine','Incomplete class entries',m.classIncomplete,[['Catalog entries',m.classEntries],['Class groups',m.classGroups],['Artwork references',m.classArt],['Skill profiles',m.classSkills],['Role labels',m.classRoles],['Skill icon slots',m.classIconTotal],['Local skill icons',m.classIconLocal],['Remote skill icon slots',m.classIconRemote],['Missing local or reference slots',m.classIconMissing],['Unique remote icon files',m.classIconUniqueRemote],['Complete local kits',m.classCompleteLocalKits],['Incomplete local kits',m.classIncompleteLocalKits],['Evidence requests',m.classRequests],['Routed requests',m.classRouted],['No source',m.classUnrouted]],'Offline class coverage; remote references are not confirmed available images. Local icon counts are separate from class profiles.'],
 ['Seasonal coverage','Unassigned records',m.seasonalUnassigned,[['Seasonal records known',m.seasonalKnown],['Assigned to known maps',m.seasonalAssigned],['Missing map assignments',m.seasonalMissingMaps],['Unrouted seasonal items',m.seasonalUnrouted]],'Local seasonal metadata coverage.'],
 ['Repair Engine','Validated candidate changes',m.repairCandidateChanges,[['Blocked review signals',m.repairBlockedSignals],['Manual evidence observations',m.manualObservations],['Reviewed candidates',m.reviewedCandidates],['Eligible reviewed candidates',m.eligibleCandidates],['Blocked reviewed candidates',m.blockedCandidates],['Active observations',m.observationsActive],['Inactive observations',m.observationsInactive],['Independently verified',m.independentlyVerified]],'Isolated offline repair run, not merged changes. Blocked signals may overlap.','repair-engine-d6.yml'],
 ['Autonomous Publisher','Independent publications',undefined,[['Production edits by this audit',m.productionApplied]],'Publisher activity is not measured independently yet. Actual merged data changes are listed below, without attributing them to an engine.','repair-engine-d6.yml']
 ];
 for(const [name,label,value,details,description,workflow] of defs){
  const card=node('article',undefined,'tile');card.dataset.engine=name;
  card.append(node('h3',name),node('small',label),node('div',fmt(value),'value'));
  const d=node('details');d.open=opened.has(name);d.append(node('summary','More info'),...details.map(([l,v])=>metric(l,v)),node('p',description),link(workflow?'View workflow':'View report',workflow?gh+'actions/workflows/'+workflow:gh+'actions/runs/'+last.runId));card.append(d);cards.append(card);
 }
 table.replaceChildren();
 for(const x of [...rows].reverse()){
  const tr=node('tr'),td=node('td');td.append(link(new Date(x.at).toISOString().slice(0,16).replace('T',' '),gh+'actions/runs/'+x.runId));
  tr.append(td,...[x.metrics.checks,x.metrics.routed,x.metrics.missingArt,x.metrics.seasonalUnassigned].map(n=>node('td',fmt(n))));table.append(tr);
 }
}
function format(value,kind){
 if(value===null)return 'Not present';
 if(value&&value.truncated===true)return String(value.preview)+' … (truncated)';
 if(kind==='recipe'&&Array.isArray(value)&&value.every(r=>Array.isArray(r)&&r.length===2))return value.map(([name,n])=>name+' × '+n).join('\n')||'No ingredients';
 if(kind==='skill'&&Array.isArray(value)&&value.length===5)return ['Icon: '+value[0],'Mana: '+(value[1]??'—'),'Cooldown: '+(value[2]??'—'),'Type: '+value[3],value[4]].join('\n');
 if(value&&typeof value==='object'&&!Array.isArray(value)){
  const labels={frequency:'Frequency',join:'Map',rewards:'Rewards',note:'Notes',image:'Image',alternates:'Alternate images',credit:'Credit',family:'Class family',baseEnhancement:'Base enhancement',type:'Type',flags:'Flags',stack:'Stack limit'};
  return Object.entries(value).map(([k,v])=>(labels[k]||k)+': '+(v==null?'—':Array.isArray(v)?v.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(', ')||'—':typeof v==='object'?JSON.stringify(v):String(v))).join('\n')||'No fields';
 }
 if(typeof value==='object')return JSON.stringify(value,null,2);
 return String(value);
}
function renderChanges(){
 if(!journal)return;
 const query=search.value.trim().toLowerCase(),kind=filter.value,rows=journal.batches.flatMap(b=>b.changes.map(c=>({...c,commit:b.commit,at:b.at}))).filter(c=>(kind==='all'||c.kind===kind)&&(!query||[c.name,c.field,c.kind,c.source].join(' ').toLowerCase().includes(query)));
 const opened=new Set(Array.from(feed.querySelectorAll('details[open]')).map(d=>d.dataset.key));feed.replaceChildren();
 for(const [i,c] of rows.slice(0,limit).entries()){
  const card=node('article',undefined,'change');
  card.append(node('small',(types[c.kind]||c.kind)+' · '+c.action.toUpperCase()+' · '+new Date(c.at).toLocaleDateString(),'pill'),node('h3',c.name),node('small',c.field));
  const d=node('details');d.dataset.key=JSON.stringify([c.commit,c.name,c.field,c.kind,i]);d.open=opened.has(d.dataset.key);d.append(node('summary','More info'));
  const diff=node('div',undefined,'diff');for(const [label,v] of [['Before',c.before],['After',c.after]]){const box=node('div');box.append(node('strong',label),node('span',format(v,c.kind)));diff.append(box);}d.append(diff,link('View merged commit',gh+'commit/'+c.commit));
  if(typeof c.source==='string'&&/^https:\/\/aqwwiki\.wikidot\.com\/[a-z0-9-]+$/.test(c.source))d.append(document.createTextNode(' · '),link('Source',c.source));
  card.append(d);feed.append(card);
 }
 if(!rows.length)feed.append(node('p','No matching changes in this recorded history.','empty'));
 more.hidden=rows.length<=limit;more.textContent='Show more ('+fmt(Math.max(0,rows.length-limit))+' remaining)';
}
async function fetchJson(name){const r=await fetch(root+name,{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error('Report unavailable');return r.json();}
async function refresh(){
 if(busy)return;busy=true;button.disabled=true;
 const tasks=[
 (async()=>{try{const d=await fetchJson('history.json');if(d.schema!==1||!Array.isArray(d.runs)||!d.runs.length||d.runs.length>120)throw Error('Invalid report');for(const x of d.runs)if(!/^\d+$/.test(x.runId)||!/^[a-f0-9]{40}$/.test(x.baseSha)||!Number.isFinite(Date.parse(x.at))||!x.metrics||!Object.values(x.metrics).every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid history');return d.runs;}catch{status.textContent='Report unavailable. Previous values, if shown, may be stale.';}})(),
 (async()=>{try{const d=await fetchJson('changes.json');if(d.schema!==1||!/^[a-f0-9]{40}$/.test(d.baseSha)||!Array.isArray(d.batches)||d.batches.length>20||!Number.isSafeInteger(d.total)||!Number.isSafeInteger(d.retained)||d.retained<0||d.retained>1000||d.total<d.retained||!Array.isArray(d.warnings))throw Error('Invalid journal');let n=0;for(const b of d.batches){if(!/^[a-f0-9]{40}$/.test(b.commit)||!Number.isFinite(Date.parse(b.at))||!Array.isArray(b.changes))throw Error('Invalid batch');n+=b.changes.length;for(const c of b.changes)if(!Object.hasOwn(types,c.kind)||!['added','updated','removed'].includes(c.action)||typeof c.name!=='string'||typeof c.field!=='string')throw Error('Invalid change');}if(n!==d.retained)throw Error('Invalid count');const key=JSON.stringify(d);if(key!==journalKey){journal=d;renderChanges();journalKey=key;}changeStatus.textContent=fmt(d.total)+' recorded field changes across '+fmt(d.commitsCompared)+' recent commits · '+fmt(d.retained)+' details available. Merged data, not verified deployment or engine authorship.'+(d.warnings.length?' Some source formats could not be compared.':'');return d.baseSha;}catch{changeStatus.textContent='Change history not available yet. Previous entries, if shown, may be stale.';}})()
 ];
 try{
  const [rows,journalSha]=await Promise.all(tasks);
  if(!rows)return;
  // Concurrent audits can finish out of commit order. The journal writer
  // checks main before publishing. Keep the table in completion order.
  const matched=journalSha&&rows.findLast(row=>row.baseSha===journalSha);
  const selected=matched||rows.at(-1);
  const key=JSON.stringify([rows,selected.runId]);
  if(key!==historyKey){renderHistory(rows,selected);historyKey=key;}
  const label=matched?'Report for journal commit ':'Latest completed report · journal match unavailable · ';
  status.textContent=label+selected.baseSha.slice(0,7)+' · '+new Date(selected.at).toLocaleString()+' · '+rows.length+' retained runs';
 }finally{button.disabled=false;busy=false;}busy=false;
}
button.addEventListener('click',refresh);filter.addEventListener('change',()=>{limit=20;renderChanges();});search.addEventListener('input',()=>{limit=20;renderChanges();});more.addEventListener('click',()=>{limit+=20;renderChanges();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});setInterval(()=>{if(!document.hidden)refresh();},60000);refresh();
})();
