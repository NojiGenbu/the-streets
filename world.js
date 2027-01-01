// The neighbourhood: where everything stands, what blocks the way, and how it looks at each hour.
// One unit is one map tile of the card game. x runs east, z runs south (towards the camera), y is up.
const WORLD=(()=>{
const{X,rnd,pick,make,at,box,ball,tube,use,home,block,palm,tree,bags,tyres,barrel,bin,crates,lamp,couch,stall,fence,wreck,prop,shop,board,mix,MAT}=KIT;
KIT.gr=.8;
const EDGE={x:13.5,z0:-2.15,z1:8.75},SHOP=1.5; // how far you can walk, and how large shops are beside people
const SCN=new X.Scene,walls=[],builds=[],tall=[],pools=[];
const wall=(x,z,w,d)=>walls.push([x-w/2,z-d/2,x+w/2,z+d/2]);
const put=(f,x=0,z=0,ry=0,s=1,ao=0)=>{const g=make(f,ao);g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);SCN.add(g);return g};
// Shops stand in a row along Main Street with their doors to the south.
const SHOPS={AUTO:-10.9,TACOS:-8.1,LAUNDRY:-5.4,BARBER:-2.7,PAWN:0,LIQUOR:2.7,DONUTS:5.4,SMOKES:8.1,PIZZA:10.9},SHOPZ=-3.05;
const HOMES={me:[-8.2,3.95],granny:[7.3,3.95],og:[10.6,3.95],a:[-11.4,3.95]},CLUB=[-5.72,3.85];
const LAMPS=[[-12.1,-1.35],[-6.75,-1.35],[-1.35,-1.35],[4.05,-1.35],[9.5,-1.35],[-9.9,6.2],[-4.4,6.2],[0,6.2],[4.6,6.2],[9,6.2]];
const PLANTS=[[6.2,5.55],[7.3,5.85],[8.4,5.55],[-4,1.55],[4.05,1.55],[-2.5,5.75],[2,5.75]]; // the first three are Granny's
const WRECKS=[[-4.9,.75],[11.6,6.9]];
const TRASH=[[-11.9,-1.7],[-9.5,-1.6],[-6.8,-2],[-4.1,-1.6],[-1.3,-2],[1.4,-1.7],[4.1,-2],[6.8,-1.6],[9.4,-2],[12.2,-1.6],[-12.4,1.7],[-6.4,1.7],[-1.4,1.7],[6.1,1.7],[12.3,1.8],[-3.2,3.1],[-.4,4.9],[1.1,2.7],[-4.75,4.95],[5.4,4.5],[-11.8,6],[-6.9,8.4],[-1.7,8.4],[3.2,8.4],[8,8.4],[12.2,8.3]];
const BOOKS=[[12.5,4.4],[-3.4,5.3],[-12.5,3]],DROPS=[[-12.6,8.4],[-3.6,8.45],[-12.4,-1.9],[3.4,5.6]];
// ---- the ground, painted from above
function ground(){const W=32,H=22,K=128,cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d'),r=rnd(9);g.setTransform(K,0,0,K,16*K,8*K);
  const rect=(x,y,w,h,c,q=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()},line=(x1,y1,x2,y2,w,c,dash=[])=>{g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])},disc=(x,y,a,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,a,0,7);g.fill()};
  rect(-16,-8,32,22,'#8b8a52');
  for(let i=0;i<32;i++)for(let j=0;j<22;j++)if((i+j)&1)rect(i-16,j-8,1,1,'#84834d');
  rect(-16,-5,32,3.85,'#a39a8a');                                             // pavement along the shops
  for(let i=-16;i<16;i+=.5)line(i,-2.3,i,-1.15,.014,'#857d70');line(-16,-1.72,16,-1.72,.014,'#857d70');
  const road=(x,y,w,h)=>{rect(x-.1,y-.1,w+.2,h+.2,'#b9b1a1',.12);rect(x,y,w,h,'#4b4c52',.06)};
  rect(-16,1.1,32,.95,'#a39a8a');rect(-16,5.95,32,.5,'#a39a8a');rect(-16,7.95,32,1.1,'#a39a8a');for(let i=-16;i<16;i+=.5){line(i,1.1,i,2.05,.014,'#857d70');line(i,5.95,i,6.45,.014,'#857d70');line(i,7.95,i,9.05,.014,'#857d70')}
  rect(-14.4,1.1,2.1,6,'#a39a8a');rect(12.3,1.1,2.1,6,'#a39a8a');
  road(-16,-1.1,32,2.1);road(-16,6.5,32,1.35);for(const x of[-15.6,14])road(x,-1.1,1.6,9);rect(-15.9,-1,31.8,1.9,'#4b4c52');rect(-15.9,6.55,31.8,1.25,'#4b4c52');
  line(-16,-.08,16,-.08,.045,'#d0a13f');line(-16,.02,16,.02,.045,'#d0a13f');line(-16,7.17,16,7.17,.045,'#c9c3b4',[.35,.35]);
  for(const x of[-1.35,6.75])for(let i=0;i<7;i++)rect(x-.38,-1+i*.29,.76,.16,'#d8d2c4',.02);for(let i=0;i<5;i++)rect(-.38,6.6+i*.26,.76,.14,'#d8d2c4',.02);
  // the park: paths, a half court and the garden
  rect(-4.6,2.05,9.4,3.9,'#7f9448',.2);for(let i=0;i<260;i++)disc(-4.5+r()*9.2,2.15+r()*3.7,.02+r()*.04,pick(r,['#6d8340','#93a856','#889c4c']));
  g.strokeStyle='#c8b288';g.lineWidth=.62;g.lineCap='round';g.beginPath();g.moveTo(-4.2,2.2);g.quadraticCurveTo(-1,3.4,-.2,4.1);g.quadraticCurveTo(.4,4.8,.1,6);g.moveTo(-1.35,2);g.lineTo(-.9,3.4);g.stroke();disc(-.35,4.1,.78,'#c8b288');
  rect(1.35,2.3,3.1,2.9,'#b8654c',.05);g.strokeStyle='#f3e7cf';g.lineWidth=.045;g.strokeRect(1.5,2.45,2.8,2.6);g.beginPath();g.arc(2.9,2.45,1.05,0,Math.PI);g.stroke();g.strokeRect(2.45,2.45,.9,1.05);g.beginPath();g.arc(2.9,3.5,.45,0,Math.PI);g.stroke();
  // front yards and paths to the doors
  for(const k in HOMES){const[x]=HOMES[k];rect(x-1.35,2.35,2.7,3.6,k==='me'?'#8f9a50':'#87904c',.1);rect(x-.02,4.6,.5,1.4,'#b7a98f',.06)}
  // wear: patches, cracks, oil and gum
  for(let i=0;i<40;i++){const y=r()<.6?-.9+r()*1.7:6.65+r()*.9;g.save();g.translate(r()*30-15,y);g.rotate(r()*.3-.15);g.globalAlpha=.5;rect(0,0,.2+r()*.6,.15+r()*.25,pick(r,['#3b3c41','#5a5b61']),.02);g.restore()}
  for(let i=0;i<90;i++){let x=r()*30-15,y=r()*14-4;g.strokeStyle='#1a181b55';g.lineWidth=.011;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-.5)*.28;y+=(r()-.5)*.2;g.lineTo(x,y)}g.stroke()}
  for(const[x,y]of[[-7.5,.5],[3,-.6],[9,.5],[-3,7.3],[7,7.1]]){disc(x,y,.15,'#2c2d31');line(x-.1,y-.04,x+.1,y-.04,.02,'#6a6b6e');line(x-.1,y+.04,x+.1,y+.04,.02,'#6a6b6e')}
  const t=new X.CanvasTexture(cv);t.colorSpace=X.SRGBColorSpace;t.anisotropy=8;const m=new X.Mesh(new X.PlaneGeometry(W,17.05),new X.MeshLambertMaterial({map:t}));t.repeat.set(1,17.05/H);t.offset.set(0,1-17.05/H);m.rotation.x=-Math.PI/2;m.position.set(0,0,-8+17.05/2);m.receiveShadow=true;SCN.add(m);return m}
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.4,'#ffffff66');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new X.CanvasTexture(c)})();
const pool=(x,z,r,c)=>{const m=new X.Mesh(new X.PlaneGeometry(r*2,r*2),new X.MeshBasicMaterial({map:glow,color:c,transparent:true,opacity:0,blending:X.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.02+pools.length*.0006,z);m.userData.on=true;SCN.add(m);pools.push(m);return m};
// A building can go see-through when it stands between the camera and you.
const building=(g,x,z,w,d,h)=>{wall(x,z,w,d);builds.push({g,b:new X.Box3(new X.Vector3(x-w/2,0,z-d/2),new X.Vector3(x+w/2,h,z+d/2)),out:false});return g};
const GONE={};for(const k of['m','g','l','s']){const m=MAT[k].clone();m.transparent=true;m.opacity=.2;m.depthWrite=false;GONE[k]=m}
const ghost=(b,on)=>{if(b.out===on)return;b.out=on;b.g.traverse(o=>{if(o.userData.k){o.material=(on?GONE:MAT)[o.userData.k]}})};
const BOARDS={},LAMPG=[],PLANTG=[],WRECKG=[],MYTHINGS={};
function hoop(){tube(0,0,0,.05,.04,1.15,'#59606c',8);box(0,1,.12,.72,.46,.03,'#f3ead6',.01);box(0,1.06,.14,.3,.2,.012,'#c9473f',.004);at(0,1.02,.3,()=>KIT.ring(0,0,0,.13,.014,'#e8632f',16,6),0,Math.PI/2)}
const bench=()=>{box(0,.1,0,.62,.03,.17,'#9a6a42',.008);at(0,.13,-.085,()=>box(0,0,0,.62,.14,.025,'#8a5c38',.008),0,-.15);for(const s of[-1,1])box(s*.24,0,0,.04,.11,.15,'#3e414b',.008)};
const planter=()=>{box(0,0,0,.44,.15,.3,'#a2613f',.025);box(0,.135,0,.38,.03,.24,'#4a3526',.01)};
const bloom=n=>{const c=['#e8546a','#ffb52e','#f7e3ef','#c77be0'];for(let i=0;i<5;i++)at((i-2)*.075,.15,(i%2-.5)*.08,()=>{tube(0,0,0,.008,.006,.05+.04*n,'#4f8a3c',5);ball(.02,.03+.02*n,0,.035,.02,.03,'#5fa046',1,6,4);if(n>1)ball(0,.07+.04*n,0,.03+.006*n,.028,.03+.006*n,c[i%4],1,7,5)})};
const dry=()=>{for(let i=0;i<4;i++)at((i-1.5)*.08,.15,0,()=>tube(0,0,0,.008,.004,.07,'#8a7a45',5),0,0,(i-1.5)*.35)};
const deadLamp=()=>{tube(0,0,0,.045,.035,.05,'#4a5276',8);tube(0,.05,0,.018,.016,.72,'#4a5276',8);box(.07,.76,0,.18,.03,.03,'#4a5276',.01);ball(.14,.74,0,.045,.04,.045,'#3b3f4a',1,8,6)};
const planks=()=>{for(const[y,a]of[[.12,.05],[.26,-.06],[.4,.04]])at(0,y,.475,()=>box(0,0,0,.84,.075,.025,y>.2?'#9a7248':'#84603b',.006),0,0,a);at(.02,.19,.5,()=>box(0,0,0,.3,.14,.012,'#efe3c4',.004));};
// What makes a house a bando, in any town: the sprayed sign, boarded windows, junk in the yard and a fire going. x, z: the middle of the house.
function bando(x,z){put(()=>{at(0,.84,.5,()=>{box(0,-.03,-.03,1.02,.34,.03,'#6b4a32',.006);board('THE BANDO','#ff5a48',0,0,.02,.27,'#1a1214')},0,0,-.05);for(const s of[-1,1]){tube(s*.42,.56,.47,.02,.02,.3,'#59606c',6);for(const[y,a]of[[.2,.09],[.31,-.07]])at(s*.37,y,.475,()=>box(0,0,0,.3,.065,.025,y>.25?'#9a7248':'#84603b',.005),0,0,a*s)}
    for(const[a,b,h,c]of[[-.56,.3,.16,'#e8453f'],[-.52,.36,.1,'#7dff6a']])box(a,b,.455,.02,h,.012,c,.002)},x,z,0,1.15);
  const junk=(f,dx,dz,a,s,w)=>{put(f,x+dx,z+dz,a,s);if(w)wall(x+dx,z+dz,w,w)};junk(barrel,-.85,1.5,0,1.35,.26);junk(tyres,-1.05,.8,.4,1.3,.26);junk(bags,1.05,.72,.6,1.35);junk(crates,.98,1.95,.5,1.2,.34);put(couch,x+.98,z+1.3,-Math.PI/2,1.3);wall(x+.98,z+1.3,.26,.56);pool(x-.85,z+1.5,1.1,'#ff7a2a');pool(x,z+1,1.2,'#ff8a5a')}
function build(){ground();const r=rnd(31);
  for(const n in SHOPS){const x=SHOPS[n];building(put(()=>shop(n),x,SHOPZ,0,SHOP,1),x,SHOPZ,1.5,1.5,1.6);pool(x,SHOPZ+1.35,1.15,n==='TACOS'?'#ff9a4a':'#ffcf7a').userData.shop=n}
  for(const n of['LAUNDRY','BARBER','DONUTS']){BOARDS[n]=put(planks,SHOPS[n],SHOPZ,0,SHOP)}
  for(let i=0;i<8;i++){const x=-9.5+i*2.72;put(i%2?bin:crates,x,-3.3,.1,1.35);wall(x,-3.3,.5,.5)}
  const[mx,mz]=HOMES.me;building(put(()=>use('HQ',3),mx,mz,0,SHOP,1),mx,mz-.1,1.45,1.2,1.3);pool(mx,mz+1.2,1,'#ffcf7a');
  for(const[k,c,f]of[['granny','#f2b6c6','#7a5aa0'],['og','#efe0b8','#3f7f6c'],['a','#8d8672','#4a4540']]){const[x,z]=HOMES[k];building(put(()=>home(.82,.7,.42,{c,roof:f,seed:x*3|0,rise:.24}),x,z,0,SHOP*1.1,1),x,z,1.4,1.2,1.25);pool(x,z+1,.9,'#ffcf7a')}
  building(put(()=>shop('STRIP CLUB'),...CLUB,0,SHOP,1),...CLUB,1.5,1.5,1.7);pool(CLUB[0],CLUB[1]+1.3,1.5,'#ff5fb8');
  bando(HOMES.a[0],HOMES.a[1]);
  for(const[x]of Object.values(HOMES))for(const s of[-1,1])put(()=>{for(let i=0;i<5;i++)box(0,0,(i-2)*.24,.03,.2,.06,'#efe6d2',.01);box(0,.13,0,.02,.03,1.2,'#efe6d2',.006);box(0,.05,0,.02,.03,1.2,'#efe6d2',.006)},x+s*1.3,5.2);
  for(const[x]of Object.values(HOMES))for(const s of[-1,1])wall(x+s*1.3,5.2,.08,1.2);
  LAMPS.forEach(([x,z],i)=>{const a=z<0?-Math.PI/2:-Math.PI/2,on=put(lamp,x,z,a,1.55),off=put(deadLamp,x,z,a,1.55),p=pool(x,z+.25,1.7,'#ffb45a');LAMPG.push({on,off,p});wall(x,z,.14,.14)});
  PLANTS.forEach(([x,z],i)=>{put(planter,x,z,0,1.15);PLANTG.push([dry,()=>bloom(1),()=>bloom(2),()=>bloom(3)].map(f=>put(f,x,z,0,1.15)));wall(x,z,.5,.34)});
  WRECKS.forEach(([x,z],i)=>WRECKG.push(put(wreck,x,z,i?.3:0,1.5)));
  // park
  for(const[x,z,s]of[[-4,2.6,1.9],[-3.4,4.5,2.1],[-1.9,2.7,1.7],[1,5.3,1.8],[4.6,5.45,1.6]]){tall.push({g:put(()=>tree(1),x,z,x,s),x,z,out:false});wall(x,z,.2,.2)}
  for(const[x,z,h]of[[-12.3,2.5,1.9],[-4.95,2.5,1.7],[5.5,2.6,1.9],[12.2,5.6,1.7],[-6,8.7,1.8],[2.2,8.75,1.9],[10,8.7,1.7]]){tall.push({g:put(()=>palm(1.05,.1),x,z,x*2,h),x,z,out:false});wall(x,z,.18,.18)}
  put(hoop,2.9,2.3,0,1.05);wall(2.9,2.3,.14,.14);for(const[x,z,a]of[[-.35,3.15,0],[-1.45,4.2,Math.PI/2],[.75,4.2,-Math.PI/2]]){put(bench,x,z,a,1.1);wall(x,z,a?.24:.7,a?.7:.24)}
  put(barrel,-.35,4.1,0,1.5);wall(-.35,4.1,.26,.26);pool(-.35,4.1,1.1,'#ff7a2a');
  for(const[x,z,a]of[[-10.8,-1.35,0],[6.9,1.45,0],[-6.7,5.72,.4]]){put(tyres,x,z,a,1.4);wall(x,z,.26,.26)}
  for(const[x,z]of[[-2.6,-1.35],[8.2,1.4],[-9,8.3]]){put(()=>{tube(0,0,0,.06,.055,.13,'#b8443a',9);ball(0,.14,0,.055,.05,.055,'#b8443a',1,8,6);for(const s of[-1,1])ball(s*.065,.09,0,.025,.025,.025,'#d8b04a',1,6,4)},x,z,0,1.4);wall(x,z,.16,.16)}
  put(()=>use('Parked lowrider'),6.1,.72,0,.5);wall(6.1,.72,1,.46);put(()=>use('Street car'),-9.6,.75,Math.PI,.5);wall(-9.6,.75,1,.46);
  // the canal along the south side
  for(let x=-13;x<14;x+=2)put(()=>fence(1.96),x,9,0,1);
  const water=new X.Mesh(new X.PlaneGeometry(60,3.4),new X.MeshLambertMaterial({color:'#5c7d84'}));water.rotation.x=-Math.PI/2;water.position.set(0,-.5,10.7);SCN.add(water);
  put(()=>{box(0,-.9,9.15,60,.88,.2,'#a98d68',.02);box(0,-.9,12.5,60,.95,.3,'#a98d68',.02)});
  // things you can buy or earn for your own place
  const thing=(k,f,x,z,a=0,s=1)=>{MYTHINGS[k]=put(f,x,z,a,s);MYTHINGS[k].visible=false};
  thing('couch',couch,mx+.85,mz+1.05,-.35,1.35);thing('roses',()=>{for(const s of[-.5,.5])at(s,0,0,()=>{planter();bloom(3)})},mx-.72,mz+1.75,0,1);thing('lowrider',()=>use('Parked lowrider'),mx-.6,6.78,0,.5);
  // bus stop: the way to the rest of the city
  put(()=>{tube(0,0,0,.02,.02,.95,'#59606c',7);board('BUS','#62a8ff',0,.78,0,.2);box(.5,0,-.05,.6,.13,.18,'#7c6a55',.01)},12.6,-1.75,0,1.1);wall(12.9,-1.8,.9,.2);
  // the rest of the city, plain and a little darker, so it stays in the background
  const DIM={};const far=f=>{KIT.low=true;const g=make(f,0,.12);KIT.low=false;g.traverse(m=>{const k=m.userData.k;if(!k)return;m.castShadow=false;m.material=DIM[k]??=(()=>{const q=MAT[k].clone();q.color?.multiplyScalar(k==='m'?.62:.45);return q})()});SCN.add(g);return g};
  const lot=(x,z,ry=0)=>{const t=r(),sd=r()*1e5|0;if(t<.5)at(x,0,z,()=>home(.85,.72,.42,{seed:sd}),ry,0,0,1.6);else if(t<.85)at(x,0,z,()=>block(.9,.85,.7+(r()*3|0)*.25,{seed:sd,shop:r()<.5&&'#c9574f'}),ry,0,0,1.6);else at(x,0,z,()=>tree(1.4),0,0,0,1.6)};
  for(const z of[-5.6,-8,-10.6,-13.4])far(()=>{box(0,-.3,z,80,.29,2.9,z<-9?'#6d6a4a':'#77714f',0);for(let x=-34;x<35;x+=2.1)if(r()<.86)lot(x+r()*.4,z)});
  for(const s of[-1,1])far(()=>{box(s*26.2,-.3,3,20,.28,18,'#77714f',0);for(let x=17.3;x<34;x+=2.3)for(const z of[2.9,5])if(r()<.85)lot(s*x,z)});
  far(()=>{box(0,-.9,24,90,.9,23,'#6f6c4a',0);for(let z=14.2;z<22;z+=2.6)for(let x=-34;x<35;x+=2.2)if(r()<.7)at(0,-.02,0,()=>r()<.55?at(x,0,z,()=>tree(1.3),0,0,0,1.5):lot(x,z,Math.PI))});
  for(const s of[-1,1])far(()=>{for(const z of[-.05,7.17])box(s*25,-.02,z,18,.02,z<1?2:1.3,'#45464c',0)})}
// ---- the light. h runs from 8 in the morning to 24
const SUN=new X.DirectionalLight('#fff',3),SKY=new X.HemisphereLight('#fff','#fff',1.5);SCN.add(SUN,SUN.target,SKY);SCN.fog=new X.Fog('#fff',16,42);SUN.castShadow=true;SUN.shadow.mapSize.set(2048,2048);Object.assign(SUN.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:44});SUN.shadow.bias=-.0006;SUN.shadow.normalBias=.02;
const HRS=[8,12,16.5,19,21,24],mixC=(a,h)=>{let i=0;while(i<HRS.length-2&&h>HRS[i+1])i++;const t=Math.min(1,Math.max(0,(h-HRS[i])/(HRS[i+1]-HRS[i])));return typeof a[0]==='number'?a[i]+(a[i+1]-a[i])*t:new X.Color(a[i]).lerp(new X.Color(a[i+1]),t)};
const PEOPLE=MAT.m.clone();
function light(h,mood,px,pz){const m=mood/100,night=mixC([0,0,.1,.55,1,1],h);
  SUN.color.copy(mixC(['#ffe2b8','#fff2da','#ffcf94','#ff8f5a','#8ea0e0','#8296dc'],h));SUN.intensity=mixC([2.6,3,2.9,2.3,1.15,1.05],h)*(.86+.22*m);
  SKY.color.copy(mixC(['#cfdcf0','#d8e6f6','#d3cfe0','#a88fb4','#7f8cc8','#7480be'],h));SKY.groundColor.copy(mixC(['#a58c6c','#a8926e','#a0805e','#70504e','#40374c','#383247'],h));SKY.intensity=mixC([1.7,1.8,1.7,1.5,1.5,1.45],h)*(.9+.14*m);
  const f=mixC(['#b9b49f','#aebfc4','#c9a684','#8a5650','#1c1d30','#14152a'],h);SCN.background=f;SCN.fog.color.copy(f);MAT.l.color.copy(mixC(['#8fb0c0','#9cc0d0','#d8b878','#ffbf62','#ffc865','#ffc865'],h));GONE.l.color.copy(MAT.l.color);
  PEOPLE.color.setScalar(1+.45*night);for(const p of pools)p.material.opacity=p.userData.on?.04+.62*night:0;
  const a=(h-8)/16*2.2-.9;SUN.target.position.set(px,0,pz);SUN.position.set(px+Math.sin(a)*13,15,pz+8)}
return{SCN,SUN,EDGE,CLUB,SHOPS,SHOPZ,HOMES,LAMPS,PLANTS,WRECKS,TRASH,BOOKS,DROPS,walls,builds,tall,ghost,build,light,put,pool,pools,BOARDS,LAMPG,PLANTG,WRECKG,MYTHINGS,PEOPLE}})();
