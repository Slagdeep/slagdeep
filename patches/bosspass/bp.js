// ===== Boss pass: boss mods, mini-bosses, intense boss music, hero weapon carry =====
// bosses roll monster mods: always one element, more with depth
function bossMods(e,f){e.mods=[];e.ench=null;e.el=null;
 rollMMods(e,1,e.boss==='forge'?['ember']:['ember','rime','storm']);
 const extra=f>=20?2:f>=10?1:0;if(extra)rollMMods(e,extra,['hasted','brutal','vamp','warded']);
 e.max=e.hp}
// mini-bosses: a named champion with escorts on the middle floor of each act
const MBN1=['Gristle','Murkwen','Old Scab','Hollowmaw','Vexa','Kettlejaw','Ashgut','Brinebone','Ilsa Coldhand','Rattlewick','Ollo','Grue','Sallow Tom','Mother Thrum','Cinderjaw','Pale Odric'];
const MBN2={skeleton:'the Unburied',zombie:'the Bloated',hound:'the Packlord',archer:'the Sure-Shot',cultist:'the Ember Tongue',spider:'the Weaver of Nooses',bloat:'the Swollen',imp:'the Cackler',brute:'the Wallbreaker',slime:'the Ever-Splitting',witch:'the Frost Crone',wraith:'the Unquiet',weaver:'the Bone Shepherd',golem:'the Smouldering'};
const isMiniF=f=>f%5===3;
function spawnMini(m,f){if(!m.rooms||m.rooms.length<3)return;const st=m.start;
 const rs=m.rooms.filter(r=>r!==m.bossRoom).map(r=>({r,d:Math.hypot((r.cx+.5)*T-st.x,(r.cy+.5)*T-st.y)})).sort((a,b)=>b.d-a.d);const r=(rs[Math.min(1,rs.length-1)]||rs[0]).r;
 const pool=actTypes(f).filter(t=>t!=='bloat');const t=pick(pool);const p=nearestFloor((r.cx+.5)*T,(r.cy+.5)*T);
 spawnEnemy(t,p.x,p.y,2,f);const e=enemies[enemies.length-1];
 e.mini=1;e.name=pick(MBN1)+' '+(MBN2[t]||'the Dread');e.r*=1.3;e.hp=EN.boss.hp*enHp(f)*BAL.bossHp*.35;e.dmg*=1.2;e.sp*=1.04;
 e.mods=[];e.ench=null;e.el=EN[t].el||null;rollMMods(e,1,['ember','rime','storm']);rollMMods(e,f>=8?2:1,['hasted','brutal','vamp','warded','armoured','mend','blink']);e.max=e.hp;
 for(let i=0;i<3;i++){const q=nearestFloor(p.x+rnd(-80,80),p.y+rnd(-80,80));spawnEnemy(t,q.x,q.y,i?0:1,f)}
 m.mini={name:e.name}}
function miniDrop(e){const il=e.f*2+3;dropItem(e.x,e.y,makeItem(il,2));if(Math.random()<.35)dropItem(e.x,e.y,makeItem(il,2));if(Math.random()<.08*vm('iq'))dropItem(e.x,e.y,makeUnique(il));dropOrb(e.x,e.y);dropOrb(e.x,e.y);
 G.gold+=Math.round(40+e.f*25);updGold();banner={s:e.name+' falls',sub:'A champion\u2019s hoard spills out',t:2.5};sfx('level')}
// hero weapon carry: weapon rests low unless attacking, casting, or just after
function heroCarry(sa){sa=Math.atan2(Math.sin(sa),Math.cos(sa));const now=performance.now()/1000,act=!!(P.swing||P.wind>0||P.post>0||P.castT>0||P.busy>0||P.dashT>0&&P.leap);
 if(act)P._lastAct=now;const want=act||now-(P._lastAct||0)<.45?1:0,dt=Math.min(.05,now-(P._ct||now));P._ct=now;
 P._eng=(P._eng??0)+(want-(P._eng??0))*Math.min(1,dt*(want?30:4));
 const main=G.eq.main,c=main?main.c:'fist',rest=c==='wand'?.75:c==='book'?.55:c==='dagger'?1.15:1.05;
 return aeLerp(rest,sa,P._eng)}
