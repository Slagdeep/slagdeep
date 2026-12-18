// ===== HUD + menu redesign (option A: slim strip, sidebar menu) =====
const HICO={
 inv:'<path d="M5 8h12l-1 11H6z"/><path d="M8 8V5h6v3"/>',
 tree:'<circle cx="11" cy="4" r="2.5"/><circle cx="5" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M10 6l-4 9M12 6l4 9M7.5 17h7"/>',
 god:'<path d="M4 19h14M6 19V9l5-5 5 5v10M9 19v-6h4v6"/>',
 mast:'<path d="M4 18L15 7M13 4h5v5M4 14l4 4M3 19l2-2"/>',
 menu:'<path d="M3 5h16M3 11h16M3 17h16"/>'};
const hSvg=(k,sz=22)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${HICO[k]}</svg>`;
const HCOIN='<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><rect x="3" y="3" width="12" height="12" fill="#e8b04a" stroke="#7a5a1e" stroke-width="2"/></svg>';
function hudKeys(){for(const[id,ic,l,n]of[['bInv','inv','i','Inventory'],['bTree','tree','p','Passives'],['bGod','god','g','Gods'],['bMast','mast','k','Mastery']]){const b=$(id);if(!b)continue;let kn=l.toUpperCase();try{kn=kName(kPhys(l))}catch(e){}
 b.className='hib';b.innerHTML=hSvg(ic)+`<span class="hk">${esc(kn)}</span>`;b.title=n+' ('+kn+')';b.setAttribute('aria-label',n+' ('+kn+')')}
 const m=$('bMenu');if(m){m.className='hmenu';m.innerHTML=hSvg('menu',18)+'<span>Menu</span>';m.title='Menu (Esc)'}}
function hudArea(m){const a=$('area'),s=$('hsub'),p=$('hpips');if(!a||!m)return;
 const goal=G&&G.won?'Forge Heart defeated · endless depths':'Forge Heart on floor '+GOALF;
 if(m.kind==='town'){a.textContent=m.townName;s.textContent='Town · Act '+(m.act+1)+' · '+goal;p.innerHTML='';return}
 const f=m.floor||1,act=Math.floor((f-1)/5),pos=(f-1)%5;a.textContent='Floor '+f+' · '+m.name;s.textContent='Act '+(act+1)+' · '+goal;
 let h='';for(let i=0;i<5;i++)h+=`<i class="${i<pos?'d':i===pos?'c':''}${i===4?' b':''}"></i>`;p.innerHTML=h;p.title='Floor '+(pos+1)+' of 5 in this act. The last one has the boss.'}
// ---- menu layout ----
const MNAV=[['resume','Resume'],['main','Settings'],['play','Gameplay'],['keys','Controls'],['save','Save and profile'],['help','How to play'],['report','Report a problem']];
let rsMenuT=0;
const mSeg=(id,opts,cur)=>`<div class="mseg" id="${id}" role="group">${opts.map((o,i)=>`<button type="button" data-i="${i}"${i===cur?' class="on" aria-pressed="true"':' aria-pressed="false"'}>${o}</button>`).join('')}</div>`;
const mTog=(id,on)=>`<button type="button" class="mtog${on?' on':''}" id="${id}" role="switch" aria-checked="${on?'true':'false'}"><i></i></button>`;
const mRow=(label,ctl,note)=>`<div class="mrow"><span>${label}${note?`<small>${note}</small>`:''}</span>${ctl}</div>`;
function menuLayout(c){hudKeys();
 const tabRow=c.querySelector('.row [data-mt]');if(tabRow)tabRow.parentNode.remove();
 const body=document.createElement('div');body.className='mbody';while(c.firstChild)body.appendChild(c.firstChild);
 const nav=document.createElement('nav');nav.className='mnav';
 nav.innerHTML=`<div class="mtitle">Paused</div>`+MNAV.map(([k,n])=>k==='resume'?`<button type="button" id="mnResume">${n}</button>`:`<button type="button" data-mt="${k}"${menuTab===k?' class="on" aria-current="page"':''}>${n}</button>`).join('')+
  `<div class="mgrow"></div><button type="button" id="mnRestart" class="mdanger">${Date.now()-rsMenuT<3000?'Click again: new character':'Restart character…'}</button><div class="mver">v${esc(VER.replace('-alpha',' alpha'))} · ${esc(VERDATE)}</div>`;
 c.appendChild(nav);c.appendChild(body);
 if(menuTab==='main'){
  body.innerHTML=`<h2>Settings</h2><div class="mhd">Audio</div>`+
   mRow('Sound',`<div class="mrng"><input id="vol" type="range" min="0" max="100" step="5" value="${VOL}" aria-label="Sound volume"><b id="volV">${VOL}%</b></div>`)+
   mRow('Music',`<div class="mrng"><input id="mvol" type="range" min="0" max="100" step="5" value="${MVOL}" aria-label="Music volume"><b id="mvolV">${MVOL}%</b></div>`)+
   `<div class="mhd">Display</div>`+
   mRow('Graphics',mSeg('gfxSeg',['Auto','Full lighting','Performance'],['auto','quality','perf'].indexOf(GFX)),`Now: ${FASTL?'performance':'full'} lighting, about ${Math.round(PF.fpsE)} FPS`)+
   mRow('Show FPS',mTog('fpsTog',G&&G.opts&&G.opts.fps))+
   mRow('Zoom',`<span class="mval">Mouse wheel or − / =</span>`);
  const vol=$('vol');vol.oninput=()=>{VOL=+vol.value;$('volV').textContent=VOL+'%';volApply();try{localStorage.setItem('cooked-vol',VOL)}catch(e){}sound=VOL>0};
  const mv=$('mvol');mv.oninput=()=>{MVOL=+mv.value;$('mvolV').textContent=MVOL+'%';try{localStorage.setItem('cooked-mvol',MVOL)}catch(e){}};
  segBind('gfxSeg',i=>{GFX=['auto','quality','perf'][i];setPerf(GFX==='perf');PF.slow=0;try{localStorage.setItem('cooked-gfx',GFX)}catch(e){}});
  togBind('fpsTog',v=>{if(G){G.opts.fps=v?1:0;save()}});
 }else if(menuTab==='play'){
  const o=(G&&G.opts)||{};
  body.innerHTML=`<h2>Gameplay</h2><div class="mhd">Movement</div>`+
   mRow('Move with',mSeg('mvSeg',['WASD','Click'],o.wasd===false?1:0),'Dodges follow WASD; skills aim at the mouse')+
   `<div class="mhd">Loot</div>`+
   mRow('Show on the ground',mSeg('lfSeg',['All','Hide normal','Upgrades + rares'],o.lf||0),'Hold Alt to show everything')+
   `<div class="mhd">Help</div>`+
   mRow('First-time tips',mTog('tipTog',!o.tipsOff))+
   mRow('Seen tips',`<button type="button" id="tipReset" class="msmall">Show them again</button>`);
  segBind('mvSeg',i=>{if(!G)return;G.opts.wasd=i===0;$('bMove').textContent='Move: '+(G.opts.wasd?'WASD':'Click');renderBar();save()});
  segBind('lfSeg',i=>{if(!G)return;G.opts.lf=i;lfLabel();save()});
  togBind('tipTog',v=>{if(G){G.opts.tipsOff=v?0:1;save()}});
  const tr=$('tipReset');tr.onclick=()=>{if(G){G.tips={};G.opts.tipsOff=0;save();tr.textContent='Done';menuRender()}};
 }
 if(menuTab==='save'){const h=body.querySelector('h2');if(h)h.textContent='Save and profile'}
 const r=$('mnResume');if(r)r.onclick=menuClose;
 const rs=$('mnRestart');if(rs)rs.onclick=()=>{if(Date.now()-rsMenuT<3000){rsMenuT=0;menuClose();const b=$('bRestart');rsT=Date.now();b.click();return}rsMenuT=Date.now();menuRender();setTimeout(()=>{if(!$('menu').hidden&&Date.now()-rsMenuT>=2900)menuRender()},3000)};
}
function segBind(id,fn){const g=$(id);if(!g)return;g.querySelectorAll('button').forEach(b=>b.onclick=()=>{g.querySelectorAll('button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');fn(+b.dataset.i);b.blur()})}
function togBind(id,fn){const t=$(id);if(!t)return;t.onclick=()=>{const v=!t.classList.contains('on');t.classList.toggle('on',v);t.setAttribute('aria-checked',v?'true':'false');fn(v);t.blur()}}
