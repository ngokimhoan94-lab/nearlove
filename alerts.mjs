const vapid='BDaKWwT6AZ16PtfbFmMcrMvZAbCLWw2a1TcDviayOCfq_CB6dojraxwziJwAPmzBNe7xcAKksVzltdagxJjdjKM'
const applicationServerKey=Uint8Array.from(atob(vapid.replace(/_/g,'/').replace(/-/g,'+')),x=>x.charCodeAt(0))
const deviceKey='nl.alerts.device',owner='nl.alerts.account'
const apk=location.hostname==='appassets.androidplatform.net'&&/NearLoveAlerts20/.test(navigator.userAgent)
const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches
const web=!!(navigator.serviceWorker&&window.PushManager&&window.Notification)
const timeout=(p,ms=14000)=>new Promise((ok,no)=>{
 const t=setTimeout(()=>no(Error('timeout')),ms)
 p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})
})
function device(){
 let id=localStorage.getItem(deviceKey)
 if(!/^[a-f0-9]{64}$/.test(id)){
  id=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
  localStorage.setItem(deviceKey,id)
 }
 return id
}
function nativePermission(){
 return new Promise((resolve,reject)=>{
  const done=e=>{clearTimeout(timer);window.removeEventListener('nlPermission',done);resolve(e.detail)}
  const timer=setTimeout(()=>{window.removeEventListener('nlPermission',done);reject(Error('timeout'))},60000)
  window.addEventListener('nlPermission',done)
  if(prompt('NL_NOTIFICATIONS')!=='ok')done({detail:false})
 })
}
export function setupAlerts(s,getUser,openMessages){
 const box=document.getElementById('prefAlerts')
 box.insertAdjacentHTML('beforeend',`<div class="alertPrefs">
 <h3>Thông báo khi rời ứng dụng</h3>
 <p class="description"></p>
 <p class="alertState" role="status"></p>
 <button type="button" class="alertToggle">Bật thông báo</button>
 <button type="button" class="alertSettings" hidden>Mở cài đặt thông báo</button>
 </div>`)
 const find=c=>box.querySelector(c),state=find('.alertState'),btn=find('.alertToggle'),settings=find('.alertSettings')
 const install=apple&&!installed
 const hint=install?'Trong Safari, nhấn Chia sẻ → Thêm vào MH chính. Sau đó mở NearLove bằng biểu tượng vừa thêm. Cần iOS 16.4 trở lên.':!web&&!apk?'Trình duyệt chưa hỗ trợ. Hãy dùng Chrome hoặc cập nhật iOS và mở từ Màn hình chính.':''
 find('.description').textContent=hint||(apk?'Báo tin riêng và tin nhóm. Android kiểm tra theo đợt, khoảng 15 phút hoặc lâu hơn khi tiết kiệm pin. Không hoạt động khi bị buộc dừng.':'Nhận tin riêng, tin nhóm và cuộc gọi đến ngay cả khi đã đóng NearLove.')+(hint?'':' Thông báo ẩn tên và nội dung.')
 let active=false,busy=false
 function show(enabled,note=''){
  active=enabled;btn.hidden=!!hint&&!enabled
  btn.textContent=enabled?'Tắt trên thiết bị này':'Bật thông báo'
  btn.classList.toggle('softAction',enabled)
  state.textContent=note||(enabled?'Đã bật trên thiết bị này':hint?'':'Đang tắt')
  state.dataset.on=String(enabled)
 }
 async function rpc(action,sub=null){
  const r=await timeout(s.rpc('nl_device_alerts',{p_device:device(),p_action:action,p_sub:sub}))
  if(r.error||typeof r.data!=='boolean')throw Error('server')
  return r.data
 }
 function granted(){return apk?prompt('NL_NOTIFICATION_STATUS')==='on':web&&Notification.permission==='granted'}
 async function check(){
  if(busy||!getUser()||!box.open)return
  const uid=getUser().id
  if(localStorage.getItem(owner)!==uid){show(false);return}
  busy=btn.disabled=true
  try{
   const on=await rpc('status')
   if(getUser()?.id!==uid)return
   const ok=on&&granted()&&(apk||!!await (await timeout(navigator.serviceWorker.ready)).pushManager.getSubscription())
   show(!!ok,on&&!ok?'Hãy cấp lại quyền thông báo và bật lại.':'')
   settings.hidden=!(apk&&on&&!ok)
  }catch{show(active,'Chưa kiểm tra được trạng thái. Hãy thử lại.')}
  finally{busy=btn.disabled=false}
 }
 async function localOff(){
  localStorage.removeItem(owner)
  if(apk){prompt('NL_ALERT_OFF');return}
  if(web)try{
   const r=await navigator.serviceWorker.getRegistration()
   if(!r)return
   await (await r.pushManager.getSubscription())?.unsubscribe()
   for(const n of await r.getNotifications())n.close()
  }catch{}
 }
 settings.onclick=()=>prompt('NL_APP_SETTINGS')
 btn.onclick=async()=>{
  const uid=getUser()?.id
  if(!uid||busy)return
  busy=btn.disabled=true;settings.hidden=true
  try{
   if(active){
    await rpc('off');await localOff();show(false);return
   }
   const allowed=apk?await nativePermission():await Notification.requestPermission()==='granted'
   if(!allowed){
    settings.hidden=!apk
    show(false,'Chưa có quyền. Vào Cài đặt → Thông báo → NearLove để cho phép.')
    return
   }
   state.textContent='Đang kết nối thiết bị…'
   let sub=null
   if(!apk){
    const reg=await timeout(navigator.serviceWorker.ready)
    sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey})
   }
   if(getUser()?.id!==uid)return
   if(!await rpc(apk?'android':'web',sub?.toJSON()))throw Error('register')
   if(apk&&prompt('NL_ALERT_ON_'+device())!=='ok'){await rpc('off');throw Error('job')}
   localStorage.setItem(owner,uid);show(true)
  }catch{show(active,'Chưa cập nhật được. Hãy kiểm tra mạng và thử lại.')}
  finally{busy=btn.disabled=false}
 }
 box.addEventListener('toggle',check)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='nl-messages'&&getUser())openMessages()})
 show(false)
 return async()=>{
  if(localStorage.getItem(owner)===getUser()?.id){
   try{await timeout(rpc('off'),3000)}catch{}
   await localOff()
  }
 }
}
