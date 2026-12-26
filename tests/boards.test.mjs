import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chess,chessMove,legal,computer,ludo,ludoMove,botLudo} from '../boards.mjs'
test('opening moves and checkmate',()=>{
 const c=chess()
 assert.equal(legal(c).length,20)
 assert(!chessMove(c,[52,20]))
 for(const m of [[53,45],[12,28],[54,38],[3,39]])assert(chessMove(c,m))
 assert.equal(c.end,'Checkmate')
})
test('en passant, castling, promotion and CPU legal moves',()=>{
 const c=chess()
 for(const m of [[52,36],[8,16],[36,28],[11,27],[28,19]])assert(chessMove(c,m))
 assert.equal(c.b[27],' ')
 assert(chessMove(c,computer(c)))
 const k=chess()
 for(const m of [[52,36],[12,28],[62,45],[1,18],[61,34],[6,21],[60,62]])assert(chessMove(k,m))
 assert.equal(k.b[61],'R')
 const t=chess();t.rights='';t.b.fill(' ');t.b[60]='K';t.b[4]='k';t.b[8]='P'
 assert(chessMove(t,[8,0,'N']));assert.equal(t.b[0],'N');assert(t.end)
})
test('ludo rotates nine seats and enforces sixes, captures, safe cells and exact finish',()=>{
 const l=ludo(9),seen=new Set()
 for(let i=0;i<12;i++){seen.add(l.turn);ludoMove(l,'roll',()=>2)}
 assert.equal(seen.size,9)
 const d=ludo(2)
 ludoMove(d,'roll',()=>6);ludoMove(d,0);assert.equal(d.tokens[0][0],0)
 d.tokens[1][0]=27;ludoMove(d,'roll',()=>1);ludoMove(d,0)
 assert.equal(d.tokens[1][0],-1)
 d.tokens[0][0]=7;d.tokens[1][0]=34;ludoMove(d,'roll',()=>1);ludoMove(d,0)
 assert.equal(d.tokens[1][0],34)
 d.tokens[1]=[55,56,56,56];ludoMove(d,'roll',()=>1);ludoMove(d,botLudo(d));assert.equal(d.winner,1)
})