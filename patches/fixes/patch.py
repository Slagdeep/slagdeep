import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read();d=os.path.dirname(os.path.abspath(__file__))
js=open(os.path.join(d,'fix.js'),encoding='utf-8').read();css=open(os.path.join(d,'fix.css'),encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function sellItem' not in s,'already patched'
R("// ================= audio =================",js+"\n// ================= audio =================")
R("</style></head>",css+"</style></head>")
# 1 sell / offer confirmation + buy-back
R(" if(ui.left==='altar'&&G.god&&G.god.id){godOffer(i);return}\n if(ui.left==='vendor'){const p=Math.max(1,Math.round(itemPrice(it)/4));G.gold+=p;G.bag[i]=null;sfx('coin');hideTip();renderInv();save();return}",
  " if(ui.left==='altar'&&G.god&&G.god.id){if(it&&it.r>=2&&!cfmClick(i,'offer',ev,`Offer ${esc(it.name)} to ${esc(GODS[G.god.id].n)}? It will be destroyed.`))return;godOffer(i);return}\n if(ui.left==='vendor'){sellItem(i,ev);return}")
R("  el.appendChild(og);\n  const p=document.createElement('p');p.className='hint';p.textContent='Stock refreshes each time you return to town and improves as you reach deeper floors.';el.appendChild(p);",
  "  el.appendChild(og);buyBackRow(el);\n  const p=document.createElement('p');p.className='hint';p.textContent='Click an item in your bag to sell it. Rare, unique and set items ask first. Stock refreshes each time you return to town and improves as you reach deeper floors.';el.appendChild(p);")
# 3 bag above stats at small screens
R('<div id="eq"></div>\n<div id="stats"></div>\n<div id="cur"></div>\n<div style="display:flex;justify-content:flex-end;margin:2px 0 4px"><button type="button" id="bSort" style="font-size:12px;padding:2px 10px;min-height:0">Sort bag</button></div><div class="grid" id="bag"></div>\n<p class="hint" id="invhint"></p>',
  '<div id="eq"></div>\n<div style="display:flex;justify-content:flex-end;margin:2px 0 4px"><button type="button" id="bSort" style="font-size:12px;padding:2px 10px;min-height:0">Sort bag</button></div><div class="grid" id="bag"></div>\n<div id="cur"></div>\n<p class="hint" id="invhint"></p>\n<details class="stw" open><summary>Character stats</summary><div id="stats"></div></details>')
# 4 mage: free Evoke on left click for new characters; clearer Overcharge tag
R("function newSave(cls='warrior'){\n const _n=newSave0(cls);","function newSave(cls='warrior'){\n const _n=newSave0(cls);if(cls==='mage'){_n.bind.m1='main:basic';_n.bind.m2='main'}")
R("'Overcharge below 70% mana'","'Overcharge off (mana under 70%)'")
# 5 start screen text
R("$('bGo').textContent=G.fresh?'New character':","$('bGo').textContent=G.fresh?'Start':")
R("<p>Prototype v1. Descend","<p>Alpha build. Descend")
R("Move (switch to click-to-move with the Move button in the top bar)","Move (switch to click-to-move in Menu \u2192 Gameplay)")
# 6 rogue: Nightstalker 4-piece and Nhal's 2-star power upgrade Opportunist instead of copying it
R("if((G.cls==='rogue'||ST.fx.has('stalk'))&&P.opp>0){crit=true;P.opp=0;","if((G.cls==='rogue'||ST.fx.has('stalk'))&&P.opp>0){crit=true;if((P.oppN||1)>1)P.oppN--;else{P.opp=0;P.oppN=0}")
R("if((G.cls==='rogue'||ST.fx.has('stalk'))&&['dash','leap','lunge'].includes(sk.f))P.opp=2;","if((G.cls==='rogue'||ST.fx.has('stalk'))&&['dash','leap','lunge'].includes(sk.f)){const up=G.cls==='rogue'&&ST.fx.has('stalk');P.opp=up?4:2;P.oppN=up?2:1}")
R("[4,{},'stalk','After any dash, roll, leap or lunge, your next hit is a guaranteed critical strike']","[4,{},'stalk','After any dash, roll, leap or lunge, your next hit is a guaranteed critical strike. Rogues: Opportunist lasts 4 seconds and covers your next two hits']")
# 7 bench wording
R("head('Crafting Bench',`crafts at tier T${8-bt} \u00b7 ${G.rec.length} of ${RECIPES.length} recipes found`);","head('Crafting Bench',`crafts tier ${8-bt} lines (T1 is best) \u00b7 ${G.rec.length} of ${RECIPES.length} recipes found`);")
R("The bench crafts higher tiers as you reach deeper floors (up to T4).","The bench crafts better tiers as you reach deeper floors, up to T4. Lower tier numbers are stronger.")
# 8 renames (display names only; internal keys unchanged)
for a,b,n in [("n:'Static Field'","n:'Charged Ground'",1),("n:'Arcane Missiles'","n:'Hexbolts'",1),("Fan of Knives","Knife Volley",2),("Frost Nova","Rime Burst",2),
 ("Shadow Bolt","Gloom Bolt",1),("Cold Snap","Shatterfrost",1),("Battle Shout","War Bellow",2),("Shield Wall","Bulwark",2),("Ground Slam","Earthbreaker",4),
 ("Leap Slam","Skyfall",2),("Ice Spear","Rime Javelin",2),("spark:{n:'Spark'","spark:{n:'Sparkscatter'",1),("Firestorm","Cinderfall",1),("Shield Charge","Bulwark Rush",1),
 ("not:{n:'Spell Echo'","not:{n:'Second Utterance'",1),("Elementalist","Prism Adept",1),("{n:'Ruthless'","{n:'Unsparing'",1),("not:{n:'Precision'","not:{n:'Keen Eye'",1),
 ("Exalted Ember","Rising Ember",2),("exalt:'Exalted'","exalt:'Rising'",1),("Annulment Stone","Unmaking Stone",1),("Annulment","Unmaking",3),
 ("Divination Glass","Seer\\u2019s Glass",2),("divine:'Divination'","divine:'Seer\\u2019s'",1)]:
    R(a,b,n)
R("const VER='0.8.0-alpha'","const VER='0.8.1-alpha'")
R("window.__g={","window.__g={sellItem,BUYB,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
