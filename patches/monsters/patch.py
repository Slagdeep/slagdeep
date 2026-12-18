import sys,os,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'monsters.js'),encoding='utf-8').read()
assert 'const BRANDS=' in s,'apply crawl-items patch first'
assert 'const MONACT=' not in s,'already patched'
def R(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:90]);s=s.replace(a,b)
R("// ================= audio =================",js+"\n// ================= audio =================")
R(" const types=Object.keys(EN).filter(t=>t!=='boss'&&(f>1||t!=='cultist'));"," const types=actTypes(f);")
R(" e.max=e.hp;enemies.push(e);\n}"," if(d.el&&!e.el)e.el=d.el;\n e.max=e.hp;enemies.push(e);\n}")
R("e.boss=(f/5)%2?'colossus':'matriarch';e.name=e.boss==='colossus'?'The Bone Colossus':'The Ash Matriarch';","e.boss=BOSSK[Math.floor((Math.max(5,f)-1)/5)%5];e.name=BOSSD[e.boss].n;e.mods=null;e.ench=null;e.el=null;")
# rewrite bossAI
i=s.index("function bossAI(e,dt,d,a,sp){");j=s.index("const TOWNS=[",i)
body=s[i:j]
body=body.replace(" e.bt-=dt;"," const B=BOSSD[e.boss]||BOSSD.colossus;\n if(e.boss==='forge'&&e.aggro){e.trl=(e.trl||0)-dt;if(e.trl<=0){e.trl=.5;fx.push({k:'haz',x:e.x,y:e.y,r:46,t:3.5,T:3.5,el:'fire',dmg:e.dmg*.3,c:'255,110,40'})}}\n e.bt-=dt;",1)
a0=" const roll=Math.random(),enr=e.hp<e.max*.5;e.bt=enr?1.5:2.3;"
assert body.count(a0)==1
body=body.replace(a0," let roll=Math.random();const enr=e.hp<e.max*.5;e.bt=enr?1.5:2.3;\n if(B.sp&&roll<.3){bossSpecial(e,B.sp,enr);return}if(B.sp)roll=(roll-.3)/.7;")
a1="k:'fire',el:'fire',r:10})}sfx('fire')"
assert body.count(a1)==1;body=body.replace(a1,"k:'fire',el:B.el,r:10})}sfx(B.el==='cold'?'cold':'fire')")
a2="spawnEnemy(e.boss==='colossus'?'skeleton':'cultist',p2.x,p2.y,0,e.f);enemies[enemies.length-1].aggro=true;"
assert body.count(a2)==1;body=body.replace(a2,"spawnEnemy(B.sum,p2.x,p2.y,0,e.f);enemies[enemies.length-1].aggro=true;if(B.sum==='slime')makeSmall(enemies[enemies.length-1]);")
s=s[:i]+body+s[j:]
# AI dispatch
R("   if(e.ai==='boss')bossAI(e,dt,d,a,sp);\n","   if(e.ai==='boss')bossAI(e,dt,d,a,sp);\n   else if(EAI[e.ai])EAI[e.ai](e,dt,d,a,sp,see);\n")
R("  mmodTick(e,dt,d);\n","  mmodTick(e,dt,d);monTick(e,dt,d);\n")
R("const RL=enemies.filter(","hazTick(dt);const RL=enemies.filter(")
R("mastGain(e.lsrc,e);mmodDeath(e);","mastGain(e.lsrc,e);mmodDeath(e);monDeath(e);")
# drawing
R(" switch(e.t){\n  case'skeleton':"," if(!drawNewEnemy(e,s,flip,mvE,brE))switch(e.t){\n  case'skeleton':")
R("  case'boss':if(e.boss==='colossus'){","  case'boss':if(BOSSD[e.boss]&&BOSSD[e.boss].draw)BOSSD[e.boss].draw(e,s,flip);else if(e.boss==='colossus'){")
R(" for(const it of list)it.f();\n"," for(const it of list)it.f();\n drawModIcons();\n")
R("  else if(f.k==='tele'){","  else if(f.k==='haz'){const al=Math.min(1,f.t/.6,(f.T-f.t)/.3)*(.32+.08*Math.sin(performance.now()/90+f.x));ctx.globalAlpha=1;ctx.fillStyle=`rgba(${f.c},${al})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill();ctx.fillStyle=`rgba(${f.c},${al*1.4})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r*.55,0,7);ctx.fill()}\n  else if(f.k==='line'){const k2=1-f.t/f.T;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.globalAlpha=1;ctx.fillStyle='rgba(255,40,20,.16)';ctx.fillRect(0,-f.w/2,f.len,f.w);ctx.fillStyle='rgba(255,70,30,.32)';ctx.fillRect(0,-f.w/2,f.len*k2,f.w);ctx.strokeStyle='rgba(255,90,60,.9)';ctx.lineWidth=2;ctx.strokeRect(0,-f.w/2,f.len,f.w);ctx.restore()}\n  else if(f.k==='tele'){")
R("ctx.fillText(e.name+(e.mod?' · '+e.mod:''),W/2,27)}","ctx.fillText(e.name+(e.mod?' · '+e.mod:''),W/2,27);if(e.mods&&e.mods.length){const ds=e.mods.map(k=>MMODS[k].n+': '+(MMODS[k].d||'')).join(' · ');ctx.font='500 13px \"CookedPx\"';const tw=ctx.measureText(ds).width+14;ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(W/2-tw/2,50,tw,19);ctx.fillStyle='#d8c8b0';ctx.fillText(ds,W/2,64)}}")
R("window.__g={BRANDS,","window.__g={EAI,BOSSD,actTypes,spawnBoss,get fx(){return fx},BRANDS,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
