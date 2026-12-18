// ===== v1 pass: bag sort, music, account saves =====
// ---- monster balance (bot arena sim, v0.7): new types were 1.5-2.5x deadlier than old ones of the same act ----
{const T={golem:{hp:120,dmg:14},brute:{hp:105,dmg:13},wraith:{dmg:9},witch:{dmg:10},slime:{hp:60}};for(const k in T)if(EN[k])Object.assign(EN[k],T[k])}
// ---- bag sort ----
const SORTK=['main','off','hat','boots','ring','amulet'];
function sortBag(){
 const its=G.bag.filter(Boolean),ord=it=>{const sl=CLS[it.c].slot,k=sl==='hand'?(CLS[it.c].wpn||it.c!=='shield'?'main':'off'):sl;return SORTK.indexOf(k)};
 its.sort((a,b)=>ord(a)-ord(b)||a.c.localeCompare(b.c)||b.r-a.r||b.ilvl-a.ilvl||a.name.localeCompare(b.name));
 G.bag=its.concat(Array(G.bag.length-its.length).fill(null));hideTip();renderInv();save()}
// ---- music ----
let MVOL=50;try{const v=localStorage.getItem('cooked-mvol');if(v!=null)MVOL=clamp(+v,0,100)}catch(e){}
// Drop-in recordings: set a key to the path of an audio file published with the artifact (for example 'music/town.mp3').
const MUSICF={town:null,dun:null,boss:null};
const MU={on:false,ctx:null,want:null,prof:null,step:0,next:0,chord:0,mel:0,bus:null,out:null,rev:null,iv:null,el:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
const MUSP={
 town:{bpm:88,root:50,scale:[0,2,3,5,7,8,10],prog:[0,5,2,6],len:12,inst:'folk',wet:.25},
 dun:{bpm:52,root:45,scale:[0,1,3,5,7,8,10],prog:[0,1,5,0],len:16,inst:'orch',wet:.7},
 boss:{bpm:132,root:40,scale:[0,2,3,5,7,8,11],prog:[0,5,3,4],len:8,inst:'boss',wet:.3},
};
const DUNROOT=[45,42,48,43,40];
function muInit(){
 if(MU.bus||!AC)return;MU.out=AC.createGain();MU.out.gain.value=0;MU.out.connect(AC.master||AC.destination);
 MU.bus=AC.createGain();MU.bus.connect(MU.out);
 const len=AC.sampleRate*2.8,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 MU.rev=AC.createConvolver();MU.rev.buffer=ir;MU.wet=AC.createGain();MU.wet.gain.value=.5;MU.rev.connect(MU.wet);MU.wet.connect(MU.out);
 MU.iv=setInterval(muTick,50)}
function muVoice(type,freq,t,dur,vol,o={}){
 const os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.setValueAtTime(freq,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+dur);if(o.det)os.detune.value=o.det;
 let n=os;if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=freq*.012;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+(o.r||.1)+.05)}
 if(o.lp||o.bp){const f=AC.createBiquadFilter();f.type=o.bp?'bandpass':'lowpass';f.frequency.setValueAtTime(o.lp||o.bp,t);if(o.lpTo)f.frequency.exponentialRampToValueAtTime(o.lpTo,t+dur);if(o.q)f.Q.value=o.q;os.connect(f);n=f}
 n.connect(g);const a=o.a||.005,r=o.r||.1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);if(o.pluck)g.gain.exponentialRampToValueAtTime(.0008,t+dur);else{g.gain.setValueAtTime(vol,t+Math.max(a,dur));g.gain.linearRampToValueAtTime(0,t+Math.max(a,dur)+r)}
 g.connect(MU.bus);if(o.wet)g.connect(MU.rev);os.start(t);os.stop(t+dur+r+.05)}
function muNoise(t,dur,vol,f,type='lowpass',wet){const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;const g=AC.createGain();s.connect(fl);fl.connect(g);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(MU.bus);if(wet)g.connect(MU.rev);s.start(t);s.stop(t+dur+.05)}
function muCtx(){if(!running||!M)return null;if(M.kind==='town')return 'town';if(enemies.some(e=>e.boss&&!e.dead&&e.aggro&&dist(e,P)<900))return 'boss';return 'dun'+actOf(M.floor)}
function muTick(){
 if(!AC||!MU.bus)return;const vol=sound&&running?MVOL/100*.55:0,now=AC.currentTime;
 const want=muCtx();
 if(want!==MU.ctx){if(MU.ctx&&MU.out.gain.value>.01&&!MU.fading){MU.fading=1;MU.out.gain.cancelScheduledValues(now);MU.out.gain.setValueAtTime(MU.out.gain.value,now);MU.out.gain.linearRampToValueAtTime(0,now+1.2);setTimeout(()=>{MU.fading=0;MU.ctx=null},1250);return}
  if(MU.fading)return;MU.ctx=want;muStart(want)}
 if(!MU.ctx)return;
 if(!MU.fading){const g=MU.out.gain;if(Math.abs(g.value-vol)>.005){g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(vol,now+.8)}}
 if(MU.el)return;
 const P0=MU.prof;if(!P0)return;const sp=60/P0.bpm/2;
 if(MU.next<now-.1)MU.next=now+.05;
 while(MU.next<now+.25){muStep(P0,MU.step,MU.next,sp);MU.step++;MU.next+=sp}}
function muStart(c){
 if(MU.el){try{MU.el.pause()}catch(e){}MU.el=null}
 if(!c)return;const base=c.startsWith('dun')?'dun':c;
 MU.prof={...MUSP[base]};if(base==='dun')MU.prof.root=DUNROOT[+c.slice(3)||0];
 MU.wet.gain.value=MU.prof.wet;MU.step=0;MU.next=AC.currentTime+.1;MU.mel=0;
 const f=MUSICF[base];if(f){try{const el=new Audio(f);el.loop=true;const src=AC.createMediaElementSource(el);src.connect(MU.bus);el.play().catch(()=>{});MU.el=el}catch(e){MU.el=null}}}
function chordNotes(P0,deg){const sc=P0.scale,n=i=>{const d=deg+i,o=Math.floor(d/7);return P0.root+sc[d%7]+12*o};return[n(0),n(2),n(4)]}
function scaleNote(P0,i){const o=Math.floor(i/7),d=((i%7)+7)%7;return P0.root+P0.scale[d]+12*o}
function muStep(P0,s,t,sp){
 const ci=Math.floor(s/P0.len)%P0.prog.length,start=s%P0.len===0,deg=P0.prog[ci],ch=chordNotes(P0,deg),cd=P0.len*sp;
 if(P0.inst==='folk'){
  if(start){muVoice('sawtooth',mf(P0.root-12),t,cd,.035,{a:.3,r:.6,lp:500});muVoice('sawtooth',mf(P0.root-5),t,cd,.025,{a:.3,r:.6,lp:600,det:4});}
  if(s%6===0){muVoice('sine',95,t,.35,.22,{to:55,pluck:1});muNoise(t,.12,.08,300)}else if(s%6===3)muVoice('sine',85,t,.2,.09,{to:60,pluck:1});
  if(Math.random()<.72){const n=ch[(Math.random()*3)|0]+12;muVoice('triangle',mf(n),t,.55,.075,{pluck:1,lp:2600,wet:1});if(Math.random()<.3)muVoice('sawtooth',mf(n),t,.3,.02,{pluck:1,lp:1500})}
  if(s%3===0&&Math.random()<.4){MU.mel=clamp(MU.mel+((Math.random()*5)|0)-2,7,16);muVoice('sawtooth',mf(scaleNote(P0,MU.mel)+12),t,sp*3,.035,{a:.09,r:.25,lp:1900,vib:5.5,wet:1})}
 }else if(P0.inst==='orch'){
  if(start){for(const n of ch){muVoice('sawtooth',mf(n),t,cd,.018,{a:2.4,r:2.2,lp:750,det:-6,wet:1});muVoice('sawtooth',mf(n),t,cd,.018,{a:2.4,r:2.2,lp:750,det:7,wet:1})}
   muVoice('sawtooth',mf(P0.root-12+P0.scale[deg%7]),t,cd,.04,{a:1.5,r:2,lp:300,wet:1});
   if(Math.random()<.35){muVoice('sine',58,t,1.6,.28,{to:42,pluck:1});muNoise(t,.5,.05,180,'lowpass',1)}
   if(Math.random()<.25)muVoice('sawtooth',mf(ch[0]+12),t,cd*.8,.016,{a:1.8,r:1.5,bp:850,q:4,wet:1})}
  if(Math.random()<.11){const n=scaleNote(P0,7+((Math.random()*10)|0))+12;muVoice('sine',mf(n),t,2.6,.045,{pluck:1,wet:1});muVoice('sine',mf(n)*2.01,t,1.4,.015,{pluck:1,wet:1})}
  if(s%(P0.len*2)===8&&Math.random()<.4){muVoice('triangle',mf(P0.root+13),t,3.5,.02,{a:2,r:1.5,wet:1});muVoice('triangle',mf(P0.root+14),t,3.5,.018,{a:2.2,r:1.5,wet:1})}
 }else{
  muVoice('sawtooth',mf((s%2?P0.root-5:P0.root-12)+P0.scale[deg%7]),t,sp*.7,.05,{pluck:1,lp:1000});
  if(s%4===0){muVoice('sine',130,t,.3,.38,{to:40,pluck:1})}if(s%4===2)muNoise(t,.15,.12,1800,'bandpass');if(s%8===7)muVoice('sine',110,t,.25,.2,{to:70,pluck:1});
  if(start){for(const n of ch)muVoice('sawtooth',mf(n),t,sp*3,.03,{a:.02,r:.3,lp:2200,lpTo:500,wet:1});for(const n of ch)muVoice('sawtooth',mf(n),t,cd,.012,{a:.8,r:.8,lp:900,wet:1})}
 }}
// ---- account saves ----
const CS={st:'off',db:null,base:null,dirty:false,busy:false,last:0,pushedTs:0,msg:''};
async function cloudInit(){
 try{const C=window.claude;if(!C||!C.use){CS.st='guest';return}
  const [db,u]=await Promise.all([C.use('db'),C.use('user')]);if(!db||!u){CS.st='guest';return}
  const id=await u.id();if(!id){CS.st='guest';return}
  CS.db=db;CS.base='data/users/'+id;CS.st='on';await cloudPull();
  setInterval(()=>{if(CS.dirty&&Date.now()-CS.last>30000)cloudPush()},5000);
  addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&CS.dirty)cloudPush()});
 }catch(e){CS.st='error';ERRLOG.push('cloud init: '+(e&&e.message))}}
async function cloudPull(){
 const m=await CS.db.doc(CS.base+'/meta').get();if(!m.exists)return;const md=m.data();
 if(!md||!md.ts||md.ts<=((G&&!G.fresh&&G.savedAt)||0)+1500)return;
 let str='';for(let i=0;i<md.n;i++){const c=await CS.db.doc(CS.base+'/c'+i).get();if(!c.exists)return;const cd=c.data();if(cd.ts!==md.ts)return;str+=cd.s}
 let d=null;try{d=JSON.parse(str)}catch(e){return}if(!d||d.v!==3)return;
 if(!running){try{localStorage.setItem('cooked-v3',str)}catch(e){}G=load(d);ST=calc();renderInv();renderBar();updGold();$('bGo').textContent=G.lvl>1||G.maxFloor>1?'Continue (level '+G.lvl+')':'Enter';CS.msg='Loaded your account save.'}
 else{ui.cloudOffer=d;cloudOfferShow(md)}}
function cloudOfferShow(md){const b=$('tipbox');b.innerHTML=`<div style="color:#e8b54a;font-weight:700;margin-bottom:4px">Newer save found</div><div>Your Claude account has a newer save (level ${+md.lvl||'?'}, deepest floor ${+md.fl||'?'}) from another browser or device. Load it? Your current save is kept as the previous save.</div><div class="row" style="gap:6px;margin-top:8px"><button type="button" id="coYes" class="pri">Load it</button><button type="button" id="coNo">Keep playing this one</button></div>`;
 b.hidden=false;$('coYes').onclick=()=>{b.hidden=true;const d=ui.cloudOffer;ui.cloudOffer=null;if(d)loadSaveText(JSON.stringify(d),'svMsg')};$('coNo').onclick=()=>{b.hidden=true;ui.cloudOffer=null;CS.dirty=true;cloudPush()}}
async function cloudPush(){
 if(CS.st!=='on'||CS.busy||!G||G.fresh)return;CS.busy=true;CS.dirty=false;CS.last=Date.now();
 try{const ts=G.savedAt||Date.now();if(ts===CS.pushedTs){CS.busy=false;return}
  const str=JSON.stringify(G,(k,v)=>k==='_mq'||k==='_mqv'?undefined:v),N=90000,n=Math.ceil(str.length/N);
  for(let i=0;i<n;i++)await CS.db.doc(CS.base+'/c'+i).set({ts,s:str.slice(i*N,(i+1)*N)});
  await CS.db.doc(CS.base+'/meta').set({ts,n,v:VER,lvl:G.lvl,fl:G.maxFloor,cls:G.cls||''});
  CS.pushedTs=ts;CS.msg='Synced to your account at '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.';
 }catch(e){CS.st='error';CS.msg='Account save is not available here, so the game saves in this browser only.';ERRLOG.push('cloud push: '+(e&&e.message))}
 CS.busy=false}
function menuExtra(c){
 if(menuTab==='main'){const r=$('mResume');if(r){const p=document.createElement('p');p.innerHTML=`Music volume: <b id="mvolV">${MVOL}%</b><br><input id="mvol" type="range" min="0" max="100" step="5" value="${MVOL}" style="width:100%;accent-color:#e8b54a">`;r.parentNode.before(p);
  const m=$('mvol');m.oninput=()=>{MVOL=+m.value;$('mvolV').textContent=MVOL+'%';try{localStorage.setItem('cooked-mvol',MVOL)}catch(e){}}}}
 if(menuTab==='save'){const p=document.createElement('p');p.style.color='#a8957f';
  p.textContent=CS.st==='on'?'Account save: on. Your save is also stored on your Claude account, so it follows you to other browsers and devices. '+(CS.msg||''):CS.st==='error'?(CS.msg||'Account save is not available here, so the game saves in this browser only.'):'Account save: not available for this viewer, so the game saves in this browser only. Use Copy save to keep a backup.';
  const h=c.querySelector('h2');if(h)h.after(p)}}
// ---- performance: fast lighting + auto quality ----
let GFX='auto';try{GFX=localStorage.getItem('cooked-gfx')||'auto'}catch(e){}
let FASTL=false;function setPerf(on){FASTL=!!on;PXS=on?3:2;resize()}const PF={ema:16,slow:0,fps:60,fpsE:60,shown:0};
function perfTick(ms,dt){PF.ema=PF.ema*.95+ms*.05;if(dt>0)PF.fpsE=PF.fpsE*.95+(1/dt)*.05;
 if(GFX==='auto'&&!FASTL&&running&&!paused){if(PF.ema>20)PF.slow+=dt;else PF.slow=Math.max(0,PF.slow-dt*.5);if(PF.slow>3){setPerf(true);banner={s:'Performance mode on',sub:'Lighting is simplified to keep the game smooth (Menu → Graphics)',t:3}}}
 PF.shown-=dt;if(PF.shown<=0){PF.shown=.5;const v=$('ver');if(v&&G&&G.opts&&G.opts.fps)v.dataset.fps=' · '+Math.round(PF.fpsE)+' fps';else if(v)v.dataset.fps='';if(v){const b=v.textContent.split(' · fps')[0];v.textContent=b.replace(/ · \d+ fps$/,'')+(v.dataset.fps||'')}}}
function menuGfx(c){
 if(menuTab!=='main')return;const r=$('mResume');if(!r)return;const p=document.createElement('p');
 p.innerHTML=`Graphics: <select id="gfxSel" style="font:inherit;font-size:16px;background:#14100d;color:#eee;border:1px solid #4a3a2c;padding:2px 6px"><option value="auto">Auto</option><option value="quality">Full lighting</option><option value="perf">Performance</option></select> <label style="margin-left:12px"><input type="checkbox" id="fpsChk"> Show FPS</label><br><small style="color:#a8957f">Auto switches to simpler lighting if the game runs slowly. Now: ${FASTL?'performance':'full'} lighting, about ${Math.round(PF.fpsE)} FPS.</small>`;
 r.parentNode.before(p);const s=$('gfxSel');s.value=GFX;s.onchange=()=>{GFX=s.value;setPerf(GFX==='perf');PF.slow=0;try{localStorage.setItem('cooked-gfx',GFX)}catch(e){}menuRender()};
 const f=$('fpsChk');f.checked=!!(G&&G.opts&&G.opts.fps);f.onchange=()=>{if(G){G.opts.fps=f.checked?1:0;save()}}}
function pxLight(L,ambient){
 const S=FASTL?2:1,w=pbuf.width,h=pbuf.height,lw=Math.ceil(w/S),lh=Math.ceil(h/S),n=lw*lh;if(!LB||LB.length!==n*3)LB=new Float32Array(n*3);
 const m=/rgba\((\d+),(\d+),(\d+)/.exec(M.pal.amb)||[0,20,14,30];const base=(1-ambient)*.62;
 const ar=base+ambient*m[1]/255*1.3,ag=base+ambient*m[2]/255*1.3,ab=base+ambient*m[3]/255*1.3;
 for(let i=0;i<n*3;i+=3){LB[i]=ar;LB[i+1]=ag;LB[i+2]=ab}
 const t=performance.now()/1000;
 const KZ=ZM/PXS/S;for(const l of L){const cx=l.x*KZ,cy=l.y*KZ,r=l.r*KZ*1.05;if(cx+r<0||cy+r<0||cx-r>lw||cy-r>lh)continue;
  const ir2=1024/(r*r),c=l.c||[1,.85,.65],fl=l.torch?(.9+Math.sin(t*13+cx*S)*.05+Math.sin(t*31+cy*S)*.05):1,I=l.i*1.15*fl,r2=r*r;
  const x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(lw-1,Math.ceil(cx+r)),y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(lh-1,Math.ceil(cy+r));
  for(let y=y0;y<=y1;y++){const dy=y-cy,dy2=dy*dy;let o=(y*lw+x0)*3;for(let x=x0;x<=x1;x++,o+=3){const dx=x-cx,d2=dx*dx+dy2;if(d2>=r2)continue;const f=LLUT[(d2*ir2)|0]*I;LB[o]+=f*c[0];LB[o+1]+=f*c[1];LB[o+2]+=f*c[2]}}}
 const id=pbctx.getImageData(0,0,w,h),d=id.data;
 for(let y=0,p=0;y<h;y++){const by=(y&3)*4,row=(S===1?y:y>>1)*lw;for(let x=0;x<w;x++,p+=4){const o=(row+(S===1?x:x>>1))*3,th=BAYER4[by+(x&3)]/16;
  let lr=Math.floor(LB[o]*6+th)/6,lg=Math.floor(LB[o+1]*6+th)/6,lb=Math.floor(LB[o+2]*6+th)/6;
  if(lr>1.35)lr=1.35;if(lg>1.35)lg=1.35;if(lb>1.35)lb=1.35;
  d[p]=d[p]*lr;d[p+1]=d[p+1]*lg;d[p+2]=d[p+2]*lb}}
 pbctx.putImageData(id,0,0)}
