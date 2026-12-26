import {legal,inCheck,square,teamNames,track,canMove} from './boards.mjs'
const faces={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}
const labels={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'}
const teams=['#ed5864','#30c491','#f7ba37','#4a91fa']
const rotate=([x,y],n)=>n?rotate([14-y,x],n-1):[x,y]
const path=Array.from({length:4},(_,n)=>[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0]].map(p=>rotate(p,n))).flat()
export function table(el,g,me,send,esc){
 const can=me===g.turn&&!g.done
 const turn=g.done?'Game over':can?'Your turn':esc(g.names[g.turn])+'’s turn'
 if(g.chess){
  const c=g.chess,moves=legal(c)
  let selected=-1
  const white=c.side===0
  el.innerHTML='<h3>'+turn+' · '+(white?'White':'Black')+(inCheck(c)?' · Check':'')+'</h3><div class="chess"></div><div class="promote row"></div><small>White · '+esc(g.names[0])+' &nbsp; Black · '+esc(g.names[1])+'</small>'
  const board=el.querySelector('.chess'),promote=el.querySelector('.promote')
  function draw(){
   board.innerHTML='';promote.innerHTML=''
   for(let j=0;j<64;j++){
    const i=me===1?63-j:j,b=document.createElement('button'),p=c.b[i],name=labels[p.toLowerCase()]
    b.className=((i%8+(i>>3))%2?'dark ':'light ')+(p===p.toUpperCase()?'white ':'black ')+(selected===i?'pick ':c.last?.includes(i)?'last ':'')
    const targets=moves.filter(m=>m[0]===selected&&m[1]===i)
    if(targets.length)b.classList.add('legal')
    b.textContent=faces[p.toLowerCase()]||''
    const sq=square(i)
    b.setAttribute('aria-label',sq+(name?' '+(p===p.toUpperCase()?'White ':'Black ')+name:''))
    if(j%8===0)b.dataset.rank=sq[1]
    if(j>=56)b.dataset.file=sq[0]
    b.disabled=!can
    b.onclick=()=>{
     if(targets.length===1){send(targets[0]);return}
     if(targets.length>1){
      promote.innerHTML='Promote to '
      for(const m of targets){
       const btn=document.createElement('button');btn.textContent=labels[m[2].toLowerCase()];btn.onclick=()=>send(m);promote.append(btn)
      }
      return
     }
     selected=selected!==i&&moves.some(m=>m[0]===i)?i:-1;draw()
    }
    board.append(b)
   }
  }
  draw();return
 }
 const l=g.ludo,j=l.current,t=l.teams[j]
 el.innerHTML='<h3>'+turn+' · <span style="color:'+teams[t]+'">'+teamNames[t]+'</span></h3><div class="ludo"></div><div class="row pawns"></div><p>'+esc(l.note)+'</p><div class="teamlist"></div>'
 const board=el.querySelector('.ludo'),buttons=el.querySelector('.pawns')
 function place([x,y],cls,col,w=1){
  const b=document.createElement('div')
  b.className=cls
  b.style.cssText='grid-area:'+(y+1)+' / '+(x+1)+' / span '+w+' / span '+w+';background:'+col
  board.append(b);return b
 }
 const cells=path.map((p,i)=>{
  const b=place(p,'track',i%13===0?teams[Math.floor(i/13)]:'#f3f0ff')
  if([0,8].includes(i%13))b.textContent='★'
  return b
 })
 for(let a=0;a<4;a++){
  const corner=[[0,0],[9,0],[9,9],[0,9]][a]
  place(corner,'yard',teams[a],6)
  for(let i=1;i<=5;i++)place(rotate([i,7],a),'track',teams[a])
 }
 place([6,6],'hub','conic-gradient(#30c491 45deg,#f7ba37 45deg 135deg,#4a91fa 135deg 225deg,#ed5864 225deg 315deg,#30c491 315deg)',3)
 const die=document.createElement('button')
 die.className='primary';die.textContent=(l.last?String.fromCodePoint(9855+l.last)+'  ':'')+(l.dice?'Rolled '+l.dice:'Roll die')
 die.disabled=!can||!!l.dice;die.onclick=()=>send('roll');buttons.append(die)
 const stacks={}
 l.teams.forEach((a,k)=>{
  el.querySelector('.teamlist').innerHTML+='<div><b style="color:'+teams[a]+'">'+teamNames[a]+' · </b>'+l.seats[k].map(p=>esc(g.names[p])).join(', ')+'</div>'
  l.tokens[k].forEach((x,i)=>{
   const pos=x<0?rotate([1+i%2*3,1+Math.floor(i/2)*3],a):x<=50?path[track(a,x)]:rotate([x-50,7],a)
   const valid=can&&k===j&&canMove(x,l.dice)
   const dot=place(pos,'token'+(valid?' hot':''),teams[a])
   const offset=stacks[pos]||0;stacks[pos]=offset+1
   dot.style.transform='translate('+(offset%3*20)+'%,'+(-Math.floor(offset/3)*18)+'%)'
   dot.textContent=i+1;dot.title=teamNames[a]+' pawn '+(i+1)
   if(valid){
    dot.onclick=()=>send(i)
    const b=document.createElement('button');b.textContent='Pawn '+(i+1);b.onclick=()=>send(i);buttons.append(b)
   }
  })
 })
}