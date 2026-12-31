export const locks=[
 ['晨昏仪','点按铜环使指针一同朝上。外环带着中环同转，中环会让内环反转。','先转最外环，最后转最内环。每格是八分之一圈。'],
 ['折光镜','转动九面镜片，接通左上方的光源和右下方的星星。','光路必须经过中心。试着让光先沿顶排走两格，再沿中排折回。'],
 ['常春庭','触碰花心会翻转这朵花和上下左右的花。让九朵花同时发光。','复原后，依次触碰左上、右上、中左、正中、下中。'],
 ['引渡钟','听完钟声，依照发光的顺序敲响五次。敲错后可重听。','看钟上的星星。自左至右编号为一到四，顺序为三、一、四、二、三。']
]
export const melody=[2,0,3,1,2]
export const pipes=[0,0,1,1,0,1,1,0,0] // straight or elbow, starting north
export const initial=i=>[[5,3,6],[0,0,2,0,0,1,2,0,0],[1,0,0,0,0,1,1,1,0],[]][i]
export const edges=(a,i)=>[a[i],(a[i]+(pipes[i]?1:2))%4]
export function light(a){
 const lit=[]
 let i=0,inlet=3
 while(i>=0&&i<9&&!lit.includes(i)){
  const ports=edges(a,i)
  if(!ports.includes(inlet))break
  lit.push(i)
  const out=ports.find(d=>d!==inlet)
  if(out===1&&i%3===2||out===3&&i%3===0)break
  i+=[-3,1,3,-1][out];inlet=(out+2)%4
 }
 return lit
}
export function turn(i,a,j){
 if(i===0){
  a[j]=(a[j]+1)%8
  if(j===0)a[1]=(a[1]+1)%8
  if(j===1)a[2]=(a[2]+7)%8
  return a.every(v=>v===0)
 }
 if(i===1){
  a[j]=(a[j]+1)%4
  return light(a).includes(8)&&edges(a,8).includes(1)
 }
 if(i===2){
  for(let k=0;k<9;k++)if(Math.abs(k%3-j%3)+Math.abs(Math.floor(k/3)-Math.floor(j/3))<=1)a[k]^=1
  return a.every(Boolean)
 }
 if(j!==melody[a.length])a.length=0
 else a.push(j)
 return a.length===melody.length
}
