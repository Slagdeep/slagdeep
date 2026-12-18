import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'crawl.js'),encoding='utf-8').read()
assert 'const BRANDS=' not in s, 'already patched'
def R(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n==cnt,(n,a[:80])
    s=s.replace(a,b)
# insert module
R("const UQ={};for(const U of UNIQ)UQ[U.u]=U;\n","const UQ={};for(const U of UNIQ)UQ[U.u]=U;\n"+js+"\n")
# brands on items
R(" const ac=(opt.aug!=null?opt.aug:[0,.05,.12][rar]);if(rar>0&&Math.random()<ac)rollAug(it);\n",
  " const ac=(opt.aug!=null?opt.aug:[0,.05,.12][rar]);if(rar>0&&Math.random()<ac)rollAug(it);\n if(c.slot==='hand'&&Math.random()<[.06,.2,.3][rar])rollBrand(it);\n")
R("it.r=3;it.name=U.n;it.sk=U.sk;it.u=U.u;it.ud=U.ud;delete it.aug;","it.r=3;it.name=U.n;it.sk=U.sk;it.u=U.u;it.ud=U.ud;delete it.aug;delete it.brand;if(UBR[U.u])it.brand=UBR[U.u];")
R("it.r=4;it.name=P0[0];it.sk=P0[2];it.set=key;delete it.aug;","it.r=4;it.name=P0[0];it.sk=P0[2];it.set=key;delete it.aug;delete it.brand;")
# orb
R(" temper:{n:'Tempering Flame',"," brand:{n:'Branding Iron',d:'Adds or rerolls the Brand on a weapon or shield. A Brand changes how every hit of that item\\u2019s skills behaves.',col:'#ff9a3d',price:160,w:7,sell:1},\n temper:{n:'Tempering Flame',")
R("lockp:'Prefix lock',","lockp:'Prefix lock',brand:'Branding',")
R(" else if(k==='lift'){"," else if(k==='brand'){if(CLS[it.c].slot!=='hand')return 'Use it on a weapon or shield.';rollBrand(it);return {ok:'Brand: '+BRANDS[it.brand].n}}\n else if(k==='lift'){")
R("for(const k of ['divine','annul','lift','exalt','lockp','locks','temper'])","for(const k of ['brand','divine','annul','lift','exalt','lockp','locks','temper'])")
R("*(it.aug?1.5:1));","*(it.aug?1.5:1)*(it.brand?1.3:1));")
# tooltip
R(" h+=`</div>`;\n if(CL()&&CL().aff.includes(it.c))",
  " h+=`</div>`;\n if(it.brand&&BRANDS[it.brand]){const B=BRANDS[it.brand];h+=`<div class=\"aug\" style=\"color:${B.col}\">Brand · ${esc(B.n)}: ${esc(B.d)}</div>`}\n if(MT[it.c]){const L=mastL(it.c);h+=`<div class=\"imp\" style=\"color:#a8957f\">${MT[it.c]} Mastery ${L}/20 (K)</div>`}\n if(CL()&&CL().aff.includes(it.c))")
# save
R("function newSave(cls='warrior'){\n const _n=newSave0(cls);","function newSave(cls='warrior'){\n const _n=newSave0(cls);_n.mast={};_n.mfocus=[];")
R("if(!g.runes)g.runes={};","if(!g.runes)g.runes={};if(!g.mast)g.mast={};if(!g.mfocus)g.mfocus=[];")
# calc
R(" godCalc(s,add);\n"," godCalc(s,add);mastCalc(s,add);\n")
# useSkill: mastery
R(" if(G.cls==='guardian'&&it&&it.c==='shield')cm=1.6;\n",
  " if(G.cls==='guardian'&&it&&it.c==='shield')cm=1.6;\n const mc=it&&MT[it.c]?it.c:null,mL=mc?mastL(mc):0;cm*=1+.015*mL;\n if(mc==='dagger'&&mL>=5)sk.critAdd=(sk.critAdd||0)+8;if(mc==='wand'&&mL>=15)sk.critAdd=(sk.critAdd||0)+10;\n if(mc==='mace'&&mL>=5&&sk.stun)sk.stun*=1.3;if(mc==='mace'&&mL>=10&&tagsOf(sk).includes('slam'))am*=1.2;\n if(mc==='book'&&mL>=5)sk.cost=Math.round(sk.cost*.85);if(mc==='book'&&mL>=10)am*=1.2;\n if(mc==='wand'&&sk.f==='proj'){if(mL>=5)sk.pierce=(sk.pierce||0)+1;if(mL>=10){sk.count=(sk.count||1)+1;sk.spread=sk.spread||.16}}\n")
R(" const spd=(1+(sk.kind==='attack'?ST.as:ST.cs)/100)*"," const spd=(1+(sk.kind==='attack'?ST.as:ST.cs)/100)*(1+.01*mL)*")
R("vsStun:sk.vsStun,heavy:sk.heavy,src:it&&it.c};","vsStun:sk.vsStun,heavy:sk.heavy,src:it&&it.c,brand:it&&it.brand,bit:it};")
R(" if(!free&&sk.kind==='spell'&&['proj','nova','zone','chain','bomb'].includes(sk.f)&&ST.fx.has('echo')&&Math.random()<.2)",
  " if(!free&&mc==='book'&&mL>=15&&sk.kind==='spell'&&sk.m&&Math.random()<.15)later(.2,()=>{addText(P.x,P.y,'Echo','#8fb7ff',.5);useSkill(b,tx,ty,true)});\n if(!free&&sk.kind==='spell'&&['proj','nova','zone','chain','bomb'].includes(sk.f)&&ST.fx.has('echo')&&Math.random()<.2)")
# hitEnemy
R(" let d=hit.d;\n if(o.vsStun&&e.stun>0)d*=o.vsStun;",
  " let d=hit.d;\n if(o.vsStun&&e.stun>0)d*=o.vsStun;\n if(o.brand)d=brandPre(e,d,o);\n if(e.ench&&o.el===e.ench)d*=.5;if(hasMM(e,'warded')&&e.hp>e.max*.5)d*=.6;\n if(o.src==='mace'&&e.stun>0&&mHas('mace',15))d*=1.25;if(o.src==='sword'&&e.bleed.length&&mHas('sword',15))d*=1.2;\n if(o.src)e.lsrc=o.src;")
R(" if(o.bleedAlways||Math.random()*100<ST.bleed)e.bleed.push({t:4,dps:d*.7*(o.bleedMult||1)*",
  " if(o.src==='dagger'&&hit.crit&&mHas('dagger',15))P.buffs.haste=Math.max(P.buffs.haste||0,1.5);\n if(o.brand)brandPost(e,d,o);\n if(o.bleedAlways||Math.random()*100<ST.bleed+(o.src==='sword'&&mHas('sword',5)?10:0))e.bleed.push({t:4,dps:d*.7*(o.bleedMult||1)*(o.src==='sword'&&mHas('sword',10)?1.3:1)*")
# killEnemy
R(" e.dead=true;e.dying=1.6;"," e.dead=true;e.dying=1.6;mastGain(e.lsrc,e);mmodDeath(e);if(e.lsrc==='dagger'&&mHas('dagger',10))for(const b of BINDS){const k2=bindSkill(b);if(k2&&['dash','leap','lunge'].includes(k2.f))P.cds[b]=0}\n")
# monster mods
R(" if(rar===2){const md=pick(f>=3?RMODS:RMODS.slice(0,3));e.mod=md[0];if(md[1]==='el')e.el=md[2];else e[md[1]]*=md[2]}",
  " if(rar===2)rollMMods(e,f>=12?3:f>=5?2:1,f>=3?null:['hasted','armoured','brutal','vamp','mend']);")
R(" if(rar===1&&f>=4&&Math.random()<.25)e.el=pick(['fire','cold','light']);",
  " if(rar===1&&f>=3&&Math.random()<.35)rollMMods(e,1,f>=6?null:['ember','rime','storm','hasted','armoured']);")
R(" for(const e of enemies){\n  if(e.dead){if(e.dying>0)e.dying-=dt;continue}\n  const d=dist(e,p);",
  " P.chillT=Math.max(0,(P.chillT||0)-dt);P.shockT=Math.max(0,(P.shockT||0)-dt);P.bulwT=Math.max(0,(P.bulwT||0)-dt);const RL=enemies.filter(r=>!r.dead&&r.aggro&&hasMM(r,'rally'));\n for(const e of enemies){\n  if(e.dead){if(e.dying>0)e.dying-=dt;continue}\n  const d=dist(e,p);")
R("  for(const arr of[e.bleed,e.burn])for(let i=arr.length-1;i>=0;i--){const b=arr[i],st=Math.min(dt,b.t);e.hp-=b.dps*st;b.t-=dt;if(b.t<=0)arr.splice(i,1)}\n",
  "  for(const arr of[e.bleed,e.burn])for(let i=arr.length-1;i>=0;i--){const b=arr[i],st=Math.min(dt,b.t);e.hp-=b.dps*st;b.t-=dt;if(b.t<=0)arr.splice(i,1)}\n  if(e.psn&&e.psn.t>0){e.hp-=e.psn.dps*e.psn.n*Math.min(dt,e.psn.t);e.psn.t-=dt;if(Math.random()<.25)fx.push({k:'p',x:e.x+rnd(-6,6),y:e.y+rnd(-6,6),z:rnd(10,35),vx:0,vy:0,vz:30,t:.5,c:'#8fd14f'})}\n  mmodTick(e,dt,d);\n")
R("  const sp=e.sp*(e.chill>0?.6:1);e.atk=Math.max(0,e.atk-dt);",
  "  const rl=RL.length&&RL.some(r=>dist(r,e)<260),sp=e.sp*(e.chill>0?.6:1)*(rl?1.25:1);e.atk=Math.max(0,e.atk-dt*(rl?1.3:1));")
R("eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:2.4,dmg:e.dmg*1.2,k:'fire',el:e.el||'fire',r:10});",
  "eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,t:2.4,dmg:e.dmg*1.2,k:'fire',el:e.el||'fire',r:10,src:e});")
R("eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*480,vy:Math.sin(a)*480,t:1.6,dmg:e.dmg,k:'arrow',el:e.el,r:6,a});",
  "eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*480,vy:Math.sin(a)*480,t:1.6,dmg:e.dmg,k:'arrow',el:e.el,r:6,a,src:e});")
R("if(p.inv<=0)hurtPlayer(q.dmg,null,q.el);","if(p.inv<=0)hurtPlayer(q.dmg,q.src||null,q.el);")
# player
R("const d=wasdDir(),sp=230*(1+ST.ms/100)*(P.buffs.haste?1.2:1)*","const d=wasdDir(),sp=230*(1+ST.ms/100)*(P.buffs.haste?1.2:1)*(P.chillT>0?.7:1)*")
R("  const o=p.order,sp=230*(1+ST.ms/100)*(P.buffs.haste?1.2:1);","  const o=p.order,sp=230*(1+ST.ms/100)*(P.buffs.haste?1.2:1)*(P.chillT>0?.7:1);")
R(" if(P.buffs.block)d*=.4;if(P.buffs.barrier)d*=.7;"," if(P.buffs.block)d*=.4;if(P.buffs.barrier)d*=.7;if(P.bulwT>0)d*=.88;if(P.shockT>0)d*=1.2;")
R(" if(Math.random()*100<bc){addText(P.x,P.y,'Blocked','#e8dcc8',.7);sfx('heavy');",
  " if(Math.random()*100<bc){addText(P.x,P.y,'Blocked','#e8dcc8',.7);sfx('heavy');if(mHas('shield',15)&&['main','off'].some(k=>G.eq[k]&&G.eq[k].c==='shield'))P.life=Math.min(ST.life,P.life+ST.life*.02);")
R(" P.life-=d;P.hitFlash=.15;"," mmodHurt(src,d);P.life-=d;P.hitFlash=.15;")
# draw aura
R(" if(hover&&hover.e===e){ctx.strokeStyle='rgba(255,80,60,.9)';",
  " if(e.ench&&!e.dead){const pu=.22+.12*Math.sin(now*5+e.x);ctx.fillStyle=`rgba(${ENCOL[e.ench]},${pu})`;ctx.beginPath();ctx.ellipse(s.x,s.y-e.r*1.4,e.r*1.5,e.r*2.3,0,0,7);ctx.fill();ctx.strokeStyle=`rgba(${ENCOL[e.ench]},.8)`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(s.x,s.y,e.r*1.7,e.r*.85,0,0,7);ctx.stroke()}\n if(hover&&hover.e===e){ctx.strokeStyle='rgba(255,80,60,.9)';")
# UI page
R(" }else if(ui.left==='god'){godPanel(el,head);"," }else if(ui.left==='mast'){mastPanel(el,head);\n }else if(ui.left==='god'){godPanel(el,head);")
R(" if(k==='p'){if(ui.left==='tree')closeLeft();else openLeft('tree');return}"," if(k==='p'){if(ui.left==='tree')closeLeft();else openLeft('tree');return}\n if(k==='k'){if(ui.left==='mast')closeLeft();else openLeft('mast');return}")
R('<button id="bGod" type="button">Gods (G)</button>','<button id="bGod" type="button">Gods (G)</button><button id="bMast" type="button">Mastery (K)</button>')
R("$('bGod').onclick=e=>{","$('bMast').onclick=e=>{if(ui.left==='mast')closeLeft();else openLeft('mast');e.target.blur()};\n$('bGod').onclick=e=>{")
R("window.__g={get G(){return G},","window.__g={BRANDS,MMODS,mastL,mastGain,rollMMods,applyOrb,spawnEnemy,hitEnemy,rollDmg,get zones(){return zones},get G(){return G},")
open(dst,'w',encoding='utf-8').write(s)
print('patched',len(s))
