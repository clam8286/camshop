import { add, sub, mul, div, cmp, netDue, paid, saveOrder } from "./domain.js";
/** Current stock, indexed in one pass; no persistence or schema changes. */
export function inventory(s, at = new Date().toISOString()) {
  const time = Date.parse(at),
    remaining = new Map(
      s.lots.map((l) => [l.id, Date.parse(l.date) <= time ? l.quantity : 0]),
    ),
    lines = new Map();
  for (const o of s.orders)
    for (const l of o.lines) {
      lines.set(l.id, l);
      if (Date.parse(o.date) <= time)
        remaining.set(l.lotID, (remaining.get(l.lotID) || 0) - l.quantity);
    }
  for (const r of s.refunds)
    if (r.restock && Date.parse(r.date) <= time) {
      const l = lines.get(r.lineID);
      if (l) remaining.set(l.lotID, (remaining.get(l.lotID) || 0) + r.quantity);
    }
  const rows = new Map(
    s.products.map((p) => [
      p.id,
      { product: p, quantity: 0, cost: "0", lots: [] },
    ]),
  );
  for (const l of s.lots) {
    const row = rows.get(l.productID),
      count = remaining.get(l.id) || 0;
    if (!row) continue;
    row.quantity += count;
    row.cost = add(row.cost, mul(div(l.totalCost, l.quantity), count));
    if (count > 0) row.lots.push(l);
  }
  for (const r of rows.values())
    r.lots.sort((a, b) => a.date.localeCompare(b.date));
  return [...rows.values()];
}
export function selectInventory(
  rows,
  { query = "", filter = "all", sort = "name" } = {},
) {
  const q = query.toLocaleLowerCase("vi");
  return rows
    .filter(
      (r) =>
        (r.product.name + " " + r.product.sku)
          .toLocaleLowerCase("vi")
          .includes(q) &&
        (filter === "all" ||
          (filter === "low" && r.quantity > 0 && r.quantity <= 3) ||
          (filter === "out" && r.quantity === 0)),
    )
    .sort((a, b) =>
      sort === "quantity"
        ? a.quantity - b.quantity
        : sort === "value"
          ? cmp(b.cost, a.cost)
          : a.product.name.localeCompare(b.product.name, "vi"),
    );
}
export function salePreset(s, productID, lotID) {
  const row = inventory(s).find((r) => r.product.id === productID),
    lot = lotID ? row?.lots.find((l) => l.id === lotID) : row?.lots[0];
  if (!lot) throw Error("Sản phẩm không còn hàng để bán.");
  const ids = new Set(
    s.lots.filter((l) => l.productID === productID).map((l) => l.id),
  );
  let latest,
    price = "";
  for (const o of s.orders)
    for (const l of o.lines)
      if (ids.has(l.lotID) && (!latest || o.date >= latest)) {
        latest = o.date;
        price = l.unitPrice;
      }
  return { lotID: lot.id, quantity: 1, unitPrice: price };
}
export function cashOrderCandidates(s, kind, selected) {
  return s.orders.filter(
    (o) =>
      o.id === selected ||
      (kind === "Hoàn tiền"
        ? cmp(sub(paid(s, o), netDue(s, o)), "0") > 0
        : cmp(sub(netDue(s, o), paid(s, o)), "0") > 0),
  );
}
export const nextFulfillment = (current) =>
  current === "Chờ gửi" || !current
    ? "Đã gửi"
    : current === "Đã gửi"
      ? "Hoàn tất"
      : "Hoàn tất";
export function updateShipping(s, id, tracking, advance = false) {
  const o = s.orders.find((x) => x.id === id);
  if (!o) throw Error("Không tìm thấy đơn.");
  return saveOrder(s, {
    ...o,
    tracking: tracking.trim(),
    fulfillment: advance
      ? nextFulfillment(o.fulfillment)
      : o.fulfillment || "Chờ gửi",
  });
}
