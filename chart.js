import {formatJPY as yen} from './decimal.js';
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function monthlyChart(data,selected=0){
  const series=[['revenue','Doanh thu thuần','revenue'],['profit','Lợi nhuận','profit'],['imports','Vốn nhập hàng','imports']];
  const values=data.flatMap(m=>series.map(([key])=>Number(m[key]))),hasData=values.some(v=>v!==0);
  const upper=Math.max(0,...values),lower=Math.min(0,...values),span=upper-lower||1000;
  const step=10**Math.floor(Math.log10(span/4));
  const top=Math.max(step,Math.ceil(upper/step)*step),bottom=Math.floor(lower/step)*step;
  const left=84,width=656,height=220,plotTop=18,range=top-bottom;
  const y=v=>plotTop+(top-v)/range*height,zero=y(0),cell=width/12,barWidth=11;
  const lines=Array.from({length:5},(_,i)=>{const value=top-range*i/4,at=y(value);return `<line x1="${left}" x2="${left+width}" y1="${at}" y2="${at}" class="chart-gridline"/><text x="${left-10}" y="${at+4}" text-anchor="end" class="chart-axis-label">${escape(yen(String(value)))}</text>`;}).join('');
  const bars=data.map((m,i)=>series.map(([key,label,cls],j)=>{
    const value=Number(m[key]),end=y(value),h=Math.abs(end-zero),x=left+i*cell+(cell-3*barWidth-6)/2+j*(barWidth+3);
    return `<rect x="${x}" y="${Math.min(end,zero)}" width="${barWidth}" height="${value===0?0:Math.max(.7,h)}" rx="2" class="chart-bar ${cls} ${i===selected?'chosen':''}"><title>Tháng ${i+1} · ${label}: ${escape(yen(m[key]))}</title></rect>`;
  }).join('')).join('');
  const month=data[selected]||data[0];
  return `<div class="monthly-chart"><div class="chart-legend">${series.map(([,label,cls])=>`<span class="${cls}">${label}</span>`).join('')}</div><div class="chart-scroll"><div class="chart-canvas"><svg viewBox="0 0 760 255" role="img" aria-label="Biểu đồ doanh thu, lợi nhuận và vốn nhập hàng 12 tháng. Số âm nằm dưới đường 0.">${lines}<line x1="${left}" x2="${left+width}" y1="${zero}" y2="${zero}" class="chart-zero"/>${bars}</svg><div class="chart-month-buttons">${data.map((_,i)=>`<button data-chart-month="${i}" aria-label="Xem tháng ${i+1}" aria-pressed="${i===selected}">T${i+1}</button>`).join('')}</div></div></div><p class="chart-instruction">Chọn tháng để xem số tiền. Trên điện thoại có thể vuốt ngang biểu đồ.</p><div class="month-summary" aria-live="polite"><h3>Tháng ${selected+1}</h3>${series.map(([key,label,cls])=>`<div class="${cls}"><span>${label}</span><strong>${escape(yen(month[key]))}</strong></div>`).join('')}</div>${!hasData?'<p class="muted">Chưa có nhập hàng hoặc bán hàng trong năm đã chọn.</p>':''}<details class="month-table"><summary>Xem số liệu cả 12 tháng</summary><div class="table-wrap"><table><thead><tr><th>Tháng</th>${series.map(([,label])=>`<th class="num">${label}</th>`).join('')}</tr></thead><tbody>${data.map((m,i)=>`<tr><td>T${i+1}</td>${series.map(([key])=>`<td class="num">${escape(yen(m[key]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details></div>`;
}
