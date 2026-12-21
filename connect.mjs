const invite='https://ngokimhoan94-lab.github.io/nearlove/?signup=1&v=12.3.2'
const android=location.hostname==='appassets.androidplatform.net'
const $=id=>document.getElementById(id)
const prompts=[
 'Ở Hải Phòng, quán nào khiến bạn muốn quay lại lần nữa?',
 'Nếu có một ngày rảnh hoàn toàn, bạn sẽ làm gì đầu tiên?',
 'Bài hát nào khiến bạn bất giác hát theo?',
 'Hẹn đầu tiên, bạn thích đi dạo hay ngồi cà phê?',
 'Bạn có món ăn nào thích đến mức ăn ba ngày liền vẫn vui không?',
 'Nếu được chọn một nơi để ngắm hoàng hôn, bạn sẽ chọn đâu?',
 'Dạo này điều nhỏ xíu nào làm bạn vui nhất?',
 'Bạn muốn thử một sở thích mới nào trong năm nay?',
 'Bạn thuộc nhóm lên kế hoạch kỹ hay cứ đi rồi tính?',
 'Nếu dẫn mình đi ăn sáng, bạn sẽ chọn món gì?',
 'Bạn thích một buổi sáng ở biển hay một tối nghe nhạc live?',
 'Có bộ phim nào bạn xem lại nhiều lần mà vẫn thích không?',
 'Nếu có thể học ngay một kỹ năng, bạn muốn học gì?',
 'Món nào bạn nấu tự tin nhất?',
 'Một buổi tối lý tưởng của bạn diễn ra thế nào?',
 'Bạn thích chụp cảnh hay thích làm người trong ảnh?',
 'Bạn có tài lẻ nào mà ít ai biết không?',
 'Mùa nào ở Hải Phòng khiến bạn thấy dễ chịu nhất?',
 'Điều gì khiến bạn bật cười ngay cả khi đang mệt?',
 'Bạn có tin vào cảm giác hợp nhau từ lần nói chuyện đầu tiên không?',
 'Bạn hay nghe gì khi đi đường?',
 'Nếu được quay lại một chuyến đi, bạn sẽ đi đâu?',
 'Nếu lập một nhóm đi chơi cuối tuần, bạn sẽ rủ mọi người làm gì?',
 'Bạn thích được tặng một món quà bất ngờ hay một chuyến đi?',
 'Một món ăn bạn rất muốn mình thử là gì?',
 'Những ngày mưa bạn thường thích làm gì?',
 'Gần đây bạn thấy tự hào nhất về chuyện gì?',
 'Nếu có thể nuôi một con vật, bạn sẽ chọn con gì?',
 'Bạn thường gọi đồ uống gì khi vào một quán mới?',
 'Có điều gì bạn muốn thử nhưng vẫn đang chờ người đi cùng không?',
 'Nếu được tự chọn nhạc cho buổi hẹn đầu, bạn sẽ mở bài nào?'
]
export function dayQuestion(time=Date.now()){
 return prompts[Math.floor((time+7*3600000)/86400000)%prompts.length]
}
export function connectTools(s,getUser){
 const promptDialog=$('questionDialog'),shareDialog=$('inviteDialog')
 let question='',likesSeq=0,completion=null
 function openInvite(){
  $('inviteUrl').value=invite
  $('inviteStatus').textContent=''
  shareDialog.showModal()
 }
 $('inviteFriends').onclick=openInvite
 $('inviteClose').onclick=()=>shareDialog.close()
 $('inviteUrl').onclick=e=>e.target.select()
 const shareStatus=t=>{$('inviteStatus').textContent=t}
 async function copyLink(){
  try{
   await navigator.clipboard.writeText(invite)
   shareStatus('Đã sao chép. Bạn có thể dán link vào Zalo.')
  }catch{
   const f=$('inviteUrl');f.focus();f.select();f.setSelectionRange(0,invite.length)
   let ok=false
   try{ok=document.execCommand('copy')}catch{}
   shareStatus(ok?'Đã sao chép link mời.':'Nhấn giữ đường dẫn rồi chọn Sao chép.')
  }
 }
 $('inviteCopy').onclick=copyLink
 $('inviteSend').onclick=async()=>{
  shareStatus('')
  if(android){
   try{
    const status=window.prompt('NL_SHARE_INVITE')
    if(status==='ok')return
   }catch{}
  }
  if(navigator.share){
   try{
    await navigator.share({title:'NearLove',text:'Cùng mình kết bạn trên NearLove nhé! Dành cho người từ 18 tuổi.',url:invite})
    return
   }catch(e){if(e.name==='AbortError')return}
  }
  await copyLink()
 }
 $('dailyButton').onclick=()=>{
  question=dayQuestion()
  $('dailyPrompt').textContent=question
  const field=$('privateText')
  $('questionUse').textContent=field.value.trim()?'Thêm vào bản nháp':'Đưa vào tin nhắn'
  $('draftNote').textContent='Bạn có thể sửa câu hỏi trước khi gửi.'
  promptDialog.showModal()
 }
 $('questionClose').onclick=()=>promptDialog.close()
 $('questionUse').onclick=()=>{
  const field=$('privateText')
  if(!$('privateChat').open){promptDialog.close();return}
  const next=field.value+(field.value&&!/\s$/.test(field.value)?' ':'')+question
  if(next.length>field.maxLength){$('draftNote').textContent='Bản nháp quá dài. Hãy rút ngắn trước khi thêm.';return}
  promptDialog.close()
  field.value=next;field.focus();field.setSelectionRange(next.length,next.length)
 }
 $('privateChat').addEventListener('close',()=>promptDialog.close())
 const isCurrent=id=>id&&id===getUser()?.id
 const pauseKey=id=>'nl-remind-profile:'+id
 function renderReminder(){
  const box=$('profileReminder')
  box.hidden=true
  if(!completion||!isCurrent(completion.id))return
  const {id,items}=completion
  const missing=items.filter(x=>!x.done)
  if(!missing.length)return
  try{if(Number(localStorage.getItem(pauseKey(id)))>Date.now())return}catch{}
  $('profileProgress').value=4-missing.length
  $('profileScore').textContent=(4-missing.length)+'/4'
  $('profileHint').textContent='Gợi ý thêm '+missing.map(x=>x.name).join(', ')+'.'
  $('finishProfile').onclick=()=>{
   const panel=$('prefEdit');panel.open=true
   panel.scrollIntoView({block:'start'})
   const field=$(missing[0].key)
   field.focus({preventScroll:true});field.scrollIntoView({block:'center'})
  }
  box.hidden=false
 }
 $('pauseProfile').onclick=()=>{
  const uid=getUser()?.id
  if(uid)try{localStorage.setItem(pauseKey(uid),String(Date.now()+7*86400000))}catch{}
  $('profileReminder').hidden=true
 }
 function profile(id,photo,bio,interests){
  if(!isCurrent(id))return
  completion={id,items:[
   {name:'ảnh đại diện',key:'photo',done:!!photo},
   {name:'sở thích',key:'interests',done:!!interests?.trim()},
   {name:'vài dòng giới thiệu',key:'bio',done:!!bio?.trim()}
  ]}
  renderReminder()
 }
 async function likes(){
  const uid=getUser()?.id,seq=++likesSeq
  if(!uid)return
  const line=$('receivedLikes')
  try{
   const {data,error}=await s.rpc('nl_my_like_count')
   if(!isCurrent(uid)||seq!==likesSeq)return
   if(error||!Number.isSafeInteger(data)||data<0)throw Error()
   line.textContent=data.toLocaleString('vi-VN')+' người thích bạn'
  }catch{
   if(isCurrent(uid)&&seq===likesSeq)line.textContent='Chưa tải được lượt thích'
  }
 }
 function reset(){
  likesSeq++;completion=null;$('profileReminder').hidden=true
  $('receivedLikes').textContent='Đang tải lượt thích…'
  shareDialog.close();promptDialog.close()
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!$('profile').hidden&&getUser()){likes();renderReminder()}
 })
 return {likes,profile,reset,openInvite}
}

export async function growthStats(s,parent,status,current){
 const available=()=>status.isConnected&&current()
 try{
  const {data,error}=await s.rpc('nl_admin_growth')
  if(!available())return
  if(error||!data||!Number.isSafeInteger(data.accounts))throw Error()
  const time=new Date(data.as_of).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
  status.textContent='Cập nhật lúc '+time+' · Giờ Việt Nam'
  const box=document.createElement('div');box.className='insights'
  for(const [title,fields] of [
   ['Thành viên',[['accounts','Tài khoản'],['confirmed','Đã xác nhận email'],['today','Đăng ký hôm nay'],['week','Đăng ký 7 ngày qua'],['active','Hoạt động trong 24 giờ'],['profiles','Đã tạo hồ sơ']]],
   ['Hồ sơ',[['visible','Đang hiển thị'],['photos','Có ảnh đại diện'],['complete','Đủ 4 mục']]],
   ['Kết nối và an toàn',[['likes','Lượt thích hiện có'],['pairs','Cặp thích nhau'],['reports','Báo cáo chờ xử lý'],['locked','Đang bị khóa']]]
  ]){
   const header=document.createElement('h4');header.textContent=title;box.append(header)
   const grid=document.createElement('div')
   for(const [key,label] of fields){
    const cell=document.createElement('div'),value=document.createElement('strong'),caption=document.createElement('span')
    value.textContent=Number.isSafeInteger(data[key])?data[key].toLocaleString('vi-VN'):'—'
    caption.textContent=label;cell.append(value,caption);grid.append(cell)
   }
   box.append(grid)
  }
  const info=document.createElement('small')
  info.textContent='4 mục gồm thông tin cơ bản, ảnh đại diện, sở thích và giới thiệu. Lượt thích tính từng chiều. Mỗi cặp thích nhau tính một lần.'
  box.append(info)
  const refresh=document.createElement('button');refresh.type='button';refresh.textContent='Làm mới thống kê'
  refresh.onclick=()=>{box.remove();status.textContent='Đang tải…';growthStats(s,parent,status,current)}
  box.append(refresh);parent.append(box)
 }catch{if(available())status.textContent='Chưa xem được thống kê. Hãy kiểm tra quyền quản trị và thử lại.'}
}
