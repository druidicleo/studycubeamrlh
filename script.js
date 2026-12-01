// Panel images used by the 3D model.
const textures={
  "1": "assets/panel-01.png",
  "2": "assets/panel-02.png",
  "3": "assets/panel-03.png",
  "4": "assets/panel-04.png",
  "5": "assets/panel-05.png",
  "6": "assets/panel-06.png",
  "7": "assets/panel-07.png",
  "8": "assets/panel-08.png",
  "9": "assets/panel-09.png",
  "10": "assets/panel-10.png",
  "11": "assets/panel-11.png",
  "12": "assets/panel-12.png"
};
const images={};
const canvas=document.getElementById('canvas'), ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id), X=[1,0,0], Y=[0,1,0], Z=[0,0,1], I=[X,Y,Z];
const neg=a=>a.map(v=>-v),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/Math.hypot(...a));
const outer={'0,1':[Y,Z,1],'0,-1':[neg(Y),Z,4],'1,1':[neg(X),Z,2],'1,-1':[X,Z,5],'2,1':[X,Y,3],'2,-1':[X,neg(Y),6]};
const inner={'0,1':[Y,Z,8],'0,-1':[Y,neg(Z),11],'1,1':[neg(X),Z,9],'1,-1':[neg(X),neg(Z),12],'2,1':[X,Y,10],'2,-1':[neg(X),Y,7]};
const blocks=[];
for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){let signs=[x,y,z], c=mul(signs,.5),faces=[];for(let a=0;a<3;a++)for(const s of [-1,1]){const n=mul(I[a],s),[r,u,panel]=(signs[a]===s?outer:inner)[[a,s]],col=+(dot(c,r)>0),row=+(dot(c,u)<0),fc=add(c,mul(n,.495)); const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>add(add(fc,mul(r,i*.495)),mul(u,j*.495)));faces.push({n,corners,panel,row,col});}blocks.push({c,faces});}
const folds=[[1,1,[0,0,-1]],[0,-1,[0,0,-1]],[1,-1,[-1,0,0]]];
// EDIT WORDING HERE: titles, descriptions and status labels for each cube configuration.
const presets={ '-1':{cam:[1,-1,.78],up:Z,title:'Explore the outer faces',desc:'Rotate to see the introductory, drug action, genetics, laboratory and transmission panels.',status:'Closed cube'},0:{cam:[1,-.26,.17],up:Z,title:'Survival over time',desc:'Panels 8 + 11 demonstrate selection and regrowth during repeated antibiotic exposure.',status:'Panels 8 + 11'},1:{cam:[.26,1,.17],up:Z,title:'How bacteria resist',desc:'Panels 9 + 12 show reduced entry, efflux, drug inactivation and altered targets.',status:'Panels 9 + 12'},2:{cam:[.15,-.23,1],up:Y,title:'Stewardship & further learning',desc:'Explore antimicrobial stewardship and the QR code on panels 7 and 10.',status:'Panels 7 + 10'}};
let axis=-1,angle=0,zoom=1,cam=unit(presets[-1].cam),up=presets[-1].up,loaded=false, anim=0,auto=false, dragging=false, pointers=new Map();
const rotate=(v,u,a)=>add(add(mul(v,Math.cos(a)),mul(cross(u,v),Math.sin(a))),mul(u,dot(u,v)*(1-Math.cos(a))));
function orthonormal(){cam=unit(cam);up=unit(sub(up,mul(cam,dot(up,cam))));}
orthonormal();
function render(){if(!loaded)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const right=unit(cross(up,cam)),vert=unit(cross(cam,right));let polys=[];
for(const b of blocks){const folding=axis>=0&&b.c[axis]>0;let R=v=>v,T=v=>v;if(folding){const [ax,s,pivot]=folds[axis];R=v=>rotate(v,I[ax],s*angle);T=v=>add(R(sub(v,pivot)),pivot);}for(const f of b.faces){const n=R(f.n);if(dot(n,cam)<=.015)continue;const q=f.corners.map(T);const xy=q.map(v=>[dot(v,right),-dot(v,vert)]);polys.push({...f,n,xy,depth:q.reduce((s,v)=>s+dot(v,cam),0)/4});}}
if(!polys.length)return;let all=polys.flatMap(f=>f.xy),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)],mid=mul(add(lo,hi),.5);let scale=Math.min(w*.82/(hi[0]-lo[0]),h*.75/(hi[1]-lo[1]),Math.min(w,h)*.32)*zoom;let center=[w/2,h/2];const screen=q=>add(mul(sub(q,mid),scale),center);
ctx.save();ctx.fillStyle='rgba(42,66,48,.14)';ctx.filter='blur(16px)';ctx.beginPath();ctx.ellipse(w/2,Math.min(h-20,center[1]+(hi[1]-mid[1])*scale+13),Math.max(1,Math.min(w*.4,(hi[0]-lo[0])*scale*.43)),12,0,0,Math.PI*2);ctx.fill();ctx.restore();
for(const f of polys.sort((a,b)=>a.depth-b.depth)){let q=f.xy.map(screen),p=q[0],r=sub(q[1],p),v=sub(q[3],p);ctx.save();ctx.beginPath();ctx.moveTo(...q[0]);q.slice(1).forEach(x=>ctx.lineTo(...x));ctx.closePath();ctx.clip();ctx.transform(r[0],r[1],v[0],v[1],p[0],p[1]);const img=images[f.panel],s=img.width/2;ctx.drawImage(img,f.col*s,f.row*s,s,s,0,0,1,1);let shade=.18*(1-Math.max(0,dot(f.n,unit([.6,-.4,1.2]))));ctx.fillStyle=`rgba(20,35,26,${shade})`;ctx.fillRect(0,0,1,1);ctx.restore();ctx.strokeStyle='#314b3c';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(...q[0]);q.slice(1).forEach(x=>ctx.lineTo(...x));ctx.closePath();ctx.stroke();}}
function ui(){document.querySelectorAll('[data-view]').forEach(b=>{const on=+b.dataset.view===axis;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)});$('fold').disabled=axis<0;$('fold').value=Math.round(angle*180/Math.PI);$('angle').value=$('fold').value+'°';$('zoom').value=Math.round(zoom*100);$('zoomText').value=$('zoom').value+'%';$('status').textContent=presets[axis].status;$('viewTitle').textContent=presets[axis].title;$('viewDesc').textContent=presets[axis].desc;$('demo').textContent=auto?'Pause demo':'Play demo';}
function setView(a,opening=0){axis=a;angle=opening;cam=unit(presets[a].cam);up=presets[a].up;orthonormal();ui();render();}
function stop(){auto=false;anim++;ui();}
function tween(a,to,duration){const token=++anim,start=performance.now();const tick=t=>{if(token!==anim)return;const x=Math.min(1,(t-start)/duration),e=(1-Math.cos(x*Math.PI))/2;angle=a+(to-a)*e;ui();render();if(x<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{stop();const a=+b.dataset.view;setView(a);if(a>=0)tween(0,Math.PI,650);};
$('fold').oninput=()=>{const v=+$('fold').value;stop();angle=v*Math.PI/180;ui();render()};
function setZoom(v){zoom=Math.max(.5,Math.min(1.8,v));ui();render();}
$('zoom').oninput=()=>{const v=+$('zoom').value/100;setZoom(v)};
$('reset').onclick=()=>{stop();zoom=1;setView(-1);};
function orbit(dx,dy){cam=rotate(cam,up,-dx*.008);const right=unit(cross(up,cam));cam=rotate(cam,right,-dy*.008);up=rotate(up,right,-dy*.008);orthonormal();render();}
canvas.addEventListener('pointerdown',e=>{stop();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),cur=[e.clientX,e.clientY];if(pointers.size===2){const other=[...pointers].find(([id])=>id!==e.pointerId)[1];const oldD=Math.hypot(...sub(old,other)),newD=Math.hypot(...sub(cur,other));if(oldD>5)setZoom(zoom*newD/oldD);}else orbit(cur[0]-old[0],cur[1]-old[1]);pointers.set(e.pointerId,cur);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>pointers.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001));},{passive:false});
canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-22,0],ArrowRight:[22,0],ArrowUp:[0,-22],ArrowDown:[0,22]}[e.key];if(d){e.preventDefault();stop();orbit(...d);}});
let demoStart=0;
$('demo').onclick=()=>{if(auto){stop();return;}auto=true;zoom=1;demoStart=performance.now();const token=++anim;const tick=t=>{if(!auto||token!==anim)return;let elapsed=((t-demoStart)/1000)%19.2;if(elapsed<4.2){if(axis!==-1)setView(-1);const a=2*Math.PI*elapsed/4.2-Math.PI/4;cam=unit([Math.cos(a),Math.sin(a),.7]);up=Z;angle=0;orthonormal();}else{const stage=Math.floor((elapsed-4.2)/5),local=(elapsed-4.2)%5;if(axis!==stage)setView(stage);const x=local<1.2?local/1.2:local<3.8?1:(5-local)/1.2;angle=Math.PI*(1-Math.cos(Math.PI*x))/2;}ui();render();requestAnimationFrame(tick);};ui();requestAnimationFrame(tick);};
Promise.all(Object.entries(textures).map(([n,src])=>new Promise((resolve,reject)=>{let img=new Image();img.onload=()=>{images[n]=img;resolve()};img.onerror=reject;img.src=src;}))).then(()=>{loaded=true;ui();render();new ResizeObserver(render).observe(canvas.parentElement)}).catch(()=>{$('status').textContent='Artwork could not be loaded';});
