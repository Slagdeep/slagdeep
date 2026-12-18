import sys,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert '/*bal2*/' not in s,'already patched'
# click-to-attack range: arc skills used to swing from outside their reach and miss; novas cast from any distance
R("function skillRange(sk){if(sk.f==='rend')return 300;if(sk.f==='arc')return sk.range+10;",
  "function skillRange(sk){/*bal2*/if(sk.f==='rend')return 300;if(sk.f==='arc')return sk.range*.88;if(sk.f==='nova'&&sk.rad&&!sk.inv)return sk.rad*.8;")
import json
TUNE=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'tune.json')))
for k,ch in TUNE.get('skills',{}).items():
    m=re.search(r"\n(\s*)"+k+r":\{n:'[^']*'[^\n]*",s);assert m,k
    line=m.group()
    new=line
    for p,v in ch.items():
        new2=re.sub(r"([,{])"+p+r":[0-9.]+",lambda mm:mm.group(1)+p+":"+str(v),new,count=1)
        assert new2!=new or (p+':'+str(v)) in new,(k,p)
        new=new2
    s=s.replace(line,new,1)
for a,b,n in TUNE.get('raw',[]):R(a,b,n)
s=s.replace("const VER='0.8.5-alpha'","const VER='0.8.6-alpha'")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
