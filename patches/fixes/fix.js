// ===== Review fixes: sell/offer confirmation, buy-back =====
const BUYB=[];
function cfmClick(i,k,ev,msg){const now=Date.now(),c=ui.cf;if(c&&c.i===i&&c.k===k&&c.it===G.bag[i]&&now-c.t<3000){ui.cf=null;return true}
 ui.cf={i,k,t:now,it:G.bag[i]};showTip(`<b>${msg}</b><div class="aq">Click it again within 3 seconds to confirm.</div>`,ev);return false}
function sellItem(i,ev){const it=G.bag[i];if(!it)return;const p=Math.max(1,Math.round(itemPrice(it)/4));
 if(it.r>=2&&!cfmClick(i,'sell',ev,`Sell ${esc(it.name)} for ${p} gold?`))return;
 G.gold+=p;G.bag[i]=null;BUYB.unshift({it,p});if(BUYB.length>10)BUYB.pop();sfx('coin');hideTip();renderInv();renderLeft();save()}
function buyBackRow(el){if(!BUYB.length)return;const h=document.createElement('div');h.className='qhd';h.textContent='Buy back (items you sold this visit)';el.appendChild(h);
 const g=document.createElement('div');g.className='grid';
 BUYB.forEach((b,i)=>g.appendChild(slotEl(b.it,b.p+'g',()=>{if(G.gold<b.p){showTip('<b>Not enough gold.</b>',{clientX:innerWidth/2,clientY:120});return}const j=G.bag.indexOf(null);if(j<0){showTip('<b>Your bag is full.</b>',{clientX:innerWidth/2,clientY:120});return}G.gold-=b.p;G.bag[j]=b.it;BUYB.splice(i,1);sfx('coin');hideTip();renderInv();renderLeft();save()},null,{buy:1})));
 el.appendChild(g)}
