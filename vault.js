import {accessConfig} from './access-config.js';
let key;
const bytes=hex=>Uint8Array.from(hex.match(/../g)||[],x=>parseInt(x,16));
const hex=a=>Array.from(new Uint8Array(a),b=>b.toString(16).padStart(2,'0')).join('');
export async function unlock(password){
 if(!crypto.subtle)throw Error('Cần HTTPS hoặc localhost để mở kho mã hóa.');
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes(accessConfig.salt),iterations:accessConfig.iterations,hash:'SHA-256'},material,256);
 const digest=hex(await crypto.subtle.digest('SHA-256',raw));
 if(digest!==accessConfig.verifier)throw Error('Mật khẩu không đúng.');
 key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
 new Uint8Array(raw).fill(0);return true;
}
export async function seal(value){
 if(!key)throw Error('Kho chưa được mở khóa.');
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(value)));
 return {encrypted:true,version:1,iv:hex(iv),ciphertext:hex(encrypted)};
}
export async function unseal(value){
 if(value===null)return null;
 if(!key)throw Error('Kho chưa được mở khóa.');
 if(!value?.encrypted)throw Error('Kho CamShop mới chỉ nhận dữ liệu mã hóa. Dùng Nhập JSON để chuyển sổ cũ.');
 try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(value.iv)},key,bytes(value.ciphertext))));}
 catch{throw Error('Không giải mã được dữ liệu. Giữ nguyên kho và bản sao lưu, không xóa dữ liệu trình duyệt.');}
}
export function waitForUnlock(){return new Promise(resolve=>{
 const form=document.querySelector('#unlock-form'),input=form.querySelector('input'),error=document.querySelector('#unlock-error'),button=form.querySelector('button');
 form.addEventListener('submit',async event=>{event.preventDefault();button.disabled=true;error.textContent='';
 try{await unlock(input.value);input.value='';document.body.classList.remove('locked');document.querySelector('#unlock-screen').hidden=true;resolve();}
 catch(e){error.textContent=e.message;input.value='';input.focus();await new Promise(r=>setTimeout(r,1000));}finally{button.disabled=false;}
 });
});}
