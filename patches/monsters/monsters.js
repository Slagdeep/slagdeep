// ===== New monsters, act bosses, mod icons (monsters patch) =====
Object.assign(EN,{
 spider:{n:'Crypt Spider',hp:14,dmg:6,sp:150,r:11,xp:6,ai:'pounce'},
 bloat:{n:'Grave Bloat',hp:60,dmg:10,sp:52,r:18,xp:11,ai:'bomber'},
 imp:{n:'Cinder Imp',hp:22,dmg:8,sp:125,r:12,xp:10,ai:'skirmish',el:'fire'},
 brute:{n:'Ironclad Brute',hp:120,dmg:16,sp:72,r:22,xp:22,ai:'charger'},
 slime:{n:'Bog Slime',hp:70,dmg:10,sp:62,r:18,xp:12,ai:'split'},
 witch:{n:'Tide Witch',hp:34,dmg:12,sp:75,r:14,xp:14,ai:'artillery',el:'cold'},
 wraith:{n:'Gallows Wraith',hp:40,dmg:11,sp:118,r:14,xp:14,ai:'wraith',el:'cold'},
 weaver:{n:'Bone Weaver',hp:45,dmg:9,sp:70,r:14,xp:18,ai:'summoner'},
 golem:{n:'Ember Golem',hp:150,dmg:18,sp:56,r:24,xp:26,ai:'golem',el:'fire'},
});
UNDEAD.add('wraith');UNDEAD.add('weaver');
// [first floor, act whose packs favour it]
const MONACT={spider:[2,1],bloat:[3,1],imp:[6,2],brute:[7,2],slime:[11,3],witch:[12,3],wraith:[16,4],weaver:[17,4],golem:[21,5]};
function actTypes(f){const a=Math.min(5,Math.floor((Math.max(1,f)-1)/5)+1),t=['skeleton','zombie','hound','archer'];if(f>1)t.push('cultist');
 for(const k in MONACT){const[mf,ma]=MONACT[k];if(f>=mf){t.push(k);if(ma===a)t.push(k,k)}}return t}
Object.assign(MMODS.hasted,{d:'moves faster'});Object.assign(MMODS.armoured,{d:'extra life'});Object.assign(MMODS.brutal,{d:'hits harder'});
function makeSmall(o){o.small=1;o.r*=.62;o.hp*=.35;o.max=o.hp;o.dmg*=.6;o.sp*=1.3;o.aggro=true}
// ---- AI helpers ----
function meleeStep(e,dt,d,a,sp,k=1,wt=.4){
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(d<e.r+P.r+26&&P.inv<=0)hurtPlayer(e.dmg*k,e,e.el);e.atk=1.15;e.lunge=.15;fx.push({k:'claw',x:e.x+Math.cos(a)*e.r*1.5,y:e.y+Math.sin(a)*e.r*1.5,a,t:.18,T:.18})}}
 else if(d<e.r+P.r+14&&e.atk<=0)e.wind=wt;
 else if(d>e.r+P.r+4){e.face=moveToward(e,P.x,P.y,sp,dt,pField);e.ph+=dt*8}}
function keepAway(e,dt,d,a,sp,see,lo,hi){
 if(!see||d>hi){e.face=moveToward(e,P.x,P.y,sp,dt,pField);e.ph+=dt*8}
 else if(d<lo){e.x-=Math.cos(a)*sp*.7*dt;e.y-=Math.sin(a)*sp*.7*dt;pushOut(e);e.ph+=dt*8;e.face=a}else e.face=a}
const puffAt=(x,y,c,n=8)=>{for(let i=0;i<n;i++)fx.push({k:'p',x,y,z:20,vx:rnd(-90,90),vy:rnd(-90,90),vz:rnd(40,140),t:.45,c})};
const EAI={
 pounce(e,dt,d,a,sp,see){
  if(e.jmp>0){e.jmp-=dt;const nx=e.x+e.jvx*dt,ny=e.y+e.jvy*dt;if(!solid(nx,ny)){e.x=nx;e.y=ny}e.ph+=dt*6;
   if(e.jmp<=0){if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+18&&P.inv<=0)hurtPlayer(e.dmg,e,e.el);e.atk=1.4;fx.push({k:'claw',x:e.x,y:e.y,a:e.face,t:.18,T:.18})}return}
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){const dd=Math.min(d+20,190);e.jmp=.28;e.jvx=Math.cos(a)*dd/.28;e.jvy=Math.sin(a)*dd/.28;e.face=a}return}
  if(see&&d<210&&e.atk<=0){e.wind=.4;e.face=a;return}
  if(d>e.r+P.r+4){e.face=moveToward(e,P.x,P.y,sp,dt,pField);e.ph+=dt*16}},
 bomber(e,dt,d,a,sp){
  if(e.fuse>0){e.fuse-=dt;if(e.fuse<=0){const r=95;fx.push({k:'slam',x:e.x,y:e.y,r,t:.5,T:.5});for(let i=0;i<14;i++)fx.push({k:'p',x:e.x,y:e.y,z:20,vx:rnd(-200,200),vy:rnd(-200,200),vz:rnd(60,240),t:.7,c:pick(['#9ab040','#c8d060','#5c7a3a'])});
   sfx('boom');shake=Math.max(shake,8);if(Math.hypot(P.x-e.x,P.y-e.y)<r+P.r&&P.inv<=0)hurtPlayer(e.dmg*2.4,e,e.el);e.hp=0;e.blew=1}return}
  if(d<e.r+P.r+40){e.fuse=.9;e.face=a;fx.push({k:'tele',x:e.x,y:e.y,r:95,t:.9,T:.9});return}
  e.face=moveToward(e,P.x,P.y,sp,dt,pField);e.ph+=dt*6},
 skirmish(e,dt,d,a,sp,see){
  e.ph+=dt*10;e.face=a;
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.atk=2.2;for(let i=-1;i<=1;i++){const aa=a+i*.22;eprojs.push({x:e.x,y:e.y,vx:Math.cos(aa)*300,vy:Math.sin(aa)*300,t:2,dmg:e.dmg*.8,k:'fire',el:e.el||'fire',r:8,src:e})}sfx('fire')}return}
  if(see&&d<400&&e.atk<=0){e.wind=.5;return}
  if(!see||d>320){e.face=moveToward(e,P.x,P.y,sp,dt,pField);return}
  e.strT=(e.strT||0)-dt;if(e.strT<=0){e.strT=rnd(.6,1.4);e.str=Math.random()<.5?-1:1}
  const want=d<200?-1:d>280?1:0,sa=a+e.str*Math.PI/2,nx=e.x+(Math.cos(sa)*.8+Math.cos(a)*want*.6)*sp*dt,ny=e.y+(Math.sin(sa)*.8+Math.sin(a)*want*.6)*sp*dt;
  if(!solid(nx,ny)){e.x=nx;e.y=ny}else e.str*=-1;pushOut(e)},
 charger(e,dt,d,a,sp,see){
  if(e.chg>0){e.chg-=dt;const nx=e.x+e.cvx*dt,ny=e.y+e.cvy*dt;e.ph+=dt*16;
   if(solid(nx,ny)){e.chg=0;e.stun=.7;shake=Math.max(shake,5);sfx('heavy');fx.push({k:'slam',x:e.x,y:e.y,r:40,t:.4,T:.4})}else{e.x=nx;e.y=ny}
   if(!e.chit&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+8&&P.inv<=0){e.chit=1;hurtPlayer(e.dmg*1.8,e,e.el);shake=Math.max(shake,8)}
   if(e.chg<=0){e.atk=1;e.lunge=0}return}
  if(e.cw>0){e.cw-=dt;e.wind=Math.max(.01,e.cw);e.face=e.ca;if(e.cw<=0){e.wind=0;e.chg=.55;e.chit=0;e.lunge=.55;e.cvx=Math.cos(e.ca)*520;e.cvy=Math.sin(e.ca)*520;sfx('heavy')}return}
  e.cc=(e.cc==null?2:e.cc)-dt;
  if(e.cc<=0&&see&&d>110&&d<360&&e.wind<=0){e.cc=5;e.cw=.7;e.ca=a;fx.push({k:'line',x:e.x,y:e.y,a,len:290,w:e.r*1.6,t:.7,T:.7});return}
  meleeStep(e,dt,d,a,sp,1.3,.55)},
 split(e,dt,d,a,sp){meleeStep(e,dt,d,a,sp,1,.5)},
 artillery(e,dt,d,a,sp,see){
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.atk=3;const n=e.rar?3:1;for(let i=0;i<n;i++){const x=P.x+(i?rnd(-90,90):0),y=P.y+(i?rnd(-90,90):0);fx.push({k:'tele',x,y,r:70,t:1,T:1});
    later(1,()=>{if(e.dead)return;fx.push({k:'nova',x,y,r:70,t:.4,T:.4,c:'#9fe0ff'});sfx('cold');if(Math.hypot(P.x-x,P.y-y)<70+P.r&&P.inv<=0){hurtPlayer(e.dmg*1.6,e,e.el||'cold');P.chillT=2}})}}return}
  if(see&&d<450&&e.atk<=0){e.wind=.7;e.face=a;return}
  keepAway(e,dt,d,a,sp,see,200,320)},
 wraith(e,dt,d,a,sp,see){
  e.bk=(e.bk==null?3:e.bk)-dt;
  if(e.bk<=0&&see&&d>90&&d<500&&e.wind<=0){e.bk=5;const ba=Math.atan2(e.y-P.y,e.x-P.x)+Math.PI,p=nearestFloor(P.x+Math.cos(ba)*50,P.y+Math.sin(ba)*50);puffAt(e.x,e.y,'#bfe6ff');e.x=p.x;e.y=p.y;puffAt(e.x,e.y,'#bfe6ff');e.atk=.25;sfx('portal')}
  meleeStep(e,dt,d,a,sp,1,.35)},
 summoner(e,dt,d,a,sp,see){
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.atk=6;const alive=enemies.filter(o=>!o.dead&&o.master===e).length,n=Math.min(2,4-alive);
    for(let i=0;i<n;i++){const p2=nearestFloor(e.x+rnd(-70,70),e.y+rnd(-70,70));fx.push({k:'tele',x:p2.x,y:p2.y,r:26,t:.6,T:.6});
     later(.6,()=>{if(e.dead)return;spawnEnemy('skeleton',p2.x,p2.y,0,e.f);const o=enemies[enemies.length-1];o.aggro=true;o.master=e;o.hp*=.6;o.max=o.hp;fx.push({k:'ring',x:p2.x,y:p2.y,r:40,t:.4,T:.4,c:'#c98aff'})})}
    if(n>0)sfx('portal')}return}
  if(see&&d<480&&e.atk<=0){e.wind=.9;e.face=a;return}
  keepAway(e,dt,d,a,sp,see,240,380)},
 golem(e,dt,d,a,sp){
  e.trl=(e.trl||0)-dt;if(e.trl<=0&&e.aggro){e.trl=.7;fx.push({k:'haz',x:e.x,y:e.y,r:32,t:3,T:3,el:'fire',dmg:e.dmg*.3,c:'255,110,40'})}
  meleeStep(e,dt,d,a,sp,1.4,.7)},
};
function hazTick(dt){for(const f of fx){if(f.k!=='haz')continue;f.tk=(f.tk||0)-dt;if(f.tk<=0&&!P.dead&&Math.hypot(P.x-f.x,P.y-f.y)<f.r+P.r*.4&&P.inv<=0){f.tk=.5;hurtPlayer(f.dmg,null,f.el);if(f.el==='cold')P.chillT=1.5}}}
function monDeath(e){
 if(e.t==='slime'&&!e.small&&!e.boss)for(let i=0;i<2;i++){const p=nearestFloor(e.x+rnd(-25,25),e.y+rnd(-25,25));later(.15,()=>{spawnEnemy('slime',p.x,p.y,0,e.f);makeSmall(enemies[enemies.length-1])})}
}
function monTick(e,dt,d){
 if(!e.mods)return;
 if(hasMM(e,'mend')&&e.hp<e.max){e.mp=(e.mp||0)-dt;if(e.mp<=0){e.mp=1.1;fx.push({k:'ring',x:e.x,y:e.y,r:e.r*2.2,t:.5,T:.5,c:'#6ad060'});for(let i=0;i<3;i++)fx.push({k:'p',x:e.x+rnd(-8,8),y:e.y+rnd(-8,8),z:rnd(10,30),vx:0,vy:0,vz:45,t:.6,c:'#8af07a'})}}
 if(hasMM(e,'blink')&&e.blk>0&&e.blk<.6&&d>150&&d<650&&Math.random()<.5)fx.push({k:'p',x:e.x+rnd(-e.r,e.r),y:e.y+rnd(-e.r,e.r),z:rnd(5,40),vx:0,vy:0,vz:30,t:.35,c:'#c98aff'});
}
// ---- Act bosses ----
const BOSSD={
 colossus:{n:'The Bone Colossus',sum:'skeleton',el:'fire'},
 matriarch:{n:'The Ash Matriarch',sum:'cultist',el:'fire'},
 leviathan:{n:'The Bog Leviathan',sum:'slime',el:'cold',sp:'tide',draw:(e,s)=>drawSlime(e,s,2.1)},
 gallows:{n:'The Gallows Lord',sum:'wraith',el:'cold',sp:'blinknova',draw:(e,s,flip)=>drawWraith(e,s,flip,2.3)},
 forge:{n:'The Forge Heart',sum:'imp',el:'fire',sp:'meteors',draw:(e,s,flip)=>drawGolem(e,s,flip,2.0)},
};
const BOSSK=['colossus','matriarch','leviathan','gallows','forge'];
function bossSpecial(e,k,enr){
 if(k==='tide'){e.casting=.8;e.wind=.8;const n=enr?5:3;for(let i=0;i<n;i++){const x=P.x+(i?rnd(-140,140):0),y=P.y+(i?rnd(-140,140):0);fx.push({k:'tele',x,y,r:80,t:1.1,T:1.1});
  later(1.1,()=>{if(e.dead)return;fx.push({k:'nova',x,y,r:80,t:.45,T:.45,c:'#9fe0ff'});fx.push({k:'haz',x,y,r:60,t:4,T:4,el:'cold',dmg:e.dmg*.25,c:'80,170,140'});sfx('cold');if(Math.hypot(P.x-x,P.y-y)<80+P.r&&P.inv<=0){hurtPlayer(e.dmg*1.5,e,'cold');P.chillT=2.5}})}}
 else if(k==='blinknova'){const ba=Math.random()*6.28,p=nearestFloor(P.x+Math.cos(ba)*120,P.y+Math.sin(ba)*120);puffAt(e.x,e.y,'#bfe6ff',14);e.x=p.x;e.y=p.y;puffAt(e.x,e.y,'#bfe6ff',14);sfx('portal');
  e.casting=.85;e.wind=.85;const r=enr?190:160;fx.push({k:'tele',x:e.x,y:e.y,r,t:.85,T:.85});
  later(.85,()=>{if(e.dead)return;fx.push({k:'nova',x:e.x,y:e.y,r,t:.5,T:.5,c:'#bfe6ff'});sfx('cold');shake=10;if(Math.hypot(P.x-e.x,P.y-e.y)<r+P.r&&P.inv<=0){hurtPlayer(e.dmg*1.7,e,'cold');P.chillT=2}})}
 else if(k==='meteors'){e.casting=.6;e.wind=.6;const n=enr?9:6;for(let i=0;i<n;i++)later(i*.22,()=>{if(e.dead)return;const x=P.x+rnd(-120,120),y=P.y+rnd(-120,120),r=60;fx.push({k:'meteor',x,y,r,t:.9,T:.9});
  later(.9,()=>{fx.push({k:'slam',x,y,r,t:.5,T:.5,fire:1});sfx('boom');shake=Math.max(shake,6);if(Math.hypot(P.x-x,P.y-y)<r+P.r&&P.inv<=0)hurtPlayer(e.dmg*1.2,e,'fire')})})}
}
// ---- Drawing ----
function drawSpider(e,s,flip){
 const C=ctx,sc=e.r/11,jz=e.jmp>0?-Math.sin((1-e.jmp/.28)*Math.PI)*20:0,cr=e.wind>0?2:0,t=e.ph||0;
 C.save();C.translate(s.x,s.y+jz+cr);C.scale(flip?-sc:sc,sc);C.lineCap='round';
 const body=e.rar===2?'#4a2a2a':'#2e2230',legc=e.rar===2?'#3a1c1c':'#221824';
 for(const side of[0,1]){C.strokeStyle=side?legc:'#16101a';C.lineWidth=2;for(let i=0;i<4;i++){const sw=Math.sin(t+i*1.6+side*3)*2.5,bx=-3+i*3,kx=bx+(i-1.5)*5+sw,fx2=bx+(i-1.5)*9+sw*.6;C.beginPath();C.moveTo(bx,-7);C.lineTo(kx,-15+side*2);C.lineTo(fx2,0);C.stroke()}}
 C.fillStyle=body;C.beginPath();C.ellipse(-7,-9,8.5,6.5,-.15,0,7);C.fill();
 C.fillStyle='#a8202a';C.fillRect(-9,-12,3,2);C.fillRect(-8,-10,1.5,3);
 C.fillStyle=legc;C.beginPath();C.ellipse(4,-8,5,4,0,0,7);C.fill();
 C.fillStyle='#ff3b2a';C.fillRect(7,-10,1.6,1.6);C.fillRect(8.5,-8,1.4,1.4);C.fillRect(6,-8,1.2,1.2);
 C.restore()}
function drawSlime(e,s,k){
 const C=ctx,t=performance.now()/1000,boss=!!k;k=k||1;const w=Math.sin(t*4+e.x)*.07+(e.wind>0||e.casting>0?.16:0),r=(boss?14:e.r)*k*(e.small?1:1);
 C.save();C.translate(s.x,s.y);
 C.fillStyle=boss?'#2f6a5a':e.rar===2?'#9ab040':'#5fae4a';C.beginPath();C.ellipse(0,-r*(.78-w*.4),r*(1.12+w),r*(.84-w),0,0,7);C.fill();
 C.fillStyle=boss?'#22503f':'#4a8a3a';C.beginPath();C.ellipse(r*.1,-r*.45,r*.7,r*.35,0,0,7);C.fill();
 C.fillStyle='rgba(255,255,255,.45)';C.beginPath();C.ellipse(-r*.4,-r*1.12,r*.22,r*.13,-.4,0,7);C.fill();
 if(boss){C.fillStyle='#d8c8a0';for(let i=0;i<4;i++){C.beginPath();C.arc(-r*.6+i*r*.38,-r*.35+Math.sin(t*2+i)*2,r*.09,0,7);C.fill()}
  C.fillStyle='#d4af37';const cy=-r*1.55,cx=r*.1;C.beginPath();C.moveTo(cx-r*.35,cy+r*.2);C.lineTo(cx-r*.35,cy-r*.1);C.lineTo(cx-r*.17,cy+r*.05);C.lineTo(cx,cy-r*.18);C.lineTo(cx+r*.17,cy+r*.05);C.lineTo(cx+r*.35,cy-r*.1);C.lineTo(cx+r*.35,cy+r*.2);C.fill()}
 C.fillStyle='#12160e';C.beginPath();C.ellipse(r*.22,-r*.95,r*.12,r*.17,0,0,7);C.ellipse(r*.58,-r*.92,r*.1,r*.15,0,0,7);C.fill();
 C.fillStyle=boss?'#ffd23f':'#e8ff9a';C.fillRect(r*.22,-r*1,1.5,1.5);C.fillRect(r*.58,-r*.97,1.5,1.5);
 C.restore()}
function drawWraith(e,s,flip,k){
 const C=ctx,t=performance.now()/1000,boss=!!k;k=k||e.r/14;const bob=Math.sin(t*3+e.x)*3-8;
 C.save();C.translate(s.x,s.y+bob);C.scale(flip?-k:k,k);
 const rob=boss?'#5a6a8a':'#8a9ab8',hood=boss?'#141824':'#1e2432';
 C.fillStyle=rob;C.beginPath();C.moveTo(-9,-38);C.quadraticCurveTo(-13,-18,-12,-4);for(let i=0;i<5;i++){const x=-12+i*6;C.lineTo(x+3,-8+Math.sin(t*6+i)*3);C.lineTo(x+6,-2+Math.sin(t*5+i*2)*2)}C.quadraticCurveTo(12,-20,9,-38);C.closePath();C.fill();
 C.fillStyle='rgba(0,0,0,.25)';C.fillRect(-2,-36,3,30);
 const reach=e.wind>0?8:e.lunge>0?10:3;C.strokeStyle=rob;C.lineWidth=4;C.lineCap='round';C.beginPath();C.moveTo(4,-32);C.lineTo(12+reach,-26-reach*.4);C.stroke();
 C.strokeStyle='#cfd8e8';C.lineWidth=1.5;for(let i=0;i<3;i++){C.beginPath();C.moveTo(12+reach,-26-reach*.4);C.lineTo(16+reach+i,-28-reach*.4+i*3);C.stroke()}
 C.fillStyle=hood;C.beginPath();C.moveTo(-9,-36);C.quadraticCurveTo(-9,-56,2,-56);C.quadraticCurveTo(11,-50,10,-36);C.closePath();C.fill();
 C.fillStyle='#05060a';C.beginPath();C.ellipse(4,-45,4.5,5.5,0,0,7);C.fill();
 C.fillStyle=boss?'#9fe0ff':'#bfefff';C.fillRect(2.5,-47,1.8,1.8);C.fillRect(5.8,-47,1.8,1.8);
 if(boss){C.strokeStyle='#8a6a40';C.lineWidth=2;C.beginPath();C.moveTo(-2,-37);C.quadraticCurveTo(2,-33,7,-37);C.stroke();C.beginPath();C.moveTo(2,-34);C.lineTo(2,-62);C.stroke();
  C.fillStyle='#b8b8c0';C.beginPath();C.moveTo(-6,-55);C.lineTo(-6,-60);C.lineTo(-3,-57);C.lineTo(1,-62);C.lineTo(5,-57);C.lineTo(8,-60);C.lineTo(8,-55);C.fill()}
 C.restore()}
function drawGolem(e,s,flip,k){
 const C=ctx,t=performance.now()/1000,boss=!!k;k=k||e.r/20;const w=e.ph||0,st=Math.sin(w)*3,raise=e.wind>0||e.casting>0?-9:0;
 C.save();C.translate(s.x,s.y);C.scale(flip?-k:k,k);
 const rk=boss?'#3a2c28':'#4a3a34',rk2=boss?'#2a201c':'#3a2c26',glow=`rgba(255,${130+Math.sin(t*6)*40|0},40,1)`;
 C.fillStyle=rk2;C.fillRect(-8+st,-14,7,14);C.fillRect(2-st,-14,7,14);
 C.fillStyle=rk;C.beginPath();C.roundRect(-12,-40,24,28,4);C.fill();
 C.fillStyle=rk2;C.beginPath();C.roundRect(-15,-38+raise,7,22,3);C.fill();
 C.fillStyle=rk;C.beginPath();C.roundRect(-5,-50,12,11,3);C.fill();
 C.strokeStyle=glow;C.lineWidth=1.6;C.beginPath();C.moveTo(-6,-36);C.lineTo(-1,-28);C.lineTo(-4,-20);C.moveTo(5,-38);C.lineTo(3,-30);C.lineTo(7,-22);C.stroke();
 C.fillStyle=glow;C.fillRect(2,-47,2.2,2.2);C.fillRect(5,-47,2,2);C.beginPath();C.arc(0,-29,3,0,7);C.fill();
 C.fillStyle=rk;C.beginPath();C.roundRect(9,-38+raise,8,22,3);C.fill();C.fillStyle=rk2;C.beginPath();C.roundRect(9,-19+raise,9,8,3);C.fill();
 if(boss){C.fillStyle='#ffb347';C.beginPath();C.moveTo(-5,-50);C.lineTo(-4,-58);C.lineTo(-1,-52);C.lineTo(2,-60);C.lineTo(4,-52);C.lineTo(7,-57);C.lineTo(7,-50);C.fill()}
 C.restore()}
function drawImp(e,s,flip,mvE,brE){
 const C=ctx,t=performance.now()/1000,bob=Math.sin(t*7+e.x)*2.5-12,fl=Math.sin(t*22)*.6,sc=e.r/14;
 C.save();C.translate(s.x,s.y+bob);C.scale(flip?-sc:sc,sc);C.fillStyle='#4a1410';
 for(const sd of[-1,1]){C.save();C.translate(-3,-36);C.rotate(sd*.2+fl*sd*.4);C.beginPath();C.moveTo(0,0);C.lineTo(-16,-12*sd*0-10);C.lineTo(-14,2);C.lineTo(-9,-2);C.lineTo(-6,5);C.closePath();C.fill();C.restore()}
 C.restore();
 humanoid(s.x,s.y+bob,{sc:sc*.85,flip,walk:e.ph,rig:1,moving:mvE,by:brE,skin:'#b8402a',legs:'#7a2a1a',body:'#8a2a1a',eye:'#ffd23f',horns:'#2a1a10',wa:e.wind>0?-1.8:.6});
 if(e.wind>0){C.fillStyle='rgba(255,140,40,.9)';C.beginPath();C.arc(s.x+(flip?-12:12)*sc,s.y+bob-44*sc,4+Math.sin(t*25)*1.5,0,7);C.fill()}}
function drawNewEnemy(e,s,flip,mvE,brE){
 const sc=e.r/14,y=s.y;
 switch(e.t){
  case'spider':drawSpider(e,s,flip);return true;
  case'slime':drawSlime(e,s);return true;
  case'wraith':drawWraith(e,s,flip);return true;
  case'golem':drawGolem(e,s,flip);return true;
  case'imp':drawImp(e,s,flip,mvE,brE);return true;
  case'bloat':{const EP=enPose(e,mvE,'zombie'),pu=e.fuse>0?1+Math.sin(performance.now()/40)*.06+(1-e.fuse/.9)*.15:1;if(e.fuse>0&&SPX&&Math.sin(performance.now()/60)>0)SPX.flash='#d8ff60';
   humanoid(s.x,y,{sc:sc*.9*pu,flip,walk:e.ph*.6,lean:EP.lean,reach:EP.reach,stride:EP.stride,rig:1,moving:mvE,by:brE,skin:'#a8b060',legs:'#4a3a2a',body:'#7a8040',belly:1,bulk:1.75,spots:'#c8d060',head:'zombie',eye:'#e8ff60',wa:EP.wa});return true}
  case'brute':{const EP=enPose(e,mvE,'sk');humanoid(s.x,y,{sc,flip,walk:e.ph,lean:EP.lean,reach:EP.reach,stride:EP.stride,rig:1,moving:mvE,by:brE,skin:'#9a7a6a',legs:'#3a3030',body:'#4a3a30',armor:'plate',plate:'#6a6a72',head:'greathelm',metal:'#7a7a84',bulk:1.45,pauldron:'#5a5a64',spikes:'#c8c0b0',weapon:'mace',wa:EP.wa,wsz:30});return true}
  case'witch':humanoid(s.x,y,{sc,flip,walk:e.ph,rig:1,moving:mvE,by:brE,skin:'#3a5a5a',legs:'#1d3a3a',body:'#2a5a5a',robe:1,trim:'#7fe0ff',head:'hood',hood:'#163030',eye:'#7fe0ff',wa:e.wind>0?-1.6:-.3});
   if(e.wind>0){ctx.fillStyle='rgba(127,224,255,.85)';ctx.beginPath();ctx.arc(s.x+(flip?-14:14)*sc,y-46*sc,5+Math.sin(performance.now()/40)*2,0,7);ctx.fill()}return true;
  case'weaver':humanoid(s.x,y,{sc,flip,walk:e.ph,rig:1,moving:mvE,by:brE,skin:'#ddd5c4',legs:'#cfc6b4',body:'#3a2448',robe:1,robeCol:'#2a1838',trim:'#9a6ad8',ribs:1,head:'skull',eye:'#c98aff',scarf:'#5a2a6a',weapon:'lantern',wa:e.wind>0?-1.4:-.3,wsz:18});
   if(e.wind>0){ctx.fillStyle='rgba(201,138,255,.8)';ctx.beginPath();ctx.arc(s.x+(flip?-14:14)*sc,y-50*sc,5+Math.sin(performance.now()/40)*2,0,7);ctx.fill()}return true;
 }
 return false}
// ---- Mod icons above health bars ----
function modGlyph(C,k,x,y){
 const c=(MICON[k]||'#fff');C.fillStyle='#0b090e';C.fillRect(x-1,y-1,12,12);C.fillStyle=c;
 const R=(a,b,w,h)=>C.fillRect(x+a,y+b,w,h);
 switch(k){
  case'hasted':R(1,2,2,6);R(3,3,2,4);R(5,2,2,6);R(7,3,2,4);break;
  case'armoured':R(1,1,8,8);C.fillStyle='#0b090e';R(3,3,4,4);break;
  case'brutal':for(let i=0;i<8;i++){R(1+i,1+i,2,2);R(8-i,1+i,2,2)}break;
  case'ember':R(4,0,2,2);R(3,2,4,2);R(2,4,6,3);R(3,7,4,3);break;
  case'rime':R(4,0,2,10);R(0,4,10,2);R(2,2,6,6);break;
  case'storm':R(5,0,3,2);R(3,2,3,2);R(1,4,7,2);R(4,6,3,2);R(2,8,3,2);break;
  case'vamp':R(4,0,2,2);R(3,2,4,2);R(2,4,6,4);R(3,8,4,2);break;
  case'mend':R(4,1,2,8);R(1,4,8,2);break;
  case'blink':R(2,1,6,2);R(2,7,6,2);R(1,3,2,4);R(7,3,2,4);break;
  case'rally':R(4,1,2,8);R(2,3,6,2);R(3,2,4,1);break;
  case'warded':R(1,1,8,5);R(2,6,6,2);R(4,8,2,2);break;
 }}
const MICON={hasted:'#ffe066',armoured:'#b8b8c0',brutal:'#e04a3a',ember:'#ff8a3d',rime:'#9fe0ff',storm:'#f0f4ff',vamp:'#d02030',mend:'#6ad060',blink:'#c98aff',rally:'#ffd23f',warded:'#7fb8ff'};
function drawModIcons(){
 const C=ctx,t=performance.now()/1000;
 for(const e of enemies){if(e.dead||!e.mods||!e.mods.length)continue;const s=toS(e.x,e.y);if(s.x<-60||s.x>W+60||s.y<-90||s.y>H+60)continue;
  if(hasMM(e,'warded')&&e.hp>e.max*.5){C.strokeStyle=`rgba(127,184,255,${.35+.15*Math.sin(t*4)})`;C.lineWidth=2;C.beginPath();C.ellipse(s.x,s.y-e.r*1.6,e.r*1.5,e.r*2.3,0,0,7);C.stroke()}
  if(hasMM(e,'rally')){C.strokeStyle=`rgba(255,210,63,${.4+.25*Math.sin(t*5)})`;C.lineWidth=2;C.beginPath();C.ellipse(s.x,s.y,e.r*2.1,e.r*1.05,0,0,7);C.stroke()}
  const n=e.mods.length,y=Math.round(s.y-e.r*3.9-15);let x=Math.round(s.x-(n*13-3)/2);
  for(const k of e.mods){modGlyph(C,k,x,y);x+=13}}}
