import {mount,unmount,stream} from './live.mjs'
import {arcade,localMatch,soloGames,best} from './solo.mjs'
import {games,clean} from './games.mjs?v=3'
import {connect,makeCode} from './network.mjs?v=3'
import {portrait,landscape,cover} from './art.mjs?v=3'
const $=id=>document.getElementById(id),keys=['sketch','paint','patrol','spy','chess','ludo','likely','rather','words','quiz','memory','dice','four']
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let solo=false,soloMode=false
const extras=['chess','ludo','sketch','spy','paint','patrol']
const duel=k=>['chess','four'].includes(k)
const minimum=k=>k==='spy'?3:2
let icon=0,nick='',state,net,code='',pending=0,sound=false,ctx,toastTime,offset=0,signature='',lastLog='',filter='All games'
try{nick=localStorage.roomcadeName||'';icon=Number(localStorage.roomcadeIcon)||0}catch{}
function beep(hz=520){
 if(!sound)return
 try{ctx??=new AudioContext();ctx.resume()
 const osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.value=hz;osc.type='triangle';gain.gain.setValueAtTime(.065,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.12)
 osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13)}catch{}
}
function audioButton(){
 $('sound').setAttribute('aria-pressed',sound)
 $('sound').title=sound?'Mute sound':'Enable sound'
 $('sound').innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="'+(sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M17 10l5 5m0-5-5 5')+'"/></svg>'
}
$('sound').onclick=()=>{sound=!sound;audioButton()}
audioButton()
document.addEventListener('click',e=>{if(e.target.closest('button'))beep()})
function warn(text){
 clearTimeout(toastTime);$('toast').textContent=text;$('toast').hidden=false
 toastTime=setTimeout(()=>$('toast').hidden=true,3300)
}
function show(html){
 $('inside').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
function dismiss(){$('modal').close()}
$('close').onclick=dismiss
$('modal').onclick=e=>{if(e.target===$('modal')&&e.clientX<$('modal').getBoundingClientRect().left)dismiss()}
$('modal').onclose=()=>{if(!state&&!solo){pending++;net?.close();net=null}}
$('guide').onclick=()=>show('<h2>How to play</h2><p><b class="mint">1. Create a room.</b><br>Pick a nickname and avatar. Keep the host tab open while you play.</p><p><b class="mint">2. Invite friends.</b><br>Send the invite link or eight-character code to up to eight friends. Anyone with the code can join.</p><p><b class="mint">3. Pick a game.</b><br>The host picks and starts each game. New arrivals can watch until the next game. Competitive wins carry over for the session.</p><button class="primary" data-ok>Got it</button>')
const users='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a7 5 0 0114 0v2M16 4a3.5 3.5 0 010 7m2 3q4 1 4 6"/></svg>'
const meta=k=>'<span class="meta">'+users+(duel(k)?'2':minimum(k)+'–9')+' players<i></i>'+games[k][2]+'</span>'
function cards(el,all){
 el.innerHTML=all.map(k=>'<button class="card" '+(soloMode&&el.id==='library'?'data-solo':'data-game')+'="'+k+'"><canvas aria-hidden="true"></canvas><span class="title">'+(soloMode&&el.id==='library'?soloGames[k][0]:games[k]?.[0]||'Surprise me')+'</span>'+(soloMode&&el.id==='library'?'<span class="meta">'+(['chess','ludo'].includes(k)?'Vs computer':'Solo')+' · Best '+best(k)+'</span>':games[k]?meta(k):'<span class="meta">Pick a random game</span>')+'</button>').join('')
 el.querySelectorAll('canvas').forEach((c,i)=>cover(c,all[i]))
}
function library(){
 $('libraryTitle').textContent=soloMode?'Solo arcade':'Game library'
 $('filters').hidden=soloMode
 $('soloToggle').textContent=soloMode?'Room games':'Play solo'
 const groups={Party:['sketch','spy','likely','rather'],Action:['paint','patrol'],Brain:['words','quiz','memory'],Classic:['chess','ludo','dice','four']}
 cards($('library'),soloMode?Object.keys(soloGames):groups[filter]||keys.concat('random'))
}
$('filters').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 $('filters').querySelector('.on').classList.remove('on');b.classList.add('on');filter=b.textContent;library()
}
landscape($('land'));library()
function switchMode(){
 soloMode=!soloMode;library()
 $('libraryTitle').scrollIntoView({block:'start',behavior:'smooth'})
}
$('soloToggle').onclick=switchMode
$('soloHero').onclick=()=>{if(!soloMode)switchMode();else $('libraryTitle').scrollIntoView({behavior:'smooth'})}
function playSolo(k){
 solo=true;signature='';lastLog=''
 $('home').hidden=true;$('room').hidden=false;$('room').classList.add('solo')
 $('leave').textContent='Exit solo';window.scrollTo(0,0)
 if(k==='hop'||k==='dodge'){
  $('room').classList.add('mini')
  net=arcade($('play'),k,reset)
 }else{
  net=localMatch(k,render,stream,warn)
  net.act({type:'start'})
 }
}
function preview(k){
 show('<canvas class="cover" id="detail"></canvas><h2>'+games[k][0]+'</h2>'+meta(k)+'<p>'+games[k][3]+'</p><button class="primary" data-create="'+k+'">Create room</button>')
 cover($('detail'),k)
}
const valid=s=>/^[A-HJ-NP-Z2-9]{8}$/.test(s)
const inviteCode=()=>location.hash.slice(1).toUpperCase()
$('join').onclick=()=>enter(false)
function enter(host,selected){
 const pin=inviteCode()
 show('<h2>'+(host?'Create room':'Join room')+'</h2>'+(selected?'<p>'+games[selected][0]+'</p>':'')+
 '<form id="entry">'+(host?'':'<label for="pin">Room code</label><input autocomplete="off" spellcheck="false" id="pin" maxlength="10" placeholder="8 characters" value="'+(valid(pin)?pin:'')+'" required>')+
 '<label for="nick">Your nickname</label><input id="nick" placeholder="Enter your name" autocomplete="nickname" maxlength="16" required value="'+esc(nick)+'"><div class="label">Pick an avatar</div><div id="icons">'+['Mint','Rose','Gold','Sky','Lilac','Tangerine','Lime','Bubblegum'].map((name,i)=>'<button type="button" aria-label="'+name+'" data-icon="'+i+'"><canvas></canvas></button>').join('')+'</div><p id="error" class="error" role="alert"></p><button class="primary" id="submit">'+(host?'Create room':'Join room')+'</button><small>'+(host?'Keep this tab open. Closing it ends the room.':'Only join rooms hosted by people you trust.')+' Players connect directly to the host.</small></form>')
 $('icons').querySelectorAll('canvas').forEach((c,i)=>portrait(c,i))
 chooseIcon(icon)
 $(!host&&!valid(pin)?'pin':'nick').focus()
 $('entry').onsubmit=async e=>{
  e.preventDefault()
  const button=$('submit'),title=button.textContent,alert=$('error')
  if(button.disabled)return
  nick=clean($('nick').value,16)
  code=host?makeCode():$('pin').value.toUpperCase().replace(/[\s-]/g,'')
  if(!valid(code)){alert.textContent='Enter the 8-character code from your host.';return}
  if(!nick){alert.textContent='Enter a nickname.';return}
  try{localStorage.roomcadeName=nick;localStorage.roomcadeIcon=icon}catch{}
  const task=++pending
  alert.textContent='';button.disabled=true;button.textContent='Connecting…'
  function error(t){
   if(task!==pending)return
   if(state){reset();warn(t)}
   else{button.disabled=false;button.textContent=title;alert.textContent=t}
  }
  try{
   const connection=await connect({host,code,nick,icon,selected,error,warn,stream,render:s=>{if(task===pending)render(s)}})
   if(task!==pending)connection.close();else net=connection
  }catch(err){error(err.message)}
 }
}
function chooseIcon(i){
 icon=i
 $('icons').querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)})
}
function reset(){
 unmount();const wasSolo=solo;solo=false
 $('room').classList.remove('solo','mini');$('leave').textContent='Leave room'
 pending++;net?.close();net=null;state=null;signature='';lastLog='';dismiss()
 $('home').hidden=false;$('room').hidden=true;$('chat').reset();history.replaceState(null,'',location.pathname);window.scrollTo(0,0);if(wasSolo){library();$('libraryTitle').scrollIntoView()}
}
const amHost=()=>state?.me==='host'
$('leave').onclick=()=>solo?reset():show('<h2>'+(amHost()?'End room?':'Leave room?')+'</h2><p>'+(amHost()?'Everyone will disconnect and the scores will be cleared.':'You’ll lose your current score. Leaving an active game will stop it for the group.')+'</p><div class="row"><button data-ok>Stay</button><button class="primary" style="margin:0" data-confirm>Leave room</button></div>')
$('invite').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);warn('Invite link copied!')}
 catch{show('<h2>Share this invite</h2><p>Copy the link and send it to friends.</p><input readonly id="link" value="'+esc(location.href)+'">');$('link').select()}
}
$('chat').onsubmit=e=>{e.preventDefault();const t=e.target.querySelector('input');if(t.value.trim())net.act({type:'chat',value:t.value});t.value=''}
function render(s){
 if(!state){
  dismiss();$('home').hidden=true;$('room').hidden=false;$('roomcode').textContent=code
  if(!solo)history.replaceState(null,'','#'+code);window.scrollTo(0,0)
 }else if(s.people.length>state.people.length||s.game?.number!==state.game?.number)beep(790)
 state=s;offset=Date.now()-s.now
 const names=s.people.map((p,i)=>'<div class="person"><canvas></canvas><div>'+esc(p.name)+(p.id===s.me?' (you)':'')+'<small>'+(i?'Player':'Host')+'</small></div><strong>'+p.wins+' W</strong></div>').join('')
 $('count').textContent='Players · '+s.people.length+'/9'
 $('people').innerHTML=names
 $('people').querySelectorAll('canvas').forEach((c,i)=>portrait(c,s.people[i].icon))
 const messages=s.chat.map(t=>'<div><b>'+esc(t.name)+'</b>'+esc(t.body)+'</div>').join('')||'<small>No messages yet. Say hi!</small>'
 if(messages!==lastLog){lastLog=messages;$('log').innerHTML=messages;$('log').scrollTop=$('log').scrollHeight}
 const g=s.game
 let signatureGame=g
 if(g&&!g.done){
  if(g.frame)signatureGame=[g.serial]
  if(g.key==='sketch')signatureGame=[g.serial,g.number,g.solved.includes(g.ids.indexOf(s.me)),g.reveal]
  if(g.key==='spy'&&g.number===1)signatureGame=[g.serial,g.number,g.sent]
 }
 const sig=JSON.stringify([s.selected,signatureGame,s.notice,s.game&&!s.game.done?null:s.people])
 if(signature!==sig){signature=sig;drawPlay()}
 if(g&&$('liveCount'))$('liveCount').textContent=g.key==='sketch'?g.solved.length+' guessed correctly':g.count+' / '+g.ids.length+' clues submitted'
}
const lobby='<button data-lobby>Game library</button>'
function rival(){
 return duel(state.selected)&&state.people.length>2?'<div class="row"><label for="rival">Opponent</label><select id="rival">'+state.people.slice(1).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select></div>':''
}
function drawPlay(){
 unmount()
 const el=$('play'),s=state,g=s.game,k=s.selected,host=amHost()
 if(!k){
  el.innerHTML='<h2>'+(host?'Choose a game':'Game library')+'</h2><p>'+esc(s.notice||(host?(s.people.length<2?'Invite a friend or pick a game while you wait.':'Everyone here? Choose a game to play together.'):'Waiting for the host to choose. Tap a game to read its rules.'))+'</p><div class="grid" id="choices"></div>'
  cards($('choices'),host?keys.concat('random'):keys);return
 }
 const info=games[k]
 if(!g){
  el.innerHTML='<div class="focus center"><canvas id="featured"></canvas><h2>'+info[0]+'</h2><p>'+info[3]+'</p>'+(host?rival()+'<div class="row">'+lobby+'<button class="primary" data-start '+(s.people.length<minimum(k)?'disabled':'')+'>Start game</button></div>'+(s.people.length<minimum(k)?'<small>Needs '+minimum(k)+' players. Share the invite above.</small>':''):'<small>Waiting for the host to start…</small>')+'</div>'
  cover($('featured'),k);return
 }
 const me=g.ids.indexOf(s.me),turn=g.turn===me,can=turn&&!g.until&&!g.done
 const voting=k==='likely'||k==='rather'
 let html='<div class="row between"><h3>'+info[0]+'</h3><button class="quiet" data-rules>Rules</button></div><div class="center stage">'
 if(me<0)html+='<p>You’re watching this game.</p>'
 if(extras.includes(k))html+='<div id="extra"></div>'
 else if(g.number){
  html+='<div class="row between"><small>Round '+g.number+' / 5</small><span class="timer" id="time"></span></div>'
  if(k==='words'){
   html+='<h2 class="word">'+esc(g.prompt)+'</h2>'
   if(g.reveal)html+='<p>'+(g.winner?esc(g.winner)+' got it!':'Time’s up!')+' The word was <b class="mint">'+esc(g.answer)+'</b>.</p>'
   else if(me>=0)html+='<form id="guess"><input aria-label="Your guess" required maxlength="20" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Unscramble the word"><button class="primary">Guess</button></form>'
  }else{
   html+='<h2>'+esc(g.prompt)+'</h2><div class="options">'+g.options.map((o,i)=>{
    const picked=g.mine===i,klass=g.reveal&&g.answer===i?'correct':picked?(g.reveal&&!voting?'wrong':'picked'):''
    return '<button data-move="'+i+'" class="'+klass+'" '+(g.mine!==undefined||me<0||g.reveal?'disabled':'')+'>'+esc(o)+(picked?' ✓':'')+(g.reveal?'<b>'+g.totals[i]+' '+(voting?'vote':'pick')+(g.totals[i]===1?'':'s')+'</b>':'')+'</button>'
   }).join('')+'</div>'
   html+='<p>'+(g.reveal?(voting?'Group results':'Correct answer: '+esc(g.options[g.answer])):(g.mine===undefined?'':'Locked in · ')+g.voted+' of '+g.ids.length+' answered')+'</p>'
  }
 }else{
  if(!g.done)html+='<h2>'+(k==='four'?'<i class="chip d'+(g.turn+1)+'"></i> ':'')+(turn?'Your turn':esc(g.names[g.turn])+'’s turn')+'</h2>'
  if(k==='memory')html+='<div class="memory">'+g.tiles.map((t,i)=>'<button class="'+(g.found.includes(i)?'found':'')+'" aria-label="Tile '+(i+1)+(t===null?' hidden':' '+['cherry','moon','orange','gem','mushroom','apple','star','kiwi'][t])+'" data-move="'+i+'" '+(!can||t!==null?'disabled':'')+'>'+(t===null?'?':['🍒','🌙','🍊','💎','🍄','🍎','⭐','🥝'][t])+'</button>').join('')+'</div>'
  if(k==='four')html+='<div class="four">'+Array.from({length:7},(_,x)=>'<button aria-label="Column '+(x+1)+'" data-move="'+x+'" '+(!can||g.board[x]?'disabled':'')+'>'+Array.from({length:6},(_,y)=>'<i class="d'+g.board[y*7+x]+(g.line?.includes(y*7+x)?' win':'')+'"></i>').join('')+'</button>').join('')+'</div><p><i class="chip d1"></i> '+esc(g.names[0])+' &nbsp; <i class="chip d2"></i> '+esc(g.names[1])+'</p>'
  if(k==='dice')html+='<div class="die">'+String.fromCodePoint(9855+(g.die||5))+'</div><p>'+esc(g.last)+'</p>'+(!g.done?'<h3>Turn points · '+g.pot+'</h3><p>Bank 30 to win. A 1 loses this turn’s points.</p><div class="row"><button class="primary" data-move="roll" '+(!can?'disabled':'')+'>Roll</button><button data-move="bank" '+(!can||!g.pot?'disabled':'')+'>Bank '+g.pot+'</button></div>':'')
 }
 if(!voting&&(!extras.includes(k)||k==='sketch')&&k!=='four')html+='<div class="row score">'+g.names.map((n,i)=>'<span>'+esc(n)+' <b>'+g.scores[i]+'</b></span>').join('')+'</div>'
 if(g.done)html+='<div class="result"><h2>'+esc(g.result)+'</h2>'+(host?'':'Waiting for the host.')+'</div>'+(host?rival()+'<div class="row">'+lobby+'<button class="primary" data-start>Play again</button></div>':'')
 else if(host&&!solo)html+='<div class="row"><button class="quiet" data-end>End game</button></div>'
 el.innerHTML=html+'</div>'
 if($('extra'))mount($('extra'),g,me,send,data=>net.act({type:'ink',serial:g.serial,number:g.number,data}),esc,()=>Date.now()-offset)
 timer()
 const guess=$('guess')
 if(guess){
  const field=guess.querySelector('input')
  guess.onsubmit=e=>{e.preventDefault();send(field.value);field.value='';field.focus()}
  if(document.activeElement===document.body&&matchMedia('(pointer:fine)').matches)field.focus({preventScroll:true})
 }
}
function timer(){
 const g=state?.game
 if(g&&$('time'))$('time').textContent=g.done?'':(g.reveal?'Next in ':'')+Math.max(0,Math.ceil((g.until+offset-Date.now())/1000))+'s'
}
setInterval(timer,250)
function send(value){
 const {serial,number,step=0}=state.game
 net.act({type:'play',value,serial,number,step})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const d=b.dataset
 if('ok' in d)dismiss()
 if('icon' in d)chooseIcon(+d.icon)
 if('confirm' in d)reset()
 if('create' in d)enter(true,d.create)
 if('solo' in d)playSolo(d.solo)
 if('game' in d){
  const key=d.game==='random'?keys[Math.floor(Math.random()*keys.length)]:d.game
  if(!state)preview(key)
  else if(amHost())net.act({type:'select',value:key})
  else rules(key)
 }
 if('rules' in d)rules(state.selected)
 if('start' in d)net.act({type:'start',value:$('rival')?.value})
 if('end' in d)show('<h2>End this game?</h2><p>You’ll return to the library together. Previous wins are kept.</p><div class="row"><button data-ok>Keep playing</button><button data-lobby>End game</button></div>')
 if('lobby' in d){dismiss();if(solo){reset();return}net.act({type:'lobby'})}
 if('move' in d)send(isNaN(+d.move)?d.move:+d.move)
})
function rules(key){show('<h2>'+games[key][0]+'</h2><p>'+games[key][3]+'</p><button class="primary" data-ok>Got it</button>')}
if(valid(inviteCode()))enter(false)
window.addEventListener('hashchange',()=>{if(!state&&valid(inviteCode()))enter(false);else if(state)history.replaceState(null,'','#'+code)})
window.addEventListener('pagehide',()=>net?.close())
window.addEventListener('pageshow',e=>{if(e.persisted&&state)reset()})
