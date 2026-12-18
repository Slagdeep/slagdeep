import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'icons.js'),encoding='utf-8').read();css=open(os.path.join(d,'icons.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function pxSvg' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
R("for(const[id,ic,l,n]of[['bInv','inv','i','Inventory'],","for(const[id,ic,l,n]of[['bInv','bag','i','Bag'],")
R("['bTree','tree','p','Passives'],['bGod','god','g','Gods'],['bMast','mast','k','Mastery']]","['bTree','tree','p','Passives'],['bGod','god','g','Gods'],['bMast','mast','k','Mastery']]")
R("b.className='hib';b.innerHTML=hSvg(ic)+`<span class=\"hk\">${esc(kn)}</span>`;","b.className='hib';b.innerHTML=pxSvg(ic,28)+`<span class=\"hl\">${n}</span><span class=\"hk\">${esc(kn)}</span>`;")
R("m.innerHTML=hSvg('menu',18)+'<span>Menu</span>'","m.innerHTML=pxSvg('menu',22)+'<span>Menu</span>'")
R("ctx.fillStyle=D.col;ctx.font='900 16px \"CookedPx\"';ctx.textAlign='center';ctx.fillText(D.n[0],x,y+6);","pxDraw(ctx,'god',x-12,y-13,1.5,{f:D.col,y:'#fff3c8',s:'#b8ada0',d:'#6e655c'});ctx.fillStyle=D.col;ctx.textAlign='center';")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
