import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'function reportIssue' not in s,'already patched'
JS=r"""
// ===== Report a problem -> GitHub issue =====
const ISSUE_URL='https://github.com/Slagdeep/slagdeep/issues/new';
function reportIssue(){const note=(ui.rpNote||'').trim();
 const first=(note.split('\n')[0]||'').slice(0,70);
 const title=(first||'Feedback')+' ('+VER+(G?', '+(G.cls||'')+' L'+G.lvl+(M&&M.kind==='dun'?', floor '+M.floor:''):'')+')';
 let rep=buildReport();if(rep.length>5500)rep=rep.slice(0,5500)+'\n…(cut)';
 const body='**What happened**\n'+(note||'(write here)')+'\n\n<details><summary>Game details (added automatically)</summary>\n\n```\n'+rep+'\n```\n</details>\n';
 window.open(ISSUE_URL+'?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body),'_blank','noopener')}
"""
R("// ================= audio =================",JS+"\n// ================= audio =================")
R("<p>Write what happened, then press Copy report and paste it to the developer. The report includes your build, floor, stats and any recent errors. It doesn't include anything outside the game.</p>",
  "<p>Write what happened, then press <b>Send on GitHub</b>. It opens a new issue with your note and the game details filled in, and you submit it there (you'll need a free GitHub account). No account? Press Copy report and send the text to the developer. The report includes your build, floor, stats and any recent errors, and nothing from outside the game.</p>")
R("${MB('rpCopy','Copy report','pri')}","${MB('rpGh','Send on GitHub','pri')}${MB('rpCopy','Copy report')}")
R(" on('rpCopy',async()=>{"," on('rpGh',()=>{reportIssue();$('rpMsg').textContent='Opened GitHub in a new tab.'});\n on('rpCopy',async()=>{")
R("Use <b>Report a problem</b> to send feedback.","Use <b>Report a problem</b> to send feedback on GitHub.")
R("const VER='0.8.4-alpha'","const VER='0.8.5-alpha'")
R("window.__g={","window.__g={reportIssue,")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
