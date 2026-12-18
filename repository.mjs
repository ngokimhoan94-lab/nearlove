import {notice} from './dialogs.mjs'
import {createClient} from './supabase.mjs';export const projectUrl='https://lletzvzveneccghbeynr.supabase.co',publicKey='sb_publishable_ppbuYXBZk73xY20klnYVZw_rQimThl1';export const s=createClient(projectUrl,publicKey,{auth:{detectSessionInUrl:!new URL(location.href).searchParams.has('nlgoogle')}});
export {createClient}
export const groups = (name,args)=>s.rpc(name,args)
export function inappropriate(raw){
 const value=String(raw??'').normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\u2060\ufeff]/g,'')
 if(/(?:^|[^\p{L}\p{N}])(?:địt|đụ má|đụ mẹ|cặc|lồn|con đĩ|đồ khốn nạn|đồ chó|đồ súc vật|đéo|chó má)(?:$|[^\p{L}\p{N}])/u.test(value))return true
 const t=value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ')
 return /\b(?:casino online|ca do bong da|danh bac doi thuong|soi cau lo de|mua dam|ban dam|gai goi|chat sex|clip sex|gui ma otp|chuyen tien nhan thuong|gui (anh|clip) (nong|khoa than)|dich vu kich duc|moi gioi mai dam|gui anh sex|chuyen khoan nhan qua|cung cap ma otp|choi tai xiu an tien|dit me|dit con me|du ma may|du me may|dm may|dmm|dcm|dcmm|d m m|d c m|d i t m e|d m may|con di cho|do cho chet|may chet di|tao giet may|fuck you|f u c k you|suc vat may|do suc vat|thang cho chet|con cho chet|vai lon may)\b/.test(t)
}
export function allowed(text){
 if(!inappropriate(text))return true
 notice('Có từ ngữ xúc phạm hoặc nội dung không an toàn. Hãy sửa lại trước khi gửi.')
 return false
}
