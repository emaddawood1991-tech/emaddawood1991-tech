"""EP36 on-page SEO check (stdlib only). Same checks run on BEFORE and AFTER html. Output: tests/seo_<name>.json"""
import sys,json,re
from html.parser import HTMLParser
name,path=sys.argv[1],sys.argv[2]
html=open(path,encoding='utf8').read()
class P(HTMLParser):
    def __init__(s):super().__init__();s.title='';s.in_title=False;s.meta={};s.h=[];s.cur=None;s.links=[];s.ld=False;s.imgs=[];s.canon=None;s.lang=None;s.btn=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='html':s.lang=a.get('lang')
        if t=='title':s.in_title=True
        if t=='meta':s.meta[a.get('name') or a.get('property') or '']=a.get('content','')
        if t in('h1','h2','h3'):s.cur=t;s.h.append([t,''])
        if t=='link' and a.get('rel')=='canonical':s.canon=a.get('href')
        if t=='script' and a.get('type')=='application/ld+json':s.ld=True
        if t=='img':s.imgs.append(a)
        if t=='button' or (t=='a' and 'cta' in (a.get('class') or '')):s.cur2=t
    def handle_endtag(s,t):
        if t=='title':s.in_title=False
        if t in('h1','h2','h3'):s.cur=None
    def handle_data(s,d):
        if s.in_title:s.title+=d
        if s.cur:s.h[-1][1]+=d
p=P();p.feed(html)
h1=[t for k,t in p.h if k=='h1']
desc=p.meta.get('description','')
checks=[
 ("title present",bool(p.title.strip()),p.title.strip()),
 ("title 30-60 chars",30<=len(p.title.strip())<=60,len(p.title.strip())),
 ("meta description present",bool(desc),desc[:90]),
 ("meta description 70-160 chars",70<=len(desc)<=160,len(desc)),
 ("exactly one h1",len(h1)==1,h1),
 ("h1 states a benefit (>=5 words)",bool(h1) and len(h1[0].split())>=5,h1),
 ("html lang",bool(p.lang),p.lang),
 ("viewport meta",'viewport' in p.meta,p.meta.get('viewport')),
 ("canonical link",bool(p.canon),p.canon),
 ("Open Graph title+description",'og:title' in p.meta and 'og:description' in p.meta,[k for k in p.meta if k.startswith('og:')]),
 ("structured data (JSON-LD)",p.ld,p.ld),
 ("primary CTA link/button in main",bool(re.search(r'class="[^"]*cta',html)),None),
 ("imgs have alt",all('alt' in i for i in p.imgs),len(p.imgs)),
]
out={"page":name,"passed":sum(1 for c in checks if c[1]),"total":len(checks),"checks":[{"check":c[0],"pass":bool(c[1]),"value":c[2]} for c in checks]}
json.dump(out,open(f"tests/seo_{name}.json","w"),indent=1,default=str)
print(name,out["passed"],"/",out["total"]);[print(("PASS " if c[1] else "FAIL ")+c[0]) for c in checks]
