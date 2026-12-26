import {room,join,move,view,tick,remove} from './games.mjs'
const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const makeCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(i=>chars[i%32]).join('')
async function address(code){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('roomcade-v1-'+code))
 return 'rc-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('').slice(0,32)
}
export async function connect({host,code,nick,icon,selected,render,error,warn}){
 if(!window.Peer)throw Error('Connection library unavailable. Check your internet connection and reload.')
 let stopped=false,ready=false,peer,upstream,clock,reconnect
 const id=await address(code)
 const links=new Map()
 const local=host?room():null
 function close(){
  if(stopped)return
  stopped=true;clearTimeout(timeout);clearInterval(clock);clearTimeout(reconnect)
  peer?.destroy()
 }
 function fail(t){if(!stopped){close();error(t)}}
 const timeout=setTimeout(()=>fail('Could not connect. Check the room code and try another network.'),22000)
 function deliver(state){
  if(stopped)return
  ready=true;clearTimeout(timeout);render(state)
 }
 function publish(){
  if(stopped)return
  deliver(view(local,'host'))
  for(const [id,c] of links)if(c.open)c.send({state:view(local,id)})
 }
 function act(action){
  if(host){
   const issue=move(local,'host',action)
   if(issue)warn(issue);else publish()
  }else if(upstream?.open)upstream.send({action})
  else fail('Lost connection to the host.')
 }
 function admit(c){
  const token=crypto.randomUUID()
  let last=0
  const reject=message=>{if(c.open)c.send({error:message});setTimeout(()=>c.close(),500)}
  const deadline=setTimeout(()=>{if(!links.has(token))c.close()},10000)
  c.on('data',msg=>{
   if(stopped||!msg)return
   if(!links.has(token)){
    if(msg.code!==code)return reject('Invalid invite code.')
    const issue=join(local,token,msg.nick,msg.icon)
    if(issue)return reject(issue)
    clearTimeout(deadline);links.set(token,c);publish();return
   }
   const a=msg.action
   if(!a||!['chat','play'].includes(a.type))return
   if(a.type==='chat'){
    if(Date.now()-last<400)return
    last=Date.now()
   }
   const issue=move(local,token,a)
   if(issue)c.send({warning:issue});else publish()
  })
  function drop(){
   clearTimeout(deadline)
   if(links.get(token)===c){links.delete(token);remove(local,token);publish()}
  }
  c.on('close',drop);c.on('error',drop)
 }
 const options={debug:0,secure:true}
 peer=host?new Peer(id,options):new Peer(options)
 peer.on('connection',c=>host?admit(c):c.close())
 peer.on('open',()=>{
  if(stopped)return
  if(ready){warn('Connected again.');return}
  if(host){
   join(local,'host',nick,icon)
   if(selected)act({type:'select',value:selected});else publish()
   clock=setInterval(()=>{if(tick(local))publish()},200)
  }else{
   upstream=peer.connect(id,{reliable:true,serialization:'json'})
   upstream.on('open',()=>upstream.send({code,nick,icon}))
   upstream.on('data',msg=>{
    if(msg.error)fail(msg.error)
    else if(msg.warning)warn(msg.warning)
    else if(msg.state)deliver(msg.state)
   })
   upstream.on('close',()=>fail('The host closed the room or the connection was lost.'))
   upstream.on('error',()=>fail('Could not reach this room. Check your network.'))
  }
 })
 peer.on('disconnected',()=>{
  if(!stopped&&ready){
   warn('Reconnecting to the room service…')
   const retry=()=>{
    if(stopped||peer.destroyed||!peer.disconnected)return
    try{peer.reconnect()}catch{}
    reconnect=setTimeout(retry,5000)
   }
   reconnect=setTimeout(retry,1200)
  }
 })
 peer.on('error',e=>{
  if(stopped)return
  if(ready&&!peer.destroyed){warn('Connection interrupted. Check your network.');return}
  if(e.type==='peer-unavailable')fail('Room not found. Check the code and ask the host to keep the room open.')
  else if(e.type==='unavailable-id')fail('Code in use. Create a new room to try again.')
  else fail('Room service unavailable. Check your connection and retry.')
 })
 return {act,close}
}