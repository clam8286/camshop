import {
  ACCOUNTS, emptyLedger, validate, purchaseLots, lineOriginalTotal, cashJPY,
  add, sub, mul, div, cmp, sum, uuid,
} from './domain.js';

const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Tokyo'});
export const day = iso => dayFormat.format(new Date(iso));
export const today = () => day(Date.now());
export function timestamp(date) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) throw Error('Chọn ngày hợp lệ.');
  const value = new Date(date + 'T23:59:59.999+09:00');
  if (day(value) !== date) throw Error('Chọn ngày hợp lệ.');
  return value.toISOString();
}

const standardMethods = ACCOUNTS.map(name => ({id: name, name, details: ''}));
const methodsFor = ledger => ledger.settings.paymentMethods || standardMethods;
const statusMap = {'Chờ gửi':'pending','Đã gửi':'shipped','Hoàn tất':'complete'};
const shipNames = {light:'Letter Pack Light',plus:'Letter Pack Plus',cod:'Người nhận trả cước · 着払い',manual:'Khác'};
function shipType(name) {
  if (name === shipNames.light) return 'light';
  if (name === shipNames.plus) return 'plus';
  if (/着払い/.test(name || '')) return 'cod';
  return 'manual';
}
export const imageRefs = product => product.imageIds || (product.imageId ? [product.imageId] : []);

export function project(ledger, images = new Map(), modifiedAt = null) {
  const {settings} = ledger;
  const methods = methodsFor(ledger);
  const lots = new Map(ledger.lots.map(l => [l.id, l]));
  const orderLines = new Map();
  const orders = ledger.orders.map((o, i) => {
    const lines = o.lines.map((l, index) => {
      const item = {
        id:l.id, productId:lots.get(l.lotID).productID,
        lotId:l.lotID, qty:l.quantity, price:l.unitPrice, cost:l.unitCost,
      };
      orderLines.set(l.id, {...item,lineIndex:index});
      return item;
    });
    const type = shipType(o.shippingMethod);
    return {
      id:o.id, no:/^CS-\d+$/.test(o.number) ? o.number : 'CS-'+(1001+i), date:day(o.date),
      customerName:o.customer || 'Khách lẻ', methodId:o.method, lines,
      status:statusMap[o.fulfillment] || 'pending', tracking:o.tracking || '',
      shippedAt:o.shippedAt, note:o.note || '',
      shipping:{type, qty:o.materialQuantity ?? 0, charged:o.shippingCharged,
        estimate:o.shippingEstimate ?? '0', other:o.otherShipping ?? o.shippingCost},
    };
  });
  const purchaseCosts = new Map();
  for (const l of ledger.lots) {
    purchaseCosts.set(l.purchaseID, add(purchaseCosts.get(l.purchaseID) || '0', l.totalCost));
  }
  return {
    format:'camshop-studio-view', modifiedAt, methods,
    settings:{...settings, defaultMethod:settings.defaultMethod || methods.find(m => !m.hidden)?.id,
      fx:settings.viewFX || settings.importDefaults?.fx || '160',
      lastFX:settings.importDefaults?.fx || settings.viewFX || '160',
      importCurrency:settings.importDefaults?.currency || 'VND'},
    materials:[
      {id:'light', unit:'bì', name:'Letter Pack Light', label:'Bì xanh', reference:settings.light, low:10},
      {id:'plus', unit:'bì', name:'Letter Pack Plus', label:'Bì đỏ', reference:settings.plus, low:10},
      ...(ledger.customMaterials || []),
    ],
    materialLots:ledger.materialLots || [], materialUses:ledger.materialUses || [],
    products:ledger.products.map(p => ({
      ...p, color:p.color || '', size:p.size || '', category:p.category || 'Khác',
      price:p.suggestedPrice || '0', images:imageRefs(p).map(id => images.get(id)).filter(Boolean),
    })),
    lots:ledger.lots.map(l => ({id:l.id, receiptId:l.purchaseID, productId:l.productID,
      date:day(l.date), qty:l.quantity, cost:l.totalCost})),
    purchases:ledger.purchases.map(p => ({
      id:p.id, date:day(p.date), supplier:p.supplier || p.note || '',
      currency:p.freightCurrency || p.lines[0].currency, fx:p.freightFX || p.lines[0].fx,
      freight:p.freightOriginal ?? p.freightJPY, freightCurrency:p.freightCurrency || 'JPY',
      allocation:p.allocation === 'Giá trị' ? 'value' : 'quantity',
      methodId:p.method || settings.defaultMethod, cost:purchaseCosts.get(p.id),
      lines:p.lines.map(l => ({id:l.id, productId:l.productID, qty:l.quantity,
        total:lineOriginalTotal(l),currency:l.currency,fx:l.fx})),
    })),
    orders,
    refunds:ledger.refunds.map(r => ({
      id:r.id, orderId:r.orderID, date:day(r.date), amount:r.amount,
      lines:[{...orderLines.get(r.lineID), qty:r.quantity, restock:r.restock}],
    })),
    payments:ledger.cash.map(c => ({
      id:c.id, date:day(c.date), orderId:c.orderID, original:c.amount,
      amount:cashJPY(c), currency:c.currency, fx:c.fx, account:c.account,
      destination:c.destination, kind:c.kind === 'Thu đơn' ? 'receipt' : c.kind === 'Hoàn tiền' ? 'refund' : 'transfer',
    })),
    wages:ledger.wages.map(w => ({...w,date:day(w.date)})),
  };
}

function appendNew(previous, entries, convert) {
  const ids = new Set(previous.map(r => r.id));
  return previous.concat(entries.filter(r => !ids.has(r.id)).flatMap(convert));
}

export async function applyView(base, next, resolveImages, label) {
  const ledger = structuredClone(base || emptyLedger());
  const assets = [];
  ledger.products = await Promise.all(next.products.map(async p => {
    const original = ledger.products.find(r => r.id === p.id);
    const ids = await resolveImages(p.images, assets);
    const record = {...original, id:p.id, name:p.name, sku:p.sku, size:p.size,
      color:p.color, category:p.category, subcategory:p.subcategory,
      detail:p.detail, archived:p.archived===true, suggestedPrice:p.price};
    delete record.imageId;
    delete record.imageIds;
    if (ids.length) {
      record.imageId = ids[0];
      record.imageIds = ids;
    }
    return record;
  }));
  ledger.settings.paymentMethods = next.methods;
  for (const key of ['light','plus','defaultMethod','sideTarget','wageTarget','insuranceTarget','wageRate']) {
    ledger.settings[key] = next.settings[key];
  }
  ledger.settings.viewFX = next.settings.fx;
  ledger.customMaterials = next.materials.filter(m => !['light','plus'].includes(m.id));
  ledger.materialLots = next.materialLots;
  ledger.materialUses = next.materialUses;
  ledger.purchases = appendNew(ledger.purchases, next.purchases, p => {
    const freightCurrency = p.freightCurrency || p.currency;
    const record = {id:p.id, date:timestamp(p.date), supplier:p.supplier, note:p.supplier,
      method:p.methodId, freightOriginal:p.freight, freightCurrency, freightFX:p.fx,
      freightJPY:freightCurrency === 'VND' ? div(p.freight,p.fx) : p.freight,
      allocation:p.allocation === 'value' ? 'Giá trị' : 'Số lượng',
      lines:p.lines.map(l => ({id:l.id || uuid(),productID:l.productId,quantity:l.qty,
        currency:l.currency || p.currency, fx:l.fx || p.fx, priceMode:'total',
        lineTotal:l.total,price:div(l.total,l.qty)})),
    };
    ledger.lots.push(...purchaseLots(ledger,record).map((l,i) => ({
      ...l, id:next.lots.filter(x => x.receiptId === p.id)[i].id,
    })));
    ledger.settings.importDefaults = {fx:p.fx,currency:p.currency,note:p.supplier};
    return record;
  });
  const previousOrders = new Map(ledger.orders.map(o => [o.id,o]));
  ledger.orders = next.orders.map(o => {
    const previous = previousOrders.get(o.id);
    const use = next.materialUses.find(u => u.orderId === o.id);
    const shippingCost = add(o.shipping.other, use ? sum(use.allocations.map(a => mul(a.qty,a.unitCost))) : o.shipping.estimate);
    const fulfillment = Object.keys(statusMap).find(k => statusMap[k] === o.status);
    if (previous) {
      return {...previous, tracking:o.tracking, fulfillment,
        ...(o.shippedAt ? {shippedAt:o.shippedAt} : {}),
        ...(use ? {shippingCost} : {})};
    }
    return {
      id:o.id, number:o.no, date:timestamp(o.date), customer:o.customerName, method:o.methodId,
      lines:o.lines.map(l => ({id:l.id || uuid(),lotID:l.lotId,quantity:l.qty,
        unitCost:l.cost,unitPrice:l.price})),
      shippingMethod:shipNames[o.shipping.type] || shipNames.manual,
      shippingCost, shippingCharged:o.shipping.charged, shippingEstimate:o.shipping.estimate,
      materialQuantity:o.shipping.qty, otherShipping:o.shipping.other, fulfillment, tracking:o.tracking, note:o.note,
      ...(o.shippedAt ? {shippedAt:o.shippedAt} : {}),
    };
  });
  const orders = new Map(ledger.orders.map(o => [o.id,o]));
  ledger.refunds = appendNew(ledger.refunds,next.refunds,r => {
    let assigned = '0';
    const quantity = r.lines.reduce((n,l) => n+l.qty,0);
    return r.lines.map((l,i) => {
      const amount = i === r.lines.length-1 ? sub(r.amount,assigned) : div(mul(r.amount,l.qty),quantity);
      assigned = add(assigned,amount);
      return {id:i===0 ? r.id : uuid(), orderID:r.orderId,
        lineID:orders.get(r.orderId).lines[l.lineIndex].id,
        date:timestamp(r.date),amount,quantity:l.qty,restock:l.restock};
    });
  });
  ledger.cash = appendNew(ledger.cash,next.payments,c => ({
    id:c.id,date:timestamp(c.date),orderID:c.orderId || null,amount:c.original,currency:c.currency,
    fx:c.fx,account:c.account,destination:c.destination,
    kind:c.kind==='receipt'?'Thu đơn':c.kind==='refund'?'Hoàn tiền':'Chuyển nội bộ',
  }));
  ledger.wages = appendNew(ledger.wages,next.wages,w => ({...w,date:timestamp(w.date)}));
  ledger.history.push({id:uuid(),date:new Date().toISOString(), action:label,entity:'CamShop'});
  ledger.history = ledger.history.slice(-1000);
  validate(ledger);
  return {ledger,assets};
}
