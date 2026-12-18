// ===== Brands, Mastery, monster affixes (crawl-items patch) =====
const UNDEAD=new Set(['skeleton','zombie','archer']);
const BRANDS={
 searing:{n:'Searing',col:'#ff8a3d',d:'Hits ignite enemies for 30% of the hit over 3 seconds, and sometimes leave burning ground.'},
 rimed:{n:'Rimed',col:'#9fe0ff',d:'Hits chill; every third hit on the same enemy freezes it briefly.'},
 venomous:{n:'Venomous',col:'#8fd14f',d:'Hits add a stack of venom (up to 5). Venom deals damage over time.'},
 thirsting:{n:'Thirsting',col:'#e05050',d:'Hits heal you for 3% of their damage. No healing from undead.'},
 warping:{n:'Warping',col:'#c98aff',d:'Hits have a 12% chance to deal 25% more damage and blink the enemy away.'},
 wild:{n:'Wild',col:'#ffd23f',d:'Each hit takes the effect of a random brand.'},
 withering:{n:'Withering',col:'#9a7ab0',d:'Hits deal 35% more damage and slow enemies, but each strike drains a little of your life.'},
 hallowed:{n:'Hallowed',col:'#fff3c0',d:'Hits deal 80% more damage to the undead.'},
 echoing:{n:'Echoing',col:'#8fb7ff',d:'Every fourth hit repeats as a ghostly strike for 60% damage.'},
 bulwark:{n:'Bulwark',col:'#e8dcc8',d:'Hitting an enemy makes you take 12% less damage for 2 seconds.'},
};
const BRANDK=Object.keys(BRANDS),WILDP=['searing','rimed','venomous','warping','thirsting'];
const brandOk=(c,k)=>c==='shield'?['searing','rimed','thirsting','hallowed','bulwark','echoing'].includes(k):k!=='bulwark';
function rollBrand(it){const o=BRANDK.filter(k=>brandOk(it.c,k)&&k!==it.brand);if(o.length)it.brand=pick(o)}
const UBR={bloodfang:'thirsting',killheal:'thirsting',tombstone:'hallowed',splinter:'rimed',phoenix:'searing',worldsplit:'echoing',critboom:'warping',dawnwall:'bulwark',thornlash:'venomous',morechain:'wild',gravewhisper:'withering'};
function brandPre(e,d,o){
 let k=o.brand;if(k==='wild'){k=pick(WILDP);o._wk=k}else o._wk=k;
 if(k==='hallowed'&&(UNDEAD.has(e.t)||e.boss==='colossus'))d*=1.8;
 if(k==='withering'){d*=1.35;e.chill=Math.max(e.chill,1.2);const n=performance.now();if(n>(P.witT||0)){P.witT=n+150;P.life=Math.max(1,P.life-ST.life*.005)}}
 if(k==='warping'&&Math.random()<.12){d*=1.25;if(!e.boss){const a=Math.random()*6.28,p=nearestFloor(e.x+Math.cos(a)*140,e.y+Math.sin(a)*140);for(let i=0;i<6;i++)fx.push({k:'p',x:e.x,y:e.y,z:20,vx:rnd(-80,80),vy:rnd(-80,80),vz:rnd(40,120),t:.4,c:'#c98aff'});e.x=p.x;e.y=p.y;e.kx=e.ky=0}}
 return d}
function brandPost(e,d,o){
 const k=o._wk;
 if(k==='searing'){e.burn.push({t:3,dps:d*.3/3});const n=performance.now();if(Math.random()<.1&&n>(P.searT||0)){P.searT=n+500;zones.push({x:e.x,y:e.y,r:42,t:2,T:2,tick:0,it:o.bit||null,sk:{...SK.firestorm,id:'brandfire',m:.2},o:{el:'fire'},col:'#ff6a2a',el:'fire'})}}
 if(k==='rimed'){e.chill=Math.max(e.chill,1.5);e.rime=(e.rime||0)+1;if(e.rime%3===0){e.stun=Math.max(e.stun,e.boss?.15:.8);fx.push({k:'ring',x:e.x,y:e.y,r:e.r*2.2,t:.35,T:.35,c:'#bfefff'});addText(e.x,e.y,'Frozen','#bfefff',.6)}}
 if(k==='venomous'){const p=e.psn||(e.psn={n:0,t:0,dps:0});if(p.t<=0){p.n=0;p.dps=0}p.n=Math.min(5,p.n+1);p.t=4;p.dps=Math.max(p.dps,d*.12)}
 if(k==='thirsting'&&!UNDEAD.has(e.t))P.life=Math.min(ST.life,P.life+d*.03);
 if(k==='bulwark')P.bulwT=2;
 if(o.brand==='echoing'){P.echoN=(P.echoN||0)+1;if(P.echoN%4===0)later(.25,()=>{if(e.dead)return;fx.push({k:'ring',x:e.x,y:e.y,r:e.r*2,t:.3,T:.3,c:'#8fb7ff'});hitEnemy(e,{d:d*.6,crit:false},{...o,brand:null})})}
}
// ---- Mastery ----
const MT={dagger:'Daggers',mace:'Maces',sword:'Swords',shield:'Shields',book:'Spellbooks',wand:'Wands'};
const MTR={
 dagger:[[5,'Dagger skills have +8% critical strike chance'],[10,'Kills with daggers reset your movement skill cooldowns'],[15,'Critical strikes with daggers grant Haste for 1.5 seconds']],
 mace:[[5,'Mace stuns last 30% longer'],[10,'Mace slams have 20% more area'],[15,'Mace hits deal 25% more damage to stunned enemies']],
 sword:[[5,'Sword hits have +10% chance to cause Bleeding'],[10,'Bleeds you cause with swords deal 30% more damage'],[15,'Sword hits deal 20% more damage to bleeding enemies']],
 shield:[[5,'+4% chance to Block while holding a shield'],[10,'+20% Armour while holding a shield'],[15,'Blocking heals you for 2% of your maximum Life']],
 book:[[5,'Spellbook skills cost 15% less mana'],[10,'Spellbook skills have 20% more area'],[15,'Spellbook spells have a 15% chance to cast a second time']],
 wand:[[5,'Wand projectiles pierce 1 more enemy'],[10,'Wand skills fire 1 extra projectile'],[15,'Wand skills have +10% critical strike chance']],
};
const mastNeed=L=>Math.round(25*Math.pow(L,1.8));
const mastL=c=>{if(!G||!G.mast||!MT[c])return 0;const x=G.mast[c]||0;let L=0;while(L<20&&x>=mastNeed(L+1))L++;return L};
const mHas=(c,n)=>!!c&&mastL(c)>=n;
function mastGain(c,e){
 if(!MT[c]||!G)return;G.mast=G.mast||{};const f=G.mfocus||[];const L0=mastL(c);
 G.mast[c]=(G.mast[c]||0)+[1,3,8][e.rar||0]*(e.boss?25:1)*(f.includes(c)?1.6:f.length?.7:1);
 const L1=mastL(c);if(L1>L0){const tr=MTR[c].find(t=>t[0]===L1);banner={s:MT[c]+' Mastery '+L1,sub:tr?tr[1]:'+1.5% more damage and +1% speed with '+MT[c].toLowerCase(),t:2.6};sfx('level');if(ui.left==='mast')renderLeft()}
}
function mastCalc(s,add){
 const sh=['main','off'].some(k=>G.eq[k]&&G.eq[k].c==='shield');
 if(sh&&mHas('shield',5))add('block',4);if(sh&&mHas('shield',10))add('armourp',20);
}
function mastPanel(el,head){
 head('Mastery','Grows as you kill with each item type');
 el.insertAdjacentHTML('beforeend',`<p class="hint">Kills train the Mastery of the item that dealt the last hit. Each level gives +1.5% more damage and +1% attack or cast speed to that item type\u2019s skills, and levels 5, 10 and 15 unlock a trait. Mastery stays when you swap gear. Focus up to two types to train them faster (others train slower).</p>`);
 const f=G.mfocus||[];
 for(const c in MT){const L=mastL(c),x=(G.mast&&G.mast[c])||0,lo=L?mastNeed(L):0,hi=L<20?mastNeed(L+1):lo,pc=L<20?Math.round((x-lo)/(hi-lo)*100):100;
  const d=document.createElement('div');d.style.cssText='margin:8px 0;padding:6px 8px;border:1px solid #3a2f26;background:rgba(0,0,0,.25)';
  d.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#e8b54a">${MT[c]} <span style="color:#fff">${L}</span>/20</b><small style="color:#a8957f">+${(L*1.5).toFixed(1)}% damage · +${L}% speed</small></div><div style="height:6px;background:#2a221c;margin:4px 0"><div style="height:6px;width:${pc}%;background:${f.includes(c)?'#7de07d':'#e8b54a'}"></div></div>`+MTR[c].map(([n,t])=>`<div style="font-size:12px;color:${L>=n?'#7de07d':'#6d5e50'}">${n}: ${esc(t)}</div>`).join('');
  const b=document.createElement('button');b.type='button';b.textContent=f.includes(c)?'Focused (click to stop)':'Focus';b.style.cssText='margin-top:4px;font-size:12px;padding:2px 8px;min-height:0';
  b.onclick=()=>{G.mfocus=G.mfocus||[];const i=G.mfocus.indexOf(c);if(i>=0)G.mfocus.splice(i,1);else{G.mfocus.push(c);if(G.mfocus.length>2)G.mfocus.shift()}save();renderLeft()};
  d.appendChild(b);el.appendChild(d)}
}
// ---- Monster affixes ----
const MMODS={
 hasted:{n:'Hasted',ap:e=>{e.sp*=1.35}},
 armoured:{n:'Armoured',ap:e=>{e.hp*=1.5}},
 brutal:{n:'Brutal',ap:e=>{e.dmg*=1.4}},
 ember:{n:'Emberbound',el:'fire',d:'fire attacks, resists fire, bursts into flame on death'},
 rime:{n:'Rimebound',el:'cold',d:'cold attacks that chill you, resists cold'},
 storm:{n:'Stormbound',el:'light',d:'shocking attacks, sheds sparks, resists lightning'},
 vamp:{n:'Bloodgorged',d:'heals when it hurts you'},
 mend:{n:'Mending',d:'regenerates life'},
 blink:{n:'Blinking',d:'blinks to your side'},
 rally:{n:'Rallying',d:'nearby monsters move and attack faster'},
 warded:{n:'Warded',d:'takes 40% less damage above half life'},
};
const ENCOL={fire:'255,120,40',cold:'140,215,255',light:'235,240,255'};
function rollMMods(e,n,pool){pool=pool||Object.keys(MMODS);e.mods=e.mods||[];
 for(let i=0;i<n;i++){const o=pool.filter(k=>!e.mods.includes(k)&&!(MMODS[k].el&&e.ench));if(!o.length)break;const k=pick(o);e.mods.push(k);const m=MMODS[k];if(m.ap)m.ap(e);if(m.el){e.el=m.el;e.ench=m.el}}
 e.mod=e.mods.map(k=>MMODS[k].n).join(' · ')||null}
const hasMM=(e,k)=>!!(e.mods&&e.mods.includes(k));
function mmodTick(e,dt,d){
 if(!e.mods)return;
 if(e.ench&&Math.random()<.25){const c=e.ench==='fire'?pick(['#ff8a2a','#ffd23f']):e.ench==='cold'?pick(['#bfefff','#ffffff']):pick(['#ffffff','#d8e8ff']);fx.push({k:'p',x:e.x+rnd(-e.r,e.r),y:e.y+rnd(-e.r,e.r),z:rnd(5,40),vx:0,vy:0,vz:e.ench==='cold'?-15:50,t:.5,c})}
 if(hasMM(e,'mend')&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*.025*dt);
 if(!e.aggro||P.dead)return;
 if(hasMM(e,'storm')){e.spk=(e.spk==null?2:e.spk)-dt;if(e.spk<=0&&d<500){e.spk=3;sfx('zap');for(let i=0;i<4;i++){const a=Math.random()*6.28;eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,t:1.6,dmg:e.dmg*.5,k:'fire',el:'light',r:7,src:e})}}}
 if(hasMM(e,'blink')){e.blk=(e.blk==null?3:e.blk)-dt;if(e.blk<=0&&d>150&&d<650&&e.stun<=0){e.blk=4.5;const a=Math.random()*6.28,p=nearestFloor(P.x+Math.cos(a)*70,P.y+Math.sin(a)*70);for(let i=0;i<8;i++)fx.push({k:'p',x:e.x,y:e.y,z:20,vx:rnd(-90,90),vy:rnd(-90,90),vz:rnd(40,140),t:.45,c:'#c98aff'});e.x=p.x;e.y=p.y;e.atk=Math.max(e.atk,.5)}}
}
function mmodDeath(e){
 if(hasMM(e,'ember')){const x=e.x,y=e.y,r=95;fx.push({k:'ring',x,y,r,t:.9,T:.9,c:'#ff6a2a'});later(.9,()=>{fx.push({k:'slam',x,y,r,t:.5,T:.5,fire:1});sfx('boom');if(Math.hypot(P.x-x,P.y-y)<r+P.r&&P.inv<=0)hurtPlayer(e.dmg*1.6,null,'fire')})}
}
function mmodHurt(src,d){
 if(!src||!src.mods)return;
 if(hasMM(src,'rime')){if(!(P.chillT>0))addText(P.x,P.y,'Chilled','#a9e6ff',.6);P.chillT=2}
 if(hasMM(src,'storm')){if(!(P.shockT>0))addText(P.x,P.y,'Shocked','#e8f0ff',.6);P.shockT=2}
 if(hasMM(src,'vamp')&&!src.dead)src.hp=Math.min(src.max,src.hp+d*2);
}
