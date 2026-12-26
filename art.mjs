// Pixel art is drawn on a small grid and scaled with nearest-neighbour sampling.
const inks=['#6dfdd2','#ff879d','#ffca56','#8acaff','#bd9bff','#ff995b','#b6ef68','#ff9ee0']
function brushes(c,w,h,seed=85){
 c.width=w;c.height=h
 const ctx=c.getContext('2d')
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function box(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 function disc(x,y,r,k){for(let i=-r;i<=r;i++){const l=Math.round(Math.sqrt(r*r-i*i));box(x-l,y+i,2*l+1,1,k)}}
 function grad(top,bottom,...colors){
  const g=ctx.createLinearGradient(0,top,0,bottom)
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k))
  box(0,top,w,bottom-top,g)
 }
 function sprite(x,y,s,rows,pal,flip=false){
  rows.forEach((row,j)=>[...row].forEach((n,i)=>{if(pal[n])box(x+(flip?row.length-i-1:i)*s,y+j*s,s,s,pal[n])}))
 }
 return {ctx,box,disc,grad,sprite,rand}
}
const monster=[
 '.....#######.....',
 '...##wwwwwww##...',
 '..#wwwwwwwwwww#..',
 '.#wwwwwwwwwwwww#.',
 '.#wwwwwwwwwwwww#.',
 '#wwwwwwwwwwwwwws#',
 '#wwwwww##www##ws#',
 '#wwwwww##www##ws#',
 '#wwwwppwwwwwwwps#',
 '#wwwwwwww###wwws#',
 '#swwwwwwwwwwwwss#',
 '.#sswwwwwwwwwss#.',
 '..#sssssssssss#..',
 '.#www########ww#.',
 '.#####......####.'
]
const black='#16112f'
function friend(b,x,y,i,s=2,flip=false){
 const {box,sprite}=b
 const pal={'#':black,w:inks[i],s:['#27b4b0','#da446f','#ee842d','#5782e0','#8b62d8','#db5c34','#74b947','#d95ba2'][i],p:'#f87683',t:'#fff7bf',l:'#6958ad',a:'#f9ba43'}
 if(i%3===1)sprite(x,y-4*s,s,['..#.........#....','..##.......##....','..#w#.....#w#....','..#ww#####ww#....','..#wwwwwwwww#....','..#wwwwwwwww#....'],pal,flip)
 sprite(x,y,s,monster,pal,flip)
 if(i%3===0)sprite(x-s,y-2*s,s,['.......######......','.....##aaaaaa##....','....#aa######aa#...','...#a##......##a#..','..#a#..........#a#.','..#a#..........#a#.','.####..........###.','#lll##.........#la#','#ltt##.........#la#','#laa##.........#la#','#laa##.........###.','.###...............'],pal,flip)
 if(i%3===2)sprite(x+4*s,y-3*s,s,['#...#...#','#a.#a#.a#','#aaaaaaa#','#tatatat#','#########'],pal)
 if(i===1||i===4||i===7)sprite(x+3*s,y-2*s,s,['.##.....##.','#ww#...#ww#','#www###www#','#wwwwwwwww#'],pal)
 box(x+4*s,y+3*s,s*2,s,'#ffffff88')
}
export function portrait(c,i){friend(brushes(c,44,44),5,10,i)}
export function landscape(c){
 const b=brushes(c,480,152),{box,rand,disc,grad,sprite,ctx}=b
 grad(0,96,'#15133f','#473490','#9754b4','#f37392','#ffb774','#ffe999')
 for(let i=0;i<150;i++){
  let x=rand()*480,y=rand()*52
  box(x,y,rand()>.93?2:1,1,'#fff9cd'+(rand()>.35?'ad':'62'))
 }
 for(let j=0;j<3;j++)for(let i=0;i<14;i++)box(224+j*93-i,14+j%2*11+i*.5,2,1,'rgba(255,229,204,'+(.85-i*.06)+')')
 const glow=ctx.createRadialGradient(347,69,13,347,69,84)
 glow.addColorStop(0,'#ffb665cb');glow.addColorStop(1,'#ff945400')
 box(235,0,245,96,glow)
 disc(347,69,26,'#fff6af')
 for(let i=0;i<27;i++){
  const x=Math.floor(145+rand()*355),y=Math.floor(19+rand()*56),w=rand()*34+10
  const color=y>45?'#fe9b91':'#cd72ae'
  for(let j=0;j<11;j++)box(x+rand()*w,y-rand()*4,w*rand()*.55,3,color+'80')
  box(x,y,w+4,1,'#ffd9a563')
 }
 function pine(x,y,h,k){
  box(x-1,y-h,2,h,k)
  for(let j=2;j<h*.93;j++){
   const w=Math.floor(j*.24*(1-(j%Math.max(4,Math.floor(h/5)))/h*2)+rand()*1.6)
   box(x-w,y-h+j,w*2+1,1,k)
  }
 }
 for(let i=0;i<3;i++){
  let noise=0
  for(let x=0;x<480;x++){
   noise=noise*.87+rand()*2-1
   let y=Math.round(84+i*5-Math.min(1,Math.abs(x-347)/77)*((16-i*3)+Math.sin(x*.067+i*4)*8+Math.sin(x*.144+i)*3+Math.cos(x*.027+i)*8)+noise)
   const k=['#ae5b98','#61468b','#312e68'][i]
   box(x,y,1,99-y,k)
   if(i===0)box(x,y,1,rand()*3,'#f58c97')
   if(i===2&&rand()>.4)pine(x,y+2,rand()*9+2,k)
  }
 }
 grad(97,139,'#f99394','#9254a4','#383575','#202755')
 for(let i=0;i<500;i++){
  const x=rand()*480,y=97+rand()*37
  box(x,y,rand()*17+2,1,Math.abs(x-342)<rand()*43?'#ffd28b':'#ffafbf5a')
 }
 for(let i=0;i<2;i++){
  for(let x=0;x<480;x++){
   const y=110+i*10-Math.abs(x-345)*.19+Math.cos(x*.05)*4
   const k=['#252357','#15173e'][i]
   if(Math.abs(x-345)>42+i*17){box(x,y,1,146-y,k);if(rand()>.59)pine(x,y+1,rand()*22+6,k)}
  }
 }
 for(const [x,y,h] of [[232,123,82],[260,127,53],[215,123,103],[424,126,67],[454,127,117],[474,126,85],[191,127,59]])pine(x,y,h,'#101132')
 for(let x=0;x<480;x++){
  const y=120+Math.sin(x*.06)*2+Math.sin(x*.11)*2+rand()*3
  box(x,y,1,152-y,'#11102b')
  box(x,y,1,4+rand()*5,'#2d2850')
  box(x,y-rand()*3,1,3,'#58427a')
 }
 for(let i=0;i<270;i++)box(rand()*480,126+rand()*26,rand()*5,1,'#36264b')
 for(const x of [240,264,414,450,207,435]){
  const y=123+rand()*13
  box(x,y-4,3,6,'#fac27d');box(x-3,y-5,9,3,'#e84770');box(x-1,y-7,5,3,'#ff8055');box(x,y-6,2,1,'#fff4c6')
 }
 const fire=ctx.createRadialGradient(345,120,0,345,120,45)
 fire.addColorStop(0,'#ff801c9c');fire.addColorStop(1,'#ff5e0000');box(290,72,110,80,fire)
 for(let i=0;i<60;i++){const x=rand()*270+210,y=rand()*72+65;box(x,y,1,1,'#ffd682');box(x-1,y-1,3,3,'#ffc45133')}
 box(274,129,51,4,black);box(364,129,51,4,black)
 friend(b,277,86,0,3);friend(b,366,86,1,3,true)
 sprite(333,103,2,['.....r......','.....rr.....','....ryr..r..','..r.ryrr.r..','..rrryyryr..','.rryyyryyrr.','.ryyywywyyr.','rryywwwyyyrr','ryywwwwwyyr.','.rywwwwwwrr.','..ryyyyyyr..','..########..','.oobbboobbb.','boobbbbbooob','###bbbb#####'],{r:'#ff632e',y:'#ffbf2b',w:'#fff0a1','#':black,o:'#e88344',b:'#8d4140'})
 for(let i=0;i<11;i++)box(339+rand()*11,84+rand()*23,1,2,'#ffda70')
 for(const x of [310,362])sprite(x,115,2,['.########.','#wwwwwwww#','#w#wwwwrw#','####wwbww#','#w#w##www#','#ww#..#ww#','.##....##.'],{'#':black,w:'#afa5e5',b:'#6054cf',r:'#ed5178'})
 sprite(338,27,2,['.##..##.','#ww##rr#','#wrrrrr#','#rrrrrr#','.#rrrr#.','..#rr#..','...##...'],{'#':'#531d57',w:'#ffcfbf',r:'#ff436b'})
}
const shades={sketch:['#bd4c29','#ffca54'],paint:['#026465','#36d6c8'],patrol:['#28116d','#825ded'],spy:['#992252','#fc6796'],ludo:['#154398','#428eed'],chess:['#286285','#56bbaa'],hop:['#962063','#fe8971'],dodge:['#3e2b8b','#4193f9'],likely:['#6c39ba','#ba6aec'],rather:['#a32261','#ff6a80'],words:['#185b9e','#29c7ee'],quiz:['#af511a','#ffbf44'],memory:['#067364','#4ae6ad'],dice:['#962452','#fd6075'],four:['#3936a5','#8081ff'],random:['#303552','#61668b']}
export function cover(c,key){
 const b=brushes(c,128,65),{box,rand,disc,sprite,grad,ctx}=b
 const [dark,light]=shades[key];grad(0,65,light,dark)
 for(let x=0;x<128;x++)for(let y=0;y<65;y++){
  const t=Math.atan2(y-33,x-64)
  if(Math.cos(t*16)>.5)box(x,y,1,1,'#ffffff11')
 }
 for(let i=0;i<65;i++){const x=rand()*128,y=rand()*65;box(x,y,2,2,'#fff7d947')}
 const p={'#':black,w:'#fff9de',a:'#ffbc31',d:'#e16a23',b:'#36d6fa',r:'#ff525e',g:'#68f2bc',s:'#d8c2fa'}
 function stamp(x,y,angle,rows,s=3){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  sprite(-rows[0].length*s/2,-rows.length*s/2,s,rows,p);ctx.restore()
 }
 if(key==='sketch'){
  stamp(58,32,-.16,['############','#wwwwwwwwww#','#wwwwwwwwww#','#wwrrrrwwww#','#wrrwwrrwww#','#wrwrrwrwww#','#wrwwwwrwww#','#wwrrrrwwww#','#wwwwwwwwww#','#ssssssssss#','############'],4)
  stamp(78,32,.64,['.###.','#rrr#','#www#','#aaa#','#aad#','#aad#','#aad#','#aad#','#aad#','#www#','.###.','..#..'],4)
 }else if(key==='paint'){
  for(const [x,y,col] of [[40,32,'#ff687e'],[84,32,'#76ffb5']]){
   disc(x,y,17,black);disc(x,y,14,col)
   box(x-10,y-6,20,11,black);box(x-6,y-4,5,4,'white')
   box(x===40?x+8:x-20,y+5,13,7,black)
   for(let i=0;i<8;i++)disc(x+Math.cos(i*2)*22,y+Math.sin(i*2)*22,i%3+1,col)
  }
 }else if(key==='patrol'||key==='dodge'){
  for(const [x,y] of [[24,19],[102,41],[93,13]]){
   disc(x,y,8,black);disc(x,y,6,key==='patrol'?'#ff568a':'#ff994f');box(x-4,y-2,8,3,black)
  }
  stamp(61,34,key==='patrol'?.25:-.3,['.....#.....','....#w#....','....#w#....','...#www#...','...#wbw#...','..#wbbbw#..','.#wwwwwww#.','#gbwwwwwbg#','###aa#aa###','..#rr.rr#..','...r...r...'],4)
 }else if(key==='spy'){
  friend(b,39,15,4,3);box(35,28,58,12,black);box(44,31,9,4,'white');box(70,31,9,4,'white');box(47,5,33,16,black);box(34,18,60,5,black);box(47,13,33,4,'#ffaf48')
 }else if(key==='chess'){
  for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(24+10*i,43+j*8,10,8,(i+j)%2?'#494571':'#effbea')
  stamp(63,28,0,['....#....','...#w#...','..#www#..','...#w#...','.##www##.','#wwwwwww#','.#wwwww#.','..#####..','..#www#..','..#www#..','.#wwwww#.','#wwwwwww#','#########'],4)
 }else if(key==='ludo'){
  box(39,7,50,50,black);box(41,9,46,46,'#fff')
  for(const [x,y,v] of [[41,9,'#ed4164'],[69,9,'#25c68c'],[41,37,'#4486ff'],[69,37,'#ffbc31']]){
   box(x,y,18,18,v);for(const i of [5,12])for(const j of [5,12])disc(x+i,y+j,2,'white')
  }
  disc(64,32,5,black);disc(64,32,3,'#ffbc31')
 }else if(key==='hop'){
  box(0,54,128,11,black);friend(b,36,9,0);box(78,33,13,21,'#702564');box(80,32,9,18,'#ff87aa')
 }else if(key==='likely'){
  friend(b,21,27,4,2);friend(b,75,24,1,2,true);friend(b,47,19,2,2)
 }else if(key==='rather'){
  stamp(45,29,-.12,['.##########.','#wwwwwwwwww#','#wbbbbbbbbw#','#wb#bbbb#bw#','#wb#bbbb#bw#','#wbb####bbw#','#wbbbbbbbbw#','.###www####.','...#ww#.....','...#w#......','...##.......'])
  stamp(82,35,.12,['.##########.','#wwwwwwwwww#','#wrrrrrrrrw#','#wr#rrrr#rw#','#wr#rrrr#rw#','#wrrr##rrrw#','#wrrrrrrrrw#','.####www###.','.....#ww#...','......#w#...','.......##...'])
 }else if(key==='words'){
  for(const [x,y,a,letter] of [[40,36,-.2,['.##.','#..#','####','#..#','#..#']],[88,34,.2,['####','#...','#...','#...','####']],[64,27,0,['###.','#..#','###.','#..#','###.']]])
   stamp(x,y,a,['.######.','#wwwwww#',...letter.map(l=>'#w'+l.replaceAll('.','w')+'w#'),'#wwwwww#','#aaaaaa#','.######.'])
 }else if(key==='quiz'||key==='random'){
  stamp(64,32,.12,['...######...','..#wwwwww#..','.#wwaaaaaw#.','#waaa##aaad#','#waa#..#aad#','.###..#aaad#','.....#aaad#.','....#aaad#..','....#aad#...','....####....','............','....####....','....#wad#...','....#aad#...','....####....'])
 }else if(key==='memory'){
  for(const [x,y,a] of [[51,33,-.23],[76,31,.18]])stamp(x,y,a,['.########.','#wwwwwwww#','#wssssssw#','#wsrrsrrw#','#wrrrrrrw#','#wrrrrrrw#','#wsrrrrsw#','#wssrrssw#','#wssssssw#','#wwwwwwww#','#ssssssss#','.########.'])
 }else if(key==='dice'){
  stamp(52,32,-.27,['.########.','#wwwwwwww#','#w##ww##w#','#w##ww##w#','#wwwwwwww#','#w##ww##w#','#w##ww##w#','#wwwwwwww#','#ssssssss#','.########.'],4)
  stamp(81,36,.25,['.########.','#rrrrrrrr#','#rwwrrrrr#','#rwwrrrrr#','#rrrwwrrr#','#rrrwwrrr#','#rrrrrwwr#','#rrrrrwwr#','#rrrrrrrr#','.########.'])
 }else{
  box(34,11,60,44,black);box(36,13,56,39,'#399bf8')
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=41+i*9,y=19+j*9;disc(x,y,4,black);disc(x,y,3,p['..r....ra...rraaa.arrarr'[j*6+i]]||black)}
 }
}