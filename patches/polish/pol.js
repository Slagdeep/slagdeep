// ===== Polish pass (review top list) =====
// skill bar: mana cost shown on each slot, uses the same cost steps as casting
function barCost(b){const sk=bindSkill(b);if(!sk)return 0;const it=srcItem(b);let c=sk.cost||0;
 if(it&&sk.id===it.sk)c=Math.round(c*(1+.04*(effLvl(it)-1)));
 if(it&&it.c==='book'&&MT.book&&mastL('book')>=5)c=Math.round(c*.85);
 if(hasU('cheap'))c=Math.round(c*.7);
 if(sk.kind==='spell'&&!isMoveSk(sk)&&ST.fx.has('arcFree'))c=Math.round(c*.6);
 return godCost({...sk,cost:c})}
const isMoveSk=sk=>sk&&sk.f==='dash'&&!sk.m;
// sets: each act has its own set; its boss always drops a piece of it
const ACTSET=['iron','ash','frost','night','storm','arcane'];
const actSetKey=f=>{const k=ACTSET.filter(x=>SETS[x]);return k[Math.floor((Math.max(1,f)-1)/5)%k.length]};
// floor names per act, and a unique name for the last floor
const ACTFN=[['Sunken Crypt','Bone Vaults','Rotting Undercroft','Gloom Catacombs','The Ossuary Gate'],
 ['Ashen Halls','Ember Depths','Cinder Galleries','Soot Warrens','The Kiln of Ash'],
 ['Drowned Cellars','Brine Grottos','Silt Tunnels','Tidewrack Halls','The Flooded Nave'],
 ['Hollow Mines','Gibbet Shafts','Pale Galleries','The Chainworks','The Gallows Pit'],
 ['Slag Runs','Bellows Halls','Anvil Deep','The Molten Stair','The Heart Forge']];
function floorName(f){if(f===GOALF)return 'The Heart Forge';const a=Math.floor((f-1)/5),n=ACTFN[a%5][(f-1)%5];return a>=5?n+' (depth '+(Math.floor(a/5)+1)+')':n}
const bagFull=()=>showTip('<b>Your bag is full.</b>',{clientX:innerWidth/2,clientY:120});
// deep-floor speed: crowded screens redraw each enemy sprite every 2nd or 3rd frame and reuse it in between
let PFR=0,SPRK=1;
function sprFrame(){PFR++;let c=0;for(const e of enemies){if(e.dead)continue;const s=toS(e.x,e.y);if(s.x>-60&&s.x<W+60&&s.y>-90&&s.y<H+60)c++}
 SPRK=PXS>=3?(c>40?3:c>14?2:1):(c>60?2:1)}
function pxSpriteE(e,sz){
 const now=performance.now()/1000,c=e._sc;
 const fresh=SPRK<=1||!c||c.sz!==sz||e.dead||e.boss||e.mini||e.flash>.05||(e.hitT&&now-e.hitT<.45)||e.wind>0||e.fuse>0||e.casting>0||
  ((PFR+(e._sid||(e._sid=1+(Math.random()*997|0))))%SPRK===0);
 if(fresh){pxSprite(e.x,e.y,()=>drawEnemy(e),sz,{_cap:e});return}
 const s=toS(e.x,e.y),ox=Math.round(s.x*ZM/PXS),oy=Math.round(s.y*ZM/PXS);
 pbctx.save();pbctx.setTransform(1,0,0,1,0,0);pbctx.globalAlpha=1;pbctx.drawImage(c.cv,0,0,c.SW,c.SH,ox-c.ax,oy-c.ay,c.SW,c.SH);pbctx.restore()}
function sprCap(e,SW,SH,ax,ay,sz){let c=e._sc;if(!c||c.SW!==SW){const cv=document.createElement('canvas');cv.width=SW;cv.height=SH;c=e._sc={cv,g:cv.getContext('2d'),SW,SH}}
 c.ax=ax;c.ay=ay;c.sz=sz;c.g.clearRect(0,0,SW,SH);c.g.drawImage(sprC,0,0,SW,SH,0,0,SW,SH)}
