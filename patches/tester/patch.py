import sys,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tester.js'),encoding='utf-8').read()
assert 'const MONACT=' in s,'apply monsters patch first'
assert 'const VER=' not in s,'already patched'
def R(a,b,cnt=1):
    global s
    n=s.count(a);assert n==cnt,(n,a[:90]);s=s.replace(a,b)
R("// ================= audio =================",js+"\n// ================= audio =================")
R("connect(AC.destination)","connect(AC.master||AC.destination)",2)
R("AC=new (window.AudioContext||window.webkitAudioContext)();","AC=new (window.AudioContext||window.webkitAudioContext)();AC.master=AC.createGain();AC.master.connect(AC.destination);volApply();")
R("try{const s=JSON.parse(localStorage.getItem('cooked-v3'));if(s&&s.v===3)g=s}catch(e){}","try{const s=JSON.parse(localStorage.getItem('cooked-v3'));if(s&&s.v===3)g=s}catch(e){try{localStorage.setItem('cooked-v3-broken',localStorage.getItem('cooked-v3'))}catch(_){}}")
R(" if(!g.cur)g.cur={};"," try{sanitizeSave(g)}catch(e){ERRLOG.push('sanitize: '+e.message)}try{const raw=localStorage.getItem('cooked-v3');if(raw)localStorage.setItem('cooked-v3-bak',raw)}catch(e){}\n if(!g.cur)g.cur={};")
R("const BL=b=>b==='w'&&G&&G.opts.wasd?'Spc':BINDLBL0[b];","const BL=b=>{if(b[0]==='m')return BINDLBL0[b];const l=b==='w'&&G&&G.opts.wasd?' ':b,n=kName(kPhys(l));return n==='Space'?'Spc':n.length>3?n.slice(0,3):n};")
R("addEventListener('keydown',e=>{\n const k=e.key.toLowerCase();\n if(!running)return;",
  "addEventListener('keydown',e=>{\n if(ui.kbWait){e.preventDefault();const p0=e.key.toLowerCase();if(p0!=='escape')kSet(ui.kbWait,p0);ui.kbWait=null;menuRender();return}\n if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;\n if(!$('menu').hidden){if(e.key==='Escape')menuClose();return}\n const k=kLogical(e.key.toLowerCase());if(!k)return;\n if(!running)return;")
R("if(!P.dead)paused=!paused;return}","if(!P.dead)menuOpen();return}")
R("addEventListener('keyup',e=>{const k=e.key.toLowerCase();","addEventListener('keyup',e=>{const k=kLogical(e.key.toLowerCase());")
R('<div class="ov" id="dead" hidden>','<div id="ver" style="position:fixed;left:6px;bottom:2px;font-size:11px;opacity:.45;pointer-events:none;z-index:5">COOKED! v0.5 alpha</div>\n<div class="ov" id="dead" hidden>')
R('<button id="bSnd" ','<button id="bSnd" style="display:none" ')
R('<button id="bRestart" type="button">','<button id="bMenu" type="button" style="white-space:nowrap">Menu</button><button id="bRestart" type="button">')
R('<div class="ov" id="dead" hidden>','<div class="ov" id="menu" hidden><div class="card" id="menuC" style="max-width:660px;max-height:92vh;overflow:auto"></div></div>\n<div class="ov" id="dead" hidden>')
R("$('bInv').onclick=e=>{","$('bMenu').onclick=e=>{e.target.blur();if(!running)return;if($('menu').hidden)menuOpen();else menuClose()};\n$('bInv').onclick=e=>{")
R("window.__g={EAI,","window.__g={menuOpen,menuClose,buildReport,saveString,loadSaveText,sanitizeSave,kSet,kLogical,get ERRLOG(){return ERRLOG},EAI,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
