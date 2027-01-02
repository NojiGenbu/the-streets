// The neighbourhood: where everything stands, what blocks the way, and how it looks at each hour.
// One unit is one map tile of the card game. x runs east, z runs south (towards the camera), y is up.
const WORLD=(()=>{
const{X,rnd,pick,make,at,box,ball,tube,use,home,block,palm,tree,bags,tyres,barrel,bin,crates,lamp,couch,stall,fence,wreck,prop,shop,board,mix,MAT}=KIT;
KIT.gr=.8;
const EDGE={x:31.3,z0:-9.3,z1:8.75},SHOP=1.5; // how far you can walk, and how large shops are beside people
const SCN=new X.Scene,walls=[],builds=[],tall=[],pools=[];
const wall=(x,z,w,d)=>walls.push([x-w/2,z-d/2,x+w/2,z+d/2]);
const put=(f,x=0,z=0,ry=0,s=1,ao=0)=>{const g=make(f,ao);g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);SCN.add(g);return g};
// Shops stand in a row along Main Street with their doors to the south.
const SHOPS={AUTO:-10.9,TACOS:-8.1,LAUNDRY:-5.4,BARBER:-2.7,PAWN:0,LIQUOR:2.7,DONUTS:5.4,SMOKES:8.1,PIZZA:10.9},SHOPZ=-3.05;
const HOMES={me:[-8.2,3.95],granny:[7.3,3.95],og:[10.6,3.95],a:[-11.4,3.95]},CLUB=[-5.72,3.85];
const LAMPS=[[-12.1,-1.35],[-6.75,-1.35],[-1.35,-1.35],[4.05,-1.35],[9.5,-1.35],[-9.9,6.2],[-4.4,6.2],[0,6.2],[4.6,6.2],[9,6.2],[-17,-1.35],[-22.5,-1.35],[-28,-1.35],[17,-1.35],[22.5,-1.35],[28,-1.35],[-20,6.2],[-26.5,6.2],[20,6.2],[26.5,6.2],[-24,-8.85],[-12,-8.85],[-5,-8.85],[2,-8.85],[9,-8.85],[20,-8.85],[27,-8.85]];
// the spots in front of two doors: where the police let you out, and Lex's office
const POLICE=[-20.6,-1.85],LAWYER=[-23.35,-1.85];
const PLANTS=[[6.2,5.55],[7.3,5.85],[8.4,5.55],[-4,1.55],[4.05,1.55],[-2.5,5.75],[2,5.75]]; // the first three are Granny's
const WRECKS=[[-4.9,.75],[11.6,8.45]];
const TRASH=[[-11.9,-1.7],[-9.5,-1.6],[-6.8,-2],[-4.1,-1.6],[-1.3,-2],[1.4,-1.7],[4.1,-2],[6.8,-1.6],[9.4,-2],[12.2,-1.6],[-12.4,1.7],[-6.4,1.7],[-1.4,1.7],[6.1,1.7],[12.3,1.8],[-3.2,3.1],[-.4,4.9],[1.1,2.7],[-4.75,4.95],[5.4,4.5],[-11.8,6],[-6.9,8.4],[-1.7,8.4],[3.2,8.4],[8,8.4],[12.2,8.3]];
const BOOKS=[[12.5,4.4],[-3.4,5.3],[-12.5,3]],DROPS=[[-12.6,8.4],[-3.6,8.45],[-12.4,-1.9],[3.4,5.6]];
// ---- streets to drive on. Everybody keeps to the right. X: the streets that run north and south, Z: the ones that run east and west.
const GRID={X:[-30,-14.8,14.8,30],Z:[-7.6,-.05,7.17],wide:{x:1.6,z:[1.8,2.1,1.35]}};
// The same streets for people on foot: ROADS is the asphalt, ZEBRAS where you cross it, both as [x0,z0,x1,z1]. HANGS: good places to stand around, as [x,z,people]
const ROADS=[[-34,-8.42,34,-6.62],[-34,-1.1,34,1],[-34,6.5,34,7.85],...GRID.X.map(x=>[x-.8,-8.42,x+.8,7.85])];
const ZEBRAS=[...[-28.5,-16.25,-13.35,-1.35,6.75,13.35,16.25,28.5].map(x=>[x-.3,-1.1,x+.3,1]),...[-22,-16.25,-13.35,0,13.35,16.25,22].map(x=>[x-.3,6.5,x+.3,7.85]),...[-24.5,-16.25,-13.35,-1,10.5,13.35,16.25,24.5].map(x=>[x-.3,-8.42,x+.3,-6.62]),
  ...GRID.X.flatMap(x=>[-6.35,-1.6,1.5,6.2].map(z=>[x-.8,z-.25,x+.8,z+.25]))];
const HANGS=[[-.35,4.75,3],[2.1,2.9,3],[21.7,4.4,3],[-9.5,1.5,2],[8.9,1.5,2],[-7.3,8.4,2],[3.6,8.4,3],[9,8.4,2],[19.2,8.4,2],[26,8.4,2],[-25.5,8.4,2],[-18.9,-1.7,3],[-26.6,-1.75,2],[18.3,-1.75,3],[23,-1.75,2],[-11,-9.05,3],[-14.6,-9.05,3],[14.5,-9.05,3],[1.4,-9.05,2],[24.8,-9,2],[11.9,-1.75,3],[-2.9,-9.1,2]];
// Cars at the curb. m: the model, c: paint, a: which way they point (0 is east)
const PARKED=[{m:'Parked lowrider',x:6.1,z:.72,a:0},{m:'Street car',x:-9.6,z:.75,a:Math.PI},
  {m:'Street car',c:'#3f6fa8',x:-22.9,z:3.1,a:Math.PI/2},{m:'Parked lowrider',c:'#2f8f86',x:-21.3,z:3.1,a:-Math.PI/2},{m:'Street car',c:'#b0242a',x:-19.7,z:5,a:Math.PI/2},
  {m:'Trackhawk',x:22.6,z:3.2,a:-Math.PI/2},{m:'Parked lowrider',c:'#7a4fa8',x:20.9,z:3.2,a:-Math.PI/2},{m:'Parked lowrider',c:'#cf6a22',x:19.2,z:3.2,a:-Math.PI/2},{m:'Street car',c:'#e2dccb',x:24.3,z:5,a:Math.PI/2},
  {m:'Street car',c:'#5d7a46',x:-4,z:-6.74,a:0},{m:'Street car',c:'#8a8f98',x:8.4,z:-6.74,a:0},{m:'Parked lowrider',c:'#c8508c',x:-22,z:-6.74,a:0},{m:'Street car',c:'#d9a62e',x:22,z:-6.74,a:0}];
// Small things a car can knock over. g: what is drawn, w: what blocks people
const LOOSE=[];const loose=(f,x,z,ry,s,w,d=w,wet=0)=>{const g=put(f,x,z,ry,s);wall(x,z,w,d);LOOSE.push({g,x,z,w:walls.at(-1),wet});return g};
// ---- the ground, painted from above
function sheet(x0,z0,W,H,K){const cv=document.createElement('canvas');cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d'),r=rnd(9);g.setTransform(K,0,0,K,-x0*K,-z0*K);
  const rect=(x,y,w,h,c,q=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()},line=(x1,y1,x2,y2,w,c,dash=[])=>{g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])},disc=(x,y,a,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,a,0,7);g.fill()};
  rect(-34,-14,68,24,'#8b8a52');
  lawn(g);
  newStreets(rect,line,disc);
  rect(-16,-4.1,32,2.95,'#a39a8a');                                             // pavement along the shops
  for(let i=-16;i<16;i+=.5)line(i,-2.3,i,-1.15,.014,'#857d70');line(-16,-1.72,16,-1.72,.014,'#857d70');
  const road=(x,y,w,h)=>{rect(x-.1,y-.1,w+.2,h+.2,'#b9b1a1',.12);rect(x,y,w,h,'#4b4c52',.06)};
  rect(-16,1.1,32,.95,'#a39a8a');rect(-16,5.95,32,.5,'#a39a8a');rect(-16,7.95,32,1.1,'#a39a8a');for(let i=-16;i<16;i+=.5){line(i,1.1,i,2.05,.014,'#857d70');line(i,5.95,i,6.45,.014,'#857d70');line(i,7.95,i,9.05,.014,'#857d70')}
  rect(-14.4,1.1,2.1,6,'#a39a8a');rect(12.3,1.1,2.1,6,'#a39a8a');
  road(-16,-1.1,32,2.1);road(-16,6.5,32,1.35);for(const x of[-15.6,14])road(x,-1.1,1.6,9);joins(rect);
  lanes(line,rect);
  zebras(rect);
  // the park: paths, a half court and the garden
  rect(-4.6,2.05,9.4,3.9,'#7f9448',.2);for(let i=0;i<260;i++)disc(-4.5+r()*9.2,2.15+r()*3.7,.02+r()*.04,pick(r,['#6d8340','#93a856','#889c4c']));
  g.strokeStyle='#c8b288';g.lineWidth=.62;g.lineCap='round';g.beginPath();g.moveTo(-4.2,2.2);g.quadraticCurveTo(-1,3.4,-.2,4.1);g.quadraticCurveTo(.4,4.8,.1,6);g.moveTo(-1.35,2);g.lineTo(-.9,3.4);g.stroke();disc(-.35,4.1,.78,'#c8b288');
  rect(1.35,2.3,3.1,2.9,'#b8654c',.05);g.strokeStyle='#f3e7cf';g.lineWidth=.045;g.strokeRect(1.5,2.45,2.8,2.6);g.beginPath();g.arc(2.9,2.45,1.05,0,Math.PI);g.stroke();g.strokeRect(2.45,2.45,.9,1.05);g.beginPath();g.arc(2.9,3.5,.45,0,Math.PI);g.stroke();
  // front yards and paths to the doors
  for(const k in HOMES){const[x]=HOMES[k];rect(x-1.35,2.35,2.7,3.6,k==='me'?'#8f9a50':'#87904c',.1);rect(x-.02,4.6,.5,1.4,'#b7a98f',.06)}
  details(g,rect,line,disc);
  // wear: patches, cracks, oil and gum
  for(let i=0;i<110;i++){const q=r(),y=q<.45?-.9+r()*1.7:q<.7?6.65+r()*.9:-8.3+r()*1.4;g.save();g.translate(r()*66-33,y);g.rotate(r()*.3-.15);g.globalAlpha=.5;rect(0,0,.2+r()*.6,.15+r()*.25,pick(r,['#3b3c41','#5a5b61']),.02);g.restore()}
  for(let i=0;i<230;i++){let x=r()*66-33,y=r()*18-9;g.strokeStyle='#1a181b55';g.lineWidth=.011;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-.5)*.28;y+=(r()-.5)*.2;g.lineTo(x,y)}g.stroke()}
  for(const[x,y]of[[-7.5,.5],[3,-.6],[9,.5],[-3,7.3],[7,7.1]]){disc(x,y,.15,'#2c2d31');line(x-.1,y-.04,x+.1,y-.04,.02,'#6a6b6e');line(x-.1,y+.04,x+.1,y+.04,.02,'#6a6b6e')}
  const t=new X.CanvasTexture(cv);t.colorSpace=X.SRGBColorSpace;t.anisotropy=8;const m=new X.Mesh(new X.PlaneGeometry(W,H),new X.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.position.set(x0+W/2,0,z0+H/2);m.receiveShadow=true;SCN.add(m);return m}
const ground=()=>{sheet(-16,-5,32,14.05,128);sheet(-34,-14,18,23.05,80);sheet(16,-14,18,23.05,80);sheet(-16,-14,32,9,80)};
// the blocks around the old one: pavements, a back alley, a parking lot in the west and a car lot in the east
function newStreets(rect,line,disc){const P='#a39a8a',J='#857d70',T='#4b4c52',B='#b9b1a1';
  const walk=(x,z,w,d)=>{rect(x,z,w,d,P);if(w>d)for(let i=Math.ceil(x*2)/2;i<x+w;i+=.5)line(i,z,i,z+d,.014,J);else for(let i=Math.ceil(z*2)/2;i<z+d;i+=.5)line(x,i,x+w,i,.014,J)};
  walk(-34,-9.4,68,.95);walk(-34,-6.75,68,.75);for(const s of[-1,1]){const x=s<0?-34:16;walk(x,-4.1,18,2.95);walk(x,1.1,18,.95);walk(x,5.95,18,.5);walk(x,7.95,18,1.1);walk(s*30-1.45,-9,2.9,18);walk(s*14.8-1.45,-6.7,2.9,5.4)}
  for(const z of[-8.5])rect(-34,z-.08,68,1.96,B);for(const s of[-1,1]){rect(s*30-.9,-8.5,1.8,16.4,B);rect(s*14.8-.9,-8.5,1.8,7.6,B);const x=s<0?-34:15.9;rect(x,-1.2,18.1,2.3,B);rect(x,6.4,18.1,1.55,B)}
  rect(-34,-8.42,68,1.8,T);for(const s of[-1,1]){rect(s*30-.8,-8.4,1.6,16.2,T);rect(s*14.8-.8,-8.4,1.6,8,T);const x=s<0?-34:15.9;rect(x,-1.1,18.1,2.1,T);rect(x,6.5,18.1,1.35,T)}
  for(const[x,w]of[[-28.9,13],[-13.7,27.4],[15.9,13]]){rect(x,-5.45,w,1.05,'#6d675c',.1);for(let i=0;i<w/1.3;i++)disc(x+.5+i*1.3,-4.95+(i%3-1)*.22,.1,'#5d584f')}   // the back alley
  for(const[x,w]of[[-24,5.6],[18,7.4]]){rect(x-.08,2.05,w+.16,3.98,B);rect(x,2.1,w,3.88,'#56565c');rect(x+w/2-.6,5.9,1.2,.65,'#56565c');for(let i=0;i<=(w/1.68|0);i++)for(const z of[2.35,4.45])line(x+.25+i*1.68,z,x+.25+i*1.68,z+1.3,.05,'#e6dfcc')}
  for(const x of[-27.1,-17.4,16.9,27.5]){rect(x-1.15,2.35,2.3,3.6,'#87904c',.1);rect(x-.02,4.6,.5,1.4,'#b7a98f',.06)}}
// where streets meet the curb is open
function joins(rect){const T='#4b4c52';rect(-34,-1,68,1.9,T);rect(-34,6.55,68,1.25,T);rect(-34,-8.4,68,1.6,T);for(const x of[-30,-14.8,14.8,30])rect(x-.72,-8.3,1.44,16,T)}
function lawn(g){const r=rnd(5),blob=(x,y,a,c,o)=>{const q=g.createRadialGradient(x,y,0,x,y,a);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=o;g.fillStyle=q;g.fillRect(x-a,y-a,a*2,a*2);g.globalAlpha=1};
  for(let i=0;i<420;i++)blob(r()*70-35,r()*26-15,.5+r()*1.5,pick(r,['#7c8a48','#98945a','#727f42','#a09a5e','#8a7a50']),.55);g.lineCap='butt';for(let i=0;i<5200;i++){const x=r()*68-34,y=r()*24-14;g.strokeStyle=pick(r,['#6c7b3e','#a3a866','#768646']);g.lineWidth=.018;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*.05-.025,y-.05-r()*.04);g.stroke()}}
// curbs, gutters, drains, stains, driveways and worn paths
function details(g,rect,line,disc){const r=rnd(21),K='#cdc5b4',G='#3a3a40',X0=GRID.X,between=[[-34,-30.95],[-29.05,-15.75],[-13.85,13.85],[15.75,29.05],[30.95,34]];
  for(const[z0,z1]of[[-8.42,-6.62],[-1.1,1],[6.5,7.85]])for(const[a,b]of between){line(a,z0-.05,b,z0-.05,.07,K);line(a,z1+.05,b,z1+.05,.07,K);line(a,z0+.03,b,z0+.03,.05,G);line(a,z1-.03,b,z1-.03,.05,G);for(let x=a+1.7;x<b;x+=5.3){rect(x,z0,.34,.09,'#232328',.02);rect(x+2.2,z1-.09,.34,.09,'#232328',.02)}}
  // round corners where two streets meet
  for(const x of X0)for(const[z0,z1]of[[-8.42,-6.62],[-1.1,1],[6.5,7.85]])for(const sx of[-1,1])for(const[z,sz]of[[z0,-1],[z1,1]]){if(z0<-8&&sz<0||z1>7.8&&sz>0)continue;const cx=x+sx*1.3,cz=z+sz*.5;g.fillStyle='#4b4c52';g.beginPath();g.moveTo(x+sx*.72,z-sz*.02);g.lineTo(cx,z-sz*.02);g.lineTo(cx,z);g.quadraticCurveTo(x+sx*.8,z,x+sx*.8,cz);g.lineTo(x+sx*.72,cz);g.fill();g.strokeStyle=K;g.lineWidth=.07;g.beginPath();g.moveTo(cx,z+sz*.04);g.quadraticCurveTo(x+sx*.84,z+sz*.04,x+sx*.84,cz);g.stroke()}
  // pavement: some slabs are darker, newer or stained
  for(let i=0;i<460;i++){const[z,d]=pick(r,[[-2.9,1.75],[1.15,.9],[5.95,.45],[8,1],[-9.35,.8],[-6.5,.5]]),x=Math.round((r()*66-33)*2)/2;if(X0.some(q=>Math.abs(q-x-.25)<1.2))continue;g.globalAlpha=.12+r()*.16;const h=Math.min(d,.5);rect(x+.01,z+r()*(d-h),.48,h-.02,pick(r,['#6d655a','#c9bfae','#8d7f6c','#7a6f62']));g.globalAlpha=1}
  for(let i=0;i<60;i++){const z=pick(r,[-1.8,1.6,8.4,-9]),x=r()*64-32;g.globalAlpha=.16;g.fillStyle='#3d352c';g.beginPath();g.ellipse(x,z+r()*.5,.1+r()*.3,.07+r()*.14,r()*3,0,7);g.fill();g.globalAlpha=1}
  for(let i=0;i<150;i++){const z=pick(r,[-1.35,1.3,-8.7,8.2,6.1]);disc(r()*64-32,z+r()*.5,.018+r()*.014,pick(r,['#a8823a','#8a6a34','#b5653a','#e6e0d0']))}
  // skid marks
  g.globalAlpha=.25;for(const[x,z,a,l]of[[-20,-.4,.05,2.2],[6,.5,-.04,1.6],[22,.3,.1,2.6],[-8,-7.2,.05,2],[15.2,3,1.5,1.7],[-29.8,-4,1.6,2.2],[3,7.4,0,1.8],[24,7,.06,2]])for(const k of[-.13,.13]){g.strokeStyle='#1d1d21';g.lineWidth=.07;g.beginPath();g.moveTo(x-Math.sin(a)*k,z+Math.cos(a)*k);g.quadraticCurveTo(x+Math.cos(a)*l*.5-Math.sin(a)*k,z+Math.sin(a)*l*.5+Math.cos(a)*k+.1,x+Math.cos(a)*l-Math.sin(a)*k,z+Math.sin(a)*l+Math.cos(a)*k);g.stroke()}g.globalAlpha=1;
  // driveways, garden paths and the playground's sand
  for(const[x,w]of[[-19.95,.9],[-7.15,.9],[21.25,.9]])rect(x-w/2,-10,w,1.5,'#9d9384',.03);rect(21.9,-11,4.1,2.5,'#6a6a6e',.05);g.fillStyle='#d6bd88';g.beginPath();g.ellipse(-11,-10.2,1.5,.75,0,0,7);g.fill();rect(5.65,-11.05,2,1.5,'#8a7350',.1);
  for(const x of[-30.3,-28.2,-26.9,-25.6,-24.3,-21.2,-8.5,-5.5,-4.2,-2.9,4.6,8.7,10.7,12,19.9,27.2,28.5,29.8])rect(x-.1,-9.9,.34,.6,'#b7a98f',.05);rect(-15.3,-9.9,1.4,.6,'#c4b79c',.05);rect(13.2,-9.8,2.6,.5,'#b9ad98',.05);
  for(const[x,z,w,d]of[[12.35,2.15,1.5,3.7],[-13.85,2.15,1.45,3.7]]){rect(x,z,w,d,'#82904c',.25);for(let i=0;i<40;i++)disc(x+.1+r()*(w-.2),z+.1+r()*(d-.2),.03,pick(r,['#6d8340','#a3ae62','#e8c54a']))}
  // hopscotch in front of the playground, and a big heart on the court's side
  for(let i=0;i<6;i++){g.strokeStyle=['#f3a6c0','#9fd8f0','#f6e08a'][i%3];g.lineWidth=.022;g.strokeRect(-10.2+i*.17,-9.05-(i%2?.08:0),.16,.16);if(i%2)g.strokeRect(-10.2+i*.17,-8.97,.16,.16)}}
function lanes(line,rect){const gold='#d0a13f',pale='#c9c3b4',Xs=[-30,-14.8,14.8,30];
  for(const[a,b]of[[-29,-15.8],[-13.8,13.8],[15.8,29]]){for(const z of[-.08,.02])line(a,z,b,z,.045,gold);line(a,7.17,b,7.17,.045,pale,[.35,.35]);line(a,-7.52,b,-7.52,.045,pale,[.35,.35])}
  for(const x of Xs)for(const[a,b]of[[-6.4,-1.4],[1.3,6.2]])line(x,a,x,b,.045,pale,[.35,.35]);
}
function zebras(rect){for(const[a,b,c,d]of ZEBRAS){rect(a,b+.03,c-a,d-b-.06,'#4b4c52');if(d-b>c-a)for(let z=b+.1;z<d-.12;z+=.29)rect(a,z,c-a,.16,'#d8d2c4',.02);else for(let x=a+.1;x<c-.12;x+=.29)rect(x,b,.16,d-b,'#d8d2c4',.02)}}
// the soft round light on the ground, as plain numbers: some phones put noise in everything drawn on a canvas, and in the dark that shows as coloured specks
const glow=(()=>{const n=128,d=new Uint8Array(n*n*4).fill(255);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=Math.max(0,Math.min(1,(Math.hypot(x+.5-n/2,y+.5-n/2)/(n/2)-.06)/.94)),a=k<.4?1-k/.4*.6:.4*(1-(k-.4)/.6);d[(y*n+x)*4+3]=Math.round(a*255)}const t=new X.DataTexture(d,n,n);t.magFilter=X.LinearFilter;t.minFilter=X.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
const pool=(x,z,r,c)=>{const m=new X.Mesh(new X.PlaneGeometry(r*2,r*2),new X.MeshBasicMaterial({map:glow,color:c,transparent:true,opacity:0,blending:X.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.02+pools.length*.0006,z);m.userData.on=true;SCN.add(m);pools.push(m);return m};
// A building can go see-through when it stands between the camera and you.
const building=(g,x,z,w,d,h)=>{wall(x,z,w,d);builds.push({g,b:new X.Box3(new X.Vector3(x-w/2,0,z-d/2),new X.Vector3(x+w/2,h,z+d/2)),out:false});return g};
const GONE={};for(const k of['m','g','l','s']){const m=MAT[k].clone();m.transparent=true;m.opacity=.2;m.depthWrite=false;GONE[k]=m}
const ghost=(b,on)=>{if(b.out===on)return;b.out=on;b.g.traverse(o=>{if(o.userData.k){o.material=(on?GONE:MAT)[o.userData.k]}})};
const HYDRANT0=()=>{tube(0,0,0,.06,.055,.13,'#b8443a',9);ball(0,.14,0,.055,.05,.055,'#b8443a',1,8,6);for(const s of[-1,1])ball(s*.065,.09,0,.025,.025,.025,'#d8b04a',1,6,4)};const BOARDS={},LAMPG=[],PLANTG=[],WRECKG=[],MYTHINGS={};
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
  for(let i=0;i<8;i++){const x=-9.5+i*2.72;loose(i%2?bin:crates,x,-3.3,.1,1.35,.5)}
  const[mx,mz]=HOMES.me;building(put(()=>use('HQ',3),mx,mz,0,SHOP,1),mx,mz-.1,1.45,1.2,1.3);pool(mx,mz+1.2,1,'#ffcf7a');
  for(const[k,c,f]of[['granny','#f2b6c6','#7a5aa0'],['og','#efe0b8','#3f7f6c'],['a','#8d8672','#4a4540']]){const[x,z]=HOMES[k];building(put(()=>home(.82,.7,.42,{c,roof:f,seed:x*3|0,rise:.24}),x,z,0,SHOP*1.1,1),x,z,1.4,1.2,1.25);pool(x,z+1,.9,'#ffcf7a')}
  building(put(()=>shop('STRIP CLUB'),...CLUB,0,SHOP,1),...CLUB,1.5,1.5,1.7);pool(CLUB[0],CLUB[1]+1.3,1.5,'#ff5fb8');
  bando(HOMES.a[0],HOMES.a[1]);
  const PICKET=()=>{for(let i=0;i<5;i++)box(0,0,(i-2)*.24,.03,.2,.06,'#efe6d2',.01);box(0,.13,0,.02,.03,1.2,'#efe6d2',.006);box(0,.05,0,.02,.03,1.2,'#efe6d2',.006)};
  for(const[x]of Object.values(HOMES))for(const s of[-1,1])loose(PICKET,x+s*1.3,5.2,0,1,.08,1.2);
  blocks(PICKET);
  LAMPS.forEach(([x,z],i)=>{const a=z<0?-Math.PI/2:-Math.PI/2,on=put(lamp,x,z,a,1.55),off=put(deadLamp,x,z,a,1.55),p=pool(x,z+.25,1.7,'#ffb45a');LAMPG.push({on,off,p});wall(x,z,.14,.14)});
  PLANTS.forEach(([x,z],i)=>{put(planter,x,z,0,1.15);PLANTG.push([dry,()=>bloom(1),()=>bloom(2),()=>bloom(3)].map(f=>put(f,x,z,0,1.15)));wall(x,z,.5,.34)});
  WRECKS.forEach(([x,z],i)=>WRECKG.push(put(wreck,x,z,i?.12:0,1.5)));
  // park
  for(const[x,z,s]of[[-4,2.6,1.9],[-3.4,4.5,2.1],[-1.9,2.7,1.7],[1,5.3,1.8],[4.6,5.45,1.6]]){tall.push({g:put(()=>tree(1),x,z,x,s),x,z,out:false});wall(x,z,.2,.2)}
  for(const[x,z,h]of[[-4.5,3.7,1.7],[5.2,3.8,1.9],[12.2,5.6,1.7]]){tall.push({g:put(()=>palm(1.05,.1),x,z,x*2,h),x,z,out:false});wall(x,z,.18,.18)}
  put(hoop,2.9,2.3,0,1.05);wall(2.9,2.3,.14,.14);for(const[x,z,a]of[[-.35,3.15,0],[-1.45,4.2,Math.PI/2],[.75,4.2,-Math.PI/2]]){put(bench,x,z,a,1.1);wall(x,z,a?.24:.7,a?.7:.24)}
  put(barrel,-.35,4.1,0,1.5);wall(-.35,4.1,.26,.26);pool(-.35,4.1,1.1,'#ff7a2a');
  for(const[x,z,a]of[[-10.8,-1.35,0],[6.9,1.45,0],[-6.7,5.72,.4]])loose(tyres,x,z,a,1.4,.26)
  for(const[x,z]of[[-2.6,-1.35],[8.2,1.4],[-9,8.3]])loose(HYDRANT0,x,z,0,1.4,.16,.16,1)
  // the canal along the south side
  
  const water=new X.Mesh(new X.PlaneGeometry(110,3.4),new X.MeshLambertMaterial({color:'#5c7d84'}));water.rotation.x=-Math.PI/2;water.position.set(0,-.5,10.7);SCN.add(water);
  put(()=>{box(0,-.9,9.15,110,.88,.2,'#a98d68',.02);box(0,-.9,12.5,110,.95,.3,'#a98d68',.02)});
  // things you can buy or earn for your own place
  const thing=(k,f,x,z,a=0,s=1)=>{MYTHINGS[k]=put(f,x,z,a,s);MYTHINGS[k].visible=false};
  thing('couch',couch,mx+.85,mz+1.05,-.35,1.35);thing('roses',()=>{for(const s of[-.5,.5])at(s,0,0,()=>{planter();bloom(3)})},mx-.72,mz+1.75,0,1);thing('lowrider',()=>use('Parked lowrider'),mx-.6,6.78,0,.5);
  // bus stop: the way to the rest of the city
  put(()=>{tube(0,0,0,.02,.02,.95,'#59606c',7);board('BUS','#62a8ff',0,.78,0,.2);box(.5,0,-.05,.6,.13,.18,'#7c6a55',.01)},12.6,-1.75,0,1.1);wall(12.9,-1.8,.9,.2);
  // the rest of the city, plain and a little darker, so it stays in the background
  const DIM={};const far=f=>{KIT.low=true;const g=make(f,0,.12);KIT.low=false;g.traverse(m=>{const k=m.userData.k;if(!k)return;m.castShadow=false;m.material=DIM[k]??=(()=>{const q=MAT[k].clone();q.color?.multiplyScalar(k==='m'?.62:.45);return q})()});SCN.add(g);return g};
  const lot=(x,z,ry=0)=>{const t=r(),sd=r()*1e5|0;if(t<.5)at(x,0,z,()=>home(.85,.72,.42,{seed:sd}),ry,0,0,1.6);else if(t<.85)at(x,0,z,()=>block(.9,.85,.7+(r()*3|0)*.25,{seed:sd,shop:r()<.5&&'#c9574f'}),ry,0,0,1.6);else at(x,0,z,()=>tree(1.4),0,0,0,1.6)};
  for(const z of[-13.2,-15.8,-18.6])for(const k of[-1,0,1])far(()=>{box(k*34,-.3,z-(z>-14?-.1:0),34,.29,2.9,z<-15?'#6d6a4a':'#77714f',0);for(let x=k*34-16;x<k*34+17;x+=2.1)if(r()<.86)lot(x+r()*.4,z)});
  for(const s of[-1,1])for(const z0 of[-10,-4,3])far(()=>{box(s*43,-.3,z0+.5,18,.28,7,'#77714f',0);for(let x=33.6;x<50;x+=2.3)for(const z of z0<-9?[-10.5]:z0<0?[-5,-2.7]:[2.9,5])if(r()<.85)lot(s*x,z)});
  for(const k of[-1,0,1])far(()=>{box(k*36,-.9,24,36,.9,23,'#6f6c4a',0);for(let z=14.2;z<20;z+=2.6)for(let x=k*36-17;x<k*36+18;x+=2.2)if(r()<.7)at(0,-.02,0,()=>r()<.55?at(x,0,z,()=>tree(1.3),0,0,0,1.5):lot(x,z,Math.PI))});
  for(const s of[-1,1])far(()=>{for(const z of[-7.55,-.05,7.17])box(s*43,-.02,z,18,.03,z<-1?1.8:z<1?2:1.3,'#45464c',0);for(const z of[-7.55,-.05,7.17]){box(s*33.1,0,z,.12,.34,z<1?2:1.5,'#efe3c4',.01);for(let i=-2;i<3;i++)box(s*33.03,.06,z+i*.34,.04,.22,.17,'#c9473f',.005)}})}
// ---- what makes it a town: landmarks, rows of houses, gardens, things on the pavement. All of it is drawn here, in the game's own shapes
const WOOD='#8a6a48',IRON='#4a5276',STEEL='#8d9196',CREAM='#efe3c4';
const D={
 meter(){tube(0,0,0,.014,.012,.34,STEEL,6);box(0,.33,0,.07,.11,.05,'#5d6876',.02);box(0,.38,.026,.04,.03,.01,'#cfe2e6',.004)},
 post(){tube(0,0,0,.02,.02,.16,'#2f4f86',6);box(0,.14,0,.2,.2,.17,'#2f5fa8',.03);ball(0,.34,0,.1,.06,.085,'#2f5fa8',1,10,5);box(0,.28,.088,.13,.02,.01,'#16233f',.003)},
 news(){for(let i=0;i<3;i++)at((i-1)*.19,0,0,()=>{box(0,0,0,.15,.26,.13,['#c9473f','#e0a92e','#3f7f6c'][i],.015);box(0,.13,.067,.11,.09,.01,'#e9e6da',.003)})},
 pit(s=1.5){box(0,0,0,.44,.02,.44,'#6a5a48',.005);for(const a of[-1,1]){box(a*.22,0,0,.03,.045,.47,'#8f877a',.008);box(0,0,a*.22,.47,.045,.03,'#8f877a',.008)}at(0,.01,0,()=>tree(1),0,0,0,s)},
 table(c='#e8503a'){tube(0,0,0,.07,.05,.02,STEEL,8);tube(0,.02,0,.014,.014,.72,'#f3ead6',6);tube(0,.2,0,.16,.16,.02,'#f3ead6',12);for(let i=0;i<8;i++)at(0,.62,0,()=>at(.15,0,0,()=>box(0,0,0,.3,.025,.24,i%2?'#f3ead6':c,.01),0,0,-.38),i*Math.PI/4);for(const s of[-1,1]){tube(s*.27,0,0,.05,.05,.13,'#5d4836',8);tube(s*.27,.13,0,.07,.07,.02,c,8)}},
 stop(){tube(0,0,0,.016,.014,.78,STEEL,6);at(0,.8,.02,()=>{const o=(r)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return[Math.cos(a)*r,Math.sin(a)*r]});KIT.plate3(o(.135),0,.015,CREAM);KIT.plate3(o(.118),.004,.018,'#c42f2f')});box(0,.775,.036,.15,.045,.004,CREAM,.001)},
 signal(a=1){tube(0,0,0,.045,.03,1.5,IRON,8);box(a*.42,1.42,0,.9,.035,.035,IRON,.01);at(a*.8,1.14,.02,()=>{box(0,0,0,.13,.34,.1,'#23242b',.02);['#5a2320','g#ffc23d','#1f4a2a'].forEach((c,i)=>ball(0,.28-i*.11,.05,.036,.036,.02,c,1,8,5))});box(0,.62,.03,.1,.16,.06,'#23242b',.015);ball(0,.73,.06,.026,.026,.015,'g#ff8a3a',1,6,4)},
 pole(){tube(0,-.05,0,.045,.03,2.25,'#5d4836',8);for(const y of[2.02,1.82])box(0,y,0,.05,.05,.62,'#5d4836',.01);for(const z of[-.26,0,.26])tube(0,2.06,z,.015,.015,.05,'#9aa3a0',6);tube(.08,1.5,0,.07,.07,.22,'#6f7478',10)},
 mail(){tube(0,0,0,.013,.013,.2,WOOD,5);box(0,.19,0,.075,.07,.14,'#d9d2c2',.02);box(.045,.22,-.02,.01,.06,.02,'#c9473f',.002)},
 laundry(){for(const s of[-1,1]){tube(s*.62,0,0,.02,.018,.62,WOOD,6);box(s*.62,.58,0,.03,.03,.3,WOOD,.006)}for(const z of[-.1,.1])box(0,.6,z,1.24,.006,.006,'#e9e6da',.001);[['#e9e6da',.2,.28],['#62a8d8',.15,.2],['#d9665a',.15,.22],['#e9e6da',.1,.26],['#e0b040',.17,.2]].forEach(([c,w,h],i)=>at(-.46+i*.23,.6,i%2?.1:-.1,()=>box(0,-h,0,w,h,.012,c,.004),0,(i%3-1)*.06))},
 shed(){box(0,0,0,.56,.4,.46,'#7a6a50',.02);for(let i=0;i<4;i++)box(-.2+i*.135,.02,.232,.1,.34,.01,i%2?'#83735a':'#6d5d46',.003);at(0,.42,0,()=>box(0,0,0,.66,.035,.56,'#5b4a4c',.01),0,.16)},
 garage(c='#cdb79b'){box(0,0,0,.72,.5,.62,c,.02);box(0,.02,.305,.52,.36,.03,'#e6dfd0',.01);for(let i=0;i<4;i++)box(0,.08+i*.085,.322,.5,.008,.008,'#a59c8a',.001);box(0,.48,0,.78,.05,.68,'#6a5650',.015);ball(0,.44,.33,.03,.03,.02,'g#ffe9a8',1,6,4)},
 hedge(n=3){for(let i=0;i<n;i++)box((i-(n-1)/2)*.28,0,0,.29,.25+(i*7%3)*.015,.17,i%2?'#56753a':'#5f8040',.06)},
 flowers(){for(let i=0;i<7;i++){const a=i*2.4,d=.05+.022*i;ball(Math.cos(a)*d,.045,Math.sin(a)*d,.045,.05,.045,'#5b7d3a',1,6,4);ball(Math.cos(a)*d,.1,Math.sin(a)*d,.026,.022,.026,['#e8546a','#ffd25e','#f7e3ef','#c77be0'][i%4],1,6,4)}},
 fenceW(n=4){for(let i=0;i<n*3;i++)box((i-(n*3-1)/2)*.14,0,0,.125,.34+(i%3)*.012,.025,i%4===2?'#7a6048':'#8a6f52',.004);for(const y of[.07,.24])box(0,y,-.02,n*.42,.03,.02,'#6d5540',.004)},
 booth(){box(0,0,0,.34,.62,.34,'#b9433a',.02);for(const[x,z,w,d]of[[0,.17,.24,.02],[.17,0,.02,.24]])box(x,.12,z,w,.4,d,'#9fc4d0',.005);box(0,.62,0,.4,.05,.4,'#8f2f2a',.015)},
 cone(){box(0,0,0,.12,.015,.12,'#e8632f',.004);tube(0,.015,0,.045,.012,.16,'#e8632f',8);tube(0,.07,0,.034,.026,.035,CREAM,8)},
 shelter(){for(const[x,z]of[[-.6,-.17],[.6,-.17],[-.6,.17],[.6,.17]])tube(x,0,z,.016,.016,.74,IRON,6);box(0,.74,0,1.36,.04,.46,'#3f5f8a',.015);box(0,.12,-.17,1.16,.5,.012,'#a9c6cf',.004);box(-.1,.13,-.06,.8,.03,.15,WOOD,.008);for(const s of[-1,1])box(-.1+s*.32,0,-.06,.03,.13,.12,IRON,.005);at(.6,.14,0,()=>box(0,0,0,.02,.46,.28,'#e0a92e',.005))},
 billboard(t,c){for(const s of[-1,1])tube(s*.62,0,0,.035,.03,.95,IRON,7);at(0,.95,0,()=>{box(0,0,0,1.9,.78,.07,'#2a2730',.015);box(0,.04,.03,1.8,.7,.03,c,.008);board(t,'#fff3dc',0,.22,.07,.34,'#1a1214')});for(const s of[-.5,0,.5])box(s,.93,.16,.06,.03,.06,'g#ffe9a8',.01)},
 mural(w,h,a,b,c){box(0,0,0,w,h,.02,a,.004);for(let i=0;i<5;i++)ball((i-2)*w*.2,h*(.3+(i%2)*.32),.008,w*.13,h*.2,.008,i%2?b:c,1,12,7);ball(0,h*.55,.016,w*.14,h*.24,.008,'#f7e3c4',1,12,7)},
 church(){box(0,0,0,1.3,.07,1.3,'#b9ad98',.02);box(0,0,-.05,1.15,.95,1.1,'#e9e0cc',.02);const L=Math.hypot(.64,.62),a=Math.atan2(.62,.64);for(const s of[-1,1])at(s*.31,1.25,-.05,()=>box(0,-.03,0,L+.06,.06,1.24,'#5f6f8a',.015),0,0,-s*a);KIT.plate3([[-.57,.93],[.57,.93],[0,1.52]],.49,.03,'#e9e0cc');KIT.plate3([[-.57,.93],[.57,.93],[0,1.52]],-.59,.03,'#e9e0cc');
  box(0,0,.62,.44,1.62,.34,'#efe8d6',.02);tube(0,1.62,.62,.32,0,.72,'#5f6f8a',4);box(0,2.32,.62,.03,.26,.03,'#f2c53a',.005);box(0,2.45,.62,.14,.03,.03,'#f2c53a',.005);box(0,.02,.8,.24,.42,.02,'#7a3f2a',.01);ball(0,.44,.795,.12,.1,.015,'#7a3f2a',1,12,6);ball(0,.95,.79,.11,.11,.02,'g#ffcf7a',1,14,8);for(const s of[-1,1])for(const z of[-.35,.05])box(s*.58,.3,z,.02,.36,.14,'l',.005);for(const s of[-1,1])box(s*.4,.3,.5,.13,.36,.02,'l',.005);box(0,0,.95,.5,.05,.26,'#cabfa9',.01)},
 tower(){for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])at(x*.42,0,z*.42,()=>tube(0,0,0,.05,.04,2.6,'#6a6f78',6),0,-z*.05,x*.05);for(const y of[.9,1.8])for(const s of[-1,1]){box(0,y,s*.38,.8,.03,.03,'#6a6f78',.006);box(s*.38,y,0,.03,.03,.8,'#6a6f78',.006)}tube(0,2.55,0,.78,.78,1,'#b9695a',18);tube(0,3.55,0,.84,0,.42,'#8a4a42',18);for(const y of[2.7,3.35])tube(0,y,0,.795,.795,.04,'#7d4038',18);at(0,2.9,.8,()=>board('THE STREETS',CREAM,0,0,0,.28,'#8a3f36'))},
 diner(){box(0,0,0,2.3,.07,1.15,'#b9ad98',.02);box(0,.05,0,2.2,.62,1.05,'#d8dde0',.12);for(const y of[.14,.56])box(0,y,0,2.24,.045,1.09,'#d9473f',.02);box(-.35,.24,.53,1.3,.28,.02,'l',.01);for(let i=0;i<4;i++)box(-.85+i*.34,.24,.545,.02,.28,.012,'#8d9196',.003);box(.72,.07,.53,.28,.48,.03,'#a33029',.01);box(.72,.28,.55,.18,.2,.01,'l',.003);box(0,.67,0,2.26,.06,1.1,'#9fb0b8',.03);at(-.3,.76,.3,()=>board('DINER','#ff5a48',0,0,0,.36,'#1a1214'));box(.7,.72,-.1,.2,.16,.2,STEEL,.02)},
 gas(){box(-.9,0,-.35,1.3,.66,.7,'#e6dfd0',.02);box(-.9,.66,-.35,1.38,.06,.78,'#c9473f',.015);box(-1.1,.14,.01,.6,.3,.02,'l',.006);box(-.55,.03,.01,.24,.44,.02,'#3f5f8a',.006);for(const x of[.15,1.45])tube(x,0,.35,.04,.04,1.05,'#e9e6da',8);box(.8,1.05,.3,1.9,.12,1.05,'#f3ead6',.02);box(.8,1.08,.3,1.93,.06,1.08,'#c9473f',.01);for(const x of[.5,1.1]){box(x,0,.35,.3,.05,.3,'#b9ad98',.01);box(x,.05,.35,.17,.36,.13,'#c9473f',.02);box(x,.25,.42,.11,.09,.01,'#dfe8ea',.003);box(x,1.03,.3,.26,.02,.26,'g#fff3c8',.005)}at(-.9,.78,.02,()=>board('GAS','#ffc93d',0,0,0,.3,'#1a1214'))},
 play(){for(const s of[-1,1]){tube(-.55+s*.36,0,-.14,.018,.018,.72,'#d9473f',6);tube(-.55+s*.36,0,.14,.018,.018,.72,'#d9473f',6)}box(-.55,.7,0,.8,.03,.03,'#d9473f',.006);for(const s of[-.16,.16]){for(const k of[-.05,.05])box(-.55+s+k,.22,0,.006,.48,.006,'#c9c3b4',.001);box(-.55+s,.2,0,.14,.02,.08,'#2f5fa8',.005)}
  for(const[x,z]of[[.3,-.14],[.3,.14],[.56,-.14],[.56,.14]])tube(x,0,z,.016,.016,.62,'#2f8f86',6);box(.43,.4,0,.34,.03,.34,'#e0a92e',.006);at(.86,.2,0,()=>box(0,0,0,.62,.025,.2,'#e0a92e',.006),0,0,-.72);for(let i=0;i<4;i++)box(.27,.08+i*.085,0,.02,.02,.24,'#2f8f86',.003)},
 beds(){for(const[x,z]of[[-.45,-.25],[.45,-.25],[-.45,.25],[.45,.25]]){box(x,0,z,.7,.12,.32,WOOD,.01);box(x,.1,z,.63,.03,.26,'#4a3526',.005);for(let i=0;i<5;i++)ball(x-.25+i*.125,.17,z+(i%2-.5)*.08,.05,.055,.05,['#5f8040','#7ea04a','#4f7a38'][(i+(x>0?1:0))%3],1,7,5)}},
 rail(){for(let i=-2;i<=2;i++)tube(i*.5,0,0,.018,.018,.3,IRON,6);for(const y of[.14,.28])box(0,y,0,2.02,.022,.022,IRON,.005)},
 bulbs(L){const n=14;for(let i=0;i<n;i++){const y=u=>1.5-.42*4*u*(1-u)*.6,u=i/n,v=(i+1)/n,dz=L/n,dy=y(v)-y(u);at(0,(y(u)+y(v))/2,(u+v)/2*L-L/2,()=>box(0,0,0,.008,.008,Math.hypot(dz,dy),'#17181c',.001),0,-Math.atan2(dy,dz));ball(0,y(v)-.04,v*L-L/2,.026,.032,.026,['g#ffe1a0','g#ff8a6a','g#8fe0ff'][i%3],1,6,4)}for(const s of[-1,1])tube(0,0,s*L/2,.025,.02,1.52,IRON,6)},
 wires(L){for(const z of[-.26,0,.26]){const n=7,y=u=>2.08-.34*u*(1-u)*1.6;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,dx=L/n,dy=y(v)-y(u);at((u+v)/2*L,(y(u)+y(v))/2,z,()=>box(0,0,0,Math.hypot(dx,dy),.01,.01,'#1d1e23',.001),0,0,Math.atan2(dy,dx))}}},
 police(){const B='#a9a396',T='#d8d2c2',N='#2f4f86';box(0,0,0,1.52,.05,.8,'#8f877a',.01);box(0,.04,-.02,1.48,.92,.74,B,.015);box(0,.5,-.02,1.51,.045,.77,N,.008);box(0,.95,-.02,1.54,.07,.8,T,.012);
  for(const x of[-.6,-.36,.36,.6]){box(x,.16,.352,.16,.24,.02,'l',.004);box(x,.64,.352,.16,.22,.02,'l',.004);for(const y of[.16,.64])for(const k of[-.045,0,.045])box(x+k,y,.368,.01,.24,.01,'#3b3f4a',.001)}
  box(0,.04,.39,.5,.86,.12,T,.012);for(const s of[-1,1]){box(s*.2,.05,.455,.06,.5,.04,'#efe8d6',.01);tube(s*.31,.36,.41,.012,.012,.12,IRON,6);ball(s*.31,.52,.41,.05,.05,.05,'g#6aa8ff',1,10,7)}box(0,.05,.452,.3,.4,.02,N,.006);for(const s of[-1,1])box(s*.072,.16,.465,.1,.24,.01,'l',.003);box(0,0,.5,.46,.04,.16,'#b9ad98',.006);
  at(0,.62,.47,()=>board('POLICE','#ffffff',0,0,0,.2,'#1f3a70'));ball(0,.98,.4,.075,.085,.025,'#f2c53a',1,10,7);tube(-.66,1,.2,.01,.008,.62,STEEL,6);for(let i=0;i<4;i++)box(-.54,1.44+i*.035,.2,.23,.035,.01,i%2?'#f3ead6':'#c9473f',.001);box(-.6,1.51,.204,.1,.07,.012,N,.001);
  tube(.5,1,-.15,.012,.008,.55,STEEL,6);for(const y of[1.25,1.38])box(.5,y,-.15,.22,.012,.012,STEEL,.002);box(.15,1.01,-.15,.24,.12,.2,'#7f8790',.01);box(-.64,.05,.37,.1,.07,.02,'#6d5f52',.003);box(.52,.05,.37,.2,.05,.02,'#6d5f52',.003)},
 lawyer(){const B='#7c3f3a',T='#e2cf9e';box(0,0,0,1.1,.05,.8,'#8f877a',.01);box(0,.04,-.02,1.08,.8,.74,B,.012);box(0,.83,-.02,1.14,.06,.8,T,.012);box(0,.46,.01,1.11,.03,.74,T,.006);
  for(const x of[-.35,0,.35]){box(x,.56,.352,.18,.2,.02,'l',.004);box(x,.54,.36,.22,.025,.03,T,.004)}box(.2,.13,.352,.52,.27,.02,'l',.004);box(.2,.115,.36,.56,.025,.04,T,.004);box(-.3,.05,.356,.24,.37,.03,'#2f5a48',.006);box(-.3,.2,.375,.15,.18,.01,'l',.003);ball(-.215,.22,.38,.012,.012,.012,'#f2c53a',1,6,4);box(-.3,0,.45,.3,.035,.14,'#b9ad98',.005);
  for(let i=0;i<7;i++)at(-.45+i*.15,.475,.43,()=>box(0,0,0,.15,.02,.2,i%2?'#f3ead6':'#2f5a48',.003),0,.45);at(.08,.66,.0,()=>{});board('LEX LAW','#ffd76a',0,.5,.42,.15,'#1d2a24');
  at(.22,.17,.37,()=>{box(0,0,0,.012,.17,.008,'#f2c53a',.001);box(0,.15,0,.17,.012,.008,'#f2c53a',.001);for(const s of[-1,1])ball(s*.08,.08,0,.035,.015,.006,'#f2c53a',.6,8,4)});box(.38,.84,-.15,.16,.14,.16,'#7f8790',.01)},
 name(a,b){tube(0,0,0,.016,.014,1,STEEL,6);board(a,'#4fa56a',0,1,0,.15,'#1d4a30');at(0,.86,0,()=>board(b,'#4fa56a',0,0,0,.13,'#1d4a30'),.5)}};
const solid=(f,x,z,ry=0,s=1,w=.2,d=w)=>{const g=put(f,x,z,ry,s);const q=Math.abs(Math.sin(ry))>.7;wall(x,z,q?d:w,q?w:d);return g};
const leafy=(f,x,z,s=1)=>{tall.push({g:put(f,x,z,x*3,s),x,z,out:false});wall(x,z,.2,.2)};
function blocks(PICKET){const r=rnd(77),S2=SHOP*1.1,seed=()=>r()*1e5|0,row=(f,x,z,w,d,h,s=S2)=>{building(put(f,x,z,0,s,1),x,z,w,d,h);pool(x,z+d/2+.3,.9,'#ffcf7a')},C=['#e8cfa0','#d98f7a','#9fc4b0','#efe3c0','#a8bcd0','#d9a56a','#d8a6b4','#b8c48a'];
  const house=(x,z,o={})=>row(()=>home(o.w||.82,.7,o.h||.42,{seed:seed(),rise:o.rise||.24,c:o.c}),x,z,(o.w||.82)*1.7,1.2,1.25),
   terrace=(x,z,n)=>{for(let i=0;i<n;i++)house(x+i*1.3,z+(i%2)*.06,{w:.72,h:.5+(i*5%3)*.05,rise:.18+(i%2)*.1,c:C[(i*3+n+(x|0)+40)%C.length]})},
   flats=(x,z,n,shopC)=>row(()=>block(1.1,.8,.5+n*.25,{seed:seed(),shop:shopC,c:C[(x*7+50|0)%C.length]}),x,z,1.85,1.35,(.5+n*.25)*1.65+.2);
  // North Street: from west to east. The church and the diner stand where the avenues end, so you see them from far away
  const N1=-10.35;house(-30.3,N1+.1);terrace(-28.2,N1,4);house(-21.2,N1-.2,{w:.95,h:.46});flats(-18.5,N1,2,'#c9574f');flats(-16.65,N1,3);terrace(-5.5,N1,3);house(-8.5,N1+.15);flats(.5,N1,3,'#3f7f6c');flats(2.35,N1,1);house(4.6,N1-.1,{w:.9});house(8.7,N1+.1);terrace(10.7,N1,2);flats(17.5,N1,2,'#cf9422');house(19.9,N1,{w:.9,h:.48});terrace(27.2,N1,3);
  building(put(D.church,-14.6,N1+.15,0,1.15,1),-14.6,N1+.15,1.5,1.7,2.6);pool(-14.6,N1+1.3,1.3,'#ffcf7a');building(put(D.diner,14.5,N1+.15,0,1.1,1),14.5,N1+.15,2.5,1.25,1);pool(14.5,N1+1.2,1.5,'#ff8a6a');building(put(D.gas,23.9,N1+.35,0,1.05),22.95,N1,1.5,.8,1);for(const x of[24.4,25.05])wall(x,N1+.72,.3,.3);for(const x of[24.05,25.45])wall(x,N1+.72,.1,.1);pool(24.8,N1+.9,1.6,'#fff0c0');
  for(const[x,c]of[[-19.95,'#b8a68a'],[-7.15,'#a8988a'],[21.25,'#bda58a']])building(put(()=>D.garage(c),x,N1+.05,0,1.5,1),x,N1+.05,1.08,.95,.8);
  solid(D.play,-11,-10.3,0,1.25,1.9,.6);solid(D.beds,6.65,-10.35,0,1.05,1.7,.95);solid(D.laundry,-22.95,-10.6,0,1,1.3,.1);solid(D.laundry,-1.25,-10.6,0,1,1.3,.1);solid(D.shed,-9.75,-10.9,0,1.2,.7,.6);put(D.tower,8.2,-12.9,.5,1);
  for(let x=-31;x<31.5;x+=1.72)put(()=>D.fenceW(4),x,-11.75,0,1);
  for(const x of[-22.9,-12.6,-1.4,6.2,26])leafy(()=>tree(1),x,-11.25,1.8);
  // Main Street, west and east: houses wall to wall with alleys between
  row(()=>shop('TATTOO'),-18,SHOPZ,1.5,1.5,1.6,SHOP);row(D.police,POLICE[0],-3,2.5,1.35,1.9);row(D.lawyer,-22.87,-3,1.85,1.35,1.6);for(const s of[-1,1])pool(POLICE[0]+s*.45,-2,.8,'#5a9aff');flats(-25.7,-3,2,'#3f7f6c');flats(-27.57,-3,4);
  flats(17.4,-3,2,'#cf9422');flats(19.27,-3,3);flats(22.1,-3,1,'#c9574f');flats(23.97,-3,2);flats(27,-3,3,'#7a4fa8');
  for(const[x,z,w,h,a,b,c]of[[28.03,-3,.9,1,'#7a4fa8','#ff86bd','#62cfff'],[23.1,-10.35,.01,.01,'#000','#000','#000']])if(w>.1)put(()=>at(0,.25,0,()=>D.mural(w,h,a,b,c),Math.PI/2),x,z);
  put(()=>at(0,1.68,0,()=>D.billboard('HECTOR FOR MAYOR','#3f7f8a')),19.27,-3.15,0,1);put(()=>at(0,1.45,0,()=>D.billboard('LEX GETS YOU OUT','#8a3f5a')),-22.87,-3.15,0,1);
  for(const[x,z]of[[-27.1,3.95],[-17.4,3.95],[16.9,3.95],[27.5,3.95]]){house(x,z,{c:C[Math.abs(x|0)%8]});for(const s of[-1,1])loose(PICKET,x+s*1.12,5.2,0,1,.08,1.2);loose(D.mail,x+.62,5.75,0,1.2,.1);put(D.flowers,x-.6,4.9,x,1.2)}
  put(()=>{for(const s of[-1,1])tube(s*1.1,0,0,.035,.03,.78,IRON,8);at(0,.5,0,()=>board('EAST SIDE CARS','#ffc93d',0,0,.02,.34,'#1a1214'))},21.7,2.15,0,1);for(const s of[-1,1])wall(21.7+s*1.1,2.15,.08,.08);
  put(()=>{for(let i=0;i<8;i++)for(const s of[-1,1])at((i-3.5)*.95,.95-.05*Math.abs(Math.sin(i*2)),.01,()=>box(s*.12,0,0,.14,.16,.01,['#e8453f','#ffc93d','#62a8ff','#f3ead6'][(i*2+s+1)%4],.002));box(0,1.1,0,7.5,.01,.01,'#22242a',.001)},21.7,5.9,0,1);for(const s of[-1,1]){put(()=>tube(0,0,0,.03,.03,1.12,IRON,6),21.7+s*3.72,5.9);wall(21.7+s*3.72,5.9,.08,.08)}
  solid(D.shed,25.2,2.7,0,1.25,.72,.6);solid(D.booth,-24.55,5.3,0,1.05,.38,.38);
  // gardens: hedges and flowers between the houses
  for(const[x,z,a,n]of[[-28.55,3.3,1,5],[-25.6,3.1,1,5],[-18.45,2.9,1,3],[-16.2,3.4,1,5],[18,3.2,1,5],[15.75,3.3,1,5],[26.15,3.6,1,5],[28.7,3.4,1,5],[12.15,3.2,1,5],[5.75,3.3,1,4],[-9.75,3.2,1,4]])solid(()=>D.hedge(n),x,z,a*Math.PI/2,1,n*.28,.18);
  for(const[x,z]of[[-10.6,5.75],[8.8,5.75],[11.9,5.75],[-7.35,5.75]])loose(D.mail,x,z,0,1.2,.1);
  for(const[x,z]of[[6.5,4.75],[11.3,4.7],[-9,4.75],[9.9,5.55],[-29.7,-9.6],[-8.9,-9.5],[4.2,-9.55],[8.3,-9.55],[19.5,-9.6],[-21.8,-9.65],[-.1,2.35],[4.85,2.4],[-3.9,5.6]])put(D.flowers,x,z,x*2,1.25);
  // trees in the pavement stand back from the curb. The camera looks north, so a tree south of a road covers it: those stand further back, on grass, and along the canal there are only low planters
  for(const[x,z]of[[-4.1,-1.62],[2.05,-1.62],[-25.6,-1.62],[20.3,-1.62],[25.6,-1.62]])leafy(()=>D.pit(1.35),x,z,1);
  for(const[x,z]of[[-27.2,-8.98],[-21.2,-8.98],[-8.7,-8.98],[5,-8.98],[17.6,-8.98],[22.2,-8.98],[28.8,-8.98]])leafy(()=>D.pit(1.15),x,z,1);
  for(const[x,z]of[[-8.9,2.75],[.75,2.85],[-26.9,2.75],[-17.2,2.75],[17.1,2.75],[27.3,2.75]])leafy(()=>tree(1),x,z,1.5);
  for(const[x,z]of[[-24.9,4],[13.1,4.2],[-12.95,4.6],[-16.75,-3.75]])leafy(()=>palm(1.05,.1),x,z,1.8);
  for(const[x,z]of[[-10.9,-5.62],[-3.1,-5.62],[5.7,-5.62],[12.3,-5.62],[-19.6,-5.62],[-26.3,-5.62],[19.6,-5.62],[26.2,-5.62]])leafy(()=>tree(1),x,z,1.1);
  for(const x of[-28.3,-18.2,-13.1,-10.6,-5.6,2.2,6.2,10.3,15.6,22.8,29])solid(()=>{planter();bloom(2)},x,8.72,0,1.15,.5,.34);
  for(let i=0;i<9;i++)put(()=>palm(1.05,.1),-29+i*7.1+(i%2)*1.3,13.1,i*2,1.8);
  // where streets meet
  for(const x of[-14.8,14.8]){solid(()=>D.signal(1),x-1.02,1.16,0,1.15,.1);solid(()=>D.signal(-1),x+1.02,-1.26,0,1.15,.1)}
  for(const x of[-30,-14.8,14.8,30])for(const[dx,z,a]of[[.98,-6.5,Math.PI],[-.98,6.3,0]])loose(D.stop,x+dx,z,a,1.05,.08);
  for(const[x,z,a,b]of[[-13.6,1.24,'MAIN ST','2ND AVE'],[13.6,1.24,'MAIN ST','3RD AVE'],[-28.85,1.24,'MAIN ST','1ST AVE'],[28.85,1.24,'MAIN ST','4TH AVE'],[-13.7,-8.62,'NORTH ST','2ND AVE'],[13.55,-8.62,'NORTH ST','3RD AVE'],[-13.6,8.06,'CANAL ST','2ND AVE'],[13.55,8.06,'CANAL ST','3RD AVE']])solid(()=>D.name(a,b),x,z,0,1,.06);
  for(let i=0;i<11;i++){const x=-29+i*5.8;if(Math.abs(Math.abs(x)-14.8)>1)solid(D.pole,x,-5.98,0,1,.1);if(i<10)put(()=>D.wires(5.8),x,-5.98)}
  // things on the pavement
  for(const x of[-3.4,-2,.6,3.2,9.1,10.2,-23.6,-21.6,18.6,21.2,23.9])loose(D.meter,x,-1.2,0,1,.06);for(const x of[-11,-9.1,-6.4,3.6,4.8,7.5,-24.8,-22.6,-21,23,24.6])loose(D.meter,x,1.17,Math.PI,1,.06);
  for(const[x,z]of[[-5,-1.3],[10.9,-1.28],[-24.4,-1.3],[24.5,-8.65]])loose(D.news,x,z,0,1,.55,.14);for(const[x,z]of[[4.9,-1.3],[-17.2,1.25],[18.1,1.25],[-10,-8.66]])loose(D.post,x,z,0,1,.22,.18);
  for(const[x,z,c]of[[-7.3,-2.25,'#e8503a'],[4.35,-2.1,'#ff86bd'],[17,-1.85,'#e0a92e'],[13.4,-9.3,'#d9473f'],[15.7,-9.3,'#d9473f'],[.2,-9.2,'#3f7f6c']])loose(()=>D.table(c),x,z,.3,1,.3);
  solid(D.shelter,13.05,-2.45,0,1,1.3,.35);solid(D.shelter,-2.9,-8.75,0,.95,1.2,.3);solid(D.booth,-12.9,-2.3,0,1.05,.38,.38);
  for(const[x,z,a]of[[-9.5,1.95,0],[8.9,1.95,0],[-22,8.05,Math.PI],[-7.3,8.72,Math.PI],[3.6,8.72,Math.PI],[9,8.72,Math.PI],[19.2,8.72,Math.PI],[26,8.72,Math.PI],[-25.5,8.72,Math.PI],[-15.9,-9.25,0],[-12.3,-9.3,0]])if(z!==8.05)solid(bench,x,z,a,1.1,.7,.24);
  for(let x=-30.5;x<31;x+=2.04)put(D.rail,x,9.04,0,1);
  for(const x of[-3,8.15])put(()=>D.bulbs(3.06),x,-.02);for(const x of[-3,8.15])for(const s of[-1,1])wall(x,-.02+s*1.53,.06,.06);
  for(const[x,z]of[[-18.9,7.95],[-18.5,8.02],[24.6,-5.9],[25,-5.85]])loose(D.cone,x,z,x,1.15,.1);
  const J=[bin,crates,bags,tyres];for(let i=0;i<22;i++){const x=-28+i*2.65+r();if(Math.abs(Math.abs(x)-14.8)<1.6)continue;loose(J[i%4],x,i%2?-5.55:-4.25,r()*.6-.3,1.35,i%4===1?.34:i%4===0?.44:.28,i%4===0?.3:.28)}
  for(let x=-28;x<28;x+=3.4)if(Math.abs(Math.abs(x)-14.8)>1.9&&r()<.75)put(()=>D.fenceW(3),x+r(),-4.05,0,1);
  for(const[x,z]of[[-16.2,-2.2],[-24.2,-1.9],[25.4,-2],[16,-2],[-13.1,-9.25],[17.3,-9.3]])loose(bin,x,z,0,1.25,.4,.28);
  for(const[x,z]of[[-20.5,1.25],[25.2,1.25],[-6.9,-8.65],[11.3,-8.65],[18.6,6.05],[-24.9,8.05]])loose(HYDRANT0,x,z,0,1.4,.16,.16,1)}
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
return{POLICE,LAWYER,GRID,ROADS,ZEBRAS,HANGS,PARKED,LOOSE,loose,SCN,SUN,EDGE,CLUB,SHOPS,SHOPZ,HOMES,LAMPS,PLANTS,WRECKS,TRASH,BOOKS,DROPS,walls,builds,tall,ghost,build,light,put,pool,pools,BOARDS,LAMPG,PLANTG,WRECKG,MYTHINGS,PEOPLE}})();
