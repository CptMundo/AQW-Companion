#!/usr/bin/env node
'use strict';
// A deliberately narrow synthetic Wikidot-text contract. Unknown markup stays unknown.
const assert=require('node:assert/strict'),{wiki}=require('../js/wishlist-collections.js'),{hash}=require('./adaptive_audit_v2.cjs');
const FAMILIES=['identity','category','recipe','acquisition','artwork','seasonal','join'];
const text=v=>typeof v==='string'&&v.trim()&&v.length<=200&&!/[<>\[\]{}\r\n]/.test(v);
function parse(input){
 assert.equal(input.mode,'simulation');assert.equal(wiki(input.source),input.source);assert.equal(hash(input.content),input.digest);assert.ok(typeof input.revision==='string'&&input.revision.length);
 assert.ok(typeof input.content==='string'&&input.content.length<=1000000);
 const rows=input.content.split(/\r?\n/),fields=new Map(),unknown=[];
 for(const raw of rows){const line=raw.trim();if(!line)continue;
  const m=/^\*\*(Name|Category|Acquisition|Seasonal|Join|Recipe|Artwork):\*\*\s*(.+)$/.exec(line);
  if(!m){unknown.push(line.slice(0,120));continue;}const k=m[1],v=m[2].trim();if(!fields.has(k))fields.set(k,[]);fields.get(k).push(v);
 }
 const single=k=>{const a=fields.get(k)||[];return a.length===1&&text(a[0])?a[0]:null;};
 const name=single('Name'),category=single('Category'),acquisition=single('Acquisition'),seasonal=single('Seasonal'),join=single('Join'),recipe=single('Recipe'),art=single('Artwork');
 const materials=recipe?.split(';').map(s=>{const m=/^([^:;]+):\s*([1-9]\d*)$/.exec(s.trim());return m&&text(m[1].trim())&&Number.isSafeInteger(Number(m[2]))?[m[1].trim(),Number(m[2])]:null;});
 let image=null;try{const u=new URL(art);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.hostname==='aqwwiki.wikidot.com'&&u.pathname.startsWith('/local--files/'))image=u.href;}catch{}
 const values={identity:name,category,acquisition,seasonal:['Seasonal','Not seasonal'].includes(seasonal)?seasonal:null,join:join&&/^\/join [a-z0-9-]+$/.test(join)?join:null,recipe:materials?.length&&materials.every(Boolean)&&new Set(materials.map(x=>x[0])).size===materials.length?materials:null,artwork:image};
 // Extra or ambiguous markup may hide alternatives: keep all values as leads, not proof.
 return {schema:1,mode:'simulation',source:input.source,revision:input.revision,contentDigest:input.digest,identity:name,unknownLines:unknown.length,duplicateFields:[...fields].filter(([,a])=>a.length>1).map(([k])=>k),values};
}
function distribute(page,parsed,queue){
 assert.equal(page.source,parsed.source);const requests=new Map(queue.map(q=>[q.id,q]));const out=[];
 for(const t of page.targets){let q=null;const name=t.kind==='evidence'?(q=requests.get(t.requestId))?.name:t.name;const same=!!name&&name===parsed.identity&&(!q||q.fingerprint===t.fingerprint&&q.sourceHint===page.source);
 for(const f of t.families){if(t.kind==='class-evidence'){assert.ok(FAMILIES.includes(f)||['class-skills','class-roles'].includes(f));out.push({mode:'simulation',source:page.source,revision:parsed.revision,contentDigest:parsed.contentDigest,target:t,family:f,status:'blocked',reason:'class-parser-not-authorized-or-implemented',value:null,independentlyVerified:false,productionEligible:false});continue;}assert.ok(FAMILIES.includes(f));let reason=!same?'identity-or-request-mismatch':t.kind==='method'?'method-source-not-confirmed':parsed.unknownLines||parsed.duplicateFields.length?'unsupported-or-ambiguous-markup':parsed.values[f]==null?'missing-or-unsupported-field':f==='join'?'map-relationship-not-confirmed':f==='artwork'?'image-rights-and-identity-review':null;
 out.push({mode:'simulation',source:page.source,revision:parsed.revision,contentDigest:parsed.contentDigest,target:t,family:f,status:reason?'blocked':'synthetic-review-lead',reason,value:reason?null:parsed.values[f],independentlyVerified:false,productionEligible:false});}
 }
 return out;
}
function selftest(){
 const src='https://aqwwiki.wikidot.com/fixture',content=['**Name:** Test Sword','**Category:** Sword','**Recipe:** Ore: 2; Token: 3','**Acquisition:** Merge','**Artwork:** https://aqwwiki.wikidot.com/local--files/fixture/a.png','**Seasonal:** Seasonal','**Join:** /join test'].join('\n'),input={source:src,revision:'fixture-1',mode:'simulation',content,digest:hash(content)},p=parse(input);
 assert.equal(p.identity,'Test Sword');assert.deepEqual(p.values.recipe,[['Ore',2],['Token',3]]);assert.equal(p.values.join,'/join test');assert.ok(p.values.artwork);
 const target={kind:'item',name:'Test Sword',families:FAMILIES},page={source:src,targets:[target,{...target,name:'Another'},{...target,kind:'method'}]};const rows=distribute(page,p,[]);assert.equal(rows.filter(x=>x.status==='synthetic-review-lead').length,5);assert.ok(rows.every(x=>!x.productionEligible&&!x.independentlyVerified));assert.ok(rows.filter(x=>x.target.name==='Another').every(x=>x.status==='blocked'));
 const changed=content+'\n**Recipe:** Ore: 9';const a=parse({...input,content:changed,digest:hash(changed)});assert.equal(a.values.recipe,null);assert.ok(distribute(page,a,[]).every(x=>x.status==='blocked'));assert.throws(()=>parse({...input,digest:'bad'}));assert.throws(()=>parse({...input,mode:'live'}));
 const q={id:'id',fingerprint:'v1',name:'Test Sword',sourceHint:src},ep={source:src,targets:[{kind:'evidence',requestId:'id',fingerprint:'v2',families:['recipe']}]};assert.equal(distribute(ep,p,[q])[0].status,'blocked');
 const classRows=distribute({source:src,targets:[{kind:'class-evidence',name:'Test Sword',families:['identity','class-skills','class-roles']}]},p,[]);assert.equal(classRows.length,3);assert.ok(classRows.every(x=>x.status==='blocked'&&!x.productionEligible));
 const unknown=content+'\n[[include other-page]]';assert.ok(distribute(page,parse({...input,content:unknown,digest:hash(unknown)}),[]).every(x=>x.status==='blocked'));
 console.log('ADAPTIVE_V3 fixtures passed: typed extraction, fan-out, identity, duplicate/unknown markup, stale request, no production eligibility');
}
if(require.main===module)selftest();module.exports={parse,distribute,FAMILIES};
