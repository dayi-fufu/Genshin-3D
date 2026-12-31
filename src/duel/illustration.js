// Each memory combines a landscape, a live foil colour, and a portrait or sigil.
// Portrait windows are fractions of the supplied full-height figure sheets.
const layers=[
 ['horizon',0,'lumine',.065,.002,.91,'#10bacd'],
 ['capital',.41,'citizens',.25,0,.198,'#f65112'],
 ['sanctum',0,'citizens',.784,0,.212,'#df8d27'],
 ['horizon',.7,null,0,0,0,'#4866eb'],
 ['grove',.01,'girl',.153,0,.681,'#3bbb58'],
 ['moon',.13,'citizens',.493,.009,.238,'#8c40d5'],
 ['fold',.19,null,0,0,0,'#0699dd'],
 ['dawn',0,'hand',0,0,1,'#e99826'],
 ['moon',.05,null,0,0,0,'#8820df'],
 ['capital',.28,null,0,0,0,'#e33916'],
 ['sanctum',0,null,0,0,0,'#ad5800'],
 ['fold',.06,null,0,0,0,'#1659ec'],
 ['moon',.19,'istaroth',.08,0,.905,'#7186ed'],
 ['fold',.08,'asmoday',0,0,.82,'#db270c'],
 ['grove',.04,'rhinedottir',.06,0,.897,'#53b038'],
 ['moon',0,'ronova',.018,0,.966,'#ba002c'],
 ['dawn',.1,'girl',.23,0,.58,'#cfa72e'],
 ['grove',0,'citizens',.02,.015,.195,'#e38d37'],
 ['sanctum',0,'citizens',.278,0,.151,'#c73112'],
 ['fold',.06,'citizens',.53,.017,.175,'#9b32fa'],
 ['horizon',.7,'citizens',.06,.032,.125,'#20baa3'],
 ['fold',.1,null,0,0,0,'#034c97'],
 ['moon',.12,'lumine',.28,.005,.61,'#6764da'],
 ...['#7139ae','#4116a8','#63408e','#175cb5','#b52c14','#7f258a','#483062','#076ac4'].map((tone,i)=>[i%2?'fold':'moon',.25,'void'+(23+i),0,0,1,tone])
]
function gem(ctx,path,fill,stroke='#ffdd86',w=2){
 const shape=new Path2D(path)
 if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
 ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(shape)
}
function spark(ctx,x,y,r,fill){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r)
 gem(ctx,'M0 -1 Q.12 -.13 .68 0 Q.14 .1 0 1 Q-.13 .13 -.68 0 Q-.1 -.13 0 -1Z',fill,fill,.02)
 ctx.restore()
}
function sigil(p,id,c){
 p.save()
 p.translate(200,195)
 p.shadowBlur=25;p.shadowColor=c
 if(id===6||id===8||id===21){
  p.rotate(id===6?.74:-.55)
  const col=id===6?'#a8f9ff':'#f9bfff'
  gem(p,'M-9 -78V-145L0 -166L9 -145V-78L0 -53Z','#242139')
  gem(p,'M-22 -65L-29 46L0 172L29 46L22 -65Z',col,'#fffacd',4)
  gem(p,'M0 -59L0 170L27 44L20 -59Z',c,col,2)
  gem(p,'M0 -39L-11 4L0 89L11 4Z','#ffffff')
  gem(p,'M0 -98Q37 -66 98 -116L69 -75L22 -45L0 -12L-22 -45L-69 -75L-98 -116Q-46 -64 0 -98Z','#c48638','#fff5b6',5)
  gem(p,'M0 -96L19 -67L0 -34L-19 -67Z',c)
  spark(p,0,-66,20,'#fffde8')
 }else if(id===9||id===11){
  for(const d of [1,-1]){
   p.save();p.scale(d,1)
   gem(p,'M0 -77L39 -90Q107 -89 148 -150Q148 -62 95 -28L119 -18L81 24L75 76L0 129Z','#151022','#ffbe76',5)
   gem(p,'M6 -75L56 -63L133 -117L72 -26L22 7Z',c)
   gem(p,'M95 -31L8 13L14 45L57 27L77 76L83 15L104 2L69 2Z',c)
   gem(p,'M17 11L72 -12L43 15L20 28Z','#fffad0','#fff7ae',4)
   gem(p,'M7 41L32 70L25 53L54 37L0 128Z',c)
   p.restore()
  }
  gem(p,'M0 -123L36 -73L0 -7L-36 -73Z','#180e1b')
  spark(p,0,-70,38,'#ffdc91')
 }else{
  for(let i=0;i<8;i++){
   p.rotate(Math.PI/4)
   gem(p,'M0 -150L19 -79L0 -47L-19 -79Z','#1e3244')
   spark(p,0,-91,24,'#ffeda7')
  }
  gem(p,'M0 -96L68 0L0 96L-68 0Z','#1b2636','#ffda8a',7)
  spark(p,0,0,72,'#fff8c6')
  spark(p,0,0,39,c)
 }
 p.restore()
}
export function illustration(p,id,images){
 const [scene,x,actor,left,top,size,tone]=layers[id]
 const bg=images[scene]
 p.save()
 p.beginPath();p.rect(14,14,372,372);p.clip()
 p.drawImage(bg,x*(bg.width-bg.height),0,bg.height,bg.height,14,14,372,372)
 const wash=p.createLinearGradient(0,0,395,250)
 wash.addColorStop(0,tone+'88');wash.addColorStop(.34,'#07152833');wash.addColorStop(1,tone+'f0')
 p.fillStyle=wash;p.fillRect(14,14,372,372)
 p.globalCompositeOperation='screen'
 for(let j=0;j<3;j++){
  const X=j===0?100:j===1?296:170,Y=j===0?210:j===1?90:100
  const aura=p.createRadialGradient(X,Y,3,X,Y,197)
  aura.addColorStop(0,j===0?'#ffdf99':tone);aura.addColorStop(1,'#000000')
  p.fillStyle=aura;p.fillRect(0,0,400,400)
 }
 p.save();p.translate(200,176)
 p.strokeStyle='#ffea9baa';p.lineWidth=2
 for(const r of [122,131,162]){p.beginPath();p.arc(0,0,r,0,7);p.stroke()}
 for(let k=0;k<24;k++){
  p.rotate(Math.PI/12)
  spark(p,0,148,k%3===0?17:5,'#ffeaa7')
 }
 p.restore()
 p.globalCompositeOperation='source-over'
 if(actor){
  const a=images[actor],d=a.width*size
  p.shadowColor='#ffde7c';p.shadowBlur=9
  if(actor==='hand'){
   p.drawImage(a,4,137,410,224)
   p.shadowColor='#ff9e22';p.shadowBlur=26
   spark(p,165,131,103,'#ffdd75');spark(p,165,131,63,'#fffade')
  }else p.drawImage(a,left*a.width,top*a.height,d,d,14,14,372,372)
 }else sigil(p,id,tone)
 p.globalCompositeOperation='screen';p.shadowColor=tone;p.shadowBlur=9
 for(let i=0;i<36;i++){
  const x=200+Math.sin(id*17+i*13.5)*180,y=200+Math.cos(id*11+i*97)*160
  if(y<200&&Math.abs(x-200)<92)continue
  spark(p,x,y,i%7===0?15:2+i%5,i%2?'#ffeb9e':'#f9feff')
 }
 p.restore()
}
