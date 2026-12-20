// The device remembers only skipped IDs and their deadlines, per account.
export const day = 24*60*60*1000
const prefix='nl-skip:'
export function skipHistory(){
 const memory=new Map()
 let timer
 function read(uid,now=Date.now()){
  const key=prefix+uid
  let entries=memory.get(key)||[]
  if(!memory.has(key)){
   try{entries=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
  }
  if(!Array.isArray(entries))entries=[]
  const active=new Map(entries.filter(row=>Array.isArray(row)&&typeof row[0]==='string'&&
    Number.isSafeInteger(row[1])&&row[1]>now&&row[1]<=now+day))
  if(active.size!==entries.length)write(key,active)
  return active
 }
 function write(key,active){
  const pairs=Array.from(active)
  try{
   if(pairs.length)localStorage.setItem(key,JSON.stringify(pairs))
   else localStorage.removeItem(key)
   memory.delete(key)
  }catch{memory.set(key,pairs)}
 }
 function sweep(){
  clearTimeout(timer)
  const keys=new Set(memory.keys())
  try{
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i)
    if(key?.startsWith(prefix))keys.add(key)
   }
  }catch{}
  let earliest=Infinity
  for(const key of keys){
   for(const time of read(key.slice(prefix.length)).values())earliest=Math.min(earliest,time)
  }
  if(Number.isFinite(earliest))timer=setTimeout(sweep,Math.max(50,earliest-Date.now()))
 }
 function skip(uid,id){
  const now=Date.now(),active=read(uid,now)
  active.set(id,now+day)
  write(prefix+uid,active)
  sweep()
 }
 sweep()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sweep()})
 return {read,skip}
}

// Randomize once per load, never while a card is being dragged.
export function rankDeck(rows,random=Math.random){
 return rows.map(card=>({
  card,photo:Number(/^data:image\/(jpeg|png|webp);base64,/.test(card.avatar||'')),
  fresh:Number(card.newcomer===true),rank:random()*(1+(card.score||0)/200)
 })).sort((a,b)=>b.photo-a.photo||b.fresh-a.fresh||b.rank-a.rank).map(r=>r.card)
}

export function waitHint(delay){
 const mins=Math.max(1,Math.ceil(delay/60000))
 const hours=Math.floor(mins/60),rest=mins%60
 const span=[hours&&hours+' giờ',rest&&rest+' phút'].filter(Boolean).join(' ')
 return 'Bạn đã xem hết hồ sơ phù hợp. Hồ sơ đã bỏ qua có thể xuất hiện lại sau '+span+'.'
}
