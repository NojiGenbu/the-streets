// People: ten stiff parts each, on a small skeleton that walks, kneels, waves and carries.
const FOLK=(()=>{
const{X,make,at,use,part,PACK,JN,JP,REST,POSES,PALET,CREWC,HOLD,lin,ball,ring}=KIT,D=Math.PI/180,SIZE=.56;
CREWC.push(['#2f8f86','#1d5a55'],['#c8508c','#7d2f57'],['#3f6fc4','#274578']); // more colours to choose from
const COLORS=[3,0,1,5,6,7];
// Which packed colours are skin on someone: those that hands and head share. Their strongest one is the skin tone.
const seen=(n,j)=>{const c={};for(const k of part(n+'~'+j).k)if(!/^[gAB]/.test(PALET[k]))c[k]=(c[k]||0)+1;return c};
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),warm=h=>{const[r,g,b]=rgb(h);return r>g&&g>b&&r-b>24&&r>70};
const SKINS={};const skin=n=>SKINS[n]??=(()=>{const a=seen(n,'HandR'),b=seen(n,'Head'),set=Object.keys(b).filter(k=>warm(PALET[k])&&a[k]),top=(set.length?set:Object.keys(b).filter(k=>warm(PALET[k]))).sort((x,y)=>b[y]-b[x])[0];return{set:new Set(set.map(k=>PALET[k].toLowerCase())),top:top&&PALET[top]}})();
const PAINTS={};function paintFor(body,head){if(body===head)return null;const id=body+'>'+head;return PAINTS[id]??=(()=>{const a=skin(body),b=skin(head);if(!a.top||!b.top)return null;const A=rgb(a.top),B=rgb(b.top),f=h=>{const q=h.slice(1).toLowerCase();if(!a.set.has(q))return h;return'#'+rgb(q).map((v,i)=>Math.max(0,Math.min(255,Math.round(v*B[i]/A[i]))).toString(16).padStart(2,'0')).join('')};Object.defineProperty(f,'name',{value:id});return f})()}
const HAVE=new Set(PACK.m.map(m=>m[0])),LIMB={};const limb=(n,j,c,paint,fine)=>{if(fine&&HAVE.has(n+' hi~'+j))n+=' hi';return LIMB[n+j+c+(paint?.name||'')]??=make(()=>use(n+'~'+j,c,paint))};
// look: {head, body, color, chain}
function person(look,fine=false){const{head,body=head,color=4,chain=0}=look,root=new X.Group,hips=new X.Group,pv=PACK.piv[body],hv=PACK.piv[head],J={},paint=paintFor(body,head);root.add(hips);root.scale.setScalar(SIZE);
  JN.forEach((j,i)=>{const g=new X.Group,p=JP[i],q=pv[i],b=p<0?[0,0,0]:pv[p];g.rotation.order='YXZ';g.position.set(q[0]-b[0],q[1]-b[1],q[2]-b[2]);const m=(j==='Head'?limb(head,j,color,null,fine):limb(body,j,color,paint,fine)).clone();m.traverse(o=>{if(o.userData.k==='m'){o.material=WORLD.PEOPLE;o.castShadow=true}});g.add(m);(p<0?hips:J[JN[p]]).add(g);g.userData.y=g.position.y;J[j]=g});
  if(body==='Granny')J.HandR.add(mark(make(()=>at(0,-.11,.03,()=>use('prop hold cane')))));if(body==='Religious OG')J.HandL.add(mark(make(()=>at(0,-.1,.05,()=>use('prop hold book')))));
  if(chain){const H=KIT.hull([body+'~Body']),neck=pv[1][1]-pv[0][1];J.Body.add(mark(make(()=>{for(let k=0;k<chain;k++){const wide=.085+.03*k,drop=.085+.055*k,Z=(x,y)=>Math.max(H([x,y,0],[0,0,1],.05),.1);for(let i=0;i<17;i++){const q=i/8-1,x=q*wide,y=neck-.02-drop*(1-q*q);ball(x,y,Z(x,y)+.006,.015,.015,.015,'#ffcf2e',1,6,4)}const y=neck-.045-drop;ball(0,y,Z(0,y)+.014,.04,.04,.016,'#ffe27a',1,10,6)}})))}
  const A={};for(const j of JN)A[j]=[0,0,0];return{g:root,hips,J,A,look,t:Math.random()*9,pose:'stand',speed:0,held:null,hy:0,ph:0,v:0,slow:0,on:0,foot:0,was:null}}
const mark=g=>{g.traverse(o=>{if(o.userData.k==='m')o.material=WORLD.PEOPLE});return g};
function hold(p,k){if(p.held){p.J.HandR.remove(p.held);p.held=null}if(k){p.held=mark(make(()=>HOLD[k]()));p.held.position.set(0,-.1,.03);p.held.scale.setScalar(k==='duffel'?1:1.1);p.J.HandR.add(p.held)}}
const STILL={...POSES,guard:{ArmR:[52,0,-16],HandR:[82,0,0],ArmL:[60,0,16],HandL:[78,0,0],Body:[5,0,0],LegL:[10,0,0],LegR:[-10,0,0]},wind:{ArmR:[-42,0,-34],HandR:[96,0,0],ArmL:[58,0,14],HandL:[70,0,0],Body:[-5,26,0],LegR:[-16,0,0],LegL:[14,0,0]},punch:{ArmR:[96,0,2],HandR:[2,0,0],ArmL:[30,0,16],HandL:[92,0,0],Body:[14,-24,0],LegL:[24,0,0],LegR:[-22,0,0]},wave:{ArmR:[150,0,-24],HandR:[20,0,0],Head:[-4,0,0]},talk:{ArmR:[30,0,-12],HandR:[60,0,0],ArmL:[18,0,12],HandL:[40,0,0]},phone:{ArmR:[62,0,-34],HandR:[128,0,10],Head:[4,0,-10]},cook:{ArmR:[40,-10,-6],HandR:[40,0,0],ArmL:[40,10,6],HandL:[40,0,0],Head:[12,0,0]}};
// ---- walking. A foot on the ground stays where it is while the body travels over it, so the steps always fit the speed.
// Lengths are those of the models: hip to knee, knee to sole, and the heel and toe of a shoe. Angles are in radians, forward is plus.
const THIGH=.088,SHIN=.15,HEEL=.07,TOE=.115,HIP=THIGH+SHIN;
const GAIT={steps:v=>.16+.148*v,               // how far one step carries somebody (v and steps are in body sizes, about one body length)
  front:k=>.5+.24*k,back:k=>.62+.3*k,          // how far a leg reaches forward and pushes back; k is 0 for a stroll, 1 for a run
  knee:k=>.16+.2*k,kick:k=>.75+.75*k,hop:k=>.035*k,stroll:1.1,run:3.2};
const mixin=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
// the leg at angle q while it carries the body: [thigh, shin, how far the body is past the heel, how high the hip is]
const carry=(q,k,A,B)=>{const bend=GAIT.knee(k)*Math.cos(Math.max(-1,Math.min(1,q/(q>0?A:B)))*1.35),a=q+bend*.8,b=q-bend*.5;return[a,b,(b>0?HEEL*Math.cos(b):HEEL+TOE-TOE*Math.cos(b))-SHIN*Math.sin(b)-THIGH*Math.sin(a),THIGH*Math.cos(a)+SHIN*Math.cos(b)+(b>0?HEEL:-TOE)*Math.sin(b)]};
function gait(v){const k=Math.max(0,Math.min(1,(v-GAIT.stroll)/(GAIT.run-GAIT.stroll))),A=GAIT.front(k),B=GAIT.back(k),on=carry(A,k,A,B),off=carry(-B,k,A,B),hold=off[2]-on[2];return{k,A,B,on,off,hold,step:Math.max(hold,GAIT.steps(v))}}
// one leg at distance x into its own two steps: [thigh, shin, hip height or null while it is in the air]
function leg(G,x){if(x<G.hold){let lo=-G.B,hi=G.A;const want=G.on[2]+x;for(let i=0;i<13;i++){const m=(lo+hi)/2;if(carry(m,G.k,G.A,G.B)[2]<want)hi=m;else lo=m}const c=carry((lo+hi)/2,G.k,G.A,G.B);return[c[0],c[1],c[3]]}
  const u=(x-G.hold)/(2*G.step-G.hold),s=ease(u),up=Math.sin(Math.PI*Math.min(1,u*1.12));return[mixin(G.off[0],G.on[0],s)+.22*up,mixin(G.off[1],G.on[1],s)-GAIT.kick(G.k)*up*(1-u*.45),null,u]}
// a foot in the air must clear the ground: the thigh comes up as far as that takes
const reach=(a,b)=>THIGH*Math.cos(a)+SHIN*Math.cos(b)+(b>0?HEEL:-TOE)*Math.sin(b),lift=(q,y)=>{const want=y-.022*Math.sin(Math.PI*q[3]);if(reach(q[0],q[1])<=want)return;let lo=0,hi=1;for(let i=0;i<9;i++){const m=(lo+hi)/2;if(reach(q[0]+(1.25-q[0])*m,q[1]*(1-m*.6))>want)lo=m;else hi=m}hi*=ease(Math.min(1,q[3]*4));q[0]+=(1.25-q[0])*hi;q[1]*=1-hi*.6};
function stride(p,v){const G=gait(v),L=2*G.step,x=p.ph*L,R=leg(G,x),Q=leg(G,(x+G.step)%L);let y=R[2]??Q[2];if(y==null){const t=(x%G.step-G.hold)/(G.step-G.hold);y=mixin(G.off[3],G.on[3],t)+GAIT.hop(G.k)*4*t*(1-t)}for(const q of[R,Q])if(q[2]==null)lift(q,y);
  return{k:G.k,R,Q,y:y-HIP,s:Math.cos((p.ph-G.hold/L*.05)*2*Math.PI)}}
function move(p,dt){p.t+=dt;const T={};for(const j of JN)T[j]=[...(REST[j]||[0,0,0])];const P=STILL[p.pose]||{};for(const j in P)if(j!=='hips')T[j]=[...P[j]];let hy=P.hips?.[1]||0;const t=p.t;
  // what counts is the ground really covered since the last frame: somebody who pushes against a wall does not run on the spot
  const g=p.g.position,o=p.was,far=o?Math.hypot(g.x-o[0],g.z-o[1]):0,turned=o?Math.atan2(Math.sin(p.g.rotation.y-o[2]),Math.cos(p.g.rotation.y-o[2])):0;p.was=[g.x,g.z,p.g.rotation.y];
  const gone=(far>.6?p.speed*dt:far)/SIZE,now=dt>0&&p.speed>.05?Math.min(gone/dt,9):0,walks=now>.12;
  p.v+=(now-p.v)*(1-Math.exp(-dt*16));p.slow+=(now-p.slow)*(1-Math.exp(-dt*6.5));const lean=Math.max(-1,Math.min(1,(now-p.slow)/3));
  if(walks){if(p.on<=0){p.ph=p.foot=p.foot?0:.5;p.ph+=.12;p.v=now}p.on=Math.min(1,p.on+dt*10);const V=Math.max(p.v,.3);p.ph=(p.ph+gone/(2*gait(V).step))%1;const m=stride(p,V),k=m.k,s=m.s,d=1/D;
    T.LegR[0]=m.R[0]*d;T.FootR[0]=(m.R[1]-m.R[0])*d;T.LegL[0]=m.Q[0]*d;T.FootL[0]=(m.Q[1]-m.Q[0])*d;hy=m.y;const w=24+26*k;
    if(!p.held){T.ArmR=[-w*s+6*k,0,-9-5*k];T.HandR[0]=20+52*k}T.ArmL=[w*s+6*k,0,9+5*k];T.HandL[0]=20+52*k;
    T.Body=[3+9*k+14*lean,-(5+6*k)*s,-turned/Math.max(dt,.004)*1.3*k];T.Body[2]=Math.max(-9,Math.min(9,T.Body[2]));T.Head=[-2-6*k-6*lean,(4+5*k)*s,0]}
  else{p.on=Math.max(0,p.on-dt*12);if(p.pose==='stand'||p.pose==='fold'){T.Body[0]+=Math.sin(t*1.7)*1.1+16*lean;T.Head[0]-=8*lean;T.Head[1]+=Math.sin(t*.43)*14;T.ArmR[2]-=Math.sin(t*1.7)*1.4;T.ArmL[2]+=Math.sin(t*1.7)*1.4}}
  if(p.pose==='wave')T.ArmR[2]=-24+Math.sin(t*11)*20;if(p.pose==='kneel')T.ArmR[0]+=Math.sin(t*9)*12;if(p.pose==='dance'){const s=Math.sin(t*6.2);T.Body=[4,s*16,s*5];T.Head=[Math.abs(s)*9,-s*8,0];T.ArmR=[70+s*30,0,-20];T.ArmL=[70-s*30,0,20];T.HandR[0]=70;T.HandL[0]=70;T.LegR[0]=Math.max(0,s)*24;T.FootR[0]=-Math.max(0,s)*34;T.LegL[0]=Math.max(0,-s)*24;T.FootL[0]=-Math.max(0,-s)*34;hy=-.01+Math.abs(s)*.02}
  if(p.held&&walks)T.ArmR=[14-5*Math.cos(p.ph*4*Math.PI),0,-10];
  const e=1-Math.exp(-dt*(p.pose==='punch'?34:14));const sure=e+(1-e)*p.on*(walks?1:0);p.hy+=(hy-p.hy)*Math.min(sure,1-Math.exp(-dt*45));p.hips.position.set(0,p.hy,0);const B=p.A.Body[0];
  for(const j of JN){const a=p.A[j],q=T[j];for(let i=0;i<3;i++)a[i]+=(q[i]-a[i])*(!walks?e:/^(Leg|Foot)/.test(j)?sure:Math.min(1,e*1.8));const rx=j==='Body'||j==='Head'?a[0]:j.startsWith('Arm')?-(a[0]+2*B):-a[0];p.J[j].rotation.set(rx*D,-a[1]*D,a[2]*D)}}
// Portraits for the talk boxes, taken with the same models.
let ST=null;function photo(look,w=232,h=232,full=false){ST??=(()=>{const g=new X.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),s=new X.Scene,a=new X.DirectionalLight('#ffe0b8',3.4),b=new X.HemisphereLight('#c4cbe4','#7a5a4c',1.7);a.position.set(-2,3,3.4);s.add(a,b);return{g,s,c:new X.PerspectiveCamera(24,1,.1,30)}})();
  const p=person(look,true),S=ST;p.g.scale.setScalar(1);for(let i=0;i<30;i++)move(p,.05);S.s.add(p.g);p.g.rotation.y=full?-.3:-.25;S.g.setSize(w,h,false);S.c.aspect=w/h;const y=full?.48:.7;S.c.position.set(0,y+.08,full?2.75:1.62);S.c.lookAt(0,y,0);S.c.updateProjectionMatrix();S.g.render(S.s,S.c);S.s.remove(p.g);return S.g.domElement.toDataURL('image/png')}
return{person,move,hold,photo,skin,COLORS}})();
