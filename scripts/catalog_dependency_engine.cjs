#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{wiki,join}=require('../js/wishlist-collections.js');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function build(db){
 const records=new Map(),byName=new Map(),byKey=new Map(),nodes=new Map(),edges=[],unresolved=[],seen=new Set();
 function index(m,k,v){if(!m.has(k))m.set(k,new Set());m.get(k).add(v);}
 function item(key,v,src){const name=v.name,source=wiki(src),id=hash(['item',key,name,source]);if(!records.has(id)){const n={id,kind:'item',key,name,source};records.set(id,n);nodes.set(id,n);index(byName,name,id);index(byKey,key,id);}return id;}
 for(const [key,v] of db.items)item(key,v,v.slug);
 for(const [key,v] of db.acquisition)item(key,v,v.wiki);
 function node(kind,name,source){const id=hash([kind,name,source]);if(!nodes.has(id))nodes.set(id,{id,kind,name,source});return id;}
 function edge(from,to,kind,detail){const e={from,to,kind,detail},id=hash(e);if(!seen.has(id)){seen.add(id);edges.push(e);}}
 function need(from,name,qty,kind,route){const ids=byName.get(name);if(!ids||ids.size!==1||!Number.isSafeInteger(qty)||qty<1){unresolved.push({from,name,qty,kind,route,reason:ids?.size>1?'ambiguous-material':'unknown-or-invalid-material'});return;}const to=[...ids][0];if(!nodes.get(to).source||byKey.get(nodes.get(to).key).size!==1){unresolved.push({from,name,qty,kind,route,reason:'unconfirmed-identity'});return;}edge(from,to,kind,{qty,route});}
 for(const [key,v] of db.acquisition){const from=item(key,v,v.wiki);if(!wiki(v.wiki)||byKey.get(key).size!==1){unresolved.push({from,name:v.name,reason:'ambiguous-acquisition-owner'});continue;}
 for(const row of v.ingredients||[])if(Array.isArray(row))need(from,row[0],row[1],'listed-ingredient',null);
 for(const m of v.methods||[]){const src=wiki(m.url),name=m.mob||m.title,kind=m.type;if(!src||typeof name!=='string'||!name||typeof kind!=='string')continue;const dest=node('method',kind+' · '+name,src);edge(from,dest,'listed-acquisition',{kind});if(m.joinVerified===true&&join(m.join))edge(dest,node('map',join(m.join),null),'locally-verified-join',{});}
 for(const q of v.questRoutes||[]){const src=wiki(q.source);if(src&&typeof q.quest==='string'){const dest=node('quest',q.quest,src);edge(from,dest,'listed-quest',{});}}
 }
 const counts={};for(const e of edges)counts[e.kind]=(counts[e.kind]||0)+1;
 return {schema:1,nodes:[...nodes.values()],edges,unresolved,counts,scope:'Local listed dependencies only; alternatives not combined, no inferred completion, no optimal route or game verification'};
}
function impact(g,id){const rev=new Map();for(const e of g.edges){if(!rev.has(e.to))rev.set(e.to,new Set());rev.get(e.to).add(e.from);}const seen=new Set([id]),todo=[id];for(let i=0;i<todo.length;i++)for(const p of rev.get(todo[i])||[])if(!seen.has(p)){seen.add(p);todo.push(p);}return todo.slice(1);}
function selftest(){const url=n=>'https://aqwwiki.wikidot.com/'+n,db={items:[['a',{name:'A',slug:url('a')}],['b',{name:'B',slug:url('b')}]],acquisition:[['a',{name:'A',wiki:url('a'),ingredients:[['B',2]],methods:[{type:'Shop',title:'S',url:url('s'),join:'/join test',joinVerified:true}]}]],locations:[]};const g=build(db),b=g.nodes.find(n=>n.name==='B');assert.equal(g.counts['listed-ingredient'],1);assert.equal(impact(g,b.id).length,1);assert.equal(g.counts['locally-verified-join'],1);assert.equal(build({...db,items:[...db.items,['other',{name:'B',slug:url('other')}]]}).counts['listed-ingredient'],undefined);console.log('DEPENDENCY fixtures passed');}
function main(){if(process.argv[2]==='--test')return selftest();const root=path.resolve(__dirname,'..'),db=JSON.parse(fs.readFileSync(path.join(root,'data/companion_database.json'))),g=build(db),out=path.join(root,'review_output','dependencies');fs.mkdirSync(out,{recursive:true});const incoming=new Map();for(const e of g.edges)if(e.kind==='listed-ingredient')incoming.set(e.to,(incoming.get(e.to)||0)+1);const top=[...incoming].sort((a,b)=>b[1]-a[1]).slice(0,20).map(([id,direct])=>({name:g.nodes.find(n=>n.id===id).name,direct,affected:impact(g,id).length}));const summary={nodes:g.nodes.length,edges:g.edges.length,unresolved:g.unresolved.length,counts:g.counts,top,scope:g.scope};fs.writeFileSync(path.join(out,'graph.json'),JSON.stringify(g));fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));console.log('DEPENDENCY '+JSON.stringify(summary));}
if(require.main===module)main();module.exports={build,impact};
