import {colors,barriers} from './arena.mjs'
import {table} from './table.mjs'
const palette=['#221e36','#d63451','#ff8426','#ffd33d','#24b665','#2586f8','#8725de','#ed5ec8','#995738','#ffffff']
let cleanup,feed
export function unmount(){cleanup?.();cleanup=null;feed=null}
export function stream(data){feed?.(data)}
const clip=(n,a,b)=>Math.max(a,Math.min(n,b))
function draw(ctx,d){
 ctx.strokeStyle=ctx.fillStyle=palette[d[1]];ctx.lineWidth=d[2];ctx.lineJoin=ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(d[3],d[4]);ctx.lineTo(d[3]+.01,d[4])
 for(let i=5;i<d.length;i+=2)ctx.lineTo(d[i],d[i+1])
 ctx.stroke()
}
function sketch(el,g,me,send,ink,esc){
 const artist=me===g.turn
 const hint=g.reveal?'The word was '+esc(g.word):artist?'Draw '+esc(g.word):esc(g.names[g.turn])+' is drawing · '+g.letters+' letters'
 el.innerHTML='<div class="row between"><small>Artist '+g.number+' of '+g.ids.length+'</small><b class="timer" id="time"></b></div><h3>'+hint+'</h3><canvas class="paper" width="800" height="450" aria-label="Drawing canvas"></canvas><div class="toolsdraw"></div><small id="liveCount">'+g.solved.length+' guessed correctly</small>'
 const c=el.querySelector('canvas'),ctx=c.getContext('2d'),tools=el.querySelector('.toolsdraw')
 let history=g.ink.slice()
 function repaint(){ctx.clearRect(0,0,800,450);history.forEach(d=>draw(ctx,d))}
 repaint()
 feed=packet=>{
  if(packet.serial!==g.serial||packet.number!==g.number||!packet.ink)return
  const d=packet.ink
  if(d==='undo'){while(history.length&&!history.pop()[0]){}repaint()}
  else if(d==='clear'){history=[];repaint()}
  else{history.push(d);draw(ctx,d)}
 }
 if(g.reveal||me<0)return
 if(!artist){
  if(g.solved.includes(me))tools.innerHTML='<p class="mint">You got it!</p>'
  else{
   tools.innerHTML='<form class="row"><input maxlength="32" required aria-label="Your guess" placeholder="Type your guess" autocomplete="off"><button class="primary">Guess</button></form>'
   tools.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.target.querySelector('input');send(f.value);f.value='';if(f.isConnected)f.focus()}
  }
  return
 }
 tools.innerHTML='<div class="swatches">'+palette.map((v,i)=>'<button aria-label="'+['Black','Red','Orange','Yellow','Green','Blue','Purple','Pink','Brown','Eraser'][i]+'" style="background:'+v+'">'+(i===9?'✕':'')+'</button>').join('')+'</div><div class="row"><select aria-label="Brush width"><option value="4">Fine</option><option value="9" selected>Medium</option><option value="18">Thick</option><option value="34">Wide</option></select><button class="undo">Undo</button><button class="clear">Clear</button></div>'
 let color=0,pen=null,d=[],prev
 const sw=tools.querySelectorAll('.swatches button')
 sw.forEach((b,i)=>b.onclick=()=>{sw[color].classList.remove('active');color=i;b.classList.add('active')})
 sw[0].classList.add('active')
 tools.querySelector('.undo').onclick=()=>ink('undo')
 tools.querySelector('.clear').onclick=()=>ink('clear')
 function point(e){
  const r=c.getBoundingClientRect()
  return [Math.round(clip(800*(e.clientX-r.left)/r.width,0,800)),Math.round(clip(450*(e.clientY-r.top)/r.height,0,450))]
 }
 function flush(){
  if(d.length>=5&&(d[0]||d.length>5)){ink(d);d=[0,d[1],d[2],...prev]}
 }
 c.onpointerdown=e=>{
  if(pen!==null)return
  c.setPointerCapture(e.pointerId);pen=e.pointerId;prev=point(e)
  d=[1,color,+tools.querySelector('select').value,...prev];draw(ctx,d)
 }
 c.onpointermove=e=>{
  if(e.pointerId!==pen)return
  const p=point(e)
  draw(ctx,[0,d[1],d[2],...prev,...p]);d.push(...p);prev=p
  if(d.length>=43)flush()
 }
 c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(pen===e.pointerId){flush();pen=null;d=[]}}
 const timer=setInterval(flush,48);cleanup=()=>clearInterval(timer)
}
function undercover(el,g,me,send,esc){
 const word=g.word?'Word · '+esc(g.word):me<0?'Spectating':'You’re undercover. Bluff!'
 el.innerHTML='<div class="row between"><small>'+(g.number===1?'Clues':'Voting')+'</small><b class="timer" id="time"></b></div><h3>'+word+'</h3>'
 if(g.number===1){
  el.innerHTML+='<p id="liveCount">'+g.count+' / '+g.ids.length+' clues submitted</p>'
  if(!g.sent&&me>=0){
   el.innerHTML+='<form class="row clue"><input placeholder="Give a short hint" aria-label="Clue" maxlength="48" required><button class="primary">Submit</button></form>'
   el.querySelector('form').onsubmit=e=>{e.preventDefault();send(el.querySelector('input').value)}
  }
 }else{
  el.innerHTML+='<p>'+(g.done?'Vote totals':'Who is bluffing? '+g.voted+' / '+g.ids.length+' votes')+'</p><div class="options">'+g.hints.map((clue,i)=>'<button data-move="'+i+'" '+(me<0||g.done||i===me||g.mine!==undefined?'disabled':'')+'><span><b>'+esc(g.names[i])+(i===g.mine?' ✓':'')+'</b><br>'+esc(clue)+(g.done?' · '+g.totals[i]+' votes':'')+'</span></button>').join('')+'</div>'
 }
}
function arena(el,g,me,send,esc,now){
 const space=g.key==='patrol'
 el.innerHTML='<div class="row between"><b class="arenaStatus"></b><b id="time" class="timer"></b></div><canvas width="800" height="480" class="arena" aria-label="Game field"></canvas>'+(me>=0&&!g.done?'<div class="row control"><small>Drag to move · Hold Fire to auto-aim<br>WASD or arrows · Space or mouse to fire</small><button class="primary fire">Fire</button></div>':'')+'<div class="score row liveScore">'+g.names.map((n,i)=>'<span style="border-bottom:3px solid '+colors[i]+'">'+esc(n)+(me===i?' (you)':'')+' <b></b></span>').join('')+'</div>'
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),status=el.querySelector('.arenaStatus'),fire=el.querySelector('.fire'),scores=el.querySelectorAll('.liveScore b')
 let f=g.frame,old=f,updated=performance.now(),anim,mouse=false,pressed=false,stick,aim,lastSend=0,last='',keys=new Set()
 function update(frame){
  old=f;f=frame;updated=performance.now()
  status.textContent=space?'Base · '+f.l+' HP':me<0?'Spectating':'Health · '+f.p[me][3]+' / 3'
  f.s.forEach((n,i)=>scores[i].textContent=n)
 }
 update(f);feed=p=>{if(p.frame&&p.serial===g.serial)update(p.frame)}
 const abort=new AbortController()
 function listen(node,name,fn){node.addEventListener(name,fn,{signal:abort.signal})}
 function stop(){pressed=mouse=false;stick=null;keys.clear()}
 const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*480/r.height]}
 if(fire){
  listen(window,'blur',stop)
  listen(window,'keydown',e=>{
   if(e.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return
   if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code)}
  })
  listen(window,'keyup',e=>keys.delete(e.code))
  listen(canvas,'pointerdown',e=>{
   canvas.setPointerCapture(e.pointerId)
   if(e.pointerType==='mouse'){mouse=true;aim=point(e)}
   else{const [x,y]=point(e);stick={id:e.pointerId,x,y,dx:0,dy:0}}
  })
  listen(canvas,'pointermove',e=>{
   const [x,y]=point(e)
   if(e.pointerType==='mouse')aim=[x,y]
   if(stick?.id===e.pointerId){stick.dx=(x-stick.x)/65;stick.dy=(y-stick.y)/65}
  })
  listen(fire,'pointerdown',e=>{fire.setPointerCapture(e.pointerId);pressed=true})
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   listen(canvas,type,e=>{if(stick?.id===e.pointerId)stick=null;if(e.pointerType==='mouse')mouse=false})
   listen(fire,type,()=>pressed=false)
  }
  fire.oncontextmenu=canvas.oncontextmenu=e=>e.preventDefault()
 }
 const stars=Array.from({length:90},(_,i)=>[i*293%800,i*i*37%480,1+i%3])
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function paint(t){
  const u=Math.min(1,(t-updated)/65)
  const lerp=(a,b)=>a+(b-a)*u
  if(fire){
   const p=f.p[me],k=(a,b)=>Number(keys.has(a)||keys.has(b))
   const dx=stick?.dx??(k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'))
   const dy=stick?.dy??(k('KeyS','ArrowDown')-k('KeyW','ArrowUp'))
   const a=aim?Math.atan2(aim[1]-p[1],aim[0]-p[0]):-Math.PI/2
   const ctrl=[+dx.toFixed(2),+dy.toFixed(2),+a.toFixed(2),mouse?0:1,Number(pressed||mouse||keys.has('Space'))]
   if((t-lastSend>32&&String(ctrl)!==last)||t-lastSend>180){send(ctrl);last=String(ctrl);lastSend=t}
  }
  rect(0,0,800,480,space?'#0d102b':'#122333')
  if(space){
   for(const [x,y,w] of stars)rect(x,(y+t*.018*w)%480,w,w,'#706eb2')
   rect(0,469,800,3,'#4ae4da')
  }else{
   for(let x=0;x<=800;x+=40)rect(x,0,1,480,'#1c3445')
   for(let y=0;y<=480;y+=40)rect(0,y,800,1,'#1c3445')
   for(const [x,y,w,h] of barriers){rect(x,y+5,w,h,'#071328');rect(x,y,w,h,'#43507a');rect(x,y,w,5,'#879aca')}
  }
  for(const [x,y,hp] of f.e){
   const color=hp===2?'#ffce61':'#ff6489'
   rect(x-15,y-10,30,20,color);rect(x-21,y-5,42,10,color);rect(x-8,y-15,16,30,color)
   rect(x-11,y-4,22,9,'#311d53');rect(x-5,y-2,10,4,'#fff')
  }
  for(const [x,y,i,id] of f.b){
   const prev=old.b.find(p=>p[3]===id)
   circle(prev?lerp(prev[0],x):x,prev?lerp(prev[1],y):y,6,colors[i])
  }
  for(const [x,y,i,life] of f.fx)for(let z=0;z<8;z++)circle(x+(32-life)*Math.sin(z*3),y+(32-life)*Math.cos(z*3),life/6,colors[i])
  f.p.forEach(([x,y,a,hp,safe],i)=>{
   const p=old.p[i];if(Math.hypot(x-p[0],y-p[1])<80){x=lerp(p[0],x);y=lerp(p[1],y)}
   c.save();c.translate(x,y);c.rotate(a/100)
   if(i===me||safe){c.beginPath();c.arc(0,0,21,0,7);c.lineWidth=2;c.strokeStyle=safe?'#499dff':'#fff';c.stroke()}
   if(space){
    rect(-14,-5,9,10,'#ff9347');rect(-11,-15,9,30,colors[i]);rect(-6,-9,17,18,colors[i]);rect(11,-4,8,8,'#fff')
   }else{circle(0,0,15,colors[i]);rect(7,-4,17,8,colors[i])}
   rect(-3,-7,9,14,'#151024');rect(0,-4,3,8,'#93f8ff');c.restore()
   if(!space)for(let j=0;j<hp;j++)rect(x-12+j*9,y+23,7,4,colors[i])
   c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(i===me?'YOU':g.names[i].slice(0,10),clip(x,36,764),y<40?y+42:y-26)
  })
  if(stick){circle(stick.x,stick.y,60,'#ffffff22');circle(stick.x+clip(stick.dx,-1,1)*48,stick.y+clip(stick.dy,-1,1)*48,21,'#ffffff88')}
  if(now()<g.begins){c.fillStyle='white';c.font='bold 62px sans-serif';c.fillText(Math.ceil((g.begins-now())/1000),400,230)}
  if(!g.done)anim=requestAnimationFrame(paint)
 }
 paint(performance.now())
 cleanup=()=>{abort.abort();cancelAnimationFrame(anim)}
}
export function mount(el,g,me,send,ink,esc,now){
 if(g.chess||g.ludo)table(el,g,me,send,esc)
 else if(g.key==='sketch')sketch(el,g,me,send,ink,esc)
 else if(g.key==='spy')undercover(el,g,me,send,esc)
 else arena(el,g,me,send,esc,now)
}