import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(c,a[:90]);s=s.replace(a,b)
assert 'drawStairs(' not in s,'already patched'
# hover label: stairs drew their name twice (generic hover label + stairs label), so the text overlapped
R("if(hover&&hover.o===o||(o.k!=='stairs'&&o.k!=='crack')){","if(hover&&hover.o===o&&o.k!=='stairs'||(o.k!=='stairs'&&o.k!=='crack')){")
# stairs look: a stone-rimmed stairwell with steps going down into the dark
R("  ctx.save();iso(ctx);ctx.fillStyle='#0a0808';ctx.fillRect(o.x-40,o.y-40,80,80);for(let i=0;i<4;i++){ctx.fillStyle=`rgb(${60-i*12},${50-i*10},${44-i*9})`;ctx.fillRect(o.x-40+i*10,o.y-40,80-i*10,16)}ctx.strokeStyle=`rgba(255,200,90,${.5+Math.sin(t*3)*.3})`;ctx.lineWidth=3;ctx.strokeRect(o.x-40,o.y-40,80,80);ctx.restore();",
  "  drawStairs(o,s,t);")
JS=r"""
// ===== Stairs: a stone-rimmed stairwell with steps going down into the dark =====
function drawStairs(o,s,t){const x0=o.x-40,y0=o.y-40,S=80,hv=hover&&hover.o===o;
 const vc=(o.var&&VAR[o.var]&&VAR[o.var].col)||'#e8b54a';
 const q=(x,y,d)=>{const p=toS(x,y);return [p.x,p.y+d]};
 const poly=(pts,f)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fillStyle=f;ctx.fill()};
 // rim (flat stone frame on the floor)
 const R=10;poly([q(x0-R,y0-R,0),q(x0+S+R,y0-R,0),q(x0+S+R,y0+S+R,0),q(x0-R,y0+S+R,0)],'#14100d');
 poly([q(x0-R+2,y0-R+2,0),q(x0+S+R-2,y0-R+2,0),q(x0+S+R-2,y0+S+R-2,0),q(x0-R+2,y0+S+R-2,0)],'#74685a');
 poly([q(x0-R+2,y0-R+2,0),q(x0+S+R-2,y0-R+2,0),q(x0+S,y0,0),q(x0,y0,0)],'#8a7c6a');
 // look down the opening
 ctx.save();const op=[q(x0,y0,0),q(x0+S,y0,0),q(x0+S,y0+S,0),q(x0,y0+S,0)];
 ctx.beginPath();ctx.moveTo(op[0][0],op[0][1]);for(const p of op.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.clip();
 poly(op.map(p=>[p[0],p[1]+60]).concat([]),'#050404');ctx.fillStyle='#050404';ctx.fillRect(Math.min(...op.map(p=>p[0]))-2,Math.min(...op.map(p=>p[1]))-2,200,200);
 // far walls of the shaft
 poly([q(x0,y0,0),q(x0+S,y0,0),q(x0+S,y0,40),q(x0,y0,40)],'#2b231d');
 poly([q(x0,y0,0),q(x0,y0+S,0),q(x0,y0+S,40),q(x0,y0,40)],'#211b16');
 // steps descending toward +x, each lower and darker
 const N=5,w=S/N,dz=8;
 for(let i=0;i<N;i++){const k=1-i/N,d0=i*dz,d1=(i+1)*dz,xa=x0+i*w,xb=xa+w;
  poly([q(xa,y0,d0),q(xa,y0+S,d0),q(xa,y0+S,d1),q(xa,y0,d1)],`rgb(${Math.round(20+50*k)},${Math.round(16+42*k)},${Math.round(13+34*k)})`);
  poly([q(xa,y0,d1),q(xb,y0,d1),q(xb,y0+S,d1),q(xa,y0+S,d1)],`rgb(${Math.round(34+100*k)},${Math.round(28+84*k)},${Math.round(22+66*k)})`);
  poly([q(xa,y0,d1),q(xa+2,y0,d1),q(xa+2,y0+S,d1),q(xa,y0+S,d1)],`rgba(255,230,190,${.25*k})`)}
 // warm glow rising from below
 const gl=.22+Math.sin(t*2.2)*.07+(hv?.18:0),c0=q(x0+S,y0+S/2,N*dz);const g=ctx.createRadialGradient(c0[0],c0[1],2,c0[0],c0[1],60);g.addColorStop(0,`rgba(255,140,50,${gl})`);g.addColorStop(1,'rgba(255,140,50,0)');ctx.fillStyle=g;ctx.fillRect(c0[0]-70,c0[1]-70,140,140);
 ctx.restore();
 // outline on hover, or in the floor variant's colour
 if(hv||o.var&&o.var!=='plain'){ctx.save();ctx.strokeStyle=hv?'#ffe6a0':vc;ctx.globalAlpha=hv?.95:.5+Math.sin(t*3)*.2;ctx.lineWidth=hv?2.5:2;const r=[q(x0-R,y0-R,0),q(x0+S+R,y0-R,0),q(x0+S+R,y0+S+R,0),q(x0-R,y0+S+R,0)];ctx.beginPath();ctx.moveTo(r[0][0],r[0][1]);for(const p of r.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.stroke();ctx.restore()}
 // small down arrow over the stairwell
 const ay=s.y-34+Math.sin(t*2.5)*3;ctx.save();ctx.fillStyle=o.locked?'#8a3a2a':vc;ctx.globalAlpha=o.locked?.55:.9;ctx.strokeStyle='#120c08';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(s.x-6,ay-7);ctx.lineTo(s.x+6,ay-7);ctx.lineTo(s.x+6,ay);ctx.lineTo(s.x+11,ay);ctx.lineTo(s.x,ay+10);ctx.lineTo(s.x-11,ay);ctx.lineTo(s.x-6,ay);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
"""
R("// ================= audio =================",JS+"\n// ================= audio =================")
R("const VER='0.8.6-alpha'","const VER='0.8.7-alpha'")
open(dst,'w',encoding='utf-8').write(s);print('patched',len(s))
