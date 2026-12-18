// ===== Tester tools: menu, key rebinding, volume, report, version, save safety =====
const VER='0.5.0-alpha',VERDATE='2026-12-18';
const ERRLOG=[];
addEventListener('error',e=>{ERRLOG.push((e.message||'error')+' @'+(e.lineno||'?')+':'+(e.colno||'?'));if(ERRLOG.length>20)ERRLOG.shift()});
addEventListener('unhandledrejection',e=>{ERRLOG.push('promise: '+String(e.reason&&e.reason.message||e.reason));if(ERRLOG.length>20)ERRLOG.shift()});
// ---- key rebinding (logical key -> physical key) ----
const KACT=[['w','Move up (WASD) / skill W (click mode)'],['a','Move left'],['s','Move down'],['d','Move right'],[' ','Skill W (WASD mode)'],['q','Skill Q'],['e','Skill E'],['r','Skill R'],['f','Skill F'],
 ['1','Life flask'],['2','Mana flask'],['t','Town portal'],['i','Inventory'],['p','Passives'],['g','Gods'],['k','Mastery'],['m','Big map']];
let KB={};try{KB=JSON.parse(localStorage.getItem('cooked-keys')||'{}')||{}}catch(e){KB={}}
const kPhys=l=>KB[l]||l;
let KREV={};const KSET=new Set(KACT.map(a=>a[0]));
function kRebuild(){KREV={};for(const[l]of KACT)KREV[kPhys(l)]=l}
const kLogical=k=>k in KREV?KREV[k]:KSET.has(k)?'':k;
kRebuild();
const kName=p=>p===' '?'Space':p.length===1?p.toUpperCase():p[0].toUpperCase()+p.slice(1);
function kSet(l,p){const cur=kPhys(l);for(const[o]of KACT)if(o!==l&&kPhys(o)===p){KB[o]=cur}KB[l]=p;for(const k in KB)if(KB[k]===k)delete KB[k];try{localStorage.setItem('cooked-keys',JSON.stringify(KB))}catch(e){}kRebuild();if(G)renderBar()}
// ---- volume ----
let VOL=80;try{const v=localStorage.getItem('cooked-vol');if(v!=null)VOL=clamp(+v,0,100)}catch(e){}
function volApply(){if(AC&&AC.master)AC.master.gain.value=VOL/100}
// ---- save safety ----
function sanitizeItem(it){
 if(!it||typeof it!=='object')return null;
 const bs=baseBy(it.b);if(!bs||!CLS[it.c])return null;
 if(!SK[it.sk]){const pool=bs.sk||(bs.two&&CLS[it.c].sk2)||CLS[it.c].sk;it.sk=pool[0]}
 for(const a of['aug','aug2'])if(it[a]&&!AUG[it[a]])delete it[a];
 if(it.brand&&!BRANDS[it.brand])delete it.brand;
 it.runes=(it.runes||[]).filter(r=>RUNES[r]);
 if(it.u&&!UQ[it.u]){delete it.u;delete it.ud;it.r=2}
 if(it.set&&!SETS[it.set]){delete it.set;it.r=2}
 it.mods=(it.mods||[]).filter(m=>m&&MODBY[m.k]);
 if(!it.imp||!it.imp.k)it.imp={k:bs.imp.k,v:bs.imp.v};
 return it}
function sanitizeSave(g){
 let fixed=0;const fx2=(arr)=>{for(let i=0;i<arr.length;i++){if(arr[i]==null)continue;const o=arr[i],n=sanitizeItem(o);if(n!==o||!n)fixed++;arr[i]=n}};
 for(const sl of SLOTS){if(g.eq[sl]){const n=sanitizeItem(g.eq[sl]);if(!n){fixed++;delete g.eq[sl]}else g.eq[sl]=n}}
 if(Array.isArray(g.bag))fx2(g.bag);if(Array.isArray(g.stash))fx2(g.stash);
 if(Array.isArray(g.tree))g.tree=g.tree.filter(id=>id===0||TREE.N[id]);
 for(const k in g.cur)if(!ORBS[k])delete g.cur[k];
 if(g.runes)for(const k in g.runes)if(!RUNES[k])delete g.runes[k];
 if(g.bind)for(const b in g.bind){const v=g.bind[b];if(v&&v.startsWith('god:')&&typeof GODSK!=='undefined'&&!GODSK[v.slice(4)])g.bind[b]=null}
 g.sv=1;return fixed}
// ---- menu ----
let menuTab='main';
function menuOpen(tab){menuTab=tab||'main';paused=true;const m=$('menu');m.hidden=false;menuRender()}
function menuClose(){$('menu').hidden=true;if(running&&P&&!P.dead)paused=false}
const MB=(id,t,cls)=>`<button type="button" id="${id}"${cls?` class="${cls}"`:''}>${t}</button>`;
function menuRender(){
 const c=$('menuC');let h='';
 const tabs=[['main','Menu'],['keys','Controls'],['help','How to play'],['report','Report a problem'],['save','Save']];
 h+=`<div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:12px">${tabs.map(([k,n])=>`<button type="button" data-mt="${k}"${menuTab===k?' class="pri"':''}>${n}</button>`).join('')}</div>`;
 if(menuTab==='main'){
  h+=`<h2>Paused</h2><p>COOKED! ${VER} (${VERDATE}). Thanks for testing! Use <b>Report a problem</b> to send feedback.</p>`;
  h+=`<p>Sound volume: <b id="volV">${VOL}%</b><br><input id="vol" type="range" min="0" max="100" step="5" value="${VOL}" style="width:100%;accent-color:#e8b54a"></p>`;
  h+=`<div class="row" style="gap:8px">${MB('mResume','Resume (Esc)','pri')}</div>`;
 }else if(menuTab==='keys'){
  h+=`<h2>Controls</h2><p>Click a key to change it, then press the new key. Esc cancels. Mouse buttons M1 to M3 are fixed. Bindings are saved in this browser.</p><div style="display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;max-height:50vh;overflow:auto">`;
  for(const[l,n]of KACT)h+=`<span>${esc(n)}</span><button type="button" data-kb="${esc(l)}" style="min-width:90px">${ui.kbWait===l?'Press a key…':esc(kName(kPhys(l)))}</button>`;
  h+=`</div><div class="row" style="margin-top:10px">${MB('kReset','Reset to defaults')}</div>`;
 }else if(menuTab==='help'){
  const K=l=>`<b>${esc(kName(kPhys(l)))}</b>`;
  h+=`<h2>How to play</h2><div style="max-height:56vh;overflow:auto;color:#cdbca6;line-height:1.5">
<p><b>Move</b> with ${K('w')}${K('a')}${K('s')}${K('d')} (or switch to click-to-move in the header). <b>Skills</b> are on the mouse buttons and ${K('q')} ${K(' ')} ${K('e')} ${K('r')} ${K('f')}. Click a slot on the skill bar to choose what goes there.</p>
<p><b>Items are your skills.</b> Every weapon, shield, helmet, boot, ring and amulet grants a skill. Weapons also give a free basic attack. Better items raise the skill's level, add augments, rune slots and Brands that change how hits behave.</p>
<p><b>Flasks</b>: ${K('1')} life, ${K('2')} mana. They refill as you kill. <b>Town portal</b>: ${K('t')}. <b>Inventory</b>: ${K('i')}. <b>Passives</b>: ${K('p')}. <b>Gods</b>: ${K('g')}. <b>Mastery</b>: ${K('k')}. <b>Map</b>: ${K('m')}. Zoom with the mouse wheel.</p>
<p><b>Crafting</b>: orbs drop from monsters. Open your inventory, click an orb, then click an item. The town bench adds crafted lines and sockets runes.</p>
<p><b>Monsters</b> with gold rings are rare, blue are magic. The icons over their health bar are their mods; hover a monster to read them. Red areas on the ground are attacks about to land: step out.</p>
<p><b>Acts</b>: every 5th floor has a boss, and beating it opens the next town. Waypoints let you return to any floor you reached.</p></div>`;
 }else if(menuTab==='report'){
  h+=`<h2>Report a problem</h2><p>Write what happened, then press Copy report and paste it to the developer. The report includes your build, floor, stats and any recent errors. It doesn't include anything outside the game.</p>
<textarea id="rpNote" rows="4" style="width:100%;font:inherit;font-size:16px;background:#14100d;color:#eee;border:1px solid #4a3a2c;padding:6px" placeholder="What happened? What did you expect?">${esc(ui.rpNote||'')}</textarea>
<div class="row" style="gap:8px;margin:8px 0">${MB('rpCopy','Copy report','pri')}<span id="rpMsg" style="color:#7de07d"></span></div>
<textarea id="rpText" rows="8" readonly style="width:100%;font:12px monospace;background:#0c0a08;color:#cdbca6;border:1px solid #3a2f26;padding:6px">${esc(buildReport())}</textarea>`;
 }else if(menuTab==='save'){
  h+=`<h2>Save</h2><p>The game saves on its own in this browser. Copy your save to move it to another browser or to send it along with a report.</p>
<div class="row" style="gap:8px;margin-bottom:8px">${MB('svCopy','Copy save','pri')}${MB('svBak','Restore previous save')}<span id="svMsg" style="color:#7de07d"></span></div>
<textarea id="svIn" rows="4" style="width:100%;font:12px monospace;background:#14100d;color:#eee;border:1px solid #4a3a2c;padding:6px" placeholder="Paste a save here"></textarea>
<div class="row" style="margin-top:8px">${MB('svLoad','Load pasted save')}</div>`;
 }
 c.innerHTML=h;
 c.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{ui.kbWait=null;menuTab=b.dataset.mt;menuRender()});
 const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
 on('mResume',menuClose);
 const vol=$('vol');if(vol)vol.oninput=()=>{VOL=+vol.value;$('volV').textContent=VOL+'%';volApply();try{localStorage.setItem('cooked-vol',VOL)}catch(e){}sound=VOL>0;const bs=$('bSnd');if(bs)bs.textContent=sound?'Sound on':'Sound off'};
 c.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{ui.kbWait=b.dataset.kb;menuRender()});
 on('kReset',()=>{KB={};try{localStorage.removeItem('cooked-keys')}catch(e){}kRebuild();if(G)renderBar();menuRender()});
 const note=$('rpNote');if(note)note.oninput=()=>{ui.rpNote=note.value;$('rpText').value=buildReport()};
 on('rpCopy',async()=>{const t=buildReport();$('rpText').value=t;try{await navigator.clipboard.writeText(t);$('rpMsg').textContent='Copied.'}catch(e){$('rpText').select();$('rpMsg').textContent='Copy blocked here: select the text below and copy it.'}});
 on('svCopy',async()=>{const t=saveString();try{await navigator.clipboard.writeText(t);$('svMsg').textContent='Save copied.'}catch(e){$('svIn').value=t;$('svIn').select();$('svMsg').textContent='Copy blocked here: the save is in the box below.'}});
 on('svBak',()=>{let s=null;try{s=localStorage.getItem('cooked-v3-bak')}catch(e){}if(!s){$('svMsg').textContent='No previous save found.';return}loadSaveText(s,'svMsg')});
 on('svLoad',()=>loadSaveText($('svIn').value.trim(),'svMsg'));
}
function saveString(){save();return 'COOKED1:'+btoa(unescape(encodeURIComponent(JSON.stringify(G,(k,v)=>k==='_mq'||k==='_mqv'?undefined:v))))}
function loadSaveText(t,msg){
 let d=null;try{const raw=t.startsWith('COOKED1:')?decodeURIComponent(escape(atob(t.slice(8)))):t;d=JSON.parse(raw)}catch(e){}
 if(!d||d.v!==3||!d.eq){$(msg).textContent='That doesn\u2019t look like a COOKED! save.';$(msg).style.color='#ff8a7a';return}
 try{const old=JSON.stringify(G);localStorage.setItem('cooked-v3-bak',old)}catch(e){}
 sanitizeSave(d);G=d;dunCache=null;P=null;ST=calc();enterMap(genTown());recalc();P.life=ST.life;P.mana=ST.mana;P.ward=ST.ward;save();renderInv();renderBar();updGold();lfLabel();
 $('bMove').textContent='Move: '+(G.opts.wasd?'WASD':'Click');menuClose()}
function buildReport(){
 const L=[];L.push('COOKED! report · '+VER+' ('+VERDATE+')');L.push('Time: '+new Date().toString());L.push('Browser: '+navigator.userAgent);
 try{
  if(G){L.push('Class: '+(G.cls||'none')+' · level '+G.lvl+' · gold '+G.gold+' · deepest floor '+G.maxFloor);
   L.push('Where: '+(M?(M.kind==='town'?'town':'floor '+M.floor+(M.var?' ('+M.var+')':'')):'menu')+(P&&P.dead?' · dead':''));
   if(G.god&&G.god.id)L.push('God: '+G.god.id+' · favor '+Math.round(G.god.fav));
   L.push('Gear:');for(const sl of SLOTS){const it=G.eq[sl];if(!it)continue;L.push('  '+sl+': '+it.name+' ['+it.b+', '+(RNAME[it.r]||it.r)+', ilvl '+it.ilvl+'] '+(SK[it.sk]?SK[it.sk].n:it.sk)+' L'+effLvl(it)+(it.aug?' +'+AUG[it.aug].n:'')+(it.brand?' brand '+BRANDS[it.brand].n:'')+(it.u?' (unique)':'')+(it.set?' (set)':''))}
   if(ST){const t=topDps();L.push('Stats: life '+ST.life+' mana '+ST.mana+' armour '+ST.armour+' evasion '+ST.ev+' ward '+ST.ward+' block '+ST.block+'% res F/C/L '+ST.fres+'/'+ST.cres+'/'+ST.lres+' · top DPS '+Math.round(t.d)+' ('+t.n+')')}
   L.push('Passives: '+(G.tree.length-1)+' · Mastery: '+Object.keys(MT).map(c=>MT[c]+' '+mastL(c)).join(', '));
   L.push('Binds: '+BINDS.map(b=>b+'='+(G.bind[b]||'-')).join(' '));
  }
 }catch(e){L.push('(report error: '+e.message+')')}
 L.push('Recent errors: '+(ERRLOG.length?'\n  '+ERRLOG.join('\n  '):'none'));
 L.push('Note: '+(ui.rpNote||''));
 return L.join('\n')}
