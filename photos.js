import {getImage} from './storage.js';
const cache=new Map();
const jobs=new Map();
export function photoMarkup(product,large=false){
  const id=product?.imageId;
  // IDs are validated by the domain; still escape at the HTML boundary.
  const safe=String(id||'').replace(/[^a-z0-9-]/g,'');
  return `<span class="product-photo ${large?'large':''}">${safe?`<img data-photo="${safe}" alt="Ảnh sản phẩm" loading="lazy" decoding="async">`:'<span aria-label="Chưa có ảnh">＋</span>'}</span>`;
}
export async function hydratePhotos(root=document){
  await Promise.all([...root.querySelectorAll('img[data-photo]')].map(async img=>{
    const id=img.dataset.photo;
    try{
      if(!cache.has(id)){
        if(!jobs.has(id))jobs.set(id,getImage(id).then(blob=>{if(blob)cache.set(id,URL.createObjectURL(blob));}).finally(()=>jobs.delete(id)));
        await jobs.get(id);
      }
      if(img.isConnected&&cache.has(id))img.src=cache.get(id);
    }catch{img.alt='Không đọc được ảnh';}
  }));
}
export function clearPhotoCache(){for(const url of cache.values())URL.revokeObjectURL(url);cache.clear();}
export async function preparePhoto(file){
  if(!file||file.size>20000000)throw Error('Chọn ảnh tối đa 20 MB.');
  if(!['image/jpeg','image/png','image/webp','image/heic','image/heif',''].includes(file.type))throw Error('Chọn ảnh JPEG, PNG hoặc WebP.');
  const url=URL.createObjectURL(file),image=new Image();
  try{
    image.src=url;
    try{await image.decode();}catch{throw Error('Không đọc được ảnh. Nếu là HEIC, hãy xuất/chọn bản JPEG rồi thử lại.');}
    if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>80000000)throw Error('Ảnh quá lớn. Hãy chọn bản nhỏ hơn.');
    const scale=Math.min(1,1280/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
    let blob;for(const quality of [.82,.68,.52]){blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',quality));if(blob&&blob.size<=350000)break;}
    if(!blob||blob.size>2000000)throw Error('Không thể thu nhỏ ảnh. Hãy chọn ảnh khác.');
    return {id:crypto.randomUUID().toLowerCase(),blob};
  }finally{URL.revokeObjectURL(url);}
}
