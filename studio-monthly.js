import {day} from './studio-ledger.js';
import {add, mul, metrics, stock, stockCost, allocationCost} from './studio-model.js';

export function monthReport(state, month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw Error('Chọn tháng hợp lệ.');
  const first = month + '-01';
  const end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).toISOString().slice(0, 10);
  const dateOf = value => value?.length === 10 ? value : value ? day(value) : '';
  const inMonth = row => { const date = dateOf(row.date); return date >= first && date <= end; };
  const at = (date) => {
    const result = {...state};
    for (const key of ['lots','orders','refunds','materialLots','materialUses']) {
      result[key] = state[key].filter(row => dateOf(row.date) <= date && row.status !== 'cancelled');
    }
    return result;
  };
  const closing = at(end);
  const opening = at(new Date(Date.parse(first) - 86400000).toISOString().slice(0, 10));
  const totals = metrics(closing, [first, end]);
  const products = new Map(state.products.map(p => [p.id, p]));
  const sku = id => products.get(id)?.sku || id;
  const method = id => state.methods.find(m => m.id === id)?.name || id;
  const orders = closing.orders.filter(inMonth);
  const rows = [['CAMSHOP_MONTH_V1', month, end]];
  const section = (title, headers, data) => rows.push([], ['SECTION', title], headers, ...data);
  section('Tổng quan', ['Chỉ tiêu','', '', '', '', '', 'Giá trị'], [
    ['Số đơn', totals.orders], ['Doanh thu sau hoàn (JPY)', totals.revenue],
    ['Giá vốn hàng bán (JPY)', totals.cogs], ['Lãi tạm tính (JPY)', totals.profit],
    ['Thực nhận ròng (JPY)', totals.receipt], ['Vốn nhập quần áo (JPY)', totals.imports],
    ['Vốn mua vật tư (JPY)', totals.materialImports], ['Tồn cuối tháng (JPY)', totals.stockValue],
    ['Lương và phụ cấp (JPY)', totals.wages]
  ].map(([label, amount]) => [label,'','','','','',amount]));
  section('Dòng hàng bán', ['Ngày bán','Mã đơn','Khách','SKU','Lô','Trạng thái','Số lượng','Đơn giá JPY','Ship thu JPY'],
    orders.flatMap(o => o.lines.map((l,i) => [o.date,o.id,o.customerName,sku(l.productId),l.lotId,o.status,l.qty,l.price,i ? '' : o.shipping.charged])));
  section('Dòng tiền', ['Ngày','Mã đơn','Loại','Tài khoản','Đến tài khoản','Tiền tệ','JPY','Tiền gốc','Tỷ giá','Mã giao dịch'],
    state.payments.filter(inMonth).map(p => [p.date,p.orderId,p.kind,method(p.account),method(p.destination),p.currency,p.amount,p.original,p.fx,p.id]));
  section('Nhập hàng', ['Ngày','Phiếu nhập','Nhà cung cấp','SKU','Lô','Tiền tệ','Số lượng','Giá vốn JPY','Tỷ giá','Cước gốc cả phiếu'],
    state.purchases.filter(inMonth).flatMap(p => closing.lots.filter(l => l.receiptId === p.id).map((l,i) => [p.date,p.id,p.supplier,sku(l.productId),l.id,(p.lines[i]?.currency || p.currency),l.qty,l.cost,(p.lines[i]?.fx || p.fx),i?'':p.freight])));
  section('Vật tư mua', ['Ngày','Mã lô','Vật tư','Nhà cung cấp','','','Số lượng','Tổng JPY'],
    closing.materialLots.filter(inMonth).map(l => [l.date,l.id,l.materialId,l.supplier,'','',l.qty,l.total]));
  section('Gửi hàng', ['Ngày gửi','Mã đơn','Hình thức','Tracking','','','Cước thực tế JPY','Ship thu JPY'],
    closing.orders.flatMap(o => {
      const use = closing.materialUses.find(u => u.orderId === o.id);
      const date = dateOf(o.shippedAt || use?.date);
      return date && inMonth({date}) ? [[date,o.id,o.shipping.type,o.tracking,'','',add(use ? allocationCost(use.allocations) : 0,o.shipping.other || 0),o.shipping.charged]] : [];
    }));
  section('Hoàn hàng', ['Ngày','Mã đơn','Mã hoàn','SKU','Lô','Nhập lại','Số lượng','Tiền hoàn JPY'],
    closing.refunds.filter(inMonth).flatMap(r => r.lines.map((l,i) => [r.date,r.orderId,r.id,sku(l.productId),l.lotId,l.restock ? 'Có' : 'Không',l.qty,i?'':r.amount])));
  section('Tồn kho', ['SKU','Sản phẩm','','','','','Tồn đầu','Nhập','Bán','Hoàn vào kho','Tồn cuối','Giá vốn tồn JPY'],
    state.products.map(p => {
      const qty = (lines) => lines.filter(l => l.productId === p.id).reduce((n,l) => n+l.qty,0);
      return [p.sku,p.name,'','','','',stock(opening,p.id),qty(closing.lots.filter(inMonth)),qty(orders.flatMap(o=>o.lines)),
        qty(closing.refunds.filter(inMonth).flatMap(r=>r.lines).filter(l=>l.restock)),stock(closing,p.id),stockCost(closing,p.id)];
    }));
  section('Lương', ['Ngày nhận','Mã','Ghi chú','','','','Giờ','Đơn giá JPY','Phụ cấp JPY','Tổng JPY'],
    state.wages.filter(inMonth).map(w => [w.date,w.id,w.note,'','','',w.hours,w.rate,w.allowance,add(mul(w.hours,w.rate),w.allowance)]));
  return rows;
}
