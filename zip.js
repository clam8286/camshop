// Portable ZIP (stored entries), with CRC and strict limits. No remote library.
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const LIMIT=100000000;
export function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let n=0;n<8;n++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function safeName(name){if(!/^(ledger\.json|images\/[a-z0-9-]{1,80}\.jpg)$/.test(name))throw Error('Tên tệp ZIP không hợp lệ.');}
function header(size){const bytes=new Uint8Array(size);return {bytes,view:new DataView(bytes.buffer)};}
export function makeZip(entries){
  if(entries.length>10001)throw Error('Quá nhiều ảnh trong backup.');
  const parts=[],central=[];let offset=0,centralSize=0;const seen=new Set();
  for(const {name,data} of entries){safeName(name);if(seen.has(name))throw Error('Tệp ZIP trùng.');seen.add(name);const n=enc.encode(name),crc=crc32(data),local=header(30+n.length),v=local.view;
    v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);local.bytes.set(n,30);
    const h=header(46+n.length),d=h.view;d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);h.bytes.set(n,46);
    parts.push(local.bytes,data);central.push(h.bytes);offset+=local.bytes.length+data.length;centralSize+=h.bytes.length;
    if(offset+centralSize>LIMIT)throw Error('Backup vượt 100 MB. Hãy giảm số ảnh hoặc dung lượng ảnh.');
  }
  const end=header(22),v=end.view;v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);
  return new Blob([...parts,...central,end.bytes],{type:'application/zip'});
}
export function readZip(bytes){
  if(bytes.length>LIMIT||bytes.length<22)throw Error('ZIP không hợp lệ hoặc vượt 100 MB.');
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=bytes.length-22;
  const u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true);
  if(u32(end)!==0x06054b50||u16(end+4)||u16(end+6)||u16(end+20)||u16(end+8)!==u16(end+10))throw Error('Chọn ZIP gốc do CamShop xuất, không nén lại.');
  const count=u16(end+10),start=u32(end+16);if(count>10001||start+u32(end+12)!==end)throw Error('Cấu trúc ZIP không hợp lệ.');
  const result=new Map();let pos=start,lastEnd=0;
  for(let i=0;i<count;i++){
    if(pos+46>end||u32(pos)!==0x02014b50)throw Error('ZIP bị hỏng.');
    const size=u32(pos+24),length=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),offset=u32(pos+42),crc=u32(pos+16),flags=u16(pos+8);
    if(u16(pos+10)!==0||flags!==0x800||u32(pos+20)!==size)throw Error('Chỉ hỗ trợ ZIP nguyên bản do CamShop tạo.');
    const next=pos+46+length+extra+comment;if(next>end)throw Error('ZIP bị cắt.');
    const name=dec.decode(bytes.subarray(pos+46,pos+46+length));safeName(name);if(result.has(name))throw Error('Tên tệp ZIP bị trùng.');
    if(offset!==lastEnd||offset+30>start||u32(offset)!==0x04034b50||u16(offset+6)!==flags||u16(offset+8)||u32(offset+14)!==crc||u32(offset+18)!==size||u32(offset+22)!==size||u16(offset+26)!==length)throw Error('Nội dung ZIP không khớp.');
    const begin=offset+30+length+u16(offset+28),finish=begin+size;
    if(finish>start||dec.decode(bytes.subarray(offset+30,offset+30+length))!==name)throw Error('ZIP không khớp tên/kích thước.');
    const data=bytes.slice(begin,finish);if(crc32(data)!==crc)throw Error('ZIP bị hỏng (CRC). Sổ hiện tại được giữ nguyên.');result.set(name,data);lastEnd=finish;pos=next;
  }
  if(pos!==end||lastEnd!==start||!result.has('ledger.json'))throw Error('Thiếu sổ hoặc cấu trúc ZIP không hợp lệ.');
  return result;
}
