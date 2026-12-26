import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room,join,move,view,tick,remove,drawInk} from '../games.mjs'
function setup(key,n=3){
 const r=room()
 for(let i=0;i<n;i++)join(r,'p'+i,'Player '+i,i)
 move(r,'p0',{type:'select',value:key})
 move(r,'p0',{type:'start',value:'p2'})
 return r
}
function play(r,i,value){
 const {serial,step=0,number}=r.game
 return move(r,'p'+i,{type:'play',value,serial,number,step})
}
function expire(r){r.game.until=1;assert(tick(r))}
test('room size, duplicates, host control, chat and departures',()=>{
 const r=setup('four')
 assert(join(r,'x','Player 0',0))
 for(let i=3;i<9;i++)join(r,'p'+i,'P'+i,1)
 assert.equal(r.people.length,9);assert(join(r,'p9','new',0))
 move(r,'p1',{type:'lobby'});assert(r.game)
 move(r,'p2',{type:'chat',value:' hi '});assert.equal(view(r,'p0').chat[0].body,'hi')
 remove(r,'p1');assert(r.game);remove(r,'p2');assert(!r.game)
})
for(const key of ['likely','rather','quiz'])test(key+' hides answers, locks votes, advances and finishes',()=>{
 const r=setup(key)
 for(let round=1;round<=5;round++){
  const g=r.game;assert.equal(g.number,round)
  const correct=g.secret??1
  play(r,0,correct);play(r,0,correct===0?1:0)
  const v=view(r,'p1').game
  assert.equal(v.mine,undefined);assert.equal(v.totals,null)
  for(const secret of ['secret','ballots','deck'])assert(!(secret in v))
  play(r,1,0);play(r,2,0)
  assert.equal(g.totals[correct],correct===0?3:1)
  if(round<5)expire(r)
 }
 assert(r.game.done)
 if(key==='quiz')assert.equal(r.game.scores[0],5)
})
test('word race awards only first correct guess and handles timeout',()=>{
 const r=setup('words')
 assert(play(r,1,'wrong!'));play(r,1,r.game.secret.toUpperCase());play(r,0,r.game.secret)
 assert.deepEqual(r.game.scores,[0,1,0]);expire(r);expire(r);assert(r.game.reveal)
})
test('four in a row enforces seats, gravity, turns and victory',()=>{
 const r=setup('four')
 play(r,1,3);play(r,2,3);assert(!r.game.board.some(Boolean))
 for(let i=0;i<7;i++)play(r,i%2?2:0,i%2)
 assert.equal(r.game.line.length,4);assert(r.game.done);assert.equal(r.people[0].wins,1)
})
test('memory hides mismatches then awards eight pairs',()=>{
 const r=setup('memory'),g=r.game
 assert(view(r,'p1').game.tiles.every(x=>x===null))
 play(r,0,0);play(r,0,g.deck.findIndex(x=>x!==g.deck[0]));expire(r)
 assert.equal(g.turn,1)
 for(let i=0;i<8;i++){play(r,1,g.deck.indexOf(i));play(r,1,g.deck.lastIndexOf(i))}
 assert(g.done);assert.equal(g.scores[1],8)
})
test('dice bust, bank, win and rematch',()=>{
 const r=setup('dice'),random=Math.random
 try{
  Math.random=()=>0;play(r,0,'roll');assert.equal(r.game.turn,1)
  Math.random=()=>.99
  for(let i=0;i<5;i++)play(r,1,'roll')
  play(r,1,'bank');assert.equal(r.people[1].wins,1)
  move(r,'p0',{type:'start'});assert.equal(r.game.scores[1],0);assert.equal(r.people[1].wins,1)
 }finally{Math.random=random}
})

test('drawing permissions, private guesses, brush bounds and all nine turns',()=>{
 const r=setup('sketch',9),g=r.game
 for(let i=0;i<9;i++){
  const msg={serial:g.serial,number:g.number,data:[1,0,4,100,90]}
  for(let j=0;j<9;j++){
   const v=view(r,'p'+j).game
   assert.equal(v.word,i===j?g.secret:undefined)
   assert.equal(!!drawInk(g,'p'+j,msg),i===j)
   assert(!drawInk(g,'p'+j,{...msg,data:[1,0,4,-1,500]}))
  }
  for(let j=0;j<9;j++)play(r,j,g.secret)
  assert(g.reveal);assert.equal(g.solved.length,8)
  if(i<8)expire(r)
 }
 assert(g.done)
})
test('undercover hides the word and votes from other players and spectators',()=>{
 const r=setup('spy',9),g=r.game
 assert(!view(r,'late').game.word)
 for(let j=0;j<9;j++){
  const v=view(r,'p'+j).game
  assert(!('spy' in v));assert.equal(v.word,j===g.spy?undefined:g.secret)
  play(r,j,'Clue '+j)
 }
 assert.equal(g.number,2)
 for(let j=0;j<9;j++)play(r,j,g.spy===j?(j+1)%9:g.spy)
 assert(g.done);assert.equal(g.totals[g.spy],8);assert.equal(r.people.reduce((n,p)=>n+p.wins,0),8)
})
for(const key of ['paint','patrol'])test(key+' simulates nine streams and ends on time',()=>{
 const r=setup(key,9),g=r.game
 g.sim.last=Date.now()-90;g.sim.next=0
 for(let j=0;j<9;j++)play(r,j,[8,0,0,1,1])
 assert.equal(tick(r),'frame')
 assert.equal(g.frame.p.length,9);assert(g.frame.b.length>0)
 assert(!('sim' in view(r,'p2').game))
 expire(r);assert(g.done)
})
test('paint hits award tags, respawn and give a shield',()=>{
 const r=setup('paint',2),g=r.game
 const [p,q]=g.sim.players
 Object.assign(p,{x:305,y:60});Object.assign(q,{x:350,y:60})
 for(let j=0;j<3;j++){
  p.cool=0;g.sim.last=Date.now()-120
  play(r,0,[0,0,0,0,1]);tick(r)
 }
 assert.equal(g.scores[0],1);assert(q.safe>0)
})
