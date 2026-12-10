/* Send a public Wiki source and explicitly listed item links to the local Companion.
 * Never send account data or auto-save a collection. The Companion previews matching items. */
(()=>{
'use strict';
if(location.origin!=='https://aqwwiki.wikidot.com'||!/^\/[a-z0-9][a-z0-9-]{0,199}\/?$/.test(location.pathname))return;
const title=document.getElementById('page-title'),content=document.getElementById('page-content');
const crumb=document.getElementById('breadcrumbs')||document.querySelector('.breadcrumbs,#breadcrumb,.breadcrumb');
if(!title||!content||!crumb||document.getElementById('aqwc-collection-link'))return;
const text=x=>String(x||'').replace(/\s+/g,' ').trim();
const slug=a=>{try{const u=new URL(a.getAttribute('href'),location.href);return u.origin===location.origin&&!u.search&&!u.hash&&/^\/[a-z0-9][a-z0-9-]{0,199}\/?$/.test(u.pathname)?u.pathname.replace(/^\/|\/$/g,''):null}catch{return null}};
const links=[...crumb.querySelectorAll('a[href]')].map(slug).filter(Boolean);
if(links.includes('items'))return;
const name=text(title.textContent),page=location.pathname.replace(/^\/|\/$/g,'');
if(!name||name.length>350||['events','locations','monsters','shops','merge-shops','quests','items'].includes(page))return;
const kind=links.includes('events')?'event':links.includes('locations')?'map':links.includes('monsters')?'drop':links.includes('shops')||links.includes('merge-shops')?'shop':links.includes('quests')?'quest':null;
if(!kind)return;
const found=new Set();
const add=a=>{const s=slug(a);if(s&&s!==page&&!a.querySelector('img')&&text(a.textContent))found.add(s)};
if(kind==='shop'){
 // Only output-name cells in explicit shop tables; never collect price ingredients.
 for(const table of content.querySelectorAll('table')){
  const rows=[...table.rows];if(!rows.length)continue;
  const header=[...rows[0].cells].map(c=>text(c.textContent).toLowerCase());
  const n=header.indexOf('name');if(n<0||!header.some(x=>['price','cost'].includes(x)))continue;
  for(const row of rows.slice(1)){const cells=[...row.cells],offset=cells.length-header.length;if(offset<0||offset>1)continue;const cell=cells[n+offset];if(cell)for(const a of cell.querySelectorAll('a[href]'))add(a)}
 }
}else if(kind==='drop'||kind==='quest'){
 const marker=kind==='drop'?/^(?:Items Dropped|Drops|Item Drops):?$/i:/^Items Rewarded:?$/i;
 for(const el of content.querySelectorAll('p,div,strong,b,h2,h3,h4')){
  if(!marker.test(text(el.textContent)))continue;
  if([...el.children].some(c=>marker.test(text(c.textContent))))continue;
  const block=['STRONG','B'].includes(el.tagName)&&['P','DIV'].includes(el.parentElement?.tagName)&&marker.test(text(el.parentElement.textContent))?el.parentElement:el;
  const list=block.nextElementSibling;if(!list||!['UL','OL'].includes(list.tagName))continue;
  for(const a of list.querySelectorAll('a[href]'))add(a);
 }
}
const params=new URLSearchParams({kind,title:name,source:location.origin+'/'+page});
for(const item of [...found].slice(0,500))params.append('item',item);
while(params.toString().length>63000&&params.has('item')){const all=params.getAll('item');params.delete('item');for(const item of all.slice(0,-1))params.append('item',item)}
const a=document.createElement('a');a.id='aqwc-collection-link';
a.href='https://cptmundo.github.io/AQW-Companion/#aqwc-collection?'+params.toString();
a.target='_blank';a.rel='noopener noreferrer';
a.textContent='＋ Add collection to Wishlist';
a.title='Review known collection items in Companion before saving. Full source coverage is not guaranteed.';
a.style.cssText='display:inline-block;margin:8px 0;padding:8px 12px;border:1px solid #38566d;border-radius:8px;background:#142b3e;color:#e5f5ff;font:600 13px/1.5 system-ui,sans-serif;text-decoration:none';
if(globalThis.AQWCTheme?.recolor)a.style.cssText=globalThis.AQWCTheme.recolor(a.style.cssText);
title.insertAdjacentElement('afterend',a);
})();