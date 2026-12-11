#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),graph=require('./catalog_dependency_engine.cjs'),{wiki}=require('../js/wishlist-collections.js');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function inspect(before,after,eligible){
 assert.equal(before.acquisition.length,after.acquisition.length);assert.deepEqual(before.items,after.items);assert.deepEqual(before.locations,after.locations);
 const expected=new Map();for(const r of eligible){assert.ok(!expected.has(r.index)&&Number.isSafeInteger(r.index));assert.ok(['type','ingredients'].includes(r.field));expected.set(r.index,r);}
 const changed=[];for(let i=0;i<before.acquisition.length;i++){
  const a=before.acquisition[i],b=after.acquisition[i],r=expected.get(i);
  if(!r){assert.deepEqual(b,a,'Unexpected change outside reviewed targets');continue;}
  assert.equal(a[0],b[0]);assert.equal(a[1].name,r.name);assert.deepEqual(a[1][r.field],r.before);assert.deepEqual(b[1][r.field],r.after);assert.notDeepEqual(a,b);
  assert.deepEqual(b,[a[0],{...a[1],[r.field]:r.after}]);changed.push({key:a[0],name:a[1].name,source:wiki(a[1].wiki),field:r.field});
 }
 assert.equal(changed.length,expected.size);
 if(!changed.length)return {status:'no-changes',changed:[],affected:[],unresolved:0,fullRegressionRequired:true};
 const a=graph.build(before),b=graph.build(after),affected=new Set(),seeds=new Set(),uncertain=[];
 for(const g of [a,b]){
  const nodesByKey=new Map();for(const n of g.nodes.filter(n=>n.kind==='item')){if(!nodesByKey.has(n.key))nodesByKey.set(n.key,[]);nodesByKey.get(n.key).push(n);}
  const reverse=new Map();for(const e of g.edges){if(!reverse.has(e.to))reverse.set(e.to,new Set());reverse.get(e.to).add(e.from);}
  for(const c of changed){const ns=nodesByKey.get(c.key)||[],match=ns.filter(n=>n.name===c.name&&n.source===c.source&&n.source);if(ns.length!==1||match.length!==1){uncertain.push(c);continue;}seeds.add(match[0].id);}
  const todo=[...seeds],seen=new Set(todo);for(let i=0;i<todo.length;i++)for(const n of reverse.get(todo[i])||[])if(!seen.has(n)){seen.add(n);todo.push(n);}
  for(const id of seen)affected.add(id);
 }
 const ids=new Map([...a.nodes,...b.nodes].map(n=>[n.id,n])),outside=g=>g.edges.filter(e=>!affected.has(e.from)&&!affected.has(e.to)).map(e=>JSON.stringify(e)).sort();
 const unresolved=[...a.unresolved,...b.unresolved].filter(u=>affected.has(u.from)||changed.some(c=>c.name===u.name));
 if(!uncertain.length)assert.deepEqual(outside(a),outside(b),'Unexpected dependency edge change outside impact scope');
 return {status:uncertain.length||unresolved.length?'full-regression-fallback':'targeted-impact-checked',changed,affected:[...affected].sort().map(id=>ids.get(id)),unresolved:unresolved.length,uncertain,fullRegressionRequired:true,scope:'Exact local graph and reviewed-field isolation; full resolver/release gate remains mandatory. No source or gameplay verification.'};
}
function test(){
 const url=s=>'https://aqwwiki.wikidot.com/'+s,db={items:[['b',{name:'B',slug:url('b')}]],acquisition:[['a',{name:'A',wiki:url('a'),ingredients:[['B',1]]}],['c',{name:'C',wiki:url('c'),ingredients:[['A',1]]}]],locations:[]},next=JSON.parse(JSON.stringify(db));next.acquisition[0][1].ingredients=[['B',2]];
 const r={index:0,name:'A',field:'ingredients',before:[['B',1]],after:[['B',2]]};const out=inspect(db,next,[r]);assert.equal(out.status,'targeted-impact-checked');assert.deepEqual(out.affected.map(n=>n.name).sort(),['A','C']);assert.equal(out.fullRegressionRequired,true);
 assert.throws(()=>inspect(db,next,[]));const tampered=JSON.parse(JSON.stringify(next));tampered.acquisition[1][1].name='Changed';assert.throws(()=>inspect(db,tampered,[r]));
 const amb={...db,items:[...db.items,['a',{name:'A',slug:url('different')}]]},ambNext={...next,items:amb.items};assert.equal(inspect(amb,ambNext,[r]).status,'full-regression-fallback');assert.equal(inspect(db,db,[]).status,'no-changes');console.log('Impact gate fixtures passed');
}
if(require.main===module)test();module.exports={inspect};
