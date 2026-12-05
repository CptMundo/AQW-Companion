#!/usr/bin/env python3
"""Index all public catalog rows, then inspect bounded batches of exact item pages.
No account data, no automatic registry edits, no claim that missing art is absent.
"""
import argparse, collections, concurrent.futures, datetime, json, pathlib, re, time
import audit_wishlist_art as art
ROOT=art.ROOT
DB=ROOT/'data'/'companion_database.json'
def group(raw):
 key=re.sub(r'[^a-z0-9]+',' ',str(raw or '').lower()).strip()
 if key in ('class','classes'):return 'Class'
 if key in ('armor','armors','armour','armours'):return 'Armor'
 if key in ('helm','helmet','helms','helmets','hoods','helmets hoods','helmets and hoods'):return 'Helm'
 if key in ('cape','capes','back','back item','back items','capes back items','capes and back items'):return 'Cape'
 if key in ('pet','pets','battle pet','battle pets'):return 'Pet'
 if re.search(r'\b(?:sword|swords|dagger|daggers|axe|axes|mace|maces|staff|staffs|staves|polearm|polearms|bow|bows|gun|guns|weapon|weapons|wand|wands|gauntlets)\b',key):return 'Weapon'
 if key in ('house','houses','floor item','floor items','wall item','wall items','house item','house items','house guest','house guests','ground','grounds','necklace','necklaces','accessory','accessories'):return 'Other wearable/decor'
 if key in ('misc','misc items','miscellaneous','item','items','resource','resources','material','materials','enhancement','enhancements','quest item','quest items','token','tokens','consumable','consumables'):return 'Material/other'
 return 'Unclassified'
def page_url(raw):
 if not isinstance(raw,str):return None
 url=art.WIKI.rstrip('/')+raw if raw.startswith('/') else raw
 return url if art.safe(url) and re.fullmatch(r'https://aqwwiki\.wikidot\.com/[a-z0-9][a-z0-9-]*',url,re.I) else None
def build_index(pack,registry):
 if pack.get('format')!='aqw-companion-community-v1' or not isinstance(pack.get('items'),list):raise ValueError('Invalid public catalog')
 # Match by exact normalized name and category. Never use communityKey: it drops variant suffixes.
 byname=collections.defaultdict(list)
 for r in registry:
  if r.get('image'):byname[art.norm(r['name'])].append(r)
 rows=[];seen=set()
 for pair in pack['items']:
  if not isinstance(pair,list) or len(pair)!=2 or not isinstance(pair[1],dict):raise ValueError('Malformed item row')
  key,meta=pair
  if not isinstance(key,str) or key in seen:raise ValueError('Duplicate or invalid catalog key')
  seen.add(key)
  name=meta.get('name');typ=meta.get('type')
  if not isinstance(name,str) or not name.strip():raise ValueError('Invalid item name')
  cat=group(typ);url=page_url(meta.get('slug'))
  matches=[r for r in byname[art.norm(name)] if r['type']==cat]
  state='registered' if len(matches)==1 else 'ambiguous-registry' if matches else 'unscanned'
  if state=='unscanned' and not url:state='no-exact-source'
  rows.append({'catalogKey':key,'name':name,'type':typ,'group':cat,'source':url,'state':state,**({'image':matches[0]['image'],'artSource':matches[0]['source']} if state=='registered' else {})})
 if not rows:raise ValueError('Empty public catalog')
 return rows
PRIORITY=['Obsidian Paladin','Paladin Slayer','Cryomancer','Frostval Barbarian (0 AC)','Exalted Penultima','Exalted Unity','Exalted Duality','Thaumaturgus Omega','Thaumaturgus Ultima','Blade of Destiny (2)','Scythe of Destiny','Bright Scythe of Destiny','Blinding Scythe of Destiny']
def select(rows,offset,limit,category,after_key=None):
 order={art.norm(n):i for i,n in enumerate(PRIORITY)}
 def sort_key(r):
  return (order.get(art.norm(r['name']),999),0 if r['group']=='Class' else 1,art.norm(r['name']),r['catalogKey'])
 ordered=sorted((r for r in rows if category=='all' or r['group']==category),key=sort_key)
 if after_key is not None:
  positions=[i for i,r in enumerate(ordered) if r['catalogKey']==after_key]
  if len(positions)!=1:raise ValueError('Cursor is not present in this catalog/category; reconcile snapshot first')
  ordered=ordered[positions[0]+1:]
 eligible=[r for r in ordered if r['state']=='unscanned']
 return eligible[offset:offset+limit],len(eligible)
def check(row):
 time.sleep(.50)
 return art.audit(row)
def identity(row):
 return tuple(row.get(k) for k in ('catalogKey','name','type','source'))
def load_state(path):
 if not path or not pathlib.Path(path).exists():return {}
 data=json.loads(pathlib.Path(path).read_text(encoding='utf8'))
 if data.get('format')!='aqwc-catalog-art-state-v1' or not isinstance(data.get('rows'),dict):raise ValueError('Invalid audit state')
 return data['rows']
def seed_state(state,seed):
 if not seed or not pathlib.Path(seed).exists():return state
 data=json.loads(pathlib.Path(seed).read_text(encoding='utf8'))
 for r in data.get('rows',[]):
  if r.get('catalogKey') and r.get('state') not in ('registered','unscanned',None):
   state.setdefault(r['catalogKey'],dict(r,attempts=1,checkedAt=data.get('catalogGeneratedAt'),seeded=True))
 return state
def reconcile(rows,state):
 # A changed name, type or exact page must be scanned again. Registered
 # artwork still takes precedence over audit-only observations.
 retained={}
 for r in rows:
  old=state.get(r['catalogKey'])
  if not isinstance(old,dict) or identity(old)!=identity(r):continue
  retained[r['catalogKey']]=old
  if r['state']=='unscanned' and old.get('state') not in ('unscanned',None):
   if old.get('state')=='retry-pending':continue
   for key in ('state','candidates','candidateResponse','creditHint','title','checkedAt','attempts','lastError'):
    if key in old:r[key]=old[key]
 return retained
def run_batch(batch,state):
 # Small request waves. Stop this run on rate limits or service failures
 # instead of hammering the source. Retain unvisited entries as unscanned.
 results=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  for start in range(0,len(batch),2):
   wave=list(pool.map(check,batch[start:start+2]))
   stop=False
   for r in wave:
    old=state.get(r['catalogKey'],{})
    attempts=old.get('attempts',0)+1
    error=r.get('state','')
    transient=error.startswith('source-unavailable:') and not any(x in error for x in ('404:','410:'))
    rate_limited=any(x in error or x in r.get('candidateResponse','') for x in ('429:','503:'))
    if transient:
     r['lastError']=error
     r['state']='retry-pending' if attempts<3 else 'source-review-required'
    r['checkedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
    r['attempts']=attempts
    state[r['catalogKey']]=r
    results.append(r)
    if rate_limited:stop=True
   if stop:
    print('Source rate limit/service warning: stop remaining requests this run.')
    break
 return results
def save_state(path,state,generated):
 if path:
  out=pathlib.Path(path);out.parent.mkdir(parents=True,exist_ok=True)
  tmp=out.with_suffix(out.suffix+'.tmp')
  tmp.write_text(json.dumps({'format':'aqwc-catalog-art-state-v1','catalogGeneratedAt':generated,'rows':state},ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
  tmp.replace(out)
def summary(rows):
 counts=collections.Counter(r['state'] for r in rows)
 categories={}
 for r in rows:
  categories.setdefault(r['group'],collections.Counter())[r['state']]+=1
 return {'total':len(rows),'counts':dict(counts),'categories':{k:dict(v) for k,v in sorted(categories.items())}}
def self_test():
 reg=[{'name':'Test (AC)','type':'Class','image':'https://i.imgur.com/abcdefg.png','source':art.WIKI+'test-ac'}]
 pack={'format':'aqw-companion-community-v1','items':[['a',{'name':'Test (AC)','type':'classes','slug':art.WIKI+'test-ac'}],['b',{'name':'Test (0 AC)','type':'classes','slug':'/test-0-ac'}],['c',{'name':'Spirit Orb','type':'Misc','slug':'https://evil.example/x'}]]}
 r=build_index(pack,reg);assert [x['state'] for x in r]==['registered','unscanned','no-exact-source']
 assert select(r,0,1,'Class')[0][0]['catalogKey']=='b'
 assert select(r,0,1,'Class','a')[0]==[] or select(r,0,1,'Class','a')[0][0]['catalogKey']=='b'
 assert select(r,0,1,'Class','b')[0]==[]
 assert group('swords')=='Weapon' and group('pets')=='Pet' and group('grounds')=='Other wearable/decor'
 assert summary(r)['total']==3
 old={'b':dict(r[1],state='no-candidate',candidates=[],attempts=1)}
 assert reconcile(r,old)['b']['state']=='no-candidate'
 assert r[1]['state']=='no-candidate'
 changed=build_index(pack,reg);changed[1]['source']=art.WIKI+'changed'
 assert not reconcile(changed,old) and changed[1]['state']=='unscanned'
 retry=build_index(pack,reg)
 reconcile(retry,{'b':dict(retry[1],state='retry-pending',attempts=1)})
 assert retry[1]['state']=='unscanned'
 print('Full-catalog index fixtures passed (exact variants, category identity, bounded selection).')
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--self-test',action='store_true');ap.add_argument('--offset',type=int,default=0);ap.add_argument('--after-key',default=None);ap.add_argument('--state',default=None);ap.add_argument('--seed',default=None);ap.add_argument('--limit',type=int,default=64);ap.add_argument('--category',default='all',choices=['all','Class','Armor','Helm','Cape','Pet','Weapon','Other wearable/decor','Material/other','Unclassified']);args=ap.parse_args()
 if args.self_test:self_test();return
 if args.offset<0 or not 1<=args.limit<=80:ap.error('offset must be nonnegative; batch limit 1–80')
 pack=json.loads(DB.read_text(encoding='utf8'));rows=build_index(pack,art.inventory())
 state=seed_state(load_state(args.state),args.seed)
 state=reconcile(rows,state)
 batch,eligible=select(rows,args.offset,args.limit,args.category,args.after_key)
 results=run_batch(batch,state)
 save_state(args.state,state,pack.get('generatedAt'))
 bykey={r['catalogKey']:r for r in results}
 full=[bykey.get(r['catalogKey'],r) for r in rows]
 report={'catalogGeneratedAt':pack.get('generatedAt'),'batch':{'offset':args.offset,'limit':args.limit,'category':args.category,'eligibleAtStart':eligible,'afterKey':args.after_key,'lastKey':results[-1]['catalogKey'] if results else None},'summary':summary(full),'persistedObservations':len(state),'rows':results,'note':'Unscanned is not missing artwork; registered is not a live image check; candidate requires review. Material/other is not proof that artwork does not exist. Catalog can collapse variants; do not claim game-wide coverage.'}
 pathlib.Path('catalog-art-index.json').write_text(json.dumps({'summary':report['summary'],'rows':full},ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
 pathlib.Path('catalog-art-batch.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print(json.dumps({k:v for k,v in report.items() if k!='rows'},ensure_ascii=False))
 print('BATCH_STATES',json.dumps(dict(collections.Counter(r['state'] for r in results))))
if __name__=='__main__':main()
