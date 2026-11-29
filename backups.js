import {getImage} from './storage.js';
import {makeZip,readZip} from './zip.js';
const refsFor = p => p.imageIds || (p.imageId ? [p.imageId] : []);
export function numericBackup(ledger,modifiedAt){
  const copy=structuredClone(ledger);for(const p of copy.products){delete p.imageId;delete p.imageIds;}
  return {format:'camshop-pwa',version:1,includesPhotos:false,modifiedAt,exportedAt:new Date().toISOString(),ledger:copy};
}
export async function fullBackup(ledger,modifiedAt){
  const refs=[...new Set(ledger.products.flatMap(refsFor))];
  const entries=[];
  for(const id of refs){const blob=await getImage(id);if(!blob)throw Error('Không tìm thấy một ảnh. Chưa tạo backup đầy đủ; hãy kiểm tra sản phẩm.');entries.push({name:`images/${id}.jpg`,data:new Uint8Array(await blob.arrayBuffer())});}
  entries.unshift({name:'ledger.json',data:new TextEncoder().encode(JSON.stringify({format:'camshop-pwa',version:1,includesPhotos:true,modifiedAt,exportedAt:new Date().toISOString(),ledger}))});
  return makeZip(entries);
}
export async function importFullBackup(file){
  const entries=readZip(new Uint8Array(await file.arrayBuffer()));
  const json=entries.get('ledger.json');if(!json)throw Error('ZIP thiếu ledger.json.');if(json.length>25000000)throw Error('Sổ trong ZIP vượt 25 MB.');
  const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(json));
  if(doc.format!=='camshop-pwa'||doc.version!==1||doc.includesPhotos!==true||!Array.isArray(doc.ledger?.products))throw Error('Không phải backup đầy đủ của CamShop.');
  const refs=new Set(doc.ledger.products.flatMap(refsFor)),assets=[],ids=new Map();
  if(entries.size!==refs.size+1)throw Error('Danh sách ảnh ZIP không khớp sổ.');
  for(const id of refs){
    const data=entries.get(`images/${id}.jpg`);
    if(!data||data.length<4||data.length>2000000||data[0]!==255||data[1]!==216||data[2]!==255)throw Error('Ảnh trong ZIP thiếu hoặc không hợp lệ.');
    const newID=crypto.randomUUID().toLowerCase();
    ids.set(id,newID);
    assets.push({id:newID,blob:new Blob([data],{type:'image/jpeg'})});
  }
  for (const p of doc.ledger.products) {
    if (p.imageId) p.imageId = ids.get(p.imageId);
    if (p.imageIds) p.imageIds = p.imageIds.map(id => ids.get(id));
  }
  return {ledger:doc.ledger,assets,modifiedAt:doc.modifiedAt || null};
}
