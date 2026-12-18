import sys,os,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'pol.js'),encoding='utf-8').read();css=open(os.path.join(d,'pol.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function barCost' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
# 2 skill bar: mana cost on each slot, readable name under it, full name on hover
R("box.insertAdjacentHTML('beforeend',`<span class=\"k\">${BL(b)}</span><span class=\"n\">${sk?esc(sk.n):'empty'}</span><div class=\"cd\"></div>`);",
  "const mc=sk?barCost(b):0;box.insertAdjacentHTML('beforeend',`<span class=\"k\">${BL(b)}</span><span class=\"mc${mc?'':' z'}\">${mc}</span><span class=\"n\">${sk?esc(sk.n):'empty'}</span><div class=\"cd\"></div>`);")
R("box.onmouseenter=ev=>{if(it)showTip(tipHTML(it,{eq:1}),ev);else if(sk)showTip(`<h3>${sk.n}</h3><div class=\"imp\">${sk.d}</div>`,ev);",
  "box.onmouseenter=ev=>{const c0=barCost(b),hd=sk?`<div class=\"imp\" style=\"color:#e8b54a\">${BL(b)}: ${esc(sk.n)}${c0?' \u00b7 '+c0+' mana':' \u00b7 no mana cost'}</div>`:'';if(it)showTip(hd+tipHTML(it,{eq:1}),ev);else if(sk)showTip(`<h3>${sk.n}</h3>${hd}<div class=\"imp\">${sk.d}</div>`,ev);")
R("barEls[b]={box,cd:box.querySelector('.cd')};","barEls[b]={box,cd:box.querySelector('.cd'),mc:box.querySelector('.mc'),c:mc};")
R("el.box.classList.toggle('nm',!!sk&&P.mana<sk.cost)}",
  "const c1=sk?barCost(b):0;if(c1!==el.c){el.c=c1;el.mc.textContent=c1;el.mc.classList.toggle('z',!c1)}el.box.classList.toggle('nm',!!sk&&P.mana<c1)}")
# 3 sets: the act boss always drops a piece of that act's set; mini-bosses sometimes
R("if(Math.random()<[.0004,.0015,.006][e.rar]*(1+e.f*.03)+(e.boss?.2:0))dropItem(e.x,e.y,makeSetItem(ilvl));",
  "if(Math.random()<[.0004,.0015,.006][e.rar]*(1+e.f*.03))dropItem(e.x,e.y,makeSetItem(ilvl));if(e.boss)dropItem(e.x,e.y,makeSetItem(ilvl+2,actSetKey(M.floor)));else if(e.mini&&Math.random()<.2)dropItem(e.x,e.y,makeSetItem(ilvl+1));")
# 4 rogue: a little sturdier
R("function godCalcEnd(s){","function godCalcEnd(s){if(G&&G.cls==='rogue'){s.life=Math.round(s.life*1.1);s.ev=Math.round((s.ev||0)*1.15)}")
R("d:'After any dash, roll, leap or lunge, your next hit within 2 seconds is a guaranteed critical strike.'",
  "d:'After any dash, roll, leap or lunge, your next hit within 2 seconds is a guaranteed critical strike. Rogues also have 10% more life and 15% more evasion.'")
# 5 floor names per act
R("name:FLOORNAMES[(f-1)%FLOORNAMES.length]}","name:floorName(f)}")
# 6 boss arena: boss starts between the entrance and the stairs; sealed label only up close
R("if(boss){const r=m.bossRoom;const bp=nearestFloor((r.cx+.5)*T+70,(r.cy+.5)*T);",
  "if(boss){const r=m.bossRoom,bx0=(r.cx+.5)*T,by0=(r.cy+.5)*T;let ox0=70,oy0=0;if(m.start){const dx=m.start.x-bx0,dy=m.start.y-by0,L=Math.hypot(dx,dy)||1;ox0=dx/L*T*4;oy0=dy/L*T*4}const bp=nearestFloor(bx0+ox0,by0+oy0);")
R("if(o.k==='stairs'){ctx.font='700 14px \"CookedPx\"';","if(o.k==='stairs'&&!(o.locked&&Math.hypot(P.x-o.x,P.y-o.y)>170)){ctx.font='700 14px \"CookedPx\"';")
# 7 bag full messages
R("const j=G.bag.indexOf(null);if(j<0)return;G.bag[j]=it;G.stash[i]=null;","const j=G.bag.indexOf(null);if(j<0){bagFull();return}G.bag[j]=it;G.stash[i]=null;")
R("if(ui.left==='stash'){const j=stashFree();if(j<0)return;","if(ui.left==='stash'){const j=stashFree();if(j<0){showTip('<b>Your stash is full.</b>',{clientX:innerWidth/2,clientY:120});return}")
R("b2.onclick=()=>{for(let i=0;i<G.bag.length;i++){const it=G.bag[i];if(!it)continue;const j=stashFree();if(j<0)break;",
  "b2.onclick=()=>{for(let i=0;i<G.bag.length;i++){const it=G.bag[i];if(!it)continue;const j=stashFree();if(j<0){showTip('<b>Your stash is full.</b>',{clientX:innerWidth/2,clientY:120});break}")
# 8 one spelling: Favour
R("Favor","Favour",26)
R("favor","favour",1)
# 9 movement skills are not spells
R(" const t=[sk.kind==='attack'?'attack':'spell'];"," const t=isMoveSk(sk)?[]:[sk.kind==='attack'?'attack':'spell'];")
R(" sk={...sk};\n const own=it&&sk.id===it.sk;"," sk={...sk};if(isMoveSk(sk))sk.kind='move';\n const own=it&&sk.id===it.sk;")
# 10 quest wording
R("q.t==='escort'&&q.st==='act'?` (now floor ${q.cur})`","q.t==='escort'&&q.st==='act'?` (${q.who||'they'} is on floor ${q.cur})`")
R("L.innerHTML='<div class=\"qhd\">Your quests</div>'","L.innerHTML='<div class=\"qhd\">Your quests</div><div class=\"qkey\">A letter with + means that floor or deeper.</div>'")
# 11 deep floors: reuse enemy sprites between redraws on crowded screens
R(" for(const e of enemies){if(e.dead&&!(e.dying>0))continue;const s=toS(e.x,e.y);if(s.x<-60||s.x>W+60||s.y<-90||s.y>H+60)continue;list.push({k:e.x+e.y,f:()=>pxSprite(e.x,e.y,()=>drawEnemy(e),e.t==='boss'||e.r>24?2:e.r>16?1:0)})}",
  " sprFrame();for(const e of enemies){if(e.dead&&!(e.dying>0))continue;const s=toS(e.x,e.y);if(s.x<-60||s.x>W+60||s.y<-90||s.y>H+60)continue;list.push({k:e.x+e.y,f:()=>pxSpriteE(e,e.t==='boss'||e.r>24?2:e.r>16?1:0)})}")
R(" sprX.setTransform(1,0,0,1,0,0);sprX.putImageData(id,0,0);\n"," sprX.setTransform(1,0,0,1,0,0);sprX.putImageData(id,0,0);if(o._cap)sprCap(o._cap,SW,SH,ax,ay,sz);\n")
# 12 tip box sits above the skill bar, away from town labels
R('<div id="tipbox" hidden style="position:fixed;top:52px;','<div id="tipbox" hidden style="position:fixed;bottom:100px;')
R("const VER='0.8.1-alpha'","const VER='0.8.2-alpha'")
R("window.__g={","window.__g={barCost,tagsOf,floorName,actSetKey,SPRK:()=>SPRK,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
