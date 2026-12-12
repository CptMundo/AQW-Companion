'use strict';
const assert=require('node:assert/strict'),registry=require('../data/repair_evidence_sources.json');
const roles=['primary','official-release','community-guide','community-tool','derived-dataset','unverified'];
const families=['category','recipe','artwork','join','class-skills','class-roles'];
function validate(r){
 assert.equal(r.schema,1);assert.ok(Array.isArray(r.sources));const ids=new Set();
 for(const s of r.sources){
  assert.match(s.id,/^[a-z0-9-]+$/);assert.ok(!ids.has(s.id));ids.add(s.id);
  assert.ok(roles.includes(s.role));assert.ok(['manual','disabled'].includes(s.access));assert.equal(s.automatedAccess,false);assert.equal(s.exportApproved,false);
  assert.ok(Array.isArray(s.families)&&s.families.every(x=>families.includes(x)));assert.ok(Array.isArray(s.hosts)&&s.hosts.length);
  assert.ok(s.hosts.every(h=>/^[a-z0-9.-]+$/.test(h)));assert.equal(new URL(s.url).protocol,'https:');assert.ok(s.hosts.includes(new URL(s.url).hostname));
  assert.equal(new URL(s.policyUrl).protocol,'https:');
 }
 assert.equal(r.sources.filter(s=>s.role==='primary').length,1);assert.equal(r.sources.find(s=>s.role==='primary').id,'aqw-wiki');return r;
}
validate(registry);
function check(sourceId,sourceUrl,method,family){
 const s=registry.sources.find(x=>x.id===sourceId);
 if(!s)return {reason:'unregistered-source'};
 if(s.access!=='manual'||!s.families.includes(family))return {reason:'source-not-enabled-for-family'};
 if(method!=='manual-source-review')return {reason:'collection-method-not-approved'};
 let u;try{u=new URL(sourceUrl)}catch{return {reason:'invalid-source-url'}}
 if(u.protocol!=='https:'||u.username||u.password||u.port||!s.hosts.includes(u.hostname)||u.hash||u.search)return {reason:'invalid-source-url'};
 const p=u.pathname;
 if(s.id==='aqw-wiki'&&!/^\/[a-z0-9][a-z0-9-]{0,199}$/.test(p))return {reason:'exact-wiki-page-required'};
 if(s.id==='artix-notes'&&!/^\/gamedesignnotes\/.+/.test(p))return {reason:'exact-design-note-required'};
 if(s.id==='aqwikitools'&&!/^\/R41CY\/AQWikiTools\/(blob|tree)\/[a-f0-9]{40}\/.+/.test(p))return {reason:'pinned-upstream-file-required'};
 if(!p||p==='/')return {reason:'exact-reference-required'};
 return {reason:null,sourceId:s.id,role:s.role,lineage:s.lineage,independentConfirmed:false};
}
function suggestions(family){return registry.sources.filter(s=>s.access==='manual'&&s.families.includes(family)).map(s=>({id:s.id,url:s.url,role:s.role,lineage:s.lineage}));}
function selftest(){
 const wiki='https://aqwwiki.wikidot.com/example';
 assert.equal(check('aqw-wiki',wiki,'manual-source-review','recipe').reason,null);
 assert.equal(check('aqw-wiki','https://aqwwiki.wikidot.com.evil.example/example','manual-source-review','recipe').reason,'invalid-source-url');
 assert.equal(check('aqw-wiki',wiki,'permitted-export','recipe').reason,'collection-method-not-approved');
 assert.equal(check('unofficial-wiki','https://aqworldswiki.com/example','manual-source-review','recipe').reason,'source-not-enabled-for-family');
 assert.equal(check('solaris','https://solarisaqw.lol/guides/example','manual-source-review','artwork').reason,'source-not-enabled-for-family');
 assert.equal(check('aqwikitools','https://github.com/R41CY/AQWikiTools/blob/main/test.json','manual-source-review','recipe').reason,'pinned-upstream-file-required');
 assert.equal(check('aqwikitools','https://github.com/R41CY/AQWikiTools/blob/'+ 'a'.repeat(40)+'/test.json','manual-source-review','recipe').lineage,'wiki-community');
 assert.equal(suggestions('recipe')[0].id,'aqw-wiki');
 assert.equal(check('solaris','https://solarisaqw.lol/guides/example','manual-source-review','recipe').independentConfirmed,false);
 console.log('E2 source scope, URL, lineage and collection policy fixtures passed');
}
if(require.main===module)selftest();
module.exports={check,suggestions,validate};
