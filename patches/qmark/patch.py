import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'qmark.js'),encoding='utf-8').read();css=open(os.path.join(d,'qmark.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function qLetters' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
# drop the old quest HUD (module version replaces it)
i=s.index("function drawQuestHud(y){const Q=G.q;if(!Q||!Q.act.length)return;ctx.textAlign='left';ctx.font='600 12.5px \"CookedPx\"';");j=s.index("function dropOrb(",i);s=s[:i]+s[j:]
R("b.textContent='Floor '+f+(M.kind==='dun'&&M.floor===f?' (here, new)':cached?' (new)':'');b.onclick=()=>{closeLeft();goFloor(f,true)};g.appendChild(b)}\n  el.appendChild(g);",
  "b.textContent='Floor '+f+(M.kind==='dun'&&M.floor===f?' (here, new)':cached?' (new)':'');wpMark(b,f);b.onclick=()=>{closeLeft();goFloor(f,true)};g.appendChild(b)}\n  wpExtra(g,el);el.insertBefore(g,el.querySelector('.wpleg'));")
R("c.innerHTML=`<b>${esc(q.n)}</b>","c.innerHTML=`<b>${act?qBadge(q):''}${esc(q.n)}</b>")
R("drawQuestHud(40);drawGodHud(W-R-20,by-R-40);","drawQuestHud(40);drawGodHud(W-R-20,by-R-40);godHudName(W-R-20,by-R-40);")
for f in ['"Pixelify Sans"']:s=s.replace(f,'"CookedPx"')
R("window.__g={","window.__g={qLetters,qWhere,wpMark,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
