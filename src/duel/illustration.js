import {powerSheets} from './powers.mjs'
// Row-major layout in the repainted FFmpeg atlases. The water mage is a
// portrait, not card 30 (the first divine). Keep these namespaces distinct.
export const sheets={
 citizens:[0,1,2,4,5,16,17,18,19],
 relics:[3,6,7,8,9,11,20,21,22],
 shades:[12,13,14,15],
 abyss:[23,24,25,26,27,28,29,'mage',10],
 gods0:[30,31,32,33],
 gods1:[34,35,36,37],
 life0:[38,39,40,41,42,43,44,45,46],
 life1:[47,48,49,50,51,52,53,54,55],
 life2:[56,57,58,59,60,61,62,63,64],
 life3:[65,66,67,68],
 life4:[69,70,71,72],
 ...powerSheets
}
export const atlasKeys=Object.keys(sheets).map(name=>'card'+name)
const lookup=new Map()
for(const [name,ids] of Object.entries(sheets)){
 const n=Math.sqrt(ids.length)
 ids.forEach((id,i)=>lookup.set(id,{key:'card'+name,n,col:i%n,row:Math.floor(i/n)}))
}
export function portraitTile(id){
 const tile=lookup.get(id)
 if(!tile)throw Error('未配置卡面 '+id)
 return tile
}
export const rivalPortrait=id=>id===30?'mage':id
export function illustration(ctx,id,images,inset=0){
 const {key,n,col,row}=portraitTile(id),image=images[key]
 const size=image.width/n
 // A small inset prevents linear filtering from picking up adjacent tiles.
 ctx.drawImage(image,col*size+2,row*size+2,size-4,size-4,inset,inset,400-inset*2,400-inset*2)
}
