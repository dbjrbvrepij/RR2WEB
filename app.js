const COLORS=["red","green","yellow","blue"];
const NAMES={red:"Red",green:"Green",yellow:"Yellow",blue:"Blue"};
const HEX={red:"#c52e3d",green:"#198b59",yellow:"#e4ad20",blue:"#2878ce"};
const PATH=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const START={red:0,green:13,yellow:26,blue:39};
const HOME={red:[[7,1],[7,2],[7,3],[7,4],[7,5]],green:[[1,7],[2,7],[3,7],[4,7],[5,7]],yellow:[[7,13],[7,12],[7,11],[7,10],[7,9]],blue:[[13,7],[12,7],[11,7],[10,7],[9,7]]};
const YARDS={red:[0,0],green:[0,9],yellow:[9,9],blue:[9,0]};
let state=null, rolled=null, busy=false;
const $=id=>document.getElementById(id);
function save(){if(state){state.updated=Date.now();localStorage.setItem("royalRollMatchV1",JSON.stringify(state));$("connection").textContent="● Match saved";}}
function load(){try{return JSON.parse(localStorage.getItem("royalRollMatchV1"))}catch{return null}}
function active(){return state.players}
function current(){return active()[state.turn]}
function makeState(count,mode){return {version:1,players:COLORS.slice(0,count),mode,turn:0,tokens:Object.fromEntries(COLORS.map(c=>[c,[ -1,-1,-1,-1 ]])),finished:null,created:Date.now(),updated:Date.now()}}
function show(id){$("setup").hidden=id!=="setup";$("game").hidden=id!=="game"}
function start(){state=makeState(+$("playerCount").value,$("mode").value);rolled=null;save();show("game");render();toast("New match started. Red plays first.");}
function resume(){const s=load();if(!s||!s.players||!s.tokens)return;state=s;rolled=null;show("game");render();toast("Your saved match has been restored.");}
function coordsKey(r,c){return r+","+c}
function buildBoard(){
 const board=$("board");board.innerHTML="";
 const track=new Set(PATH.map(([r,c])=>coordsKey(r,c)));
 const starts={red:PATH[START.red],green:PATH[START.green],yellow:PATH[START.yellow],blue:PATH[START.blue]};
 const safeIdx=[0,8,13,21,26,34,39,47];
 const safe=new Set(safeIdx.map(i=>coordsKey(...PATH[i])));
 for(let r=0;r<15;r++)for(let c=0;c<15;c++){
  const cell=document.createElement("div");cell.className="cell";
  let yardColor=null;for(const color of COLORS){const [yr,yc]=YARDS[color];if(r>=yr&&r<yr+6&&c>=yc&&c<yc+6)yardColor=color;}
  if(yardColor){cell.className="cell yard "+yardColor;if((r===YARDS[yardColor][0]+1||r===YARDS[yardColor][0]+4)&&(c===YARDS[yardColor][1]+1||c===YARDS[yardColor][1]+4)){cell.innerHTML='<div class="yard-token" style="--token:'+HEX[yardColor]+'"></div>';} }
  else if(track.has(coordsKey(r,c))){cell.classList.add("track");if(safe.has(coordsKey(r,c)))cell.classList.add("safe");for(const [color,pos] of Object.entries(starts))if(pos[0]===r&&pos[1]===c)cell.classList.add(color);}
  else if((r===7&&c>=6&&c<=8)||(c===7&&r>=6&&r<=8)){cell.classList.add("track");}
  board.appendChild(cell);
 }
 const center=document.createElement("div");center.className="center-home";center.textContent="♛";board.appendChild(center);
}
function cellAt(r,c){return $("board").children[r*15+c]}
function tokenCoord(color,index,pos){
 if(pos===-1){const [yr,yc]=YARDS[color];return [[yr+1,yc+1],[yr+1,yc+4],[yr+4,yc+1],[yr+4,yc+4]][index]}
 if(pos>=52)return HOME[color][Math.min(4,pos-52)];
 return PATH[(START[color]+pos)%52];
}
function render(){
 buildBoard();const color=current();$("turnPlayer").textContent=NAMES[color];$("turnPlayer").style.color=HEX[color];
 $("dice").textContent=rolled?["","⚀","⚁","⚂","⚃","⚄","⚅"][rolled]:"⚄";
 $("rollButton").disabled=!!rolled||!!state.finished;$("rollButton").textContent=state.finished?"Match complete":rolled?"Choose a token":"Roll dice";
 $("gameMessage").textContent=state.finished?NAMES[state.finished]+" wins! All four tokens reached home.":rolled?`You rolled ${rolled}. Select a highlighted ${NAMES[color]} token.`:"Roll a six to bring a token out of base.";
 const list=$("playersList");list.innerHTML="";
 active().forEach((p,i)=>{const done=state.tokens[p].filter(x=>x===57).length;const row=document.createElement("div");row.className="player-row";row.innerHTML=`<span class="dot" style="background:${HEX[p]}"></span><b>${NAMES[p]}</b><small>${done}/4 home ${i===state.turn?" • TURN":""}</small>`;list.appendChild(row)});
 active().forEach(p=>state.tokens[p].forEach((pos,i)=>{const [r,c]=tokenCoord(p,i,pos);const cell=cellAt(r,c);const b=document.createElement("button");b.className="token "+p;b.style.setProperty("--token",HEX[p]);b.title=NAMES[p]+" token "+(i+1);b.setAttribute("aria-label",b.title);const legal=p===color&&rolled&&isLegal(p,i,rolled);if(legal)b.classList.add("legal");b.disabled=!legal;b.addEventListener("click",()=>move(p,i));cell.appendChild(b)}));
 save();
}
function isLegal(color,index,d){const p=state.tokens[color][index];if(p===57)return false;if(p===-1)return d===6;if(p>=52)return p+d<=57;return true}
function legalMoves(color,d){return state.tokens[color].map((p,i)=>isLegal(color,i,d)?i:-1).filter(i=>i>=0)}
function roll(){if(rolled||state.finished)return;rolled=1+Math.floor(Math.random()*6);$("dice").textContent=["","⚀","⚁","⚂","⚃","⚄","⚅"][rolled];const moves=legalMoves(current(),rolled);if(!moves.length){$("gameMessage").textContent=`Rolled ${rolled}. No legal move; turn passes.`;save();setTimeout(()=>{rolled=null;nextTurn();},900)}else render(); }
function move(color,index){if(busy||!rolled||!isLegal(color,index,rolled))return;busy=true;const old=state.tokens[color][index];let next=old===-1?0:old+rolled;state.tokens[color][index]=next;
 let captured=[];if(next>=0&&next<52){const global=(START[color]+next)%52;const safe=[0,8,13,21,26,34,39,47].includes(global);if(!safe){for(const other of active().filter(p=>p!==color)){state.tokens[other].forEach((v,j)=>{if(v>=0&&v<52&&(START[other]+v)%52===global){state.tokens[other][j]=-1;captured.push(NAMES[other]);}})}}}
 const done=state.tokens[color].every(v=>v===57);if(done)state.finished=color;
 const six=rolled===6;rolled=null;save();render();busy=false;
 let msg=captured.length?`Captured ${captured.join(", ")} token! `:"";msg+=done?`${NAMES[color]} wins!`:next>=57?"Token reached home!":six?"Six! Roll again.":"Move completed.";
 $("gameMessage").textContent=msg;toast(msg);
 if(!done&&!six)nextTurn();
}
function nextTurn(){state.turn=(state.turn+1)%active().length;rolled=null;render()}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2200)}
$("newGame").addEventListener("click",start);$("resumeGame").addEventListener("click",resume);$("rollButton").addEventListener("click",roll);$("newMatch").addEventListener("click",()=>{if(confirm("Start a new match? Your current saved match will be replaced."))start()});$("homeButton").addEventListener("click",()=>{rolled=null;show("setup");$("resumeGame").hidden=!load()});
const previous=load();$("resumeGame").hidden=!previous;
if(previous){$("playerCount").value=previous.players.length;$("mode").value=previous.mode}
document.addEventListener("visibilitychange",()=>{if(document.hidden){save()}else if(state){const saved=load();if(saved&&saved.updated>state.updated){state=saved;render()}toast("Welcome back. Your match is saved.");}});
window.addEventListener("pagehide",save);window.addEventListener("pageshow",()=>{const s=load();if(s&&state&&s.updated>state.updated){state=s;render()}});
let installPrompt=null;$("installButton").addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}else toast("In Chrome, tap ⋮ then Install app or Add to Home screen.")});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installButton").textContent="Install Royal Roll"});window.addEventListener("appinstalled",()=>{$("installButton").textContent="Installed"});
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
