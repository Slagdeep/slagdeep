// Slagdeep balance sim. Usage: node sim.js build.html [runs] [floors] (needs a build with the sim __g extras: see simbuild.sh)
const {chromium}=require('playwright');
const file=process.argv[2],RUNS=+(process.argv[3]||3),FLOORS=(process.argv[4]||'1,3,5,8,10,13,15,18,20,23,25').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const pg=await b.newPage({viewport:{width:1366,height:768}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+require('path').resolve(file));await pg.waitForTimeout(600);
 await pg.click('#bGo');await pg.waitForTimeout(200);await pg.click('.cc');await pg.waitForTimeout(200);
 await pg.evaluate(()=>{const b=document.getElementById('introGo');if(b)b.click();window.__g.G.opts.tipsOff=1;window.__g.MU&&(window.__g.MU.off=1)});
 await pg.evaluate(()=>{
  const g=window.__g;
  // expected level on arrival at floor f: full clear XP of floors 1..f-1
  window.lvlAt=(()=>{const out={1:1};let lvl=1,xp=0;for(let f=1;f<=30;f++){g.genDungeon(f,'plain');for(const e of g.enemies){xp+=g.EN[e.t].xp*[1,2.5,6][e.rar]*(1+f*.15)}while(xp>=g.xpNeed(lvl)){xp-=g.xpNeed(lvl);lvl++}out[f+1]=lvl}return out})();
  const W={life:3,lifep:3,armour:1.5,ev:1.5,ward:1.5,res:1,atk:2,spell:2,inc:2,crit:1.5,critm:1.5,as:1.5,cs:1.5,mana:1,mreg:1,manap:1};
  function build(cls,f){
   const G=g.newSave(cls);G.fresh=0;G.opts.tipsOff=1;G.tips={};g.setG(G);
   const L=lvlAt[f]||1;G.lvl=L;G.maxFloor=f;G.won=1;
   // passive tree: grow from the class start, preferring notables and useful stats, skipping keystones
   const al=new Set(G.tree);let pts=L-1;
   while(pts>0){const fr=[];for(const a of al)for(const n of g.TREE.adj[a]||[])if(!al.has(n))fr.push(n);if(!fr.length)break;
    const ws=fr.map(id=>{const N=g.TREE.N[id];if(N.key)return .05;let w=N.big?4:1;for(const k in (N.st||{}))w+=(W[k]||.5);return w});
    let r=Math.random()*ws.reduce((a,b)=>a+b,0),pick=fr[0];for(let i=0;i<fr.length;i++){r-=ws[i];if(r<=0){pick=fr[i];break}}
    al.add(pick);G.tree.push(pick);pts--}
   // gear at the drop item level for this depth (2 per floor), class kit item types, mix of rare and magic
   const kit={};for(const[sl,bn]of g.CLASSES[cls].kit)kit[sl]=g.BASES.find(x=>x.n===bn).c;
   const cat={hat:'hat',boots:'boots',amulet:'amulet',ring1:'ring',ring2:'ring',main:kit.main,off:kit.off};
   const il=Math.max(1,f*2-1);
   for(const sl of g.SLOTS){const c=kit[sl]||cat[sl];if(!c)continue;const base=g.pickBase(il,c);const it=g.makeItem(il,f<=2?1:Math.random()<.6?2:1,base);
    if(sl==='main'||sl==='off'){if(it.two&&sl==='main'){const b2=g.BASES.filter(x=>x.c===c&&!x.two&&x.tl<=il).pop();if(b2){const i2=g.makeItem(il,it.r,b2);G.eq[sl]=i2;continue}}}
    G.eq[sl]=it}
   G.bind={m1:'main',m2:'main:basic',m3:null,q:'off',w:'boots',e:'hat',r:'amulet',f:null};
   G.fl=[30,30];
   g.recalc();return G}
  function bot(dt){const P=g.P,ST=g.ST;if(P.dead)return;
   if(P.life<ST.life*.45&&g.G.fl[0]>=10&&P.flaskHeal<=0){g.G.fl[0]-=10;P.flaskHeal=2}
   let tgt=null,bd=1e9;for(const e of g.enemies){if(e.dead||e.friend)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;tgt=e}}
   if(!tgt){P.order=null;return null}
   if(bd>550){const a=Math.atan2(P.y-tgt.y,P.x-tgt.x);const p=g.nearestFloor(tgt.x+Math.cos(a)*320,tgt.y+Math.sin(a)*320);P.x=p.x;P.y=p.y}
   const mc=b=>{const sk=g.bindSkill(b);return sk?{sk,ok:(P.cds[b]||0)<=0&&P.mana>=(g.barCost?g.barCost(b):sk.cost)}:null};
   if(P.mana<ST.mana*.25&&g.G.fl[1]>=10&&P.flaskMana<=0){g.G.fl[1]-=10;P.flaskMana=2}
   for(const b of ['e','q','r','m1']){const c=mc(b);if(c&&c.ok&&(c.sk.f==='buff'))g.useSkill(b,tgt.x,tgt.y)}
   // dodge: real players roll or dash now and then (and Rogues prime Opportunist); bot uses movement skills sideways every ~2s near enemies
   {const c=mc('w');if(c&&c.ok&&['dash','leap'].includes(c.sk.f)&&bd<220&&Math.random()<dt/2){const a=Math.atan2(tgt.y-P.y,tgt.x-P.x)+(Math.random()<.5?1.3:-1.3);g.useSkill('w',P.x+Math.cos(a)*150,P.y+Math.sin(a)*150)}}
   let pickB='m2';for(const b of ['m1','q','r']){const c=mc(b);if(c&&c.ok&&!['buff','dash','leap'].includes(c.sk.f)){pickB=b;break}}
   // stuck guard: if the target takes no damage for 5s, step next to it
   const S=window.SG||(window.SG={});if(S.e!==tgt||tgt.hp<S.hp-1){S.e=tgt;S.hp=tgt.hp;S.t=0}else{S.t+=dt;if(S.t>5){const a=Math.random()*6.28;const p=g.nearestFloor?g.nearestFloor(tgt.x+Math.cos(a)*70,tgt.y+Math.sin(a)*70):{x:tgt.x+50,y:tgt.y};P.x=p.x;P.y=p.y;S.t=0;S.stuck=(S.stuck||0)+1}}
   P.order={k:'attack',e:tgt,b:pickB};return tgt}
  window.runSim=async(cls,f,mode)=>{
   build(cls,f);g.goFloor(f,true,'plain');const P=g.P;P.inv=0;
   const dt=1/30;let t=0,kills=0,deaths=0,taken=0,lastLife=P.life,boss=null,bossT=null,dmgOut=0;
   const k0=(g.G.st&&g.G.st.k)||0;window.SG={};
   if(mode==='boss'){boss=g.enemies.find(e=>e.boss||e.mini);if(!boss)return null;
    const fl=g.enemies.filter(e=>!e.dead&&e!==boss&&Math.hypot(e.x-boss.x,e.y-boss.y)>700);fl.forEach(e=>{e.dead=true;e.dying=0});
    // stand at the arena edge
    const a=Math.atan2(P.y-boss.y,P.x-boss.x);const p=g.genDungeon?{x:boss.x+Math.cos(a)*330,y:boss.y+Math.sin(a)*330}:P;P.x=p.x;P.y=p.y;}
   const T=mode==='boss'?150:60;
   window.trace=[];while(t<T){const tg=bot(dt);if(window.TRACE&&Math.round(t*30)%45===0)window.trace.push([t.toFixed(1),tg&&tg.t,tg&&Math.round(Math.hypot(tg.x-P.x,tg.y-P.y)),P.order&&P.order.b,g.bindSkill(P.order?P.order.b:'m1')?.n,Math.round(P.mana),P.busy.toFixed(2),Math.round(P.x),Math.round(P.y),tg&&Math.round(tg.hp),tg&&tg.aggro,tg&&tg.sleep,g.enemies.filter(e=>!e.dead).length].join(' '));const lb=P.life;g.update(dt);if(P.life<lb)taken+=lb-P.life;
    if(P.dead){deaths++;P.dead=false;P.life=g.ST.life;P.mana=g.ST.mana;P.inv=2;document.getElementById('dead').hidden=true;if(deaths>=8)break}
    t+=dt;if(mode==='boss'&&boss.dead){bossT=t;break}if(mode!=='boss'&&g.enemies.every(e=>e.dead))break}
   kills=((g.G.st&&g.G.st.k)||0)-k0;
   const st=g.ST;return {cls,f,lvl:g.G.lvl,life:st.life,kills,kpm:+(kills/t*60).toFixed(1),deaths,dtps:Math.round(taken/t),lifePct:+(taken/t/st.life*100).toFixed(1),bossT:bossT&&+bossT.toFixed(1),bossHp:boss?Math.round(boss.max):null,bossLeft:boss&&!boss.dead?+(boss.hp/boss.max*100).toFixed(0):0,t:+t.toFixed(1),stuck:window.SG.stuck||0,sk:(g.bindSkill('m1')||{}).n,sk2:(g.bindSkill('q')||{}).n}};
 });
 const out=[];
 for(const f of FLOORS)for(const cls of ['warrior','rogue','mage','guardian'])for(let r=0;r<RUNS;r++){
  const mode=f%5===0?'boss':f%5===3?'boss':'clear';
  const x=await pg.evaluate(([c,f,m])=>runSim(c,f,m),[cls,f,mode]);if(x){x.mode=mode;out.push(x)}}
 require('fs').writeFileSync(process.argv[5]||'sim-out.json',JSON.stringify(out));
 // summary
 const agg={};for(const x of out){const k=x.f+' '+x.cls;(agg[k]=agg[k]||[]).push(x)}
 const avg=(a,k)=>{const v=a.map(x=>x[k]).filter(v=>v!=null);return v.length?+(v.reduce((s,y)=>s+y,0)/v.length).toFixed(1):'-'};
 console.log('floor class      mode  lvl  life   kpm  deaths  life%/s  bossT  bossLeft%');
 for(const k in agg){const a=agg[k];console.log(k.padEnd(16),a[0].mode.padEnd(5),String(a[0].lvl).padStart(3),String(avg(a,'life')).padStart(6),String(avg(a,'kpm')).padStart(6),String(avg(a,'deaths')).padStart(6),String(avg(a,'lifePct')).padStart(8),String(avg(a,'bossT')).padStart(7),String(avg(a,'bossLeft')).padStart(8))}
 console.log('errors',errs.slice(0,5));await b.close()})();
