import {notice} from './dialogs.mjs'
import {createClient} from './supabase.mjs';export const projectUrl='https://lletzvzveneccghbeynr.supabase.co',publicKey='sb_publishable_ppbuYXBZk73xY20klnYVZw_rQimThl1';export const s=createClient(projectUrl,publicKey,{auth:{detectSessionInUrl:!new URL(location.href).searchParams.has('nlgoogle')}});
export {createClient}
export const groups = (name,args)=>s.rpc(name,args)
export function allowed(text){
 const t=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ')
 if(/\b(casino online|ca do bong da|danh bac doi thuong|soi cau lo de|mua dam|ban dam|gai goi|chat sex|clip sex|gui ma otp|chuyen tien nhan thuong)\b/.test(t)){
 notice('Nội dung có dấu hiệu vi phạm quy tắc an toàn. Vui lòng sửa trước khi gửi.');return false
 }
 return true
}
