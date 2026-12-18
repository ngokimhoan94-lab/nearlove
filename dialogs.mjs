const style=document.createElement('style')
style.textContent=`
dialog.nlPrompt {
 --paper:#fffaf5;--title:#321f18;--sub:#715b50;--tint:#f7e9de;--rim:#c3754533;--copper:#9c421e;--light:#ffba783d;
 box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(calc(100vw - 36px),360px);max-width:none;max-height:90vh;max-height:90dvh;
 padding:0;border-radius:30px;border:1px solid var(--rim);color:var(--title);
 background:radial-gradient(ellipse 80% 58% at 50% 0%,var(--light),transparent),var(--paper);
 box-shadow:0 24px 72px #1e0c0940,inset 0 1px #ffffff25;
 font:16px/1.5 system-ui,sans-serif;text-align:center;overflow:auto;overscroll-behavior:contain
}
.nlPrompt::backdrop{background:rgba(20,12,10,.56);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}
dialog.nlPrompt.night{color-scheme:dark;--paper:#282220;--title:#fff6ef;--sub:#d1c1b5;--tint:#3b312e;--rim:#ecc6ac30;--copper:#ffc49c;--light:#ea85472b}
.nlPrompt form{display:block;margin:0;padding:26px 22px 22px}
.nlPrompt .emblem{display:grid;place-items:center;width:68px;height:68px;margin:2px auto 20px;border-radius:50%;color:#fff9ee;
 background:linear-gradient(145deg,#ffbc79,#de6e45 58%,#a93826);box-shadow:inset 0 1px 2px #fff9,0 0 0 6px var(--rim),0 8px 22px #ab522139}
.nlPrompt.danger .emblem{background:linear-gradient(145deg,#ff977f,#bd3140)}
.nlPrompt .emblem svg{width:34px;height:34px;display:block}
.nlPrompt h2{font:700 22px/1.3 system-ui;letter-spacing:-.55px;color:var(--title);margin:0}
.nlPrompt p{margin:10px auto 0;color:var(--sub);font:400 15px/1.55 system-ui;max-width:30ch;overflow-wrap:anywhere}
.nlPrompt .actions{display:flex;gap:10px;margin-top:23px}
.nlPrompt .actions button{flex:1 1 auto;min-width:0;width:auto;margin:0;min-height:48px;padding:11px 12px;border:none;box-shadow:none;
 border-radius:16px;font:650 15px/1.3 system-ui;letter-spacing:0;background:var(--tint);color:var(--title);touch-action:manipulation}
.nlPrompt .actions .accept,#nlSafetyOverlay .nlSheetPrimary{flex-grow:2;background:linear-gradient(115deg,#b94d23,#a33515)!important;color:white!important;box-shadow:0 6px 16px #a43b192b,inset 0 1px #ffffff40}
.nlPrompt.night .actions .accept,body.nl4dark #nlSafetyOverlay .nlSheetPrimary{background:linear-gradient(115deg,#ffce9e,#f49a72)!important;color:#3b1b11!important}
.nlPrompt.danger .actions .accept{background:#b62f3e!important;color:white!important}
.nlPrompt .actions button:active{transform:scale(.97)}
.nlPrompt input{margin:18px 0 0;padding:13px 12px;background:var(--tint);border:1px solid var(--rim);color:var(--title);font:16px/1.4 system-ui;border-radius:14px;width:100%;box-sizing:border-box}
dialog.nlPrompt,dialog.nlPrompt :is(form,button,input):focus{outline:none!important;-webkit-tap-highlight-color:transparent}
dialog.nlPrompt.keyboard .actions button:focus,dialog.nlPrompt input:focus{box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--copper)!important}
@media(forced-colors:active){dialog.nlPrompt :focus{outline:2px solid Highlight!important}}
#nlSafetyOverlay{background:#180e0a85;backdrop-filter:blur(6px)}
#nlSafetyOverlay .nlSheet{background:var(--surface);color:var(--ink);border-radius:28px 28px 0 0;border:1px solid var(--line)}
#nlSafetyOverlay .nlSheetNote,#nlSafetyOverlay small{color:var(--muted)}
#nlSafetyOverlay .nlSheetRow,#nlSafetyOverlay .nlSheetCancel,#nlSafetyOverlay .nlSheetHead button{background:var(--bg)!important;color:var(--ink)!important;box-shadow:none}
#nlSafetyOverlay .nlSheetHead button{min-height:34px}
#nlSafetyOverlay .nlReasons label{border-color:var(--line)}
@media(prefers-reduced-motion:no-preference){
 dialog.nlPrompt[open]{animation:nlRise .23s cubic-bezier(.18,.8,.28,1) both}
 @keyframes nlRise{from{transform:translateY(13px) scale(.96);opacity:0}to{transform:none;opacity:1}}
}
`
document.head.append(style)
const icons={
 mic:'M9 6a3 3 0 1 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v3M9 21h6',
 camera:'M3 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15 10l6-4v12l-6-4',
 bin:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 heart:'M12 21C0 13 1 6 6 4c2-.8 4 0 6 2 2-2 4-2.8 6-2 5 2 6 9-6 17Z',
 group:'M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M4 20v-1a7.5 5 0 0 1 15 0v1M20 7v5m-2.5-2.5h5',
 shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM9 12l2 2 4-5',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.1'
}
let count=0
function panel(message,mode,initial){
 const text=String(message)
 const input=mode==='entry',copy=input&&!!initial,notice=mode==='notice'
 let title='Xác nhận',body=text,icon='shield',ok='Xác nhận',cancel='Hủy',danger=false
 if(notice){title='Thông báo';icon='info';ok='Đã hiểu'}
 else if(input){
  title=copy?'Chia sẻ NearLove':text.startsWith('Tên nhóm')?'Tạo nhóm':'Báo cáo tin nhắn'
  body=copy?'Chọn và sao chép liên kết bên dưới.':text
  icon=copy?'heart':title==='Tạo nhóm'?'group':'shield'
  ok=copy?'Xong':title==='Tạo nhóm'?'Tạo nhóm':'Gửi báo cáo'
 }else if(text.includes('ghi tin nhắn thoại')){
  title='Ghi tin nhắn thoại';icon='mic';ok='Bắt đầu ghi';cancel='Để sau'
  body='Cho phép NearLove dùng micrô để ghi tối đa 60 giây. Bạn có thể nghe lại trước khi gửi.'
 }else if(text.startsWith('Bật camera')||text.startsWith('Bật micrô')){
  const video=text.startsWith('Bật camera')
  title=video?'Cuộc gọi video':'Cuộc gọi thoại';icon=video?'camera':'mic';ok=video?'Bật camera và mic':'Bật micrô'
 }else if(/^(Xóa|Gỡ|Hủy kết|Rời nhóm)/.test(text)){
  danger=true;icon=text.includes('thích')?'heart':text.startsWith('Xóa')?'bin':'group'
  title=text.startsWith('Xóa vĩnh viễn tài khoản')?'Xóa tài khoản?':text.startsWith('Xóa vĩnh viễn')?'Dọn video?':text
  if(title===text)body=text.includes('thích')?'Lượt thích của bạn sẽ được gỡ khỏi hồ sơ này.':text.startsWith('Xóa ảnh')?'Ảnh này sẽ được gỡ khỏi album.':'Hãy xác nhận lựa chọn của bạn.'
  ok=text.startsWith('Xóa')?'Xóa':text.startsWith('Gỡ')?'Gỡ':text.startsWith('Rời')?'Rời nhóm':'Hủy kết bạn'
  cancel='Quay lại'
 }else if(text.startsWith('Thêm ')){title='Mời vào nhóm';icon='group';ok='Thêm vào nhóm'}
 const id='nlQuestion'+(++count),d=document.createElement('dialog')
 d.className='nlPrompt'
 d.classList.toggle('night',document.body.classList.contains('nl4dark')||(!document.getElementById('auth')&&matchMedia('(prefers-color-scheme: dark)').matches))
 d.classList.toggle('danger',danger)
 d.setAttribute('aria-labelledby',id);d.setAttribute('aria-describedby',id+'Note')
 d.innerHTML=`<form><div class="emblem" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[icon]}"/></svg></div><h2 id="${id}"></h2><p id="${id}Note"></p><div class="actions"><button type="button"></button><button type="submit" class="accept"></button></div></form>`
 const q=s=>d.querySelector(s),back=q('button')
 q('h2').textContent=title;q('p').textContent=body
 q('.accept').textContent=ok;back.textContent=cancel
 if(notice||copy)back.remove()
 const field=document.createElement('input')
 if(input){
  field.value=initial;field.readOnly=copy;field.required=true;field.maxLength=copy?2048:title==='Tạo nhóm'?60:500
  field.setAttribute('aria-label',body);field.autofocus=true;q('.actions').before(field)
 }
 return new Promise(resolve=>{
  function done(yes){
   if(!d.open)return
   d.close();d.remove()
   resolve(input?(yes?field.value:null):yes)
  }
  back.onclick=()=>done(false)
  d.oncancel=e=>{e.preventDefault();done(false)}
  d.onclick=e=>{if(e.target===d)done(false)}
  q('form').onsubmit=e=>{e.preventDefault();done(true)}
  d.addEventListener('keydown',e=>{if(e.key==='Tab')d.classList.add('keyboard')})
  d.addEventListener('pointerdown',()=>d.classList.remove('keyboard'))
  if(!input){q('form').tabIndex=-1;q('form').setAttribute('autofocus','')}
  document.body.append(d);d.showModal()
  if(copy)field.select()
 })
}
export const ask=message=>panel(message,'ask')
export const notice=message=>panel(message,'notice')
export const entry=(message,initial='')=>panel(message,'entry',initial)
