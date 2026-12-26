import * as T from 'three'
import {board,questions,pattern} from './chapters.js'
import {preset,solveTime,solveFlowers,rotate,flower,trace,tiles} from './rules.mjs'
export const init=(k,wave=0)=>{
 const d={age:0,hints:0,hold:0}
 if(k in board)d.p=preset[board[k]].slice()
 if(k==='kingdom')d.step=0
 if(k==='night')Object.assign(d,{mode:'warn',wave,lines:[],lost:[],power:0,shock:0,ratio:1,hit:[],active:[]})
 if(k==='city')Object.assign(d,{era:1,pos:0})
 if(k==='freeze'||k==='old')d.freeze=true
 if(k==='cube')d.rot=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,Math.PI/2,0)).toArray()
 if(k==='layers')d.turn=[3,0]
 if(k==='chart')d.turn=[3,1,0]
 if(k==='water')Object.assign(d,{turn:[0,3],beds:[false,false,false]})
 if(k==='vine')Object.assign(d,{angle:2,growth:0})
 if(k==='script')d.blank=[]
 if(['sort','shore','send'].includes(k))Object.assign(d,{picked:[],sent:[],order:[]})
 if(k==='weave')Object.assign(d,{n:0,bound:[],more:false})
 return d
}
export const fresh=()=>({k:'kingdom',c:0,d:init('kingdom'),done:0,mem:[],visits:[],ends:[],log:[],sec:0})
export const turnCube=(rot,axis)=>new T.Quaternion().setFromAxisAngle(new T.Vector3(...{X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[axis]),Math.PI/2).multiply(new T.Quaternion(...rot)).normalize().toArray()
const upright=a=>Math.abs(a[3])>.9999
function cubeHint(a){
 const q=[[a,'']],seen=new Set()
 while(q.length){
  const [r,f]=q.shift()
  if(upright(r))return f
  const key=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion(...r)).elements.map(Math.round).join(',')
  if(seen.has(key))continue
  seen.add(key)
  for(const k of 'XYZ')q.push([turnCube(r,k),f||k])
 }
}
export function suggest(k,d){
 if(k==='city')return d.pos===0?(d.era?'era0':'cross'):d.pos===1?(d.era===2?'cross':'era2'):'cross'
 if(k==='clock'){
  let r=solveTime(d.p),i=r.findIndex(x=>x)
  return 'cell'+i+(r[i]<0?'r':'')
 }
 if(k==='beam'){
  const i=[8,12,13,9,2,6,7].find(i=>d.p[i]!==({8:2,12:0,13:3,9:1,2:2,6:0,7:1})[i])
  return 'cell'+i
 }
 if(k==='cube')return cubeHint(d.rot)
 if(k==='layers')return 'bend'+(d.turn[0]===1?1:0)
 if(k==='chart')return 'tower'+d.turn.findIndex((v,i)=>v!==[1,0,3][i])
 if(k==='water')return d.beds[0]&&!d.beds[2]?'sun':'canal'
 if(k==='bloom')return 'cell'+solveFlowers(d.p)[0]
 if(k==='vine')return d.grown?'walk':'turn'
 if(k==='shore')return d.picked.length===5?'remember':'soul'+pattern.find(i=>!d.picked.includes(i))
 if(k==='sort')return 'soul'+pattern[d.order.length]
 if(k==='send')return 'soul'+pattern[4-d.sent.length]
 if(k==='script')return 'wipe'+[0,1,2].find(i=>!d.blank.includes(i))
 return {loop:'ring',midnight:'dawn',freeze:'unfreeze',border:'push',wall:'open',oath:'erase',farewell:'release'}[k]
}
export const after={loop:'city',city:'clock',clock:'midnight',midnight:'prize',freeze:'midnight',cube:'beam',beam:'layers',layers:'chart',chart:'border',border:'prize',wall:'border',water:'bloom',bloom:'vine',vine:'script',script:'prize',oath:'script',shore:'sort',sort:'send',send:'farewell',farewell:'prize'}
export function puzzle(k,d,a){
 const i=Number(a.replace(/\D/g,''))
 if(k in board&&a.startsWith('cell')){
  let dir=a.endsWith('r')?-1:1
  if(k==='clock'){d.p=rotate(d.p,i,dir);return d.p.every(x=>x===0)}
  if(k==='bloom'){d.p=flower(d.p,i);return d.p.every(Boolean)}
  if('XP'.includes(tiles[i]))return false
  d.p[i]=(d.p[i]+dir+4)%4;return trace(d.p).done
 }
 if(k==='cube'&&['X','Y','Z'].includes(a)){d.rot=turnCube(d.rot,a);return upright(d.rot)}
 if(k==='chart'||k==='layers'){
  d.turn[i]=(d.turn[i]+1)%4
  return d.turn.every((v,j)=>v===(k==='chart'?[1,0,3]:[1,3])[j])
 }
 if(k==='water'){
  const j=a==='sun'?1:0
  d.turn[j]=(d.turn[j]+1)%4
  if(d.turn[0]===2)d.beds[0]=true
  if(d.turn[1]===2)d.beds[2]=true
  if(d.beds[0]&&d.beds[2]&&d.turn[0]===1)d.beds[1]=true
  return d.beds.every(Boolean)
 }
 if(k==='vine'&&a==='turn'){d.angle=(d.angle+1)%4;d.grown=d.angle===0;return false}
 if(k==='shore'&&a.startsWith('soul')){if(!d.picked.includes(i))d.picked.push(i);return false}
 if(k==='sort'||k==='send'){
  const arr=k==='sort'?d.order:d.sent
  if(pattern[k==='sort'?arr.length:4-arr.length]!==i)return 'wrong'
  arr.push(i);return arr.length===5
 }
 if(k==='script'&&a.startsWith('wipe')){if(!d.blank.includes(i))d.blank.push(i);return d.blank.length===3}
 if(k==='city'&&a.startsWith('era')){d.era=i;return false}
 if(k==='city'&&a==='cross'){
  if(d.pos===0&&d.era!==0||d.pos===1&&d.era!==2)return 'wrong'
  if(d.pos===2)return d.era===2?true:'wrong'
  d.pos++;return false
 }
 return a===suggest(k,d)
}
export function weave(d,from,to){
 const i=Number(from.slice(-1))
 if(d.n===0||d.n===5){
  if(!from.startsWith('item')||d.bound.includes(i)||to!==(d.n===0?'slot'+i:'soil'))return false
  d.bound.push(i)
  if(d.bound.length<4)return true
 }else{
  if(to!=='soil'||from!==(d.more?'arc':'item'+[0,1,0,2,3][d.n]))return false
  if((d.n===2||d.n===4)&&!d.more){d.more=true;return true}
 }
 d.more=false;d.bound=[];d.n++;return true
}
