#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks'),audit=require('./autonomous_catalog_audit.cjs');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),art=audit.artwork(html),start=html.indexOf('let wishlistArtLookup=null;'),end=html.indexOf('function wishlistArtFor(',start);
assert.ok(start>=0&&end>start);const normalizedName=v=>String(v||'').trim().toLowerCase().replace(/[’‘]/g,"'");
const ctx=vm.createContext({WISHLIST_ART:art,normalizedName});vm.runInContext(html.slice(start,end)+'\nthis.lookup=wishlistRegisteredArt;',ctx);
const old=(k,t,e)=>art.find(a=>normalizedName(a.name)===k&&a.type===t&&(!a.catalogTypes||a.catalogTypes.includes(e)));
const queries=art.flatMap(a=>[...(a.catalogTypes||['sword','class','misc'])].map(t=>[normalizedName(a.name),a.type,t]));queries.push(['nonexistent','Weapon','sword'],['nonexistent','Class','class']);
for(const q of queries)assert.equal(ctx.lookup(...q),old(...q));
const time=fn=>{let start=performance.now();for(let i=0;i<3;i++)for(const q of queries)fn(...q);return Math.round((performance.now()-start)*100)/100;};
const result={queries:queries.length*3,oldScanMs:time(old),indexedLookupMs:time(ctx.lookup),scope:'Same registry lookup microbenchmark; not page load or user latency'};const dir=path.resolve(__dirname,'../review_output');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'artwork-lookup-benchmark.json'),JSON.stringify(result,null,2)+'\n');console.log('ARTWORK_LOOKUP '+JSON.stringify(result));
