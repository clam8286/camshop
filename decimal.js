// Money uses signed BigInt fixed point with 18 decimal places. No binary floats.
const SCALE=10n**18n;
function rounded(n,d){ if(d===0n)throw Error('Không thể chia cho 0.');const neg=(n<0n)!==(d<0n);n=n<0n?-n:n;d=d<0n?-d:d;let q=n/d;if(n%d*2n>=d)q++;return neg?-q:q; }
function units(value){
  if(typeof value==='bigint')return value*SCALE;
  if(typeof value==='number'&&!Number.isFinite(value))throw Error('Số không hợp lệ.');
  const text=String(value??'').trim().replace(',','.');
  const m=/^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(text);
  if(!m||text.length>180)throw Error('Nhập số hợp lệ, không dùng dấu phân cách hàng nghìn.');
  const exp=Number(m[4]||0);if(!Number.isSafeInteger(exp)||Math.abs(exp)>200)throw Error('Số vượt giới hạn.');
  let n=BigInt(m[2]+(m[3]||''));const shift=18+exp-(m[3]||'').length;
  n=shift>=0?n*10n**BigInt(shift):rounded(n,10n**BigInt(-shift));return m[1]?-n:n;
}
function render(n){const neg=n<0n;if(neg)n=-n;const integer=n/SCALE;const frac=String(n%SCALE).padStart(18,'0').replace(/0+$/,'');return (neg?'-':'')+integer+(frac?'.'+frac:'');}
export const dec=x=>render(units(x));
export const add=(a,b)=>render(units(a)+units(b));
export const sub=(a,b)=>render(units(a)-units(b));
export const mul=(a,b)=>render(rounded(units(a)*units(b),SCALE));
export const div=(a,b)=>render(rounded(units(a)*SCALE,units(b)));
export const cmp=(a,b)=>units(a)<units(b)?-1:units(a)>units(b)?1:0;
export const sum=values=>render(Array.from(values).reduce((n,x)=>n+units(x),0n));
export const abs=x=>render(units(x)<0n?-units(x):units(x));
export function formatJPY(x){let cents=rounded(units(x),10n**16n),sign=cents<0n?'-':'';if(cents<0n)cents=-cents;const whole=String(cents/100n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');const part=String(cents%100n).padStart(2,'0').replace(/0+$/,'');return sign+whole+(part?','+part:'')+' ¥';}

// Keep original Swift Decimal token text (up to 38 significant digits) for
// untouched imported amounts; arithmetic still rounds to fixed point 18.
export function rawDecimal(value){
 const text=String(value??'').trim().replace(',','.');const m=/^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(text);
 if(!m||text.length>180)throw Error('Số thập phân không hợp lệ.');const exp=Number(m[4]||0);if(Math.abs(exp)>200)throw Error('Số vượt giới hạn.');
 let digits=m[2]+(m[3]||''),point=m[2].length+exp;
 let result=point<=0?'0.'+'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits.slice(0,point)+'.'+digits.slice(point);
 let [whole,fraction='']=result.split('.');whole=whole.replace(/^0+(?=\d)/,'');fraction=fraction.replace(/0+$/,'');result=whole+(fraction?'.'+fraction:'');return m[1]&&result!=='0'?'-'+result:result;
}
