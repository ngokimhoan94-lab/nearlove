const trays=[
 ['Vui nhộn','🤣 😹 🤪 🥴 🤭 🫣 🫠 🙃 🤓 🥸 🤡 😏 😜 🤯 🤔 🤤 😴 🫡 🤩 😆 🫨 🤫 🥳 👻'.split(' ')],
 ['Thả thính','🥰 😘 😍 🥹 🫶 ❤️ 🧡 🩷 💘 💞 💖 💌 😚 😻 🙈 🥺 🌹 🧸 💐 🍓 🍫 💋 😉 🤗'.split(' ')],
 ['Thú cưng','🐣 🐥 🐹 🐰 🐼 🦊 🐶 🐱 🦦 🦥 🦄 🐸 🦋 🐯 🙊 😼 😿 🐨 🐷 🦖 🐳 🐧 🐝 🦆'.split(' ')],
 ['Cảm xúc','😂 😊 😅 😭 🥲 😤 🥶 😎 🥵 🤨 😱 🤧 😡 😢 👋 👍 👏 🙏 ✨ 🔥 🎉 💯 ☕ 🍿'.split(' ')],
 ['Mặt xinh',['(˶ᵔ ᵕ ᵔ˶)','(づ｡◕‿‿◕｡)づ','ʕ•ᴥ•ʔ','(≧▽≦)','(⁄ ⁄•⁄ω⁄•⁄ ⁄)','(=^･ω･^=)','(っ˘з(˘⌣˘ )','(๑˃ᴗ˂)ﻭ','(｡•́︿•̀｡)','♡(˃͈ દ ˂͈ ༶ )','(ง •̀_•́)ง','( ˘ ³˘)♥']]
]
const css=document.createElement('style')
css.textContent=`
#nlTools{display:block;padding:4px 10px;flex:none}
#nlTools #nlEmoji,.nlFaceButton{display:inline-flex;align-items:center;gap:6px;width:auto!important;min-height:35px!important;background:var(--soft)!important;border:1px solid var(--line)!important;color:var(--ink)!important;border-radius:22px!important;padding:5px 12px!important;margin:0;font-weight:600;font-size:13px!important;box-shadow:none}
.nlFaces{background:var(--surface);color:var(--ink);margin:5px 0;border:1px solid var(--line);border-radius:20px;padding:8px;box-shadow:0 6px 20px #3015090b}
.nlFaces .faceTabs{display:flex;overflow:auto;gap:3px;scrollbar-width:none}
.nlFaces .faceGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(40px,1fr));max-height:min(184px,28dvh);overflow-y:auto;overscroll-behavior:contain;margin-top:6px}
.nlFaces .faceGrid.letters{grid-template-columns:repeat(2,minmax(0,1fr))}
:is(#nlTools,#gRoom) .nlFaces button{min-width:0!important;padding:0!important;border:0!important;border-radius:12px!important;box-shadow:none!important;color:var(--ink)!important;background:transparent!important;margin:0!important;letter-spacing:0!important;touch-action:manipulation}
:is(#nlTools,#gRoom) .faceGrid button{font-size:25px!important;min-height:43px!important;width:100%!important}
:is(#nlTools,#gRoom) .faceTabs button{font-size:13px!important;padding:6px 10px!important;white-space:nowrap;flex:none;width:auto!important;min-height:34px!important}
:is(#nlTools,#gRoom) .faceGrid.letters button{font-size:15px!important}
:is(#nlTools,#gRoom) .nlFaces button:is([aria-pressed=true],:active){background:var(--soft)!important}
`
document.head.append(css)
export function attachFaces(button,input){
 button.type='button';button.classList.add('nlFaceButton');button.textContent='😸 Emoji'
 const panel=document.createElement('div'),tabs=document.createElement('div'),grid=document.createElement('div')
 panel.className='nlFaces';panel.id=button.id+'Panel';tabs.className='faceTabs';grid.className='faceGrid'
 panel.append(tabs,grid);button.after(panel);button.setAttribute('aria-controls',panel.id)
 const toggle=open=>{panel.hidden=!open;button.setAttribute('aria-expanded',String(open))}
 toggle(false)
 function add(parent,text,action){
  const b=document.createElement('button')
  b.type='button';b.textContent=text;b.onclick=action;parent.append(b)
 }
 function select(i){
  Array.from(tabs.children).forEach((t,n)=>t.setAttribute('aria-pressed',String(n===i)))
  grid.classList.toggle('letters',i===4);grid.replaceChildren()
  for(const emoji of trays[i][1])add(grid,emoji,()=>{
   const start=input.selectionStart,end=input.selectionEnd
   if(input.maxLength>=0&&input.value.length-end+start+emoji.length>input.maxLength)return
   input.setRangeText(emoji,start,end,'end');input.dispatchEvent(new Event('input',{bubbles:true}))
   toggle(false);input.focus({preventScroll:true})
  })
  grid.scrollTop=0
 }
 trays.forEach(([name],i)=>add(tabs,name,()=>select(i)))
 button.onclick=()=>{if(!grid.childElementCount)select(0);if(panel.hidden)input.blur();toggle(panel.hidden)}
 input.addEventListener('focus',()=>toggle(false))
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();toggle(false);button.focus()}})
 button.closest('dialog')?.addEventListener('close',()=>toggle(false))
}
