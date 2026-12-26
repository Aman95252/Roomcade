// Chess squares are numbered a8 through h1.
export function chess(){
 const c={b:[...'rnbqkbnrpppppppp'+' '.repeat(32)+'PPPPPPPPRNBQKBNR'],side:0,rights:'KQkq',ep:-1,half:0,history:[]}
 c.history.push(position(c))
 return c
}
const file=i=>i%8,rank=i=>i>>3
export const square=i=>'abcdefgh'[file(i)]+(8-rank(i))
const color=p=>p===' '?-1:p===p.toUpperCase()?0:1
const diag=[[1,1],[1,-1],[-1,1],[-1,-1]],straight=[[0,1],[1,0],[0,-1],[-1,0]],all=straight.concat(diag)
const knight=[[1,2],[2,1],[-1,-2],[-2,-1],[-1,2],[2,-1],[1,-2],[-2,1]]
function at(i,x,y){
 const f=file(i)+x,r=rank(i)+y
 return f>=0&&f<8&&r>=0&&r<8?r*8+f:-1
}
function threatened(b,i,side){
 for(const [x,y] of knight)if(b[at(i,x,y)]===(side?'N':'n'))return true
 for(const [x,y] of all){
  for(let n=1;n<=7;n++){
   const j=at(i,x*n,y*n)
   if(j<0)break
   const p=b[j]
   if(p===' ')continue
   if(color(p)!==side){
    const k=p.toLowerCase()
    if(k==='q'||k===(x*y?'b':'r')||n===1&&(k==='k'||k==='p'&&x&&y===(side?1:-1)))return true
   }
   break
  }
 }
 return false
}
export const inCheck=c=>threatened(c.b,c.b.indexOf(c.side?'k':'K'),c.side)
function next(c,[a,z,promo]){
 const b=c.b.slice(),p=b[a],pawn=p.toLowerCase()==='p',king=p.toLowerCase()==='k'
 const half=pawn||b[z]!==' '?0:c.half+1
 if(pawn&&z===c.ep)b[z+(c.side?-8:8)]=' '
 if(king&&Math.abs(z-a)===2){
  const rook=z>a?a+3:a-4
  b[(a+z)/2]=b[rook];b[rook]=' '
 }
 b[z]=promo||p;b[a]=' '
 let rights=c.rights
 if(king)rights=rights.replace(c.side?/[kq]/g:/[KQ]/g,'')
 for(const i of [a,z])rights=rights.replace(({0:'q',7:'k',56:'Q',63:'K'})[i]||'!','')
 return {b,side:1-c.side,rights,ep:pawn&&Math.abs(a-z)===16?(a+z)/2:-1,half,last:[a,z]}
}
export function legal(c){
 const {b,side}=c,list=[]
 for(let i=0;i<64;i++){
  if(color(b[i])!==side)continue
  const p=b[i].toLowerCase()
  if(p==='p'){
   const d=side?1:-1,j=at(i,0,d)
   const add=z=>{
    if([0,7].includes(rank(z)))for(const t of (side?'qrbn':'QRBN'))list.push([i,z,t])
    else list.push([i,z])
   }
   if(b[j]===' '){
    add(j)
    if(rank(i)===(side?1:6)&&b[at(i,0,d*2)]===' ')add(at(i,0,d*2))
   }
   for(const dx of [-1,1]){
    const t=at(i,dx,d)
    if(t>=0&&(t===c.ep||color(b[t])===1-side))add(t)
   }
   continue
  }
  for(const [x,y] of p==='n'?knight:p==='r'?straight:p==='b'?diag:all){
   for(let n=1;n<=7;n++){
    const j=at(i,x*n,y*n)
    if(j<0||color(b[j])===side)break
    list.push([i,j])
    if(b[j]!==' '||p==='k'||p==='n')break
   }
  }
  if(p==='k'&&!inCheck(c)){
   for(const d of [1,-1]){
    const right=d===1?'K':'Q'
    if(c.rights.includes(side?right.toLowerCase():right)&&b[i+d]===' '&&b[i+2*d]===' '&&(d>0||b[i-3]===' ')&&!threatened(b,i+d,side))list.push([i,i+2*d])
   }
  }
 }
 return list.filter(m=>{
  const {b}=next(c,m)
  return !threatened(b,b.indexOf(side?'k':'K'),side)
 })
}
function position(c){
 const ep=c.ep>=0&&legal(c).some(([i,j])=>j===c.ep&&c.b[i].toLowerCase()==='p')?c.ep:-1
 return c.b.join('')+c.side+c.rights+ep
}
export function chessMove(c,m){
 if(!Array.isArray(m)||!legal(c).some(t=>m.length===t.length&&t.every((v,i)=>v===m[i])))return false
 Object.assign(c,next(c,m))
 const key=position(c);c.history.push(key)
 const pieces=c.b.join('').replace(/[ kK]/g,'').toLowerCase()
 if(!legal(c).length)c.end=inCheck(c)?'Checkmate':'Stalemate'
 else if(!pieces||/^[bn]$/.test(pieces)||/^b+$/.test(pieces)&&new Set(c.b.flatMap((p,i)=>p.toLowerCase()==='b'?[(file(i)+rank(i))%2]:[])).size===1)c.end='Insufficient material'
 else if(c.half>=100)c.end='50-move draw'
 else if(c.history.filter(t=>t===key).length>=3)c.end='Threefold repetition'
 return true
}
export function computer(c){
 const value={p:100,n:315,b:330,r:500,q:900,k:0}
 function score(state){
  return state.b.reduce((s,p,i)=>p===' '?s:s+(color(p)===c.side?1:-1)*(value[p.toLowerCase()]+(7-Math.abs(file(i)-3.5)-Math.abs(rank(i)-3.5))*3),0)
 }
 let best=-Infinity,choice
 for(const m of legal(c)){
  const d=next(c,m),replies=legal(d)
  let v=replies.length?Math.min(...replies.map(r=>score(next(d,r)))):inCheck(d)?99999:0
  v+=Math.random()*6
  if(v>best){best=v;choice=m}
 }
 return choice
}
export const teamNames=['Red','Green','Yellow','Blue']
export function ludo(n){
 const teams=n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3]
 const seats=teams.map((_,i)=>Array.from({length:n},(_,j)=>j).filter(j=>j%teams.length===i))
 return {teams,seats,players:teams.map(()=>0),current:0,dice:0,turn:0,tokens:teams.map(()=>[-1,-1,-1,-1]),note:'Roll a six to leave your yard.'}
}
const safe=i=>[0,8].includes(i%13)
export const track=(color,t)=>(color*13+t)%52
export const canMove=(t,d)=>!!d&&(t<0?d===6:t+d<=56)
export function ludoMove(l,v,roll=()=>Math.floor(Math.random()*6)+1){
 const j=l.current,t=l.tokens[j],team=l.teams[j]
 let again=false
 if(!l.dice){
  if(v!=='roll')return false
  l.dice=roll();l.last=l.dice
  l.note=teamNames[team]+' rolled '+l.dice+'. '
  if(t.some(x=>canMove(x,l.dice))){l.note+='Choose a pawn.';return true}
  l.note+='No legal move.'
 }else{
  if(!Number.isInteger(v)||v<0||v>3||!canMove(t[v],l.dice))return false
  const p=t[v]=t[v]<0?0:t[v]+l.dice
  l.note=teamNames[team]+' moved pawn '+(v+1)+'.'
  const pos=track(team,p)
  if(p<=50&&!safe(pos))l.tokens.forEach((tokens,k)=>{
   if(k===j)return
   tokens.forEach((other,m)=>{
    if(other>=0&&other<=50&&track(l.teams[k],other)===pos){tokens[m]=-1;again=true;l.note='Captured! Roll again.'}
   })
  })
  if(t.every(x=>x===56)){l.winner=j;return true}
  if(l.dice===6){again=true;l.note='Six! Roll again.'}
 }
 l.dice=0
 if(!again){
  l.players[j]=(l.players[j]+1)%l.seats[j].length
  l.current=(j+1)%l.teams.length
 }
 l.turn=l.seats[l.current][l.players[l.current]]
 return true
}
export function botLudo(l){
 if(!l.dice)return 'roll'
 const t=l.tokens[l.current],options=[0,1,2,3].filter(i=>canMove(t[i],l.dice))
 return options.find(i=>t[i]+l.dice===56)??options.find(i=>t[i]===-1)??options[Math.floor(Math.random()*options.length)]
}