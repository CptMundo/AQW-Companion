#!/usr/bin/env python3
"""Best-effort official AQW news importer. Never invent event dates."""
import json, re, urllib.request, html, datetime, pathlib
from html.parser import HTMLParser
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'data'/'aqw-calendar.json'
URL='https://www.artix.com/games/aqworlds/'
class Reader(HTMLParser):
 def __init__(self): super().__init__();self.parts=[]
 def handle_data(self,d): self.parts.append(d)
def get(url):
 req=urllib.request.Request(url,headers={'User-Agent':'AQWCompanionCalendar/1.0 (fan project; GitHub Actions)'})
 with urllib.request.urlopen(req,timeout=25) as r:return r.read().decode('utf-8','replace')

DESIGN_NOTES='https://www.aq.com/gamedesignnotes/'
class NoteBlocks(HTMLParser):
 """Collect visible block text, preserving list context; fail closed on unknown formats."""
 boundary={'h1','h2','h3','h4','h5','h6','p','div','article','section','li','ul','ol','br','time','header','footer'}
 def __init__(self):
  super().__init__();self.buf=[];self.blocks=[];self.list_depth=0;self.ignore=0
 def flush(self):
  text=' '.join(''.join(self.buf).split())
  if text:self.blocks.append((self.list_depth>0,text))
  self.buf=[]
 def handle_starttag(self,tag,attrs):
  if tag in ('script','style'):self.flush();self.ignore+=1;return
  if self.ignore:return
  if tag in self.boundary:self.flush()
  if tag=='li':self.list_depth+=1
 def handle_endtag(self,tag):
  if tag in ('script','style'):self.ignore=max(0,self.ignore-1);return
  if self.ignore:return
  if tag in self.boundary:self.flush()
  if tag=='li':self.list_depth=max(0,self.list_depth-1)
 def handle_data(self,data):
  if not self.ignore:self.buf.append(data)
def dated_notes(page,today):
 reader=NoteBlocks();reader.feed(page);reader.close();reader.flush()
 date=None;section=None;events=[]
 for is_list,text in reader.blocks:
  if re.fullmatch(r'[A-Za-z]+ \d{1,2}, 20\d{2}',text):
   section=None;date=None
   try:date=datetime.datetime.strptime(text,'%B %d, %Y').date()
   except ValueError:pass
   continue
  if not date or not (today-datetime.timedelta(days=120)<=date<=today):continue
  if text.casefold() in ('weekend daily gifts & boosts','new game release'):
   section=text.casefold();continue
  if not is_list:
   section=None;continue
  if not section or len(text)>200:continue
  item_date=date;end=None
  if section=='new game release':
   name='Release: '+text;category='release'
   desc='Listed in the dated Design Notes New Game Release section.'
  else:
   # The named weekend is only safely resolvable from a Friday post.
   if date.weekday()!=4:continue
   m=re.fullmatch(r'(Server Boost|Resource Boost|Saturday|Sunday):\s*(.+)',text,re.I)
   if not m:continue
   label,detail=m.groups();label=label.title()
   if label in ('Server Boost','Resource Boost'):
    category='boost';name=label+': '+detail
    end=date+datetime.timedelta(days=2)
    desc='Announced weekend boost; calendar days only, exact activation and end time not verified.'
   else:
    category='drop';item_date=date+datetime.timedelta(days=1 if label=='Saturday' else 2)
    name=label+' gift: '+detail;desc='Dated weekend gift announcement; confirm availability in game.'
  event={'date':item_date.isoformat(),'name':name,'desc':desc,'url':DESIGN_NOTES,'category':category,'source':'official-design-notes'}
  if end:event['endDate']=end.isoformat()
  events.append(event)
 return events
def self_test():
 friday=datetime.date(2026,12,4)
 fixture='<p>December 04, 2026</p><h2>Frostval</h2><h3>New Game Release</h3><ul><li>Polar Bear Deity Boss Battle in /Nanurluk</li></ul><h3>Weekend Daily Gifts &amp; Boosts</h3><ul><li><b>Server Boost:</b> double EXP</li><li>Resource Boost: Celestial Dungeon items</li><li>Saturday: Northlands Polar Bear pet</li><li>Sunday: PermaFrost Dracolich house guard</li></ul><h3>Other news</h3><ul><li>Server Boost: invented</li></ul>'
 rows=dated_notes(fixture,friday)
 assert len(rows)==5,rows
 assert rows[1]['date']=='2026-12-04' and rows[1]['endDate']=='2026-12-06'
 assert rows[3]['date']=='2026-12-05' and rows[4]['date']=='2026-12-06'
 assert not dated_notes(fixture.replace('December 04, 2026','Unknown date'),friday)
 assert not dated_notes(fixture,friday-datetime.timedelta(days=1))
 assert len(dated_notes(fixture.replace('December 04, 2026','December 03, 2026'),friday))==1
 print('Calendar dated section fixtures passed')

def main():
 old=json.loads(OUT.read_text(encoding='utf-8').strip().removesuffix(chr(92)+'n')) if OUT.exists() else {'events':[]}
 today=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
 events=list(old.get('events',[]))
 stamp=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
 news_checked=old.get('newsCheckedAt');notes_checked=old.get('designNotesCheckedAt');status_parts=[]
 try:
  page=get(URL)
  # Keep confirmed announcements even if a subsequent news fetch is empty.
  # The public AQWorlds news page is not the full Artix calendar. Import only
  # headlines with explicit dates and label them as NEWS, never as boosts.
  for m in re.finditer(r"""<a\b[^>]*href=["\x27]([^"\x27]+)["\x27][^>]*>(.*?)</a>""",page,re.I|re.S):
   href,raw=m.groups()
   if not ('aqworlds' in href.lower() or 'gamedesignnotes' in href.lower()):continue
   parser=Reader();parser.feed(raw);title=html.unescape(' '.join(parser.parts)).strip()
   if not title or len(title)>140:continue
   # Date must be explicit in the anchor's nearby source markup.
   around=page[max(0,m.start()-300):min(len(page),m.end()+300)]
   dm=re.search(r'(?:20[2-3]\d)[-/](?:0?[1-9]|1[0-2])[-/](?:[0-2]?[0-9]|3[01])',around)
   if not dm:continue
   try:date=datetime.date.fromisoformat(dm.group().replace('/','-')).isoformat()
   except ValueError:continue
   if not href.startswith('http'):href='https://www.artix.com'+('/' if not href.startswith('/') else '')+href
   events.append({'date':date,'name':title,'desc':'Official AQWorlds news post (publication date; not necessarily event start).','url':href,'category':'news','source':'official-news'})
  news_checked=stamp;status_parts.append('News page fetched')
 except Exception as exc:
  print('WARNING news:',exc);status_parts.append('News source failed')
 try:
  notes=dated_notes(get(DESIGN_NOTES),datetime.date.fromisoformat(today))
  if not notes:raise ValueError('No recognized dated announcement sections')
  events.extend(notes);notes_checked=stamp;status_parts.append('Design Notes dated sections imported')
 except Exception as exc:
  print('WARNING Design Notes:',exc);status_parts.append('Design Notes check incomplete')
 status='; '.join(status_parts)+'; not live boost status; other announcement formats may be missing'
 unique={}
 for e in events:
  if not e.get('date') or not e.get('name') or not e.get('url'):continue
  unique[(e['date'],e['name'].casefold())]=e
 # Keep curated entries and recent news only; no silently fabricated schedules.
 filtered=[e for e in unique.values() if e.get('source') not in ('official-news','official-design-notes') or e['date']>=str(datetime.date.today()-datetime.timedelta(days=120))]
 result={'updatedAt':stamp,'newsCheckedAt':news_checked,'designNotesCheckedAt':notes_checked,'status':status,'sources':['https://www.artix.com/calendar/',URL,'https://www.aq.com/gamedesignnotes/'],'events':sorted(filtered,key=lambda x:(x['date'],x['name']))}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+chr(10),encoding='utf-8')
 print(status,'events:',len(result['events']))
if __name__=='__main__':
 import sys
 if '--self-test' in sys.argv:self_test()
 else:main()
