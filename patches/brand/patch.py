import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'brand.js'),encoding='utf-8').read();css=open(os.path.join(d,'brand.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function brandInit' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
R("nav.innerHTML=`<div class=\"mtitle\">Paused</div>`","nav.innerHTML=`<div class=\"mlogo\">${logoSvg(28)}<span class=\"wm\">SLAGDEEP</span></div><div class=\"mtitle\">Paused</div>`")
R("const VER='0.8.3-alpha'","const VER='0.8.4-alpha'")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
