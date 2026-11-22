import {dec,add,sub,mul,div,cmp,sum,abs,rawDecimal} from './decimal.js';
export {dec,add,sub,mul,div,cmp,sum,formatJPY} from './decimal.js';
export const ACCOUNTS=['ゆうちょ','PayPay','VietinBank','MB Bank'];
const collections=['products','purchases','lots','orders','refunds','cash','wages'];
const moneyKeys=new Set(['price','lineTotal','fx','totalCost','freightJPY','freightOriginal','freightFX','unitPrice','unitCost','shippingCost','shippingCharged','amount','hours','rate','allowance','light','plus','wageRate','sideTarget','wageTarget','insuranceTarget']);
const labels={products:'Sản phẩm',purchases:'Phiếu nhập',orders:'Đơn bán',refunds:'Phiếu hoàn',cash:'Dòng tiền',wages:'Lương'};
const clone=x=>JSON.parse(JSON.stringify(x));
const must=(ok,message)=>{if(!ok)throw Error(message);};
const dateMS=x=>{const n=Date.parse(x);must(typeof x==='string'&&Number.isFinite(n),'Ngày không hợp lệ.');return n;};
const canonical=x=>typeof x==='string'?x.toLowerCase():x;
export function uuid(){return globalThis.crypto.randomUUID().toLowerCase();}
export function tokyoYear(date){return new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',year:'numeric'}).format(new Date(date));}
export function emptyLedger(){return {schemaVersion:1,products:[],purchases:[],lots:[],orders:[],refunds:[],cash:[],wages:[],settings:{light:'430',plus:'600',wageRate:'1300',sideTarget:'200000',wageTarget:'1010000',insuranceTarget:'1300000',recognized:{}},history:[]};}
export function suggestSKU(state,model,color='',size='',excludeID){
  const part=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'D').toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,28);
  const base=[model,color,size].map(part).filter(Boolean).join('-')||'SP';let sku=base,i=2;
  const used=new Set(state.products.filter(p=>p.id!==excludeID).map(p=>p.sku.toUpperCase()));while(used.has(sku))sku=base+'-'+i++;return sku;
}
export const productName=(s,id)=>s.products.find(p=>p.id===id)?.name||'Sản phẩm';
export const lineOriginalTotal=l=>l.priceMode==='total'?dec(l.lineTotal):mul(l.price,l.quantity);
export const lineBaseJPY=l=>l.currency==='VND'?div(lineOriginalTotal(l),l.fx):lineOriginalTotal(l);
export function purchaseDefaults(s){
  const latest=s.purchases.at(-1),line=latest?.lines?.[0],saved=s.settings.importDefaults;
  return saved||{currency:line?.currency||'VND',fx:line?.currency==='VND'?line.fx:'160',note:latest?.note||''};
}
export function monthly(s,year){
  const data=Array.from({length:12},()=>({revenue:'0',profit:'0',imports:'0'}));
  const bucket=date=>Number(tokyoYear(date))===Number(year)?data[Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'numeric'}).format(new Date(date)))-1]:null;
  for(const o of s.orders){const m=bucket(o.date);if(m){m.revenue=add(m.revenue,orderTotal(o));m.profit=add(m.profit,sub(sub(orderTotal(o),orderCOGS(o)),o.shippingCost));}}
  for(const r of s.refunds){const m=bucket(r.date);if(!m)continue;m.revenue=sub(m.revenue,r.amount);m.profit=sub(m.profit,r.amount);if(r.restock){const l=s.orders.find(o=>o.id===r.orderID)?.lines.find(l=>l.id===r.lineID);if(l)m.profit=add(m.profit,mul(l.unitCost,r.quantity));}}
  for(const l of s.lots){const m=bucket(l.date);if(m)m.imports=add(m.imports,l.totalCost);}return data;
}
export const wageTotal=w=>add(mul(w.hours,w.rate),w.allowance);
export const cashJPY=c=>c.currency==='VND'?div(c.amount,c.fx):dec(c.amount);
export const orderTotal=o=>sum([o.shippingCharged,...o.lines.map(l=>mul(l.unitPrice,l.quantity))]);
export const orderCOGS=o=>sum(o.lines.map(l=>mul(l.unitCost,l.quantity)));
export const refunded=(s,lineID)=>s.refunds.filter(r=>r.lineID===lineID).reduce((n,r)=>n+r.quantity,0);
export const paid=(s,o)=>sum(s.cash.filter(c=>c.orderID===o.id).map(c=>c.kind==='Thu đơn'?cashJPY(c):c.kind==='Hoàn tiền'?sub('0',cashJPY(c)):'0'));
export const netDue=(s,o)=>sub(orderTotal(o),sum(s.refunds.filter(r=>r.orderID===o.id).map(r=>r.amount)));
export function available(s,lotID,atISO){const at=atISO===undefined?Infinity:dateMS(atISO);const lot=s.lots.find(l=>l.id===lotID);if(!lot||dateMS(lot.date)>at)return 0;
  const sold=s.orders.filter(o=>dateMS(o.date)<=at).flatMap(o=>o.lines).filter(l=>l.lotID===lotID).reduce((n,l)=>n+l.quantity,0);
  const returned=s.refunds.filter(r=>r.restock&&dateMS(r.date)<=at).reduce((n,r)=>{const l=s.orders.find(o=>o.id===r.orderID)?.lines.find(l=>l.id===r.lineID);return n+(l?.lotID===lotID?r.quantity:0);},0);return lot.quantity-sold+returned;
}
function normalizeRecord(r){return normalize(clone(r));}
function normalize(x,key=''){
  if(x===null||x===undefined)return x;
  if(Array.isArray(x))return x.map(v=>normalize(v));
  if(typeof x==='object'){const out={};for(const [k,v]of Object.entries(x))out[k]=normalize(v,k);return out;}
  if(moneyKeys.has(key))return rawDecimal(x);
  if(key==='id'||key==='reference'||key.endsWith('ID'))return canonical(String(x));
  if(key==='quantity'||key==='schemaVersion'){must((typeof x==='number'&&Number.isSafeInteger(x))||(typeof x==='string'&&/^-?\d+$/.test(x)),'Số lượng/phiên bản phải là số nguyên.');const n=Number(x);must(Number.isSafeInteger(n),'Số nguyên vượt giới hạn.');return n;}
  if(key==='date'){if(typeof x==='number'||(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(String(x)))){const date=new Date((Number(x)+978307200)*1000);must(Number.isFinite(date.getTime()),'Ngày Swift không hợp lệ.');return date.toISOString();}dateMS(x);return new Date(x).toISOString();}
  return x;
}
function normalizeState(input){let s=normalize(clone(input));for(const c of collections)must(Array.isArray(s[c]),'Thiếu danh sách '+c+'.');s.history=s.history??[];must(Array.isArray(s.history),'Lịch sử không hợp lệ.');must(s.settings&&typeof s.settings==='object','Thiếu cài đặt.');s.settings.recognized??={};for(const k of Object.keys(s.settings.recognized))s.settings.recognized[k]=rawDecimal(s.settings.recognized[k]);return s;}
function same(a,b,tolerance='0.000001'){return cmp(abs(sub(a,b)),tolerance)<=0;}
function le(a,b){return cmp(a,b)<=0||same(a,b);}
function stable(value){if(Array.isArray(value))return value.map(stable);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));return value;}
function integer(n){return Number.isSafeInteger(n)&&n>0&&n<=1000000;}
function unique(items,label){const ids=items.map(x=>x.id);must(ids.every(x=>typeof x==='string'&&x.length>0)&&new Set(ids).size===ids.length,label+' có mã trùng hoặc thiếu.');}
function positive(x,zero=false){return cmp(x,'0')>=(zero?0:1);}
function validatePurchase(s,p){dateMS(p.date);must(Array.isArray(p.lines)&&p.lines.length>0&&['Số lượng','Giá trị'].includes(p.allocation)&&positive(p.freightJPY,true),'Phiếu nhập cần mặt hàng và phí hợp lệ.');unique(p.lines,'Dòng nhập');for(const l of p.lines)must(s.products.some(p=>p.id===l.productID)&&integer(l.quantity)&&positive(l.price,true)&&positive(l.fx)&&['VND','JPY'].includes(l.currency),'Kiểm tra sản phẩm, số lượng, giá và tỷ giá nhập.');
  for(const l of p.lines){must(l.priceMode===undefined||['unit','total'].includes(l.priceMode),'Cách nhập giá không hợp lệ.');if(l.priceMode==='total')must(positive(l.lineTotal,true)&&same(l.price,div(l.lineTotal,l.quantity)),'Tổng tiền và đơn giá dòng nhập không khớp.');}
  const values=[p.freightOriginal,p.freightCurrency,p.freightFX];if(values.some(v=>v!==undefined&&v!==null)){must(values.every(v=>v!==undefined&&v!==null),'Thiếu đơn vị/tỷ giá của phí nhập.');must(positive(p.freightOriginal,true)&&positive(p.freightFX)&&['JPY','VND'].includes(p.freightCurrency),'Phí nhập không hợp lệ.');must(same(p.freightJPY,p.freightCurrency==='VND'?div(p.freightOriginal,p.freightFX):p.freightOriginal),'Phí nhập quy đổi không khớp.');}
  must(p.allocation!=='Giá trị'||positive(sum(p.lines.map(lineBaseJPY)))||cmp(p.freightJPY,'0')===0,'Giá trị hàng phải lớn hơn 0 để phân bổ phí.');
}
export function purchaseLots(s,raw){const p=normalizeRecord(raw);validatePurchase(s,p);const bases=p.lines.map(lineBaseJPY),base=sum(bases),units=p.lines.reduce((n,l)=>n+l.quantity,0);let used='0';
  const old=s.purchases.find(x=>x.id===p.id);const oldLots=s.lots.filter(l=>l.purchaseID===p.id);const ids=new Map((old?.lines||[]).map((l,i)=>[l.id,oldLots[i]?.id]));
  return p.lines.map((l,i)=>{const share=i===p.lines.length-1?sub(p.freightJPY,used):p.allocation==='Số lượng'?div(mul(p.freightJPY,l.quantity),units):cmp(base,'0')===0?'0':div(mul(p.freightJPY,bases[i]),base);used=add(used,share);return {id:ids.get(l.id)||uuid(),productID:l.productID,purchaseID:p.id,date:p.date,quantity:l.quantity,totalCost:add(bases[i],share)};});
}
export function validate(input){const s=input;must(s&&s.schemaVersion===1,'Chỉ hỗ trợ dữ liệu schema phiên bản 1.');for(const c of collections){must(Array.isArray(s[c]),'Thiếu '+c);unique(s[c],labels[c]||'Lô hàng');}must(Array.isArray(s.history??[]),'Lịch sử không hợp lệ.');unique(s.history||[],'Lịch sử');for(const h of s.history||[])dateMS(h.date);
  unique(s.orders.flatMap(o=>o.lines||[]),'Dòng bán');const skus=s.products.map(p=>(p.sku||'').trim().toLowerCase());must(new Set(skus).size===skus.length&&s.products.every(p=>typeof p.name==='string'&&p.name.trim()&&typeof p.sku==='string'&&p.sku.trim()),'Tên sản phẩm/SKU trống hoặc trùng.');
  for(const p of s.products){for(const k of ['modelName','color','size'])must(p[k]===undefined||(typeof p[k]==='string'&&p[k].length<=200),'Tên mẫu/màu/kích cỡ không hợp lệ.');must(p.imageId===undefined||(typeof p.imageId==='string'&&/^[a-z0-9-]{1,80}$/.test(p.imageId)),'Mã ảnh không hợp lệ.');}
  const settings=s.settings;must(settings&&settings.recognized&&typeof settings.recognized==='object','Thiếu cài đặt.');for(const k of ['light','plus'])must(positive(settings[k],true),'Giá gửi không hợp lệ.');for(const k of ['wageRate','sideTarget','wageTarget','insuranceTarget'])must(positive(settings[k]),'Mục tiêu/mức lương phải lớn hơn 0.');for(const v of Object.values(settings.recognized))must(positive(v,true),'Thu nhập Meitec không hợp lệ.');
  if(settings.importDefaults){const d=settings.importDefaults;must(['VND','JPY'].includes(d.currency)&&positive(d.fx)&&typeof d.note==='string','Mặc định nhập hàng không hợp lệ.');}
  must(s.lots.length===s.purchases.reduce((n,p)=>n+(p.lines?.length||0),0),'Số lô nhập không khớp.');for(const p of s.purchases){const expected=purchaseLots(s,p),actual=s.lots.filter(l=>l.purchaseID===p.id);must(actual.length===expected.length,'Thiếu lô của phiếu nhập.');for(let i=0;i<expected.length;i++){const a=actual[i],e=expected[i];must(a.productID===e.productID&&dateMS(a.date)===dateMS(e.date)&&a.quantity===e.quantity&&positive(a.totalCost,true)&&same(a.totalCost,e.totalCost),'Giá vốn lô không khớp phiếu nhập.');}}
  for(const o of s.orders){dateMS(o.date);must(o.lines?.length>0&&[null,undefined,'Chờ gửi','Đã gửi','Hoàn tất'].includes(o.fulfillment)&&positive(o.shippingCost,true)&&positive(o.shippingCharged,true)&&ACCOUNTS.includes(o.method),'Đơn bán không hợp lệ.');must(new Set(o.lines.map(l=>l.lotID)).size===o.lines.length,'Mỗi lô chỉ xuất hiện một lần trong đơn.');for(const l of o.lines){const lot=s.lots.find(x=>x.id===l.lotID);must(lot&&dateMS(lot.date)<=dateMS(o.date)&&integer(l.quantity)&&positive(l.unitPrice,true)&&positive(l.unitCost,true)&&same(l.unitCost,div(lot.totalCost,lot.quantity)),'Dòng bán hoặc giá vốn không hợp lệ.');}must(le(sum(s.refunds.filter(r=>r.orderID===o.id).map(r=>r.amount)),orderTotal(o)),'Hoàn vượt giá trị đơn.');}
  for(const r of s.refunds){dateMS(r.date);const o=s.orders.find(o=>o.id===r.orderID),line=o?.lines.find(l=>l.id===r.lineID);must(o&&line&&dateMS(r.date)>=dateMS(o.date)&&integer(r.quantity)&&typeof r.restock==='boolean'&&positive(r.amount,true)&&refunded(s,r.lineID)<=line.quantity,'Phiếu hoàn sai ngày/số lượng/giá trị.');}
  const times=[...s.orders.map(o=>o.date),...s.refunds.map(r=>r.date)];for(const l of s.lots)must(times.every(d=>available(s,l.id,d)>=0),'Thay đổi làm âm tồn kho trong lịch sử; hàng hoàn có thể đã bán tiếp.');
  for(const c of s.cash){dateMS(c.date);must(positive(c.amount)&&positive(c.fx)&&ACCOUNTS.includes(c.account)&&['JPY','VND'].includes(c.currency),'Dòng tiền không hợp lệ.');if(c.kind==='Chuyển nội bộ')must(c.orderID==null&&ACCOUNTS.includes(c.destination)&&c.destination!==c.account,'Chọn hai tài khoản khác nhau cho chuyển nội bộ.');else{const o=s.orders.find(o=>o.id===c.orderID);must(['Thu đơn','Hoàn tiền'].includes(c.kind)&&o&&dateMS(c.date)>=dateMS(o.date),'Dòng tiền thiếu đơn hoặc ngày trước đơn.');}}
  for(const o of s.orders){const entries=s.cash.filter(c=>c.orderID===o.id);for(const event of entries){const prior=entries.filter(c=>dateMS(c.date)<=dateMS(event.date)),receipts=sum(prior.filter(c=>c.kind==='Thu đơn').map(cashJPY)),payouts=sum(prior.filter(c=>c.kind==='Hoàn tiền').map(cashJPY)),credits=sum(s.refunds.filter(r=>r.orderID===o.id&&dateMS(r.date)<=dateMS(event.date)).map(r=>r.amount));must(le(payouts,credits)&&le(payouts,receipts),'Chi hoàn vượt tiền đã thu hoặc chứng từ hoàn tại ngày giao dịch.');if(event.kind==='Thu đơn'){const earlierCredits=sum(s.refunds.filter(r=>r.orderID===o.id&&dateMS(r.date)<dateMS(event.date)).map(r=>r.amount));must(le(sub(receipts,payouts),sub(orderTotal(o),earlierCredits)),'Thu vượt số tiền phải thu tại ngày giao dịch.');}}}
  for(const w of s.wages){dateMS(w.date);must(positive(w.hours,true)&&positive(w.rate)&&positive(w.allowance,true)&&positive(wageTotal(w)),'Giờ làm/mức lương/phụ cấp không hợp lệ.');}return true;
}
function record(s,r){const n=normalizeRecord(r);n.id=n.id||uuid();return n;}
function audit(s,action,collection,id){s.history=[...(s.history||[]),{id:uuid(),date:new Date().toISOString(),action,entity:labels[collection]||'Toàn bộ sổ',reference:id}].slice(-1000);}
function transact(s,action,collection,id,body){const next=clone(s);body(next);validate(next);audit(next,action,collection,id);return next;}
function replaceOrAppend(s,c,r){const i=s[c].findIndex(x=>x.id===r.id);if(i<0)s[c].push(r);else s[c][i]=r;}
export function saveProduct(s,raw){const p=record(s,raw);p.name=String(p.name||'').trim();p.sku=String(p.sku||'').trim();return transact(s,s.products.some(x=>x.id===p.id)?'Sửa':'Thêm','products',p.id,n=>replaceOrAppend(n,'products',p));}
export function savePurchase(s,raw){const p=record(s,raw);p.lines=(p.lines||[]).map(l=>({...l,id:l.id||uuid()}));p.note??='';return transact(s,s.purchases.some(x=>x.id===p.id)?'Sửa':'Thêm','purchases',p.id,n=>{const lots=n.lots.filter(l=>l.purchaseID===p.id),ids=new Set(lots.map(l=>l.id));must(!n.orders.flatMap(o=>o.lines).some(l=>ids.has(l.lotID)),'Phiếu nhập đã có hàng bán. Xử lý đơn liên quan trước khi sửa.');const fresh=purchaseLots(n,p);n.lots=n.lots.filter(l=>l.purchaseID!==p.id);n.lots.push(...fresh);replaceOrAppend(n,'purchases',p);});}
export function saveOrder(s,raw){const o=record(s,raw);o.lines=(o.lines||[]).map(l=>({...l,id:l.id||uuid()}));o.tracking??='';o.customer=String(o.customer||'').trim();must(o.customer,'Nhập tên khách hoặc mã đơn.');o.fulfillment??='Chờ gửi';return transact(s,s.orders.some(x=>x.id===o.id)?'Sửa':'Thêm','orders',o.id,n=>{const existing=n.orders.find(x=>x.id===o.id);if(existing&&(n.cash.some(c=>c.orderID===o.id)||n.refunds.some(r=>r.orderID===o.id))){const old=clone(existing),updated=clone(o);for(const k of ['tracking','fulfillment']){delete old[k];delete updated[k];}must(JSON.stringify(stable(old))===JSON.stringify(stable(updated)),'Đơn đã có thanh toán/hoàn. Chỉ cập nhật mã và trạng thái gửi, hoặc xử lý chứng từ liên quan trước.');}replaceOrAppend(n,'orders',o);});}
export function saveRefund(s,raw){const r=record(s,raw);return transact(s,s.refunds.some(x=>x.id===r.id)?'Sửa':'Thêm','refunds',r.id,n=>replaceOrAppend(n,'refunds',r));}
export function saveCash(s,raw){const c=record(s,raw);c.destination??='';c.note??='';c.orderID??=null;return transact(s,s.cash.some(x=>x.id===c.id)?'Sửa':'Thêm','cash',c.id,n=>replaceOrAppend(n,'cash',c));}
export function saveWage(s,raw){const w=record(s,raw);w.note??='';return transact(s,s.wages.some(x=>x.id===w.id)?'Sửa':'Thêm','wages',w.id,n=>replaceOrAppend(n,'wages',w));}
export function removeRecord(s,collection,id){must(Object.hasOwn(labels,collection),'Không thể xóa trực tiếp loại dữ liệu này.');id=canonical(id);return transact(s,'Xóa',collection,id,n=>{must(n[collection].some(x=>x.id===id),'Không tìm thấy bản ghi.');if(collection==='products')must(!n.lots.some(l=>l.productID===id)&&!n.purchases.flatMap(p=>p.lines).some(l=>l.productID===id),'Sản phẩm đã có phiếu nhập; xử lý phiếu liên quan trước.');if(collection==='purchases'){const lotIDs=new Set(n.lots.filter(l=>l.purchaseID===id).map(l=>l.id));must(!n.orders.flatMap(o=>o.lines).some(l=>lotIDs.has(l.lotID)),'Phiếu nhập có lô đã bán; xử lý đơn liên quan trước.');n.lots=n.lots.filter(l=>l.purchaseID!==id);}if(collection==='orders')must(!n.cash.some(c=>c.orderID===id)&&!n.refunds.some(r=>r.orderID===id),'Đơn có thanh toán/hoàn; xử lý chứng từ liên quan trước.');n[collection]=n[collection].filter(x=>x.id!==id);});}
export function resetLedger(s,keepingCatalog=false){const n=emptyLedger();if(keepingCatalog){n.products=clone(s.products);n.settings=clone(s.settings);}audit(n,keepingCatalog?'Xóa giao dịch thử':'Về trạng thái ban đầu','reset',uuid());validate(n);return n;}
export function annual(s,year){must(Number.isInteger(Number(year))&&Number(year)>=1&&Number(year)<=9998,'Năm không hợp lệ.');year=String(year);const orders=s.orders.filter(o=>tokyoYear(o.date)===year);let revenue=sum(orders.map(orderTotal)),cogs=sum(orders.map(orderCOGS));const shipping=sum(orders.map(o=>o.shippingCost));for(const r of s.refunds.filter(r=>tokyoYear(r.date)===year)){revenue=sub(revenue,r.amount);if(r.restock){const l=s.orders.find(o=>o.id===r.orderID)?.lines.find(l=>l.id===r.lineID);if(l)cogs=sub(cogs,mul(l.unitCost,r.quantity));}}
  const start=new Date(`${year.padStart(4,'0')}-01-01T00:00:00+09:00`).getTime(),end=new Date(`${String(Number(year)+1).padStart(4,'0')}-01-01T00:00:00+09:00`).getTime();const stock=at=>sum(s.lots.map(l=>mul(available(s,l.id,new Date(at).toISOString()),div(l.totalCost,l.quantity))));return {revenue,cogs,shipping,wages:sum(s.wages.filter(w=>tokyoYear(w.date)===year).map(wageTotal)),openingStock:stock(start-1),closingStock:stock(end-1),imports:sum(s.lots.filter(l=>tokyoYear(l.date)===year).map(l=>l.totalCost)),profit:sub(sub(revenue,cogs),shipping)};
}
// Preserve JSON numeric token text on import; native JSON.parse would round Decimal values.
function parseLossless(text){let out='',i=0;while(i<text.length){if(text[i]==='"'){const start=i++;while(i<text.length){if(text[i]==='\\'){i+=2;continue;}if(text[i++]==='"')break;}out+=text.slice(start,i);}else if(text[i]==='-'||/\d/.test(text[i])){const m=/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));must(m,'JSON không hợp lệ.');out+=JSON.stringify(m[0]);i+=m[0].length;}else out+=text[i++];}return JSON.parse(out);}
export function fromSwiftJSON(raw){const parsed=typeof raw==='string'?parseLossless(raw):clone(raw);const s=normalizeState(parsed);validate(s);return s;}
export function toSwiftJSON(s){validate(s);function walk(x,key=''){if(x==null)return x;if(Array.isArray(x))return x.map(v=>walk(v));if(typeof x==='object'){const o={};for(const[k,v]of Object.entries(x))o[k]=walk(v,k);return o;}if(key==='date')return (dateMS(x)/1000)-978307200;if(moneyKeys.has(key))return rawDecimal(x);return x;}return walk(s);}
export function exportSwiftJSONString(s){const value=toSwiftJSON(s);function stringify(x,key=''){if(x===null)return 'null';if(Array.isArray(x))return '['+x.map(v=>stringify(v)).join(',')+']';if(typeof x==='object')return '{'+Object.entries(x).filter(([,v])=>v!==undefined).map(([k,v])=>JSON.stringify(k)+':'+stringify(v,k)).join(',')+'}';if(moneyKeys.has(key))return rawDecimal(x);if(key==='recognized')return JSON.stringify(x);return JSON.stringify(x);} // recognized values are also Decimal, keyed by year.
  const recognized=value.settings.recognized;value.settings.recognized={};const text=stringify(value);const exact='{'+Object.entries(recognized).map(([k,v])=>JSON.stringify(k)+':'+rawDecimal(v)).join(',')+'}';return text.replace('"recognized":{}','"recognized":'+exact);
}
