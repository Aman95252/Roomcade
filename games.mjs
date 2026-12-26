import {chess,chessMove,ludo,ludoMove,teamNames} from './boards.mjs'
import {shooters,initArena,input,stepArena} from './arena.mjs'
export const games = {
 chess:['Chess','Classic','Untimed','White starts. Select a piece and a highlighted square. Checkmate wins. Repetition and 50-move draws are automatic. In rooms the host chooses the opponent.'],
 ludo:['Ludo','Classic','Untimed','Roll a six to enter. Race four pawns home by exact count. Stars and starts are safe. Landing on rivals elsewhere sends them back. A six or capture gives another roll. With over four players, teammates alternate turns for a shared colour.'],
 sketch:['Sketch Rush','Party','40s each','Take turns drawing a secret word. Everyone else guesses in the guess box. The artist gets one point per correct player. Guessers earn two points, plus one for being first.'],
 paint:['Paint Arena','Action','75 sec','Tag other players with three paint hits to score. Respawn with a short shield. Move with WASD or arrows, aim and hold the mouse to fire, or hold Space for auto-aim. On mobile, drag to move and hold Fire.'],
 patrol:['Star Patrol','Action','75 sec','Protect the base together until time runs out. Move with WASD or arrows. Hold Space or Fire to target the closest incoming drone, or hold the mouse to shoot where you aim. On touchscreens, drag to steer.'],
 spy:['Undercover','Party','1 min','One player is missing the word. Everyone submits a short clue, then votes for the bluffing player. Only a clear top vote catches the spy.'],
 likely:['Most Likely To','Party','2 min','Vote for the friend who fits each prompt best. The group sees the totals after everyone votes. Five prompts, just for fun.'],
 rather:['Would You Rather','Party','2 min','Pick one of two impossible choices. See how the room splits on five questions. No points, just opinions.'],
 words:['Word Rush','Words','1–2 min','Unscramble five words. The first correct guess each round gets one point. Try as often as you like.'],
 quiz:['Quick Quiz','Trivia','1–2 min','Five quick questions. Lock in one answer before time runs out. Each correct answer earns a point.'],
 memory:['Memory Match','Puzzle','2–3 min','Flip two tiles. Find a matching pair to score a point and play again. The most pairs wins.'],
 dice:['Dice Dash','Luck','2–4 min','Roll to add points to your turn. Bank to keep them and pass the die. A 1 wipes out your turn. First to bank 30 wins.'],
 four:['Four in a Row','Strategy','1–3 min','Drop a disc into a column. Connect four horizontally, vertically or diagonally. The host chooses a rival and everyone else can watch.']
}
const prompts=[
 'accidentally send a screenshot to the person in it?',
 'sleep through a fire alarm but wake up for a food delivery?',
 'turn a five-minute story into a podcast?',
 'become famous for something completely random?',
 'get lost with the map open?',
 'pack six outfits for a one-night trip?',
 'show up to the airport on the wrong day?',
 'be the first to make friends with an alien?',
 'start a business with a stranger on a train?',
 'forget why they started a video call?',
 'say “I’m outside” while still getting ready?',
 'take a nap during a horror movie?',
 'order the same dish after reading the entire menu?',
 'survive a zombie outbreak by sheer luck?',
 'go on a trip just for the food?',
 'win an argument with a chatbot?',
 'talk their way into a VIP section?',
 'start a dance battle at a wedding?',
 'be the last one awake on a group trip?',
 'spend longer picking a film than watching it?',
 'make everyone laugh at the worst possible time?',
 'end up adopting every stray cat in town?',
 'organize the trip and then cancel first?',
 'make a group chat for planning another group chat?'
]
const choices=[
 ['Read minds for ten minutes a day','Pause time for ten minutes a day'],
 ['Have a personal chef','Have a private cinema'],
 ['Only send voice notes','Only text using emojis'],
 ['Teleport once a week','Fly at walking speed'],
 ['Live in a treehouse','Live on a houseboat'],
 ['Wake up in a new city every Monday','Have a free flight every Friday'],
 ['Always have 1% battery','Always have slow internet'],
 ['Speak every language','Play every instrument'],
 ['Wear wet socks all day','Have sand in your bed every night'],
 ['Meet your future self','Have lunch with your past self'],
 ['Sing every reply','Dance every time you walk'],
 ['Never wait in line','Never get stuck in traffic'],
 ['Have free concert tickets','Have free restaurant meals'],
 ['Rewatch your favourite film for the first time','Replay your best holiday'],
 ['Live without music','Live without movies'],
 ['Explore deep space','Explore the ocean floor'],
 ['Give up spicy food','Give up dessert'],
 ['Win a game show','Star in a hit movie'],
 ['Be invisible in daylight','Be super strong at night'],
 ['Trade phones with a friend for a day','Let your friends choose your haircut']
]
const words='rocket forest castle pillow panda cactus marble guitar thunder planet kitten bridge ticket camera pepper pencil jungle lemon window chair laptop banana magnet comet pirate artist ocean robot signal galaxy coffee brush paint spider orange cloud sunset puzzle tennis football muffin popcorn portal flower button silver picnic cookie candle island shadow purple cinema rainbow turtle ladder train dragon travel tablet melon bottle penguin monkey garden jacket screen cherry potato breeze dance clock captain'.split(' ')
const quiz=[
 ['Which planet has the shortest day?','Jupiter','Mars','Earth','Neptune'],
 ['Which is the largest ocean?','Pacific','Indian','Atlantic','Arctic'],
 ['How many hearts does an octopus have?','3','2','1','4'],
 ['What is the capital of Australia?','Canberra','Sydney','Melbourne','Perth'],
 ['Which chess piece jumps over others in a normal move?','Knight','Bishop','Pawn','Rook'],
 ['Which element has the symbol Au?','Gold','Silver','Argon','Aluminium'],
 ['What is 15% of 200?','30','25','35','20'],
 ['Which country is home to Machu Picchu?','Peru','Mexico','Brazil','Chile'],
 ['What is the smallest prime number?','2','1','3','0'],
 ['How many sides does a hexagon have?','6','5','8','7'],
 ['Which gas makes up most of Earth’s atmosphere?','Nitrogen','Oxygen','Hydrogen','Helium'],
 ['What does the P in CPU stand for?','Processing','Power','Program','Personal'],
 ['Which of these mammals lays eggs?','Platypus','Panda','Whale','Bat'],
 ['How many keys does a standard full-size piano have?','88','64','80','96'],
 ['Which city is known as the Pink City of India?','Jaipur','Agra','Kochi','Mysuru'],
 ['How many runs is a cricket century?','100','50','150','200'],
 ['Which animal is the fastest on land?','Cheetah','Tiger','Horse','Gazelle'],
 ['What is the square root of 144?','12','14','16','11'],
 ['What is the currency of Japan?','Yen','Won','Yuan','Baht'],
 ['Which of these is a moon of Saturn?','Titan','Europa','Phobos','Triton'],
 ['How many strings does a standard violin have?','4','5','6','8'],
 ['Which is the largest hot desert?','Sahara','Gobi','Thar','Kalahari'],
 ['Which of these numbers is prime?','29','21','33','27'],
 ['Which fruit grows on a vine?','Grape','Mango','Apple','Pear'],
 ['Which sport uses a shuttlecock?','Badminton','Squash','Tennis','Hockey']
]
const mix=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const roundSets={likely:prompts,rather:choices,quiz,words}
export const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):''
export function room(){return {people:[],chat:[],game:null,selected:null,serial:0}}
export function join(r,id,nick,icon){
 const name=clean(nick,16)
 if(!name)return 'Enter a nickname.'
 if(r.people.length>=9)return 'This room is full.'
 if(r.people.some(p=>p.name.toLowerCase()===name.toLowerCase()||p.id===id))return 'That name is taken. Try another.'
 r.people.push({id,name,icon:Number.isInteger(icon)&&icon>=0&&icon<9?icon:0,wins:0})
}
export function remove(r,id){
 r.people=r.people.filter(p=>p.id!==id)
 if(r.game?.ids.includes(id)&&!r.game.done){r.game=null;r.notice='A player left. Pick a game to start again.'}
}
function sketch(g){
 g.turn=g.number++;g.secret=g.deck[g.turn];g.ink=[];g.solved=[];g.reveal=false;g.until=Date.now()+40000
}
function showSketch(r){
 const g=r.game
 g.reveal=true;g.until=Date.now()+4500
 if(g.number===g.ids.length)finish(r)
}
export function drawInk(g,id,msg){
 if(!g||g.key!=='sketch'||g.done||g.reveal||g.ids[g.turn]!==id||msg.serial!==g.serial||msg.number!==g.number||Date.now()>=g.until)return
 const d=msg.data
 if(d==='clear'){g.ink=[];return true}
 if(d==='undo'){
  while(g.ink.length&&!g.ink.pop()[0]){}
  return true
 }
 if(!Array.isArray(d)||d.length<5||d.length>45||d.length%2===0||!d.every(Number.isInteger))return
 if(d[0]!==1&&d[0]!==0||d[1]<0||d[1]>9||![4,9,18,34].includes(d[2]))return
 for(let j=3;j<d.length;j++)if(d[j]<0||d[j]>(j%2?800:450))return
 if(g.ink.length>=1600)return false
 g.ink.push(d.slice());return true
}
function spyPhase(r){
 const g=r.game
 if(g.number===1){g.number=2;g.until=Date.now()+26000;return}
 const counts=g.ids.map((_,i)=>Object.values(g.ballots).filter(v=>v===i).length)
 const top=Math.max(...counts)
 const caught=counts[g.spy]===top&&counts.filter(n=>n===top).length===1
 g.totals=counts
 g.done=true;g.until=0
 g.result=(caught?'Caught! ':'Escaped! ')+g.names[g.spy]+' was undercover.'
 g.ids.forEach((id,i)=>{
  if((i!==g.spy)===caught){g.scores[i]++;r.people.find(p=>p.id===id).wins++}
 })
}
function round(g){
 const item=g.deck[g.number++]
 g.ballots={};g.totals=null;g.answer=null;g.winner=null;g.reveal=false
 g.until=Date.now()+(g.key==='words'?20000:18000)
 if(g.key==='likely'){g.prompt='Who’s most likely to '+item;g.options=g.names}
 if(g.key==='rather'){g.prompt='Would you rather…';g.options=item}
 if(g.key==='quiz'){g.prompt=item[0];g.options=mix(item.slice(1));g.secret=g.options.indexOf(item[1])}
 if(g.key==='words'){
  g.secret=item
  do{g.prompt=mix(item).join('')}while(g.prompt===item)
 }
}
function finish(r,winners){
 const g=r.game
 if(g.done)return
 g.done=true;g.until=0
 if(g.key==='likely'||g.key==='rather'){g.result='That’s a wrap!';return}
 const max=Math.max(...g.scores)
 const best=winners||g.ids.map((_,i)=>i).filter(i=>g.scores[i]===max)
 g.result=best.length===1?g.names[best[0]]+' wins!':'It’s a tie!'
 if(best.length===1){const p=r.people.find(p=>p.id===g.ids[best[0]]);if(p)p.wins++}
}
function reveal(r){
 const g=r.game
 g.reveal=true;g.until=Date.now()+4800
 if(g.options)g.totals=g.options.map((_,i)=>Object.values(g.ballots).filter(x=>x===i).length)
 if(g.key==='quiz'){
  g.answer=g.secret
  g.ids.forEach((id,i)=>{if(g.ballots[id]===g.secret)g.scores[i]++})
 }
 if(g.key==='words')g.answer=g.secret
 if(g.number===5)finish(r)
}
export function tick(r){
 const g=r.game
 if(!g||!g.until||g.done)return false
 if(shooters.includes(g.key)){
  if(!stepArena(g,Date.now()))return 'frame'
  if(g.key==='paint')finish(r)
  else{
   g.done=true;g.until=0
   g.result=g.sim.lives?'Base defended!':'Base overrun!'
   if(g.sim.lives)r.people.forEach(p=>{if(g.ids.includes(p.id))p.wins++})
  }
  return true
 }
 if(Date.now()<g.until)return false
 if(g.key==='sketch'){if(g.reveal)sketch(g);else showSketch(r);return true}
 if(g.key==='spy'){spyPhase(r);return true}
 if(g.key==='memory'){g.open=[];g.until=0;pass(g)}
 else if(g.reveal)round(g)
 else reveal(r)
 return true
}
function pass(g){g.turn=(g.turn+1)%g.ids.length;g.pot=0}
function four(r,i,col){
 const g=r.game
 if(!Number.isInteger(col)||col<0||col>=7||g.board[col])return
 let y=5
 while(g.board[y*7+col])y--
 g.board[y*7+col]=i+1
 for(const [dx,dy] of [[1,1],[1,0],[0,1],[1,-1]]){
  let line=[y*7+col]
  for(const sign of [-1,1]){
   let x=col+dx*sign,h=y+dy*sign
   while(x>=0&&x<7&&h>=0&&h<6&&g.board[h*7+x]===i+1){line.push(h*7+x);x+=dx*sign;h+=dy*sign}
  }
  if(line.length>=4){g.line=line;g.scores[i]=1;finish(r,[i]);return}
 }
 if(g.board.every(Boolean))finish(r,[]);else pass(g)
}
export function move(r,id,a){
 const who=r.people.find(p=>p.id===id)
 if(!who||!a||typeof a!=='object')return
 const host=r.people[0]===who,v=a.value
 if(a.type==='chat'){
  const body=clean(v,180)
  if(body&&['sketch','spy'].includes(r.game?.key)&&!r.game.done&&!r.game.reveal&&body.toLowerCase().includes(r.game.secret))return 'Keep the secret word out of chat.'
  if(body){r.chat.push({name:who.name,body});r.chat=r.chat.slice(-40)}
  return
 }
 if(host&&a.type==='lobby'){r.game=null;r.selected=null;r.notice='';return}
 if(host&&a.type==='select'&&!r.game&&typeof v==='string'&&Object.hasOwn(games,v)){r.selected=v;r.notice='';return}
 if(host&&a.type==='start'&&(!r.game||r.game.done)&&r.people.length>=2){
  const key=r.selected
  if(!Object.hasOwn(games,key)||key==='spy'&&r.people.length<3)return
  const side=['chess','four'].includes(key)?[who,r.people.find(p=>p.id===v&&p!==who)||r.people[1]]:r.people
  const g=r.game={key,serial:++r.serial,names:side.map(p=>p.name),ids:side.map(p=>p.id),scores:side.map(()=>0),turn:0,number:0}
  if(key==='chess')g.chess=chess()
  if(key==='ludo')g.ludo=ludo(side.length)
  if(shooters.includes(key))initArena(g)
  if(key==='sketch'){g.deck=mix(words);sketch(g)}
  if(key==='spy'){g.number=1;g.spy=Math.floor(Math.random()*side.length);g.secret=mix(words)[0];g.clues={};g.ballots={};g.until=Date.now()+35000}
  if(roundSets[key]){g.deck=mix(roundSets[key]);round(g)}
  if(key==='memory'){g.deck=mix([...Array(16)].map((_,i)=>i%8));g.found=[];g.open=[]}
  if(key==='dice'){g.pot=0;g.last='Roll to begin.'}
  if(key==='four')g.board=Array(42).fill(0)
  return
 }
 const g=r.game
 if(!g||g.done||a.type!=='play'||g.serial!==a.serial||g.number!==a.number||g.reveal)return
 const i=g.ids.indexOf(id)
 if(i<0)return
 if(shooters.includes(g.key)){input(g,i,v);return}
 if(g.key==='sketch'){
  if(i===g.turn||g.solved.includes(i)||Date.now()>=g.until)return
  if(clean(v,32).toLowerCase()!==g.secret)return 'Keep guessing!'
  g.scores[i]+=g.solved.length?2:3;g.scores[g.turn]++;g.solved.push(i)
  if(g.solved.length===g.ids.length-1)showSketch(r)
  return
 }
 if(g.key==='spy'){
  if(Date.now()>=g.until){spyPhase(r);return}
  if(g.number===1){
   const clue=clean(v,48)
   if(!clue||g.clues[id])return
   if(i!==g.spy&&clue.toLowerCase().includes(g.secret))return 'Give a hint without the word.'
   g.clues[id]=clue
   if(Object.keys(g.clues).length===g.ids.length)spyPhase(r)
  }else if(Number.isInteger(v)&&v!==i&&v>=0&&v<g.ids.length&&!Object.hasOwn(g.ballots,id)){
   g.ballots[id]=v
   if(Object.keys(g.ballots).length===g.ids.length)spyPhase(r)
  }
  return
 }
 if(roundSets[g.key]){
  if(Date.now()>=g.until){reveal(r);return}
  if(g.key==='words'){
   if(clean(v,20).toLowerCase()===g.secret){g.scores[i]++;g.winner=who.name;reveal(r)}
   else return 'Try another word.'
  } else if(Number.isInteger(v)&&v>=0&&v<g.options.length&&!Object.hasOwn(g.ballots,id)){
   g.ballots[id]=v
   if(Object.keys(g.ballots).length===g.ids.length)reveal(r)
  }
  return
 }
 if(i!==g.turn||a.step!==(g.step||0)||g.until)return
 if(g.key==='chess'){
  if(!chessMove(g.chess,v))return
  g.turn=g.chess.side
  if(g.chess.end){
   const won=g.chess.end==='Checkmate'
   finish(r,won?[i]:[])
   g.result=won?'Checkmate! '+g.names[i]+' wins.':g.chess.end+' · Draw'
  }
 }
 if(g.key==='ludo'){
  const l=g.ludo
  if(!ludoMove(l,v))return
  g.turn=l.turn
  if(l.winner!==undefined){
   g.done=true;g.result=teamNames[l.teams[l.winner]]+' team wins!'
   for(const member of l.seats[l.winner])r.people.find(p=>p.id===g.ids[member]).wins++
  }
 }
 if(g.key==='four')four(r,i,v)
 if(g.key==='memory'&&Number.isInteger(v)&&v>=0&&v<16&&!g.open.includes(v)&&!g.found.includes(v)){
  g.open.push(v)
  if(g.open.length===2){
   if(g.deck[g.open[0]]===g.deck[v]){
    g.found.push(...g.open);g.open=[];g.scores[i]++
    if(g.found.length===16)finish(r)
   }else g.until=Date.now()+1250
  }
 }
 if(g.key==='dice'){
  if(v==='roll'){
   g.die=1+Math.floor(Math.random()*6)
   g.last=who.name+' rolled '+g.die+(g.die===1?' and lost the pot.':'.')
   if(g.die===1)pass(g);else g.pot+=g.die
  }else if(v==='bank'&&g.pot){
   g.scores[i]+=g.pot;g.last=who.name+' banked '+g.pot+'.'
   if(g.scores[i]>=30)finish(r,[i]);else pass(g)
  }
 }
 g.step=(g.step||0)+1
}
export function view(r,id){
 const state={...r,me:id,now:Date.now()}
 if(r.game){
  const {deck,secret,ballots,spy,clues,sim,...g}=r.game
  if(g.key==='sketch'){
   if(g.ids[g.turn]===id||g.reveal)g.word=secret
   g.letters=secret.length
  }
  if(g.key==='spy'){
   if(g.done||g.ids.includes(id)&&g.ids[spy]!==id)g.word=secret
   g.sent=!!clues[id];g.count=Object.keys(clues).length
   if(g.number===2)g.hints=g.ids.map(player=>clues[player]||'No clue')
  }
  if(g.chess){const {history,...board}=g.chess;g.chess=board}
  if(ballots){g.voted=Object.keys(ballots).length;g.mine=ballots[id]}
  if(g.key==='memory')g.tiles=deck.map((v,i)=>g.found.includes(i)||g.open.includes(i)?v:null)
  state.game=g
 }
 return state
}
