import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room,join,move,view,tick,remove} from '../games.mjs'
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
 for(let i=3;i<8;i++)join(r,'p'+i,'P'+i,1)
 assert(join(r,'p8','new',0))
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
