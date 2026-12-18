import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'bp.js'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function bossMods' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
# boss mods
R("e.r=28;e.sp=EN.boss.sp;e.max=e.hp=EN.boss.hp*sc*BAL.bossHp;e.dmg=EN.boss.dmg*enDmg(f);e.bt=2;\n}","e.r=28;e.sp=EN.boss.sp;e.max=e.hp=EN.boss.hp*sc*BAL.bossHp;e.dmg=EN.boss.dmg*enDmg(f);e.bt=2;bossMods(e,f);\n}")
# boss bar: mods line, minis too
R("const bz=enemies.find(e=>e.boss&&!e.dead&&e.aggro);","const bz=enemies.find(e=>(e.boss||e.mini)&&!e.dead&&e.aggro);")
R("ctx.fillStyle='#ff8a3d';ctx.fillText(bz.name,W/2,29)}","ctx.fillStyle=bz.mini?'#ffb070':'#ff8a3d';ctx.fillText(bz.name,W/2,29);if(bz.mod){ctx.font='600 13px \"CookedPx\"';const mw=ctx.measureText(bz.mod).width+16;ctx.fillStyle='rgba(0,0,0,.75)';ctx.fillRect(W/2-mw/2,56,mw,18);ctx.fillStyle=bz.ench?'rgb('+ENCOL[bz.ench]+')':'#e8c890';ctx.fillText(bz.mod,W/2,69)}}")
# mini-boss spawn + banner
R(" if(!side)qOnGen(m,f);\n return m;"," if(!side&&!boss&&isMiniF(f))spawnMini(m,f);\n if(!side)qOnGen(m,f);\n return m;")
R(" e.dead=true;e.dying=1.6;mastGain(e.lsrc,e);"," e.dead=true;e.dying=1.6;if(e.mini)miniDrop(e);mastGain(e.lsrc,e);")
# music: boss context includes minis, faster harder boss track
R("if(enemies.some(e=>e.boss&&!e.dead&&e.aggro&&dist(e,P)<900))return 'boss';","if(enemies.some(e=>(e.boss||e.mini)&&!e.dead&&e.aggro&&dist(e,P)<900))return 'boss';")
R("boss:{bpm:132,root:40,scale:[0,2,3,5,7,8,11],prog:[0,5,3,4],len:8,inst:'boss',wet:.3},","boss:{bpm:172,root:40,scale:[0,1,3,5,6,8,10],prog:[0,1,5,4,0,6,3,4],len:4,inst:'boss',wet:.22},")
i=s.index(" }else{\n  muVoice('sawtooth',mf((s%2?P0.root-5:P0.root-12)+P0.scale[deg%7]),t,sp*.7,.05,{pluck:1,lp:1000});");j=s.index(" }}\n",i)
new=""" }else{
  const hot=MU.hot||0,acc=[0,3,6,10,12,14].includes(s%16);
  // driving bass: octave pumping eighths, accents on a 3-3-2 feel
  muVoice('sawtooth',mf(P0.root-12+P0.scale[deg%7]+(s%2?12:0)),t,sp*.85,acc?.075:.05,{pluck:1,lp:acc?1400:900});
  muVoice('square',mf(P0.root-24+P0.scale[deg%7]),t,sp*.9,.03,{pluck:1,lp:400});
  // drums: kick on the 3-3-2, snare on 2 and 4, hats every step, fills before the turn
  if(acc&&s%16!==14){muVoice('sine',150,t,.28,.42,{to:38,pluck:1});muNoise(t,.05,.06,3000,'highpass')}
  if(s%8===4){muNoise(t,.18,.2,1900,'bandpass');muVoice('triangle',190,t,.12,.12,{to:120,pluck:1})}
  muNoise(t,.04,s%2?.03:.05,8000,'highpass');
  if(s%16>=12&&s%16<16&&Math.random()<.7+hot*.3)muNoise(t,.1,.12,1500+(s%4)*300,'bandpass');
  // brass stabs on each chord, plus syncopated hits
  if(start||(s%16===7&&Math.random()<.6)){for(const n of ch){muVoice('sawtooth',mf(n),t,sp*1.6,.04,{a:.01,r:.18,lp:2600,lpTo:700,wet:1});muVoice('sawtooth',mf(n+12),t,sp*1.2,.018,{a:.01,r:.15,lp:3000,lpTo:900})}}
  // screaming string runs and tritone shrieks
  if(s%16===8&&Math.random()<.55+hot*.3){const up=Math.random()<.5;for(let k=0;k<6;k++)muVoice('sawtooth',mf(scaleNote(P0,(up?7+k:13-k))+12),t+k*sp/3,sp/2.6,.03,{a:.005,r:.06,lp:3800,wet:1})}
  if(s%32===31&&Math.random()<.6){muVoice('sawtooth',mf(P0.root+18),t,sp*3,.035,{a:.02,r:.5,bp:1400,q:3,vib:9,wet:1});muVoice('sawtooth',mf(P0.root+24),t,sp*3,.03,{a:.02,r:.5,bp:1700,q:3,vib:8,wet:1})}
  // low choir drone under everything
  if(s%16===0)for(const n of [ch[0]-12,ch[0]-5])muVoice('sawtooth',mf(n),t,sp*16,.014,{a:.4,r:1,lp:600,det:5,wet:1});
  if(hot>0&&s%2===1&&Math.random()<.35)muVoice('square',mf(scaleNote(P0,14+((Math.random()*5)|0))),t,sp*.4,.018,{pluck:1,lp:2400})
"""
s=s[:i]+new+s[j:]
# enrage: speed up and add layers when the boss is below half life
R(" const P0=MU.prof;if(!P0)return;const sp=60/P0.bpm/2;"," const P0=MU.prof;if(!P0)return;if(MU.ctx==='boss'){const bz=enemies.find(e=>(e.boss||e.mini)&&!e.dead&&e.aggro);MU.hot=bz&&bz.hp<bz.max*.5?1:0;P0.bpm=MU.hot?188:172}const sp=60/P0.bpm/2;")
# hero carries weapon low
R("const flip=Math.cos(sa)<0;let wa=flip?Math.PI-sa:sa;\n const AN=heroAnim();wa+=AN.dwa;","const flip=Math.cos(sa)<0;const AN=heroAnim();let wa=heroCarry(flip?Math.PI-sa:sa)+AN.dwa;")
R("const VER='0.7.1-alpha'","const VER='0.8.0-alpha'")
R("window.__g={","window.__g={bossMods,spawnMini,heroCarry,isMiniF,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
