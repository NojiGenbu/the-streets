// Ragdolls: somebody who is hit becomes thirteen heavy balls held together by bones, with gravity, friction and joints that only bend so far.
// The same idea as the falls in The Streets PvP, made for the street: walls of the neighbourhood stop a body, and people can get back up.
const LIMP=(()=>{const{X}=KIT,SIZE=.56,HR=0,HL=1,AR=2,AL=3,HEAD=4,ER=5,NR=6,EL=7,NL=8,KR=9,FR=10,KL=11,FL=12,N=13;
// ---- tune the falls here
const GRAV=6.2,AIR=.3,RUB=13,BOUNCE=.24,FAST=6.5,STEP=1/120,ROUNDS=9;
const THICK=[.095,.095,.085,.085,.205,.05,.05,.05,.05,.065,.05,.065,.05].map(v=>v*SIZE),LIGHT=[.5,.5,.55,.55,.6,1.3,1.6,1.3,1.6,1.1,1.4,1.1,1.4];
const SHARE=[.72,.72,1.1,1.1,.85,.85,.7,.85,.7,.5,.35,.5,.35];
const V=()=>new X.Vector3,Q=()=>new X.Quaternion,M4=new X.Matrix4,DOWN=new X.Vector3(0,-1,0),UP=new X.Vector3(0,1,0),JOINTS=['Head','ArmR','HandR','ArmL','HandL','LegR','FootR','LegL','FootL'];
// one body. push: speed of the hit [x,y,z]. o: buckle (knees give way), spin (radians a second), solids [{x0,z0,x1,z1,h}], ring {x,z,r}, edge
function start(p,push,o={}){p.g.updateMatrixWorld(true);const at=[],way=[],old=[],rest=[],touch=[],R=a=>(Math.random()*2-1)*a;
  const take=(i,j,y=0)=>{at[i]=p.J[j].localToWorld(V().set(0,y,0));way[i]=V();old[i]=V()};
  take(HR,'LegR');take(HL,'LegL');take(AR,'ArmR');take(AL,'ArmL');take(HEAD,'Head',.2);take(ER,'HandR');take(NR,'HandR',-.11);take(EL,'HandL');take(NL,'HandL',-.11);take(KR,'FootR');take(FR,'FootR',-.1);take(KL,'FootL');take(FL,'FootL',-.1);
  const B=[],stick=(a,b,k=1,w=1)=>{const l=at[a].distanceTo(at[b]);B.push([a,b,l*k,l,w])},apart=(a,b,d,w=.5)=>B.push([a,b,d*SIZE,99,w]);
  stick(HR,HL);stick(AR,AL);stick(HR,AR);stick(HL,AL);stick(HR,AL);stick(HL,AR);stick(HEAD,AR,.97);stick(HEAD,AL,.97);
  const neck=(p.J.Head.userData.y+p.J.Body.userData.y+.2-p.J.LegR.userData.y)*SIZE;for(const h of[HR,HL])B.push([HEAD,h,neck*.9,neck*1.03,.6]);
  for(const[a,b]of[[AR,ER],[ER,NR],[AL,EL],[EL,NL],[HR,KR],[KR,FR],[HL,KL],[KL,FL]])stick(a,b);
  for(const[a,b,d,w]of[[AR,NR,.11],[AL,NL,.11],[HR,FR,.1],[HL,FL,.1],[KR,KL,.125],[FR,FL,.11],[KR,AR,.16],[KL,AL,.16],[ER,HL,.17],[EL,HR,.17],[NR,HL,.13],[NL,HR,.13],[NR,AL,.13],[NL,AR,.13],[HEAD,NR,.22,.2],[HEAD,NL,.22,.2],[HEAD,ER,.2,.2],[HEAD,EL,.2,.2],[HEAD,KR,.27],[HEAD,KL,.27]])apart(a,b,d,w);
  const r={p,at,way,t:0,still:0,rest:false,landed:0,left:0,from:null,o},up=V(),fore=V(),t1=V(),t2=V(),t3=V();
  const axes=()=>{up.copy(at[AR]).add(at[AL]).sub(at[HR]).sub(at[HL]).normalize();t1.copy(at[AL]).sub(at[AR]).add(at[HL]).sub(at[HR]);fore.crossVectors(t1,up).normalize()};
  // another hit, also on somebody who is already flying
  r.hit=(x,y,z,k={})=>{axes();r.rest=false;r.still=0;const s=(k.spin??0)+R(.5),b=k.buckle||0,mid=r.mid(),ax=V().set(z,0,-x).normalize();for(let i=0;i<N;i++){const q=SHARE[i];way[i].x+=x*q+R(.1);way[i].y+=y*(.55+q*.45)+R(.05);way[i].z+=z*q+R(.1);if(k.flip)way[i].add(t1.copy(at[i]).sub(mid).cross(ax).multiplyScalar(-k.flip));if(i===AR||i===HR)way[i].addScaledVector(fore,s*.55);if(i===AL||i===HL)way[i].addScaledVector(fore,-s*.55);if(i===KR||i===KL){way[i].addScaledVector(fore,b*(.7+R(.25)));way[i].y-=.18*b}}};
  r.mid=()=>V().copy(at[HR]).add(at[HL]).add(at[AR]).add(at[AL]).multiplyScalar(.25);r.low=()=>Math.min(...at.map((a,i)=>a.y-THICK[i]));
  const hinge=(a,m,e,sign)=>{t1.copy(at[e]).sub(at[a]);const l=t1.length();if(l<1e-4)return;t1.divideScalar(l);t2.copy(fore).multiplyScalar(sign);t2.addScaledVector(t1,-t2.dot(t1));const f=t2.length();if(f<.3)return;t2.divideScalar(f);const bad=-t3.copy(at[m]).sub(at[a]).dot(t2);if(bad<=0)return;at[m].addScaledVector(t2,bad*.35);at[a].addScaledVector(t2,-bad*.09);at[e].addScaledVector(t2,-bad*.17)};
  const collide=i=>{const q=at[i],d=THICK[i];if(q.y<d){q.y+=Math.min(d-q.y,.02);touch[i]=1}
    for(const s of o.solids||[]){const cx=Math.max(s.x0,Math.min(s.x1,q.x)),cy=Math.min(s.h,q.y),cz=Math.max(s.z0,Math.min(s.z1,q.z)),dx=q.x-cx,dy=q.y-cy,dz=q.z-cz,l=Math.hypot(dx,dy,dz);if(l>=d)continue;if(l>1e-6){const k=Math.min(d-l,.02)/l;q.x+=dx*k;q.y+=dy*k;q.z+=dz*k}else{const e=[q.x-s.x0,s.x1-q.x,q.z-s.z0,s.z1-q.z,s.h-q.y],n=e.indexOf(Math.min(...e)),k=Math.min(e[n]+d,.02);if(n===0)q.x-=k;else if(n===1)q.x+=k;else if(n===2)q.z-=k;else if(n===3)q.z+=k;else q.y+=k}touch[i]=1}
    if(o.ring){const dx=q.x-o.ring.x,dz=q.z-o.ring.z,l=Math.hypot(dx,dz);if(l>o.ring.r){const k=Math.min(l-o.ring.r,.02)/l;q.x-=dx*k;q.z-=dz*k}}
    if(o.edge){const e=o.edge;q.x=Math.max(-e.x,Math.min(e.x,q.x));q.z=Math.max(e.z0,Math.min(e.z1,q.z))}
    if(i<=HEAD&&o.others)for(const b of o.others){if(b===r)continue;for(let k=0;k<=HEAD;k++){t1.copy(q).sub(b.at[k]);const near=THICK[i]+THICK[k],l=t1.length();if(l<near&&l>1e-4)q.addScaledVector(t1,Math.min((near-l)*.5,.004)/l)}}};
  const move=h=>{for(let i=0;i<N;i++){const w=way[i];w.y-=GRAV*h;w.multiplyScalar(1-AIR*h);const l=w.length();if(l>FAST)w.multiplyScalar(FAST/l);old[i].copy(at[i]);at[i].addScaledVector(w,h);touch[i]=0}
    for(let n=0;n<ROUNDS;n++){for(const[a,b,lo,hi,w]of B){t1.copy(at[b]).sub(at[a]);const l=t1.length(),want=l<lo?lo:l>hi?hi:l;if(l===want||l<1e-5)continue;t1.multiplyScalar((l-want)/l*w/(LIGHT[a]+LIGHT[b]));at[a].addScaledVector(t1,LIGHT[a]);at[b].addScaledVector(t1,-LIGHT[b])}
      axes();hinge(HR,KR,FR,1);hinge(HL,KL,FL,1);hinge(AR,ER,NR,-1);hinge(AL,EL,NL,-1);for(let i=0;i<N;i++)collide(i)}
    let fast=0;for(let i=0;i<N;i++){const hit=-way[i].y;t1.copy(at[i]).sub(old[i]).divideScalar(h);if(touch[i]){if(hit>.7){if(i<=HEAD)r.landed=Math.max(r.landed,hit);t1.y=Math.max(t1.y,hit*BOUNCE)}const k=Math.max(0,1-RUB*h);t1.x*=k;t1.z*=k}way[i].copy(t1);fast=Math.max(fast,t1.length())}
    r.still=fast<.09?r.still+h:0;if(r.still>.25)r.rest=true};
  r.tick=dt=>{r.landed=0;r.t+=dt;if(r.rest)return;r.left=Math.min(.1,r.left+dt);if(r.left<.0035)return;const n=Math.ceil(r.left/STEP),h=r.left/n;r.left=0;for(let i=0;i<n;i++)move(h)};
  // puts the drawn person where the balls are: every limb swings the shortest way to its new direction
  const chest=Q(),inv=Q(),W={};r.pose=()=>{axes();t2.crossVectors(up,fore);chest.setFromRotationMatrix(M4.makeBasis(t2,up,fore));const g=p.g,hip=t3.copy(at[HR]).add(at[HL]).multiplyScalar(.5);g.quaternion.copy(chest);g.position.copy(hip).sub(t1.set(0,p.J.LegR.userData.y*SIZE,0).applyQuaternion(chest));p.hips.position.set(0,0,0);p.J.Body.quaternion.identity();
    const swing=(j,par,rest,a,b)=>{const q=(W[j]??=Q()),w=par?W[par]:chest;t1.copy(rest).applyQuaternion(w);t2.copy(b).sub(a).normalize();inv.setFromUnitVectors(t1,t2);q.copy(inv).multiply(w);p.J[j].quaternion.copy(inv.copy(w).invert().multiply(q))};
    swing('Head',null,UP,t3.copy(at[AR]).add(at[AL]).multiplyScalar(.5),at[HEAD]);swing('ArmR',null,DOWN,at[AR],at[ER]);swing('HandR','ArmR',DOWN,at[ER],at[NR]);swing('ArmL',null,DOWN,at[AL],at[EL]);swing('HandL','ArmL',DOWN,at[EL],at[NL]);swing('LegR',null,DOWN,at[HR],at[KR]);swing('FootR','LegR',DOWN,at[KR],at[FR]);swing('LegL',null,DOWN,at[HL],at[KL]);swing('FootL','LegL',DOWN,at[KL],at[FL]);
    if(r.t<.07&&r.from)mix(p,r.from,1-r.t/.07)};
  // which way somebody faces once they sit up from here
  r.facing=()=>{axes();const s=fore.y>0?-1:1;return Math.hypot(up.x,up.z)<.3?Math.atan2(fore.x,fore.z):Math.atan2(up.x*s,up.z*s)};
  r.from=shot(p);axes();r.hit(...push,o);return r}
// remember how somebody is drawn, and mix that into how they are drawn now
const shot=p=>({at:p.g.position.clone(),q:p.g.quaternion.clone(),h:p.hips.position.clone(),b:p.J.Body.quaternion.clone(),j:JOINTS.map(j=>p.J[j].quaternion.clone())});
const TQ=new X.Quaternion;const turn=(q,a,k)=>{TQ.copy(q);q.copy(TQ.slerp(a,k))};
function mix(p,s,k){if(k<=0)return;p.g.position.lerp(s.at,k);turn(p.g.quaternion,s.q,k);p.hips.position.lerp(s.h,k);turn(p.J.Body.quaternion,s.b,k);JOINTS.forEach((j,i)=>turn(p.J[j].quaternion,s.j[i],k))}
return{start,shot,mix,SIZE}})();
