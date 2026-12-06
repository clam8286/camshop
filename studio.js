import {monthReport} from './studio-monthly.js';
import {language,setLanguage,tr} from './studio-language.js';
import * as M from './studio-model.js';
import {read,write,backup,readBackup,replaceFromBackup,reset,addPhoto} from './studio-storage.js';
import {preparePhoto} from './photos.js';
import {csvDocument} from './platform.js';
const el=s=>document.querySelector(s),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {yen,add,sub,mul,div,sum,cmp,uid,stock,stockCost,agedStock,total,due,paid,balance,profit,metrics,materialAvailable,materialLotAvailable,allocationCost,shippingCost}=M;
const {today} = M;
const dateLabel = date => language()==='ja'
  ? new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'short',day:'numeric'}).format(new Date(date+'T12:00:00+09:00'))
  : M.dateLabel(date);
const appVersion = document.querySelector('meta[name="camshop-version"]').content;
let renderedDay = today();
let wageMonth = renderedDay.slice(0,7);
const paths={dashboard:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',box:'m12 3 9 5-9 5-9-5 9-5Zm-9 5v10l9 5 9-5V8M12 13v10M7 5.8l9 5',bag:'M5 7h14l2 14H3L5 7Zm3 0V5a4 4 0 0 1 8 0v2',users:'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',wallet:'M3 5h18v16H3V5Zm0 0 14-3v3M15 11h6v5h-6z',chart:'M3 3v18h18M7 14v3M12 8v9M17 5v12',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',search:'m21 21-6-6M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14',plus:'M12 5v14M5 12h14',arrow:'M5 12h14m-5-5 5 5-5 5',down:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',up:'M12 21V9m-5 5 5-5 5 5M4 7V3h16v4',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',mail:'M3 5h18v14H3V5Zm0 0 9 8 9-8',check:'m5 12 4 4L19 6',close:'m6 6 12 12M6 18 18 6',copy:'M8 8h13v13H8zM3 16V3h13',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',filter:'M3 5h18M6 12h12M10 19h4',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M4 6h16M4 12h16M4 18h16',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',edit:'m16 3 5 5-12 12-6 1 1-6L16 3Z',external:'M14 3h7v7M21 3 10 14M10 3H3v18h18v-7',back:'M19 12H5m5-5-5 5 5 5',leaf:'M20 3C6 0 1 10 6 16S23 19 20 3ZM5 21l11-12',calendar:'M3 5h18v16H3V5ZM7 2v6M17 2v6M3 10h18'};
const icon=(name,cls='')=>`<svg class="${cls}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.box}"/></svg>`;
const buttonText=text=>{
  const leadingIcon=text.match(/^(<svg[\s\S]*?<\/svg>)(.*)$/);
  if(leadingIcon) return leadingIcon[1]+(leadingIcon[2].trim()?' '+tr(leadingIcon[2].trim()):'');
  const [label,...markup]=text.split('<');
  return tr(label.trim())+(markup.length?' <'+markup.join('<'):'');
};
const btn=(text,action,cls='',data='')=>`<button type="button" class="btn ${cls}" data-action="${action}" ${data}>${buttonText(text)}</button>`;
const badge=(text,color='')=>`<span class="badge ${color}"><span>•</span>${e(tr(text))}</span>`;
const status=o=>badge(({pending:'Chờ gửi',shipped:'Đã gửi',complete:'Hoàn tất'})[o.status]||o.status,({pending:'orange',shipped:'',complete:'green'})[o.status]);
const payBadge=o=>cmp(balance(state,o),0)>0?badge(cmp(paid(state,o),0)>0?'Thu một phần':'Chưa thu','orange'):cmp(balance(state,o),0)<0?badge('Cần hoàn tiền','orange'):badge('Đã thanh toán','green');
const product=id=>state.products.find(p=>p.id===id),method=id=>state.methods.find(m=>m.id===id)?.name||id;
const photo=p=>p?.images?.[0]||'assets/shirt-cream.svg';
const picture=p=>`<img src="${e(photo(p))}" alt="${e(p?.name)}" loading="lazy">`;
const navs=[['overview','Tổng quan','dashboard'],['stock','Kho hàng','box'],['orders','Đơn bán','bag'],['customers','Khách hàng','users'],['finance','Tiền & lương','wallet'],['reports','Báo cáo','chart'],['settings','Cài đặt','settings']];
let selectingStock=false;
const selectedStock=new Set();
let state,history=[],revision=0,view='overview',period='month',stockTab='products',stockFilter='available',category='',subcategory='',stockSize='',sort='name',stockLayout='grid',orderFilter='all',query='',page=1,financeTab='cash',reportTab='products',draft=null,modalType='',selectedFile=null,busy=false,toastTimer;
let pendingImport;
function notify(text,undo=false){const box=el('#toast');box.innerHTML=`<span>${e(tr(text))}</span>${undo?`<button data-action="undo" class="tiny-link">${tr('Hoàn tác')}</button>`:''}`;box.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,8000);}
async function commit(next,label='Đã lưu',restoreIndex=null){if(busy)throw Error('Đang lưu, vui lòng đợi.');busy=true;try{M.validateState(next);next.modifiedAt=new Date().toISOString();const r=await write(next,revision,label,restoreIndex);state=r.state;history=r.history;revision=r.revision;render();notify(label,true);}finally{busy=false;}}
function change(next){view=next;query='';page=1;location.hash=next;render();window.scrollTo({top:0,behavior:'instant'});}
function closeModal(){el('#modal').close();modalType='';draft=null;}
function openModal(title,body,foot='',subtitle='Lưu trên thiết bị này',translateTitle=true){const d=el('#modal');d.innerHTML=`<div class="modal-head"><div><h2>${translateTitle?tr(title):title}</h2><p>${tr(subtitle)}</p></div><button class="icon-btn" aria-label="${tr('Đóng')}" data-action="close">${icon('close')}</button></div><div class="modal-body"><div class="form-error" id="form-error" role="alert"></div>${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:''}`;if(!d.open)d.showModal();}
const foot=(action,label='Lưu')=>btn('Hủy','close')+btn(label,action,'primary');
const input=(label,name,value='',type='text',extra='')=>`<label class="field">${tr(label)}<input name="${name}" type="${type}" value="${e(value)}" ${extra}></label>`;
const select=(label,name,value,options,translateOptions=true)=>`<label class="field">${tr(label)}<select name="${name}">${options.map(([v,t])=>`<option value="${e(v)}" ${v===value?'selected':''}>${e(translateOptions?tr(t):t)}</option>`).join('')}</select></label>`;
const dataValue=n=>el(`#modal [name="${n}"]`)?.value||'';
const numberValue=n=>M.money(dataValue(n));
const searchBox=(placeholder='Tìm kiếm…')=>`<label class="search">${icon('search')}<input id="search" aria-label="${e(tr(placeholder))}" placeholder="${e(tr(placeholder))}" value="${e(query)}"></label>`;
const periodSelect=()=>{const [year,month,day]=today().split('-');return `<select class="period" id="period" aria-label="Khoảng thời gian"><option value="today" ${period==='today'?'selected':''}>Hôm nay · ${day}/${month}</option><option value="month" ${period==='month'?'selected':''}>Tháng ${Number(month)}, ${year}</option><option value="year" ${period==='year'?'selected':''}>Năm ${year}</option></select>`;};
const heading=(title,sub,actions='')=>`<div class="page-heading"><div><div class="eyebrow">${tr('Không gian bán hàng của bạn')}</div><h1>${tr(title)}</h1><p class="subtitle">${tr(sub)}</p></div><div class="actions">${actions}</div></div>`;
const metric=(title,value,note,ic)=>`<div class="metric"><div class="metric-top">${tr(title)}<span class="metric-icon">${icon(ic)}</span></div><div class="metric-value num">${e(value)}</div><div class="metric-foot">${note}</div></div>`;
const empty=(title,sub)=>`<div class="empty">${icon('box')}<h3>${tr(title)}</h3><p>${tr(sub)}</p></div>`;
const stockBadge=p=>{if(p.archived)return badge('Đã lưu trữ');const q=stock(state,p.id),has=state.lots.some(l=>l.productId===p.id);return badge(!has?'Chưa nhập':q===0?'Hết hàng':language()==='ja'?'残り '+q+' 点':q===1?'Còn 1 chiếc':'Còn '+q+' chiếc',q===0?'orange':q===1?'orange':'green');};
function render(){if(!state)return;
 const currentDay=today();
 if(wageMonth===renderedDay.slice(0,7))wageMonth=currentDay.slice(0,7);
 renderedDay=currentDay;const title=navs.find(n=>n[0]===view)?.[1]||'Tổng quan',pending=state.orders.filter(o=>o.status==='pending').length;
 el('#sidebar').innerHTML=`<a class="brand" href="#overview"><img class="logo-light" src="assets/logo.svg" alt="CamShop"><img class="logo-dark" src="assets/logo-dark.svg" alt="CamShop"></a><button class="side-search" data-action="global-search">${icon('search')}${tr('Tìm kiếm nhanh')} <kbd>⌘ K</kbd></button><div class="nav-caption">${tr('QUẢN LÝ CỬA HÀNG')}</div>${navs.slice(0,6).map(([id,label,ic])=>`<button class="nav-item ${view===id?'active':''}" data-view="${e(id)}">${icon(ic)}${tr(label)}${id==='orders'&&pending?`<span class="count">${pending}</span>`:''}</button>`).join('')}<div class="nav-caption">${tr('KHÔNG GIAN CỦA BẠN')}</div><button class="nav-item ${view==='settings'?'active':''}" data-view="settings">${icon('settings')}${tr('Cài đặt & dữ liệu')}</button><button class="nav-item" data-action="roadmap">${icon('leaf')}${tr('Hướng dẫn sử dụng')}</button><div class="side-bottom"><div class="side-note"><span class="status-dot"></span>${tr('Dữ liệu ở trên máy này')}</div><div class="owner"><img src="assets/avatar-wordmark.png" alt="Avatar CamShop đã chọn"><div><b>CamShop</b><small>${tr("Cửa hàng cá nhân tại Nhật")}</small></div></div></div>`;
 el('#topbar').innerHTML=`<div class="breadcrumbs">CamShop <span>／</span> <strong>${tr(title)}</strong></div><div class="top-actions"><span class="demo-pill"><span class="status-dot"></span>CAMSHOP ${e(appVersion)}</span><button class="icon-btn desktop-only" data-action="global-search" aria-label="Tìm kiếm chung">${icon('search')}</button><button class="icon-btn" data-action="tasks" aria-label="Việc cần làm">${icon('bell')}</button><button class="icon-btn" data-action="theme" aria-label="Đổi giao diện sáng tối">${icon('sun')}</button><img class="top-avatar" src="assets/avatar-wordmark.png" alt="CamShop"></div>`;
 el('#mobile-nav').innerHTML=navs.filter(n=>['overview','stock','orders','finance','settings'].includes(n[0])).map(([id,label,ic])=>`<button data-view="${e(id)}" class="${view===id?'active':''}">${icon(ic)}${tr(label)}</button>`).join('');
 const views={overview:overviewView,stock:stockView,orders:ordersView,customers:customersView,finance:financeView,reports:reportsView,settings:settingsView};el('#main').innerHTML=(views[view]||overviewView)();}
function taskRows(){const pending=state.orders.filter(o=>o.status==='pending').length,unpaid=state.orders.filter(o=>cmp(balance(state,o),0)>0).length,low=state.products.filter(p=>stock(state,p.id)===1).length,mats=state.materials.filter(m=>materialAvailable(state,m.id)<=m.low).length;return [['bag','Đơn chờ gửi','Đóng gói và cập nhật tracking',pending,'pending',''],['wallet','Đơn chưa thu đủ','Ghi tiền khách đã chuyển',unpaid,'unpaid','pink'],['box','Sản phẩm sắp hết','Còn dưới 2 chiếc trong kho',low,'low','green'],['mail','Vật tư sắp hết','Bổ sung bì trước khi gửi hàng',mats,'materials','pink']].map(([ic,t,sub,n,a,c])=>`<button class="task" data-action="task" data-id="${a}"><span class="task-icon ${c}">${icon(ic)}</span><span><b>${t}</b><small>${sub}</small></span><span class="task-count">${n}</span><span class="task-arrow">›</span></button>`).join('');}
function chart(){
 const [year,month]=today().split('-');
 const points=period==='year'?Array.from({length:12},(_,i)=>{const m=String(i+1).padStart(2,'0');return {label:'T'+(i+1),...metrics(state,[`${year}-${m}-01`,`${year}-${m}-${M.monthEnd(year,m)}`])};}):period==='today'?[{label:dateLabel(today()),...metrics(state,'today')}]:Array.from({length:Math.ceil(M.monthEnd(year,month)/4)},(_,i)=>{const a=String(i*4+1).padStart(2,'0'),b=String(Math.min(i*4+4,M.monthEnd(year,month))).padStart(2,'0');return {label:a+'/'+month,...metrics(state,[`${year}-${month}-${a}`,`${year}-${month}-${b}`])};});
 const values=points.flatMap(p=>[+p.revenue,+p.profit,+p.totalImports]),max=Math.max(...values,1),min=Math.min(...values,0),span=max-min,left=44,step=504/points.length,bar=Math.min(12,step/4),y=v=>175-(v-min)/span*150,zero=y(0);
 return `<svg class="chart" viewBox="0 0 560 210" role="img" aria-label="Biểu đồ doanh thu, lợi nhuận và vốn nhập">${[0,.25,.5,.75,1].map(q=>{const v=min+q*span;return `<line class="gridline" x1="44" x2="550" y1="${y(v)}" y2="${y(v)}"/><text x="36" y="${y(v)+3}" text-anchor="end">${Math.abs(v)<1?'0':Math.round(v/1000)+'k'}</text>`;}).join('')}${points.map((p,i)=>{const x=left+i*step+step/2;return ['revenue','profit','totalImports'].map((k,j)=>{const value=+p[k];return `<rect x="${x+(j-1.5)*bar}" y="${Math.min(zero,y(value))}" width="${bar-2}" height="${Math.abs(y(value)-zero)}" rx="2" fill="${['#ec825b','#e7a9b5','#c7d4ce'][j]}"><title>${p.label}: ${k} ${yen(p[k])}</title></rect>`;}).join('')+`<text x="${x}" y="202" text-anchor="middle">${p.label}</text>`;}).join('')}</svg>`;
}
function bestProducts(){return state.products.map(p=>{const lines=state.orders.flatMap(o=>o.lines).filter(l=>l.productId===p.id),returns=state.refunds.flatMap(r=>r.lines).filter(l=>l.productId===p.id);return {p,qty:lines.reduce((a,l)=>a+l.qty,0)-returns.reduce((a,l)=>a+l.qty,0),revenue:sum(lines.map(l=>mul(l.qty,l.price))),gross:sub(sum(lines.map(l=>mul(l.qty,l.price))),sum(lines.map(l=>mul(l.qty,l.cost))))};}).sort((a,b)=>cmp(b.revenue,a.revenue));}
function overviewGreeting() {
 const date = new Intl.DateTimeFormat(language() === 'ja' ? 'ja-JP' : 'vi-VN', {
   weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo'
 }).format(new Date(renderedDay + 'T12:00:00+09:00'));
 return tr('Chào bạn, đây là góc nhìn cửa hàng') + ' · ' + date;
}
function overviewView(){const m=metrics(state,period),annual=metrics(state,'year'),latest=[...state.orders].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);return heading('Một ngày bán hàng thật gọn.',overviewGreeting(),periodSelect()+btn(icon('plus')+' Tạo đơn','new-order','primary'))+
 `<div class="metrics">${metric('Doanh thu thuần',yen(m.revenue),`<span class="positive">${m.orders} đơn</span> · Sau các khoản hoàn`,'chart')}${metric('Lợi nhuận tạm tính',yen(m.profit),'Đã trừ vốn hàng và chi phí gửi dự kiến','leaf')}${metric('Tiền thực thu',yen(m.receipt),'Theo ngày nhận tiền · không cộng trùng','wallet')}${metric('Còn phải thu',yen(m.unpaid),'Toàn bộ đơn chưa thanh toán đủ','clock')}${metric('Tổng vốn nhập',yen(m.totalImports),`Quần áo ${yen(m.imports)} · Vật tư ${yen(m.materialImports)}`,'down')}</div><div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>${tr("Bán hàng & nhập hàng")}</h2><p>${tr("Mỗi con số đều có một câu chuyện phía sau.")}</p></div>${btn('Xuất CSV','csv','small',`data-kind="month"`)}</div><div class="panel-body"><div class="chart-legend"><span><i class="legend-dot legend-sales"></i>${tr('Doanh thu')}</span><span><i class="legend-dot legend-profit"></i>${tr('Lợi nhuận')}</span><span><i class="legend-dot legend-imports"></i>${tr('Tổng vốn nhập')}</span></div>${chart()}<p class="chart-caption">${tr("Đơn chưa gửi sử dụng phí bì dự kiến. Giá vốn bì thực dùng được chốt khi gửi.")}</p></div></section><section class="panel"><div class="panel-head"><div><h2>Việc cần làm</h2><p>${tr("Một chút chăm sóc cho cửa hàng hôm nay.")}</p></div><span class="badge">${tr("Hôm nay")}</span></div><div class="panel-body">${taskRows()}</div></section></div>
 <div class="bottom-grid"><section class="panel"><div class="panel-head"><div><h2>${tr("Đơn bán gần đây")}</h2><p>${m.orders} đơn trong khoảng đã chọn</p></div><button class="tiny-link" data-view="orders">${tr("Xem tất cả ↗")}</button></div>${orderTable(latest,true)}</section><section class="panel"><div class="panel-head"><div><h2>${tr("Được yêu thích")}</h2><p>${tr("Sản phẩm bán chạy trong dữ liệu mẫu")}</p></div><button class="tiny-link" data-view="reports">${tr("Báo cáo ↗")}</button></div><div class="panel-body">${bestProducts().slice(0,4).map((r,i)=>`<div class="list-product"><span class="rank">0${i+1}</span>${picture(r.p)}<div><b>${e(r.p.name)}</b><small class="secondary">${r.qty} chiếc đã bán</small></div><div class="amount"><b>${yen(r.revenue)}</b><small class="secondary">${tr("Doanh thu hàng")}</small></div></div>`).join('')}</div></section></div>
 <div class="goals">${[['Thu nhập phụ',annual.profit,state.settings.sideTarget,'Mục tiêu cá nhân'],['Lương & phụ cấp',annual.wages,state.settings.wageTarget,'Theo ngày nhận lương'],['Giá trị tồn kho',annual.stockValue,annual.stockValue,'Vật tư riêng: '+yen(annual.materialValue)]].map(([label,value,target,note])=>`<div class="goal"><label>${label}</label><strong>${yen(value)}</strong><progress class="progress" max="100" value="${Math.min(100,Math.max(0,+value/+target*100))}"></progress><small>${note}${label==='Giá trị tồn kho'?'':' · Mốc '+yen(target)}</small></div>`).join('')}</div>`;}
const stockFilters = [
  ['available','Còn hàng'],['low','Sắp hết'],['out','Hết hàng'],['new','Chưa nhập'],
  ['aged','Tồn trên 60 ngày'],['all','Tất cả'],['archived','Đã lưu trữ'],
];
const activeProduct = p => p && !p.archived;
function stockCandidates() {
  const term=query.trim().toLocaleLowerCase('vi');
  return state.products.filter(p=>
    Boolean(p.archived)===(stockFilter==='archived') &&
    [p.name,p.sku,p.color,p.size,p.category,p.subcategory].join(' ').toLocaleLowerCase('vi').includes(term)
  );
}
function stockMatches(p, filter, qty, imported) {
  switch(filter){
    case 'available':return qty>0;
    case 'low':return qty===1;
    case 'out':return qty===0&&imported;
    case 'new':return !imported;
    case 'aged':return agedStock(state,p.id)>0;
    default:return true;
  }
}
function stockFilterOptions() {
  const candidates=state.products.filter(p=>Boolean(p.archived)===(stockFilter==='archived'));
  const groups=[...new Set(candidates.map(p=>p.category).filter(Boolean))];
  const byGroup=candidates.filter(p=>!category||p.category===category);
  const types=[...new Set(byGroup.map(p=>p.subcategory).filter(Boolean))];
  const byType=byGroup.filter(p=>!subcategory||p.subcategory===subcategory);
  const sizes=[...new Set(byType.map(p=>p.size).filter(Boolean))];
  const options=(all,values)=>[['',tr(all)],...values.sort((a,b)=>a.localeCompare(b,'vi')).map(v=>[v,v])];
  return select('Nhóm','stock-group',category,options('Tất cả nhóm',groups),false)+
    select('Loại','stock-type',subcategory,options('Tất cả loại',types),false)+
    select('Size','stock-size',stockSize,options('Tất cả size',sizes),false);
}
function stockSummary() {
  const imported=new Set(state.lots.map(l=>l.productId));
  const quantities=new Map(state.products.map(p=>[p.id,stock(state,p.id)]));
  const counts=new Map(stockFilters.map(([id])=>[id,0]));
  for(const p of state.products){
    if(p.archived){counts.set('archived',counts.get('archived')+1);continue;}
    for(const [id] of stockFilters){
      if(id!=='archived'&&stockMatches(p,id,quantities.get(p.id),imported.has(p.id))) counts.set(id,counts.get(id)+1);
    }
  }
  const rows=stockCandidates().filter(p=>
    (!category||p.category===category)&&(!subcategory||p.subcategory===subcategory)&&(!stockSize||p.size===stockSize)&&
    stockMatches(p,stockFilter,quantities.get(p.id),imported.has(p.id))
  ).sort((a,b)=>sort==='qty'?quantities.get(a.id)-quantities.get(b.id):
    sort==='value'?cmp(stockCost(state,b.id),stockCost(state,a.id)):a.name.localeCompare(b.name,'vi'));
  return {rows,counts};
}
function stockCardAction(p) {
  const id=`data-id="${e(p.id)}"`;
  if(p.archived) return btn('Khôi phục','archive-toggle','small',id);
  return stock(state,p.id)>0?btn('Bán','sell','small soft',id):btn('Nhập thêm','repeat-product','small',id);
}
function nextLotCost(p) {
 const lots=state.lots.filter(l=>l.productId===p.id&&M.lotAvailable(state,l.id)>0).sort((a,b)=>a.date.localeCompare(b.date));
 if(!lots.length)return '';
 const costs=lots.map(l=>div(l.cost,l.qty));
 return `<small class="secondary unit-cost">${new Set(costs).size>1?'Vốn lô bán tiếp':'Vốn/chiếc'} · ${yen(costs[0])}</small>`;
}
function stockPick(p) {
 return selectingStock ? btn(selectedStock.has(p.id)?'✓ Đã chọn':'Chọn mẫu','stock-pick','small',
   `data-id="${e(p.id)}" aria-label="Chọn ${e(p.name)}" aria-pressed="${selectedStock.has(p.id)}"`) : '';
}
function stockSelection(rows) {
 if(!selectingStock)return btn('Chọn','stock-select');
 const n=rows.filter(p=>selectedStock.has(p.id)).length;
 return btn(`Chọn tất cả ${rows.length} mẫu`,'stock-all','',rows.length?'':'disabled')+
   btn('Bỏ chọn tất cả','stock-clear')+btn('Xong','stock-select')+
   btn(`${stockFilter==='archived'?'Khôi phục':'Lưu trữ'} ${n} sản phẩm`,'stock-archive','primary',n?'':'disabled');
}
async function archiveSelection() {
 const ids=new Set(stockSummary().rows.filter(p=>selectedStock.has(p.id)).map(p=>p.id));
 if(!ids.size)return;
 const archived=stockFilter!=='archived';
 const next={...state,products:state.products.map(p=>ids.has(p.id)?{...p,archived}:p)};
 await commit(next,`Đã ${archived?'lưu trữ':'khôi phục'} ${ids.size} sản phẩm.`);
 selectedStock.clear();page=1;render();closeModal();
}
function stockView(){const {rows,counts}=stockTab==='products'?stockSummary():{rows:[]},all=state.products.filter(activeProduct),m=metrics(state);return heading('Kho hàng','Quản lý hàng bán, vật tư và phiếu nhập.',btn(icon('plus')+' Thêm sản phẩm','new-product')+(stockTab==='products'?btn('Sửa nhanh sản phẩm','quick-products'):'')+btn(icon('down')+' Nhập hàng','new-purchase','primary'))+
 `<div class="metrics">${metric('Mẫu sản phẩm',String(all.length),'Danh mục màu và kích cỡ','box')}${metric('Giá trị tồn quần áo',yen(m.stockValue),'Giá vốn của hàng còn trong kho','wallet')}${metric('Sắp hết / hết hàng',`${all.filter(p=>stock(state,p.id)===1).length} / ${all.filter(p=>stock(state,p.id)===0).length}`,'Cảnh báo còn 1 chiếc / tồn 0','bell')}${metric('Giá trị tồn vật tư',yen(m.materialValue),'Bì xanh, bì đỏ · theo giá thực mua','mail')}</div><div class="tabs">${[['products','Hàng bán'],['materials','Vật tư đóng gói'],['purchases','Phiếu nhập']].map(([id,t])=>`<button class="tab ${stockTab===id?'active':''}" data-stock-tab="${e(id)}">${tr(t)}</button>`).join('')}</div>${stockTab==='materials'?materialsView():stockTab==='purchases'?purchasesView():`<div class="tabs stock-quick" role="group"><span class="sr-only">${tr('Lọc tồn kho')}</span>${stockFilters.map(([id,label])=>
  `<button class="tab ${stockFilter===id?'active':''}" aria-pressed="${stockFilter===id}" data-stock-quick="${id}">${tr(label)} <strong>${counts.get(id)}</strong></button>`).join('')}</div>
  <div class="toolbar"><div class="filters">${searchBox('Tìm tên, SKU, màu hoặc size…')}${stockFilterOptions()}</div><div class="filters"><select class="select" id="sort" aria-label="${tr('Sắp xếp')}"><option value="name" ${sort==='name'?'selected':''}>${tr('Theo tên')}</option><option value="qty" ${sort==='qty'?'selected':''}>${tr('Tồn ít trước')}</option><option value="value" ${sort==='value'?'selected':''}>${tr('Giá trị cao trước')}</option></select>${btn(icon(stockLayout==='grid'?'list':'grid'),'layout','',`aria-label="${tr('Đổi lưới / danh sách')}"`)}</div></div><div class="actions stock-selection">${stockSelection(rows)}</div>${rows.length?stockLayout==='grid'?`<div class="product-grid">${rows.slice((page-1)*12,page*12).map(p=>`<article class="panel product-card ${stock(state,p.id)===0?'out-row':stock(state,p.id)===1?'low-row':''}"><div class="top-badge">${stockBadge(p)}</div><button class="product-photo" data-action="product-detail" data-id="${e(p.id)}">${picture(p)}</button><div class="card-body"><small>${e(p.category)}</small><h3><button class="row-title" data-action="product-detail" data-id="${e(p.id)}">${e(p.name)}</button></h3><small>${e(p.color)} · Size ${e(p.size)} <span class="sku">${e(p.sku)}</span></small><div class="card-bottom"><div><span class="product-price">${yen(p.price)}</span>${nextLotCost(p)}</div>${selectingStock?stockPick(p):stockCardAction(p)}</div></div></article>`).join('')}</div>`:`<section class="panel"><div class="table-scroll"><table><thead><tr><th>${tr('Sản phẩm')}</th><th>${tr('Nhóm')}</th><th>${tr('Giá bán gợi ý')}</th><th>${tr('Số tồn')}</th><th>${tr('Giá trị vốn tồn')}</th><th></th></tr></thead><tbody>${rows.slice((page-1)*12,page*12).map(p=>`<tr class="${stock(state,p.id)===0?'out-row':stock(state,p.id)===1?'low-row':''}"><td><div class="list-product">${picture(p)}<button class="row-title" data-action="product-detail" data-id="${e(p.id)}">${e(p.name)}<span class="secondary">${e(p.sku)} · ${e(p.color)} / ${e(p.size)}</span></button></div></td><td>${e(p.category)}</td><td>${yen(p.price)}${nextLotCost(p)}</td><td>${stockBadge(p)}</td><td>${yen(stockCost(state,p.id))}</td><td>${selectingStock?stockPick(p):stockCardAction(p)}</td></tr>`).join('')}</tbody></table></div></section>`:empty('Chưa có sản phẩm phù hợp','Thử đổi bộ lọc hoặc tạo một sản phẩm mới.')}<div class="panel-foot"><span>${rows.length} sản phẩm · ${'12 mẫu / trang'}</span><div class="actions">${btn('←','prev','small',page===1?'disabled':'')}${page}${btn('→','next','small',page*12>=rows.length?'disabled':'')}</div></div>`}`;}
function canDeleteMaterial(id) {
  return !['light','plus'].includes(id) && !state.materialLots.some(l=>l.materialId===id) &&
    !state.materialUses.some(u=>u.allocations.some(a=>a.materialId===id));
}
function materialsView(){return `<div class="toolbar"><p class="muted">${tr("Giá mua thực tế được giữ theo từng lô, không dùng giá niêm yết làm giá vốn.")}</p>${btn('Thêm loại vật tư','new-material-type')}${btn(icon('plus')+' Nhập vật tư','new-material','primary')}</div><div class="material-grid">${state.materials.map(m=>{const lots=state.materialLots.filter(l=>l.materialId===m.id),qty=materialAvailable(state,m.id),unit=lots.length?div(lots.at(-1).total,lots.at(-1).qty):0;return `<section class="panel material-card"><div class="envelope ${m.id==='plus'?'red':''}">${e(m.label||m.unit)}</div><div class="material-info"><small>${e(m.label)}</small><h2>${e(m.name)}</h2><div class="qty">${qty}<small> ${e(m.unit)} ${tr('còn lại')}</small></div>${badge(qty<=m.low?'Cần nhập thêm':'Đủ dùng',qty<=m.low?'orange':'green')}<div class="info-row"><span>${tr('Vốn lô gần nhất')} / ${e(m.unit)}</span><strong>${yen(unit)}</strong></div>${['plus','light'].includes(m.id)?`<div class="info-row"><span>${tr('Phí thu khách gợi ý')}</span><strong>${yen(state.settings[m.id])}</strong></div>`:''}<div class="actions">${btn('Nhập thêm','new-material','small',`data-id="${e(m.id)}"`)}${btn('Dùng ngoài đơn / hỏng','use-material','small',`data-id="${e(m.id)}"`)}${canDeleteMaterial(m.id)?btn('Xóa loại vật tư','delete-material-type','small danger',`data-id="${e(m.id)}"`):''}</div></div></section>`;}).join('')}</div><section class="panel spacer"><div class="panel-head"><div><h2>${tr("Lịch sử nhập vật tư")}</h2><p>${tr("Giá vốn theo số lượng và tổng tiền thực mua")}</p></div></div><div class="table-scroll"><table><thead><tr><th>${tr('Ngày nhập')}</th><th>Loại vật tư</th><th>${tr("Số lượng")}</th><th>${tr("Tổng tiền")}</th><th>${tr("Vốn / đơn vị")}</th><th>${tr("Nguồn mua")}</th></tr></thead><tbody>${[...state.materialLots].reverse().map(l=>`<tr><td>${dateLabel(l.date)}</td><td>${e(state.materials.find(m=>m.id===l.materialId)?.name)}</td><td>${l.qty}</td><td>${yen(l.total)}</td><td>${yen(div(l.total,l.qty))}</td><td>${e(l.supplier)}</td></tr>`).join('')}</tbody></table></div></section>`;}
function purchasesView(){return `<div class="toolbar">${searchBox('Tìm nhà cung cấp…')}${btn('Nhập hàng mới','new-purchase','primary')}</div><section class="panel"><div class="table-scroll"><table><thead><tr><th>${tr("Phiếu / nhà cung cấp")}</th><th>${tr('Ngày nhập')}</th><th>${tr("Số chiếc")}</th><th>${tr("Tiền / tỷ giá")}</th><th>Tổng vốn</th><th></th></tr></thead><tbody>${[...state.purchases].reverse().filter(p=>p.supplier.toLowerCase().includes(query.toLowerCase())).map((p,i)=>`<tr><td><button class="row-title" data-action="purchase-detail" data-id="${e(p.id)}">${e(p.supplier)}<span class="secondary">PN-${String(state.purchases.length-i).padStart(3,'0')}</span></button></td><td>${dateLabel(p.date)}</td><td>${p.lines.reduce((a,l)=>a+l.qty,0)}</td><td>${p.currency}<span class="secondary">${p.currency==='VND'?p.fx+' VND / JPY':'Không quy đổi'}</span></td><td>${yen(p.cost)}</td><td>${btn(icon('copy')+' Nhập lại','repeat-purchase','small',`data-id="${e(p.id)}"`)}</td></tr>`).join('')}</tbody></table></div></section>`;}
function orderTable(rows,compact=false){if(!rows.length)return empty('Không có đơn phù hợp','Tạo đơn mới hoặc thay đổi bộ lọc.');return `<div class="table-scroll desktop-table"><table><thead><tr><th>${tr('Đơn / khách hàng')}</th>${compact?'':`<th>${tr('Ngày')}</th>`}<th>${tr('Tổng sau hoàn')}</th><th>${tr('Thanh toán')}</th><th>${tr('Gửi hàng')}</th>${compact?'':'<th></th>'}</tr></thead><tbody>${rows.map(o=>`<tr><td><button class="row-title" data-action="order-detail" data-id="${e(o.id)}">${e(o.customerName)}</button><span class="secondary">${o.no}${compact?' · '+dateLabel(o.date):''}</span></td>${compact?'':`<td>${dateLabel(o.date)}</td>`}<td class="num">${yen(due(state,o))}</td><td>${payBadge(o)}</td><td>${status(o)}</td>${compact?'':`<td><div class="actions">${cmp(balance(state,o),0)>0?btn('Thu tiền','payment','small',`data-id="${e(o.id)}"`):''}${o.status==='pending'?btn('Gửi hàng','ship','small',`data-id="${e(o.id)}"`):btn('Chi tiết','order-detail','small',`data-id="${e(o.id)}"`)}</div></td>`}</tr>`).join('')}</tbody></table></div><div class="responsive-card">${rows.map(o=>`<div class="order-card"><div class="order-card-top"><button class="row-title" data-action="order-detail" data-id="${e(o.id)}"><b>${e(o.customerName)}</b><span class="secondary">${o.no} · ${dateLabel(o.date)}</span></button><b>${yen(due(state,o))}</b></div><div class="actions">${payBadge(o)}${status(o)}${btn('Xem đơn','order-detail','small',`data-id="${e(o.id)}"`)}${cmp(balance(state,o),0)>0?btn('Thu tiền','payment','small soft',`data-id="${e(o.id)}"`):''}</div></div>`).join('')}</div>`;}
const orderViewOptions = {from:'', to:'', dateField:'date', sort:'new'};
function orderControls(){
 const {from,to,dateField,sort}=orderViewOptions;
 return `<div class="filters order-controls report-filters" role="group" aria-label="Bộ lọc đơn bán">
 ${select('Lọc theo','order-date-field',dateField,[['date','Ngày đơn'],['shippedAt','Ngày gửi']])}
 ${input('Từ ngày','order-from',from,'date')}${input('Đến ngày','order-to',to,'date')}
 ${select('Sắp xếp đơn','order-sort',sort,[['new','Thêm mới nhất'],['old','Thêm cũ nhất'],['az','Tên khách A–Z'],['za','Tên khách Z–A']])}
 ${btn('Xóa bộ lọc','reset-order-filters','small')}</div>
 ${dateField==='shippedAt'?`<p class="muted">${tr("Đơn cũ chưa ghi ngày gửi sẽ không xuất hiện khi lọc theo ngày gửi.")}</p>`:''}
 ${from&&to&&from>to?`<p role="alert">${tr("Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.")}</p>`:''}`;
}
function ordersView(){const m=metrics(state,'month'), {from,to,dateField,sort}=orderViewOptions;
 const rows=[...state.orders].reverse().filter(o=>{
  const date=o[dateField];
  const matchesDate=(!from&&!to)||Boolean(date&&(!from||date>=from)&&(!to||date<=to));
  const matchesStatus=orderFilter==='all'||orderFilter==='unpaid'&&cmp(balance(state,o),0)>0||orderFilter==='payout'&&cmp(balance(state,o),0)<0||(orderFilter==='missing-tracking'&&['shipped','complete'].includes(o.status)&&!o.tracking.trim())||orderFilter===o.status;
  return matchesDate&&matchesStatus&&(o.customerName+' '+o.no+' '+o.tracking).toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'));
 });
 if(sort==='old')rows.reverse();
 if(sort==='az'||sort==='za')rows.sort((a,b)=>(sort==='az'?1:-1)*a.customerName.localeCompare(b.customerName,'vi',{sensitivity:'base'}));return heading('Đơn bán','Mỗi đơn một nơi: tiền về, hàng đi và lời nhắn cho khách.',btn(icon('plus')+' Tạo đơn mới','new-order','primary'))+`<div class="metrics">${metric('Tổng đơn',String(state.orders.length),'Toàn bộ sổ','bag')}${metric('Chờ gửi',String(m.pending),'Chọn bì và thêm tracking','mail')}${metric('Chưa thu đủ',String(state.orders.filter(o=>cmp(balance(state,o),0)>0).length),'Thu từng lần, không cộng trùng doanh thu','clock')}${metric('Doanh thu tháng',yen(m.revenue),'Sau hoàn hàng','chart')}</div><div class="toolbar"><div class="tabs">${[['all','Tất cả'],['pending','Chờ gửi'],['shipped','Đã gửi'],['complete','Hoàn tất'],['unpaid','Chưa thu đủ'],['payout','Cần hoàn tiền'],['missing-tracking','Đã gửi chưa có mã']].map(([id,t])=>`<button class="tab ${orderFilter===id?'active':''}" data-order-filter="${e(id)}">${tr(t)}</button>`).join('')}</div>${searchBox('Tìm khách, mã đơn, tracking…')}</div>${orderControls()}<section class="panel">${orderTable(rows.slice((page-1)*10,page*10))}<div class="panel-foot"><span>${rows.length} đơn · Trang ${page}</span><div class="actions">${btn('← Trước','prev','small',page===1?'disabled':'')}${btn('Sau →','next','small',page*10>=rows.length?'disabled':'')}</div></div></section>`;}
function customerRows(){const names=[...new Set(state.orders.map(o=>o.customerName))];return names.map(name=>{const orders=state.orders.filter(o=>o.customerName===name);return {name,orders,total:sum(orders.map(o=>due(state,o))),paid:sum(orders.map(o=>paid(state,o))),debt:sum(orders.map(o=>cmp(balance(state,o),0)>0?balance(state,o):0))};}).sort((a,b)=>cmp(b.total,a.total));}
function customersView(){const rows=customerRows().filter(c=>c.name.toLowerCase().includes(query.toLowerCase()));return heading('Khách hàng','Nhớ người đã ghé, chăm người quay lại.',btn('Tạo đơn cho khách','new-order','primary'))+`<div class="toolbar">${searchBox('Tìm khách quen…')}<small>${rows.length} khách · Từ lịch sử đơn</small></div><div class="customer-grid">${rows.map(c=>`<article class="panel customer-card"><div class="customer-top"><div class="initial">${c.name.split(' ').map(n=>n[0]).slice(-2).join('')}</div><div><h3>${e(c.name)}</h3><small>${c.orders.length} lần mua hàng</small></div></div><div class="customer-stat">Tổng mua sau hoàn <b>${yen(c.total)}</b></div><div class="customer-stat">Tiền đã thu <b>${yen(c.paid)}</b></div><div class="customer-stat">Còn phải thu <b>${yen(c.debt)}</b></div><div class="actions">${btn('Xem lịch sử','customer','small',`data-name="${e(c.name)}"`)}${btn('Tạo đơn','customer-order','small soft',`data-name="${e(c.name)}"`)}</div></article>`).join('')}</div>`;}
const paymentKinds = {receipt:'Thu đơn',refund:'Chi hoàn',transfer:'Chuyển nội bộ'};
const emptyFinanceFilters = () => ({from:'',to:'',account:'',kind:''});
const financeFilters = {cash:emptyFinanceFilters(),wages:emptyFinanceFilters()};
function financeRows(tab) {
  const {from,to,account,kind}=financeFilters[tab];
  const rows=tab==='cash'?state.payments:state.wages;
  return rows.filter(row=>
    (!from||row.date>=from)&&(!to||row.date<=to)&&
    (!account||row.account===account||row.destination===account)&&
    (!kind||row.kind===kind)
  ).reverse().sort((a,b)=>b.date.localeCompare(a.date));
}

function financeControls(tab) {
  const {from,to,account,kind}=financeFilters[tab];
  const accounts=new Set(state.payments.flatMap(row=>[row.account,row.destination]).filter(Boolean));
  for(const method of state.methods) if(!method.hidden) accounts.add(method.id);
  return `<div class="filters report-filters" role="group" aria-label="Bộ lọc ${tab==='cash'?'dòng tiền':'lương'}">
    ${input('Từ ngày','finance-from',from,'date')}
    ${input('Đến ngày','finance-to',to,'date')}
    ${tab==='cash'?`${select('Tài khoản','finance-account',account,[['','Tất cả'],...[...accounts].map(id=>[id,method(id)])])}
      ${select('Loại giao dịch','finance-kind',kind,[['','Tất cả'],...Object.entries(paymentKinds)])}`:''}
    ${btn('Xóa bộ lọc','reset-finance-filters','small')}
  </div>${from&&to&&from>to?`<p role="alert">${tr("Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.")}</p>`:''}`;
}

function financeView() {
  const m=metrics(state,'month');
  const calendar=financeTab==='calendar', cash=financeTab==='cash';
  const rows=calendar?[]:financeRows(financeTab);
  const csvKind=calendar?'wage-calendar':cash?'finance-cash':'finance-wages';
  const tabs=[['cash','Dòng tiền'],['wages','Lương'],['calendar','Lịch lương']];
  return heading('Tiền & lương','Theo dõi giao dịch, tiền lương và ngày nhận.',
    btn(icon('plus')+' Ghi lương','new-wage')+btn('Chuyển nội bộ','transfer','primary'))+
    `<div class="metrics">${metric('Tiền thực thu tháng',yen(m.receipt),'Sau khoản đã chi hoàn','wallet')}
    ${metric('Lương & phụ cấp tháng',yen(m.wages),'Theo ngày nhận tiền','calendar')}
    ${metric('Còn phải thu',yen(m.unpaid),'Toàn bộ đơn trong sổ','clock')}
    ${metric('Mốc lương cá nhân',yen(state.settings.wageTarget),'Chỉ là mục tiêu, không xác nhận pháp lý','leaf')}</div>
    <div class="toolbar"><div class="tabs">${tabs.map(([id,label])=>
      `<button class="tab ${financeTab===id?'active':''}" data-finance-tab="${id}">${tr(label)}</button>`).join('')}</div>
    ${btn(icon('down')+' Xuất CSV','finance-csv','',`data-kind="${csvKind}"`)}</div>
    ${calendar?calendarView():financeControls(financeTab)+`<section class="panel"><div class="table-scroll"><table>
    <thead><tr><th>${tr('Ngày')}</th><th>${tr(cash?'Giao dịch / đơn':'Ghi chú')}</th><th>${tr(cash?'Tài khoản':'Giờ × đơn giá')}</th>
    <th class="align-right">${tr(cash?'Quy đổi JPY':'Lương gộp')}</th></tr></thead>
    <tbody>${rows.length?rows.map(row=>`<tr><td>${dateLabel(row.date)}</td>
    <td>${cash?`${e(tr(paymentKinds[row.kind]))}<span class="secondary">${e(state.orders.find(o=>o.id===row.orderId)?.no||'')}</span>`:e(row.note)}</td>
    <td>${cash?e(method(row.account))+(row.destination?' → '+e(method(row.destination)):''):e(row.hours)+' giờ × '+yen(row.rate)}</td>
    <td class="align-right">${yen(cash?row.amount:add(mul(row.hours,row.rate),row.allowance))}</td></tr>`).join(''):
    `<tr><td colspan="4">${tr('Không có bản ghi phù hợp.')}</td></tr>`}</tbody></table></div>
    <div class="panel-foot">${rows.length} ${tr('bản ghi')}</div></section>`}`;
}

function exportFinanceCSV(kind) {
  const cash=kind==='finance-cash';
  const rows=kind==='wage-calendar'?state.wages.filter(w=>w.date.startsWith(wageMonth+'-')):financeRows(cash?'cash':'wages');
  const data=cash?[
    ['Ngày','Giao dịch','Mã đơn','Tài khoản','Đến tài khoản','Quy đổi JPY'],
    ...rows.map(r=>[r.date,paymentKinds[r.kind],state.orders.find(o=>o.id===r.orderId)?.no||'',
      method(r.account),r.destination?method(r.destination):'',r.amount])
  ]:[
    ['Ngày nhận','Giờ','Đơn giá JPY','Phụ cấp JPY','Lương gộp JPY','Ghi chú'],
    ...rows.map(w=>[w.date,w.hours,w.rate,w.allowance,add(mul(w.hours,w.rate),w.allowance),w.note])
  ];
  download(new Blob([csvDocument(data)],{type:'text/csv;charset=utf-8'}),
    'CamShop-'+(cash?'dong-tien':'luong')+'-'+(kind==='wage-calendar'?wageMonth:today())+'.csv');
  notify('Đã xuất CSV theo bộ lọc hiện tại.');
}

function calendarView() {
  const firstDay=new Date(wageMonth+'-01T00:00:00Z').getUTCDay();
  const blanks='<div class="calendar-blank" aria-hidden="true"></div>'.repeat(firstDay);
  const days=Array.from({length:M.monthEnd(...wageMonth.split('-'))},(_,i)=>{
    const date=wageMonth+'-'+String(i+1).padStart(2,'0');
    const entries=state.wages.filter(w=>w.date===date);
    return `<div class="${entries.length?'wage-day':''}"><b>${i+1}</b>
      ${entries.map(w=>`<span>${e(w.hours)} ${language()==='ja'?'時間':'giờ'}</span><small>${yen(add(mul(w.hours,w.rate),w.allowance))}</small>`).join('')}</div>`;
  });
  return `<section class="panel"><div class="panel-head calendar-head"><h2>${tr('Lịch lương')}</h2>
    <label class="field">${tr('Tháng nhận lương')}<input type="month" id="wage-month" value="${e(wageMonth)}"></label>
    ${btn('Ghi lương','new-wage','small')}</div><div class="panel-body">
    <div class="calendar">${(language()==='ja'?['日','月','火','水','木','金','土']:['CN','T2','T3','T4','T5','T6','T7']).map(d=>`<strong>${d}</strong>`).join('')}
    ${blanks}${days.join('')}</div><p class="chart-caption">${tr('Theo ngày nhận lương.')}</p></div></section>`;
}
function reportsView(){const year=today().slice(0,4),m=metrics(state,period),rows=bestProducts();return heading('Báo cáo cửa hàng','Số liệu để chọn hàng tốt hơn cho lần nhập tiếp theo.',periodSelect()+btn('Xuất toàn bộ tháng','monthly-report')+btn(icon('down')+' Xuất CSV','csv','primary',`data-kind="${reportTab==='products'?'products':'month'}"`))+`<div class="metrics">${metric('Doanh thu thuần',yen(m.revenue),'Theo khoảng đang chọn','chart')}${metric('Giá vốn đã bán',yen(m.cogs),'Hàng chưa bán vẫn ở tồn kho','box')}${metric('Lợi nhuận tạm tính',yen(m.profit),'Đơn chưa gửi dùng phí bì dự kiến','leaf')}${metric('Tổng vốn nhập',yen(m.totalImports),`Quần áo ${yen(m.imports)} · Vật tư ${yen(m.materialImports)}`,'down')}</div><div class="notice info">Quy đổi tham khảo: ${yen(m.profit)} ≈ ${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0}).format(Number(mul(m.profit,state.settings.fx)))} ₫ lợi nhuận · ${e(state.settings.fx)} VND/JPY. Sổ gốc vẫn tính bằng JPY.</div><div class="toolbar"><div class="tabs">${[['products','Theo sản phẩm'],['months','Theo tháng'],['lots','Theo lô nhập']].map(([id,t])=>`<button class="tab ${reportTab===id?'active':''}" data-report-tab="${e(id)}">${tr(t)}</button>`).join('')}</div><div class="actions">${btn('CSV đơn','csv','small',`data-kind="orders"`)}${btn('CSV tồn kho','csv','small',`data-kind="stock"`)}</div></div>${reportTab==='products'?`<section class="panel"><div class="table-scroll"><table><thead><tr><th>${tr('Sản phẩm')}</th><th>${tr('Đã bán ròng')}</th><th>${tr('Tiền hàng trước hoàn')}</th><th>${tr('Lãi gộp trước hoàn')}</th><th>Tồn trên 60 ngày</th></tr></thead><tbody>${rows.map(r=>`<tr><td><div class="list-product">${picture(r.p)}<div>${e(r.p.name)}<span class="secondary">${e(r.p.sku)}</span></div></div></td><td>${r.qty}</td><td>${yen(r.revenue)}</td><td>${yen(r.gross)}</td><td>${agedStock(state,r.p.id)} chiếc</td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${tr("Bảng sản phẩm minh họa lãi gộp trước hoàn; lãi sau hoàn và phí gửi xem ở tổng quan hoặc chi tiết đơn.")}</div></section>`:reportTab==='months'?`<section class="panel"><div class="table-scroll"><table><thead><tr><th>${tr('Tháng')}</th><th>${tr('Doanh thu')}</th><th>${tr('Giá vốn')}</th><th>${tr('Lợi nhuận')}</th><th>${tr('Tổng vốn nhập')}</th><th>${tr('Lương')}</th></tr></thead><tbody>${Array.from({length:12},(_,i)=>{const mm=String(i+1).padStart(2,'0'),r=metrics(state,[`${year}-${mm}-01`,`${year}-${mm}-${M.monthEnd(year,mm)}`]);return `<tr><td>Tháng ${i+1}</td><td>${yen(r.revenue)}</td><td>${yen(r.cogs)}</td><td>${yen(r.profit)}</td><td>${yen(r.totalImports)}</td><td>${yen(r.wages)}</td></tr>`;}).join('')}</tbody></table></div></section>`:`<section class="panel"><div class="table-scroll"><table><thead><tr><th>${tr('Lô / sản phẩm')}</th><th>${tr('Ngày nhập')}</th><th>${tr('Nhập')}</th><th>${tr('Còn')}</th><th>${tr('Tỷ lệ xuất ròng')}</th><th>${tr('Vốn / chiếc')}</th></tr></thead><tbody>${state.lots.map(l=>`<tr><td>${e(product(l.productId)?.name)}<span class="secondary">#${l.id.slice(0,8)}</span></td><td>${dateLabel(l.date)}</td><td>${l.qty}</td><td>${M.lotAvailable(state,l.id)}</td><td>${Math.round((l.qty-M.lotAvailable(state,l.id))/l.qty*100)}%</td><td>${yen(div(l.cost,l.qty))}</td></tr>`).join('')}</tbody></table></div></section>`}`;}
function settingsView(){return heading('Cài đặt & dữ liệu','Không gian riêng, thông tin rõ ràng và một bản sao an tâm.')+`<div class="toolbar"><label class="field">Tiếng Việt / 日本語
<select name="ui-language"><option value="vi" ${language()==='vi'?'selected':''}>Tiếng Việt</option>
<option value="ja" ${language()==='ja'?'selected':''}>日本語</option></select></label></div><div class="notice success">${tr('Dùng ZIP đầy đủ để chuyển sổ và ảnh giữa iPhone và Mac.')}</div><div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>${tr('Thanh toán')}</h2><p>${tr("Đổi tên vẫn giữ lịch sử theo mã phương thức.")}</p></div>${btn('Thêm','new-method','small')}</div><div class="panel-body">${state.methods.filter(m=>!m.hidden).map(m=>`<div class="method-row"><div><h3>${e(m.name)} ${m.id===state.settings.defaultMethod?badge('Mặc định','green'):''}</h3><p>${e(m.details)||'Chưa có thông tin nhận tiền'}</p></div><div class="actions">${btn(icon('edit'),'edit-method','small',`data-id="${e(m.id)}" aria-label="Sửa ${e(m.name)}"`)}${btn('Mặc định','default-method','small',`data-id="${e(m.id)}"`)}${btn(icon('trash'),'hide-method','small',`data-id="${e(m.id)}" aria-label="Ẩn ${e(m.name)}"`)}</div></div>`).join('')}</div></section><section class="panel"><div class="panel-head"><div><h2>${tr('Sao lưu & chuyển sổ')}</h2><p>${tr('Nhập ZIP có ảnh hoặc JSON từ CamShop.')}</p></div>${icon('box')}</div><div class="panel-body"><div class="info-row"><span>${tr('Lần thay đổi gần nhất')}</span><strong>${state.modifiedAt?new Date(state.modifiedAt).toLocaleString(language()==='ja'?'ja-JP':'vi-VN',{timeZone:'Asia/Tokyo'}):'—'}</strong></div><div class="info-row"><span>${tr('Sản phẩm / đơn / ảnh')}</span><strong>${state.products.length} / ${state.orders.length} / ${state.products.reduce((a,p)=>a+(p.images?.length||0),0)}</strong></div><div class="stack-actions">${btn(icon('down')+' Xuất ZIP đầy đủ','export','primary')}${btn('Lưu ZIP vào Google Drive','prepare-drive')}${btn(icon('up')+' Nhập & so sánh sổ','import')}${btn(icon('clock')+' Lịch sử hoàn tác ('+history.length+'/3)','history')}</div><p class="chart-caption">${tr("Không ghép hai sổ tự động. Tệp thiếu ngày thay đổi sẽ được cảnh báo.")}</p></div></section></div><div class="bottom-grid"><section class="panel"><div class="panel-head"><div><h2>${tr('Giá mặc định & mục tiêu')}</h2><p>${tr("Giá bì thực mua được quản lý ở Kho vật tư.")}</p></div>${btn('Chỉnh sửa','edit-settings','small')}</div><div class="panel-body">${[['Phí thu khách · bì xanh',yen(state.settings.light)],['Phí thu khách · bì đỏ',yen(state.settings.plus)],['Tỷ giá báo cáo',state.settings.fx+' VND / JPY'],['Mục tiêu thu nhập phụ',yen(state.settings.sideTarget)],['Mục tiêu lương',yen(state.settings.wageTarget)],['Mốc bảo hiểm tham khảo',yen(state.settings.insuranceTarget)]].map(([k,v])=>`<div class="info-row"><span>${tr(k)}</span><strong>${v}</strong></div>`).join('')}<p class="chart-caption">${tr("Các mốc là mục tiêu cá nhân, không xác nhận điều kiện thuế/bảo hiểm.")}</p></div></section><section class="panel"><div class="panel-head"><div><h2>${tr('Nhận diện CamShop')}</h2><p>${tr("Bộ thiết kế bạn đã chốt.")}</p></div></div><div class="panel-body identity"><img src="assets/avatar-wordmark.png" alt="Avatar mascot CamShop"><div><h3>${tr("Ấm áp. Gọn gàng. Của bạn.")}</h3><p class="subtitle">${tr("Logo C quả cam · cam đào, hồng đất, kem và tím mận.")}</p><div class="actions spacer">${btn('Hướng dẫn sử dụng','roadmap','small')}<a class="btn small" href="./classic.html">${tr('Quản lý chứng từ nâng cao')}</a>${btn('Đặt lại sổ','reset','small danger')}</div></div></div></section></div>`;}

function captureDraftFields(){draft.filtersOpen=Boolean(el('#picker-options')?.open);const values=Object.fromEntries([...el('#modal').querySelectorAll('[name]')].map(x=>[x.name,x.value]));Object.assign(draft.values,values);for(const l of draft.lines){const row=el(`[data-draft-line="${CSS.escape(l.productId)}"]`);if(row){l.qty=+row.querySelector('[data-qty]').value;l.amount=row.querySelector('[data-amount]').value;
 if(draft.type==='purchase'){
   l.currency=row.querySelector('[data-currency]').value;
   l.fx=row.querySelector('[data-fx]').value;
 }}}}
function draftData(){captureDraftFields();return {...draft.values,lines:draft.lines.map(l=>({productId:l.productId,qty:l.qty,...(draft.type==='order'?{price:M.money(l.amount)}:{total:M.money(l.amount),currency:l.currency||draft.values.currency,fx:M.money(l.fx||draft.values.fx)})})),fx:M.money(draft.values.fx||1),freight:M.money(draft.values.freight||0),charged:M.money(draft.values.charged||0),other:M.money(draft.values.other||0)};}
function startDraft(type,options={}){if(options.lines?.some(l=>!activeProduct(product(l.productId)))) throw Error('Phiếu có sản phẩm đã lưu trữ. Khôi phục sản phẩm trước khi sao chép.');draft={type,lines:options.lines||[],values:{date:today(),customerName:options.customerName||'',methodId:state.settings.defaultMethod,shippingMethod:'light',packQty:'1',charged:state.settings.light,other:'0',supplier:'',currency:state.settings.importCurrency,fx:state.settings.lastFX,freight:'0',allocation:'quantity',...options.values},query:'',category:'',subcategory:'',size:'',includeOut:false,chargedTouched:false};modalType=type;renderDraft();}
const normalizeSearch = value => value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d');
function pickerCandidates() {
  return state.products.filter(activeProduct).map(p=>({p,qty:stock(state,p.id)}))
    .filter(({qty})=>draft.type!=='order'||draft.includeOut||qty>0);
}
function pickerFilters() {
  const d=draft, products=pickerCandidates().map(row=>row.p);
  const grouped=products.filter(p=>!d.category||p.category===d.category);
  const typed=grouped.filter(p=>!d.subcategory||p.subcategory===d.subcategory);
  const choices=(all,items)=>[['',tr(all)],...[...new Set(items.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi')).map(x=>[x,x])];
  return select('Nhóm','picker-category',d.category,choices('Tất cả nhóm',products.map(p=>p.category)),false)+
    select('Loại','picker-type',d.subcategory,choices('Tất cả loại',grouped.map(p=>p.subcategory)),false)+
    select('Size','picker-size',d.size,choices('Tất cả size',typed.map(p=>p.size)),false)+
    (d.type==='order'?select('Lọc tồn kho','picker-stock',d.includeOut?'all':'in',[['in','Còn hàng'],['all','Tất cả']]):'')+
    btn('Xóa bộ lọc','reset-picker','small');
}
function pickerRows(){
  const d=draft, terms=normalizeSearch(d.query.trim()).split(/\s+/).filter(Boolean);
  return pickerCandidates().filter(({p})=>{
    if((d.category&&p.category!==d.category)||(d.subcategory&&p.subcategory!==d.subcategory)||(d.size&&p.size!==d.size))return false;
    const text=normalizeSearch([p.name,p.sku,p.color,p.size,p.category,p.subcategory].join(' '));
    return terms.every(term=>text.includes(term));
  }).sort((a,b)=>(b.qty>0)-(a.qty>0)||a.p.name.localeCompare(b.p.name,'vi'));
}
function pickerHTML(rows){
  const d=draft;
  if(!rows.length)return `<p class="muted">${tr('Chưa có sản phẩm phù hợp')}</p>`;
  return rows.map(({p,qty})=>`<button type="button" class="picker-item ${(d.bulk?.has(p.id)||d.lines.some(l=>l.productId===p.id))?'chosen':''}"
    data-action="pick" data-id="${e(p.id)}" ${d.type==='order'&&qty===0?'disabled':''}>
    ${picture(p)}<strong>${e(p.name)}</strong><small>${[p.sku,p.color,p.size].filter(Boolean).map(e).join(' · ')} · ${tr('Số tồn')} ${qty}</small></button>`).join('');
}
function bulkPicker(rows) {
 if(draft.type!=='purchase')return '';
 return btn(`Chọn cả ${rows.length} mẫu`,'pick-all','',rows.length?'':'disabled')+
   (draft.bulk?.size?btn(`Thêm ${draft.bulk.size} mẫu vào phiếu`,'pick-apply','primary'):'');
}
function refreshPurchasePicker(){
 const rows=pickerRows();
 el('#picker-count').textContent=rows.length+' '+tr('sản phẩm phù hợp');
 el('#picker-grid').innerHTML=pickerHTML(rows);
 el('#bulk-picker').innerHTML=bulkPicker(rows);
}
function pickerChips(){
  const chips=[['category',draft.category],['subcategory',draft.subcategory],['size',draft.size],
    ['includeOut',draft.includeOut?tr('Tất cả'):'']];
  return chips.filter(([,value])=>value).map(([key,value])=>
    btn(e(value)+' ×','remove-picker-filter','small',
      `data-id="${key}" aria-label="${tr('Bỏ bộ lọc')} ${e(value)}"`)).join('');
}
function renderDraft(){const d=draft,v=d.values,order=d.type==='order',rows=pickerRows();const body=`<div class="form-grid">${input('Ngày ghi nhận','date',v.date,'date')}${order?`${input('Khách hàng','customerName',v.customerName,'text','list="customer-suggestions" autocomplete="off" placeholder="Gõ để chọn khách quen…"')}<datalist id="customer-suggestions">${[...new Set(state.orders.map(o=>o.customerName))].map(n=>`<option value="${e(n)}">`).join('')}</datalist>`:input('Nhà cung cấp','supplier',v.supplier,'text','placeholder="Ví dụ: Nguồn hàng Hà Nội"')}</div><div class="section-label">${tr(order?'Chọn hàng để bán':'Các mặt hàng · chọn bằng ảnh')}</div><div class="filters"><div class="search">${icon('search')}<input id="picker-search" aria-label="${tr('Tìm sản phẩm để chọn')}" value="${e(d.query)}" placeholder="${tr('Tên, SKU, màu, size…')}"></div><p class="muted" id="picker-count" aria-live="polite">${rows.length} ${tr('sản phẩm phù hợp')}</p><div id="bulk-picker" class="actions">${bulkPicker(rows)}</div></div>
 <details id="picker-options" class="picker-options" ${d.filtersOpen?'open':''}><summary>${tr('Bộ lọc')}</summary>
 <div class="filters">${pickerFilters()}</div></details>
 <div class="actions picker-chips">${pickerChips()}</div>
 <div class="picker-grid" id="picker-grid">${pickerHTML(rows)}</div><div class="section-label">Đã chọn ${d.lines.length} mặt hàng · ${order?'Đơn giá JPY / chiếc':'Tổng tiền mỗi dòng'}</div>${d.lines.map(l=>{const p=product(l.productId);return `<div class="line-item" data-draft-line="${e(p.id)}"><span class="name draft-product">${order?'':`<button type="button" class="draft-thumb" data-action="draft-photo" data-id="${e(p.id)}" aria-label="Xem ảnh ${e(p.name)}">${picture(p)}</button>`}<span>${e(p.name)}<small>${e(p.sku)} · ${e(p.size)}</small></span></span><input data-qty aria-label="Số chiếc ${e(p.name)}" value="${l.qty}" type="number" min="1" step="1" enterkeyhint="next"><input data-amount aria-label="${order?'Giá bán':'Tổng tiền'} ${e(p.name)}" value="${e(l.amount)}" inputmode="decimal" enterkeyhint="next"><button type="button" data-action="pick" data-id="${e(p.id)}" aria-label="Bỏ ${e(p.name)}">${icon('close')}</button>
 ${order?'':`<div class="line-currency"><label>Tiền dòng <select data-currency><option value="VND" ${(l.currency||v.currency)==='VND'?'selected':''}>VND</option><option value="JPY" ${(l.currency||v.currency)==='JPY'?'selected':''}>JPY</option></select></label><label>Tỷ giá dòng <input data-fx inputmode="decimal" value="${e(l.fx||v.fx)}"></label><small data-unit-cost></small><div data-draft-photo hidden>${picture(p)}</div></div>`}</div>`;}).join('')}${order?`<div class="section-label">${tr("Thanh toán & gửi hàng")}</div><div class="form-grid">${select('Phương thức thanh toán','methodId',v.methodId,state.methods.filter(m=>!m.hidden).map(m=>[m.id,m.name]),false)}${select('Phương thức vận chuyển','shippingMethod',v.shippingMethod,[['light','Letter Pack Light · xanh'],['plus','Letter Pack Plus · đỏ'],['cod','Người nhận trả cước · 着払い']])}${input('Số bì / kiện','packQty',v.packQty,'number','min="1" step="1"')}${input('Phí vận chuyển thu khách (JPY)','charged',v.charged,'text','inputmode="decimal"')}${input('Chi phí gửi khác (JPY)','other',v.other,'text','inputmode="decimal"')}<label class="field">${tr('Ghi chú')}<textarea name="note">${e(v.note||'')}</textarea></label></div>`:`<div class="section-label">${tr("Tiền hàng & phí nhập chung")}</div><div class="form-grid">${select('Tiền tệ phí nhập','currency',v.currency,[['VND','VND · Đồng Việt Nam'],['JPY','JPY · Yên Nhật']])}${input('Tỷ giá phí nhập · VND/JPY','fx',v.fx,'text','inputmode="decimal"')}${input('Tổng phí nhập','freight',v.freight,'text','inputmode="decimal"')}${select('Phương thức thanh toán','methodId',v.methodId,state.methods.filter(m=>!m.hidden).map(m=>[m.id,m.name]),false)}${select('Chia phí nhập theo','allocation',v.allocation,[['quantity','Số chiếc'],['value','Giá trị tiền hàng']])}</div>`}<div class="estimate" id="draft-estimate"></div>`;
 openModal(order?'Tạo đơn bán':'Nhập hàng',body,foot('review-draft','Xem lại '+icon('arrow')),order?'Bước Xem lại có lựa chọn Đã thu đủ và Đã gửi.':'Tổng tiền và tỷ giá theo dòng, phí nhập phân bổ theo lô');calcDraft();}
function calcDraft(){const box=el('#draft-estimate');if(!box||!draft)return;try{const data=draftData();if(!data.lines.length){box.innerHTML=`<small>${tr("Chọn sản phẩm ở trên để xem giá vốn và tổng tiền.")}</small>`;return;}if(draft.type==='order'){const raw={...data,customerName:data.customerName||'Khách xem trước'},res=M.createOrder(state,raw),o=res.order,p=profit(res.state,o);box.innerHTML=`<div class="info-row"><span>${tr("Giá vốn quần áo")}</span><strong>${yen(sum(o.lines.map(l=>mul(l.qty,l.cost))))}</strong></div><div class="info-row"><span>${tr("Bì / gửi hàng dự kiến")}</span><strong>${yen(shippingCost(res.state,o))}</strong></div><div class="info-row"><span>${tr("Khách phải trả")}</span><strong>${yen(total(o))}</strong></div><div class="info-row"><span>${tr("Lãi tạm tính cả đơn")}</span><strong class="large ${cmp(p,0)<0?'negative':''}">${yen(p)}</strong></div>${o.lines.map(l=>`<div class="info-row"><span>${e(product(l.productId).name)} · lãi gộp / chiếc</span><strong>${yen(sub(l.price,l.cost))}</strong></div>`).join('')}<small>${cmp(p,0)<0?'⚠ Giá bán đang thấp hơn tổng giá vốn và phí.':'Giá vốn lấy lô cũ còn hàng trước. Bì sẽ trừ khi xác nhận gửi.'}</small>`;}else{const n=M.receivePurchase(state,data),p=n.purchases.at(-1),lots=n.lots.filter(l=>l.receiptId===p.id);box.innerHTML=receiptTotals(p);
 lots.forEach((lot,i)=>{el(`[data-draft-line="${lot.productId}"] [data-unit-cost]`).innerHTML=lotCostText(lot,p.lines[i],p);});}}catch(err){el('#modal').querySelectorAll('[data-unit-cost]').forEach(x=>x.textContent='');box.innerHTML=`<small class="negative">${e(err.message)}</small>`;}}
let reviewed;
function reviewOrderStatus(order) {
  const shipping=draft.shipOnSave;
  return `<div class="section-label">${tr('Thanh toán và giao hàng')}</div>
    ${cmp(total(order),0)>0?`<label class="review-payment">
      <input type="checkbox" name="paid-in-full" ${draft.paidInFull?'checked':''}>
      <span><strong>${tr('Đã thu đủ')}</strong><small>${yen(total(order))} · ${e(method(order.methodId))}</small></span>
    </label>`:''}
    <label class="review-payment">
      <input type="checkbox" name="ship-on-save" ${shipping?'checked':''}>
      <span><strong>${tr('Đã gửi')}</strong><small>${tr('Ghi ngày gửi theo giờ Nhật và trừ vật tư nếu dùng Letter Pack.')}</small></span>
    </label>
    <div id="review-shipping" ${shipping?'':'hidden'}>
      ${input('Mã tracking','review-tracking',draft.shipTracking||'')}
      <label class="review-payment">
        <input type="checkbox" name="review-without-tracking" ${draft.shipWithoutTracking?'checked':''}>
        ${tr('Gửi trước, bổ sung mã theo dõi sau')}
      </label>
    </div>
    <p class="muted">${tr('Mặc định: Chưa thu và Chờ gửi.')}</p>`;
}
function reviewDraft(){const data=draftData();reviewed=draft.type==='order'?M.createOrder(state,data).state:M.receivePurchase(state,data);const last=draft.type==='order'?reviewed.orders.at(-1):reviewed.purchases.at(-1);const body=draft.type==='order'?`${reviewOrderStatus(last)}<div class="detail-item"><span>Khách hàng</span><strong>${e(last.customerName)}</strong></div>${last.lines.map(l=>`<div class="detail-item"><span>${e(product(l.productId).name)} × ${l.qty}</span><strong>${yen(mul(l.qty,l.price))}</strong></div>`).join('')}<div class="estimate"><div class="info-row"><span>${tr("Khách phải trả")}</span><strong>${yen(total(last))}</strong></div><div class="info-row"><span>${tr("Lãi tạm tính")}</span><strong class="large">${yen(profit(reviewed,last))}</strong></div></div>`:`<div class="detail-item"><span>Nhà cung cấp</span><strong>${e(last.supplier)}</strong></div>${last.lines.map(l=>`<div class="detail-item"><span>${e(product(l.productId).name)} × ${l.qty}</span><strong>${e(l.total)} ${e(l.currency||last.currency)}</strong></div>`).join('')}<div class="estimate"><div class="info-row"><span>${tr("Tổng vốn sau phí")}</span><strong class="large">${yen(last.cost)}</strong></div></div>`;
 openModal('Xem lại trước khi lưu',body,btn('Quay lại','back-draft')+btn('Xác nhận lưu','save-draft','primary'));}
function orderDetail(id){const o=state.orders.find(o=>o.id===id);if(!o)return;modalType='detail';const refunds=state.refunds.filter(r=>r.orderId===id);openModal(tr('Chi tiết đơn')+' '+o.no,`<div class="detail-top"><div><h2>${e(o.customerName)}</h2><small>${dateLabel(o.date)} · ${e(method(o.methodId))}</small></div><div class="actions">${status(o)}${payBadge(o)}</div></div><div class="detail-section">${o.lines.map(l=>`<div class="list-product">${picture(product(l.productId))}<div><b>${e(product(l.productId).name)}</b><small class="secondary">${e(product(l.productId).color)} · Size ${e(product(l.productId).size)} · ${l.qty} chiếc</small></div><strong class="amount">${yen(mul(l.qty,l.price))}</strong></div>`).join('')}</div><div class="detail-split"><div class="detail-section"><h3>${tr('Thanh toán')}</h3>${[['Giá trị sau hoàn',due(state,o)],['Đã thu ròng',paid(state,o)],['Còn phải thu / cần hoàn',balance(state,o)]].map(([k,v])=>`<div class="info-row"><span>${k}</span><strong>${yen(v)}</strong></div>`).join('')}<div class="actions">${cmp(balance(state,o),0)>0?btn('Thu tiền','payment','small primary',`data-id="${e(id)}"`):''}${cmp(balance(state,o),0)<0?btn('Chi hoàn tiền','payout','small',`data-id="${e(id)}"`):''}${btn('Ghi hoàn hàng','refund','small',`data-id="${e(id)}"`)}</div></div><div class="detail-section"><h3>${tr('Gửi hàng')}</h3><div class="info-row"><span>${o.shipping.type==='cod'?'Người nhận trả cước':e(state.materials.find(m=>m.id===o.shipping.type)?.name)}</span><strong>${o.shipping.qty} bì</strong></div><div class="info-row"><span>Phí thu khách</span><strong>${yen(o.shipping.charged)}</strong></div><div class="info-row"><span>Giá vốn gửi ${o.status==='pending'?'dự kiến':'thực dùng'}</span><strong>${yen(shippingCost(state,o))}</strong></div>${o.tracking?`<div class="info-row"><span>Tracking</span>${trackingView(o.tracking)}</div>`:''}<div class="actions">${o.status==='pending'?btn('Xác nhận gửi','ship','small primary',`data-id="${e(id)}"`):o.status==='shipped'?btn('Hoàn tất đơn','complete','small',`data-id="${e(id)}"`):''}${btn('Sửa tracking','tracking','small',`data-id="${e(id)}"`)}</div></div></div><div class="estimate"><div class="info-row"><span>Lãi ${o.status==='pending'?'tạm tính':'của đơn'}</span><strong class="large">${yen(profit(state,o))}</strong></div><small>${tr("Đã trừ vốn quần áo và bì/gửi hàng, đã xét hoàn hàng. Chưa gồm chi phí khác.")}</small></div>${refunds.length?`<div class="notice">${refunds.length} phiếu hoàn · tổng ${yen(refundedValue(refunds))}. Chi hoàn tiền được ghi riêng.</div>`:''}<div class="actions">${btn(icon('copy')+' Soạn tin cho khách','message','',`data-id="${e(id)}"`)}${btn('Sao chép đơn','repeat-order','',`data-id="${e(id)}"`)}</div>`,btn('Đóng','close'));}
const refundedValue=rs=>sum(rs.map(r=>r.amount));
function paymentLimit(order, kind) {
  const remaining=balance(state,order);
  return kind==='refund'?sub(0,remaining):remaining;
}
function paymentValues() {
  const currency=dataValue('currency');
  const foreign=currency==='VND';
  const fx=foreign?M.money(dataValue('fx')):'1';
  const amount=M.money(dataValue('amount'));
  if(cmp(fx,0)<=0)throw Error('Tỷ giá phải lớn hơn 0.');
  if(cmp(amount,0)<=0)throw Error('Nhập số tiền lớn hơn 0.');
  const converted=foreign?div(amount,fx):amount;
  const limit=paymentLimit(state.orders.find(o=>o.id===selectedFile.id),selectedFile.kind);
  if(cmp(converted,limit)>0)throw Error(language()==='ja'?`換算額が${yen(limit)}を超えています。金額と通貨を確認してください。`:'Số tiền quy đổi vượt '+yen(limit)+'. Kiểm tra số tiền và đơn vị JPY/VND.');
  return {currency,fx,amount,converted};
}
function updatePaymentPreview() {
  const output=el('#payment-preview');
  if(!output)return;
  const foreign=dataValue('currency')==='VND';
  el('#payment-fx').hidden=!foreign;
  el('#payment-unit').textContent=foreign?'VND':'JPY';
  try {
    const {converted}=paymentValues();
    output.textContent=(language()==='ja'?'円換算：':'Quy đổi: ')+converted+' JPY';
  } catch(error) {output.textContent=tr(error.message);}
}
function openPayment(id,kind='receipt') {
  const order=state.orders.find(o=>o.id===id);
  const remaining=paymentLimit(order,kind);
  modalType='payment';
  selectedFile={id,kind};
  openModal(kind==='refund'?'Chi hoàn tiền':'Thu tiền đơn '+order.no,
    `<div class="notice info">${e(order.customerName)} · ${kind==='refund'?'Cần trả khách':'Còn phải thu'} ${yen(remaining)}</div>
    <div class="form-grid">${input('Ngày giao dịch','date',today(),'date')}
    ${select('Tài khoản nhận / trả','account',order.methodId,state.methods.filter(m=>!m.hidden||m.id===order.methodId).map(m=>[m.id,m.name]),false)}
    ${select('Tiền tệ','currency','JPY',[['JPY','JPY'],['VND','VND']])}
    <div id="payment-fx" hidden>${input('VND cho 1 JPY','fx',state.settings.fx,'text','inputmode="decimal"')}</div>
    <label class="field">${tr('Số tiền thực nhận / trả')} (<span id="payment-unit">JPY</span>)
    <input name="amount" value="${e(remaining)}" inputmode="decimal"></label></div>
    <p class="estimate" id="payment-preview" aria-live="polite"></p>`,foot('save-payment',kind==='refund'?'Ghi chi hoàn':'Ghi nhận thu tiền'));
  updatePaymentPreview();
}
function openShipping(id,trackingOnly=false){const o=state.orders.find(o=>o.id===id);modalType='ship';selectedFile={id,trackingOnly};let estimate='0';try{estimate=state.materials.some(m=>m.id===o.shipping.type)?allocationCost(M.allocateMaterial(state,o.shipping.type,o.shipping.qty)):'0';}catch{}openModal(trackingOnly?'Cập nhật tracking':'Đóng gói & xác nhận gửi',`<div class="notice ${trackingOnly?'info':''}">${trackingOnly?'Chỉ cập nhật mã theo dõi, không trừ vật tư.':o.shipping.qty===0?'Giữ phí vận chuyển đã ghi của đơn này.':o.shipping.type==='cod'?'Người nhận trả cước: không trừ bì Letter Pack.':`Sẽ dùng ${o.shipping.qty} ${e(state.materials.find(m=>m.id===o.shipping.type)?.label)}. Vốn bì ${yen(estimate)} được lấy từ lô cũ còn tồn.`}</div><div class="detail-item"><span>${o.no} · ${e(o.customerName)}</span><strong>${yen(due(state,o))}</strong></div>${input('Mã tracking','tracking',o.tracking,'text','placeholder="Dán mã, có thể bổ sung sau"')}<p class="chart-caption">${tr("Nhập mã trên vận đơn để mở trang tra cứu Japan Post.")}</p>
 ${trackingOnly?'':`<label class="review-payment" id="tracking-missing" ${o.tracking?'hidden':''}>
 <input type="checkbox" name="ship-without-tracking"><span>Gửi trước, bổ sung mã theo dõi sau</span></label>`}`,foot('save-shipping',trackingOnly?'Lưu tracking':'Xác nhận đã gửi'));}
function trackingURL(value) {
  const number=value.replace(/[\s-]/g,'');
  return /^\d{11,13}$/.test(number)
    ? 'https://trackings.post.japanpost.jp/services/srv/search/direct?locale=ja&reqCodeNo1='+number
    : '';
}
function trackingView(value) {
  const url=trackingURL(value);
  return url ? `<a target="_blank" rel="noopener noreferrer" href="${url}">${e(value)} ↗</a>` : e(value);
}
function japaneseMessage(order, mode) {
  const lines=order.lines.map(line=>{
    const item=product(line.productId);
    const details=[item.name,item.color,item.size?'サイズ '+item.size:''].filter(Boolean).join('・');
    return `・${details} × ${line.qty}：${yen(mul(line.qty,line.price))}`;
  }).join('\n');
  const greeting=`${order.customerName} 様\nCamShopをご利用いただきありがとうございます。`;
  const orderTotal=`ご注文金額（返品反映後）：${yen(due(state,order))}`;
  if(mode==='shipped'){
    const tracking=order.tracking?`追跡番号：${order.tracking}${trackingURL(order.tracking)?'\n'+trackingURL(order.tracking):''}`:'追跡番号は後ほどお知らせいたします。';
    return [greeting,`ご注文 ${order.no} を発送いたしました。`,lines,'',orderTotal,tracking].join('\n');
  }
  const remaining=balance(state,order);
  const needsPayment=cmp(remaining,0)>0;
  const account=state.methods.find(method=>method.id===order.methodId);
  const paymentInfo=needsPayment?
    `お支払い方法：${account?.name||''}\n${account?.details||'お支払い先はショップまでお問い合わせください。'}`:
    cmp(remaining,0)<0?'返金については別途ご案内いたします。':'ご入金を確認いたしました。';
  return [greeting,mode==='remind'?`ご注文 ${order.no} のお支払いについてご案内いたします。`:`ご注文 ${order.no} を承りました。`,
    lines,'',`送料：${yen(order.shipping.charged)}`,orderTotal,`入金済み：${yen(paid(state,order))}`,
    `お支払い残額：${yen(needsPayment?remaining:0)}`,paymentInfo].join('\n');
}
function messageText(o){const mode=dataValue('template')||'confirm';if(dataValue('message-language')==='ja')return japaneseMessage(o,mode);const lines=o.lines.map(l=>{const p=product(l.productId);return `• ${p.name} · ${p.color} · size ${p.size} × ${l.qty}: ${yen(mul(l.qty,l.price))}`;}).join('\n'),account=state.methods.find(m=>m.id===o.methodId);return mode==='shipped'?`CamShop chào ${o.customerName}! 🍊\nĐơn ${o.no} đã được gửi.\n${lines}\n\nTổng sau hoàn: ${yen(due(state,o))}\n${o.tracking?`Mã theo dõi: ${o.tracking}${trackingURL(o.tracking)?'\n'+trackingURL(o.tracking):''}`:'Mã tracking sẽ được bổ sung sau.'}\nCảm ơn bạn đã mua sắm cùng CamShop!`:`CamShop chào ${o.customerName}! 🍊\n${mode==='remind'?'Mình gửi thông tin khoản còn thanh toán cho':'Mình xác nhận'} đơn ${o.no}:\n${lines}\n\nPhí gửi thu khách: ${yen(o.shipping.charged)}\nTổng sau hoàn: ${yen(due(state,o))}\nĐã thanh toán: ${yen(paid(state,o))}\nCòn phải thanh toán: ${yen(cmp(balance(state,o),0)>0?balance(state,o):0)}\n${cmp(balance(state,o),0)>0?`Nhận tiền qua ${account?.name||''}:\n${account?.details||'Vui lòng liên hệ shop để nhận thông tin.'}`:'Shop đã ghi nhận thanh toán. Cảm ơn bạn!'}`;}
function openMessage(id){selectedFile={id};modalType='message';openModal('Soạn tin cho khách',`${select('Ngôn ngữ tin nhắn','message-language',language(),[['vi','Tiếng Việt'],['ja','日本語']],false)}${select('Mẫu tin nhắn','template','confirm',[['confirm','Xác nhận đơn'],['remind','Nhắc thanh toán còn thiếu'],['shipped','Thông báo đã gửi']])}<pre class="message-preview spacer" id="message-preview"></pre><p class="chart-caption">${tr("Bạn xem lại và tự dán vào Zalo / LINE. App không tự gửi tin.")}</p>`,btn('Đóng','close')+btn(icon('copy')+' Sao chép nội dung','copy-message','primary'));el('#message-preview').textContent=messageText(state.orders.find(o=>o.id===id));}
function productDetail(id){const p=product(id),lots=state.lots.filter(l=>l.productId===id);modalType='product';selectedFile={id};openModal(e(p.name),`<div class="product-detail-image">${picture(p)}</div><div class="actions">${stockBadge(p)}<span class="badge">${e(p.sku)}</span><span class="badge">${e(p.category)}</span></div><div class="gallery">${(p.images||[]).slice(1).map(src=>`<img src="${e(src)}" alt="Ảnh khác của ${e(p.name)}">`).join('')}</div><div class="info-row"><span>${tr("Màu / size")}</span><strong>${e(p.color)} / ${e(p.size)}</strong></div><div class="info-row"><span>${tr('Giá bán gợi ý')}</span><strong>${yen(p.price)}</strong></div><div class="info-row"><span>${tr("Giá trị tồn theo vốn")}</span><strong>${yen(stockCost(state,id))}</strong></div><div class="section-label">Lịch sử nhập</div>${lots.map(l=>{
 const receipt=state.purchases.find(x=>x.id===l.receiptId);
 const index=state.lots.filter(x=>x.receiptId===l.receiptId).findIndex(x=>x.id===l.id);
 const line=receipt?.lines[index];
 return `<div class="detail-item"><div><span>${dateLabel(l.date)} · Còn ${M.lotAvailable(state,l.id)} / ${l.qty}</span><small class="secondary">${line?lotCostText(l,line,receipt):roundedYen(div(l.cost,l.qty))+' / chiếc'}</small></div>${receipt?btn('Mở phiếu nhập','purchase-detail','small',`data-id="${e(receipt.id)}"`):''}</div>`;
 }).join('')||'<small>Chưa nhập kho.</small>'}<div class="actions spacer">${activeProduct(p)&&stock(state,id)>0?btn('Bán sản phẩm','sell','primary',`data-id="${e(id)}"`):''}${activeProduct(p)?btn('Nhập thêm','repeat-product','',`data-id="${e(id)}"`):''}${btn(p.archived?'Khôi phục':'Lưu trữ','archive-toggle','',`data-id="${e(id)}"`)}${btn('Sửa / thêm ảnh','edit-product','',`data-id="${e(id)}"`)}${btn('Chia sẻ ảnh','share-product','',`data-id="${e(id)}"`)}</div>`,btn('Đóng','close'),'Lưu trên thiết bị này',false);}
const garmentTypes = {
 'Áo':['Áo thun','Áo sơ mi','Blouse','Áo hai dây','Croptop','Áo len','Áo kiểu'],
 'Áo khoác':['Cardigan','Blazer','Áo khoác denim','Trench coat','Áo phao','Bomber'],
 'Quần':['Quần jeans','Quần tây','Quần ống suông','Quần short','Legging'],
 'Chân váy':['Chân váy mini','Chân váy midi','Chân váy maxi','Chân váy chữ A','Chân váy xếp ly'],
 'Đầm & jumpsuit':['Đầm suông','Đầm ôm','Đầm dây','Đầm sơ mi','Jumpsuit'],
 'Đồ bộ & đồ mặc nhà':['Đồ bộ','Đồ ngủ','Đồ mặc nhà'],
 'Đồ thể thao & đồ bơi':['Áo thể thao','Quần thể thao','Đồ bơi'],
 'Đồ lót':['Áo lót','Quần lót','Đồ định hình'],
 'Giày dép':['Giày thể thao','Giày bệt','Giày cao gót','Sandal','Boot'],
 'Túi & phụ kiện':['Túi xách','Túi đeo chéo','Thắt lưng','Mũ','Khăn','Trang sức'],
 'Khác':['Khác'],
};
function typeField(group,value=''){
 const choices=[...new Set([...(garmentTypes[group]||[]),...state.products.filter(p=>p.category===group).map(p=>p.subcategory).filter(Boolean),value].filter(Boolean))];
 return select('Loại sản phẩm','subcategory',value,[['','Chọn loại'],...choices.map(x=>[x,x]),['__custom','Thêm loại riêng…']]);
}
const productNameGroups = {
 'Áo thun & áo kiểu': ['Áo thun cổ tròn','Áo thun ôm','Áo thun cổ V','Áo thun sọc ngang','Áo thun tay dài','Áo croptop','Áo hai dây','Áo ba lỗ gân','Áo trễ vai','Áo lệch vai'],
 'Sơ mi & blouse': ['Áo sơ mi dáng rộng','Áo sơ mi cổ bẻ','Áo sơ mi linen','Áo sơ mi tay ngắn','Áo sơ mi sọc','Áo blouse tay phồng','Áo blouse cổ nơ','Áo blouse cổ vuông','Áo blouse peplum','Áo blouse tay loe'],
 'Áo len & áo khoác': ['Áo len cổ tròn','Áo len cổ lọ','Áo len gân tay dài','Áo len cổ tim','Áo cardigan dáng ngắn','Áo cardigan cài khuy','Áo blazer nữ','Áo khoác denim','Áo khoác trench','Áo khoác tweed'],
 'Chân váy': ['Chân váy chữ A','Chân váy mini','Chân váy midi xếp ly','Chân váy denim','Chân váy maxi','Chân váy midi xẻ tà','Chân váy bút chì','Chân váy satin','Chân váy hoa nhí','Chân váy quấn'],
 'Đầm': ['Đầm suông cổ vuông','Đầm midi hoa nhí','Đầm dây dáng dài','Đầm sơ mi','Đầm ôm dáng ngắn','Đầm tay phồng','Đầm chữ A','Đầm quấn cổ V','Đầm len cổ lọ','Đầm maxi hai dây'],
 'Quần & đồ bộ': ['Quần jeans ống đứng','Quần jeans ống rộng','Quần tây cạp cao','Quần suông linen','Quần short denim','Quần short cạp cao','Quần legging','Bộ áo và chân váy','Bộ áo và quần suông','Jumpsuit ống rộng'],
};
function productNamePicker(){
 const groups=Object.entries(productNameGroups);
 const count=groups.reduce((total,[,names])=>total+names.length,0);
 return `<label class="field">${tr('Chọn tên mẫu')}<select name="product-name-preset">
 <option value="">Chọn một trong ${count} mẫu</option>
 ${groups.map(([group,names])=>`<optgroup label="${e(group)}">${names.map(name=>`<option value="${e(name)}">${e(name)}</option>`).join('')}</optgroup>`).join('')}
 </select></label>`;
}
function openQuickProducts() {
  const products=state.products.filter(activeProduct).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  const groups=[...new Set([...Object.keys(garmentTypes),...products.map(p=>p.category)].filter(Boolean))];
  const types=[...new Set([...Object.values(garmentTypes).flat(),...products.map(p=>p.subcategory)].filter(Boolean))];
  const sizes=[...new Set(['XS','S','M','L','XL','2XL','Freesize',...products.map(p=>p.size)].filter(Boolean))];
  const suggestions=(id,values)=>`<datalist id="${id}">${values.map(v=>`<option value="${e(v)}"></option>`).join('')}</datalist>`;
  const field=(label,name,value,list)=>`<input name="${name}" aria-label="${label}" value="${e(value)}"
    list="${list}" maxlength="${name==='size'?200:80}">`;
  modalType='quick-products';
  openModal('Sửa nhanh sản phẩm',
    `${suggestions('quick-groups',groups)}${suggestions('quick-types',types)}${suggestions('quick-sizes',sizes)}
    <label class="field">${tr('Tìm tên hoặc SKU')}<input id="quick-product-search" type="search" autocomplete="off"></label>
    <div class="quick-products">${products.map(p=>`<div class="quick-product" data-product-id="${e(p.id)}"
    data-search="${e(normalizeSearch(p.name+' '+p.sku))}">
    <div class="list-product">${picture(p)}<div><b>${e(p.name)}</b><small class="secondary">${e(p.sku)}${p.images?.length?'':' · Chưa có ảnh'}</small></div></div>
    <div class="quick-product-fields">
    <label class="field">Nhóm${field('Nhóm','category',p.category,'quick-groups')}</label>
    <label class="field">Loại${field('Loại','subcategory',p.subcategory,'quick-types')}</label>
    <label class="field">Size${field('Size','size',p.size,'quick-sizes')}</label>
    </div></div>`).join('')||`<p>${tr("Chưa có sản phẩm đang bán.")}</p>`}</div>`,foot('save-quick-products'));
}
async function saveQuickProducts() {
  const fields=new Map([...el('#modal').querySelectorAll('[data-product-id]')].map(row=>[
    row.dataset.productId,Object.fromEntries([...row.querySelectorAll('input[name]')].map(input=>[input.name,input.value.trim()]))
  ]));
  const next=structuredClone(state);
  let changed=0;
  for(const p of next.products){
    const values=fields.get(p.id);
    if(!values)continue;
    values.category||='Khác';
    if(Object.entries(values).every(([key,value])=>(p[key]||'')===value))continue;
    for(const [key,value] of Object.entries(values)){
      if(value.length>(key==='size'?200:80))throw Error('Nhóm, loại hoặc size quá dài.');
    }
    Object.assign(p,values);
    changed++;
  }
  if(changed)await commit(next,'Đã cập nhật '+changed+' sản phẩm.');
  closeModal();
}
function newProduct(id){
 const p=id?product(id):{name:'',sku:'',category:'Áo',color:'',size:'M',price:'',images:[]};
 const groups=[...new Set([...Object.keys(garmentTypes),...state.products.map(p=>p.category)])];
 selectedFile={id,images:[...(p.images||[])]};modalType='product-form';
 openModal(id?'Sửa sản phẩm':'Thêm sản phẩm',`<div class="form-grid">
 <label class="field">Tên sản phẩm<input name="name" value="${e(p.name)}" placeholder="Nhập tên hoặc chọn trong danh sách tên mẫu"></label>
 ${productNamePicker()}${input('SKU','sku',p.sku||'CS-'+String(state.products.length+1).padStart(3,'0'))}
 ${select('Nhóm hàng','category',p.category,[...groups.map(x=>[x,x]),['__custom','Thêm nhóm riêng…']])}
 <div id="product-type">${typeField(p.category,p.subcategory)}</div>
 <div id="custom-group" hidden>${input('Tên nhóm riêng','customCategory')}</div>
 <div id="custom-type" hidden>${input('Tên loại riêng','customType')}</div>
 ${input('Chi tiết nổi bật','detail',p.detail,'text','placeholder="Ví dụ: xếp ly"')}
 ${input('Giá bán gợi ý (JPY)','price',p.price,'text','inputmode="decimal"')}${input('Kích cỡ','size',p.size)}
 <div class="wide"><p>${tr("Ảnh sản phẩm · tối đa 4 ảnh")}</p><div class="actions">
 ${btn('Chụp ảnh','capture-product')}${btn('Chọn ảnh có sẵn','choose-product')}
 </div><input id="product-camera" type="file" accept="image/*" capture="environment" hidden><input id="product-photos" type="file" accept="image/*" multiple hidden></div></div>
 <div class="gallery" id="photo-preview"></div>`,foot('save-product'));
 renderProductPhotos();
}
function renderProductPhotos(){
 el('#photo-preview').innerHTML=selectedFile.images.map((src,i)=>`<div><img src="${e(src)}" alt="Ảnh sản phẩm ${i+1}">${btn('Bỏ ảnh','remove-product-photo','small',`data-index="${i}"`)}</div>`).join('');
}
function openMaterial(id='plus',use=false){selectedFile={id,use};modalType='material';openModal(use?'Dùng vật tư ngoài đơn / hỏng':'Nhập vật tư đóng gói',`<div class="form-grid">${select('Loại vật tư','materialId',id,state.materials.map(m=>[m.id,m.name+' · '+m.unit]),false)}${input('Ngày ghi nhận','date',today(),'date')}${input('Số lượng','qty','1','number','min="1" step="1"')}${use?input('Lý do sử dụng','reason',''):input('Tổng tiền thực mua (JPY)','total','','text','inputmode="decimal"')}${use?'':input('Nơi mua / ghi chú','supplier','')}</div><div class="estimate" id="material-estimate"></div>`,foot('save-material',use?'Ghi nhận sử dụng':'Nhập vào kho'));materialEstimate();}
function materialEstimate(){const box=el('#material-estimate');if(!box)return;try{const qty=+dataValue('qty');box.innerHTML=selectedFile.use?`<small>Trừ ${qty} đơn vị từ các lô cũ còn tồn. Có thể hoàn tác lần ghi.</small>`:`<div class="info-row"><span>${tr("Giá vốn mỗi đơn vị")}</span><strong class="large">${qty>0?yen(div(M.money(dataValue('total')),qty)):'—'}</strong></div><small>${tr("Phí thu khách gợi ý được giữ riêng trong Cài đặt.")}</small>`;}catch{box.textContent='Nhập số lượng và tổng tiền hợp lệ.';}}
function purchaseLineBase(line, receipt) {
 return (line.currency||receipt.currency)==='VND' ? div(line.total,line.fx||receipt.fx) : line.total;
}
function lotCostText(lot, line, receipt) {
 const base=div(purchaseLineBase(line,receipt),lot.qty);
 const freight=div(sub(lot.cost,purchaseLineBase(line,receipt)),lot.qty);
 return `Giá mua ${roundedYen(base)} + phí nhập ${roundedYen(freight)} = <strong>giá vốn ${roundedYen(div(lot.cost,lot.qty))}/chiếc</strong>`;
}
function roundedYen(value) {
 return new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0}).format(Number(value))+'円';
}
function receiptTotals(receipt) {
 const base=sum(receipt.lines.map(line=>purchaseLineBase(line,receipt)));
 return `<div class="estimate"><div class="info-row"><span>Tiền hàng</span><strong>${roundedYen(base)}</strong></div><div class="info-row"><span>Phí nhập chung</span><strong>${roundedYen(sub(receipt.cost,base))}</strong></div><div class="info-row"><span>Tổng vốn sau phí</span><strong class="large">${roundedYen(receipt.cost)}</strong></div></div>`;
}
function receiptBody(receipt, source) {
 const lots=source.lots.filter(l=>l.receiptId===receipt.id);
 return `<div class="detail-item"><span>${e(receipt.supplier)}</span><strong>${dateLabel(receipt.date)}</strong></div>`+
 receipt.lines.map((line,i)=>{
  const p=product(line.productId),lot=lots[i];
  return `<div class="list-product">${picture(p)}<div><b>${e(p?.name)} × ${line.qty}</b><small class="secondary">Tiền hàng gốc: ${e(line.total)} ${e(line.currency||receipt.currency)}</small><small class="secondary">${lot?lotCostText(lot,line,receipt):''}</small></div></div>`;
 }).join('')+receiptTotals(receipt);
}
function purchaseDetail(id) {
 const receipt=state.purchases.find(p=>p.id===id);
 if(!receipt)return;
 modalType='purchase-detail';
 openModal('Chi tiết phiếu nhập',receiptBody(receipt,state),btn('Đóng','close')+btn('Nhập lại','repeat-purchase','primary',`data-id="${e(id)}"`));
}
function customerDetail(name){const orders=state.orders.filter(o=>o.customerName===name);openModal('Khách hàng · '+e(name),`<div class="detail-split"><div class="estimate"><small>${tr("Tổng mua sau hoàn")}</small><h2>${yen(sum(orders.map(o=>due(state,o))))}</h2></div><div class="estimate"><small>Tiền thực thu</small><h2>${yen(sum(orders.map(o=>paid(state,o))))}</h2></div></div>${orderTable(orders.reverse())}`,btn('Đóng','close')+btn('Tạo đơn cho khách','customer-order','primary',`data-name="${e(name)}"`));}
function wageForm(){modalType='wage';openModal('Ghi lương',`<div class="form-grid">${input('Ngày nhận lương','date',today(),'date')}${input('Số giờ làm · nhận số lẻ','hours','10.5','text','inputmode="decimal"')}${input('Đơn giá / giờ (JPY)','rate',state.settings.wageRate,'text','inputmode="decimal"')}${input('Phụ cấp (JPY)','allowance','0','text','inputmode="decimal"')}${input('Ghi chú / kỳ lương','note','Lương siêu thị')}</div><div id="wage-estimate" class="estimate"></div>`,foot('save-wage'));wageEstimate();}
function wageEstimate(){try{el('#wage-estimate').textContent=tr('Lương gộp')+': '+yen(add(mul(M.money(dataValue('hours')),M.money(dataValue('rate'))),M.money(dataValue('allowance'))));}catch{el('#wage-estimate').textContent='Nhập giờ, đơn giá và phụ cấp hợp lệ.';}}
function methodForm(id){const m=state.methods.find(m=>m.id===id)||{name:'',details:''};selectedFile={id};modalType='method';openModal(id?'Sửa phương thức thanh toán':'Thêm phương thức thanh toán',`${input('Tên hiển thị','name',m.name)}<label class="field spacer">${tr("Thông tin nhận tiền để chèn vào tin nhắn")}<textarea name="details">${e(m.details)}</textarea><small>${tr("Chỉ điền thông tin bạn muốn gửi cho khách.")}</small></label>`,foot('save-method'));}
function settingsForm(){modalType='settings';openModal('Giá mặc định & mục tiêu',`<div class="form-grid">${[['light','Phí thu khách · Light'],['plus','Phí thu khách · Plus'],['fx','Tỷ giá VND / JPY'],['wageRate','Mức lương JPY / giờ'],['sideTarget','Mục tiêu thu nhập phụ'],['wageTarget','Mục tiêu lương'],['insuranceTarget','Mốc bảo hiểm tham khảo']].map(([n,t])=>input(t,n,state.settings[n],'text','inputmode="decimal"')).join('')}</div>`,foot('save-settings'));}
function openRefund(id){const o=state.orders.find(o=>o.id===id);selectedFile={id};modalType='refund';openModal('Ghi hoàn hàng',`<div class="notice">${tr("Hoàn hàng giảm doanh thu. Chi tiền trả khách được ghi riêng để không trừ hai lần.")}</div>${o.lines.map((l,i)=>`<div class="line-item"><span class="name">${e(product(l.productId).name)}<small>Đã bán ${l.qty} chiếc</small></span><label class="field">Hoàn<input name="q${i}" value="0" type="number" min="0" max="${l.qty}" step="1"></label></div>`).join('')}<div class="form-grid spacer">${input('Tổng tiền giảm cho khách (JPY)','amount','0','text','inputmode="decimal"')}${select('Hàng nhận lại có bán tiếp được?','restock','yes',[['yes','Có · nhập lại kho'],['no','Không · không tăng tồn']])}</div>`,foot('save-refund','Xem lại phiếu hoàn'));}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
async function exportBackup() {
  download(await backup(),'CamShop-day-du-'+today()+'.zip');
  notify('Đã xuất ZIP gồm sổ và ảnh.');
}
let driveFile;
async function prepareDriveBackup() {
  driveFile=new File([await backup()],'CamShop-day-du-'+today()+'.zip',{type:'application/zip'});
  const canShare=typeof navigator.canShare==='function'&&navigator.canShare({files:[driveFile]});
  openModal('Lưu ZIP vào Google Drive',`<p>${canShare?'Bấm Chia sẻ ZIP rồi chọn Drive nếu hiện trong bảng chia sẻ.':
    'Tải ZIP về, sau đó mở Google Drive và tải tệp lên.'}</p>
    <div class="actions"><a class="btn" href="https://drive.google.com/" target="_blank" rel="noopener noreferrer">${tr('Mở Google Drive')}</a></div>`,
    btn('Đóng','close')+btn('Tải ZIP xuống','download-drive')+(canShare?btn('Chia sẻ ZIP','share-drive','primary'):''));
}

async function shareDriveBackup() {
  if(!driveFile) return;
  try {
    await navigator.share({files:[driveFile]});
  } catch (error) {
    if(error.name!=='AbortError') throw Error('Không mở được bảng chia sẻ. Hãy tải ZIP xuống rồi đưa lên Google Drive.');
  }
}

async function readImport(file) {
  if (!file) return;
  const doc = await readBackup(file);
  pendingImport = doc;
  const older = doc.modifiedAt && state.modifiedAt && Date.parse(doc.modifiedAt) < Date.parse(state.modifiedAt);
  const info = older ? 'CẢNH BÁO: Sổ trong tệp cũ hơn sổ hiện tại. Thay thế sẽ bỏ các thay đổi mới.'
    : doc.modifiedAt ? 'Kiểm tra hai sổ trước khi thay thế toàn bộ.' : 'Tệp chưa có ngày sửa sổ, chưa xác định được sổ nào mới hơn.';
  const summaries = [['Sổ trên thiết bị này',state],['Sổ trong tệp',doc.state]].map(([title,s]) =>
    `<div><h3>${title}</h3><div class="info-row"><span>Đơn bán</span><strong>${s.orders.length}</strong></div>
    <div class="info-row"><span>${tr('Sản phẩm')}</span><strong>${s.products.length}</strong></div>
    <div class="info-row"><span>${tr("Ảnh")}</span><strong>${s.products.reduce((n,p)=>n+p.images.length,0)}</strong></div>
    <small>Sửa sổ ${s.modifiedAt ? e(new Date(s.modifiedAt).toLocaleString('vi-VN')) : 'chưa rõ'}</small></div>`).join('');
  openModal('So sánh trước khi thay sổ',
    `<div class="notice ${older?'':'info'}">${info}</div><div class="backup-compare">${summaries}</div>
    ${btn('Xuất ZIP sổ hiện tại','export','soft')}
    <label class="field spacer">${tr("Nhập THAY THE để xác nhận")}<input name="confirm" autocomplete="off"></label>`,
    btn('Giữ sổ hiện tại','close')+btn('Nhập và thay thế','confirm-import','danger'));
  modalType='import';
}
function exportCSV(kind){let rows,name=kind;if(kind==='orders')rows=[['Mã đơn','Ngày','Khách','Giá trị sau hoàn JPY','Thực thu JPY','Còn phải thu JPY','Lãi JPY','Trạng thái'],...state.orders.map(o=>[o.no,o.date,o.customerName,due(state,o),paid(state,o),balance(state,o),profit(state,o),o.status])];else if(kind==='stock')rows=[['Ngày chốt','SKU','Sản phẩm','Màu','Size','Số tồn','Giá vốn tồn JPY','Tồn trên 60 ngày'],...state.products.map(p=>[today(),p.sku,p.name,p.color,p.size,stock(state,p.id),stockCost(state,p.id),agedStock(state,p.id)])];else if(kind==='products')rows=[['SKU','Tên','Bán ròng','Tiền hàng trước hoàn JPY','Lãi gộp trước hoàn JPY'],...bestProducts().map(r=>[r.p.sku,r.p.name,r.qty,r.revenue,r.gross])];else if(kind==='wages')rows=[['Ngày nhận','Giờ','Đơn giá JPY','Phụ cấp JPY','Lương gộp JPY','Ghi chú'],...state.wages.map(w=>[w.date,w.hours,w.rate,w.allowance,add(mul(w.hours,w.rate),w.allowance),w.note])];else{const m=metrics(state,period);rows=[['Kỳ','Doanh thu JPY','Giá vốn JPY','Phí gửi JPY','Lợi nhuận JPY','Thực thu JPY','Vốn nhập quần áo JPY','Vốn mua vật tư JPY','Tổng vốn nhập JPY','Lương JPY'],[period,m.revenue,m.cogs,m.shipping,m.profit,m.receipt,m.imports,m.materialImports,m.totalImports,m.wages]];}download(new Blob([csvDocument(rows)],{type:'text/csv;charset=utf-8'}),'CamShop-'+name+'-'+today()+'.csv');notify('Đã xuất CSV UTF-8 cho Excel.');}
function openHistory(){openModal('Hoàn tác · 3 lần ghi gần nhất',`<div class="notice info">${tr("Giữ cả ảnh cùng mỗi phiên bản. Chọn một mốc để trở về trước lần ghi đó.")}</div>${history.length?history.map((h,i)=>`<div class="method-row"><div><h3>${e(h.label)}</h3><p>${new Date(h.date).toLocaleString('vi-VN')} · ${h.state.orders.length} đơn</p></div>${btn('Khôi phục','restore','small',`data-index="${i}"`)}</div>`).join(''):empty('Chưa có phiên bản trước','Thử lưu một thay đổi trong sổ.')}`,btn('Đóng','close'));}
function globalSearch(){modalType='search';openModal('Tìm trong CamShop',`<div class="search">${icon('search')}<input id="global-search-input" placeholder="Tên hàng, SKU, tên khách hoặc mã đơn…" aria-label="Tìm kiếm toàn bộ"></div><div id="global-results" class="spacer"><small>${tr("Gõ để tìm trong sản phẩm, đơn và khách hàng.")}</small></div>`,btn('Đóng','close'));el('#global-search-input').focus();}
function searchResults(q){if(!q)return `<small>${tr("Gõ để tìm sản phẩm, khách hoặc mã đơn.")}</small>`;const match=t=>t.toLowerCase().includes(q.toLowerCase());return [...state.products.filter(p=>match(p.name+' '+p.sku)).slice(0,5).map(p=>`<button class="task" data-action="product-detail" data-id="${e(p.id)}">${icon('box')}<span>${e(p.name)}<small class="secondary">Sản phẩm · ${e(p.sku)}</small></span></button>`),...state.orders.filter(o=>match(o.no+' '+o.customerName)).slice(0,5).map(o=>`<button class="task" data-action="order-detail" data-id="${e(o.id)}">${icon('bag')}<span>${o.no} · ${e(o.customerName)}<small class="secondary">Đơn · ${yen(due(state,o))}</small></span></button>`),...[...new Set(state.orders.map(o=>o.customerName))].filter(match).slice(0,4).map(n=>`<button class="task" data-action="customer" data-name="${e(n)}">${icon('users')}<span>${e(n)}<small class="secondary">Khách hàng</small></span></button>`)].join('')||`<small>${tr("Không có kết quả phù hợp.")}</small>`;}
function roadmap() {
  openModal('Hướng dẫn CamShop',`<ol>
    <li>${tr("Thêm sản phẩm và nhập phiếu để có tồn kho. Nhập bì Letter Pack tại Kho hàng → Vật tư.")}</li>
    <li>${tr("Tạo đơn, ghi khoản thực thu rồi xác nhận gửi. CamShop trừ bì theo lô mua khi gửi.")}</li>
    <li>${tr("Để chuyển sổ, xuất ZIP trong Cài đặt, gửi tệp sang thiết bị kia, rồi so sánh trước khi nhập.")}</li>
    </ol><p><a href="./classic.html">${tr("Mở quản lý chứng từ và báo cáo theo năm")}</a>.</p>`,btn('Đóng','close'));
}

async function action(a,t){const id=t.dataset.id;switch(a){
 case 'close':if(draft&&['order','purchase'].includes(modalType)&&draft.lines.length){try{draftData();}catch{}modalType='confirm-close';openModal('Bỏ nội dung đang nhập?', `<p>${tr("Nội dung chưa được lưu. Bạn có thể tiếp tục nhập hoặc bỏ thay đổi.")}</p>`,btn('Tiếp tục nhập','back-draft')+btn('Bỏ thay đổi','discard-draft','danger'));}else closeModal();break;
 case 'discard-draft':closeModal();break;
 case 'tasks':openModal('Việc cần làm',taskRows(),btn('Đóng','close'));break;
 case 'task':{closeModal();if(['pending','unpaid'].includes(id)){orderFilter=id;change('orders');}else{stockTab=id==='materials'?'materials':'products';stockFilter=id==='low'?'low':'all';change('stock');}break;}
 case 'theme':localStorage.setItem('camshop-theme',document.documentElement.classList.toggle('dark')?'dark':'light');break;
 case 'new-order':startDraft('order');break;
 case 'customer-order':startDraft('order',{customerName:t.dataset.name});break;
 case 'sell':if(!activeProduct(product(id)))throw Error('Khôi phục sản phẩm trước khi bán.');startDraft('order',{lines:[{productId:id,qty:1,amount:product(id).price}]});break;
 case 'new-purchase':startDraft('purchase');break;
 case 'repeat-product':startDraft('purchase',{lines:[{productId:id,qty:10,amount:'0'}]});break;
 case 'remove-picker-filter':
   captureDraftFields();
   if(id==='category') draft.category=draft.subcategory=draft.size='';
   if(id==='subcategory') draft.subcategory=draft.size='';
   if(id==='size') draft.size='';
   if(id==='includeOut') {draft.includeOut=false;draft.category=draft.subcategory=draft.size='';}
   renderDraft();
   break;
 case 'reset-picker':captureDraftFields();Object.assign(draft,{query:'',category:'',subcategory:'',size:'',includeOut:false});renderDraft();break;
 case 'stock-select':selectingStock=!selectingStock;selectedStock.clear();render();break;
 case 'stock-pick':if(selectedStock.has(id))selectedStock.delete(id);else selectedStock.add(id);render();break;
 case 'stock-all':stockSummary().rows.forEach(p=>selectedStock.add(p.id));render();break;
 case 'stock-clear':selectedStock.clear();render();break;
 case 'stock-archive': {
  const rows=stockSummary().rows.filter(p=>selectedStock.has(p.id)&&stock(state,p.id)>0);
  if(stockFilter!=='archived'&&rows.length)openModal('Xác nhận lưu trữ',`<p>${rows.length} mẫu vẫn còn tổng cộng ${rows.reduce((n,p)=>n+stock(state,p.id),0)} chiếc.</p>`,foot('confirm-stock-archive','Lưu trữ'));
  else await archiveSelection();
  break;
 }
 case 'confirm-stock-archive':await archiveSelection();break;
 case 'pick-all':
  draft.bulk ||= new Set();
  for(const {p} of pickerRows())if(!draft.lines.some(l=>l.productId===p.id))draft.bulk.add(p.id);
  refreshPurchasePicker();break;
 case 'pick-apply':
  captureDraftFields();
  for(const productId of draft.bulk)if(!draft.lines.some(l=>l.productId===productId))draft.lines.push({productId,qty:1,amount:''});
  draft.bulk.clear();renderDraft();break;
 case 'draft-photo': {
  const photo=t.closest('[data-draft-line]').querySelector('[data-draft-photo]');
  photo.hidden=!photo.hidden;t.setAttribute('aria-expanded',String(!photo.hidden));break;
 }
 case 'pick':{
  if(draft.bulk?.size && !draft.lines.some(l=>l.productId===id)){
   if(draft.bulk.has(id))draft.bulk.delete(id);else draft.bulk.add(id);
   refreshPurchasePicker();break;
  }
  captureDraftFields();const i=draft.lines.findIndex(l=>l.productId===id);if(i>=0)draft.lines.splice(i,1);else draft.lines.push({productId:id,qty:1,amount:draft.type==='order'?product(id).price:'0'});renderDraft();break;}
 case 'review-draft':reviewDraft();break;
 case 'back-draft': {
   const ship=el('#modal [name="ship-on-save"]');
   if(ship){
     draft.paidInFull=Boolean(el('#modal [name="paid-in-full"]')?.checked);
     draft.shipOnSave=ship.checked;
     draft.shipTracking=dataValue('review-tracking');
     draft.shipWithoutTracking=el('#modal [name="review-without-tracking"]').checked;
   }
   modalType=draft.type;
   renderDraft();
   break;
 }
 case 'save-draft': {
   if(!draft||!reviewed||busy||t.disabled)break;
   const order=draft.type==='order'?reviewed.orders.at(-1):null;
   const paidNow=order&&el('#modal [name="paid-in-full"]')?.checked;
   const shipNow=order&&el('#modal [name="ship-on-save"]')?.checked;
   let next=reviewed;
   if(shipNow){
     const tracking=dataValue('review-tracking').trim();
     if(!tracking&&!el('#modal [name="review-without-tracking"]').checked)
       throw Error('Nhập mã theo dõi hoặc chọn gửi trước và bổ sung mã sau.');
     next=M.shipOrder(next,order.id,tracking);
   }
   if(paidNow){
     const paymentDay=today();
     if(paymentDay<order.date)throw Error('Ngày thu tiền phải từ ngày đơn trở đi.');
     next=M.recordPayment(next,{orderId:order.id,amount:total(order),account:order.methodId,date:paymentDay});
   }
   t.disabled=true;
   if(order)page=1;
   try{
     const statuses=[paidNow?'đã thu đủ':'',shipNow?'đã gửi':''].filter(Boolean);
     await commit(next,order?'Đã tạo đơn'+(statuses.length?' · '+statuses.join(' · '):'')+'.':'Đã nhập hàng vào kho.');
     reviewed=null;
     closeModal();
   }finally{t.disabled=false;}
   break;
 }
 case 'order-detail':orderDetail(id);break;
 case 'customer':customerDetail(t.dataset.name);break;
 case 'payment':openPayment(id);break;
 case 'payout':openPayment(id,'refund');break;
 case 'save-payment': {
   const {currency,fx,amount}=paymentValues();
   const next=M.recordPayment(state,{orderId:selectedFile.id,kind:selectedFile.kind,date:dataValue('date'),
     account:dataValue('account'),currency,fx,amount});
   await commit(next,'Đã ghi giao dịch tiền.');
   closeModal();
   break;
 }
 case 'ship':openShipping(id);break;
 case 'save-shipping':{
 if(!selectedFile.trackingOnly&&!dataValue('tracking').trim()&&!el('[name="ship-without-tracking"]').checked)
   throw Error('Nhập mã theo dõi hoặc chọn gửi trước và bổ sung mã sau.');
 const n=selectedFile.trackingOnly?structuredClone(state):M.shipOrder(state,selectedFile.id,dataValue('tracking'));if(selectedFile.trackingOnly)n.orders.find(o=>o.id===selectedFile.id).tracking=dataValue('tracking').trim();await commit(n,selectedFile.trackingOnly?'Đã lưu tracking.':'Đã gửi hàng, vật tư chỉ trừ một lần.');closeModal();break;}
 case 'tracking':openShipping(id,true);break;
 case 'complete':{const n=structuredClone(state);n.orders.find(o=>o.id===id).status='complete';await commit(n,'Đã hoàn tất đơn. Không trừ thêm bì.');closeModal();break;}
 case 'message':openMessage(id);break;
 case 'copy-message':{const text=el('#message-preview').textContent;try{await navigator.clipboard.writeText(text);notify('Đã sao chép. Bạn có thể dán vào Zalo / LINE.');}catch{const area=document.createElement('textarea');area.value=text;el('#modal .modal-body').append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw Error('Hãy chọn nội dung tin nhắn và sao chép thủ công.');notify('Đã sao chép tin nhắn.');}break;}
 case 'repeat-order':{const o=state.orders.find(o=>o.id===id),map=new Map();for(const l of o.lines){const old=map.get(l.productId);if(old)old.qty+=l.qty;else map.set(l.productId,{productId:l.productId,qty:l.qty,amount:l.price});}startDraft('order',{customerName:o.customerName,lines:[...map.values()],values:{shippingMethod:o.shipping.type==='manual'?'cod':o.shipping.type,charged:o.shipping.charged,packQty:o.shipping.qty||1,other:o.shipping.other,methodId:state.methods.some(m=>m.id===o.methodId&&!m.hidden)?o.methodId:state.settings.defaultMethod}});break;}
 case 'repeat-purchase':{const p=state.purchases.find(p=>p.id===id);startDraft('purchase',{lines:p.lines.map(l=>({productId:l.productId,qty:l.qty,amount:l.total,currency:l.currency,fx:l.fx})),values:{supplier:p.supplier,currency:p.freightCurrency,fx:p.fx,freight:p.freight,allocation:p.allocation,methodId:state.methods.some(m=>m.id===p.methodId&&!m.hidden)?p.methodId:state.settings.defaultMethod}});break;}
 case 'purchase-detail':{const p=state.purchases.find(p=>p.id===id);openModal('Phiếu nhập · '+e(p.supplier),`<div class="info-row"><span>${tr('Ngày nhập')}</span><strong>${dateLabel(p.date)}</strong></div>${p.lines.map(l=>`<div class="detail-item"><span>${e(product(l.productId).name)} × ${l.qty}</span><strong>${e(l.total)} ${e(l.currency||p.currency)}</strong></div>`).join('')}<div class="estimate"><div class="info-row"><span>${tr("Vốn sau phí")}</span><strong class="large">${yen(p.cost)}</strong></div></div>`,btn('Đóng','close')+btn('Nhập lại','repeat-purchase','primary',`data-id="${e(id)}"`));break;}
 case 'product-detail':productDetail(id);break;
 case 'archive-toggle': {
   const p=product(id);
   if(!p) throw Error('Không tìm thấy sản phẩm.');
   openModal(tr(p.archived?'Khôi phục sản phẩm':'Lưu trữ sản phẩm'),
     `<p>${e(p.name)} · ${e(p.sku)}</p><p>${tr('Số tồn')} ${stock(state,id)} · ${tr('Giá trị vốn tồn')} ${yen(stockCost(state,id))}</p>`,
     btn('Hủy','close')+btn(p.archived?'Khôi phục':'Lưu trữ','confirm-archive','primary',`data-id="${e(id)}"`));
   break;
 }
 case 'confirm-archive': {
   const next=structuredClone(state), p=next.products.find(p=>p.id===id);
   p.archived=!p.archived;
   await commit(next,p.archived?'Đã lưu trữ sản phẩm.':'Đã khôi phục sản phẩm.');
   closeModal();
   page=1;render();
   break;
 }
 case 'edit-product':newProduct(id);break;
 case 'quick-products':openQuickProducts();break;
 case 'save-quick-products':await saveQuickProducts();break;
 case 'new-product':newProduct();break;
 case 'reset-order-filters':Object.assign(orderViewOptions,{from:'',to:'',dateField:'date',sort:'new'});orderFilter='all';query='';page=1;render();break;
 case 'capture-product':el('#product-camera').click();break;
 case 'choose-product':el('#product-photos').click();break;
 case 'remove-product-photo':if(!selectedFile.loading){selectedFile.images.splice(+t.dataset.index,1);renderProductPhotos();}break;
 case 'save-product':{
 if(selectedFile.loading)throw Error('Đang xử lý ảnh. Vui lòng đợi.');
 const group=(dataValue('category')==='__custom'?dataValue('customCategory'):dataValue('category')).trim();
 const subcategory=(dataValue('subcategory')==='__custom'?dataValue('customType'):dataValue('subcategory')).trim();
 if(!group||(dataValue('subcategory')==='__custom'&&!subcategory))throw Error('Nhập tên nhóm hoặc loại riêng.');
const n=structuredClone(state),name=dataValue('name').trim(),sku=dataValue('sku').trim(),price=M.money(dataValue('price'));if(!name||!sku)throw Error('Nhập tên sản phẩm và SKU.');if(n.products.some(p=>p.sku.toLowerCase()===sku.toLowerCase()&&p.id!==selectedFile.id))throw Error('SKU đã tồn tại.');if(cmp(price,0)<0)throw Error('Giá không được âm.');const p={...(selectedFile.id?product(selectedFile.id):{id:uid(),art:'shirt',tone:'cream',color:''}),name,sku,price,category:group,subcategory,detail:dataValue('detail').trim(),size:dataValue('size'),images:selectedFile.images};if(selectedFile.id)n.products[n.products.findIndex(p=>p.id===selectedFile.id)]=p;else n.products.push(p);await commit(n,'Đã lưu sản phẩm.');closeModal();break;}
 case 'share-product':{const p=product(id),text=`${p.name}\n${p.color} · Size ${p.size}\nGiá gợi ý: ${yen(p.price)}\nCamShop`;if(p.images?.[0]){const blob=await(await fetch(p.images[0])).blob(),file=new File([blob],'CamShop-san-pham.jpg',{type:blob.type});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],text});}catch(err){if(err.name!=='AbortError')throw err;}break;}}
 try{await navigator.clipboard.writeText(text);notify('Đã sao chép tên, size và giá.');}catch{notify('Thông tin: '+text);}download(await(await fetch(photo(p))).blob(),'CamShop-'+p.sku+(p.images?.[0]?'.jpg':'.svg'));notify('Đã tải ảnh; nội dung sản phẩm đã sao chép nếu trình duyệt cho phép.');break;}
 case 'prev':page=Math.max(1,page-1);render();break;
 case 'next':page++;render();break;
 case 'layout':stockLayout=stockLayout==='grid'?'list':'grid';render();break;
 case 'delete-material-type': {
   const item=state.materials.find(m=>m.id===id);
   if(!item||!canDeleteMaterial(id))throw Error('Chỉ xóa được loại vật tư tự thêm chưa có giao dịch.');
   openModal(tr('Xóa loại vật tư'),`<p>${e(item.name)}</p>`,
     btn('Hủy','close')+btn('Xóa','confirm-delete-material','danger',`data-id="${e(id)}"`));
   break;
 }
 case 'confirm-delete-material': {
   if(!canDeleteMaterial(id))throw Error('Vật tư đã có giao dịch.');
   const next=structuredClone(state);
   next.materials=next.materials.filter(m=>m.id!==id);
   await commit(next,'Đã xóa loại vật tư.');
   closeModal();
   break;
 }
 case 'new-material-type':
   openModal(tr('Thêm loại vật tư'),`<div class="form-grid">${input('Tên vật tư','material-name')}
     ${input('Đơn vị','material-unit')}${input('Báo sắp hết khi còn','material-low','5','number','min="0" step="1"')}</div>`,foot('save-material-type'));
   break;
 case 'save-material-type': {
   const name=dataValue('material-name').trim(),unit=dataValue('material-unit').trim();
   const threshold=dataValue('material-low'), low=Number(threshold);
   if(!name||name.length>100||!unit||unit.length>20||!threshold||!Number.isSafeInteger(low)||low<0)
     throw Error('Kiểm tra tên, đơn vị và ngưỡng tồn vật tư.');
   if(state.materials.some(m=>m.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi'))) throw Error('Tên vật tư đã tồn tại.');
   const next=structuredClone(state);
   next.materials.push({id:uid(),name,unit,low});
   await commit(next,'Đã thêm loại vật tư.');
   closeModal();
   break;
 }
 case 'new-material':openMaterial(id||'plus');break;
 case 'use-material':openMaterial(id,true);break;
 case 'save-material':{const n=structuredClone(state),materialId=dataValue('materialId'),qty=+dataValue('qty');if(!Number.isInteger(qty)||qty<=0)throw Error('Số lượng phải là số nguyên dương.');if(selectedFile.use){n.materialUses.push({id:uid(),date:dataValue('date'),reason:dataValue('reason')||'Dùng ngoài đơn',allocations:M.allocateMaterial(n,materialId,qty,dataValue('date'))});}else{const amount=M.money(dataValue('total'));if(cmp(amount,0)<=0)throw Error('Tổng tiền phải lớn hơn 0.');n.materialLots.push({id:uid(),materialId,date:dataValue('date'),qty,total:amount,supplier:dataValue('supplier')});}await commit(n,selectedFile.use?'Đã ghi sử dụng vật tư.':'Đã nhập vật tư theo giá thực mua.');closeModal();break;}
 case 'new-wage':wageForm();break;
 case 'save-wage':{const n=structuredClone(state),w={id:uid(),date:dataValue('date'),hours:M.money(dataValue('hours')),rate:M.money(dataValue('rate')),allowance:M.money(dataValue('allowance')),note:dataValue('note')};if(cmp(w.hours,0)<=0||cmp(w.rate,0)<0||cmp(w.allowance,0)<0)throw Error('Giờ phải lớn hơn 0, tiền không được âm.');n.wages.push(w);await commit(n,'Đã ghi lương và phụ cấp.');closeModal();break;}
 case 'transfer':modalType='transfer';openModal('Chuyển nội bộ',`<div class="notice info">${tr("Chuyển cùng tiền tệ, không cộng doanh thu hoặc trừ lợi nhuận. App chỉ ghi sổ nội bộ.")}</div><div class="form-grid">${select('Từ tài khoản','account',state.settings.defaultMethod,state.methods.filter(m=>!m.hidden).map(m=>[m.id,m.name]),false)}${select('Đến tài khoản','destination',state.methods.find(m=>!m.hidden&&m.id!==state.settings.defaultMethod)?.id,state.methods.filter(m=>!m.hidden).map(m=>[m.id,m.name]),false)}${input('Số tiền JPY','amount','1000')}${input('Ngày chuyển','date',today(),'date')}</div>`,foot('save-transfer'));break;
 case 'save-transfer':await commit(M.recordPayment(state,{kind:'transfer',amount:M.money(dataValue('amount')),account:dataValue('account'),destination:dataValue('destination'),date:dataValue('date')}),'Đã ghi chuyển nội bộ.');closeModal();break;
 case 'new-method':methodForm();break;
 case 'edit-method':methodForm(id);break;
 case 'save-method':{const n=structuredClone(state),name=dataValue('name').trim();if(!name)throw Error('Nhập tên phương thức.');if(selectedFile.id)Object.assign(n.methods.find(m=>m.id===selectedFile.id),{name,details:dataValue('details')});else n.methods.push({id:uid(),name,details:dataValue('details')});await commit(n,'Đã lưu phương thức thanh toán.');closeModal();break;}
 case 'default-method':{const n=structuredClone(state);n.settings.defaultMethod=id;await commit(n,'Đã đặt phương thức mặc định.');break;}
 case 'hide-method':if(state.settings.defaultMethod===id)throw Error('Chọn mặc định khác trước khi ẩn phương thức này.');openModal('Ẩn phương thức '+e(method(id))+'?',`<p>${tr("Phương thức sẽ được bỏ khỏi lựa chọn đơn mới. Chứng từ cũ vẫn giữ liên kết và xem được tên.")}</p>`,btn('Giữ nguyên','close')+btn('Ẩn khỏi đơn mới','confirm-hide','danger',`data-id="${e(id)}"`));break;
 case 'confirm-hide':{const n=structuredClone(state);n.methods.find(m=>m.id===id).hidden=true;await commit(n,'Đã ẩn phương thức, giữ lịch sử.');closeModal();break;}
 case 'edit-settings':settingsForm();break;
 case 'save-settings':{const n=structuredClone(state);for(const k of ['light','plus','fx','wageRate','sideTarget','wageTarget','insuranceTarget']){const v=M.money(dataValue(k));if(cmp(v,k==='light'||k==='plus'?-1:0)<=0)throw Error('Giá trị mặc định không hợp lệ.');n.settings[k]=v;}await commit(n,'Đã lưu giá và mục tiêu.');closeModal();break;}
 case 'refund':openRefund(id);break;
 case 'save-refund':{const o=state.orders.find(o=>o.id===selectedFile.id);reviewed=M.refundOrder(state,o.id,{amount:M.money(dataValue('amount')),restock:dataValue('restock')==='yes',quantities:o.lines.map((l,i)=>+dataValue('q'+i))});openModal('Xác nhận phiếu hoàn',`<div class="notice">Giảm giá trị đơn ${yen(M.money(dataValue('amount')))}. Chưa chi tiền trả khách; ghi Chi hoàn riêng khi thực trả.</div>`,btn('Hủy','close')+btn('Xác nhận hoàn hàng','confirm-refund','primary'));break;}
 case 'confirm-refund':await commit(reviewed,'Đã ghi hoàn hàng; không trừ tiền hoàn hai lần.');closeModal();break;
 case 'export':await exportBackup();break;
 case 'prepare-drive':await prepareDriveBackup();break;
 case 'share-drive':await shareDriveBackup();break;
 case 'download-drive':if(driveFile) download(driveFile,driveFile.name);break;
 case 'reset-finance-filters':financeFilters[financeTab]=emptyFinanceFilters();render();break;
 case 'finance-csv':exportFinanceCSV(t.dataset.kind);break;
 case 'import':el('#import-input').click();break;
 case 'confirm-import':if(dataValue('confirm')!=='THAY THE')throw Error('Nhập đúng THAY THE để xác nhận.');await replaceLedger(() => replaceFromBackup(pendingImport,revision),'Đã nhập và thay thế sổ.');closeModal();break;
 case 'undo':if(history.length){await commit(structuredClone(history[0].state),'Đã hoàn tác lần ghi gần nhất.',0);closeModal();}break;
 case 'history':openHistory();break;
 case 'restore':{const i=+t.dataset.index;if(history[i]){await commit(structuredClone(history[i].state),'Đã khôi phục bản trước.',i);closeModal();}break;}
 case 'reset':openModal('Đặt lại sổ trên thiết bị?',`<p>Thao tác xóa sản phẩm, ảnh, đơn, phiếu nhập, vật tư, lương và cài đặt khỏi sổ hiện tại. Bạn có thể xuất ZIP trước hoặc khôi phục trong lịch sử.</p>
   ${btn('Xuất ZIP','export','soft')}<label class="field spacer">${tr("Nhập DAT LAI để xác nhận")}<input name="confirm" autocomplete="off"></label>`,
   btn('Giữ nguyên','close')+btn('Đặt lại sổ','confirm-reset','danger'));break;
 case 'confirm-reset':if(dataValue('confirm')!=='DAT LAI')throw Error('Nhập đúng DAT LAI.');await replaceLedger(() => reset(revision),'Đã đặt lại sổ.');closeModal();break;
 case 'monthly-report':
  openModal('Xuất toàn bộ tháng',
    `<label class="field">${tr('Tháng báo cáo')}<input id="report-month" type="month" value="${today().slice(0,7)}"></label>`,
    foot('monthly-download','Tải CSV để nhập Excel'));
  break;
 case 'monthly-download': {
  const month=el('#report-month').value;
  const csv=csvDocument(monthReport(state,month));
  download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'CamShop-'+month+'.csv');
  closeModal();
  break;
 }
 case 'csv':exportCSV(t.dataset.kind||'month');break;
 case 'global-search':globalSearch();break;
 case 'roadmap':roadmap();break;
 }}

document.addEventListener('click',async ev=>{const t=ev.target.closest('button,[data-view]');if(!t)return;try{if(t.dataset.view){change(t.dataset.view);return;}if(t.dataset.stockQuick){stockFilter=t.dataset.stockQuick;selectedStock.clear();category=subcategory=stockSize='';page=1;render();return;}if(t.dataset.stockTab){stockTab=t.dataset.stockTab;query='';page=1;render();return;}if(t.dataset.orderFilter){orderFilter=t.dataset.orderFilter;page=1;render();return;}if(t.dataset.financeTab){financeTab=t.dataset.financeTab;render();return;}if(t.dataset.reportTab){reportTab=t.dataset.reportTab;render();return;}if(t.dataset.action)await action(t.dataset.action,t);}catch(err){const box=el('#form-error');if(el('#modal').open&&box){box.textContent=tr(err.message);box.scrollIntoView({block:'nearest'});}else notify(err.message);}});
document.addEventListener('input',ev=>{const t=ev.target;
 if(modalType==='payment'&&['fx','amount'].includes(t.name))updatePaymentPreview();
 if(modalType==='ship'&&t.name==='tracking'&&el('#tracking-missing')){
   const reminder=el('#tracking-missing');
   reminder.hidden=Boolean(t.value.trim());
   if(reminder.hidden)reminder.querySelector('input').checked=false;
 }
 if(t.id==='quick-product-search'){
   const term=normalizeSearch(t.value.trim());
   for(const row of el('#modal').querySelectorAll('[data-product-id]'))row.hidden=!row.dataset.search.includes(term);
   return;
 }
 if(t.id==='picker-search'){draft.query=t.value;refreshPurchasePicker();return;}if(t.id==='global-search-input'){el('#global-results').innerHTML=searchResults(t.value.trim().toLowerCase());return;}if(t.id==='search'){query=t.value;page=1;const position=t.selectionStart;render();const x=el('#search');if(x){x.focus();x.setSelectionRange(position,position);}return;}if(el('#modal').open){if(draft&&['order','purchase'].includes(modalType)){if(t.name==='charged')draft.chargedTouched=true;calcDraft();}else if(modalType==='material')materialEstimate();else if(modalType==='wage')wageEstimate();}});
document.addEventListener('change',async ev=>{const t=ev.target;try{
 if(t.name==='ship-on-save'){
   el('#review-shipping').hidden=!t.checked;
   return;
 }
 if(modalType==='payment'&&t.name==='currency'){
   el('#modal [name="amount"]').value='';
   updatePaymentPreview();
   return;
 }
 if(t.name==='ui-language'){setLanguage(t.value);render();return;}if(t.id==='wage-month'&&t.value){wageMonth=t.value;render();}if(t.id==='period'){period=t.value;render();}if(t.id==='stock-filter'){stockFilter=t.value;selectedStock.clear();page=1;render();}if(t.name==='stock-group'){category=t.value;subcategory=stockSize='';page=1;render();}if(t.name==='stock-type'){subcategory=t.value;stockSize='';page=1;render();}if(t.name==='stock-size'){stockSize=t.value;page=1;render();}if(t.id==='sort'){sort=t.value;render();}if(draft&&['picker-category','picker-type','picker-size','picker-stock'].includes(t.name)){
  captureDraftFields();
  if(t.name==='picker-category'){draft.category=t.value;draft.subcategory=draft.size='';}
  if(t.name==='picker-type'){draft.subcategory=t.value;draft.size='';}
  if(t.name==='picker-size')draft.size=t.value;
  if(t.name==='picker-stock'){draft.includeOut=t.value==='all';draft.category=draft.subcategory=draft.size='';}
  renderDraft();
  return;
}if(t.name==='shippingMethod'&&draft&&!draft.chargedTouched){el('#modal [name="charged"]').value=t.value==='cod'?'0':state.settings[t.value];calcDraft();}if(['template','message-language'].includes(t.name)&&modalType==='message')el('#message-preview').textContent=messageText(state.orders.find(o=>o.id===selectedFile.id));const orderKeys={'order-from':'from','order-to':'to','order-date-field':'dateField','order-sort':'sort'};
 const financeKeys={'finance-from':'from','finance-to':'to','finance-account':'account','finance-kind':'kind'};
 if(financeKeys[t.name]&&financeFilters[financeTab]){
   financeFilters[financeTab][financeKeys[t.name]]=t.value;
   render();
 }
 if(orderKeys[t.name]){orderViewOptions[orderKeys[t.name]]=t.value;page=1;render();}
 if(modalType==='product-form'&&t.name==='product-name-preset'&&t.value){
  el('#modal [name="name"]').value=t.value;
  t.value='';
 }
 if(modalType==='product-form'&&t.name==='category'){
  el('#custom-group').hidden=t.value!=='__custom';
  el('#custom-type').hidden=true;
  el('#product-type').innerHTML=typeField(t.value);
 }
 if(modalType==='product-form'&&t.name==='subcategory')el('#custom-type').hidden=t.value!=='__custom';
 if(t.id==='product-photos'||t.id==='product-camera'){
  const current=selectedFile,files=[...t.files];t.value='';
  if(!files.length)return;
  if(current.loading)throw Error('Đang xử lý ảnh. Vui lòng đợi.');
  if(current.images.length+files.length>4)throw Error('Tối đa 4 ảnh. Bỏ ảnh cũ trước khi thêm.');
  current.loading=true;
  try{const photos=await Promise.all(files.map(resizePhoto));if(selectedFile===current&&modalType==='product-form'&&el('#modal').open){current.images.push(...photos);renderProductPhotos();}}
  finally{current.loading=false;}
 }
 if(t.id==='import-input'){await readImport(t.files[0]);t.value='';}}catch(err){if(el('#modal').open)el('#form-error').textContent=tr(err.message);else notify(err.message);}});
async function resizePhoto(file){return addPhoto(await preparePhoto(file));}
document.addEventListener('keydown',ev=>{if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();globalSearch();}});
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(navs.some(n=>n[0]===v)&&v!==view){view=v;query='';page=1;render();}});
el('#modal').addEventListener('cancel',()=>{draft=null;modalType='';});
async function replaceLedger(operation,label) {
  if (busy) throw Error('Đang lưu, vui lòng đợi.');
  busy = true;
  try {
    const result=await operation();
    ({state,history,revision}=result);
    render();
    notify(label,true);
  } finally { busy=false; }
}
async function init() {
  try {
    ({state,history,revision}=await read());
    const hash=location.hash.slice(1);
    if(navs.some(n=>n[0]===hash))view=hash;
    document.documentElement.classList.toggle('dark',localStorage.getItem('camshop-theme')==='dark' ||
      (!localStorage.getItem('camshop-theme') && matchMedia('(prefers-color-scheme: dark)').matches));
    render();
  } catch (error) {
    el('#main').textContent='Không mở được sổ: '+error.message+' ';
    const link=document.createElement('a');
    link.href='./classic.html';
    link.textContent='Mở công cụ quản lý sổ cũ';
    el('#main').append(link);
  }
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      const offer = () => {
        if (!registration.waiting) return;
        const button = document.createElement('button');
        button.textContent = tr('Mở bản CamShop mới');
        button.className = 'btn';
        button.onclick = () => {
          if (busy || el('#modal').open) {notify('Đóng biểu mẫu trước khi cập nhật.');return;}
          navigator.serviceWorker.addEventListener('controllerchange',()=> location.reload(),{once:true});
          registration.waiting?.postMessage({type:'SKIP_WAITING'});
        };
        document.querySelector('footer').append(button);
      };
      offer();
      registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',offer));
    } catch (error) { console.error('CamShop offline:',error); }
  }
}
window.addEventListener('camshop-external-change',event=>{
  if(event.detail.revision>revision)notify('Sổ đã đổi ở cửa sổ khác. Tải lại trang trước khi ghi tiếp.');
});
init();

function updateDayDisplay() {
  if(state&&today()!==renderedDay)render();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDayDisplay();});
window.addEventListener('pageshow',updateDayDisplay);
setInterval(updateDayDisplay,30000);
