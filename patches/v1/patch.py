import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'v1.js'),encoding='utf-8').read()
assert 'const GOALF=' in s,'apply onboarding patch first'
assert 'const MUSP=' not in s,'already patched'
def R(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:90]);s=s.replace(a,b)
R("// ================= audio =================",js+"\n// ================= audio =================")
# drops
R("if(Math.random()<[.13,.45,1][e.rar]*vm('iq')","if(Math.random()<[.09,.35,1][e.rar]*vm('iq')")
R("makeItem(ilvl,e.rar===2&&Math.random()<.6?2:null)","makeItem(ilvl,e.rar===2&&Math.random()<.4?2:null)")
R("if(e.rar===2&&Math.random()<.6)dropItem(e.x,e.y,makeItem(ilvl));","if(e.rar===2&&Math.random()<.4)dropItem(e.x,e.y,makeItem(ilvl));")
R("if(Math.random()<[.007,.025,.08][e.rar])dropItem(e.x,e.y,makeUnique(ilvl));","if(Math.random()<[.0008,.003,.012][e.rar]*(1+e.f*.03)*vm('iq'))dropItem(e.x,e.y,makeUnique(ilvl));")
R("if(Math.random()<[.004,.015,.05][e.rar]+(e.boss?.3:0))","if(Math.random()<[.0004,.0015,.006][e.rar]*(1+e.f*.03)+(e.boss?.2:0))")
R("if(Math.random()<[.012,.04,.15][e.rar]*vm('rq'))","if(Math.random()<[.006,.02,.08][e.rar]*vm('rq'))")
R("const oc=.05*(1+e.rar*2)*vm('oq');","const oc=[.015,.05,.11][e.rar]*vm('oq');")
R("if(rar==null){const r=Math.random();rar=r<.55?0:r<.9?1:2}","if(rar==null){const r=Math.random();rar=r<.62?0:r<.94?1:2}")
R("ORBS[k].w<10?1+f*.06:1","ORBS[k].w<10?1+f*.03:1",2)
# bag sort button
R('<div class="grid" id="bag"></div>','<div style="display:flex;justify-content:flex-end;margin:2px 0 4px"><button type="button" id="bSort" style="font-size:12px;padding:2px 10px;min-height:0">Sort bag</button></div><div class="grid" id="bag"></div>')
R("$('bMenu').onclick=e=>{","$('bSort').onclick=e=>{e.target.blur();if(G)sortBag()};\n$('bMenu').onclick=e=>{")
# music
R("AC.master=AC.createGain();AC.master.connect(AC.destination);volApply();","AC.master=AC.createGain();AC.master.connect(AC.destination);volApply();setTimeout(muInit,0);")
R(" c.innerHTML=h;\n"," c.innerHTML=h;menuExtra(c);\n")
# saves
R("function save(){if(G&&G.fresh)return;try{","function save(){if(G&&G.fresh)return;G.savedAt=Date.now();CS.dirty=true;try{")
R("function start(d){G=load(d);","function start(d){setTimeout(cloudInit,0);if(GFX==='perf')setPerf(true);G=load(d);")
R("const PXS=2,","let PXS=2;const ")
R("const VER='0.6.0-alpha'","const VER='0.7.0-alpha'")
R('COOKED! v0.6 alpha</div>','COOKED! v0.7 alpha</div>')
R("window.__g={tipShow,","window.__g={sortBag,MU,CS,muCtx,update,draw,tipShow,")
i=s.rindex("function pxLight(L,ambient){");assert s.count("function pxLight(L,ambient){")==2;j=s.index("const SPRPAL=",i);s=s[:i]+"// pxLight moved to the v1 module (supports half-res fast lighting)\n"+s[j:]
R("function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(running){update(dt);draw()}requestAnimationFrame(frame)}","function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(running){const t0=performance.now();update(dt);draw();perfTick(performance.now()-t0,(now-(frame.l||now))/1000)}frame.l=now;requestAnimationFrame(frame)}")
R(" c.innerHTML=h;menuExtra(c);\n"," c.innerHTML=h;menuExtra(c);menuGfx(c);\n")
R("L.push('Recent errors: '","L.push('Performance: '+Math.round(PF.fpsE)+' fps, '+PF.ema.toFixed(1)+' ms/frame, '+(FASTL?'fast':'full')+' lighting, '+innerWidth+'x'+innerHeight+' zoom '+ZM);\n L.push('Recent errors: '")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
