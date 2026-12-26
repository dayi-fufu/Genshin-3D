export const names=['时之执政','空之执政','生之执政','死之执政']
export const colors=['#ffca68','#65e5ff','#9dffb0','#dfabff']
export const patterns=[[1,1,0],[0,1,-1],[0,0,1]]
export const preset=[
 [5,7,5],
 // Enter row 3 from W. The portals at (1,2) and (3,3) share direction.
 [1,0,3,3,0,0,1,0,2,3,0,2,2,2,0,2],
 [0,0,0,0,1,1,1,0,1],
 []
]
export function flower(state,i){
 return state.map((v,k)=>Math.abs(k%3-i%3)+Math.abs(Math.floor(k/3)-Math.floor(i/3))<=1?1-v:v)
}
export function rotate(p,i,dir){return p.map((v,k)=>(v+patterns[i][k]*dir+8)%8)}
// 0,1,2,3 = N,E,S,W. L bends start at N-E. I starts vertical. P continues at its twin.
export const tiles='LPLLXXLILLPLLLLI'
export function ports(p,i){
 const n=p[i]
 return tiles[i]==='X'?[]:tiles[i]==='P'?[0,1,2,3]:[n,(n+(tiles[i]==='I'?2:1))%4]
}
export function trace(p){
 let i=8,d=1,steps=[],seen=new Set()
 while(true){
   const from=(d+2)%4,key=4*i+d
   if(seen.has(key))break
   seen.add(key)
   const ends=ports(p,i)
   if(!ends.includes(from))break
   if(tiles[i]==='P'){
     steps.push({i,from,to:-1})
     i=11-i
     steps.push({i,from:-1,to:d})
   }else{
     d=ends[1-ends.indexOf(from)]
     steps.push({i,from,to:d})
   }
   if(i===7&&d===1)return {steps,done:true}
   if((i%4===0&&d===3)||(i%4===3&&d===1))break
   i+=[-4,1,4,-1][d]
   if(i<0||i>=16)break
 }
 return {steps,done:false}
}
export function solveFlowers(p){
 for(let mask=0;mask<512;mask++){
   let a=p,actions=[]
   for(let i=0;i<9;i++)if(mask>>i&1){a=flower(a,i);actions.push(i)}
   if(a.every(Boolean))return actions
 }
}
export function solveTime(p){
 const n=v=>(v+36)%8-4
 const outer=n(-p[0]),middle=n(-p[1]-outer),inner=n(-p[2]+middle)
 return [outer,middle,inner]
}
