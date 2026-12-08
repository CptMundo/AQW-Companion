#!/usr/bin/env python3
"""Audit registered Wishlist art and discover candidates from exact AQW Wiki item pages.
Read-only: no player data, no automatic changes to the public registry.
"""
import argparse, concurrent.futures, json, pathlib, re, subprocess, urllib.request, urllib.parse
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parents[1]
WIKI='https://aqwwiki.wikidot.com/'
HOSTS={'aqwwiki.wikidot.com','aqwwiki.wdfiles.com','i.imgur.com'}
EXALTIA=['Exalted Penultima','Exalted Unity','Exalted Apotheosis','Dual Exalted Apotheosis','Exalted Duality','Apostate Alpha','Apostate Omega','Apostate Ultima','Thaumaturgus Alpha','Thaumaturgus Omega','Thaumaturgus Ultima']
def norm(s):return ' '.join(s.lower().replace('’',"'").split())
def slug(s):return re.sub(r'[^a-z0-9]+','-',norm(s)).strip('-')
def safe(url):
 p=urllib.parse.urlsplit(url)
 return p.scheme=='https' and p.hostname in HOSTS and p.netloc==p.hostname and not p.query and not p.fragment
class Redirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,req,fp,code,msg,headers,newurl):
  if not safe(newurl):raise ValueError('Unapproved redirect')
  return super().redirect_request(req,fp,code,msg,headers,newurl)
def read(url,limit):
 if not safe(url):raise ValueError('Unapproved URL')
 req=urllib.request.Request(url,headers={'User-Agent':'AQWCompanionArtworkAudit/1.0 (fan project; read-only audit)'})
 with urllib.request.build_opener(Redirect()).open(req,timeout=12) as r:
  if not safe(r.geturl()):raise ValueError('Unapproved response URL')
  return r.headers.get_content_type(),r.read(limit+1)
def image_status(url):
 try:
  kind,data=read(url,2_000_000)
  png=data.startswith(b'\x89PNG\r\n\x1a\n');jpg=data.startswith(b'\xff\xd8\xff');gif=data.startswith((b'GIF87a',b'GIF89a'));webp=data[:4]==b'RIFF' and data[8:12]==b'WEBP'
  if not kind.startswith('image/') or not any((png,jpg,gif,webp)):return 'not-image'
  if len(data)>2_000_000:return 'oversize-review'
  if png and len(data)>=24 and min(int.from_bytes(data[16:20],'big'),int.from_bytes(data[20:24],'big'))<32:return 'tiny-image-review'
  return 'image-response-ok'
 except Exception as e:return 'unavailable: '+type(e).__name__+': '+str(e)[:160]
class Page(HTMLParser):
 def __init__(self):
  super().__init__();self.depth=0;self.content_depth=0;self.title_depth=0;self.title=[];self.images=[];self.text=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='div':
   self.depth+=1
   if a.get('id')=='page-content':self.content_depth=self.depth
   if a.get('id')=='page-title':self.title_depth=self.depth
  if self.content_depth and tag=='img':
   self.images.append(a.get('src',''))
 def handle_endtag(self,tag):
  if tag=='div':
   if self.depth==self.content_depth:self.content_depth=0
   if self.depth==self.title_depth:self.title_depth=0
   self.depth=max(0,self.depth-1)
 def handle_data(self,data):
  if self.title_depth:self.title.append(data)
  if self.content_depth:self.text.append(data)
def candidates(name,source,html):
 p=Page();p.feed(html);p.close()
 if norm(' '.join(p.title))!=norm(name):return {'state':'title-mismatch','title':' '.join(p.title).strip(),'candidates':[]}
 text=' '.join(' '.join(p.text).split())
 if not re.search(r'\b(?:Description|Rarity|Sellback|Price|Locations?)\s*:',text,re.I):return {'state':'not-confirmed-item-page','candidates':[]}
 urls=[]
 for raw in p.images:
  url=urllib.parse.urljoin(source,raw)
  if url.startswith('http://i.imgur.com/'):url='https://'+url[7:]
  if not safe(url):continue
  u=urllib.parse.urlsplit(url)
  # Only opaque Imgur item artwork or attachments belonging to this exact page.
  if u.hostname=='i.imgur.com' and re.fullmatch(r'/[A-Za-z0-9]{5,10}\.(?:png|jpg|jpeg|gif|webp)',u.path,re.I):pass
  elif u.hostname=='aqwwiki.wdfiles.com' and u.path.startswith('/local--files/'+urllib.parse.urlsplit(source).path.strip('/')+'/') and re.search(r'\.(png|jpg|jpeg|gif|webp)$',u.path,re.I):pass
  else:continue
  if url not in urls:urls.append(url)
 credit=re.search(r'Thanks to (.{1,180}?)(?:\.\s|$)',text,re.I)
 return {'state':'candidates-require-review' if urls else 'no-candidate','candidates':urls,'creditHint':credit.group(1) if credit else None}
def audit(row):
 result=dict(row)
 if row.get('image'):
  result['state']=image_status(row['image'])
  if row.get('alternates'):result['alternateResponses']=[{'url':u,'state':image_status(u)} for u in row['alternates']]
  return result
 try:
  kind,data=read(row['source'],1_500_000)
  if kind!='text/html' or len(data)>1_500_000:raise ValueError('Unexpected page response')
  result.update(candidates(row['name'],row['source'],data.decode('utf-8','replace')))
  if len(result['candidates'])==1:result['candidateResponse']=image_status(result['candidates'][0])
 except Exception as e:result['state']='source-unavailable: '+type(e).__name__+': '+str(e)[:160]
 return result
def inventory():
 h=(ROOT/'index.html').read_text(encoding='utf8')
 rows=json.loads(re.search(r'const WISHLIST_ART=Object\.freeze\((\[[^\n]+\])\);',h).group(1))
 targets={norm(r['name']):dict(r,origin='wishlist-registry') for r in rows}
 block=h.split('const ultraPortraits=Object.freeze({',1)[1].split('});',1)[0]
 for line in block.splitlines():
  m=re.match(r'\s*([\'"])(.*?)\1\s*:\s*(\[.*\])\s*,?\s*$',line)
  if not m:continue
  import ast
  image,page,credit=ast.literal_eval(m.group(3))
  name=m.group(2)
  if norm(name) not in targets:targets[norm(name)]={'name':name,'type':'Class','source':WIKI+page,'image':image if image.startswith('https://') else 'https://i.imgur.com/'+image+'.png','credit':credit,'origin':'class-portrait','representative':True}
 for name in EXALTIA:
  targets.setdefault(norm(name),{'name':name,'type':'Weapon','source':WIKI+slug(name),'origin':'exaltia-priority'})
 # The reviewed recipe registry is local trusted project code; skip resource-only entries.
 raw=subprocess.check_output(['node','-e','const r=require("./js/recipe-integrity.js"); console.log(JSON.stringify(r.reviewedNames.map(n=>({name:n,type:r.getVerified(n).type}))));'],cwd=ROOT,text=True)
 for row in json.loads(raw):
  if row['type'] not in ('Weapon','Class','Armor','Helm','Cape','Pet'):continue
  name=row['name'];targets.setdefault(norm(name),dict(row,source=WIKI+slug(name),origin='reviewed-recipe-slug-candidate'))
 return list(targets.values())
def self_test():
 html='<div id="page-title">Exalted Penultima</div><div id="page-content">Rarity: Champion Rarity<img src="https://aqwwiki.wdfiles.com/local--files/image-tags/aclarge.png"><img src="https://i.imgur.com/abcdefg.png"><img src="https://evil.example/a.png">Thanks to Example.</div>'
 d=candidates('Exalted Penultima',WIKI+'exalted-penultima',html)
 assert d['candidates']==['https://i.imgur.com/abcdefg.png'],d
 assert candidates('Exalted Unity',WIKI+'exalted-penultima',html)['state']=='title-mismatch'
 assert not safe('https://i.imgur.com.evil.example/abc.png')
 assert not safe('https://i.imgur.com:443/abc.png')
 rows=inventory();assert len({norm(r['name']) for r in rows})==len(rows)
 assert any(r['name']=='Exalted Penultima' and r.get('image')=='https://i.imgur.com/A3kGo1U.png' and r['source']==WIKI+'exalted-penultima' and r['credit']=='Darkfirekiller' for r in rows)
 print('Artwork audit fixtures passed; scoped targets:',len(rows))
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--self-test',action='store_true');ap.add_argument('--out',default='wishlist-art-audit.json');args=ap.parse_args()
 if args.self_test:self_test();return
 rows=inventory()
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(audit,rows))
 counts={}
 for r in results:counts[r['state']]=counts.get(r['state'],0)+1
 report={'scope':'existing Wishlist art, reusable class portraits, Exaltia evolution and reviewed wearable recipe outputs; not entire community catalog','targetCount':len(results),'counts':counts,'rows':results,'note':'Image response checks are not proof of artwork identity. Candidates require human review and are not published.'}
 pathlib.Path(args.out).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print(json.dumps({'targetCount':len(results),'counts':counts},ensure_ascii=False))
if __name__=='__main__':main()
