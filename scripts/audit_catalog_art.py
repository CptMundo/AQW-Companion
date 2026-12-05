#!/usr/bin/env python3
"""Index all public catalog rows, then inspect bounded batches of exact item pages.
No account data, no automatic registry edits, no claim that missing art is absent.
"""
import argparse, collections, concurrent.futures, json, pathlib, re, time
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
 time.sleep(.20)
 return art.audit(row)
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
 print('Full-catalog index fixtures passed (exact variants, category identity, bounded selection).')
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--self-test',action='store_true');ap.add_argument('--offset',type=int,default=0);ap.add_argument('--after-key',default=None);ap.add_argument('--limit',type=int,default=64);ap.add_argument('--category',default='all',choices=['all','Class','Armor','Helm','Cape','Pet','Weapon','Other wearable/decor','Material/other','Unclassified']);args=ap.parse_args()
 if args.self_test:self_test();return
 if args.offset<0 or not 1<=args.limit<=80:ap.error('offset must be nonnegative; batch limit 1–80')
 pack=json.loads(DB.read_text(encoding='utf8'));rows=build_index(pack,art.inventory())
 batch,eligible=select(rows,args.offset,args.limit,args.category,args.after_key)
 # Only two concurrent page fetches, with a short pause per request. No whole-catalog crawl.
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(check,batch))
 bykey={r['catalogKey']:r for r in results}
 full=[bykey.get(r['catalogKey'],r) for r in rows]
 report={'catalogGeneratedAt':pack.get('generatedAt'),'batch':{'offset':args.offset,'limit':args.limit,'category':args.category,'eligibleAtStart':eligible,'afterKey':args.after_key,'lastKey':batch[-1]['catalogKey'] if batch else None},'summary':summary(full),'rows':results,'note':'Unscanned is not missing artwork; registered is not a live image check; candidate requires review. Material/other is not proof that artwork does not exist. Catalog can collapse variants; do not claim game-wide coverage.'}
 pathlib.Path('catalog-art-index.json').write_text(json.dumps({'summary':report['summary'],'rows':full},ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
 pathlib.Path('catalog-art-batch.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print(json.dumps({k:v for k,v in report.items() if k!='rows'},ensure_ascii=False))
 print('BATCH_STATES',json.dumps(dict(collections.Counter(r['state'] for r in results))))
if __name__=='__main__':main()
