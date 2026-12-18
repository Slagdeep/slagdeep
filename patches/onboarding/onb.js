// ===== Onboarding tips, goal, run stats, victory =====
const GOALF=25;
const TIPS={
 town:()=>`Move with <b>${KN('w')}${KN('a')}${KN('s')}${KN('d')}</b>. Walk to the <b>waypoint</b> and click it to go down to floor 1. The merchant, stash and crafting bench are here in town.`,
 fight:()=>`<b>Left click</b> attacks toward the cursor. Your other skills are on the right mouse button and <b>${KN('q')} ${KN(' ')} ${KN('e')} ${KN('r')} ${KN('f')}</b>. Red shapes on the ground are attacks about to land: step out of them.`,
 loot:()=>`You picked up an item. Press <b>${KN('i')}</b> to open your bag. <b>Every item grants a skill</b>: equip it, then click a slot on the skill bar to bind its skill. A green ▲ marks an upgrade.`,
 orb:()=>`Orbs are crafting currency. Open your bag (<b>${KN('i')}</b>), click an orb, then click an item to use it. Hover an orb to see what it does.`,
 level:()=>`Level up! Press <b>${KN('p')}</b> to spend your passive point. Big notables and keystones change how your class plays.`,
 flask:()=>`Low on life! Press <b>${KN('1')}</b> to drink a life flask (<b>${KN('2')}</b> for mana). Flasks refill as you kill.`,
 rare:()=>`A <b>rare</b> monster (gold ring) is near. The icons over its health bar are its mods: hover it to read them. Rares drop better loot.`,
 gods:()=>`A shrine to the gods is on this floor. Kneel at an altar to serve a god: it grants powerful Favor abilities. Press <b>${KN('g')}</b> to see your god.`,
 portal:()=>`Bag filling up? Press <b>${KN('t')}</b> to open a portal to town, sell or stash items, and step back through the portal to return.`,
 mastery:()=>`You gained a Mastery level. Kills train the Mastery of the item type that landed them. Press <b>${KN('k')}</b> to see bonuses and pick a focus.`,
 boss:()=>`Boss floor! The guardian waits in the great hall at the far end. Beat it to unlock the stairs and the next town.`,
 town2:()=>`A new town! Each town adds a specialist (runes, gambling, rare orbs, recipes). The waypoint can take you back to any town or floor you reached.`,
};
const KN=l=>esc(kName(kPhys(l)));
function tipShow(id){
 if(!G||G.fresh&&id!=='town'||!TIPS[id])return;G.tips=G.tips||{};if(G.tips[id]||(G.opts&&G.opts.tipsOff))return;G.tips[id]=1;
 ui.tipQ=ui.tipQ||[];if(!ui.tipQ.includes(id))ui.tipQ.push(id);if(!ui.tipCur)tipNext()}
function tipNext(){const b=$('tipbox');ui.tipCur=ui.tipQ&&ui.tipQ.shift();if(!ui.tipCur){b.hidden=true;return}
 b.innerHTML=`<div style="color:#e8b54a;font-weight:700;margin-bottom:4px">Tip</div><div>${TIPS[ui.tipCur]()}</div><div class="row" style="gap:6px;margin-top:8px"><button type="button" id="tipOk" class="pri">Got it</button><button type="button" id="tipOff">No more tips</button></div>`;
 b.hidden=false;$('tipOk').onclick=e=>{e.target.blur();tipNext();save()};$('tipOff').onclick=e=>{e.target.blur();G.opts.tipsOff=1;ui.tipQ=[];b.hidden=true;ui.tipCur=null;save()};
 clearTimeout(ui.tipT);ui.tipT=setTimeout(()=>{if(ui.tipCur)tipNext()},22000)}
function onbEnter(m){
 if(!G)return;
 if(m.kind==='town'){if(m.act>=1)tipShow('town2')}
 else{if(m.floor===1)tipShow('fight');if(m.floor===2)tipShow('gods');if(m.floor===3)tipShow('portal');if(m.floor%5===0&&!m.side)tipShow('boss')}
 goalLabel()}
let onbAcc=0;
function onbTick(dt){
 if(!G)return;G.st=G.st||{k:0,d:0,t:0,bk:0};G.st.t+=dt;onbAcc-=dt;if(onbAcc>0)return;onbAcc=.5;
 if(M&&M.kind==='dun'&&P&&!P.dead&&P.life<ST.life*.4)tipShow('flask');
 if(M&&M.kind==='dun'&&P&&enemies.some(e=>!e.dead&&e.rar===2&&!e.boss&&e.aggro&&dist(e,P)<450))tipShow('rare')}
function onbKill(e){
 if(!G)return;G.st=G.st||{k:0,d:0,t:0,bk:0};G.st.k++;
 if(e.boss){G.st.bk++;if(e.boss==='forge'&&!G.won){G.won=1;G.st.wonT=G.st.t;save();setTimeout(winShow,2600)}}}
const fmtT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+'h ':'')+m+'m'};
function goalLabel(){const v=$('ver');if(!v||!G)return;v.textContent='COOKED! v'+VER.replace('-alpha',' alpha')+' · '+(G.won?'Forge Heart defeated · endless depths':'Goal: defeat the Forge Heart on floor '+GOALF+' · deepest floor '+G.maxFloor)}
function introShow(){ui.introOpen=1;paused=true;const c=$('introC'),cl=CLASSES[G.cls];
 c.innerHTML=`<h2>The Forge Heart</h2><p>Under the lantern-town of Lanternrest, the old mines run down and down, and the deeper they go, the hotter they burn. Something at the bottom is waking: the <b style="color:#ff9a3d">Forge Heart</b>, on floor ${GOALF}.</p>
<p>Every fifth floor holds a guardian. Beat it to open the way to the next town: Cinderwatch, Saltmarsh Hollow, Gallowsgate and finally Emberfall, above the Heart itself.</p>
<p>You are a <b style="color:${cl.col}">${esc(cl.n)}</b>, and your signature mechanic is ${esc(cl.mech)}. Your power comes from your <b>items</b>: every one grants a skill.</p>
<p style="color:#a8957f">Tips will pop up the first time you meet each system. Press Esc any time for the menu, controls and the Report button.</p>
<div class="row"><button type="button" id="introGo" class="pri">Begin</button></div>`;
 $('intro').hidden=false;$('introGo').onclick=()=>{$('intro').hidden=true;ui.introOpen=0;paused=false;tipShow('town')}}
function winShow(){paused=true;const s=G.st||{},c=$('winC');
 let hof=[];try{hof=JSON.parse(localStorage.getItem('cooked-hof')||'[]')}catch(e){}hof.push({cls:G.cls,lvl:G.lvl,t:Math.round(s.t||0),d:s.d||0,at:Date.now(),v:VER});try{localStorage.setItem('cooked-hof',JSON.stringify(hof.slice(-20)))}catch(e){}
 c.innerHTML=`<h2>The Forge Heart is out</h2><p>The deep fires gutter and go cold. Emberfall will sleep tonight.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;margin:12px 0;color:#cdbca6"><span>Class</span><b>${esc(CLASSES[G.cls].n)}, level ${G.lvl}</b><span>Time played</span><b>${fmtT(s.t||0)}</b><span>Monsters slain</span><b>${s.k||0}</b><span>Bosses slain</span><b>${s.bk||0}</b><span>Deaths</span><b>${s.d||0}</b><span>Wins in this browser</span><b>${hof.length}</b></div>
<p>The mines go deeper. Keep descending for endless floors where the bosses return stronger, or start a new character.</p>
<p style="color:#a8957f">This is an alpha: please use Esc → Report a problem to say what you thought.</p>
<div class="row" style="gap:8px"><button type="button" id="winGo" class="pri">Keep descending</button><button type="button" id="winNew">New character</button></div>`;
 $('win').hidden=false;$('winGo').onclick=()=>{$('win').hidden=true;paused=false;goalLabel()};$('winNew').onclick=()=>{$('win').hidden=true;begin(true)}}
