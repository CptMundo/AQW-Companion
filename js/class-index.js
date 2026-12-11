(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.AQWCClassIndex=api;})(typeof window!=='undefined'?window:null,function(){
'use strict';
const roles={"Lord of Order":["Offensive Support","Defensive Support","Healer"],"Legion Revenant":["Farmer","Offensive Support","Defensive Support"],"Paladin Chronomancer":["Healer","Defensive Support"],"Chrono ShadowHunter":["Burst DPS","Solo DPS"],"Void Highlord":["Solo DPS","Tank"],"Chaos Avenger":["Tank","Solo DPS"],"ArchPaladin":["Defensive Support","Healer"],"StoneCrusher":["Offensive Support","Defensive Support"],"ArchMage":["Farmer","AoE DPS"],"Arcana Invoker":["Farmer","AoE DPS"],"Dragon of Time":["Solo DPS","AoE DPS"],"Verus DoomKnight":["Solo DPS","Offensive Support"],"Blaze Binder":["Farmer"],"ArchFiend":["Farmer","Offensive Support"],"Shaman":["Farmer","AoE DPS"],"Yami no Ronin":["Solo DPS"],"Necrotic Chronomancer":["Farmer","AoE DPS"],"Phantasm Chronomancer":["Solo DPS","Burst DPS"],"Hollowborn Vindicator":["Solo DPS"],"ShadowScythe General (Class) (Merge)":["AoE DPS","Defensive Support"],"ShadowScythe General (Class) (AC)":["AoE DPS","Defensive Support"]},ssg=[["1","Shadow Slam","Skill268.png",0,3,"Physical","Single target; builds Consuming Shadows, trades resistance for skill damage and briefly reduces enemy haste and damage."],["2","Shadow Blast","Skill269.png",0,8,"Hybrid","Up to six enemies; chance to petrify, stacks Consuming Shadows and grants haste."],["3","Bone Picker","Skill270.png",0,6,"Hybrid","Up to six enemies; builds Consuming Shadows and stacking damage/healing power."],["4","Undead Rebirth","Skill271.png",0,10,"Hybrid","Self healing over time, Decay on up to six enemies and Shadow Seal against specified light auras."],["5","Shadow Void","Skill272.png",0,12,"Hybrid","Consumes Consuming Shadows for a guaranteed critical hit; up to six targets, reduces dodge and hit chance."],["P4","Living Dead","Skill273.png",null,null,"Passive","Damage resistance up to 80% and resistance to damage-resistance debuffs."],["P4","Unblindable","Skill273.png",null,null,"Passive","+30% hit chance."],["P10","Sepulchure's Blessing","Skill273.png",null,null,"Passive","+20% critical chance."]];
const norm=v=>String(v||'').normalize('NFC').trim().toLowerCase(),isClass=t=>['class','classes'].includes(norm(t));
function source(v){try{const u=new URL(v);return u.protocol==='https:'&&u.hostname==='aqwwiki.wikidot.com'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&/^\/[a-z0-9-]+$/.test(u.pathname)?u.href:null;}catch{return null;}}
function build(meta,acq,inventory,loaded,art){
 const rows=new Map(),owned=new Set(inventory.filter(x=>isClass(x.Type)&&Number(x.Count)>0).map(x=>norm(x.Name)));
 const arts=new Map();for(const a of art){if(a.type!=='Class'||!source(a.source)||!a.credit||a.representative||!/^https:\/\//.test(a.image||''))continue;const k=JSON.stringify([norm(a.name),source(a.source)]);if(!arts.has(k))arts.set(k,a);}
 function add(v,src){if(!v||!isClass(v.type)||typeof v.name!=='string'||!v.name.trim())return;const url=source(src),id=JSON.stringify([norm(v.name),url]);if(rows.has(id))return;const image=arts.get(id)||null;rows.set(id,{id,name:v.name,source:url,flags:v.flags||[],roles:roles[v.name]||[],art:image,ownership:owned.has(norm(v.name))?'Owned':loaded?'Not in snapshot':'Unknown'});}
 for(const v of meta.values())add(v,v.slug);
 for(const v of acq.values())add(v,v.wiki);
 for(const x of inventory.filter(x=>isClass(x.Type)))if(![...rows.values()].some(v=>norm(v.name)===norm(x.Name)))add({name:x.Name,type:'Class'},null);
 return [...rows.values()].sort((a,b)=>a.name.localeCompare(b.name)||String(a.source).localeCompare(String(b.source)));
}
function skills(row,existing){
 const slugs={'Lord of Order':'lord-of-order-quest','Legion Revenant':'legion-revenant-class','Paladin Chronomancer':'paladin-chronomancer','Chrono ShadowHunter':'chrono-shadowhunter'};
 if(['https://aqwwiki.wikidot.com/shadowscythe-general-class-merge','https://aqwwiki.wikidot.com/shadowscythe-general-class-ac'].includes(row.source)&&/^ShadowScythe General \(Class\) \((Merge|AC)\)$/.test(row.name))return ssg;
 const slug=slugs[row.name];return slug&&row.source==='https://aqwwiki.wikidot.com/'+slug?existing[row.name]||[]:[];
}
function filter(rows,q,role,own){return rows.filter(r=>norm(r.name).includes(norm(q))&&(role==='all'||r.roles.includes(role)||(role==='pending'&&!r.roles.length))&&(own==='all'||r.ownership===own));}
let selection=null,limit=48;
function render(root,ctx){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,fn,cls='smallbutton')=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
 const link=(text,url)=>{const a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const rows=build(ctx.meta,ctx.acq,ctx.inventory,ctx.loaded,ctx.art),grid=root.querySelector('[data-ci-grid]'),detail=root.querySelector('[data-ci-detail]'),search=root.querySelector('[data-ci-search]'),role=root.querySelector('[data-ci-role]'),own=root.querySelector('[data-ci-own]'),summary=root.querySelector('[data-ci-summary]'),mode=root.querySelector('[data-ci-mode]');
 function picture(row){const frame=el('div',undefined,'ci-art'),fallback=el('span','Class artwork pending','muted tiny');frame.append(fallback);if(row.art){const img=el('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onload=()=>{fallback.hidden=true;img.classList.add('loaded');};img.onerror=()=>img.remove();img.src=row.art.image;frame.title='Artwork: '+row.art.credit+' · AQW Wiki';frame.append(img);}return frame;}
 function tags(r){return el('p',r.roles.length?r.roles.join(' · '):'Role review pending','ci-roles');}
 function show(r){selection=r.id;draw();}
 function profile(r){
  grid.hidden=true;detail.hidden=false;detail.replaceChildren(button('← All classes',()=>{selection=null;draw();search.focus();}));const head=el('div',undefined,'ci-profile-head'),info=el('div');info.append(el('h2',r.name),tags(r),el('p',r.ownership+' · '+r.flags.join(' · '),'muted tiny'));if(r.source)info.append(link('AQW Wiki · source ↗',r.source));info.append(button('How to obtain',()=>ctx.obtain(r.name)));head.append(picture(r),info);detail.append(head);
  const ss=skills(r,ctx.skillRows),sec=el('section',undefined,'ci-section');sec.append(el('h3','Skills & effects'),el('p','Base mana and cooldown before modifiers. Source summaries, not encounter rotations.','muted tiny'));
  if(!ss.length)sec.append(el('p','Skill profile pending documentary review. See the linked class page for current skills.','muted'));
  for(const [slot,name,file,mana,cd,type,effect] of ss){const row=el('div',undefined,'ci-skill'),ico=el('span',slot,'ci-skill-icon'),img=el('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onload=()=>{ico.firstChild.textContent='';};img.onerror=()=>img.remove();img.src=ctx.icons?.[file]?.data||'https://aqwwiki.wdfiles.com/local--files/classes-skills/'+file;ico.append(img);const body=el('div');body.append(el('strong',slot+' · '+name),el('p',mana===null?'Passive':mana+' mana · '+cd+'s · '+type,'muted tiny'),el('p',effect));row.append(ico,body);sec.append(row);}
  detail.append(sec);const builds=el('section',undefined,'ci-section');builds.append(el('h3','Enhancements'));const presets=ctx.presets(r.name);if(!presets.length)builds.append(el('p','No reviewed activity-specific setup yet.','muted'));
  for(const p of presets){const block=el('div',undefined,'ci-setup');block.append(el('strong',p.activity));const slots=el('div',undefined,'ci-slots');for(const [label,value] of p.slots){const cell=el('div');cell.append(el('small',label,'muted'),el('strong',value||'Not documented'));slots.append(cell);}block.append(slots,el('p',p.note||'Community example; not a universal best build.','muted tiny'));if(p.source)block.append(link('Build source ↗',p.source));builds.append(block);}detail.append(builds);const tier=el('section',undefined,'ci-section');tier.append(el('h3','Tier placement'),el('p','Not ranked — current patch and comparable activity evidence required.','muted'));detail.append(tier);
 }
 function draw(){
  const selected=rows.find(r=>r.id===selection);summary.textContent=rows.length+' catalog class variants · '+rows.filter(r=>r.art).length+' exact artwork references · '+rows.filter(r=>skills(r,ctx.skillRows).length).length+' skill profiles';
  if(selected&&mode.value==='index'){profile(selected);return;}detail.hidden=true;grid.hidden=false;grid.replaceChildren();
  const matches=filter(rows,search.value,role.value,own.value);
  if(mode.value==='tier'){const panel=el('section',undefined,'ci-section');panel.append(el('h3','Tier List · evidence pending'),el('p','Choose a role above. No universal or fabricated ratings. S/A/B/C/D tiers will require dated comparable benchmarks or reviewed expert criteria.','muted'),el('strong',matches.length+' unranked classes'));grid.append(panel);return;}
  for(const r of matches.slice(0,limit)){const card=button('',()=>show(r),'ci-card');card.append(picture(r),el('strong',r.name),tags(r),el('small',r.ownership,r.ownership==='Owned'?'ci-owned':'muted'));grid.append(card);}
  if(matches.length>limit)grid.append(button('Show more ('+(matches.length-limit)+')',()=>{limit+=48;draw();}));
  if(!matches.length)grid.append(el('p',rows.length?'No matching classes.':'Catalog loading or unavailable.','muted'));
 }
 for(const input of [search,role,own,mode])input[input===search?'oninput':'onchange']=()=>{selection=null;limit=48;draw();};
 draw();
}
return {build,skills,filter,roles,render};
});
