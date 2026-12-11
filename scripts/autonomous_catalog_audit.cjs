#!/usr/bin/env node
'use strict';
// Offline-only. No account data, network, live claims, or changes to runtime files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),collections=require('../js/wishlist-collections.js'),routes=require('../js/wishlist-routes.js'),resolver=require('./audit_wishlist_resolver.cjs');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const norm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[’‘]/g,"'");
const rows=x=>Array.isArray(x)?x:[];
const wiki=collections.wiki,join=collections.join;
const canonical=t=>['misc','misc-items','misc item','misc items'].includes(norm(t))?'Misc':collections.canonicalType(t);
const broad=t=>{const c=canonical(t);return ['Sword','Axe','Bow','Dagger','Gauntlet','Gun','HandGun','Mace','Polearm','Rifle','Staff','Wand','Whip','Weapon'].includes(c)?'Weapon':c;};
const compatible=(a,b)=>!!canonical(a)&&!!canonical(b)&&(canonical(a)===canonical(b)||(broad(a)==='Weapon'&&broad(b)==='Weapon'&&[canonical(a),canonical(b)].includes('Weapon')));
const exact=(a,b)=>!!a&&!!b&&norm(a)===norm(b);
const inc=(obj,key,n=1)=>{obj[key]=(obj[key]||0)+n;};
const groupBy=(list,key)=>{const m=new Map();for(const v of list){const k=key(v);if(!m.has(k))m.set(k,[]);m.get(k).push(v);}return m;};
function artwork(html){
 const m=html.match(/const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);/);
 if(!m)throw Error('Artwork registry anchor changed');
 return JSON.parse(m[1]);
}
function buildTasks(db,art,report,routeApi=routes,collectionApi=collections){
 for(const key of ['items','acquisition','locations'])if(!Array.isArray(db[key]))throw Error('Missing catalog array: '+key);
 const tasks=[],sources=new Set(),meta=new Map(db.items),acq=new Map(db.acquisition);
 const items=db.items.map(([,v])=>v),byName=groupBy(items,v=>norm(v?.name)),bySource=groupBy(items,v=>wiki(v?.slug)),artNames=groupBy(art,v=>norm(v?.name));
 const lookup=(key,v)=>{const m=meta.get(key);return exact(m?.name,v?.name)?m:null;};
 const add=(domain,id,name,type,source,findings=[],extra={})=>{
  const src=wiki(source);if(src)sources.add(src);
  tasks.push({domain,id:String(id),name:String(name??''),type:type??null,source:src,findings,...extra});
 };
 function recipeSignals(name,list,findings,label){
  const seen=new Map();
  for(const v of rows(list)){
   if(!Array.isArray(v)||!norm(v[0])||!Number.isSafeInteger(v[1])||v[1]<=0){findings.push(label+':invalid-ingredient');continue;}
   const k=norm(v[0]);if(exact(name,v[0]))findings.push(label+':self-dependency');
   if(seen.has(k))findings.push(label+(seen.get(k)===v[1]?':duplicate-ingredient':':conflicting-quantity'));
   seen.set(k,v[1]);
   if(!byName.has(k))findings.push(label+':ingredient-not-in-exact-metadata');
   else if(byName.get(k).length>1)findings.push(label+':ambiguous-ingredient');
  }
 }
 for(const [i,[key,v]] of db.items.entries()){
  const name=v?.name,type=v?.type,src=wiki(v?.slug),f=[],c=canonical(type);
  if(!norm(name))f.push('missing-name');if(!c)f.push('unknown-category');if(!src)f.push('missing-item-source');
  if((byName.get(norm(name))||[]).length>1)f.push('exact-name-collision');
  if(src&&(bySource.get(src)||[]).length>1)f.push('shared-source-review');
  if(!Array.isArray(v?.flags))f.push('invalid-flags');
  const a=acq.get(key);if(a&&!exact(name,a.name))f.push('acquisition-key-name-conflict');
  add('items',i,name,type,src,f);
  if(c==='Class')add('classes',i,name,type,src,f.slice(),{scope:'class identity/acquisition only; no combat or build certification'});
  if(c&&/^(House|Ground)/.test(c))add('housing',i,name,type,src,f.slice());
  {
   const candidates=artNames.get(norm(name))||[];
   const matches=candidates.filter(x=>src&&wiki(x.source)===src&&compatible(type,x.type)&&typeof x.image==='string'&&/^https:\/\//i.test(x.image)&&!x.representative);
   const af=matches.length===1?[]:[matches.length?'multiple-exact-art-references':candidates.length?'art-identity-or-source-unconfirmed':'no-exact-art-reference'];
   add(c==='Misc'?'misc-artwork':!c?'unknown-artwork':'artwork-coverage',i,name,type,src,af,{evidence:matches.length===1?'exact-registered-reference-not-render-tested':'unconfirmed',note:'Missing reference is not proof artwork exists or is absent'});
  }
 }
 for(const [i,[key,v]] of db.acquisition.entries()){
  const name=v?.name,type=v?.type,src=wiki(v?.wiki),m=lookup(key,v),r=routeApi.reviewedData(name),exactRoute=exact(r?.name,name)&&wiki(r?.source)&&canonical(r?.type)?r:null;
  const f=[];let proposal=null;
  if(!norm(name))f.push('missing-name');if(!src&&!rows(v?.methods).some(x=>wiki(x?.url)))f.push('missing-acquisition-source');
  if(!canonical(type)){
   f.push('unknown-category');const mt=canonical(m?.type),rt=canonical(exactRoute?.type);
   if(mt&&rt&&!compatible(mt,rt))f.push('conflicting-category-evidence');
   else if(mt||rt){
    // Proposal only. Exact metadata must not conflict with item-source identity.
    if(m&&src&&wiki(m.slug)&&src!==wiki(m.slug))f.push('source-identity-conflict');
    else proposal={kind:'category-candidate',from:type??null,to:mt||rt,evidence:mt?'exact-local-metadata':'exact-reviewed-route',source:mt?wiki(m.slug):wiki(exactRoute.source)};
   }
  }else if(m&&canonical(m.type)&&!compatible(type,m.type))f.push('metadata-category-conflict');
  if(!m)f.push('no-exact-key-metadata');
  if(!rows(v?.methods).length)f.push('no-listed-acquisition-method');
  add('acquisition',i,name,type,src,f,{proposal});
  const c=canonical(type)||canonical(proposal?.to);
  if(c==='Class'&&!m)add('class-acquisition',i,name,type,src,f.slice(),{relatedAcquisitionId:String(i)});
  if(c&&/^(House|Ground)/.test(c)&&!m)add('housing-acquisition',i,name,type,src,f.slice(),{relatedAcquisitionId:String(i)});
  if(!m){
   const candidateSource=src||wiki(exactRoute?.source);
   const match=(artNames.get(norm(name))||[]).filter(x=>candidateSource&&wiki(x.source)===candidateSource&&compatible(c,x.type)&&typeof x.image==='string'&&/^https:\/\//i.test(x.image)&&!x.representative);
   add(c==='Misc'?'misc-acquisition-artwork':!c?'unknown-acquisition-artwork':'acquisition-artwork',i,name,type,candidateSource,match.length===1?[]:['no-unique-exact-art-reference'],{evidence:match.length===1?'exact-registered-reference-not-render-tested':'unconfirmed'});
  }
  const rf=[];recipeSignals(name,v?.ingredients,rf,'base');
  const questRoutes=rows(v?.questRoutes),mergeRoutes=rows(v?.cleanupMergeRoutes);
  for(const [j,r] of [...questRoutes,...mergeRoutes].entries()){
   const qf=[];if(!wiki(r?.source))qf.push('missing-route-source');
   recipeSignals(name,r?.ingredients,qf,'route');
   if(r?.prerequisites!=null&&!Array.isArray(r.prerequisites))qf.push('invalid-prerequisite-list');
   add(j<questRoutes.length?'quest-routes':'merge-routes',i+':'+j,name,type,r?.source,qf,{route:r?.quest||null});
  }
  if(rows(v?.methods).some(x=>/merge|shop|quest/i.test(x?.type||''))&&!rows(v?.ingredients).length&&![...questRoutes,...mergeRoutes].some(x=>rows(x?.ingredients).length))rf.push('quantity-evidence-absent-not-necessarily-error');
  add('recipes',i,name,type,src,[...new Set(rf)]);
  for(const [j,a] of rows(v?.methods).entries()){
   const mf=[];if(!wiki(a?.url))mf.push('missing-method-source');
   if(a?.join&&!join(a.join))mf.push('invalid-join');
   if(a?.join&&!a.joinVerified)mf.push('join-not-verified-in-snapshot');
   if(!a?.join)mf.push('no-join-evidence');
   if(!a?.title)mf.push('missing-source-title');
   const domain=/quest/i.test(a?.type||'')?'quest-methods':/shop|merge/i.test(a?.type||'')?'shops':/drop/i.test(a?.type||'')?'drops':'other-methods';
   add(domain,i+':'+j,name,type,a?.url,mf,{method:a?.title||null,join:join(a?.join)});
  }
 }
 for(const [i,[key,v]] of db.locations.entries()){
  if(!Array.isArray(v)||!v.length)add('locations',i,key,null,null,['no-location-rows']);
  for(const [j,l] of rows(v).entries())add('locations',i+':'+j,l?.name,null,null,[...(!join(l?.join)?['invalid-or-missing-join']:[]),...(!norm(l?.name)?['missing-location-name']:[])],{catalogKey:key,join:join(l?.join)});
 }
 for(const [i,a] of art.entries()){
  const f=[];if(!wiki(a.source))f.push('invalid-art-source');
  if(typeof a.image!=='string'||!/^https:\/\//i.test(a.image))f.push('invalid-art-url');
  if(!a.credit)f.push('credit-not-recorded');
  const named=byName.get(norm(a.name))||[];
  if(named.length&&!named.some(m=>wiki(m.slug)===wiki(a.source)&&compatible(m.type,a.type)))f.push('art-metadata-identity-unconfirmed');
  add('artwork-registry',i,a.name,a.type,a.source,f,{image:a.image||null,evidence:'registered-not-render-tested'});
 }
 for(const [i,v] of report.queue.entries())add('resolver',i,v.name,v.type,v.reviewedSource||v.source,rows(v.findings),{evidence:v.status,steps:rows(v.steps).length,priority:v.priority});
 const index=collectionApi.buildIndex(meta,acq,new Map(db.locations));
 for(const [i,g] of index.entries()){
  const f=[];if(g.kind==='map'&&!join(g.join))f.push('invalid-map-join');
  if(g.kind!=='map'&&!wiki(g.source))f.push('missing-group-source');
  add('collection-groups',i,g.title,g.kind,g.source,f,{candidates:rows(g.rows).length});
 }
 for(const [i,e] of collectionApi.events.entries()){
  const groups=collectionApi.eventGroups(index,e),mapped=new Set(groups.map(g=>norm(g.title).replace(/ \(location\)$/,'')));
  for(const [j,m] of e.maps.entries())add('seasonal-maps',i+':'+j,m,e.name,e.source,mapped.has(norm(m).replace(/ \(location\)$/,''))?[]:['no-matched-seasonal-candidates'],{evidence:'partial-catalog-not-current-availability'});
 }
 return {tasks,sources:[...sources].sort()};
}

function publicSource(s){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
function auxiliaryTasks(db,aux){
 const tasks=[],sources=new Set(),names=groupBy(db.items.map(([,v])=>v),v=>norm(v?.name)),slugs=new Set(db.items.map(([,v])=>wiki(v?.slug)?.split('/').pop()).filter(Boolean));
 const push=(domain,id,name,source,findings,extra={})=>{const url=publicSource(source);if(url)sources.add(url);tasks.push({domain,id:String(id),name:String(name??''),type:null,source:url,findings,...extra});};
 const duplicateIds=list=>groupBy(list,v=>String(v?.id||''));
 const badgeIds=duplicateIds(aux.badges);
 for(const [i,b] of aux.badges.entries()){
  const f=[];if(!b.id||badgeIds.get(b.id)?.length!==1)f.push('missing-or-duplicate-badge-id');
  if(!b.name||!b.category)f.push('missing-badge-name-or-category');
  if(!publicSource(b.source))f.push('missing-badge-source');
  if(!publicSource(b.image)||b.placeholder)f.push('missing-or-placeholder-badge-art');
  if(b.detailStatus!=='requirements-found'||!rows(b.requirements).length)f.push('badge-requirements-unconfirmed');
  for(const l of rows(b.requirementLinks))if(!publicSource(l.url))f.push('invalid-requirement-link');
  push('badges',i,b.name,b.source,[...new Set(f)],{badgeId:b.id,evidence:'snapshot-only'});
 }
 for(const [i,v] of aux.story.chapters.entries()){
  const f=[];for(const b of [...rows(v.rules),...rows(v.hints)]){if(!badgeIds.has(b.badge))f.push('unmatched-story-badge');if(!publicSource(b.source))f.push('missing-story-rule-source');}
  if(!v.id||!v.name||!v.status)f.push('missing-story-chapter-metadata');
  push('story-badge-links',i,v.name,null,[...new Set(f)],{chapterId:v.id,evidence:'no-inferred-completion'});
 }
 const routineRows=[...aux.routine.entries,...aux.routine.indexedEntries],routineIds=duplicateIds(routineRows);
 for(const [i,q] of routineRows.entries()){
  const f=[];if(!q.id||routineIds.get(q.id)?.length!==1)f.push('missing-or-duplicate-routine-id');
  if(!['daily','weekly'].includes(q.freq))f.push('recurrence-unconfirmed');
  if(!publicSource(q.wiki))f.push('missing-quest-source');
  if(q.join&&!join(q.join))f.push('invalid-quest-join');if(!q.join)f.push('missing-quest-join');
  push('routine-quests',i,q.name,q.wiki,f,{questId:q.id,frequency:q.freq,evidence:'indexed-quest-not-live-verified'});
 }
 for(const [i,name] of aux.builds.classes.entries()){
  const entry=aux.builds.get(name),f=[],classMeta=(names.get(norm(name))||[]).filter(x=>canonical(x.type)==='Class');
  if(classMeta.length!==1)f.push('class-build-identity-unconfirmed');
  if(!entry||!publicSource(entry.source)||!publicSource(entry.guide))f.push('missing-class-build-source');
  if(!entry?.builds||!Object.keys(entry.builds).length)f.push('missing-class-build-modes');
  // No combat ratings, optimal builds, skills, or encounter recommendations evaluated.
  push('class-build-links',i,name,entry?.guide,f,{evidence:'structure-only'});
 }
 for(const [i,q] of aux.dependencies.stages.entries()){
  const f=[];const ids=new Set(aux.dependencies.stages.map(x=>x.id));
  for(const dep of rows(q.requires))if(!ids.has(dep)||dep===q.id)f.push('invalid-stage-dependency');
  for(const row of rows(q.rows)){if(!norm(row.item)||!Number.isSafeInteger(row.count)||row.count<=0)f.push('invalid-stage-ingredient');if(row.join&&!join(row.join))f.push('invalid-stage-join');}
  push('curated-quest-dependencies',i,q.name,aux.dependencies.wiki,[...new Set(f)],{stageId:q.id});
 }
 for(const [i,e] of aux.calendar.events.entries()){
  const f=[];if(!e.name||!Number.isFinite(Date.parse(e.date)))f.push('invalid-calendar-event');
  if(e.endDate&&(!Number.isFinite(Date.parse(e.endDate))||Date.parse(e.endDate)<Date.parse(e.date)))f.push('invalid-calendar-end');
  if(!publicSource(e.url))f.push('missing-calendar-source');
  push('calendar-events',i,e.name,e.url,f,{evidence:'dated-announcement-not-current-availability'});
 }
 for(const [slug,img] of Object.entries(aux.boostArt.images)){
  const f=[];if(!slugs.has(slug))f.push('boost-art-catalog-slug-unconfirmed');if(!publicSource(img))f.push('invalid-boost-art-url');
  push('boost-artwork',slug,slug,/^[a-z0-9-]+$/.test(slug)?'https://aqwwiki.wikidot.com/'+slug:null,f,{image:img,evidence:'registered-not-render-tested'});
 }
 return {tasks,sources:[...sources].sort()};
}

function atomic(file,data){
 fs.mkdirSync(path.dirname(file),{recursive:true});const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n');fs.renameSync(tmp,file);
}
function read(file){return JSON.parse(fs.readFileSync(file,'utf8'));}
function manifestFor(state,signature,total){
 const dir=path.join(state,'runs',signature),file=path.join(dir,'manifest.json');
 const m=fs.existsSync(file)?read(file):{schema:1,signature,total,cursor:0,shards:[],domains:{},findings:{},proposals:0};
 if(m.schema!==1||m.signature!==signature||m.total!==total||!Number.isSafeInteger(m.cursor)||m.cursor<0||m.cursor>total)throw Error('Incompatible state');
 let cursor=0;for(const s of m.shards){if(s.start!==cursor||s.end<=s.start||s.end>m.cursor)throw Error('Invalid shard ranges');const p=path.join(dir,s.file);if(!fs.existsSync(p)||hash(fs.readFileSync(p))!==s.sha256)throw Error('Missing or corrupt shard: '+s.file);cursor=s.end;}
 if(cursor!==m.cursor)throw Error('Checkpoint cursor mismatch');
 return {dir,file,m};
}
function advance(state,signature,tasks,budget=200000,chunk=2000){
 if(!/^[a-f0-9]{64}$/.test(signature)||!Number.isSafeInteger(budget)||budget<1||!Number.isSafeInteger(chunk)||chunk<1)throw Error('Invalid audit options');
 const {dir,file,m}=manifestFor(state,signature,tasks.length);
 const stop=Math.min(tasks.length,m.cursor+budget);
 while(m.cursor<stop){
  const start=m.cursor,end=Math.min(start+chunk,stop),findings=[];
  for(const task of tasks.slice(start,end)){
   const d=m.domains[task.domain]??(m.domains[task.domain]={scanned:0,withFindings:0,proposals:0,sourceLinked:0});
   d.scanned++;if(task.source)d.sourceLinked++;
   if(task.findings.length){d.withFindings++;for(const f of new Set(task.findings))inc(m.findings,task.domain+':'+f);}
   if(task.proposal){d.proposals++;m.proposals++;}
   if(task.findings.length||task.proposal)findings.push(task);
  }
  const name='findings-'+String(start).padStart(8,'0')+'-'+end+'.json';
  const p=path.join(dir,name);atomic(p,findings);m.shards.push({start,end,file:name,sha256:hash(fs.readFileSync(p))});m.cursor=end;atomic(file,m);
 }
 if(!fs.existsSync(file))atomic(file,m);
 return m;
}
function summary(state,m,info){
 const proposals=m.shards.flatMap(shard=>read(path.join(state,'runs',m.signature,shard.file)).filter(t=>t.proposal));
 if(proposals.length!==m.proposals)throw Error('Proposal count mismatch');
 atomic(path.join(state,'runs',m.signature,'category-proposals.json'),{scope:'Candidates only; no automatic changes',proposals});
 const s={schema:1,signature:m.signature,codeSha:process.env.GITHUB_SHA||null,catalogCounts:info.catalogCounts||null,catalogHash:info.catalogHash,sourceBaseline:info.sourceBaseline,scanned:m.cursor,total:m.total,remaining:m.total-m.cursor,complete:m.cursor===m.total,domains:m.domains,findings:m.findings,categoryCandidates:m.proposals,uniqueSourceLinks:info.sources.length,independentLiveChecks:0,scope:'offline snapshot / registered evidence only; all live source, artwork rendering, availability, combat and unsupported data remain unverified'};
 atomic(path.join(state,'summary.json'),s);
 const lines=['# Catalog audit — offline status','',s.scope,'',m.cursor+' / '+m.total+' check units (overlapping domains, not unique items).','Category proposals: '+m.proposals,'','| Domain | Scanned | With findings | Proposals |','|---|---:|---:|---:|',...Object.entries(m.domains).map(([k,v])=>'| '+k+' | '+v.scanned+' | '+v.withFindings+' | '+v.proposals+' |'),'','Full evidence gaps and proposals: runs/'+m.signature+'/findings-*.json. No automatic fixes or guide changes.'];
 fs.writeFileSync(path.join(state,'summary.md'),lines.join('\n')+'\n');
 return s;
}
function main(){
 const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf(n);return i<0?d:args[i+1];};
 const state=path.resolve(opt('--state',path.join(root,'review_output','catalog-audit'))),mode=opt('--mode','start'),budget=Number(opt('--budget','200000'));
 if(!['start','resume','cancel'].includes(mode))throw Error('Unknown mode');
 const active=path.join(state,'active.json'),prev=fs.existsSync(active)?read(active):null;
 if(mode==='cancel'){atomic(active,{...prev,active:false,cancelled:true});console.log('Audit cancelled; checkpoint retained');return;}
 if(mode==='resume'&&!prev?.active){console.log('No active audit');return;}
 const inputs=['data/companion_database.json','data/source_manifest.json','data/build_report.json','data/recipe_release_checkpoint.json','index.html','js/wishlist-collections.js','js/wishlist-routes.js','js/recipe-integrity.js','js/quest-dependencies.js','scripts/audit_recipe_catalog.cjs','scripts/audit_wishlist_resolver.cjs','scripts/verify_recipe_release.cjs','scripts/autonomous_catalog_audit.cjs','scripts/repair_engine_phase_c.cjs','js/routine-library.js','js/badge-catalog.js','js/meta-class-builds.js','data/story-badge-audit.json','data/aqw-calendar.json','data/boost-artwork.json'];
 const inputHashes=Object.fromEntries(inputs.map(p=>[p,hash(fs.readFileSync(path.join(root,p)))]));
 const signature=hash(JSON.stringify(Object.entries(inputHashes)));
 if(mode==='resume'&&prev.signature!==signature){atomic(active,{...prev,active:false,reason:'inputs-changed-start-new-audit'});console.log('Inputs changed; start a new audit. Prior results retained.');return;}
 const previousManifest=path.join(state,'runs',signature,'manifest.json');
 if(fs.existsSync(previousManifest)){
  const prior=read(previousManifest);if(prior.cursor===prior.total){manifestFor(state,signature,prior.total);const done=path.join(state,'summary.json');if(fs.existsSync(done)&&read(done).signature===signature&&read(done).complete&&require('./repair_engine_phase_c.cjs').validateCheckpoint(state,signature)){const previousSummary=read(done);if(process.env.GITHUB_SHA&&previousSummary.codeSha!==process.env.GITHUB_SHA)atomic(done,{...previousSummary,codeSha:process.env.GITHUB_SHA});atomic(active,{signature,active:false,complete:true});console.log('Unchanged audit already complete');return;}}

 }
 const db=read(path.join(root,inputs[0])),manifest=read(path.join(root,inputs[1])),build=read(path.join(root,inputs[2])),checkpoint=read(path.join(root,inputs[3]));
 const report=resolver.audit(db);
 require('./verify_recipe_release.cjs').verify(report,checkpoint,build,manifest);
 const art=artwork(fs.readFileSync(path.join(root,'index.html'),'utf8')),phaseC=require('./repair_engine_phase_c.cjs');
 const code=['scripts/autonomous_catalog_audit.cjs','scripts/repair_engine_phase_c.cjs','js/wishlist-collections.js','js/wishlist-routes.js'].map(p=>[p,inputHashes[p]]);
 const basePartition=phaseC.partition(state,'catalog',[code,inputHashes['data/companion_database.json'],hash(JSON.stringify(art)),hash(JSON.stringify(report.queue))],()=>buildTasks(db,art,report));
 const auxiliaryFiles=['js/badge-catalog.js','js/routine-library.js','js/meta-class-builds.js','js/quest-dependencies.js','data/story-badge-audit.json','data/aqw-calendar.json','data/boost-artwork.json'];
 const extraPartition=phaseC.partition(state,'auxiliary',[code,hash(JSON.stringify(db.items)),auxiliaryFiles.map(p=>[p,inputHashes[p]])],()=>auxiliaryTasks(db,{badges:require('../js/badge-catalog.js'),routine:require('../js/routine-library.js'),builds:require('../js/meta-class-builds.js'),dependencies:require('../js/quest-dependencies.js'),story:read(path.join(root,'data/story-badge-audit.json')),calendar:read(path.join(root,'data/aqw-calendar.json')),boostArt:read(path.join(root,'data/boost-artwork.json'))}));
 const base=basePartition.value,extra=extraPartition.value;
 console.log('REPAIR_PARTITIONS '+JSON.stringify({catalogReused:basePartition.reused,auxiliaryReused:extraPartition.reused}));
 const tasks=[...base.tasks,...extra.tasks],sources=[...new Set([...base.sources,...extra.sources])].sort();
 atomic(path.join(state,'runs',signature,'sources.json'),{scope:'unique existing source links, not fetched; external evidence blocked until permitted adapter',sources});
 atomic(active,{signature,active:true});
 const m=advance(state,signature,tasks,budget),s=summary(state,m,{catalogHash:report.catalogHash,sourceBaseline:manifest.baseline,sources,catalogCounts:{items:db.items.length,acquisition:db.acquisition.length,locationKeys:db.locations.length,resolverRows:report.queue.length}});
 if(s.complete){const delta=require('./repair_engine_phase_c.cjs').save(state,signature,tasks,db,art,report);console.log('REPAIR_PHASE_C2 '+JSON.stringify({counts:delta.counts,changedFlagged:delta.changedFlagged,queue:delta.queueCounts}));}
 atomic(active,{signature,active:!s.complete,complete:s.complete});
 console.log('CATALOG_AUDIT '+JSON.stringify({scanned:s.scanned,total:s.total,remaining:s.remaining,categoryCandidates:s.categoryCandidates,domains:s.domains,independentLiveChecks:0}));
}
if(require.main===module)main();
module.exports={buildTasks,auxiliaryTasks,advance,summary,artwork,canonical,compatible};
