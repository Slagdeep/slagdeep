// raw single-target DPS per main-hand skill against a frozen boss: node dummy.js sim.html
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const pg=await b.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+require('path').resolve(process.argv[2]));await pg.waitForTimeout(600);
 await pg.click('#bGo');await pg.waitForTimeout(200);await pg.click('.cc');await pg.waitForTimeout(200);
 await pg.evaluate(()=>{const b=document.getElementById('introGo');if(b)b.click();window.__g.G.opts.tipsOff=1});
 const src=require('fs').readFileSync(__dirname+'/sim.js','utf8');const body=src.slice(src.indexOf('await pg.evaluate(()=>{\n  const g'),src.indexOf(' const out=[];'));
 await eval('(async()=>{'+body+'})()');
 const r=await pg.evaluate(async()=>{const g=window.__g;const out=[];
  const sets={warrior:['mace',['groundslam','crush','tremor','hammertoss']],rogue:['dagger',['flurry','shadowstep','fanknives','backstab','smokebomb','knifestorm']],guardian:['sword',['cleave','lunge','bladedance','rendingwave']],mage:['wand',['icespear','chainlight','fireball','spark','shadowbolt','magicmissile']]};
  for(const cls in sets){const [c,sks]=sets[cls];
   for(const sk of sks){let tot=0,N=3;for(let r=0;r<N;r++){
    const G=window.buildFor?null:null;
    await runSim(cls,10,'none').catch(()=>{});
    // rebuild deterministic-ish: same class, main hand of type c with this skill
    g.G.eq.main=g.makeItem(19,2,g.pickBase(19,c));g.G.eq.main.sk=sk;g.G.bind.m1='main';g.G.bind.q=null;g.G.bind.r=null;g.recalc();
    g.goFloor(10,true,'plain');const P=g.P;const B=g.enemies.find(e=>e.boss);for(const e of g.enemies)if(e!==B){e.dead=true}
    B.sp=0;B.bt=1e9;B.mods=[];B.hp=B.max=1e9;P.x=B.x+120;P.y=B.y;P.inv=1e9;P.mana=g.ST.mana;window.SG={};
    let t=0;while(t<20){P.mana=g.ST.mana;P.order={k:'attack',e:B,b:'m1'};g.update(1/30);t+=1/30}
    tot+=(B.max-B.hp)/t}
    out.push([cls,sk,g.SK[sk].n,Math.round(tot/N)])}}
  return out});
 const byc={};for(const x of r){(byc[x[0]]=byc[x[0]]||[]).push(x)}
 for(const c in byc){const a=byc[c];const med=a.map(x=>x[3]).sort((p,q)=>p-q)[a.length>>1];for(const x of a)console.log(c.padEnd(9),x[2].padEnd(16),String(x[3]).padStart(6),(x[3]/med).toFixed(2))}
 console.log(errs.slice(0,3));await b.close()})();
