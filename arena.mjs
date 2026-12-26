// The host runs the simulation. Only compact position snapshots go over the wire.
export const shooters=['paint','patrol']
export const colors=['#67ffce','#ff799f','#ffda64','#5bc7ff','#be91ff','#ff9756','#c1ff6b','#ff9cec','#fffcf5']
export const barriers=[[195,110,100,26],[505,110,100,26],[195,344,100,26],[505,344,100,26],[103,197,24,86],[673,197,24,86],[377,189,46,102]]
const rand=n=>Math.random()*n
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const wall=(x,y,r)=>barriers.some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y+r>b&&y-r<b+h)
function spawn(i,n,space){
 const a=2*Math.PI*i/n+.18
 return space?{x:800*(i+1)/(n+1),y:408}:{x:400+325*Math.cos(a),y:240+183*Math.sin(a)}
}
export function initArena(g,now=Date.now()){
 const space=g.key==='patrol',n=g.ids.length
 g.begins=now+3000;g.until=g.begins+75000
 g.sim={last:g.begins,next:g.begins,lives:8+2*n,bullets:[],enemies:[],bursts:[],counter:0,
  players:g.ids.map((_,i)=>({...spawn(i,n,space),angle:-Math.PI/2,health:3,cool:0,safe:0,control:[]}))}
 g.frame=frame(g)
}
export function input(g,i,data){
 if(i<0||!Array.isArray(data)||data.length!==5||!data.every(Number.isFinite))return
 const [x,y,angle,auto,fire]=data
 g.sim.players[i].control=[clamp(x,-1,1),clamp(y,-1,1),angle%6.284,!!auto,!!fire,Date.now()]
}
function frame(g){
 const s=g.sim
 return {l:s.lives,s:[...g.scores],
  p:s.players.map(p=>[Math.round(p.x),Math.round(p.y),Math.round(p.angle*100),p.health,p.safe>0?1:0]),
  b:s.bullets.map(p=>[Math.round(p.x),Math.round(p.y),p.owner,p.id]),
  e:s.enemies.map(p=>[Math.round(p.x),Math.round(p.y),p.hp,p.id]),
  fx:s.bursts.map(p=>[Math.round(p.x),Math.round(p.y),p.color,Math.round(p.life*100)])}
}
export function stepArena(g,now){
 const s=g.sim,n=g.ids.length,space=g.key==='patrol'
 if(now<s.last)return false
 let elapsed=Math.min(.18,(now-s.last)/1000);s.last=now
 const burst=(p,color)=>s.bursts.push({x:p.x,y:p.y,color,life:.32})
 while(elapsed>0){
  const dt=Math.min(elapsed,1/60);elapsed-=dt
  s.bursts=s.bursts.filter(b=>(b.life-=dt)>0)
  if(space&&now>=s.next){
   const level=Math.min(1,(now-g.begins)/75000)
   s.next=now+Math.max(115,(920-430*level)/Math.sqrt(n))
   s.enemies.push({x:24+rand(752),y:-15,id:++s.counter,hp:Math.random()<.22?2:1,speed:74+rand(32)+52*level})
  }
  for(let i=0;i<n;i++){
   const p=s.players[i]
   p.cool-=dt;p.safe-=dt
   let [dx,dy,a,auto,fire,sent]=p.control
   if(sent===undefined||now-sent>550)continue
   const v=dt*(space?320:222)/Math.max(1,Math.hypot(dx,dy))
   const x=clamp(p.x+dx*v,17,783),y=clamp(p.y+dy*v,space?250:17,463)
   if(space||!wall(x,p.y,15))p.x=x
   if(space||!wall(p.x,y,15))p.y=y
   if(auto){
    const pool=space?s.enemies:s.players
    let best=Infinity;a=-Math.PI/2
    for(const target of pool){
     if(target===p||target.safe>0||space&&target.y>=p.y)continue
     const d=Math.hypot(target.x-p.x,target.y-p.y)
     if(d<best){best=d;a=Math.atan2(target.y-p.y,target.x-p.x)}
    }
   }
   p.angle=a
   if(fire&&p.cool<=0){
    const vx=Math.cos(a),vy=Math.sin(a)
    p.cool=space?.245:.205
    s.bullets.push({id:++s.counter,x:p.x+vx*14,y:p.y+vy*14,vx:vx*475,vy:vy*475,owner:i,age:0})
   }
  }
  s.bullets=s.bullets.filter(b=>{
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.age+=dt
   if(b.x<0||b.x>800||b.y<0||b.y>480||b.age>1.8||!space&&wall(b.x,b.y,4))return false
   if(space){
    for(const e of s.enemies)if(e.hp>0&&Math.hypot(e.x-b.x,e.y-b.y)<23){
     if(--e.hp===0){burst(e,b.owner);g.scores[b.owner]++}return false
    }
   }else{
    for(let j=0;j<n;j++){
     const target=s.players[j]
     if(j===b.owner||target.safe>0||Math.hypot(target.x-b.x,target.y-b.y)>20)continue
     burst(target,b.owner)
     if(--target.health===0){
      g.scores[b.owner]++
      Object.assign(target,spawn(j,n,false),{safe:1.6,health:3})
     }
     return false
    }
   }
   return true
  })
  if(space)s.enemies=s.enemies.filter(e=>{
   if(e.hp<=0)return false
   e.y+=dt*e.speed;e.x=clamp(e.x+Math.cos(e.id+e.y/55)*40*dt,17,783)
   if(e.y>465){burst(e,1);s.lives=Math.max(0,s.lives-1);return false}
   return true
  })
 }
 g.frame=frame(g)
 return now>=g.until||s.lives<=0
}