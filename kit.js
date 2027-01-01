// The shapes, models and people of The Streets, taken from the card game so both games look the same.
// Build things between make() calls: at() places, box/ball/tube draw, use() lays in one of the packed models.
const KIT=(()=>{
// Drawing only: a small 3D town of rounded blocks. Tile c,r sits at x=c, z=-r, and y is up. One tile is one unit wide.
const X=THREE3,now=()=>performance.now()/1000,INK='#14151b';
const hx=h=>h.length===4?'#'+[...h.slice(1)].map(k=>k+k).join(''):h,lin=h=>[1,3,5].map(i=>{const v=parseInt(hx(h).slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const mix=(h,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hx(h).slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
const rnd=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296,pick=(r,l)=>l[r()*l.length|0];
// ---- shapes. Everything drawn between part() calls is gathered into one mesh per material. A colour may start with
// "g" for neon that glows, or "l" for windows that light up at night.
let P=null,M=new X.Matrix4(),AO=0,HAZE=0,LOW=false; // LOW: plainer blocks for the faraway town
const V=new X.Vector3,N=new X.Vector3,HZ=lin('#5d564e');
const chan=()=>({p:[],n:[],c:[],i:[],t:[]});
function vert(k,x,y,z,a,b,c,col,u=0,v=0){V.set(x,y,z).applyMatrix4(M);N.set(a,b,c).transformDirection(M);const q=P[k];let f=AO&&k==='m'?.46+.54*Math.min(1,Math.max(0,(V.y-AO+1)/.5)):1;const o=HAZE&&k==='m'?col.map((w,i)=>w*(1-HAZE)+HZ[i]*HAZE):col;q.p.push(V.x,V.y,V.z);q.n.push(N.x,N.y,N.z);q.c.push(o[0]*f,o[1]*f,o[2]*f);q.t.push(u,v);return q.p.length/3-1}
function tri(k,a,b,c){const q=P[k],p=q.p,n=q.n,ux=p[b*3]-p[a*3],uy=p[b*3+1]-p[a*3+1],uz=p[b*3+2]-p[a*3+2],vx=p[c*3]-p[a*3],vy=p[c*3+1]-p[a*3+1],vz=p[c*3+2]-p[a*3+2];
  const d=(uy*vz-uz*vy)*(n[a*3]+n[b*3]+n[c*3])+(uz*vx-ux*vz)*(n[a*3+1]+n[b*3+1]+n[c*3+1])+(ux*vy-uy*vx)*(n[a*3+2]+n[b*3+2]+n[c*3+2]);d<0?q.i.push(a,c,b):q.i.push(a,b,c)}
let GR=0;const G5=rnd(77),worn=q=>{if(!GR)return q;const L=.24*q[0]+.68*q[1]+.08*q[2],k=GR;return q.map((v,i)=>(v+(L-v)*.42*k)*(1-.42*k)*[1.05,1,.9][i])};
const col=c=>c[0]==='g'?['g',lin(c.slice(1))]:c[0]==='l'?['l',[1,1,1]]:['m',worn(lin(c))];
const at=(x,y,z,f,ry=0,rx=0,rz=0,s=1)=>{const o=M;M=o.clone().multiply(new X.Matrix4().compose(new X.Vector3(x,y,z),new X.Quaternion().setFromEuler(new X.Euler(rx,ry,rz,'YXZ')),new X.Vector3(s,s,s)));f();M=o};
// Block with soft edges: standing on y, centred on x and z.
function box(x,y,z,w,h,d,c,b=.03){const[k,q]=col(c);w/=2;h/=2;d/=2;
  if(LOW&&Math.max(w,h,d)<.47){for(const[a,b2,f]of[[1,0,0],[0,1,0],[0,0,1]])for(const s of[-1,1]){const u=a?[0,1,0]:[1,0,0],v=f?[0,1,0]:[0,0,1],e=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>vert(k,x+w*(a*s+u[0]*i+v[0]*j),y+h+h*(b2*s+u[1]*i+v[1]*j),z+d*(f*s+u[2]*i+v[2]*j),a*s,b2*s,f*s,q));tri(k,e[0],e[1],e[2]);tri(k,e[0],e[2],e[3])}return}
 b=Math.min(b,w*.9,h*.9,d*.9);y+=h;const id={};
  for(const i of[-1,1])for(const j of[-1,1])for(const l of[-1,1]){id[i+','+j+','+l]=[vert(k,x+i*w,y+j*(h-b),z+l*(d-b),i,0,0,q),vert(k,x+i*(w-b),y+j*h,z+l*(d-b),0,j,0,q),vert(k,x+i*(w-b),y+j*(h-b),z+l*d,0,0,l,q)]}
  const g=(i,j,l,a)=>id[i+','+j+','+l][a],Q=(a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d)};
  for(const s of[-1,1]){Q(g(s,-1,-1,0),g(s,1,-1,0),g(s,1,1,0),g(s,-1,1,0));Q(g(-1,s,-1,1),g(1,s,-1,1),g(1,s,1,1),g(-1,s,1,1));Q(g(-1,-1,s,2),g(1,-1,s,2),g(1,1,s,2),g(-1,1,s,2));
    for(const t of[-1,1]){Q(g(s,t,-1,0),g(s,t,1,0),g(s,t,1,1),g(s,t,-1,1));Q(g(s,-1,t,0),g(s,1,t,0),g(s,1,t,2),g(s,-1,t,2));Q(g(-1,s,t,1),g(1,s,t,1),g(1,s,t,2),g(-1,s,t,2));for(const u of[-1,1])tri(k,g(s,t,u,0),g(s,t,u,1),g(s,t,u,2))}}}
// Ball, or a squarer pebble when e is below 1. Centred on x,y,z.
function ball(x,y,z,a,b,c,co,e=1,n=12,m=8){if(LOW){n=Math.min(n,8);m=Math.min(m,5)}const[k,q]=col(co),s=(v,p)=>Math.sign(v)*Math.abs(v)**p,G=[];for(let i=0;i<=m;i++){const f=Math.PI*(i/m-.5);for(let j=0;j<=n;j++){const t=2*Math.PI*j/n,u=[Math.cos(f)*Math.sin(t),Math.sin(f),Math.cos(f)*Math.cos(t)];
    const p=[s(Math.cos(f),e)*s(Math.sin(t),e),s(Math.sin(f),e),s(Math.cos(f),e)*s(Math.cos(t),e)],r=2-e,w=[s(Math.cos(f),r)*s(Math.sin(t),r)/a,s(Math.sin(f),r)/b,s(Math.cos(f),r)*s(Math.cos(t),r)/c],l=Math.hypot(...w)||1;G.push(vert(k,x+p[0]*a,y+p[1]*b,z+p[2]*c,w[0]/l,w[1]/l,w[2]/l,q))}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const o=i*(n+1)+j;if(i)tri(k,G[o],G[o+1],G[o+n+2]);if(i<m-1)tri(k,G[o],G[o+n+2],G[o+n+1])}}
// Upright tube or cone: radius a at the bottom, b at the top.
function tube(x,y,z,a,b,h,c,n=12){const[k,q]=col(c),A=[],B=[],C=[],D=[],sl=(a-b)/h,l=Math.hypot(1,sl);for(let j=0;j<=n;j++){const t=2*Math.PI*j/n,u=Math.sin(t),w=Math.cos(t);A.push(vert(k,x+u*a,y,z+w*a,u/l,sl/l,w/l,q));B.push(vert(k,x+u*b,y+h,z+w*b,u/l,sl/l,w/l,q));C.push(vert(k,x+u*a,y,z+w*a,0,-1,0,q));D.push(vert(k,x+u*b,y+h,z+w*b,0,1,0,q))}
  for(let j=0;j<n;j++){tri(k,A[j],A[j+1],B[j+1]);tri(k,A[j],B[j+1],B[j]);if(j>0&&j<n-1){tri(k,C[0],C[j],C[j+1]);if(b>0)tri(k,D[0],D[j],D[j+1])}}}
// Ring facing the viewer.
function ring(x,y,z,R,r,c,n=18,m=7,arc=1,st=0){const[k,q]=col(c),G=[];for(let i=0;i<=n;i++){const t=st+2*Math.PI*arc*i/n;for(let j=0;j<=m;j++){const f=2*Math.PI*j/m,u=Math.cos(t),v=Math.sin(t),w=Math.cos(f);G.push(vert(k,x+u*(R+r*w),y+v*(R+r*w),z+r*Math.sin(f),u*w,v*w,Math.sin(f),q))}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const o=i*(m+1)+j;tri(k,G[o],G[o+1],G[o+m+2]);tri(k,G[o],G[o+m+2],G[o+m+1])}}
// A picture from the sign sheet, facing front.
function quad(x,y,z,w,h,s){const q=[1,1,1],a=[[-1,-1,s.u0,s.v0],[1,-1,s.u1,s.v0],[1,1,s.u1,s.v1],[-1,1,s.u0,s.v1]].map(([i,j,u,v])=>vert('s',x+i*w/2,y+j*h/2,z,0,0,1,q,u,v));tri('s',a[0],a[1],a[2]);tri('s',a[0],a[2],a[3])}
// Thick picture cut from a flat outline (points around it), facing front.
function plate3(pts,z,d,c){const[k,q]=col(c),A=pts.map(p=>vert(k,p[0],p[1],z+d/2,0,0,1,q)),B=pts.map(p=>vert(k,p[0],p[1],z-d/2,0,0,-1,q)),mx=pts.reduce((a,p)=>a+p[0],0)/pts.length,my=pts.reduce((a,p)=>a+p[1],0)/pts.length,a=vert(k,mx,my,z+d/2,0,0,1,q),b=vert(k,mx,my,z-d/2,0,0,-1,q);
  pts.forEach((p,i)=>{const j=(i+1)%pts.length,o=pts[j];tri(k,a,A[i],A[j]);tri(k,b,B[i],B[j]);let u=o[1]-p[1],v=p[0]-o[0];if(u*(p[0]-mx)+v*(p[1]-my)<0){u=-u;v=-v}const l=Math.hypot(u,v)||1,e=[[p,d/2],[o,d/2],[o,-d/2],[p,-d/2]].map(([w,s])=>vert(k,w[0],w[1],z+s,u/l,v/l,0,q));tri(k,e[0],e[1],e[2]);tri(k,e[0],e[2],e[3])})}
// ---- signs: one sheet of lettering for the whole town
const SHEET=document.createElement('canvas');SHEET.width=1024;SHEET.height=1024;let sy=0,sx=0;const signs={};
function lettering(t,c,bg='#17141c'){const id=t+c+bg;if(signs[id])return signs[id];const w=t.length*27+40;if(sx+w>1024){sx=0;sy+=76}const s={t,c,bg,w,x:sx,y:sy,u0:sx/1024,u1:(sx+w)/1024,v0:1-(sy+74)/1024,v1:1-sy/1024,r:w/74};paintSign(s);sx+=w+4;return signs[id]=s}
function paintSign({t,c,bg,w,x,y}){const g=SHEET.getContext('2d');g.save();g.translate(x,y);g.clearRect(0,0,w,74);g.fillStyle=bg;g.beginPath();g.roundRect(3,3,w-6,68,6);g.fill();g.lineWidth=5;g.strokeStyle=c;g.stroke();g.font='700 54px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.shadowColor=c;g.shadowBlur=10;g.fillText(t,w/2,40,w-36);g.restore()}
const reletter=()=>{Object.values(signs).forEach(paintSign);if(MAT)MAT.s.map.needsUpdate=true};
const board=(t,c,x,y,z,h,bg)=>{const s=lettering(t,c,bg),w=h*s.r;box(x,y,z-.03,w,h,.05,mix(c,.55),.02);quad(x,y+h/2,z+.002,w,h,s)};
// ---- materials, shared by the whole town
let MAT;const mats=()=>{const t=new X.CanvasTexture(SHEET);t.colorSpace=X.SRGBColorSpace;t.anisotropy=4;return{m:new X.MeshLambertMaterial({vertexColors:true}),g:new X.MeshBasicMaterial({vertexColors:true}),l:new X.MeshBasicMaterial({color:'#9fd4ee'}),s:new X.MeshBasicMaterial({map:t,transparent:true})}};
function make(f,ao=0,haze=0){MAT??=mats();const o=P,oa=AO,oh=HAZE,om=M;P={m:chan(),g:chan(),l:chan(),s:chan()};AO=ao;HAZE=haze;M=new X.Matrix4;f();const G=new X.Group;for(const k in P){const q=P[k];if(!q.i.length)continue;const b=new X.BufferGeometry;b.setAttribute('position',new X.BufferAttribute(new Float32Array(q.p),3));b.setAttribute('normal',new X.BufferAttribute(new Float32Array(q.n),3));if(k!=='s'&&k!=='l')b.setAttribute('color',new X.BufferAttribute(new Float32Array(q.c),3));if(k==='s')b.setAttribute('uv',new X.BufferAttribute(new Float32Array(q.t),2));b.setIndex(q.i);const h=new X.Mesh(b,MAT[k]);h.userData.k=k;h.castShadow=k==='m';h.receiveShadow=k==='m';G.add(h)}P=o;AO=oa;HAZE=oh;M=om;return G}
// ---- Rachid's own models, unpacked once from the packed block. use(name) lays one of them into the piece being made, wherever at() has put it.
const RAW=(()=>{const s=atob(PACK.b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a})(),PALET=PACK.col.split(' '),PART={},PLACES={};{let o=0;for(const[n,v,i,a,b,lo,s]of PACK.m){PLACES[n]=[v,i,o,o+a,o+a+b,lo,s];o+=a+b}}
const CREWC=[['#b0242a','#6a1619'],['#cf9422','#7c5914'],['#7e8791','#4d5259'],['#7a4fa8','#4a2f68'],['#d9d2c2','#8f8a7e']];
function part(n){return PART[n]??=(()=>{const[v,i,a,b,c,lo,s]=PLACES[n],V8=new Uint8Array(v*12),I8=new Uint8Array(i*4);MESHOPT.decodeVertexBuffer(V8,v,12,RAW.subarray(a,b));MESHOPT.decodeIndexBuffer(I8,i,4,RAW.subarray(b,c));const u=new Uint16Array(V8.buffer),t=new Int8Array(V8.buffer),p=new Float32Array(v*3),q=new Float32Array(v*3),k=new Uint16Array(v);
  for(let j=0;j<v;j++){for(let m=0;m<3;m++)p[j*3+m]=u[j*6+m]*s+lo[m],q[j*3+m]=t[j*12+8+m]/124;k[j]=u[j*6+3]}return{p,q,k,i:new Uint32Array(I8.buffer)}})()}
// o: crew 0 or 1. paint: a function that turns one colour into another. wear: how much of the town's dust it takes, 0 to 1.
const TINT={};function use(n,o=0,paint=null,wear=0){const m=part(n),id=o+'/'+(paint?.name||'')+'/'+wear,C=TINT[id]??=PALET.map(h=>{const g=h[0]==='g',x=h.slice(g?1:0);let c=x==='A'?CREWC[o][0]:x==='B'?CREWC[o][1]:'#'+x;if(paint)c=paint(c);let q=lin(c);if(wear&&!g){const L=.24*q[0]+.68*q[1]+.08*q[2];q=q.map((v,i)=>(v+(L-v)*.3*wear)*(1-.2*wear))}return[g?'g':'m',q]});
  const at=new Int32Array(m.k.length).fill(-1),flip=M.determinant()<0,L=AO?1:0;for(let j=0;j<at.length;j++){const[k,c]=C[m.k[j]],q=P[k];V.fromArray(m.p,j*3).applyMatrix4(M);N.fromArray(m.q,j*3).transformDirection(M);const f=L&&k==='m'?.62+.38*Math.min(1,Math.max(0,(V.y-AO+1)/.35)):1;q.p.push(V.x,V.y,V.z);q.n.push(N.x,N.y,N.z);q.c.push(c[0]*f,c[1]*f,c[2]*f);q.t.push(0,0);at[j]=q.p.length/3-1}
  for(let j=0;j<m.i.length;j+=3){const a=m.i[j],q=P[C[m.k[a]][0]].i;flip?q.push(at[a],at[m.i[j+2]],at[m.i[j+1]]):q.push(at[a],at[m.i[j+1]],at[m.i[j+2]])}}

// ---- the five people Rachid drew: ten stiff parts on a small skeleton, posed and then baked into one piece.
const JN='Body Head ArmR HandR ArmL HandL LegR FootR LegL FootL'.split(' '),JP=[-1,0,0,2,0,4,-1,6,-1,8],DRAWN=new Set(Object.keys(PACK.piv));let HI=false,AIM=false,SEAT=false,STEP=0; // SEAT: leaning out of a car, so no legs

const lod=n=>HI&&PLACES[n+' hi']?n+' hi':n,limb=(n,j)=>(HI?n+' hi':n)+'~'+j,goldGun=function goldGun(h){const q=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),l=Math.min(1,.38+1.05*(.3*q[0]+.6*q[1]+.1*q[2]));return'#'+[255*l,205*l,60*l].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')};
const gunModel=(n,up)=>use(lod('gun '+n),0,up?goldGun:null),BIG=()=>HI?1:1.4; // on the map a gun is drawn larger, so it reads from above
const REST={ArmR:[4,0,-11],ArmL:[4,0,11],HandR:[14,0,0],HandL:[14,0,0]},POSES={
 stand:{},carry:{ArmR:[12,0,-8],HandR:[52,0,0]},rifle:{ArmR:[4,-8,-10],HandR:[42,-14,0],ArmL:[32,34,0],HandL:[30,10,0]},
 fold:{ArmR:[34,-26,-8],HandR:[78,-58,0],ArmL:[40,26,8],HandL:[74,58,0],Head:[-5,0,0],Body:[-3,0,0]},count:{ArmL:[30,22,6],HandL:[78,0,0],ArmR:[30,-22,-6],HandR:[80,-14,0],Head:[10,0,0]},
 aim:{LegL:[26,0,0],FootR:[-26,0,0],FootL:[-26,0,0],Body:[5,8,0],Head:[-3,-6,0],ArmR:[84,-16,0],HandR:[5,0,0],ArmL:[80,30,0],HandL:[10,12,0],hips:[0,-.006,0]},
 aimRifle:{LegL:[26,0,0],FootR:[-26,0,0],FootL:[-26,0,0],Body:[5,14,0],Head:[-3,-12,0],ArmR:[48,-10,-12],HandR:[40,-4,0],ArmL:[80,36,0],HandL:[10,6,0],hips:[0,-.006,0]},
 aimTwin:{LegL:[26,0,0],FootR:[-26,0,0],FootL:[-26,0,0],Body:[5,0,0],Head:[-3,0,0],ArmR:[84,-3,-5],HandR:[5,0,0],ArmL:[84,3,5],HandL:[5,0,0],hips:[0,-.006,0]},
 kneel:{LegR:[114,0,-10],FootR:[-114,0,0],LegL:[-10,0,0],FootL:[-80,0,0],Body:[20,0,0],Head:[-9,8,0],ArmR:[24,-6,-4],HandR:[40,0,0],ArmL:[-16,0,12],HandL:[8,0,0],hips:[0,-.15,-.07]}};
// How far out a body's surface is from a point, going one way: for laying belts and chains on it.
const hull=(names,scale=[1,1,1])=>{const T=[];for(const n of names){const m=part(n);for(const i of m.i)T.push(m.p[i*3],m.p[i*3+1],m.p[i*3+2])}return(f,w,none=0)=>{let far=none;for(let i=0;i<T.length;i+=9){const a=[T[i]*scale[0],T[i+1],T[i+2]*scale[2]],b=[T[i+3]*scale[0]-a[0],T[i+4]-a[1],T[i+5]*scale[2]-a[2]],c=[T[i+6]*scale[0]-a[0],T[i+7]-a[1],T[i+8]*scale[2]-a[2]],h=[w[1]*c[2]-w[2]*c[1],w[2]*c[0]-w[0]*c[2],w[0]*c[1]-w[1]*c[0]],d=b[0]*h[0]+b[1]*h[1]+b[2]*h[2];if(Math.abs(d)<1e-9)continue;const s=[f[0]-a[0],f[1]-a[1],f[2]-a[2]],q=[s[1]*b[2]-s[2]*b[1],s[2]*b[0]-s[0]*b[2],s[0]*b[1]-s[1]*b[0]],u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/d,v=(w[0]*q[0]+w[1]*q[1]+w[2]*q[2])/d,t=(c[0]*q[0]+c[1]*q[1]+c[2]*q[2])/d;if(u>=0&&v>=0&&u+v<=1&&t>far)far=t}return far}};
const HULLS={},FRONT=[0,0,1],BACK=[0,0,-1],band=(h,y,thick,high,c,n=22,none=.11,lift=0)=>{const R=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n,w=[Math.cos(a),0,Math.sin(a)],r=Math.max(.085,h([0,y+lift,0],w,none))+thick*.4;R.push([w[0]*r,w[2]*r])}R.forEach((a,i)=>{const b=R[(i+1)%n],x=b[0]-a[0],z=b[1]-a[1];at((a[0]+b[0])/2,y-high/2,(a[1]+b[1])/2,()=>box(0,0,0,Math.hypot(x,z)*1.18,high,thick,c,.004),-Math.atan2(z,x))});return R};
const WIDE={Capo:[1.35,1,1.3],'Real One':[1.42,1,1.16]};
// Hector's crew wears its own clothes: the same people, from models of their own.
const dressed=(n,o)=>o===1&&PACK.piv['h '+n]?'h '+n:n;
const paler=function paler(h){return{'#a1653f':'#efb995','#7c4a2d':'#c78a68'}[h]||h}; // the ski mask is YN's, with the skin of whoever wears it
function figure(n,o){const f=FIT||{},own=dressed(n,o),pv=PACK.piv[own],gear=f.gear,twin=gear==='Double Tap',gun=f.eq||(AIM&&n!=='Bbaby'||twin||n==='YN'||n==='Gang Member'?'Pistol':null),rifle=gun==='Mini AK',idle=gun?(rifle?'rifle':'carry'):n==='Real One'?'fold':n==='Slime'?'count':'stand';
  const A={...REST,...POSES[AIM&&gun?(rifle?'aimRifle':twin?'aimTwin':'aim'):KNEEL?'kneel':STEP&&idle!=='rifle'&&idle!=='carry'?'stand':idle]};if(twin&&!AIM&&!KNEEL){A.ArmL=[14,0,10];A.HandL=[50,0,0]}
  if(STEP){const[a,b]=STEP>0?'RL':'LR';A['Leg'+a]=[34,0,0];A['Foot'+a]=[-10,0,0];A['Leg'+b]=[-24,0,0];A['Foot'+b]=[-34,0,0];A.Body=[5,0,0];A.Head=[-3,0,0];if(!rifle){if(!twin){A.ArmL=[STEP>0?34:-26,0,9];A.HandL=[24,0,0]}if(!gun){A.ArmR=[STEP>0?-26:34,0,-9];A.HandR=[24,0,0]}}}
  const B=A.Body?.[0]||0,h=A.hips||[0,0,0],D=Math.PI/180,kids=i=>{const j=JN[i],a=A[j]||[0,0,0],p=JP[i],q=pv[i],b=p<0?[0,0,0]:pv[p],rx=(i<2?a[0]:j.startsWith('Arm')?-(a[0]+2*B):-a[0])*D;
    at(q[0]-b[0]+(p<0?h[0]:0),q[1]-b[1]+(p<0?h[1]:0),q[2]-b[2]+(p<0?h[2]:0),()=>{const ski=i===1&&gear==='Ski Mask';use(limb(ski?'YN':own,j),o,ski&&own!==n?paler:null);
      if(ski){const H=HULLS.mask??=hull(['YN~Head']);band(H,.258,.016,.02,'#a3a7b2',24,.12);band(H,.01,.022,.024,'#3e414b',24,.12)}
      if(i===3&&gun)at(0,-.11,.012,()=>gunModel(gun,f.up),-Math.PI/2,0,-Math.PI/2,BIG());if(i===5&&twin)at(0,-.11,.012,()=>gunModel('Pistol',f.up),-Math.PI/2,0,-Math.PI/2,BIG());
      if(i===5&&n==='Slime'&&!gun&&!KNEEL)at(0,-.125,.02,()=>at(0,0,0,HOLD.cash,0,0,0,.62),0,Math.PI/2);
      if(i===3&&n==='Granny')at(0,-.11,.03,()=>use('prop hold cane'));if(i===5&&n==='Religious OG')at(0,-.1,.05,()=>use('prop hold book'));
      if(i===0)worn3(n,o,gear,pv[1][1]-pv[0][1],pv[0][1]);JP.forEach((p,k)=>{if(p===i)kids(k)})},-a[1]*D,rx,a[2]*D)};
  JP.forEach((p,i)=>{if(p<0&&!(SEAT&&i))kids(i)})}
// What is worn on the body, measured from its joint: vest, belts and a gold chain for each takedown.
function worn3(n,o,gear,neck,hip){const own=dressed(n,o),H=HULLS[own]??=hull([own+'~Body']),w=WIDE[n]||[1.12,1,1.12],vest=gear==='Bulletproof Vest';
  if(vest){const y=-hip,W=.122*w[0],Z=.112*w[2];at(0,y,0,()=>{box(0,.27,0,W*2,.215,Z*2,'#2f3f6b',.045);for(const s of[-1,1]){box(s*.072*w[0],.46,0,.05*w[0],.055,Z*1.75,'#2f3f6b',.02);box(s*.055*w[0],.29,Z,.085*w[0],.08,.03,'#5a74b8',.012)}box(0,.41,Z+.002,.13*w[0],.032,.012,'#e8e4d8',.004)})}
  if(gear==='Hollow Points'){const t=[.112,.285],l=[-.128,.02],N=12,sx=(l[0]-t[0])/N,sy=(l[1]-t[1])/N,r=Math.atan2(sy,sx),L=Math.hypot(sx,sy);for(const F of[1,0]){let last=.08;for(let i=0;i<=N;i++){const x=t[0]+sx*i,y=t[1]+sy*i,z=last=Math.max(.045,H([x,y,0],F?FRONT:BACK,last*.9));at(x,y,F?z:-z,()=>{box(0,-.024,0,L*1.35,.048,.02,'#4a2f1c',.004);if(F&&i&&i<N){box(0,-.036,.016,.019,.05,.018,'#ffc23d',.006);box(0,.014,.016,.013,.022,.013,'#b5562a',.005)}},0,0,r)}}box(t[0],t[1]-.01,0,.05,.03,.15,'#4a2f1c',.01)}
  if(gear==='Quick Draw'){const R=band(H,.03,.02,.044,'#a8622c',20,.11,.0),z=Math.max(...R.map(p=>p[1])),x=Math.max(...R.map(p=>p[0]));box(0,.005,z+.01,.055,.048,.014,'#e2b13a',.005);for(const s of[-1,1])at(s*(x+.018),0,.035,()=>{box(0,-.125,0,.042,.15,.078,'#a8622c',.014);box(s*.004,-.02,0,.046,.016,.084,'#7a4218',.004);box(0,.005,-.012,.026,.068,.034,'#f3ead6',.008)},0,0,s*.1)}
  for(let k=0;k<RANK;k++){const wide=.085+.03*k,drop=.085+.055*k,cl=(gear==='Hollow Points'?.026:0),Z=(x,y)=>Math.max(H([x,y,0],FRONT,.05),vest?.108*w[2]+.015:0)+cl;for(let i=0;i<17;i++){const q=i/8-1,x=q*wide,y=neck-.02-drop*(1-q*q);ball(x,y,Z(x,y)+.006,.015,.015,.015,'#ffcf2e',1,6,4)}const y=neck-.045-drop,r=.036+.01*k;ball(0,y,Math.max(Z(0,y),Z(0,y+r))+.012,r,r,.016,k?'#ffe27a':'#ffcf2e',1,10,6)}}

// ---- the town's pieces
const WALLS=['#ffd9a8','#ff9f8a','#8fdcc4','#fff0c2','#a8d3f5','#ffb86b','#f7b6cf'],ROOF=['#e8694a','#5f8fc9','#c9574f','#8a6fc2','#4fa58a'],WHITE='#fff8ea',TRIM='#fff3dc';
const sash=(x,y,z,w,h,lit)=>{const v=G5(),shut=v<.13;box(x,y-.02,z,w+.05,h+.05,.03,WHITE,.01);box(x,y,z+.012,w,h,.03,shut?'#2a2622':lit?'l':'#39434f',.008);
  if(shut){for(let i=0;i<3;i++)at(x,y+h*(.12+i*.3),z+.032,()=>box(0,0,0,w+.05,h*.22,.014,i%2?'#a07a4e':'#8a6540',.004),0,0,(i-1)*.09+(v-.06));return}
  if(!LOW&&v<.45){for(let i=-1;i<2;i++)box(x+i*w*.3,y-.01,z+.036,.01,h+.02,.01,'#2b2d33',.003);box(x,y+h*.5,z+.036,w+.02,.01,.01,'#2b2d33',.003)}else box(x,y,z+.03,.014,h,.01,WHITE,.004);
  if(!LOW&&v>.82){box(x,y-.02,z+.06,w*.8,h*.45,.09,'#b9b6aa',.012);box(x,y,z+.107,w*.62,h*.28,.006,'#55565a',.002)}};
// Water stains running down a wall, and patches where the plaster has come off the brick
const grime=(W,h,c)=>{if(LOW)return;for(let i=0;i<5;i++){const l=h*(.15+G5()*.4);box((G5()-.5)*W*.9,h-l-.02,.0,.02+G5()*.05,l,.036,mix(c,.72),.003)}for(let i=0;i<2;i++){const x=(G5()-.5)*W*.75,y=.06+G5()*h*.55,w=.09+G5()*.08;box(x,y,0,w,.07,.037,'#8d4a3a',.004);box(x+.025,y+.05,0,w*.7,.05,.037,'#8d4a3a',.004);box(x,y+.034,0,w*.98,.006,.04,'#5e3029',.001)}};
// f runs once for each side: the front (+z), then left, back and right. Only the front has the door.
const sides=(w,d,f)=>{at(0,0,d/2,()=>f(w,0));at(-w/2,0,0,()=>f(d,1),-Math.PI/2);at(0,0,-d/2,()=>f(w,2),Math.PI);at(w/2,0,0,()=>f(d,3),Math.PI/2)};
function home(w,d,h,o={}){const r=rnd(o.seed||3),c=o.c||pick(r,WALLS),f=o.roof||pick(r,ROOF),rise=o.rise||.2,e=.06;box(0,0,0,w+.05,.05,d+.05,'#b9a48c',.015);box(0,0,0,w,h,d,c,.03);
  sides(w,d,(W,s)=>{grime(W,h,c);if(s){sash(0,h*.38,0,.17,.16,r()<.6);return}sash(-W*.28,h*.38,0,.15,.16,r()<.6);sash(W*.32,h*.38,0,.12,.16,r()<.5);box(W*.03,0,0,.17,h*.74,.03,WHITE,.01);box(W*.03,0,.012,.13,h*.68,.035,o.door||pick(r,['#4f86c6','#c9574f','#4fa58a']),.02);ball(W*.03+.04,h*.34,.035,.012,.012,.012,'#ffd24a',1,6,4);box(W*.03,0,.06,.22,.03,.1,'#d8c6ae',.01)});
  const L=Math.hypot(d/2+e,rise),a=Math.atan2(rise,d/2+e);for(const s of[-1,1])at(0,h+rise/2+.005,s*(d/2+e)/2,()=>{box(0,-.03,0,w+.12,.07,L+.03,f,.03);if(!LOW)for(let i=-2;i<3;i++)box(i*(w+.02)/5,.035,0,.035,.018,L,mix(f,.86),.008)},0,s*a);
  for(const s of[-1,1])plate3([[-d/2,h-.02],[d/2,h-.02],[0,h+rise]],0,.02,c),0;at(-w/2+.012,0,0,()=>plate3([[-d/2,h-.02],[d/2,h-.02],[0,h+rise-.02]],0,.025,c),-Math.PI/2);at(w/2-.012,0,0,()=>plate3([[-d/2,h-.02],[d/2,h-.02],[0,h+rise-.02]],0,.025,c),Math.PI/2);box(0,h+rise-.005,0,w+.14,.045,.07,mix(f,1.12),.02);
  if(r()<.6)box(w*.28,h+rise*.4,-d*.18,.1,rise*.9,.1,'#c98a6a',.02);for(let i=0;i<2;i++)ball(-w*.42+i*.12,.06,d/2+.09,.07,.075,.06,'#5fb548',.8,8,6)}
function block(w,d,h,o={}){const r=rnd(o.seed||7),c=o.c||pick(r,WALLS);box(0,0,0,w+.04,.05,d+.04,'#b9a48c',.015);box(0,0,0,w,h,d,c,.035);const g=o.shop?.36:.06;
  sides(w,d,(W,s)=>{grime(W,h,c);for(let y=g+.07;y+.17<h;y+=.25)for(let i=0;i<3;i++)sash((i-1)*W*.3,y,0,.13,.14,r()<.5);
    if(o.shop){box(0,.05,0,W*.86,.22,.03,WHITE,.01);box(-W*.2,.065,.012,W*.4,.19,.03,o.glass||'l',.008);if(s){box(W*.2,.055,.014,W*.36,.21,.03,'#8d9196',.008);for(let i=0;i<5;i++)box(W*.2,.07+i*.038,.03,W*.35,.008,.008,'#5c6066',.002)}else{box(W*.22,.03,.012,.15,.25,.035,mix(o.shop,.8),.02);box(W*.22,.13,.034,.09,.1,.01,'l',.005)}
      const n=8;for(let i=0;i<n;i++)at((i-(n-1)/2)*W*.98/n,.3,.075,()=>box(0,0,0,W*.98/n,.035,.2,i%2?WHITE:o.shop,.012),0,.5)}});
  box(0,h-.015,0,w+.06,.07,d+.06,mix(c,1.12),.025);box(0,h+.03,0,w-.05,.03,d-.05,o.roof||'#cdb79b',.01);
  if(!o.flat){box(-w*.2,h+.05,-d*.15,.17,.1,.13,'#dfe6ea',.02);tube(w*.22,h+.05,-d*.2,.06,.06,.12,'#b5c3cc',10);tube(w*.22,h+.17,-d*.2,.07,.01,.05,'#e8694a',10)}}
// Cover and street props are models of their own. The dim neighborhood around the map keeps the simple shapes below.
const prop=(n,s=1)=>at(0,0,0,()=>use('prop '+n,0,null,GR*.35),0,0,0,s);
function palm(h=1.1,lean=.1){if(!LOW)return at(0,0,0,()=>prop('palm',h/1.05),lean<0?Math.PI:0);let x=0;const n=6;for(let i=0;i<n;i++){x=lean*(i/n)**2;tube(x,h*i/n,0,.046-.003*i,.036-.003*i,h/n+.01,i%2?'#8f7454':'#7a6146',8)}x=lean;for(let i=0;i<8;i++){const c=i===3?'#a08a4c':i%2?'#5a7a42':'#6d8a4a';at(x,h,0,()=>{ball(.15,.035,0,.17,.026,.055,c,1,8,5);at(.29,.015,0,()=>ball(.08,0,0,.12,.02,.042,c,1,8,5),0,0,-.75)},i*Math.PI/4+.2,0,i%2?.12:-.12)}if(!LOW)for(let i=0;i<6;i++)at(x,h-.03,0,()=>ball(.05,-.1,0,.028,.12,.04,i%2?'#8f7444':'#7a6238',1,6,5),i*Math.PI/3,0,.2)}
const tree=(s=1)=>{if(!LOW)return prop('tree',s);tube(0,0,0,.05*s,.035*s,.26*s,'#6a5240',8);ball(0,.36*s,0,.2*s,.15*s,.19*s,'#5c6f3c',.85,9,6);ball(-.05*s,.48*s,.02,.14*s,.1*s,.13*s,'#6d7f45',.85,9,6);if(!LOW)ball(.13*s,.44*s,.06*s,.08*s,.06*s,.08*s,'#7a7a48',.85,7,5)};
const bags=()=>{if(!LOW)return prop('bags');for(const[x,z,a]of[[0,0,.075],[.11,.04,.06],[.04,.1,.055]]){ball(x,a*.8,z,a,a*.9,a,'#22242a',.9,9,6);tube(x,a*1.55,z,.012,.024,.03,'#22242a',6)}},tyres=()=>{if(!LOW)return prop('tyres');for(let i=0;i<3;i++){tube((i%2)*.02,i*.055,0,.095,.095,.05,'#26272c',12);tube((i%2)*.02,i*.055+.05,0,.05,.05,.002,'#0f1013',10)}};
const barrel=()=>{if(!LOW)return prop('barrel');tube(0,0,0,.085,.085,.22,'#7d4a30',12);for(const y of[.06,.14])tube(0,y,0,.09,.09,.014,'#5c3524',12);tube(0,.215,0,.072,.072,.008,'g#ff7a24',10);for(const[x,z,h]of[[0,0,.15],[.035,.02,.1],[-.035,.015,.09]])tube(x,.21,z,.032,0,h,h>.12?'g#ffb648':'g#ff6a1c',6)};
const wreck=()=>{box(0,.07,0,.5,.1,.24,'#7a4e3a',.03);box(-.02,.16,0,.27,.1,.2,'#2a2624',.03);box(-.02,.235,0,.25,.03,.2,'#8a5a42',.015);for(const a of[-1,1])for(const b of[-1,1])box(a*.16,0,b*.08,.08,.07,.07,'#8b8880',.005);at(.27,.05,.16,()=>tube(0,0,0,.055,.055,.03,'#26272c',10),0,.3)};
// Power line: poles with drooping wires, and a pair of sneakers over the middle one
const POLES=[[-.5,2.5],[3.5,2.5],[8.5,2.5],[12.5,2.5],[16.5,2.5]],PH2=1.5;
const powerline=()=>{for(const[c,r]of POLES)at(c,0,-r,()=>{tube(0,-.05,0,.03,.022,PH2+.1,'#5d4836',8);box(0,PH2-.06,0,.035,.035,.4,'#5d4836',.008);for(const z of[-.17,0,.17])tube(0,PH2-.025,z,.012,.012,.035,'#9aa3a0',6);if(c===8.5)tube(.05,PH2-.36,0,.05,.05,.16,'#6f7478',10)});
  for(let k=1;k<POLES.length;k++)for(const z of[-.15,.15]){const a=POLES[k-1][0],b=POLES[k][0],L=b-a,y=u=>PH2-.5*u*(1-u),n=7;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,dx=L/n,dy=y(v)-y(u);at(a+(u+v)/2*L,(y(u)+y(v))/2,-2.5+z,()=>box(0,0,0,Math.hypot(dx,dy),.008,.008,'#17181c',.002),0,0,Math.atan2(dy,dx))}
    if(k===2&&z>0)for(const q of[-1,1])at(a+L/2+q*.035,PH2-.125,-2.5+z,()=>{box(0,-.2-q*.02,0,.008,.2,.008,'#d8d2c6',.001);box(.025,-.27-q*.02,0,.11,.045,.045,'#e8e2d4',.014);box(-.01,-.24-q*.02,0,.05,.045,.045,'#b3262c',.012)},q*.5)}};
function wheels(l,w,hub,r=.055){for(const a of[-1,1])for(const b of[-1,1])at(a*l,r,b*w,()=>{at(0,0,-.02,()=>tube(0,0,0,r,r,.045,'#2a2d3d',12),0,Math.PI/2);at(0,0,b*.026-.004,()=>tube(0,0,0,r*.6,r*.6,.01,hub,10),0,Math.PI/2)})}
const car=c=>{box(0,.04,0,.5,.11,.24,c,.03);box(-.02,.14,0,.29,.1,.21,'#2f3a44',.025);box(-.02,.215,0,.25,.035,.2,mix(c,1.12),.02);wheels(.16,.11,'#e8edf0');for(const s of[-1,1]){box(.25,.08,s*.08,.02,.035,.045,'g#fff3b8',.008);box(-.25,.08,s*.08,.02,.03,.04,'g#ff5a48',.008)}};
const lowrider=c=>{box(0,.035,0,.66,.09,.25,c,.04);box(0,.07,0,.672,.018,.26,'#fff8ea',.006);box(-.05,.12,0,.28,.085,.21,'#2f3a44',.02);box(-.05,.185,0,.26,.03,.21,'#fff8ea',.015);wheels(.21,.115,'#ffd24a',.052);for(const s of[-1,1])box(.33,.065,s*.085,.02,.035,.045,'g#fff3b8',.008)};
const bin=()=>{if(!LOW)return prop('bin');box(0,0,0,.3,.2,.2,'#3f9c80',.025);box(0,.19,0,.33,.045,.23,'#2f7a64',.02);box(0,.09,.1,.2,.03,.02,'#7fd0b4',.008)},crate=(s=1)=>{box(0,0,0,.18*s,.18*s,.18*s,'#d9a05c',.015);box(0,.075*s,0,.19*s,.03*s,.19*s,'#b57d40',.008)},crates=()=>{if(!LOW)return prop('crates');crate();at(.17,0,.05,()=>crate(.8),.4);at(.03,.18,0,()=>crate(.75),.3)};
const lamp=()=>{tube(0,0,0,.045,.035,.05,'#4a5276',8);tube(0,.05,0,.018,.016,.72,'#4a5276',8);box(.07,.76,0,.18,.03,.03,'#4a5276',.01);ball(.14,.74,0,.045,.04,.045,'g#ffe9a8',1,8,6)};
const couch=()=>{box(0,.03,0,.42,.1,.18,'#e06a5a',.04);box(0,.08,-.08,.42,.18,.08,'#c9574f',.035);for(const s of[-1,1])box(s*.2,.05,0,.07,.14,.19,'#c9574f',.03)};
const stall=c=>{if(!LOW)return prop(c==='#e8503a'?'stall 0':'stall 1');box(0,0,0,.42,.17,.26,'#c98f55',.02);[['#e8503a',-.12],['#ffb52e',.0],['#7ccf57',.12]].forEach(([k,x])=>{for(let i=0;i<4;i++)ball(x-.03+i%2*.055,.19,-.04+(i>>1)*.07,.03,.03,.03,k,1,6,5)});for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])tube(a*.22,0,b*.14,.012,.012,.46,WHITE,6);for(let i=0;i<6;i++)box((i-2.5)*.09,.45,0,.09,.05,.38,i%2?WHITE:c,.02)};
const fence=l=>{for(let i=0;i<4;i++)tube((i/3-.5)*l,0,0,.013,.013,.3,'#8d9196',6);for(const y of[.02,.27])box(0,y,0,l,.014,.014,'#8d9196',.003);for(let i=0;i<9;i++)for(const s of[-1,1])at((i-4)*l/9,.03,0,()=>box(0,0,0,.006,.25,.005,'#a3a7aa',.001),0,0,s*.36);for(let i=0;i<9;i++)at((i-4)*l/9,.325,0,()=>ring(0,0,0,.04,.005,'#b9bdbf',8,3),1.1)};
// ---- the nine businesses, each with something on the roof you can spot from across the map
// The eleven businesses and the two headquarters, each made from Rachid's own picture. Their fronts face +z. The backs are plain in the pictures, so those walls get a sign.
const BACKS={'STRIP CLUB':['CLUB','#ff5fb8',.5],LAUNDRY:['LAUNDRY','#ff7bd5',.5],BARBER:['BARBER','#5f8df0',.5],TATTOO:['TATTOO','#4fe3d0',.5],PAWN:['PAWN','#ffc93d',.52],AUTO:['AUTO','#ff8a4a',.5],DONUTS:['DONUTS','#ff86bd',.5],SMOKES:['SMOKES','#7dff6a',.5],LIQUOR:['LIQUOR','#ffc93d',.5],PIZZA:['PIZZA','#ff5a48',.44]},BACKAT={'STRIP CLUB':[.382,.412],LAUNDRY:[.382,.412],AUTO:[.41,.42],LIQUOR:[.412,.468]};
function shop(n){use(n,0,null,GR*.6);const b=BACKS[n],[z,x]=BACKAT[n]||[.412,.412];if(!b||HI)return;at(0,b[2],-z,()=>board(b[0],b[1],0,0,.03,.2),Math.PI);at(x,b[2],0,()=>board(b[0],b[1],0,0,.03,.17),Math.PI/2)}
const RIDE=.53,CARS4=.42,ride=(o,s=RIDE)=>at(0,0,0,()=>use(lod('Trackhawk'),o),0,0,0,s),parked=n=>at(0,0,0,()=>use(n,0,null,GR*.6),0,0,0,CARS4);
// ---- small people with big heads. One spec per unit: skin, headwear, trousers, extras. Feet at 0, about 1 unit tall, looking along +z.
const SK=['#6b4030','#925c3e','#b98058','#d6a884'],HAIR='#1d1719';
const CREW={Dealer:[1,'hood','#2b3142','bag'],Trapper:[0,'beanie','#3a322e','key chain ink'],Bbaby:[2,'long','#1f2027','coat shades'],Spice:[1,'long','#1f2027','dress boa'],Dada:[3,'fade','#2a2b33','duffel shades'],'Gang Member':[2,'bandana','#2b3142','gun tank ink scarf chain'],YN:[0,'mask','#1f2027','gun'],
Capo:[2,'fedora','#1f2027','suit chain'],'Real One':[0,'beard','#2a2b33','chain wide ink'],Slime:[1,'dreads','#30402f','cash'],Rat:[3,'cap','#4a4649','phone'],Playboy:[1,'fade','#d9cdb8','rose shades suit'],Recruiter:[2,'cap','#2b3142','horn'],
'Religious OG':[1,'grey','#4a3a34','book robe'],Granny:[3,'bun','#8a6fa8','cane dress'],Civilian:[3,'short','#4a5a6c',''],Lookout:[1,'cap','#2b3142','binoc'],Bodyguard:[0,'fade','#2b2d40','suit shades wide'],Wheelman:[1,'beanie','#2b3142','wheel chain'],
Lex:[2,'short','#1f2027','suit brief'],Bookkeeper:[0,'short','#3a322e','specs ledger']},TEAM=['#b0242a','#cf9422','#7e8791','#7a4fa8','#d9d2c2'],GOLD='#e2b13a';
const HOLD={gun(){at(.0,0,0,()=>gunModel('Pistol'),0,0,0,.95)},bag(){box(0,-.12,0,.13,.15,.08,'#e9d2a4',.02);box(0,-.05,.042,.06,.05,.005,'#5fb548',.002)},duffel(){box(.04,-.18,0,.34,.17,.15,'#6f8f4a',.05);box(-.04,-.185,0,.03,.18,.16,'#4d6a34',.01);box(.12,-.185,0,.03,.18,.16,'#4d6a34',.01);ring(.04,-.01,0,.07,.012,'#4d6a34',10,5,.5)},key(){ring(0,-.05,0,.045,.016,GOLD,12,6);box(0,-.2,0,.025,.11,.025,GOLD,.008);box(.03,-.2,0,.04,.022,.025,GOLD,.006)},cash(){for(let i=0;i<3;i++)at(0,-.02+i*.022,0,()=>box(0,0,0,.2,.02,.1,i%2?'#4fa56a':'#7fd08a',.006),i*.25-.2);box(0,.05,0,.05,.012,.102,'#fff3dc',.003)},
  phone(){box(0,-.05,0,.09,.16,.025,'#2f3448',.015);box(0,-.035,.014,.07,.12,.004,'g#6fd8ff',.002)},rose(){tube(0,-.08,0,.008,.008,.2,'#4fa54a',6);ball(0,.15,0,.05,.05,.05,'#e8304f',.8,8,6);ball(.03,.03,0,.03,.01,.02,'#5fb548',1,6,4)},horn(){at(0,0,0,()=>{tube(0,-.05,0,.03,.03,.08,'#e8503a',10);tube(0,.03,0,.03,.1,.15,'#fff',12)},0,0,-1.2)},book(){box(0,-.09,0,.14,.18,.05,'#a83a3f',.012);box(0,-.05,.027,.018,.1,.004,GOLD,.002);box(0,.0,.027,.06,.018,.004,GOLD,.002)},cane(){tube(0,-.34,0,.013,.013,.36,'#a8693a',7);ring(-.035,.02,0,.035,.013,'#a8693a',8,5,.5)},
  binoc(){for(const s of[-1,1])at(s*.04,0,-.04,()=>tube(0,0,0,.032,.042,.11,'#3d4358',10),0,Math.PI/2);box(0,-.01,0,.05,.03,.04,'#59617a',.008)},wheel(){ring(0,-.02,.03,.1,.02,'#5a4a42',16,6);box(0,-.032,.03,.19,.025,.02,'#7a8398',.006);box(0,-.11,.03,.025,.1,.02,'#7a8398',.006)},brief(){box(.03,-.17,0,.24,.16,.07,'#a8693a',.02);box(.03,-.1,.036,.05,.03,.01,GOLD,.004);ring(.03,-.005,0,.035,.01,'#6b4028',8,5,.5)},ledger(){box(0,-.09,0,.15,.19,.04,'#3f9c80',.012);box(.01,-.05,.022,.1,.1,.004,'#fff',.002)}};
let KNEEL=false,FIT=null;
// What a unit wears. Guns are models of their own, and an upgraded one turns gold.
const GEAR={
 'Bulletproof Vest'(w){box(0,.2,0,.3+w*2,.22,.22,'#2f3f6b',.05);for(const s of[-1,1]){box(s*.085,.4,0,.07,.07,.2,'#2f3f6b',.02);box(s*.07,.22,.11,.1,.09,.035,'#5a74b8',.014)}box(0,.345,.112,.16,.035,.012,'#e8e4d8',.004)},
 'Hollow Points'(w){at(0,.33,.098,()=>{box(0,-.02,-.004,.36,.055,.018,'#4a2f1c',.006);for(let i=0;i<7;i++){box(-.15+i*.05,-.035,.012,.026,.085,.026,'#ffc23d',.01)}},0,0,-.72);at(0,.33,-.098,()=>box(0,-.02,0,.36,.055,.018,'#4a2f1c',.006),0,0,.72)},
 'Quick Draw'(w){box(0,.185,0,.27+w*2,.05,.19,'#a8622c',.014);box(0,.187,.095,.06,.045,.02,GOLD,.006);for(const s of[-1,1]){box(s*(.155+w),.05,.03,.06,.15,.1,'#a8622c',.018);box(s*(.16+w),.19,.0,.045,.09,.05,'#f3ead6',.012)}},
 'Double Tap'(w,up){at(-.19-w,.32,.16,()=>gunModel('Pistol',up),-1.95,0,0,1.05)},'Ski Mask'(){}};
let RANK=0;function person(n,o){if(DRAWN.has(n))return figure(n,o??2);const lady=n==='Bbaby'||n==='Spice',hair=n==='Spice'?['#c9964a','#e0b268']:['#4a2a20','#5c362a'];let[sk,hd,leg,ex]=CREW[n],k=SK[sk],E=new Set(ex.split(' ')),c=TEAM[o??2],d=mix(c,.6),w=E.has('wide')?.035:0,gown=E.has('dress')||E.has('robe'),eld=hd==='grey'||hd==='bun';
  // grown-up build: longer legs and body, smaller head
  const ski=FIT?.gear==='Ski Mask',knit=ski?'#4b4e59':'#1f2027'; // the ski mask is cut like YN's, in charcoal knit with a pale band and a rolled edge
  if(FIT?.gear==='Ski Mask'){hd='mask';for(const x of['shades','scarf','specs'])E.delete(x)}
  const M0=M;M=M.clone().multiply(new X.Matrix4().makeScale(1.04,1.16,1.04));at(0,0,0,()=>{
  if(KNEEL){ // down on one knee: right foot planted in front, left shin on the ground behind, back bent, head low
    box(.1,0,.17,.11,.06,.17,'#cfc8ba',.025);box(.1,.05,.15,.1,.16,.105,leg,.025);box(.1,.13,.06,.105,.1,.25,leg,.03);
    box(-.09,0,-.1,.1,.09,.26,leg,.03);box(-.09,0,-.25,.105,.13,.08,'#cfc8ba',.025);box(-.09,.03,.0,.105,.14,.12,leg,.03);
    M=M.clone().multiply(new X.Matrix4().makeTranslation(0,-.06,-.05)).multiply(new X.Matrix4().makeRotationX(.34)).multiply(new X.Matrix4().makeScale(1,.88,1))}
  else if(!SEAT)for(const s of[-1,1]){box(s*.07,0,.02,.105,.06,.16,gown?'#3a3040':'#cfc8ba',.025);box(s*.07,.05,0,.095,gown?.12:.17,.105,gown?k:leg,.025)}
  // body
  if(gown){tube(0,.14,0,E.has('robe')?.19:.18,.12,.31,c,14);box(0,.13,0,.36,.03,.3,d,.014)}else box(0,.2,0,.25+w*2,.25,.17,c,.05);
  if(E.has('suit')){plate3([[-.06,.45],[.06,.45],[0,.27]],.086,.012,'#fff');box(0,.3,.092,.026,.13,.012,n==='Playboy'?'#ef6fa5':INK,.005);for(const s of[-1,1])at(s*.055,.36,.092,()=>box(0,-.09,0,.035,.18,.012,d,.005),0,0,s*-.33)}
  else if(E.has('tank'))box(0,.41,.0,.15,.05,.174,k,.02);else if(!gown&&hd!=='hood')box(0,.21,.084,.012,.2,.008,d,.003);if(E.has('robe'))for(const s of[-1,1])box(s*.05,.17,.135,.035,.27,.02,'#fff',.008);
  if(!gown)box(0,.2,0,.256+w*2,.03,.176,INK,.012);if(E.has('badge'))box(-.07,.36,.088,.05,.055,.012,GOLD,.012);
  if(RANK){const w1=w*.6;at(0,.44,.06,()=>ring(0,0,0,.095+w1,.024,'#ffcf2e',16,7,.5,Math.PI),0,-.5);ball(0,.325,.135+w1,.042,.042,.02,'#ffcf2e',1,10,6);if(RANK>1){at(0,.41,.075,()=>ring(0,0,0,.13+w1,.024,'#ffcf2e',16,7,.6,Math.PI),0,-.5);ball(0,.265,.155+w1,.055,.055,.024,'#ffe27a',1,10,6)}}
  else if(E.has('chain')){at(0,.43,.05,()=>ring(0,0,0,.075,.014,GOLD,14,6,.5,Math.PI),0,-.45);ball(0,.345,.105,.022,.022,.012,GOLD,1,7,5)}
  if(GEAR[FIT?.gear])GEAR[FIT.gear](w,FIT.up);
  // a showgirl's evening gown and feather boa
  if(E.has('boa')){for(let i=0;i<5;i++)for(let j=0;j<9;j++)ball((.177-.012*i)*Math.sin(j*.7+i*.35),.17+i*.058,(.177-.012*i)*Math.cos(j*.7+i*.35),.011,.011,.008,'#ffe9a8',1,5,4);tube(0,.27,0,.133,.133,.03,GOLD,14);for(let i=0;i<13;i++){const a=i/13*Math.PI*2;ball(.14*Math.sin(a),.44-.03*Math.cos(a),.105*Math.cos(a),.05,.045,.05,i%2?'#ff6fb0':'#ff8fc4',1,7,5)}for(const s of[-1,1])for(let i=0;i<4;i++)ball(s*(.1+.012*i),.38-i*.055,.15,.036,.036,.034,i%2?'#ff6fb0':'#ff8fc4',1,7,5)}
  // arms
  for(const s of[-1,1])at(s*(.145+w),.43,0,()=>{box(0,-.17,0,.075,.18,.085,E.has('tank')?k:d,.03);ball(0,-.19,0,.043,.043,.043,k,1,8,6)},0,(s>0&&E.size&&!ex.startsWith('dress')&&n!=='Bbaby')||(s<0&&FIT?.gear==='Double Tap')?-.75:-.08,s*.2);
  if(E.has('coat')){tube(0,.1,0,.185,.13,.36,c,14);tube(0,.27,0,.163,.161,.035,INK,14);box(0,.26,.155,.05,.05,.02,GOLD,.01);for(const s of[-1,1])at(s*.055,.45,.1,()=>box(0,-.13,0,.07,.15,.03,d,.012),0,0,s*-.3)}
  if(E.has('ink')){for(const y of[.27,.33,.385])for(const s of[-1,1])at(s*(.145+w),.43,0,()=>{if(E.has('tank'))box(0,y-.45,0,.079,.014,.089,mix(k,.45),.003)},0,s>0?-.75:-.08,s*.2);box(.05,.455,.06,.05,.03,.03,mix(k,.5),.004)}
  const h=Object.keys(HOLD).find(q=>E.has(q));if(FIT?.eq)at(.19+w,.33,.17,()=>gunModel(FIT.eq,FIT.up),-1.05,0,0,1.12);else if(h)at(.19+w,h==='cane'?.33:h==='duffel'||h==='brief'?.27:.32,.15,HOLD[h],h==='gun'?-1.05:.0);
  });M=M0;
  // head
  at(0,KNEEL?.585:.755,KNEEL?.17:.01,()=>{ball(0,0,0,.235,.215,.21,hd==='mask'?knit:k,.72,18,12);if(hd!=='hood'&&hd!=='mask'&&hd!=='long')for(const s of[-1,1])ball(s*.232,-.02,0,.03,.045,.035,k,1,8,6);
    if(hd==='mask')if(ski)ball(0,-.002,.045,.186,.078,.166,'#2c2e36',.62,16,9);ball(0,.0,.045,.17,ski?.058:.05,ski?.173:.17,k,.6,14,8);const F=.2;
    if(E.has('shades')){for(const s of[-1,1])box(s*.083,-.045,F+.005,.13,.08,.03,INK,.022),box(s*.083-.025,.0,F+.021,.04,.014,.004,'#8fa8e0',.002);box(0,-.005,F+.005,.2,.018,.02,INK,.005)}
    else for(const s of[-1,1]){ball(s*.082,-.01,F-.006,.026,.038,.016,INK,1,10,7);ball(s*.082-.008,.006,F+.008,.009,.01,.005,'g#ffffff',1,6,4);at(s*.082,.055,F-.003,()=>box(0,0,0,.075,.017,.016,eld?'#e6e6ea':HAIR,.006),0,0,s*(hd==='bun'?-.05:.16))}
    if(!E.has('shades')&&!eld&&n!=='Civilian')for(const s of[-1,1])at(s*.082,.012,F+.003,()=>box(0,0,0,.082,.036,.022,hd==='mask'?'#1f2027':mix(k,.86),.008),0,0,s*.2);
    if(E.has('scarf')){ball(0,-.115,.018,.243,.1,.212,c,.74,16,8);for(let i=0;i<5;i++)ball((i-2)*.06,-.1-.035*(i%2),F+.03,.012,.012,.006,'#e6dcc6',1,5,4)}
    if(E.has('specs')||hd==='bun')for(const s of[-1,1])ring(s*.085,-.01,F+.012,.05,.008,hd==='bun'?GOLD:INK,14,5);
    if(hd!=='mask'&&hd!=='beard'&&hd!=='grey')box(0,-.105,F-.022,lady?.075:.07,lady?.026:.014,.018,lady?'#d9334f':mix(k,.55),.005);if(lady)for(const s of[-1,1])ring(s*.24,-.09,.03,.025,.008,GOLD,10,5);
    if(n==='Dada'||n==='Slime')ball(0,-.165,F-.05,.05,.045,.035,HAIR,.8,8,6);if(n==='Playboy')box(0,-.082,F-.012,.1,.018,.016,HAIR,.006);
    const cap=(c,y=.035,s=1.05)=>{ball(0,y+.03,-.012,.235*s,.205*s,.215*s,c,.72,18,12)},crown=(co,lo=.07)=>{const q=P.m;for(let i=0;i<=5;i++){const f=i/5*Math.PI/2;}};
    // half cap: the top of a slightly larger head
    const lid=(co,y0=.05,g=.018)=>{const[kk,q]=col(co),n1=18,m1=6,G=[],a=.235+g,b=.215+g,z=.21+g,e=.72,S=(v,p)=>Math.sign(v)*Math.abs(v)**p,f0=Math.asin(Math.min(1,(y0/b)**(1/e)));for(let i=0;i<=m1;i++){const f=f0+(Math.PI/2-f0)*i/m1;for(let j=0;j<=n1;j++){const t=2*Math.PI*j/n1,p=[a*S(Math.cos(f),e)*S(Math.sin(t),e),b*S(Math.sin(f),e),z*S(Math.cos(f),e)*S(Math.cos(t),e)],l=Math.hypot(p[0]/a/a,p[1]/b/b,p[2]/z/z);G.push(vert(kk,...p,p[0]/a/a/l,p[1]/b/b/l,p[2]/z/z/l,q))}}for(let i=0;i<m1;i++)for(let j=0;j<n1;j++){const o=i*(n1+1)+j;tri(kk,G[o],G[o+1],G[o+n1+2]);tri(kk,G[o],G[o+n1+2],G[o+n1+1])}};
    ({hood(){ball(0,.01,-.045,.262,.245,.215,c,.75,16,12);at(0,0,.115,()=>ring(0,0,0,.225,.034,d,20,7));box(0,-.27,.0,.3,.08,.22,d,.035)},
      beanie(){lid(d,.06,.022);ball(0,.075,0,.262,.04,.238,c,.75,18,6);ball(0,.25,0,.035,.035,.035,c,1,8,6)},
      cap(){lid(c,.06,.02);box(0,.06,.24,.3,.028,.17,d,.014);ball(0,.245,0,.02,.015,.02,d,1,6,4);box(0,.115,.215,.1,.07,.02,'#fff',.01)},
      bandana(){lid(c,.045,.014);ball(0,.06,0,.25,.026,.226,d,.75,18,6);for(let i=0;i<7;i++)ball(.2*Math.sin(i*.9-2.7)*.9,.13+.04*(i%2),.2*Math.cos(i*.9-2.7)*.85,.016,.016,.016,'#fff',1,5,4);at(.2,.05,-.12,()=>{box(.07,0,0,.12,.05,.03,c,.012);box(.06,-.06,0,.1,.05,.03,d,.012)},.7,0,.2)},
      fedora(){lid(HAIR,.02,.008);ball(0,.085,0,.36,.02,.34,'#1f2027',.95,22,6);tube(0,.09,0,.2,.17,.17,'#1f2027',16);tube(0,.095,0,.206,.2,.045,c,16);ball(0,.26,0,.168,.03,.168,'#1f2027',1,14,5)},
      beard(){lid(HAIR,.1,.01);ball(0,-.115,.03,.22,.115,.19,HAIR,.75,16,8);box(0,-.115,F+.006,.08,.016,.02,'#b06a55',.006);for(const s of[-1,1])box(s*.222,-.08,.03,.03,.16,.1,HAIR,.012)},
      dreads(){lid(HAIR,.04,.02);for(let i=0;i<11;i++){const a=Math.PI*.62+i*Math.PI*1.76/10-.0,x=.225*Math.sin(a),z=.2*Math.cos(a);box(x,-.22,z,.05,.33,.05,HAIR,.02);box(x,-.235,z,.054,.05,.054,'#6cc954',.02)}for(let i=0;i<4;i++)box((i-1.5)*.09,.04,.205,.045,.1,.03,HAIR,.014)},
      grey(){lid('#e6e6ea',.1,.01);ball(0,-.14,.04,.2,.13,.18,'#f2f2f4',.75,16,8);box(0,-.115,F+.004,.08,.014,.02,'#b06a55',.005);ball(0,-.26,.12,.1,.09,.07,'#f2f2f4',.8,10,7)},
      bun(){lid('#e6e6ea',.06,.02);ball(0,.27,-.03,.09,.08,.09,'#e6e6ea',1,10,7);for(const s of[-1,1])ball(s*.225,-.0,.02,.04,.1,.08,'#e6e6ea',.8,8,6)},
      long(){lid(hair[0],.07,.03);box(0,-.2,-.13,.44,.34,.16,hair[0],.07);for(const s of[-1,1])box(s*.225,-.17,.0,.08,.29,.16,hair[0],.035);ball(.05,.2,.08,.2,.07,.13,hair[1],.9,12,6)},
      mask(){lid(knit,.06,.012);ball(0,.085,0,.25,.02,.226,ski?'#8b8f9a':'#121318',.75,18,5)},fade(){lid(HAIR,.075,.016);ball(0,.14,.02,.2,.11,.17,HAIR,.7,14,7)},
      police(){lid('#1a2238',.07,.018);tube(0,.13,0,.24,.3,.08,'#1d2640',18);ball(0,.21,0,.3,.035,.3,'#1d2640',1,18,5);box(0,.075,.23,.3,.022,.13,INK,.01);box(0,.13,.262,.065,.075,.02,GOLD,.018)},
      short(){lid('#4c3426',.075,.02);box(-.03,.075,.195,.3,.07,.05,'#4c3426',.024)}})[hd]()},0,KNEEL?.42:0,0,.79)}
return{plate3,X,INK,lin,mix,rnd,pick,make,at,box,ball,tube,ring,use,part,board,home,block,palm,tree,bags,tyres,barrel,bin,crates,lamp,couch,stall,fence,wreck,car,prop,shop,reletter,HOLD,PACK,JN,JP,REST,POSES,CREWC,PALET,hull,
  get MAT(){return MAT??=mats()},set low(v){LOW=v},set gr(v){GR=v}};
})();
