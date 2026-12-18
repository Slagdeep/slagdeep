// ===== Quest letters: waypoint markers, board badges, HUD letters =====
const QLET='ABCDEFGH';
function qLetters(){const Q=qState(),used=new Set(Q.act.map(q=>q.L).filter(Boolean));for(const q of Q.act)if(!q.L){const l=[...QLET].find(c=>!used.has(c))||'?';q.L=l;used.add(l)}return Q.act}
// floor a quest points at: {f, deeper} or null
function qWhere(q){if(q.st==='done')return null;if(q.t==='deliver')return null;if(q.t==='escort')return{f:q.st==='fail'?q.f:q.cur,deeper:false};
 return{f:q.f,deeper:['cull','side','path','elite'].includes(q.t)}}
const qCol=q=>q.st==='done'?'#7de07d':q.st==='fail'?'#ff7a6a':q.story!=null?'#f2c75c':'#8fd0ff';
function qBadge(q){qLetters();return `<span class="qlet${q.story!=null?' st':''}" title="Quest ${q.L}">${q.L}</span>`}
function qOnFloor(f){return qLetters().filter(q=>{const w=qWhere(q);return w&&(w.f===f)})}
function wpMark(b,f){const qs=qOnFloor(f);if(!qs.length)return;const w=document.createElement('span');w.className='wpq';
 w.innerHTML=qs.map(q=>`<span class="qlet${q.story!=null?' st':''}">${q.L}${qWhere(q).deeper?'+':''}</span>`).join('');b.appendChild(w);
 b.title=(b.title?b.title+'\n':'')+qs.map(q=>q.L+': '+q.n).join('\n');b.classList.add('hasq')}
function wpExtra(g,el){const Q=qLetters();
 const far=[...new Set(Q.map(qWhere).filter(w=>w&&w.f>G.maxFloor).map(w=>w.f))].sort((a,b)=>a-b);
 for(const f of far){const b=document.createElement('button');b.type='button';b.disabled=true;b.textContent='Floor '+f+' (not reached)';wpMark(b,f);g.appendChild(b)}
 const act=Q.filter(q=>q.st!=='done'||true);if(!act.length)return;
 const L=document.createElement('div');L.className='wpleg';
 L.innerHTML='<div class="qhd">Your quests</div>'+act.map(q=>{const w=qWhere(q);const where=q.st==='done'?'complete: claim at a quest board':!w?'any floor':'floor '+w.f+(w.deeper?' or deeper':'');return `<div class="wpl">${qBadge(q)}<span>${esc(q.n)}</span><small>${where}</small></div>`}).join('');
 el.appendChild(L)}
function drawQuestHud(y){const Q=G.q;if(!Q||!Q.act.length)return;qLetters();ctx.textAlign='left';const here=M&&M.kind==='dun'?M.floor:-1;
 for(const q of Q.act){const w=qWhere(q),onIt=w&&(w.deeper?here>=w.f:here===w.f);
  const t=(q.st==='done'?'\u2713 ':q.st==='fail'?'\u2717 ':'')+q.n+((q.t==='cull'||q.t==='elite')&&q.st==='act'?` (${q.have}/${q.need})`:q.t==='escort'&&q.st==='act'?` (now floor ${q.cur})`:'')+(onIt?'  \u2190 this floor':'');
  ctx.font='600 12.5px "CookedPx"';const tw=ctx.measureText(t).width,w2=tw+38;
  ctx.fillStyle=onIt?'rgba(40,30,10,.8)':'rgba(0,0,0,.6)';ctx.fillRect(12,y,w2,20);if(onIt){ctx.strokeStyle='#e8b04a';ctx.lineWidth=1;ctx.strokeRect(12.5,y+.5,w2-1,19)}
  ctx.fillStyle=qCol(q);ctx.fillRect(14,y+2,18,16);ctx.fillStyle='#120e0a';ctx.font='700 13px "CookedPx"';ctx.textAlign='center';ctx.fillText(q.L,23,y+14.5);ctx.textAlign='left';
  ctx.font='600 12.5px "CookedPx"';ctx.fillStyle=q.st==='done'?'#7de07d':q.st==='fail'?'#ff7a6a':onIt?'#ffe6a8':'#e8c890';ctx.fillText(t,38,y+14.5);y+=23}}
// god favour widget: name under the medallion
function godHudName(x,y){const g=G.god;if(!g||!g.id)return;const D=GODS[g.id];ctx.font='600 12px "CookedPx"';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.6)';const t=D.n+' \u00b7 favour';const w=ctx.measureText(t).width+10;ctx.fillRect(x-w/2,y-55,w,16);ctx.fillStyle=D.col;ctx.fillText(t,x,y-43)}
