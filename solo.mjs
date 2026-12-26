import {room,join,move,tick,view} from './games.mjs?v=3'
import {computer,botLudo} from './boards.mjs'
import {initArena} from './arena.mjs'
export const soloGames={
 hop:['Moon Hopper','Jump over crystal clusters. Tap the field or press Space to jump.'],
 dodge:['Meteor Drift','Drag your ship or use the left and right arrows. Dodge falling meteors for as long as possible.'],
 patrol:['Star Patrol','Defend your base alone for 75 seconds. Hold Fire or Space for auto-aim.'],
 chess:['Chess','Play White against a local computer opponent.'],
 ludo:['Ludo','Play Red against a computer-controlled rival.']
}
export function best(key,value=0){
 try{
  const name='roomcadeBest.'+key
  const score=Math.max(+localStorage.getItem(name)||0,value)
  if(value)localStorage.setItem(name,score)
  return score
 }catch{return value}
}
export function localMatch(key,render,stream,warn){
 const r=room();join(r,'host','You',0)
 if(key!=='patrol')join(r,'cpu','Computer',1)
 r.selected=key
 let closed=false,timer,bot,next=false
 function publish(){
  if(closed)return
  const g=r.game
  if(g?.done&&!g.saved){
   g.saved=true
   const score=key==='patrol'?g.scores[0]:r.people[0].wins
   const personal=key==='patrol'?best(key,score):best(key,Math.max(best(key),r.people[0].wins))
   g.result+=' · '+(key==='patrol'?'Best score ':'Best session wins ')+personal
  }
  render(view(r,'host'))
  if(g&&!g.done&&g.turn===1&&!next){
   next=true
   bot=setTimeout(()=>{
    next=false
    if(closed||r.game!==g||g.done)return
    move(r,'cpu',{type:'play',serial:g.serial,number:0,step:g.step||0,value:g.chess?computer(g.chess):botLudo(g.ludo)})
    publish()
   },600)
  }
 }
 function act(a){
  if(closed)return
  if(a.type==='start'&&key==='patrol'){
   r.game={key,serial:++r.serial,number:0,ids:['host'],names:['You'],scores:[0],turn:0}
   initArena(r.game)
  }else{
   const issue=move(r,'host',a)
   if(issue)warn(issue)
   if(a.type==='play'&&key==='patrol')return
  }
  publish()
 }
 timer=setInterval(()=>{
  const result=tick(r)
  if(result===true)publish()
  if(result==='frame')stream({serial:r.game.serial,frame:r.game.frame})
 },33)
 return {act,close(){closed=true;clearInterval(timer);clearTimeout(bot)}}
}
export function arcade(el,key,exit){
 const hop=key==='hop'
 el.innerHTML='<div class="row between"><h2>'+soloGames[key][0]+'</h2><button id="exitSolo">Exit</button></div><p>'+soloGames[key][1]+'</p><div class="row between"><b id="points"></b><b class="mint" id="record"></b></div><canvas class="arena" width="800" height="440" aria-label="Solo game"></canvas><button id="restart" class="primary">Start game</button>'
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),restart=el.querySelector('#restart')
 const events=new AbortController()
 let active=false,x,y,v,obstacles,t,last,spawn,raf,target,down=false,keys=new Set()
 function reset(){
  t=0;v=0;x=hop?116:400;y=hop?332:388;obstacles=[];spawn=.95;target=null
  el.querySelector('#record').textContent='Best · '+best(key)
 }
 function start(){reset();active=true;last=performance.now();restart.hidden=true;raf=requestAnimationFrame(frame)}
 function end(){
  active=false;restart.hidden=false;restart.textContent='Play again'
  el.querySelector('#record').textContent='Best · '+best(key,Math.floor(t*10))
 }
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function draw(){
  el.querySelector('#points').textContent='Score · '+Math.floor(t*10)
  const gradient=c.createLinearGradient(0,0,0,440)
  gradient.addColorStop(0,'#141532');gradient.addColorStop(1,hop?'#a34797':'#2c357b')
  rect(0,0,800,440,gradient)
  for(let i=1;i<105;i++)rect((i*113+800-(hop?t*28:0)%800)%800,(i*i*33+(hop?0:t*45))%440,2,2,'#f2e3ff')
  if(hop){
   c.fillStyle='#ffce84';c.beginPath();c.arc(605,160,65,0,7);c.fill()
   for(let i=0;i<50;i++){const h=30+i*i*73%128;rect((i*21+1050-t*55%1050)%1050-32,350-h,35,h,'#452765')}
   rect(0,350,800,90,'#1a173a');rect(0,350,800,5,'#c795ff')
   rect(x-17,y-16,34,33,'#69f6c9');rect(x+2,y-9,8,10,'#101434');rect(x+13,y-9,4,10,'#101434')
   rect(x-12,y-22,7,7,'#69f6c9')
  }else{
   rect(x-6,y+9,12,18,'#ffb342');rect(x-21,y,42,12,'#53e5ed');rect(x-10,y-12,20,26,'#81ffd9');rect(x-4,y-20,8,18,'#ffeada');rect(x-5,y-4,10,10,'#13203e')
  }
  for(const o of obstacles){
   if(hop){rect(o.x-o.r,o.y-o.h,o.r*2,o.h*2,'#ff5485');rect(o.x-o.r,o.y-o.h,7,o.h*2,'#ffada3')}
   else{rect(o.x-7,o.y-44,14,45,'#ff75524f');c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.fillStyle='#ff9657';c.fill();rect(o.x-8,o.y-6,12,12,'#a94266')}
  }
  if(!active){rect(0,0,800,440,'#11112859');c.font='bold 40px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(t?'Game over':soloGames[key][0],400,200)}
 }
 function frame(now){
  if(!active)return
  const dt=Math.min(.04,(now-last)/1000);last=now;t+=dt
  const speed=Math.min(580,245+t*8)
  if(hop){v+=dt*1450;y=Math.min(332,y+v*dt);if(y===332)v=0}
  else{
   const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
   x=Math.max(21,Math.min(779,x+(dir?dir*460*dt:target==null?0:Math.min(dt*800,Math.max(-dt*800,target-x)))))
  }
  if(t>=spawn){
   const r=hop?13+Math.random()*11:12+Math.random()*15,h=hop?16+Math.random()*14:r
   obstacles.push({x:hop?830:25+Math.random()*750,y:hop?350-h:-30,r,h})
   spawn=t+(hop?.82+Math.random()*.59:Math.max(.19,.52-t*.007))
  }
  for(const o of obstacles){
   if(hop)o.x-=speed*dt;else o.y+=speed*dt
   if(Math.abs(x-o.x)<o.r+14&&Math.abs(y-o.y)<o.h+14){end();break}
  }
  obstacles=obstacles.filter(o=>o.x>-40&&o.y<480);draw()
  if(active)raf=requestAnimationFrame(frame)
 }
 function jump(){if(hop&&y===332)v=-565}
 function drag(e){const b=canvas.getBoundingClientRect();target=800*(e.clientX-b.left)/b.width}
 canvas.onpointerdown=e=>{if(!active){start();return}down=true;canvas.setPointerCapture(e.pointerId);if(hop)jump();else drag(e)}
 canvas.onpointermove=e=>{if(down&&!hop)drag(e)}
 canvas.onlostpointercapture=()=>down=false
 window.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(e.code)||document.querySelector('dialog[open]'))return
  e.preventDefault();keys.add(e.code);target=null
  if(e.code==='Space'&&!e.repeat){if(!active)start();else jump()}
 },{signal:events.signal})
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal:events.signal})
 restart.onclick=start;el.querySelector('#exitSolo').onclick=exit;reset();draw()
 return {close(){active=false;cancelAnimationFrame(raf);events.abort()}}
}