import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'onb.js'),encoding='utf-8').read()
assert 'const VER=' in s,'apply tester patch first'
assert 'const GOALF=' not in s,'already patched'
def R(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:90]);s=s.replace(a,b)
R("// ================= audio =================",js+"\n// ================= audio =================")
R(" $('start').hidden=true;paused=false;running=true;save();"," $('start').hidden=true;paused=false;running=true;save();goalLabel();if(fresh)introShow();")
R("function die(){P.dead=true;","function die(){P.dead=true;if(G.st)G.st.d++;")
R("G.bag[i]=d.it;drops.splice(drops.indexOf(d),1);","G.bag[i]=d.it;drops.splice(drops.indexOf(d),1);tipShow('loot');")
R("G.cur[d.orb]++;","G.cur[d.orb]++;tipShow('orb');")
R("G.lvl++;recalc();","G.lvl++;recalc();tipShow('level');")
R("sfx('level');if(ui.left==='mast')renderLeft()}","sfx('level');tipShow('mastery');if(ui.left==='mast')renderLeft()}")
R(" if(m.kind==='dun'&&!m.side&&G&&!G.fresh)qOnEnter(m);"," if(m.kind==='dun'&&!m.side&&G&&!G.fresh)qOnEnter(m);\n onbEnter(m);")
R("hazTick(dt);","hazTick(dt);onbTick(dt);")
R("mastGain(e.lsrc,e);","mastGain(e.lsrc,e);onbKill(e);")
R("_n.mast={};_n.mfocus=[];","_n.mast={};_n.mfocus=[];_n.tips={};_n.st={k:0,d:0,t:0,bk:0};")
R("if(!g.mast)g.mast={};","if(!g.mast)g.mast={};if(!g.st)g.st={k:0,d:0,t:0,bk:0};if(!g.tips){g.tips={};if(g.lvl>3||g.maxFloor>3)for(const k in TIPS)g.tips[k]=1}")
R("sub:m.kind==='town'?'Town · act '+(m.act+1):m.name,t:3};","sub:m.kind==='town'?'Town · act '+(m.act+1)+(G&&!G.won?' · the Forge Heart waits on floor '+GOALF:''):m.name,t:3};")
R('<div class="ov" id="dead" hidden>','<div id="tipbox" hidden style="position:fixed;top:52px;left:50%;transform:translateX(-50%);width:min(520px,calc(100% - 24px));background:var(--panel);border:1px solid var(--gold);border-radius:10px;padding:10px 14px;z-index:8;color:#e8dcc8;font-size:15px;line-height:1.45;box-shadow:0 6px 24px rgba(0,0,0,.6)"></div>\n<div class="ov" id="intro" hidden><div class="card" id="introC"></div></div>\n<div class="ov" id="win" hidden><div class="card" id="winC"></div></div>\n<div class="ov" id="dead" hidden>')
R(" if(!$('menu').hidden){if(e.key==='Escape')menuClose();return}"," if(!$('intro').hidden||!$('win').hidden)return;\n if(!$('menu').hidden){if(e.key==='Escape')menuClose();return}")
R("window.__g={menuOpen,","window.__g={tipShow,introShow,winShow,onbKill,get ui(){return ui},menuOpen,")
R("const VER='0.5.0-alpha'","const VER='0.6.0-alpha'")
R('COOKED! v0.5 alpha</div>','COOKED! v0.6 alpha</div>')
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
