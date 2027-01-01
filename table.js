// The seat at the card table: opens the full card game over the street and hands over your deck. Works the same for every bando.
// TABLE.sit({deck, easy, note, done}) calls done with the matches you finished: [{win, rounds}].
const TABLE=(()=>{let box=null,res=[],O=null,ready=false,timer=0;
// The deck for the big game: every card you collected that fits in one, then free basic cards until it holds 30. Change LOAN to change what the bando lends.
const SIZE=30,COPIES=3,LOAN=['YN','Gang Member','Real One','Dealer','Trapper','Bbaby','Lex','Capo','Snitch','Get Back','Rapper','Slime'];
const fits=n=>{const c=PVP_CARDS[n];return c&&(!c.k||c.k==='work'||c.k==='once')},cap=n=>Math.min(COPIES,PVP_CARDS[n].max||COPIES);
function deck(cards,out=[]){const d={};let mine=0;for(const n in cards)if(fits(n)&&!out.includes(n)){const k=Math.min(cap(n),cards[n]);if(k>0&&mine+k<=SIZE){d[n]=k;mine+=k}}let t=mine;for(const n of LOAN)while(t<SIZE&&(d[n]||0)<cap(n)){d[n]=(d[n]||0)+1;t++}return{deck:d,mine,lent:t-mine}}
addEventListener('message',e=>{const f=box?.querySelector('iframe');if(!f||e.source!==f.contentWindow)return;const m=e.data||{};if(m.t==='ready'){ready=true;clearTimeout(timer);f.contentWindow.postMessage({t:'deal',deck:O.deck,easy:O.easy,note:O.note},'*');box.querySelector('p').hidden=true}if(m.t==='over')res.push({win:!!m.win,rounds:m.rounds|0})});
function sit(o){O=o;res=[];ready=false;box=document.createElement('div');box.id='table';box.innerHTML='<div><b>The Streets PvP</b><button>Leave the table</button></div><p>Shuffling the cards</p><iframe src="pvp.html" title="The Streets PvP" sandbox="allow-scripts allow-same-origin" allow="fullscreen"></iframe>';box.querySelector('button').onclick=leave;document.body.append(box);timer=setTimeout(()=>{if(!ready&&box)box.querySelector('p').innerHTML='The full game did not open. Check your connection, leave the table and try again.'},30000);box.querySelector('iframe').focus()}
function leave(){if(!box)return;clearTimeout(timer);box.remove();box=null;const r=res,f=O.done;O=null;f?.(r)}
return{sit,leave,deck,fits,get on(){return!!box}}})();
