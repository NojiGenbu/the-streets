// Made by mkrules.py from the rules of The Streets PvP. Do not edit here: change the card game and build again.
const STREET_RULES=O=>{
// Rules only: no page access here, so it can be tested on its own.
const C={ // s: attack, health, move, heat per attack. k: worker, gun, gear, car or once (a one-time card, gone from the deck once it is played; on says what it is dropped on).
YN:{c:3,s:[3,2,4,3],d:'Fast, cheap and hot. Two attacks in a row means jail.'},
'Gang Member':{c:5,s:[3,4,3,2],d:'All-round fighter.'},
'Real One':{c:5,s:[2,6,3,2],d:'Tough. Send him in first and let him hold a corner.'},
Capo:{c:7,s:[4,5,3,2],d:'Hits the hardest.'},
Slime:{c:6,s:[3,3,4,1],d:'Every hit he lands steals 2 CR.'},
Bbaby:{c:4,s:[0,3,3,0],d:'No gun. Distracts an enemy next to her, so he can\'t attack on his next turn, and takes 2 CR off him. Easy to take out.'},
Dealer:{c:4,k:'work',e:2,d:'Steady income.'},
Trapper:{c:6,k:'work',e:3,d:'Strong earner. Expensive to lose.'},
Spice:{c:6,k:'work',e:5,only:'STRIP CLUB',d:'Best earner in the game, but she only works at the strip club.'},
Lex:{c:4,k:'work',e:1,d:'While Lex works, bail costs you half.'},
'Automatic Glock':{c:4,k:'gun',d:'+1 attack.'},
'Mini AK':{c:6,k:'gun',d:'+2 attack, hits from 2 tiles away, +1 heat per attack.'},
Silencer:{c:4,k:'gun',d:'2 less heat per attack.'},
'Bulletproof Vest':{c:5,k:'gear',d:'Takes 1 less damage from every hit, down to a minimum of 1.'},
'Hollow Points':{c:5,k:'gear',d:'+1 damage on every attack.'},
'Quick Draw':{c:6,k:'gear',d:'Nobody shoots back at the first attack each turn.'},
'Ski Mask':{c:4,k:'gear',d:'1 less heat per attack, and witnesses add none.'},
'Double Tap':{c:6,k:'gear',d:'Every third turn, attacks twice.'},
Trackhawk:{c:7,k:'car',max:1,hp:14,d:'Seats two. Drives 6 tiles of street or back alley, then does a drive-by: each rider shoots someone on the way and the car comes back. Nobody shoots back, but its back is a weak spot: hits from right behind do double damage.'},
Snitch:{c:4,k:'once',max:2,on:'an enemy on the street',d:'+2 heat on an enemy. At 5 he goes to jail when his turn ends.'},
Rapper:{c:3,k:'once',max:2,on:'your own HQ',d:'Bails out up to 3 of your people, the most expensive first, as far as there is room. They can act right away.'},
'Get Back':{c:4,k:'once',max:2,on:'a unit of yours',d:'A unit and your crew on the 4 tiles next to it get +1 attack and 2 extra health until your next turn. The extra health takes damage first, then runs out.'}};
// The map, one character per square tile, far row first. _ is off the map, # a building, ~ the river, = a bridge, c cover, . open ground. Both crews get the same layout, mirrored left to right.
// Three lanes: the boulevard through the middle, the alley behind the houses with a back lot, and the far bank across the river.
const MAP=O.map;
const TILES=[],HQ=[],BIZ={},ALLEY=new Set,WALL=new Set,WATER=new Set,BRIDGE=new Set;
const KEY={T:'TACOS',L:'LAUNDRY',A:'AUTO',P:'PAWN',X:'STRIP CLUB',Q:'LIQUOR',S:'SMOKES',D:'DONUTS',B:'BARBER',Z:'PIZZA',N:'TATTOO'};
MAP.forEach((l,i)=>[...l].forEach((k,c)=>{if(k==='_')return;const p=c+','+(MAP.length-1-i);TILES.push(p);if(k==='H')HQ[0]=p;if(k==='G')HQ[1]=p;if(KEY[k])BIZ[p]=KEY[k];if(k==='c')ALLEY.add(p);if(k==='#'||k==='~')WALL.add(p);if(k==='~')WATER.add(p);if(k==='=')BRIDGE.add(p)}));
const SHOPS={TACOS:'lookout',LAUNDRY:'laundromat',AUTO:'auto shop',PAWN:'gun stash','STRIP CLUB':'strip club',LIQUOR:'liquor store',SMOKES:'smoke shop',DONUTS:'fire barrel',BARBER:'barber shop',PIZZA:'phone booth',TATTOO:'tattoo shop'},bn=b=>SHOPS[BIZ[b]]; // plate names and what sentences call them
// Every business gives its owner a perk on top of the credits.
const PERK={TACOS:'Your units that start on the tiles around it move 1 further.',LAUNDRY:'Cuts your legal fees in half.',AUTO:'Repairs your car by 3 each turn, and a new car costs 2 less.',PAWN:'Guns, gear and upgrades cost 1 less when you buy from Dada.','STRIP CLUB':'Pays 4 CR instead of 2, and you draw an extra card each turn.',LIQUOR:'Everyone working inside earns 1 more.',SMOKES:'One-time cards cost 1 less.',DONUTS:'Your crew cools off 1 heat faster each turn.',BARBER:'Bail costs 2 less.',PIZZA:'The first unit you deploy each turn costs 1 less.',TATTOO:'Every time your crew takes someone out, you get 3 CR.'};
const XY=Object.fromEntries(TILES.map(p=>[p,p.split(',').map(Number)])),dx=(a,b)=>Math.abs(XY[a][0]-XY[b][0]),dy=(a,b)=>Math.abs(XY[a][1]-XY[b][1]),D=(a,b)=>dx(a,b)+dy(a,b),beside=(a,b)=>dx(a,b)<2&&dy(a,b)<2; // tiles are "column,row"
const NB=Object.fromEntries(TILES.map(p=>[p,TILES.filter(q=>D(p,q)===1&&!WALL.has(q))]));
// Paved streets, where a car can drive: everything from the boulevard up, plus the back alley and the two passages to it, except cover, buildings, shops and HQs.
const PAVED=new Set;
// Walking distance around buildings, for the computer player.
const WALK={};for(const p of TILES){const d=WALK[p]={[p]:0},q=[p];for(const a of q)for(const b of NB[a])if(!(b in d)){d[b]=d[a]+1;q.push(b)}}
// Guns, gear and cars are only sold by the Plug. Decks hold people and one-time cards.
const cardable=n=>!C[n].k||C[n].k==='work'||C[n].k==='once';
const PRE={muscle:{YN:3,'Gang Member':3,'Real One':3,Capo:3,Slime:2,Bbaby:2,Dealer:3,Trapper:3,Spice:1,Lex:1,Snitch:2,Rapper:2,'Get Back':2},
money:{YN:2,'Gang Member':3,'Real One':3,Slime:3,Capo:3,Bbaby:2,Dealer:3,Trapper:3,Spice:1,Lex:1,Snitch:2,Rapper:2,'Get Back':2}};
const T={cr:[12,24],ch:9,cap:3,start:1e9,step:3,open:5,draw:2,floor:4,max:7,turn:60,crew:5,room:2,deck:30,copies:3,base:2,up:4,seats:2,drive:6,ride:5,crash:2,tap:3,tip:2,rideHeat:2,stripes:2,pay:2,ink:3,club:4,clubCards:1,npcEvery:0,npcStay:2,npcR:1,granny:2,guard:1,prize:3,save:3,nerve:2,hop:11,slip:13,idle:.22,reg:[1,3],regBig:[4,15],regClub:2,hot:3,feds:[9,9],fine:2,wary:1,bust:5,bustFine:6,day:3,rob:3,cool:1,rap:3,out:2,cd:[3,3],wise:2,soft:2,clubMax:15}; // day: the most health a commander can lose in one turn, rob: CR each hit on him steals, cool: extra damage for an attack at 0 heat, rap: CR each arrest adds to every legal bill, soft: how much harder a hit on the back of a car is, clubMax: the most cash the club holds. // bust: club heat that brings the police, bustFine: what the owner pays for it. reg: cash a register gains each turn and the most it holds, regBig: the same for the crew with more businesses, regClub: how many times that at the strip club. hot: the heat the feds look for, feds: how many hot units bring them, for a crew and for the bigger empire, fine: CR per arrest
// // pacing: starting credits, commander health, when legal fees begin, CR per minute, hand sizes, turn seconds, most units on the street, workers per business, deck size, copies of a card, longest drive, visitors
const most=n=>C[n].max||T.copies;
const NAME=O.names;
// Rob the register: a business builds up cash for as long as one crew holds it. Whoever takes it by force or walks in while nobody is guarding it grabs the cash.
const reg=b=>S.reg?.[b]||0,fills=(o,b)=>{const[k,m]=biz(o)>biz(1-o)?T.regBig:T.reg;return b===CLUB?[k*T.regClub,Math.min(T.clubMax,m*T.regClub)]:[k,m]}; // the bigger empire has more cash lying around
// Fed Sweep: too many hot units at the end of a crew's turn and the feds start watching. Still too hot one turn later, and they take every hot unit and fine the commander.
const hots=o=>gang(o).filter(u=>u.heat>=T.hot),need=o=>T.feds[biz(o)>biz(1-o)?1:0],watched=o=>S.feds?.[o]||0;
// How many units would still be hot when this crew's turn ends, if nobody shoots any more.
const cools=u=>(ALLEY.has(u.p)?2:1)+(perk(u.o,'DONUTS')?1:0),after=u=>u.heat>=5?9:u.shot?u.heat:Math.max(0,u.heat-cools(u)),stay=o=>gang(o).filter(u=>u.heat<5&&after(u)>=T.hot);
let S,emit=()=>{},fight=()=>{},volley=()=>{}; // the page listens in on these
const list=o=>Object.entries(o).flatMap(([n,k])=>Array(k).fill(n));
const shuf=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KIND={work:.5,once:.7,gun:1,gear:2,car:3};
const fighter=n=>C[n].s?.[0]>0;
function draw1(o){ // with no fighter in hand, the next card is always a fighter. Otherwise it prefers a card you are not already holding; used people come back when the deck runs out
  const h=S.hand[o];if(h.length>=T.max)return;if(!S.deck[o].length){S.deck[o]=shuf(S.used[o]);S.used[o]=[]}
  const d=S.deck[o];if(!d.length)return;let i=d.length-1;while(i>=0&&h.includes(d[i]))i--;
  if(!h.some(fighter)){let k=d.findLastIndex(fighter);if(k<0){const j=S.used[o].findLastIndex(fighter);if(j>=0){d.push(S.used[o].splice(j,1)[0]);k=d.length-1}}if(k>=0)i=k}h.push(d.splice(i<0?d.length-1:i,1)[0]);
  h.sort((a,b)=>(KIND[C[a].k]||0)-(KIND[C[b].k]||0)||C[a].c-C[b].c||(a<b?-1:1))}
function newGame(d0,d1,easy=false){
  S={map:11,fed:[false,false],cars:[],easy,t:-1,round:0,id:1,clock:0,cr:[...T.cr],ch:[T.ch,T.ch],used:[[],[]],deck:[shuf(list(d0)),shuf(list(d1))],hand:[[],[]],units:[],work:{},civ:[...O.civ],npc:null,own:{},reg:{},feds:[0,0],vice:[0,0],rap:[0,0],hurt:[0,0],jail:[[],[]],cd:[0,0],log:[],over:null};
  for(const o of[0,1])for(let i=0;i<T.open;i++)draw1(o);
  S.ch=[...O.ch];S.cr=[...O.cr];startTurn();
}
const me=()=>S.t%2,say=(t,o=me())=>{S.log.unshift({t,o});S.log.length>40&&S.log.pop()};
// On foot: at and crew. gang counts the ones riding in a car too.
const at=p=>S.units.find(u=>u.p===p&&!u.car),crew=o=>S.units.filter(u=>u.o===o&&!u.car),gang=o=>S.units.filter(u=>u.o===o),carAt=p=>S.cars.find(c=>c.p===p),cars=o=>S.cars.filter(c=>c.o===o),riders=c=>S.units.filter(u=>u.car===c.id);
const busy=p=>HQ.includes(p)||S.civ.includes(p)||S.npc?.p===p||!!at(p)||!!carAt(p);
// Civilians never hold anyone up: a unit that stops on their tile sends them to the nearest free one, and they keep off businesses and the tiles around an HQ.
const blocked=p=>HQ.includes(p)||S.npc?.p===p||!!at(p)||!!carAt(p),quiet=p=>!BIZ[p]&&!HQ.some(h=>beside(h,p));
function aside(p){const i=S.civ.indexOf(p);if(i<0)return;const q=[p];for(const a of q)for(const b of NB[a]){if(!busy(b)&&quiet(b)){S.civ[i]=b;return}if(!q.includes(b))q.push(b)}}
const turf=o=>TILES.filter(p=>!WALL.has(p)&&!HQ.includes(p)&&(beside(p,HQ[o])||Object.keys(BIZ).some(b=>S.own[b]===o&&beside(p,b)))); // the block of 3 by 3 around your HQ and each business
const armed=u=>C[u.n].s?.[0]>0,ap=u=>!armed(u)?0:C[u.n].s[0]+({'Automatic Glock':1,'Mini AK':2}[u.eq]||0)+(u.up?1:0)+(u.gear==='Hollow Points'?1:0)+(u.k||0)+(u.gb||0),hp=u=>u.hp,mv=u=>C[u.n].s[2]+(S.own[SPOT.TACOS]===u.o&&beside(u.p,SPOT.TACOS)?1:0),hg=u=>Math.max(0,C[u.n].s[3]+(u.eq==='Mini AK'?1:0)-(u.eq==='Silencer'?2:0)-(u.gear==='Ski Mask'?1:0)),rng=u=>u.eq==='Mini AK'?2:1;
// A clean unit, one at 0 heat, hits harder. It has to be on foot.
const clean=u=>u.heat===0&&armed(u)?T.cool:0;
// The back of a car is its weak spot. c.d is the way the car points.
const nose=c=>c.d||[c.o?-1:1,0],behind=(c,p)=>{const[a,b]=XY[p],[x,y]=XY[c.p],[i,j]=nose(c);return(a-x)*i+(b-y)*j<0&&(a-x)*j===(b-y)*i},left5=o=>T.day-(S.hurt?.[o]||0); // left5: what this commander can still lose this turn
const vest=u=>u?.gear==='Bulletproof Vest'?1:0;
const inside=p=>S.work[p]||[],shops=o=>Object.keys(BIZ).filter(b=>S.own[b]===o),room=(o,n)=>shops(o).filter(b=>inside(b).length<T.room&&(!C[n]?.only||BIZ[b]===C[n].only)),full=o=>gang(o).length>=T.crew;
const staff=o=>shops(o).flatMap(inside),works=(o,n)=>staff(o).some(j=>j.n===n);
const biz=o=>Object.values(S.own).filter(v=>v===o).length;
const CLUB=Object.keys(BIZ).find(b=>BIZ[b]==='STRIP CLUB'),pays=b=>b===CLUB?T.club:T.pay; // the strip club is the prize: more credits, and an extra card each turn
const perk=(o,k)=>S.own[SPOT[k]]===o,SPOT=Object.fromEntries(Object.entries(BIZ).map(([p,k])=>[k,p]));
const makes=(j,b)=>C[j.n].e+(BIZ[b]==='LIQUOR'?1:0); // what someone earns inside a business
const income=o=>T.base+shops(o).reduce((a,b)=>a+pays(b)+inside(b).reduce((a,j)=>a+makes(j,b),0),0);
// What a card costs this crew right now.
const cost=(o,n)=>C[n].c-(C[n].k==='once'&&perk(o,'SMOKES')||C[n].s&&perk(o,'PIZZA')&&!S.fed[o]?1:0);
// Legal fees: both crews pay the same rising fee, plus something for every time the police arrested one of theirs. People caught in a raid don't count.
const rap=o=>S.rap?.[o]||0,fee=(o,t=o&&!(S.t%2)?S.bill??S.clock:S.clock)=>t>=T.start?(m=>Math.ceil((T.step*m*(m+1)/2+T.rap*rap(o))/(perk(o,'LAUNDRY')?2:1)))(Math.floor((t-T.start)/60)+1):0;
const booked=(o,k=1)=>{S.rap??=[0,0];S.rap[o]+=k};
// Backup: while an enemy is on your home block, the 3 by 3 tiles around your HQ, units you bring in there can shoot right away.
const raid=o=>[...crew(1-o),...cars(1-o)].filter(v=>beside(v.p,HQ[o])),backup=(o,p)=>beside(p,HQ[o])&&raid(o).length>0;
function enter(n,o,p){aside(p);const u=mk(n,o,p);if(backup(o,p))u.fresh=u.acted=false;S.units.push(u);return u}
const mk=(n,o,p)=>({id:S.id++,n,o,p,hp:C[n].s[1],heat:0,fresh:true,moved:true,acted:true});
function done(o,why){if(!S.over)S.over={win:o,why}}
function check(first=me()){for(const o of[first,1-first]){if(S.ch[o]<=0)done(1-o,'down');else if(S.cr[o]<=0)done(1-o,'broke')}}
// Stripes: a unit that takes someone out hits harder from then on, up to two times.
function earn(u,n=1){if(!u||u.hp<=0)return;const k=Math.min(T.stripes,(u.k||0)+n);if(k>(u.k||0)){u.k=k;say(`${u.n} earns ${n>1?'stripes':'a stripe'}: ${ap(u)} attack now.`,u.o);emit(u.p,'+1 attack')}}
// A wrecked car throws its riders out onto the nearest free tiles, hurt.
function wrecks(){for(const c of S.cars.filter(c=>c.hp<=0)){const l=riders(c);S.cars=S.cars.filter(x=>x!==c);say(`${NAME[c.o]}'s Trackhawk is wrecked.`,c.o);emit(c.p,'wreck');
  for(const u of l){delete u.car;const q=[c.p];for(const a of q){if(!blocked(a)&&!BIZ[a]){aside(a);u.p=a;break}for(const b of NB[a])if(!q.includes(b)&&!HQ.includes(b))q.push(b)}u.hp-=T.crash;emit(u.p,'−'+T.crash)}}}
const ink=(o,k)=>{if(!perk(o,'TATTOO'))return;S.cr[o]+=T.ink*k;say(`The tattoo shop pays ${NAME[o]} ${T.ink*k} CR for the takedown.`,o);emit(SPOT.TATTOO,'+'+T.ink*k+' CR')};
const downed=(u,v)=>{wrecks();const k=S.units.filter(x=>x.o!==u.o&&x.hp<=0).length;if(k){earn(u,k);ink(u.o,k)}else if(u.hp<=0&&v?.n in C&&v.hp>0){earn(v);ink(v.o,1)}sweep()};
function sweep(){for(const u of S.units.filter(u=>u.hp<=0)){S.units=S.units.filter(v=>v!==u);say(`${u.n} is out of the match.`,u.o);emit(u.p,'out')}}
// Granny and the OG: now and then one of them walks the middle of the map, with the block of 3 by 3 tiles around them.
const circle=p=>S.npc&&dx(S.npc.p,p)<=T.npcR&&dy(S.npc.p,p)<=T.npcR?S.npc.n:null;
// No shooting near the Religious OG.
const hush=p=>circle(p)==='Religious OG';
function visit(){const v=S.npc;if(v){if(S.round>=v.until){say(`${v.n} heads home.`);S.npc=null}else{const f=NB[v.p].filter(z=>!busy(z)&&!BIZ[z]);if(f.length)v.p=f[Math.random()*f.length|0]}}
  else if(S.round%T.npcEvery===3){const f=TILES.filter(p=>!WALL.has(p)&&!BIZ[p]&&!busy(p)&&XY[p][0]>5&&XY[p][0]<11);S.last=S.last==null?Math.random()*2|0:1-S.last;const n=['Granny','Religious OG'][S.last];S.npc={n,p:f[Math.random()*f.length|0],until:S.round+T.npcStay};say(n==='Granny'?`Granny is out for a walk. Shooting near her adds ${T.granny} heat.`:'Religious OG is out preaching. Nobody can shoot near him.');emit(S.npc.p,n)}}
// Club heat: the strip club draws the police to the crew that holds it, 1 heat a turn. It cools by 1 on every turn that crew doesn't hold it.
// A crew that still holds it at full heat when its turn ends gets busted, so the owner has to walk away in time.
const vice=o=>S.vice?.[o]||0,clubHot=o=>S.own[CLUB]===o&&vice(o)>=T.bust;
function bust(o){if(!clubHot(o))return;const w=inside(CLUB),u=at(CLUB),n=w.map(j=>j.n);booked(o,w.length);for(const j of w)S.jail[o].push({n:j.n,t:0,b:j.b||0,p:CLUB});if(u&&u.o===o){n.push(u.n);lockUp(u)}
  S.work[CLUB]=[];S.reg[CLUB]=0;delete S.own[CLUB];const k=take(o,T.bustFine);say(`The police bust the strip club. ${NAME[o]} pays ${k} CR${n.length?`, and ${n.join(', ')} go${n.length>1?'':'es'} to jail`:''}.`);emit(CLUB,'bust',{o,n,k})}
// Workers can leave the club for free. They go to the nearest business of their crew with room, or back to the hand.
function pull(o,i){const j=S.own[CLUB]===o&&inside(CLUB)[i];if(!j)return;S.work[CLUB]=inside(CLUB).filter(x=>x!==j);const p=room(o,j.n).filter(b=>b!==CLUB).sort((a,b)=>WALK[CLUB][a]-WALK[CLUB][b])[0];if(p)(S.work[p]??=[]).push(j);else S.hand[o].push(j.n);say(`${j.n} leaves the strip club ${p?`for the ${bn(p)}`:`and goes back to ${o?"Hector's":'your'} hand`}.`,o);return p||'hand'}
// Walking away: everyone inside gets out and the club is nobody's. The cash stays in the register for the next crew.
function walk(o){if(S.own[CLUB]!==o)return false;while(inside(CLUB).length)pull(o,0);delete S.own[CLUB];S.ex=o;say(`${NAME[o]} walks away from the strip club.`);emit(CLUB,'walked');return true}
function startTurn(){
  S.t++;const o=me();S.hurt=[0,0];if(!o){S.round++;visit()}
  for(const u of gang(o)){if(u.gb){u.gb=0;u.hp=Math.min(u.hp,u.was??C[u.n].s[1])}u.fresh=u.moved=u.acted=u.shot=u.twice=false;u.held=!!u.charm;u.charm=false;if(u.cdt)u.cdt--}
  for(const c of cars(o))c.fresh=c.moved=c.acted=false;
  if(S.cd[o])S.cd[o]--;S.fed[o]=false;
  if(perk(o,'AUTO'))for(const c of cars(o))c.hp=Math.min(C[c.n].hp,c.hp+3);
  S.vice[o]=Math.max(0,Math.min(T.bust,vice(o)+(S.own[CLUB]===o?1:-1)));if(clubHot(o))emit(CLUB,'club hot',{o});
  const g=income(o);S.cr[o]+=g;say(`${NAME[o]} collects ${g} CR.`);
  for(const b of shops(o)){const[k,m]=fills(o,b);S.reg[b]=Math.max(reg(b),Math.min(m,reg(b)+k))}
  if(!o||S.bill==null)S.bill=S.clock; // both crews pay the same fee in a round
  const f=fee(o,S.bill);if(f){S.cr[o]-=f;say(`${NAME[o]} pays ${f} CR in legal fees.`)}
  for(let i=0;i<T.draw||(S.hand[o].length<T.floor&&i<T.max);i++)draw1(o);
  if(S.own[CLUB]===o)for(let i=0;i<T.clubCards;i++)draw1(o);
  check();
}
const lockUp=u=>{S.units=S.units.filter(v=>v!==u);booked(u.o);S.jail[u.o].push({n:u.n,t:0,b:u.b||0,k:u.k||0,g:u.gear,q:u.eq,up:u.up,p:u.p});emit(u.p,'jail')};
function feds(o){const l=hots(o),n=watched(o)||need(o);
  if(l.length<n){if(watched(o)){S.feds[o]=0;say(`The feds lose interest in ${NAME[o]}'s crew.`);emit(HQ[o],'feds off')}return}
  if(!watched(o)){S.feds[o]=n;say(`The feds are watching ${NAME[o]}'s crew: ${l.length} units have ${T.hot} heat or more.`);emit(HQ[o],'feds',{o,l:l.map(u=>u.p)});return}
  S.feds[o]=0;const k=take(o,T.fine*l.length);emit(HQ[o],'sweep',{o,l:l.map(u=>u.p),n:l.map(u=>u.n),k});for(const u of l)lockUp(u);say(`Fed Sweep: ${l.map(u=>u.n).join(', ')} go to jail, and ${NAME[o]} pays ${k} CR.`)}
function endTurn(){
  const o=me();
  for(const j of S.jail[o])j.t++;
  for(const j of S.jail[o])if(j.t>=3)say(`${j.n} is gone: bail was never paid.`);
  S.jail[o]=S.jail[o].filter(j=>j.t<3);
  for(const u of gang(o)){
    if(u.heat>=5){lockUp(u);say(`Police take ${u.n} to jail.`)}
    else if(!u.shot)u.heat=Math.max(0,u.heat-(ALLEY.has(u.p)?2:1)-(perk(o,'DONUTS')?1:0));
  }
  bust(o);feds(o);check();if(S.over)return;
  if(o)S.civ=S.civ.reduce((a,c,i)=>{const f=NB[c].filter(z=>!busy(z)&&quiet(z)&&!a.includes(z));a[i]=f.length?f[Math.random()*f.length|0]:c;return a},[...S.civ]);
  startTurn();
}
function reach(u){const R={[u.p]:0},q=[u.p];if(!u.moved&&!u.acted)for(const p of q)if(R[p]<mv(u))for(const z of NB[p])if(!(z in R)&&!HQ.includes(z)&&S.npc?.p!==z&&((at(z)||carAt(z))?.o??u.o)===u.o){R[z]=R[p]+1;q.push(z)}
  for(const p in R)if(p!==u.p&&(blocked(p)||!enters(u,p)))delete R[p];return R}
// Taking a business sends everyone working inside to jail, where their crew can bail them out.
function claim(o,p){for(const j of inside(p)){S.jail[1-o].push({n:j.n,t:0,b:j.b||0,p});say(`${j.n} is caught in the raid.`,1-o)}S.work[p]=[];if(S.own[p]!=null||S.ex!==o)S.reg[p]=0;S.own[p]=o}
// Robbing the register, before the place changes hands.
// The cash a crew would grab at a business. Nobody robs a club they just walked away from: that cash waits for the other crew.
const prey=(o,p)=>S.own[p]===o||S.own[p]==null&&S.ex===o?0:reg(p);
function rob(o,p){const k=prey(o,p);if(!k)return;S.cr[o]+=k;S.robbed=(S.robbed||0)+k;say(`${NAME[o]}'s crew robs the ${bn(p)}: ${k} CR from the register.`,o);emit(p,'+'+k+' CR')}
// Taking a business with people inside starts a shootout: everyone inside shoots back for 1, and it uses the unit's attack. If he is still standing, the place is his.
const staffed=(o,p)=>!!BIZ[p]&&S.own[p]===1-o&&inside(p).length>0;
function storm(u,p){if(!staffed(u.o,p)||!armed(u)||u.held||u.acted||hush(p))return null;const l=inside(p),ret=u.gear==='Quick Draw'&&!u.shot?0:Math.max(1,l.length-vest(u));return{ret,falls:ret>=u.hp,heat:hg(u)+extra(u,p,p)}}
const enters=(u,p)=>!staffed(u.o,p)||!!storm(u,p);
function raidOn(u,p,f,from){const l=inside(p).map(j=>j.n),tap=u.gear==='Double Tap'&&!u.cdt&&!u.twice;
  fight({u,from,to:p,a:{...card4(u),biz:null},b:{crew:l,biz:BIZ[p],o:1-u.o,n:l.join(' and '),hp:1,max:1},dm:1,ret:f.ret,kill:!f.falls,raid:1,heat:f.heat});
  if(u.twice){u.twice=false;u.cdt=T.tap}u.acted=u.shot=true;u.heat+=f.heat;u.hp-=f.ret;if(f.ret)emit(p,'−'+f.ret);
  say(`Shootout at the ${bn(p)}: ${f.ret?`${u.n} takes ${f.ret}`:`nobody hits ${u.n}`}.`);if(u.hp<=0){say(`The ${bn(p)} holds.`,1-u.o);sweep();return false}
  if(tap){u.acted=false;u.twice=true}return true}
function move(u,p){const f=staffed(u.o,p)&&storm(u,p);if(!enters(u,p))return;aside(p);const from=u.p;u.p=p;u.moved=true;if(f&&!raidOn(u,p,f,from))return;if(BIZ[p]&&S.own[p]!==u.o){say(`${u.n} takes the ${bn(p)}.`);emit(p,'taken');rob(u.o,p);claim(u.o,p)}}
const seen=p=>S.civ.some(c=>D(c,p)===1); // a civilian beside the target sees it
const extra=(u,p,from)=>(u.gear!=='Ski Mask'&&seen(p)?1:0)+(circle(from)||circle(p)?T.granny:0)
function hit(u,p,from=u.p){ // forecast of an attack on tile p: a unit on foot, a car or the commander
  const e=1-u.o,v=at(p)||carAt(p);if(u.acted||u.held||!armed(u)||u.car||D(from,p)>rng(u)||!(p===HQ[e]||v?.o===e))return null;
  if(hush(from)||hush(p))return null;
  if(!v&&left5(e)<1)return null;const q=ap(u)+clean(u),auto=v&&!C[v.n].s,back=auto&&behind(v,from),a=v?q:Math.min(T.cap,left5(e),q),dm=auto?a*(back?T.soft:1):v?Math.max(1,a-(ALLEY.has(p)?1:0)-vest(v)):a;
  const kill=v?dm>=hp(v):dm>=S.ch[e];
  let ret=0;if(!kill&&!auto&&!(u.gear==='Quick Draw'&&!u.shot))ret=v?(armed(v)&&D(from,p)<=rng(v)?Math.max(1,ap(v)-(ALLEY.has(from)?1:0)-vest(u)):0):Math.max(1,T.guard-(ALLEY.has(from)?1:0)-vest(u));
  return{dm,ret,kill,v,back,clean:clean(u)>0,heat:hg(u)+extra(u,p,from)}}
// Bbaby: distracts an enemy on foot next to her. He can't attack on his next turn, and she takes some of his crew's credits.
const charms=u=>u.n!=='Bbaby'||u.fresh||u.acted||u.car?[]:NB[u.p].filter(p=>at(p)&&at(p).o!==u.o&&!at(p).charm&&armed(at(p)));
function charm(u,p){if(!charms(u).includes(p))return false;const v=at(p),k=take(v.o,T.tip);u.acted=u.moved=true;v.charm=true;S.cr[u.o]+=k;say(`Bbaby distracts ${v.n}${k?` and takes ${k} CR`:''}.`);emit(p,'Distracted');if(k)emit(u.p,'+'+k+' CR');check(v.o);return true}
const card4=x=>({n:x.n,o:x.o,hp:x.hp,max:C[x.n].s?.[1]||C[x.n].hp,eq:x.eq,gear:x.gear,k:x.k||0,car:!C[x.n].s,biz:BIZ[x.p]});
// The wall behind whoever was shot at keeps bullet holes for two rounds. Looks only: no rule reads this.
function scar(from,p){const[a,b]=XY[from],[c,r]=XY[p],x=Math.sign(c-a),y=Math.sign(r-b),q=[[x,y],[x,0],[0,y],[0,1],[1,0],[-1,0],[0,-1]].map(([i,j])=>(c+i)+','+(r+j)).find(q=>q!==p&&q!==from&&(BIZ[q]||WALL.has(q)&&!WATER.has(q)));if(q)(S.holes??={})[q]=S.t}
function attack(u,p){const f=hit(u,p);if(!f)return false;scar(u.p,p);const o=u.o,e=1-o,v=f.v,tap=u.gear==='Double Tap'&&!u.cdt&&!u.twice;
  fight({u,from:u.p,to:p,a:card4(u),b:v?card4(v):{boss:1,o:e,n:NAME[e],hp:S.ch[e],max:T.ch},dm:f.dm,ret:f.ret,kill:f.kill,heat:f.heat});
  if(u.twice){u.twice=false;u.cdt=T.tap}
  u.acted=u.shot=u.moved=true;u.heat+=f.heat;
  say(`${u.n} hits ${v?v.n:NAME[e]} for ${f.dm}${f.ret?`, takes ${f.ret} back`:''}.`);emit(p,'−'+f.dm);if(f.back)emit(p,'Weak spot');if(v)v.hp-=f.dm;else{S.ch[e]-=f.dm;(S.hurt??=[0,0])[e]+=f.dm;const k=take(e,T.rob);S.cr[o]+=k;S.hits=(S.hits||0)+1;if(k){say(`${u.n} grabs ${k} CR from ${NAME[e]}.`,o);emit(u.p,'+'+k+' CR')}}
  if(u.n==='Slime'){const k=take(e,2);S.cr[o]+=k;if(k){say(`Slime steals ${k} CR.`);emit(u.p,'+'+k+' CR')}}
  if(f.ret){u.hp-=f.ret;emit(u.p,'−'+f.ret)}
  if(tap){u.acted=false;u.twice=true}
  downed(u,v);check(e);return true}
// Cars: a unit next to one gets in, a driver takes it along paved streets, and riders get out beside it.
function roads(c,all){const R={[c.p]:0},q=[c.p];if(!c.fresh&&!c.moved&&!c.acted&&riders(c).length)for(const p of q)if(R[p]<T.drive)for(const z of NB[p])if(!(z in R)&&PAVED.has(z)&&S.npc?.p!==z&&((at(z)||carAt(z))?.o??c.o)===c.o){R[z]=R[p]+1;q.push(z)}
  if(!all)for(const p in R)if(p!==c.p&&blocked(p))delete R[p];return R}
function drive(c,p){if(p===c.p||!(p in roads(c)))return false;aside(p);const R=roads(c,true),path=[p];while(path[0]!==c.p)path.unshift(NB[path[0]].find(z=>R[z]===R[path[0]]-1));emit(p,'drive',{path,car:c});c.p=p;c.moved=true;c.d=way(path);for(const u of riders(c))u.p=p;return true}
const way=l=>{const a=XY[l[l.length-2]],b=XY[l[l.length-1]];return[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])]};
// The car can turn on the spot for free, as long as it hasn't driven or shot this turn.
function turnCar(c){if(c.fresh||c.moved||c.acted||!riders(c).length)return false;const[a,b]=nose(c);c.d=[-b,a];return true}
const boards=u=>u.fresh||u.moved||u.acted||u.car?[]:cars(u.o).filter(c=>riders(c).length<T.seats&&Object.keys(reach(u)).some(p=>D(p,c.p)===1));
function board(u,c){if(!boards(u).includes(c))return false;u.car=c.id;u.p=c.p;u.moved=true;say(`${u.n} gets in the Trackhawk.`);return true}
const exits=u=>{const c=u.car&&S.cars.find(c=>c.id===u.car);return c&&!u.moved&&!u.fresh?NB[c.p].filter(p=>!blocked(p)&&enters(u,p)):[]};
function leave(u,p){if(!exits(u).includes(p))return false;delete u.car;move(u,p);return true}
// Drive-bys: straight along paved street, passing people, then back to where the car stood. Each rider who can still shoot picks someone on the way.
// Gives each spot worth turning around at, the nearest one for each set of targets, and who gets hit.
function rides(c,from=c.p){const out={},gun=riders(c).filter(u=>!u.acted&&!u.fresh&&!u.held&&armed(u)).sort((a,b)=>ap(b)-ap(a));if(c.fresh||c.acted||!gun.length||hush(from))return out;const[x,r]=XY[from];
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const path=[from];let was='';for(let k=1;k<=T.ride;k++){const p=(x+a*k)+','+(r+b*k);if(!PAVED.has(p))break;path.push(p);
    const near=[...crew(1-c.o),...cars(1-c.o)].filter(v=>PAVED.has(v.p)&&!hush(v.p)&&path.some(q=>D(q,v.p)<2)),dmg=(u,v)=>Math.max(1,ap(u)-vest(v));if(!near.length)continue;
    const left=new Map(near.map(v=>[v,v.hp])),shots=[];
    for(const u of gun){const v=[...left].filter(([,h])=>h>0).sort(([p,h],[q,g])=>(dmg(u,q)>=g)-(dmg(u,p)>=h)||C[q.n].c-C[p.n].c)[0]?.[0];if(!v)break;left.set(v,left.get(v)-dmg(u,v));shots.push({u,v,dm:dmg(u,v),heat:Math.max(0,T.rideHeat-(u.eq==='Silencer'?2:0)-(u.gear==='Ski Mask'?1:0))+extra(u,v.p,v.p)})}
    const key=shots.map(s=>s.v.id).sort().join();if(key!==was){was=key;out[p]={path:[...path],shots,kills:near.filter(v=>left.get(v)<=0)}}}}
  return out}
function ride(c,p){const f=rides(c)[p];if(!f)return false;volley({o:c.o,from:c.p,shots:f.shots.map(s=>({to:s.v.p,dm:s.dm,eq:s.u.eq}))});c.acted=c.moved=true; // it backs up to where it stood, still pointing the same way
  say(`Drive-by: ${f.shots.map(s=>`${s.u.n} hits ${s.v.n} for ${s.dm}`).join(', ')}.`);emit(p,'ride',{path:[...f.path,...f.path.slice(0,-1).reverse()],car:c});
  for(const s of f.shots){scar(c.p,s.v.p);s.u.moved=s.u.acted=s.u.shot=true;s.u.heat+=s.heat;s.v.hp-=s.dm;emit(s.v.p,'−'+s.dm);downed(s.u)}check(1-c.o);return true}
const take=(o,k)=>{k=Math.max(0,Math.min(k,S.cr[o]-(S.clock<T.start?1:0)));S.cr[o]-=k;return k}; // theft spares the last credit until fees begin
const can=(o,k)=>S.cr[o]>k; // the last credit cannot be spent
// One gun and one piece of gear each. A new one replaces the old one.
const slot=n=>C[n].k==='gear'?'gear':'eq',wants=(u,n)=>u[slot(n)]!==n&&(armed(u)||n==='Bulletproof Vest'); // an Bbaby can only wear a vest
function wear(u,n){if(C[n].k==='gun')u.up=0;u[slot(n)]=n;if(n==='Double Tap')u.cdt=0;say(`${u.n} gets ${n}.`);emit(u.p,n)}
const garage=o=>cars(o).length?[]:turf(o).filter(p=>PAVED.has(p)&&!blocked(p)); // where a new car can be parked, one car per crew
function park(o,p){aside(p);S.cars.push({id:S.id++,o,p,n:'Trackhawk',hp:C.Trackhawk.hp,fresh:true,moved:true,acted:true});say(`${NAME[o]} rolls out a Trackhawk.`);emit(p,'Trackhawk')}
// The Plug: sells guns, gear, cars and gun upgrades every turn, and is the only place to get guns, gear and cars.
const STOCK=['Automatic Glock','Mini AK','Silencer','Bulletproof Vest','Hollow Points','Quick Draw','Ski Mask','Double Tap','Trackhawk','Upgrade'],price=(n,o=me())=>(n==='Upgrade'?T.up:C[n].c)-(C[n]?.k==='car'?(perk(o,'AUTO')?2:0):perk(o,'PAWN')?1:0);
const upg=u=>!!u.eq&&!u.up,sells=(o,n)=>can(o,price(n,o))&&(n==='Trackhawk'?garage(o).length>0:crew(o).some(u=>n==='Upgrade'?upg(u):wants(u,n)));
function buy(o,n,x){const k=price(n,o);if(!can(o,k))return false;
  if(n==='Trackhawk'){if(!garage(o).includes(x))return false;park(o,x)}
  else{const u=crew(o).find(u=>u.id===x);if(!u||!(n==='Upgrade'?upg(u):wants(u,n)))return false;if(n==='Upgrade'){u.up=1;say(`${u.n} upgrades the ${u.eq}: ${ap(u)} attack now.`);emit(u.p,'+1 attack')}else wear(u,n)}
  S.cr[o]-=k;emit(null,'plug',n);return true}
function play(o,i,p){const n=S.hand[o][i],c=C[n],k=cost(o,n);if(!can(o,k))return false;
  if(c.s){if(full(o)||!turf(o).includes(p)||blocked(p))return false;say(`${NAME[o]} deploys ${n}${backup(o,p)?' as backup':''}.`);enter(n,o,p);S.fed[o]=true}
  else if(c.k==='work'){if(!room(o,n).includes(p))return false;(S.work[p]??=[]).push({n,b:0});say(`${n} starts work at the ${bn(p)}.`);emit(p,n)}
  else if(c.k==='once'){if(!marks(o,n).includes(p))return false;S.cr[o]-=k;S.hand[o].splice(i,1);say(`${NAME[o]} plays ${n}.`);once(o,n,p);return true} // gone for the rest of the match
  else return false;
  S.cr[o]-=k;S.used[o].push(...S.hand[o].splice(i,1));return true}
// One-time cards: where each can be dropped, and what it does.
const near=(o,p)=>crew(o).filter(u=>D(u.p,p)<2);
const marks=(o,n)=>n==='Snitch'?crew(1-o).filter(u=>u.heat<5).map(u=>u.p):n==='Get Back'?crew(o).filter(u=>!u.gb).map(u=>u.p):S.jail[o].some(j=>bailTo(o,j))?[HQ[o]]:[];
const dear=(o,l=S.jail[o])=>[...l].sort((a,b)=>C[b.n].c-C[a.n].c||(b.k||0)-(a.k||0)); // who the Rapper bails out first
function once(o,n,p){const u=at(p);emit(p,'card',{n,o});
  if(n==='Snitch'){u.heat=Math.min(5,u.heat+2);say(`Someone snitches on ${u.n}: ${u.heat} heat.`);emit(p,'+2 heat')}
  else if(n==='Get Back'){const l=near(o,p).filter(v=>!v.gb);for(const v of l){v.gb=1;v.was=v.hp;v.hp+=2;emit(v.p,armed(v)?'+1 attack, +2 health':'+2 health')}say(`${l.map(v=>v.n).join(', ')} get${l.length>1?'':'s'} ready to get back.`)}
  else{let k=0;for(const j of dear(o)){const q=k<3&&bailTo(o,j);if(!q)continue;k++;S.jail[o].splice(S.jail[o].indexOf(j),1);free(o,j,q);say(`${j.n} is bailed out by the Rapper.`);emit(q,'Bailed out')}}}
const bailCost=(j,o)=>{const k=Math.ceil(C[j.n].c/2)+j.b;return Math.max(1,(works(o,'Lex')?Math.ceil(k/2):k)-(perk(o,'BARBER')?2:0))};
const freeTurf=o=>turf(o).filter(p=>!blocked(p)&&(!BIZ[p]||S.own[p]===o)); // enemy and unclaimed businesses have to be walked onto
// Someone bailed out comes back as close as possible to where the police took them: a unit on the nearest free tile on or right beside its crew's turf, a worker in the nearest business with room.
const bailTo=(o,j)=>{const from=j.p||HQ[o],W=WALK[from],home=WALK[HQ[o]];let l;if(C[j.n].k)l=room(o,j.n);else if(full(o))l=[];else{const t=new Set(turf(o));l=TILES.filter(p=>!WALL.has(p)&&!blocked(p)&&(!BIZ[p]||S.own[p]===o)&&(t.has(p)||NB[p].some(q=>t.has(q))))}
  return l.sort((a,b)=>W[a]-W[b]||home[a]-home[b])[0]};
const free=(o,j,p)=>{if(C[j.n].k)(S.work[p]??=[]).push({n:j.n,b:j.b+1});else Object.assign(enter(j.n,o,p),{b:j.b+1,k:j.k||0,gear:j.g,eq:j.q,up:j.up,heat:T.out},{fresh:false,moved:false,acted:false})}; // they keep their gun and gear, and can act right away
function bail(o,i){const j=S.jail[o][i],k=bailCost(j,o),p=bailTo(o,j);if(!can(o,k)||!p)return false;S.cr[o]-=k;S.jail[o].splice(i,1);free(o,j,p);say(`${NAME[o]} bails out ${j.n} for ${k} CR.`);return true}
function power(o,x){if(S.cd[o]||!can(o,3))return false;S.cr[o]-=3;S.cd[o]=T.cd[o];if(!o){x.heat=0;say(`${x.n} lays low: heat back to 0.`);emit(x.p,'0 heat')}else{claim(o,x);say(`${NAME[1]} buys out the ${bn(x)}.`);emit(x,'bought')}return true}
const buyable=o=>shuf(Object.keys(BIZ)).filter(b=>S.own[b]==null&&!busy(b)&&!inside(b).length&&turf(o).some(p=>D(p,b)===1));
// On Easy, Hector often misjudges which move is best, forgets his cards half the time and leaves some units standing.
// The car: shoot from it if that pays, carry riders toward something worth taking, and let them out there.
function aiCar(o,easy){const e=1-o;for(const c of cars(o)){if(c.fresh||!riders(c).length)continue;const rs=riders(c),risk=(p,d=nose(c))=>crew(e).filter(v=>D(v.p,p)<=3).reduce((a,v)=>a+(behind({p,d},v.p)?1.5:.8),0);
  if(!c.acted&&!(easy&&Math.random()<.4)){let b=null;for(const d in{[c.p]:0,...roads(c)}){const R=rides(c,d);for(const p in R){const f=R[p];if(f.shots.some(s=>s.u.heat+s.heat>=5))continue;const s=f.shots.reduce((a,x)=>a+x.dm,0)+f.kills.reduce((a,v)=>a+6+C[v.n].c/2,0)-risk(d,nose(c))*1.2+Math.random();if(s>T.nerve&&(!b||s>b.s))b={s,d,p}}}
    if(b){if(b.d!==c.p){drive(c,b.d);return b.d}ride(c,b.p);return b.p}}
  const out=rs.filter(u=>exits(u).length),goals=[...Object.keys(BIZ).filter(b=>S.own[b]!==o&&!blocked(b)),HQ[e]];
  for(const u of out){const g=exits(u).find(p=>{const f=staffed(o,p)&&storm(u,p);return BIZ[p]&&S.own[p]!==o&&(!f||!f.falls&&u.heat+f.heat<5)});if(g){leave(u,g);return g}}
  if(!c.moved&&out.length&&goals.length){const R=roads(c),f=p=>Math.min(...goals.map(g=>WALK[p][g]-(g===CLUB?T.prize:0)))+risk(p)*.5,d=Object.keys(R).sort((a,b)=>f(a)-f(b))[0];if(f(d)<=f(c.p)-2){drive(c,d);return d}}
  if(!c.moved&&!c.acted&&!easy){const d=[[1,0],[0,1],[-1,0],[0,-1]].sort((a,b)=>risk(c.p,a)-risk(c.p,b))[0];if(risk(c.p,d)<risk(c.p)-.5){c.d=d}}
  const u=out.find(u=>u.heat>1||!c.moved)||(goals.some(g=>WALK[c.p][g]<=3)?out[0]:null);if(u){const p=shuf(exits(u).filter(p=>!staffed(o,p))).sort((a,b)=>WALK[a][HQ[e]]-WALK[b][HQ[e]])[0];if(p){leave(u,p);return p}}}return null}
// How much a business is worth to a crew beyond its credits, right now.
const lure=(o,b)=>({'STRIP CLUB':T.prize-(vice(o)>=T.bust-1?5:vice(o)>1?1:0),TACOS:.8,LAUNDRY:S.clock>T.start-120&&biz(o)<=biz(1-o)?2:.2,AUTO:cars(o).length?1:.4,PAWN:1,LIQUOR:.6,SMOKES:S.hand[o].filter(n=>C[n].k==='once').length*.5,DONUTS:crew(o).filter(u=>u.heat>1).length*.5,BARBER:S.jail[o].length?1.5:.4,PIZZA:.9,TATTOO:.7}[BIZ[b]]);
// The computer keeps a one-time card until it does real good: [how much, card, tile].
function trick(o,ok){let b=null;for(const[i,n]of S.hand[o].entries()){if(C[n].k!=='once'||!ok(cost(o,n)))continue;
  for(const p of marks(o,n)){const u=at(p),w=n==='Snitch'?(u.heat>=3?4+C[u.n].c+(u.k||0)*2:0)+(u.heat+2>=T.hot+cools(u)&&u.heat<T.hot+cools(u)&&watched(1-o)&&stay(1-o).length+1>=watched(1-o)?8:0):n==='Get Back'?near(o,p).filter(v=>!v.gb).reduce((a,v)=>{const l=[...crew(1-o),...cars(1-o)].map(f=>D(f.p,v.p)),m=Math.min(D(HQ[1-o],v.p),...l);return a+(armed(v)&&!v.acted&&!v.fresh&&v.heat<4&&m<=mv(v)+rng(v)?3:m<=4?1.5:0)},0):dear(o).filter(j=>bailTo(o,j)).slice(0,3).reduce((a,j)=>a+bailCost(j,o),0)*1.6;
    if(w>=6&&(!b||w>b[0]))b=[w,i,p]}}return b}
// Computer player: does one thing and returns the tile it touched, or null when finished.
// What it costs a crew to let this unit end the turn with that much heat, with the feds in mind.
function risky(o,u,h){if(h<T.hot)return 0;const l=stay(o).filter(v=>v!==u).length+1,n=watched(o)||need(o);if(watched(o))return l>=n?T.wary*(l===n?l*7:9):1;return l>=n?T.wary*2.5:T.wary*.6}
function aiStep(){
  const o=me(),e=1-o,easy=S.easy&&o===1,wise=!easy||S.round%2,foe=crew(e),nf=fee(o,S.clock+75),res=2+nf,ok=k=>S.cr[o]-k>=res;
  const spot=n=>{if(C[n].only&&vice(o)>T.bust-3)return;if(C[n].k)return shuf(room(o,n)).sort((a,b)=>D(b,HQ[e])-D(a,HQ[e])||inside(a).length-inside(b).length)[0];if(full(o))return;const l=raid(o),q=l.length?freeTurf(o).filter(p=>backup(o,p)&&l.some(v=>D(v.p,p)===1)):[];if(q.length)return shuf(q)[0];return shuf(freeTurf(o)).sort((a,b)=>WALK[a][HQ[e]]-WALK[b][HQ[e]])[0]};
  if(!(easy&&Math.random()<.6)){const t=trick(o,ok);if(t&&play(o,t[1],t[2]))return t[2]}
  for(const[i,j]of S.jail[o].entries()){const p=bailTo(o,j);if(p&&ok(bailCost(j,o))){bail(o,i);return p}}
  const drove=aiCar(o,easy);if(drove)return drove;
  if(!S.cd[o]&&ok(3)){if(o){const l=buyable(o),b=l.includes(CLUB)&&vice(o)<3?CLUB:l.filter(b=>b!==CLUB)[0];if(b){power(o,b);return b}}else{const u=crew(o).filter(u=>u.heat>=4||watched(o)&&stay(o).length>=watched(o)&&after(u)>=T.hot).sort((a,b)=>C[b.n].c-C[a.n].c)[0];if(u){power(o,u);return u.p}}}
  const best=(a,b)=>ap(b)-ap(a)||hp(b)-hp(a),lot=()=>shuf(garage(o)).sort((a,b)=>WALK[a][HQ[e]]-WALK[b][HQ[e]])[0],suits=n=>crew(o).filter(u=>!u[slot(n)]&&wants(u,n)&&u.heat<5&&(!['Silencer','Ski Mask'].includes(n)||C[u.n].s[3]>1)).sort(best)[0];
  const early=S.round<4,rank=n=>C[n].s||C[n].k==='work'?(early===!!C[n].k?0:1):2;
  for(const[n,i]of S.hand[o].map((n,i)=>[n,i]).sort((a,b)=>rank(a[0])-rank(b[0]))){const c=C[n];if(!ok(cost(o,n)))continue;
    if(c.s||c.k==='work'){if(n==='Lex'&&works(o,n))continue;const p=spot(n);if(p&&play(o,i,p))return p}}
  // the Plug, once the hand has nothing better: a gun first, then gear, an upgrade, or a car
  if(O.plug&&!(easy&&Math.random()<.6)&&crew(o).length>1){const go=[];const add=(n,w)=>{if(ok(price(n,o)+(crew(o).length<T.crew?T.save:0))){const u=n==='Trackhawk'?lot():n==='Upgrade'?crew(o).filter(upg).sort(best)[0]:suits(n);if(u)go.push([w*Math.random(),n,u])}};
    add('Mini AK',3);add('Automatic Glock',2);add('Upgrade',3);add('Hollow Points',2);add('Quick Draw',2);add('Double Tap',1.5);add('Bulletproof Vest',2);add('Ski Mask',1);if(crew(o).length>3)add('Trackhawk',4);
    const g=go.sort((a,b)=>b[0]-a[0])[0];if(g){buy(o,g[1],g[2].id??g[2]);return g[2].p??g[2]}}
  for(const u of crew(o).filter(u=>!u.fresh&&(!u.ai||!u.acted&&u.shot)).sort((a,b)=>ap(b)-ap(a))){
    if(u.ai&&u.moved&&!(u.shot&&!u.acted))continue;
    u.ai=S.t;if(easy&&Math.random()<T.idle)continue;const R=reach(u);let pick=null;const top=(s,p,q)=>{s+=Math.random()*(easy?T.slip:1);if(!pick||s>pick.s)pick={s,p,q}};
    if(u.n==='Bbaby')for(const p in R)for(const q of NB[p]){const v=at(q);if(v&&v.o===e&&!v.charm&&armed(v))top(6+ap(v)+C[v.n].c/2+(ALLEY.has(p)?1:0)-1.5*crew(e).filter(w=>w!==v&&D(w.p,p)<=2).length,p,q)}
    for(const p in R){
      if(BIZ[p]&&S.own[p]!==o){const f=staffed(o,p)&&storm(u,p);if(!f||!f.falls&&u.heat+f.heat<5)top(7+5*inside(p).length+lure(o,p)+prey(o,p)*.8-(f?f.ret*1.3+f.heat*.4+(wise?risky(o,u,u.heat+f.heat):0):0),p,null)}
      if(p!==u.p&&staffed(o,p))continue;
      for(const q of[HQ[e],...foe.map(v=>v.p),...cars(e).map(c=>c.p)]){const f=hit(u,q,p);if(!f)continue;const v=f.v;
        if(!v&&f.kill){top(99,p,q);continue}
        if(u.heat+f.heat>=5&&!(f.kill&&v&&C[v.n].c>C[u.n].c))continue;
        if(u.heat+f.heat>=5&&!(v&&C[v.n].c>C[u.n].c+T.wise))continue; // an arrest makes every bill bigger, so it has to be worth it
        if(f.ret>=hp(u))continue;
        top((v?6+(f.kill?6+((u.k||0)<T.stripes?1:0)+(v.k||0):0)+C[v.n].c/2+f.dm+(v.eq?1:0)+(v.gear?1:0)+(C[v.n].s?0:2*riders(v).length):11+f.dm*1.5+Math.min(T.rob,S.cr[e])*.5)-f.ret*1.3-f.heat*.4-(wise?risky(o,u,u.heat+f.heat):0)+(ALLEY.has(p)?1:0),p,q)}}
    if(pick&&pick.s<1&&pick.q)pick=null;
    const ride1=u.heat<2&&(!pick||pick.s<T.hop)&&boards(u)[0];if(ride1&&!ride1.acted&&Math.random()<.8){board(u,ride1);return ride1.p}
    if(pick){if(pick.p!==u.p)move(u,pick.p);if(pick.q&&S.units.includes(u))armed(u)?attack(u,pick.q):charm(u,pick.q);return pick.q||pick.p}
    if(u.moved)continue;
    const W=WALK[u.p],goals=shuf(Object.keys(BIZ).filter(b=>S.own[b]!==o&&!at(b))),by=l=>l.sort((a,b)=>W[a]-W[b])[0],far=b=>W[b]-lure(o,b)-prey(o,b)*.4-2*inside(b).length+3*crew(o).filter(v=>v!==u&&WALK[v.p][b]<W[b]).length; // spread out: skip what a crewmate is closer to
    let g=goals.sort((a,b)=>far(a)-far(b))[0];
    if(!g||Math.random()<.45)g=HQ[e];
    if(u.heat>=4||watched(o)&&u.heat>T.hot)g=by([...ALLEY]);
    const p=shuf(Object.keys(R).filter(p=>p===u.p||!staffed(o,p))).sort((a,b)=>WALK[a][g]-WALK[b][g]||ALLEY.has(b)-ALLEY.has(a))[0];
    if(p!==u.p){move(u,p);return p}
  }
  // Last thing in the turn: leave a hot club, unless the cash in it would go straight to the rival and a bust costs less.
  if(clubHot(o)&&!(easy&&Math.random()<.5)){const u=at(CLUB),near=Math.min(9,...foe.map(v=>WALK[v.p][CLUB]-mv(v))),lose=T.bustFine+inside(CLUB).length*3+(u&&u.o===o?C[u.n].c:0);if(reg(CLUB)*(near<1?1:.3)<=lose&&walk(o))return CLUB}
  for(const u of crew(o))delete u.ai;return null}

return{C,T,TILES,HQ,ALLEY,WALL,XY,D,NB,NAME,WALK,newGame,aiStep,endTurn,play,buy,price,move,attack,charm,charms,hit,reach,at,crew,turf,blocked,marks,cost,can,full,power,wants,ap,hp,mv,rng,armed,income,freeTurf,bail,bailCost,bailTo,me,done,check,enter,BIZ,PERK,SHOPS,inside,room,seen,shops,pays,
get S(){return S},set S(v){S=v},on(a,b,c){emit=a;fight=b}}};
const PVP_CARDS=STREET_RULES({map:['H.G'],names:['',''],civ:[],ch:[1,1],cr:[1,1]}).C;
