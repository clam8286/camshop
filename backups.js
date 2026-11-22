import {getImage} from './storage.js';
import {makeZip,readZip} from './zip.js';
export function numericBackup(ledger){
  const copy=structuredClone(ledger);for(const p of copy.products)delete p.imageId;
  return {format:'camshop-pwa',version:1,includesPhotos:false,exportedAt:new Date().toISOString(),ledger:copy};
}
export async function fullBackup(ledger){
  const refs=[...new Set(ledger.products.map(p=>p.imageId).filter(Boolean))];
  const entries=[];
  for(const id of refs){const blob=await getImage(id);if(!blob)throw Error('Không tìm thấy một ảnh. Chưa tạo backup đầy đủ; hãy kiểm tra sản phẩm.');entries.push({name:`images/${id}.jpg`,data:new Uint8Array(await blob.arrayBuffer())});}
  entries.unshift({name:'ledger.json',data:new TextEncoder().encode(JSON.stringify({format:'camshop-pwa',version:1,includesPhotos:true,exportedAt:new Date().toISOString(),ledger}))});
  return makeZip(entries);
}
export async function importFullBackup(file){
  const entries=readZip(new Uint8Array(await file.arrayBuffer()));
  const json=entries.get('ledger.json');if(json.length>25000000)throw Error('Sổ trong ZIP vượt 25 MB.');
  const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(json));
  if(doc.format!=='camshop-pwa'||doc.version!==1||doc.includesPhotos!==true||!Array.isArray(doc.ledger?.products))throw Error('Không phải backup đầy đủ của CamShop.');
  const refs=new Set(doc.ledger.products.map(p=>p.imageId).filter(Boolean)),assets=[];
  if(entries.size!==refs.size+1)throw Error('Danh sách ảnh ZIP không khớp sổ.');
  for(const id of refs){
    const data=entries.get(`images/${id}.jpg`);
    if(!data||data.length<4||data.length>2000000||data[0]!==255||data[1]!==216||data[2]!==255)throw Error('Ảnh trong ZIP thiếu hoặc không hợp lệ.');
    const newID=crypto.randomUUID().toLowerCase();
    for(const p of doc.ledger.products)if(p.imageId===id)p.imageId=newID;
    assets.push({id:newID,blob:new Blob([data],{type:'image/jpeg'})});
  }
  return {ledger:doc.ledger,assets};
}
