import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
# display name only: save keys (cooked-*), save prefix COOKED1: and the CookedPx font stay as they are
R("<title>COOKED! prototype</title>","<title>Slagdeep</title>")
R("<header><h1>COOKED!</h1>","<header><h1>Slagdeep</h1>")
R("<h2>COOKED!</h2>\n<p>Alpha build.","<h2>Slagdeep</h2>\n<p>Alpha build.")
R(">COOKED! v0.7 alpha</div>",">Slagdeep alpha</div>")
R("<h2>Paused</h2><p>COOKED! ${VER}","<h2>Paused</h2><p>Slagdeep ${VER}")
R("doesn\\u2019t look like a COOKED! save.","doesn\\u2019t look like a Slagdeep save.")
R("L.push('COOKED! report · '","L.push('Slagdeep report · '")
R("const VER='0.8.2-alpha'","const VER='0.8.3-alpha'")
assert 'COOKED!' not in s
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
