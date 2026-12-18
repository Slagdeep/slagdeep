import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'hud.js'),encoding='utf-8').read();css=open(os.path.join(d,'hud.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:80]);s=s.replace(a,b)
assert 'menuLayout' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
R('<header><h1>COOKED!</h1><span class="area" id="area">Town</span><span class="sp"></span><span class="gold" id="hgold">0 gold</span><button id="bInv" type="button">Inventory (I)</button><button id="bTree" type="button">Passives (P)</button><button id="bGod" type="button">Gods (G)</button><button id="bMast" type="button">Mastery (K)</button><button id="bMenu" type="button" style="white-space:nowrap">Menu</button><button id="bRestart" type="button">Restart</button><button id="bMove" type="button">Move: WASD</button><button id="bLf" type="button" title="Loot filter. Hold Alt to show everything.">Loot: all</button>',
  '<header><h1>COOKED!</h1><div class="hloc"><span class="area" id="area">Town</span><span class="hsub" id="hsub"></span></div><div class="hpips" id="hpips" aria-hidden="true"></div><span class="sp"></span><span class="gold" id="hgold">0</span><span class="hsep"></span><button id="bInv" type="button">Inventory (I)</button><button id="bTree" type="button">Passives (P)</button><button id="bGod" type="button">Gods (G)</button><button id="bMast" type="button">Mastery (K)</button><span class="hsep"></span><button id="bMenu" type="button">Menu</button><button id="bRestart" type="button" style="display:none">Restart</button><button id="bMove" type="button" style="display:none">Move: WASD</button><button id="bLf" type="button" style="display:none" title="Loot filter. Hold Alt to show everything.">Loot: all</button>')
R("function updGold(){$('hgold').textContent=G.gold+' gold'}","function updGold(){$('hgold').innerHTML=HCOIN+G.gold.toLocaleString('en-US');$('hgold').title=G.gold+' gold'}")
R("$('area').textContent=m.kind==='town'?m.townName+' (town, act '+(m.act+1)+')':'Floor '+m.floor+' · '+m.name;","$('area').textContent=m.kind==='town'?m.townName+' (town, act '+(m.act+1)+')':'Floor '+m.floor+' · '+m.name;hudArea(m);")
R(" c.innerHTML=h;menuExtra(c);menuGfx(c);\n"," c.innerHTML=h;menuExtra(c);menuGfx(c);c.classList.add('mlay');menuLayout(c);\n")
R("(or switch to click-to-move in the header)","(or switch to click-to-move in Menu → Gameplay)")
R("v.textContent='COOKED! v'+VER.replace('-alpha',' alpha')+' · '+(G.won?'Forge Heart defeated · endless depths':'Goal: defeat the Forge Heart on floor '+GOALF+' · deepest floor '+G.maxFloor)}","v.textContent='v'+VER.replace('-alpha',' alpha')}")
R("if(v){const b=v.textContent.split(' · fps')[0];v.textContent=b.replace(/ · \\d+ fps$/,'')+(v.dataset.fps||'')}","if(v){const b=v.textContent.split(' · fps')[0];v.textContent=b.replace(/ · \\d+ fps$/,'')+(v.dataset.fps||'');v.classList.toggle('fps',!!v.dataset.fps)}")
R("const VER='0.7.0-alpha'","const VER='0.7.1-alpha'")
# icon buttons need kName etc: run after start
R("window.__g={","setTimeout(hudKeys,0);\nwindow.__g={hudArea,menuLayout,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
