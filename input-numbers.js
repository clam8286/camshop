// Purchase inputs use Vietnamese grouping. Persist only canonical decimal strings.
export function readNumberInput(value,{incomplete=false}={}){
  const text=String(value??'').trim().replace(/[\s\u00a0\u202f]/g,'');
  if(!text)throw Error('Nhập số tiền.');
  let canonical;
  if(text.includes(',')){
    if(!/^\d+(?:\.\d{3})*(?:,\d*)$/.test(text))throw Error('Nhập số hợp lệ; dùng dấu phẩy cho phần lẻ.');
    canonical=text.replace(/\./g,'').replace(',','.');
  }else if(/^\d{1,3}(?:\.\d{3})+$/.test(text))canonical=text.replace(/\./g,'');
  else if(/^\d+(?:\.\d*)?$/.test(text))canonical=text;
  else throw Error('Nhập số hợp lệ; ví dụ 3.151.000 hoặc 160,5.');
  if(canonical.length>180)throw Error('Số tiền quá dài.');
  if(!incomplete&&canonical.endsWith('.'))throw Error('Điền phần lẻ hoặc bỏ dấu phẩy cuối số.');
  return canonical.replace(/^0+(?=\d)/,'');
}
export function groupNumber(value){
  const [whole,frac]=String(value??'').split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(frac!==undefined?','+frac:'');
}
export function formatInputField(field,event={}){
  if(!field.value)return;
  const at=field.selectionStart??field.value.length;
  let text=field.value;
  // On a normal keystroke, existing dots came from our own grouping. A new
  // decimal-key dot is converted to a comma before stripping grouping dots.
  const bulk=event.inputType==='insertFromPaste'||event.inputType==='insertReplacementText'||(event.data?.length>1);
  if(!bulk&&event.data==='.'&&event.inputType==='insertText')text=text.slice(0,at-1)+','+text.slice(at);
  const digitsBefore=text.slice(0,at).replace(/\./g,'').length;
  if(!bulk)text=text.replace(/\./g,'');
  try{
    const next=groupNumber(readNumberInput(text,{incomplete:true}));
    field.value=next;let position=0,count=0;
    while(position<next.length&&count<digitsBefore){if(next[position]!=='.')count++;position++;}
    field.setSelectionRange(position,position);
  }catch{/* Keep invalid input visible, so review can explain it without changing its meaning. */}
}
const digits=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function three(n,full=false){
  const h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10,out=[];
  if(h||full)out.push(digits[h],'trăm');
  if(t>1)out.push(digits[t],'mươi');else if(t===1)out.push('mười');else if(u&&(h||full))out.push('lẻ');
  if(u)out.push(u===1&&t>1?'mốt':u===5&&t>0?'lăm':digits[u]);return out.join(' ');
}
export function amountWords(value,currency='VND'){
  const canonical=String(value),[whole,fraction]=canonical.split('.');
  if(!/^\d+$/.test(whole))return '';
  if(whole.length>15)return groupNumber(canonical)+' '+(currency==='VND'?'đồng':'yên');
  let n=BigInt(whole);const groups=[];do{groups.push(Number(n%1000n));n/=1000n;}while(n);
  const scales=['','nghìn','triệu','tỷ','nghìn tỷ'],words=[];
  for(let i=groups.length-1;i>=0;i--)if(groups[i])words.push(three(groups[i],words.length>0&&groups[i]<100),scales[i]);
  let text=words.filter(Boolean).join(' ')||'không';if(fraction)text+=' phẩy '+[...fraction].map(d=>digits[Number(d)]).join(' ');
  return text[0].toUpperCase()+text.slice(1)+' '+(currency==='VND'?'đồng':'yên');
}
