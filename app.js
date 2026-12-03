import {language,tr} from './studio-language.js';
import {
  inventory,
  selectInventory,
  salePreset,
  updateShipping,
  nextFulfillment,
} from "./workflows.js";
import {
  isNewerRevision,
  persistenceRequester,
  deliverBackup,
  csvDocument,
} from "./platform.js";
import { unlock } from "./vault.js";
import {
  monthly,
  emptyLedger,
  validate,
  validateForSave,
  saveProduct,
  savePurchase,
  saveOrder,
  saveCash,
  saveWage,
  removeRecord,
  resetLedger,
  available,
  annual,
  orderTotal,
  orderCOGS,
  paid,
  netDue,
  productName,
  fromSwiftJSON,
  ACCOUNTS,
  uuid,
  wageTotal,
  cashJPY,
} from "./domain.js";
import {
  add,
  sub,
  mul,
  div,
  cmp,
  sum,
  dec,
  formatJPY as yen,
} from "./decimal.js";
import {
  loadStore,
  saveStore,
  getPrevious,
  restoreStore,
  setBackupAt,
  migrateStore,
  getEncryptedBackup,
} from "./storage.js";
import { numericBackup, fullBackup, importFullBackup } from "./backups.js";
import { photoMarkup, hydratePhotos, clearPhotoCache } from "./photos.js";
import { monthlyChart } from "./chart.js";
import { groupNumber } from "./input-numbers.js";
import { createEditors } from "./editors.js";

const $ = (s) => document.querySelector(s);
const e = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const paths = {
  overview: "M3 13h7V3H3zm11 8h7V11h-7zM3 21h7v-4H3zm11-14h7V3h-7z",
  stock: "m3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4M12 11v10M7 5l10 4",
  orders: "M6 7h12l2 14H4zm3 0V5a3 3 0 0 1 6 0v2",
  finance:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m-3 5 3 4 3-4m-3 4v6m-3-4h6m-6 2h6",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m-2-5h4l1 3 3 1 3 3v4l-3 1-1 3-3 3h-4l-1-3-3-1-3-3v-4l3-1 1-3z",
  plus: "M12 5v14M5 12h14",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  arrow: "M4 17 9 12l4 3 7-10M15 5h5v5",
  wallet: "M3 6h17v14H3zm0 0 14-3v3m-3 7h7v4h-7z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v6l4 2",
  help: "M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  file: "M6 3h8l4 4v14H6zm8 0v5h5M9 12h6m-6 4h6",
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n] || paths.file}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const navs = [
  ["overview", "Tổng quan"],
  ["stock", "Kho hàng"],
  ["orders", "Đơn bán"],
  ["finance", "Tiền & lương"],
  ["settings", "Cài đặt"],
];
let stockFilter = "all",
  stockSort = "name";
const limits = { products: 50, purchases: 50, orders: 50, wages: 50, cash: 50 };
let chartMonth =
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Tokyo",
      month: "numeric",
    }).format(new Date()),
  ) - 1;
let state = emptyLedger(),
  revision = 0,
  meta = {},
  active = "overview",
  year = new Date().getFullYear(),
  stockMode = "products",
  financeMode = "wages",
  orderFilter = "all",
  search = "",
  stale = false,
  ready = false,
  toastTimer,
  waitingWorker;
const day = (x) =>
  new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(x));
const tokyoParts = (x) => {
  const a = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(x));
  return Object.fromEntries(a.map((p) => [p.type, p.value]));
};
year = Number(tokyoParts(Date.now()).year);
const short = (x) =>
  String(x ?? "")
    .slice(0, 6)
    .toUpperCase();
const max0 = (x) => (cmp(x, "0") < 0 ? "0" : x);
const balance = (o) => sub(netDue(state, o), paid(state, o));
const status = (o) =>
  cmp(balance(o), "0") < 0
    ? "Cần hoàn tiền"
    : cmp(balance(o), "0") > 0
      ? "Chưa thu đủ"
      : "Đã thanh toán";
const badge = (text, color = "") =>
  `<span class="pill ${color}">${e(tr(text))}</span>`;
const orderBadge = (o) =>
  badge(
    status(o),
    cmp(balance(o), "0") < 0
      ? "red"
      : cmp(balance(o), "0") > 0
        ? "orange"
        : "green",
  );
function notify(message, error = false, undoRevision = null) {
  const box = $("#toast");
  box.replaceChildren();
  const span = document.createElement("span");
  span.textContent = tr(message);
  box.append(span);
  if (undoRevision !== null) {
    const button = document.createElement("button");
    button.className = "toast-undo";
    button.textContent = tr("Hoàn tác");
    button.dataset.action = "toast-undo";
    button.dataset.revision = String(undoRevision);
    box.append(button);
  }
  box.className = "toast" + (error ? " error" : "");
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => (box.hidden = true),
    error || undoRevision !== null ? 8000 : 4200,
  );
}
const requestPersistence = persistenceRequester(navigator.storage);
async function commit(next, message = "Đã lưu thay đổi", assets = []) {
  if (!ready) throw Error("Dữ liệu chưa sẵn sàng.");
  if (stale)
    throw Error("Sổ đã đổi ở cửa sổ khác. Tải lại dữ liệu trước khi lưu.");
  validateForSave(next);
  try {
    const r = await saveStore(next, revision, assets);
    state = r.ledger;
    revision = r.revision;
    meta = r;
    render();
    notify(message, false, revision);
    void requestPersistence();
    return r;
  } catch (err) {
    if (err.code === "STALE_REVISION") {
      stale = true;
      showStale();
    }
    throw err;
  }
}
const editors = createEditors({
  getState: () => state,
  commit,
  notify,
  confirm: confirmBox,
});
function showStale() {
  const b = $("#global-banner");
  b.innerHTML =
    `Sổ đã thay đổi ở cửa sổ khác. Bản đang mở chưa được tải lại. <button class="btn small secondary" data-action="reload-data">${tr("Tải lại dữ liệu")}</button>`;
  b.hidden = false;
}
function nav() {
  for (const id of ["desktop-nav", "mobile-nav"])
    $("#" + id).innerHTML = navs
      .map(
        ([k, t]) =>
          `<button class="nav-button ${active === k ? "active" : ""}" data-view="${k}" ${active === k ? 'aria-current="page"' : ""}>${icon(k)}<span>${tr(t)}</span></button>`,
      )
      .join("");
  $("#crumb").textContent =
    tr(navs.find((x) => x[0] === active)?.[1] || "Tổng quan");
}
function heading(title, subtitle, actions = "") {
  return `<div class="page-heading"><div><h1>${e(tr(title))}</h1><p class="subtitle">${e(tr(subtitle))}</p></div><div class="heading-actions">${actions}</div></div>`;
}
function button(label, action, cls = "primary", extra = "") {
  return `<button type="button" class="btn ${cls}" data-action="${action}" ${extra}>${e(tr(label))}</button>`;
}
function yearPicker() {
  return `<select id="year-picker" aria-label="Năm báo cáo">${Array.from(
    { length: 101 },
    (_, i) => 2000 + i,
  )
    .map(
      (n) =>
        `<option value="${n}" ${n === year ? "selected" : ""}>Năm ${n}</option>`,
    )
    .join("")}</select>`;
}
function metric(label, value, note, ico, emphasis = false) {
  return `<article class="metric ${emphasis ? "emphasis" : ""}"><div class="metric-title">${e(label)}${icon(ico)}</div><div class="metric-value">${e(yen(value))}</div><div class="metric-note">${e(note)}</div></article>`;
}
function empty(title, text, action = "", actionLabel = "") {
  return `<div class="empty">${icon("file")}<h3>${e(title)}</h3><p>${e(tr(text))}</p>${action ? button(actionLabel, action) : ""}</div>`;
}
function goal(title, current, target, color = "") {
  const percent = Math.max(
    0,
    Math.min(100, Number(div(current, target)) * 100),
  );
  return `<div class="goal"><div class="goal-top"><span>${e(title)}</span><strong>${e(yen(current))}</strong></div><div class="progress ${color}"><span data-progress="${percent}"></span></div><div class="goal-note">Mục tiêu ${e(yen(target))} · Còn ${e(yen(max0(sub(target, current))))}</div></div>`;
}
function monthStats() {
  return monthly(state, year);
}
function overview() {
  const lowStock = inventory(state).filter(
    (r) => r.quantity > 0 && r.quantity <= 3,
  );
  const a = annual(state, year),
    s = state.settings,
    ms = monthStats();
  const unpaid = state.orders.filter((o) => cmp(balance(o), "0") > 0),
    overpaid = state.orders.filter((o) => cmp(balance(o), "0") < 0);
  return (
    heading(
      "Tổng quan",
      "Một góc nhìn rõ ràng về việc bán hàng của bạn.",
      yearPicker() + button("Tạo đơn", "new-order", "primary"),
    ) +
    (state.products.length === 0
      ? `<section class="intro-panel"><div class="intro-copy"><div class="intro-symbol">↥</div><div><h2>Mang sổ từ iPhone sang đây</h2><p>Xuất JSON từ bản SwiftUI 1.1.1, rồi nhập vào PWA. Hoặc bắt đầu một sổ mới từ sản phẩm đầu tiên.</p></div></div>${button("Nhập JSON iPhone", "import", "secondary")}</section>`
      : "") +
    `<section class="metrics">${metric("Doanh thu thuần", a.revenue, "Theo ngày bán và hoàn trong năm", "arrow")}${metric("Lợi nhuận bán hàng", a.profit, "Đã trừ giá vốn và phí gửi đơn", "wallet", true)}${metric("Tổng vốn nhập hàng", a.imports, "Tiền hàng + phí nhập trong năm", "stock")}${metric("Giá vốn đã bán", a.cogs, "Hàng chưa bán vẫn ở tồn kho", "stock")}${metric("Lương & phụ cấp", a.wages, "Theo ngày nhận lương", "clock")}</section>
  <div class="layout-two chart-layout"><section class="panel"><div class="panel-head"><div><h2>${tr("Bán hàng & nhập hàng theo tháng")}</h2><p>Doanh thu, lợi nhuận và tổng vốn nhập · ${year}</p></div>${badge("円", "orange")}</div><div class="panel-body">${monthlyChart(ms, chartMonth)}</div><p class="note-strip">Vốn nhập gồm tiền hàng và phí nhập, theo ngày nhận hàng. Lợi nhuận chỉ trừ giá vốn hàng đã bán.</p></section>
  <section class="panel"><div class="panel-head"><h2>${tr("Mục tiêu của năm")}</h2><button class="link-button" data-action="edit-settings">Chỉnh sửa</button></div><div class="panel-body">${goal("Thu nhập phụ", a.profit, s.sideTarget)}${goal("Lương & phụ cấp", a.wages, s.wageTarget, "green")}<p class="muted">Các mốc là mục tiêu cá nhân, không xác nhận điều kiện pháp lý.</p></div></section></div>
  <div class="layout-two"><section class="panel"><div class="panel-head"><h2>Đơn bán gần đây</h2><button class="link-button" data-view="orders">${tr("Xem tất cả")}</button></div>${orderRows([...state.orders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4))}</section><section class="panel"><div class="panel-head"><h2>Việc cần làm</h2>${badge("Toàn bộ sổ")}</div><div class="panel-body"><div class="task-row"><button class="link-button" data-action="low-stock">${tr("Hàng sắp hết (1–3 chiếc)")}</button><strong>${lowStock.length}</strong></div><div class="task-row"><span>${tr("Đơn chưa thu đủ")}</span><strong>${unpaid.length}</strong></div><div class="task-row"><span>${tr("Tiền còn phải thu")}</span><strong>${e(yen(sum(unpaid.map(balance))))}</strong></div><div class="task-row"><span>${tr("Đơn chờ gửi")}</span><strong>${state.orders.filter((o) => (o.fulfillment || "Chờ gửi") === "Chờ gửi").length}</strong></div><div class="task-row"><span>Cần hoàn tiền cho khách</span><strong>${overpaid.length}</strong></div></div></section></div>
  <section class="panel"><div class="panel-head"><h2>${tr("Tồn kho theo giá vốn")}</h2>${button("Xuất CSV năm", "export-csv", "secondary small")}</div><div class="panel-body mini-stats"><div><span>Đầu năm ${year}</span><strong>${e(yen(a.openingStock))}</strong></div><div><span>${tr("Nhập trong năm")}</span><strong>${e(yen(a.imports))}</strong></div><div><span>Cuối năm ${year}</span><strong>${e(yen(a.closingStock))}</strong></div></div><p class="note-strip">Ngày và năm theo giờ Nhật. Cuối năm được tính từ lịch sử; không phải dự báo số tồn tương lai.</p></section>`
  );
}
function more(collection, count) {
  return count > limits[collection]
    ? button(
        `Xem thêm (${Math.min(50, count - limits[collection])})`,
        "show-more",
        "secondary",
        `data-collection="${collection}"`,
      )
    : "";
}
function orderRows(orders) {
  return orders.length
    ? `<div class="table-wrap"><table><thead><tr><th>${tr("Khách / mã đơn")}</th><th>${tr("Ngày bán")}</th><th class="num">Tổng sau hoàn</th><th>${tr("Thanh toán")}</th><th>${tr("Giao hàng")}</th></tr></thead><tbody>${orders.map((o) => `<tr><td><button class="row-title" data-detail="orders" data-id="${e(o.id)}">${e(o.customer)}</button><span class="secondary-line">#${short(o.id)}</span></td><td class="nowrap">${day(o.date)}</td><td class="num">${e(yen(netDue(state, o)))}</td><td>${orderBadge(o)}${cmp(balance(o), "0") > 0 ? button("Thu tiền", "collect", "secondary small", `data-id="${e(o.id)}"`) : ""}</td><td>${badge(o.fulfillment || "Chờ gửi", "blue")}<form class="quick-shipping" data-id="${e(o.id)}"><input name="tracking" value="${e(o.tracking)}" placeholder="Dán mã tracking" aria-label="Tracking đơn ${short(o.id)}"><button class="btn small secondary" type="submit">${tr("Lưu mã")}</button>${o.fulfillment !== "Hoàn tất" ? button(nextFulfillment(o.fulfillment), "advance-shipping", "secondary small", `data-id="${e(o.id)}"`) : ""}</form></td></tr>`).join("")}</tbody></table></div>`
    : empty(
        "Chưa có đơn bán",
        "Nhập hàng vào kho rồi tạo đơn để ghi nhận doanh thu.",
        "new-order",
        "Tạo đơn mới",
      );
}
function stock() {
  const products = selectInventory(inventory(state), {
    query: search,
    filter: stockFilter,
    sort: stockSort,
  });
  const purchases = state.purchases
    .filter((p) =>
      (
        p.note +
        " " +
        p.lines.map((l) => productName(state, l.productID)).join(" ")
      )
        .toLocaleLowerCase("vi")
        .includes(search.toLocaleLowerCase("vi")),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const filters = `<select id="stock-filter" aria-label="Lọc tồn kho">${[
    ["all", "Tất cả tồn kho"],
    ["low", "Sắp hết (1–3 chiếc)"],
    ["out", "Hết hàng"],
  ]
    .map(
      ([v, t]) =>
        `<option value="${v}" ${stockFilter === v ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select><select id="stock-sort" aria-label="Sắp xếp kho">${[
    ["name", "Tên sản phẩm"],
    ["quantity", "Tồn ít trước"],
    ["value", "Giá trị tồn cao trước"],
  ]
    .map(
      ([v, t]) =>
        `<option value="${v}" ${stockSort === v ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select>`;
  const rows = products
    .slice(0, limits.products)
    .map(
      (r) =>
        `<tr><td><button class="row-title product-title" data-detail="products" data-id="${e(r.product.id)}">${photoMarkup(r.product)}<span>${e(r.product.name)}</span></button></td><td>${e(r.product.sku)}</td><td class="num">${r.quantity}</td><td class="num">${e(yen(r.cost))}</td><td>${r.quantity > 0 ? button("Bán", "sell-product", "primary small", `data-id="${e(r.product.id)}"`) : ""}<button class="link-button" data-edit="products" data-id="${e(r.product.id)}">${tr("Sửa")}</button></td></tr>`,
    )
    .join("");
  const receipts = purchases
    .slice(0, limits.purchases)
    .map(
      (p) =>
        `<tr><td><button class="row-title" data-detail="purchases" data-id="${e(p.id)}">${e(p.note || "Phiếu nhập #" + short(p.id))}</button></td><td>${day(p.date)}</td><td>${p.lines.length}</td><td class="num">${e(yen(sum(state.lots.filter((l) => l.purchaseID === p.id).map((l) => l.totalCost))))}</td></tr>`,
    )
    .join("");
  return (
    heading(
      "Kho hàng",
      "Nhập hàng, theo dõi số tồn và bán nhanh từ kho.",
      button("Thêm sản phẩm", "new-product", "secondary") +
        button("Nhập hàng", "new-purchase"),
    ) +
    `<div class="tabs-inline"><button data-stock-mode="products" class="${stockMode === "products" ? "active" : ""}">Sản phẩm (${state.products.length})</button><button data-stock-mode="purchases" class="${stockMode === "purchases" ? "active" : ""}">Phiếu nhập (${state.purchases.length})</button></div><div class="toolbar-row"><input class="search" id="search-input" aria-label="Tìm kiếm kho" placeholder="Tìm tên, SKU hoặc nhà cung cấp…" value="${e(search)}">${stockMode === "products" ? filters : ""}</div><section class="panel">${stockMode === "products" ? (rows ? `<div class="table-wrap"><table><thead><tr><th>Sản phẩm</th><th>SKU</th><th class="num">Số chiếc</th><th class="num">${tr("Giá trị tồn")}</th><th>${tr("Thao tác")}</th></tr></thead><tbody>${rows}</tbody></table></div>${more("products", products.length)}` : empty("Không có sản phẩm phù hợp", "Thử thay bộ lọc hoặc thêm sản phẩm.", "new-product", "Thêm sản phẩm")) : receipts ? `<div class="table-wrap"><table><thead><tr><th>${tr("Phiếu nhập / nhà cung cấp")}</th><th>Ngày</th><th>${tr("Dòng")}</th><th class="num">${tr("Tổng vốn")}</th></tr></thead><tbody>${receipts}</tbody></table></div>${more("purchases", purchases.length)}` : empty("Chưa có phiếu nhập", "Tạo phiếu để nhập hàng vào kho.", "new-purchase", "Nhập hàng")}</section>`
  );
}
function orders() {
  const q = search.toLocaleLowerCase("vi");
  const found = state.orders
    .filter(
      (o) =>
        (o.customer + " " + o.tracking + " " + o.id)
          .toLocaleLowerCase("vi")
          .includes(q) &&
        (orderFilter === "all" ||
          (orderFilter === "unpaid" && cmp(balance(o), "0") > 0) ||
          (orderFilter === "refund" && cmp(balance(o), "0") < 0) ||
          (orderFilter === "shipping" &&
            (o.fulfillment || "Chờ gửi") === "Chờ gửi")),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    heading(
      "Đơn bán",
      "Theo dõi đơn hàng, tiền về và việc gửi hàng.",
      button("Tạo đơn mới", "new-order"),
    ) +
    `<div class="toolbar-row"><input id="search-input" class="search" value="${e(search)}" placeholder="Tìm khách, mã đơn, mã theo dõi…" aria-label="Tìm đơn"><select id="order-filter" aria-label="Lọc đơn">${[
      ["all", "Tất cả đơn"],
      ["unpaid", "Chưa thu đủ"],
      ["refund", "Cần hoàn tiền"],
      ["shipping", "Chờ gửi"],
    ]
      .map(
        ([k, t]) =>
          `<option value="${k}" ${k === orderFilter ? "selected" : ""}>${t}</option>`,
      )
      .join(
        "",
      )}</select></div><section class="panel"><div class="panel-head"><h2>${tr("Danh sách đơn")}</h2>${badge(found.length + " đơn")}</div>${orderRows(found.slice(0, limits.orders))}${more("orders", found.length)}</section>`
  );
}
function finance() {
  const allEntries = [
      ...(financeMode === "wages" ? state.wages : state.cash),
    ].sort((a, b) => b.date.localeCompare(a.date)),
    entries = allEntries.slice(0, limits[financeMode]);
  return (
    heading(
      "Tiền & lương",
      "Tách rõ giao dịch tiền với doanh thu bán hàng.",
      button("Chuyển nội bộ", "new-transfer", "secondary") +
        button("Ghi lương", "new-wage"),
    ) +
    `<div class="tabs-inline"><button data-finance-mode="wages" class="${financeMode === "wages" ? "active" : ""}">${tr("Lương siêu thị")}</button><button data-finance-mode="cash" class="${financeMode === "cash" ? "active" : ""}">Dòng tiền</button></div><section class="panel">` +
    (entries.length
      ? `<div class="table-wrap"><table><thead><tr><th>Ngày</th><th>${financeMode === "wages" ? "Kỳ lương / ghi chú" : "Loại và tài khoản"}</th><th>${financeMode === "wages" ? "Giờ × đơn giá" : "Tiền gốc"}</th><th class="num">${financeMode === "wages" ? "Lương gộp" : "Quy đổi JPY"}</th><th></th></tr></thead><tbody>${entries.map((x) => `<tr><td>${day(x.date)}</td><td><button class="row-title" data-detail="${financeMode}" data-id="${e(x.id)}">${e(financeMode === "wages" ? x.note || "Bản ghi lương" : x.kind)}</button>${financeMode === "cash" ? `<span class="secondary-line">${e(x.account)}${x.destination ? " · " + e(x.destination) : ""}</span>` : ""}</td><td>${financeMode === "wages" ? e(x.hours) + " giờ × " + e(yen(x.rate)) : e(x.amount) + " " + e(x.currency)}</td><td class="num">${e(yen(financeMode === "wages" ? wageTotal(x) : cashJPY(x)))}</td><td><button class="link-button" data-edit="${financeMode}" data-id="${e(x.id)}">${tr("Sửa")}</button></td></tr>`).join("")}</tbody></table></div>`
      : empty(
          financeMode === "wages" ? "Chưa ghi lương" : "Chưa có dòng tiền",
          financeMode === "wages"
            ? "Ghi giờ làm, đơn giá và phụ cấp theo ngày nhận lương."
            : "Thu và hoàn tiền trong chi tiết đơn. Chuyển giữa các tài khoản không tạo doanh thu.",
          financeMode === "wages" ? "new-wage" : "new-transfer",
          financeMode === "wages" ? "Ghi lương" : "Chuyển nội bộ",
        )) +
    `${more(financeMode, allEntries.length)}</section><div class="info-box">Lương là số gộp trước khấu trừ, gồm phụ cấp bạn nhập. Dòng tiền chỉ phản ánh các giao dịch đã ghi; chưa phải số dư thực tế ngân hàng.</div>`
  );
}
function settings() {
  const s = state.settings;
  return (
    heading(
      "Cài đặt",
      "Giữ sổ an toàn và đặt các giá trị phù hợp với bạn.",
      button("Hướng dẫn", "help", "secondary"),
    ) +
    `<div class="settings-grid"><div><section class="panel"><div class="panel-head"><h2>${tr("Giá & mục tiêu")}</h2><button class="link-button" data-action="edit-settings">Chỉnh sửa</button></div><div class="panel-body"><div class="task-row"><span>Letter Pack Light</span><strong>${e(yen(s.light))}</strong></div><div class="task-row"><span>Letter Pack Plus</span><strong>${e(yen(s.plus))}</strong></div><div class="task-row"><span>${tr("Lương mặc định / giờ")}</span><strong>${e(yen(s.wageRate))}</strong></div><div class="task-row"><span>Mục tiêu thu nhập phụ</span><strong>${e(yen(s.sideTarget))}</strong></div><div class="task-row"><span>Mục tiêu lương</span><strong>${e(yen(s.wageTarget))}</strong></div><div class="task-row"><span>${tr("Mục tiêu bảo hiểm")}</span><strong>${e(yen(s.insuranceTarget))}</strong></div><p class="muted spacer-top">Mức mặc định chỉ áp dụng chứng từ mới.</p></div></section><section class="panel"><div class="panel-head"><h2>${tr("Cài PWA & dùng ngoại tuyến")}</h2></div><div class="panel-body"><p>Trên iPhone, mở địa chỉ này bằng Safari, bấm Chia sẻ rồi Thêm vào Màn hình chính và bật Mở dưới dạng ứng dụng nếu được hỏi.</p><p class="muted">Mở app từ biểu tượng đã thêm, tải đầy đủ một lần khi có mạng. Sau đó thử bật chế độ máy bay và mở lại trước khi sử dụng thật.</p><div class="settings-actions">${button("Kiểm tra bản cập nhật", "check-update", "secondary")}${button("Xin giữ dữ liệu lâu dài", "persist-storage", "secondary")}</div></div></section></div><div><section class="panel"><div class="panel-head"><h2>Dữ liệu trên thiết bị này</h2>${badge("IndexedDB", "green")}</div><div class="panel-body"><p class="muted">${meta.lastBackupAt ? "Xuất tệp gần nhất: " + day(meta.lastBackupAt) : "Bạn chưa xuất bản sao lưu trên thiết bị này."}</p><div class="settings-actions">${button("Sao lưu đầy đủ ZIP (có ảnh)", "export-full", "primary")}${button("Xuất JSON dữ liệu (không ảnh)", "export", "secondary")}${button("Nhập ZIP / JSON", "import", "secondary")}${button("Hoàn tác lần ghi gần nhất", "undo", "secondary", meta.hasPrevious ? "" : "disabled")}${button("Xuất báo cáo CSV năm " + year, "export-csv", "secondary")}${button("Lịch sử thay đổi", "history", "secondary")}</div><div class="warning-box spacer-top">Dữ liệu không tự chuyển giữa Mac, Safari và biểu tượng PWA. Xóa dữ liệu trang web hoặc mất thiết bị có thể làm mất sổ. Hãy giữ ZIP có ảnh ngoài app. JSON chỉ chứa dữ liệu số.</div></div></section><section class="panel"><div class="panel-head"><h2>${tr("Bắt đầu lại")}</h2></div><div class="panel-body"><p class="muted">Dọn đồng thời các giao dịch thử đang liên kết với nhau, hoặc xóa hết về mặc định.</p>${button("Xóa dữ liệu / về ban đầu", "reset", "danger")}${state.products.length === 0 && state.orders.length === 0 ? `<div class="spacer-top">${button("Thử bằng dữ liệu mẫu", "demo", "secondary")}</div>` : ""}</div></section></div></div>`
  );
}
function render() {
  nav();
  $("#main").innerHTML = (
    { overview, stock, orders, finance, settings }[active] || overview
  )();
  for (const el of document.querySelectorAll("[data-progress]"))
    el.style.width = el.dataset.progress + "%";
  for (const el of document.querySelectorAll("[data-height]"))
    el.style.height = el.dataset.height + "%";
  wireMain();
  connection();
  hydratePhotos();
  backupReminder();
  centerChartMonth();
}
function centerChartMonth() {
  const scroller = $(".chart-scroll"),
    button = $('[data-chart-month="' + chartMonth + '"]');
  if (!scroller || !button || scroller.scrollWidth <= scroller.clientWidth)
    return;
  const a = scroller.getBoundingClientRect(),
    b = button.getBoundingClientRect();
  scroller.scrollLeft =
    b.left -
    a.left +
    scroller.scrollLeft +
    b.width / 2 -
    scroller.clientWidth / 2;
}
window.addEventListener("resize", centerChartMonth);
function wireMain() {
  $("#stock-filter")?.addEventListener("change", (ev) => {
    stockFilter = ev.target.value;
    limits.products = 50;
    render();
  });
  $("#stock-sort")?.addEventListener("change", (ev) => {
    stockSort = ev.target.value;
    render();
  });
  const si = $("#search-input");
  if (si)
    si.addEventListener("input", () => {
      const position = si.selectionStart;
      search = si.value;
      limits.products = limits.purchases = limits.orders = 50;
      render();
      const n = $("#search-input");
      n.focus();
      n.setSelectionRange(position, position);
    });
  $("#year-picker")?.addEventListener("change", (ev) => {
    year = Number(ev.target.value);
    render();
  });
  $("#order-filter")?.addEventListener("change", (ev) => {
    orderFilter = ev.target.value;
    render();
  });
}
function changeView(view) {
  if (!ready) return;
  if (!navs.some((x) => x[0] === view)) return;
  active = view;
  search = "";
  history.replaceState(null, "", "#" + view);
  render();
  $("#main").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function showDialog(dialog, title, body, actions = "") {
  dialog.innerHTML = `<div class="dialog-head"><h2>${e(tr(title))}</h2><button type="button" data-close-dialog>${tr("Đóng")}</button></div><div class="dialog-body">${body}</div>${actions ? `<div class="dialog-actions">${actions}</div>` : ""}`;
  dialog.querySelector("[data-close-dialog]").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
}
async function confirmBox(title, text, label = "Xác nhận", danger = false) {
  const d = $("#action-dialog");
  return new Promise((resolve) => {
    showDialog(
      d,
      title,
      `<p>${e(tr(text))}</p>`,
      `<button class="btn secondary" data-no>${tr("Giữ nguyên")}</button><button class="btn ${danger ? "danger" : "primary"}" data-yes>${e(tr(label))}</button>`,
    );
    let done = false;
    const finish = (x) => {
      if (done) return;
      done = true;
      d.close();
      resolve(x);
    };
    d.querySelector("[data-no]").onclick = () => finish(false);
    d.querySelector("[data-yes]").onclick = () => finish(true);
    d.addEventListener("close", () => finish(false), { once: true });
  });
}
function editCollection(c, id) {
  const map = {
    products: "product",
    purchases: "purchase",
    orders: "order",
    refunds: "refund",
    cash: "cash",
    wages: "wage",
  };
  const r = state[c]?.find((x) => x.id === id);
  if (!r) throw Error("Không tìm thấy bản ghi.");
  $("#detail-dialog").close();
  editors.open(map[c], r, c === "refunds" ? { orderID: r.orderID } : {});
}
function removeReason(c, r) {
  if (c === "products" && state.lots.some((l) => l.productID === r.id))
    return "Sản phẩm đã có phiếu nhập. Xử lý các phiếu liên quan trước khi xóa.";
  if (c === "purchases") {
    const ids = new Set(
      state.lots.filter((l) => l.purchaseID === r.id).map((l) => l.id),
    );
    if (state.orders.some((o) => o.lines.some((l) => ids.has(l.lotID))))
      return "Phiếu có lô đã xuất bán. Không sửa/xóa phiếu để giữ đúng giá vốn các đơn. Xử lý đơn nhập nhầm trước hoặc dùng Đặt lại để dọn dữ liệu thử.";
  }
  if (
    c === "orders" &&
    (state.cash.some((x) => x.orderID === r.id) ||
      state.refunds.some((x) => x.orderID === r.id))
  )
    return "Đơn có thanh toán hoặc phiếu hoàn. Sửa/xóa các bản ghi liên quan trước nếu nhập nhầm. Vẫn cập nhật được việc gửi hàng.";
  return "";
}
function detailActions(c, r) {
  const reason = removeReason(c, r);
  return `<div class="detail-actions">${button("Sửa", "detail-edit", "secondary", `data-collection="${c}" data-id="${e(r.id)}" ${reason && c !== "products" ? "disabled" : ""}`)}${c === "products" ? button("Tạo biến thể / sao chép", "variant", "secondary", `data-id="${e(r.id)}"`) : ""}${button("Xóa bản ghi nhập sai", "detail-delete", "danger", `data-collection="${c}" data-id="${e(r.id)}" ${reason ? "disabled" : ""}`)}</div>${reason ? `<div class="info-box">${e(reason)}</div>` : ""}`;
}
function details(c, id) {
  const r = state[c]?.find((x) => x.id === id);
  if (!r) throw Error("Không tìm thấy bản ghi.");
  let title = "",
    body = "";
  if (c === "products") {
    title = r.name;
    const lots = state.lots.filter((l) => l.productID === id);
    body = `<div class="product-detail-photo">${photoMarkup(r, true)}</div><p class="muted">SKU ${e(r.sku)}</p>${detailActions(c, r)}<h3 class="spacer-top">Các lô nhập</h3>${lots.map((l) => `<div class="detail-item"><div><strong>Lô #${short(l.id)}</strong><p>${day(l.date)} · nhập ${l.quantity}, còn ${available(state, l.id, new Date().toISOString())}</p></div><strong>${e(yen(div(l.totalCost, l.quantity)))}/chiếc</strong></div>`).join("") || '<p class="muted">${tr("Chưa có lô nhập.")}</p>'}`;
  }
  if (c === "purchases") {
    title = "Phiếu nhập #" + short(id);
    body = `<p>${e(r.note || "Không ghi chú")}</p><p class="muted">${day(r.date)} · Chia phí theo ${e(r.allocation)}</p>${detailActions(c, r)}<div class="detail-summary spacer-top"><div><span>Phí nhập chung</span><strong>${e(yen(r.freightJPY))}</strong></div><div><span>${tr("Tổng giá vốn")}</span><strong>${e(yen(sum(state.lots.filter((l) => l.purchaseID === id).map((l) => l.totalCost))))}</strong></div></div><h3>${tr("Mặt hàng sau phân bổ")}</h3>${r.lines
      .map((l, i) => {
        const lot = state.lots.filter((x) => x.purchaseID === id)[i];
        return `<div class="detail-item"><div><strong>${e(productName(state, l.productID))}</strong><p>${l.quantity} chiếc · ${l.priceMode === "total" ? "tổng tiền" : "đơn giá/chiếc"} ${e(groupNumber(l.priceMode === "total" ? l.lineTotal : l.price))} ${e(l.currency)} · FX ${e(l.fx)}</p></div><strong>${lot ? e(yen(div(lot.totalCost, lot.quantity))) : ""}/chiếc</strong></div>`;
      })
      .join("")}`;
  }
  if (c === "orders") {
    title = "Đơn #" + short(id);
    body = `<p><strong>${e(r.customer)}</strong> · ${day(r.date)}</p><div class="detail-summary"><div><span>${tr("Khách phải trả sau hoàn")}</span><strong>${e(yen(netDue(state, r)))}</strong></div><div><span>${tr("Tiền thu ròng")}</span><strong>${e(yen(paid(state, r)))}</strong></div><div><span>${cmp(balance(r), "0") < 0 ? "Cần trả khách" : "Còn phải thu"}</span><strong>${e(yen(cmp(balance(r), "0") < 0 ? sub("0", balance(r)) : balance(r)))}</strong></div></div>${orderBadge(r)}<div class="detail-actions">${button("Thu tiền", "collect", "primary", `data-id="${e(id)}" ${cmp(balance(r), "0") <= 0 ? "disabled" : ""}`)}${button("Ghi hoàn hàng", "refund", "secondary", `data-id="${e(id)}"`)}${button("Chi hoàn tiền", "payout", "secondary", `data-id="${e(id)}"`)}</div><h3 class="spacer-top">${tr("Mặt hàng")}</h3>${r.lines.map((l) => `<div class="detail-item"><div><strong>${e(productName(state, state.lots.find((x) => x.id === l.lotID)?.productID))}</strong><p>Lô #${short(l.lotID)} · ${l.quantity} chiếc</p></div><strong>${e(yen(l.unitPrice))}/chiếc</strong></div>`).join("")}<div class="detail-list"><h3>${tr("Gửi hàng")}</h3><p class="muted">${e(r.shippingMethod)} · phí gửi ${e(yen(r.shippingCost))} · thu khách ${e(yen(r.shippingCharged))}</p><form id="shipping-form" data-id="${e(id)}"><div class="form-grid"><label class="field">${tr("Trạng thái")}<select name="fulfillment">${["Chờ gửi", "Đã gửi", "Hoàn tất"].map((t) => `<option ${t === (r.fulfillment || "Chờ gửi") ? "selected" : ""}>${t}</option>`).join("")}</select></label><label class="field">${tr("Mã theo dõi")}<input name="tracking" value="${e(r.tracking)}"></label></div><button class="btn secondary small spacer-top" type="submit">${tr("Lưu việc gửi hàng")}</button></form></div><div class="detail-list"><h3>${tr("Thanh toán")}</h3>${
      state.cash
        .filter((x) => x.orderID === id)
        .map(
          (x) =>
            `<div class="detail-item"><div><strong>${e(x.kind)} · ${e(x.account)}</strong><p>${day(x.date)} · ${e(yen(cashJPY(x)))}</p></div><button class="link-button" data-detail="cash" data-id="${e(x.id)}">${tr("Xem / sửa")}</button></div>`,
        )
        .join("") || '<p class="muted">${tr("Chưa ghi nhận tiền.")}</p>'
    }</div><div class="detail-list"><h3>${tr("Phiếu hoàn")}</h3>${
      state.refunds
        .filter((x) => x.orderID === id)
        .map(
          (x) =>
            `<div class="detail-item"><div><strong>${x.quantity} chiếc · ${e(yen(x.amount))}</strong><p>${day(x.date)} · ${x.restock ? "Nhập lại kho" : "Không nhập kho"}</p></div><button class="link-button" data-detail="refunds" data-id="${e(x.id)}">${tr("Xem / sửa")}</button></div>`,
        )
        .join("") || '<p class="muted">${tr("Chưa có phiếu hoàn.")}</p>'
    }</div><div class="detail-list"><h3>${tr("Sửa sai đơn")}</h3>${detailActions(c, r)}</div>`;
  }
  if (c === "wages") {
    title = "Chi tiết lương";
    body = `<p>${day(r.date)} · ${e(r.note || "Không ghi chú")}</p><div class="detail-summary"><div><span>Giờ × đơn giá</span><strong>${e(r.hours)} × ${e(yen(r.rate))}</strong></div><div><span>${tr("Phụ cấp")}</span><strong>${e(yen(r.allowance))}</strong></div><div><span>Lương gộp</span><strong>${e(yen(wageTotal(r)))}</strong></div></div>${detailActions(c, r)}`;
  }
  if (c === "cash") {
    title = r.kind;
    body = `<dl class="detail-meta"><div><dt>Ngày</dt><dd>${day(r.date)}</dd></div><div><dt>Tài khoản</dt><dd>${e(r.account)}${r.destination ? " · " + e(r.destination) : ""}</dd></div><div><dt>${tr("Số tiền gốc")}</dt><dd>${e(r.amount)} ${e(r.currency)}</dd></div><div><dt>${tr("Quy đổi")}</dt><dd>${e(yen(cashJPY(r)))}</dd></div></dl><p>${e(r.note)}</p>${r.orderID ? `<button class="link-button" data-detail="orders" data-id="${e(r.orderID)}">Mở đơn #${short(r.orderID)}</button>` : ""}${detailActions(c, r)}<p class="muted">Sửa/xóa tiền thu có thể bị chặn nếu khoản chi hoàn đang phụ thuộc.</p>`;
  }
  if (c === "refunds") {
    title = "Phiếu hoàn";
    body = `<p>${day(r.date)} · Đơn #${short(r.orderID)}</p><p>${r.quantity} chiếc · Giảm doanh thu ${e(yen(r.amount))}</p><p>${r.restock ? "Đã nhập lại kho để bán tiếp." : "Không nhập lại kho, giữ nguyên giá vốn."}</p>${detailActions(c, r)}<p class="muted">App kiểm tra tiền hoàn và hàng đã bán lại trước khi cho sửa/xóa.</p>`;
  }
  const d = $("#detail-dialog");
  showDialog(d, title, body);
  hydratePhotos(d);
  d.querySelector("#shipping-form")?.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const data = new FormData(ev.target);
    try {
      const next = structuredClone(state),
        o = next.orders.find((x) => x.id === id);
      o.fulfillment = data.get("fulfillment");
      o.tracking = String(data.get("tracking")).trim();
      next.history = [
        ...(next.history || []),
        {
          id: uuid(),
          date: new Date().toISOString(),
          action: "Cập nhật gửi hàng",
          entity: "Đơn bán",
          reference: id,
        },
      ].slice(-1000);
      await commit(next, "Đã cập nhật gửi hàng");
      details("orders", id);
    } catch (err) {
      notify(err.message, true);
    }
  });
}
function download(text, name, type) {
  const blob = text instanceof Blob ? text : new Blob([text], { type }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function backupReminder() {
  const box = $("#backup-banner"),
    changes = Math.max(0, revision - (meta.backupRevision || 0));
  const hasData =
    state.products.length || state.orders.length || state.wages.length;
  const due =
    hasData &&
    changes > 0 &&
    (!meta.lastFullBackupAt ||
      changes >= 10 ||
      Date.now() - meta.lastFullBackupAt > 7 * 86400000);
  box.hidden = !due;
  if (due)
    box.innerHTML = `${meta.lastFullBackupAt ? "Có " + changes + " lần thay đổi kể từ lần tạo backup đầy đủ." : "Bạn chưa tạo backup đầy đủ trên thiết bị này."} <button class="btn small secondary" data-action="export-full">${tr("Sao lưu / chia sẻ ZIP")}</button>`;
}
async function exportJSON() {
  const photos = state.products.some((p) => p.imageId);
  if (
    photos &&
    !(await confirmBox(
      "Xuất JSON không có ảnh?",
      "JSON giữ sản phẩm, nhập/xuất, tiền và lương nhưng không chứa ảnh. Dùng Sao lưu đầy đủ ZIP để chuyển cả ảnh sang thiết bị khác.",
      "Xuất JSON",
    ))
  )
    return;
  const exportRevision = revision,
    document = numericBackup(state);
  download(
    JSON.stringify(document, null, 2),
    "CamShop-du-lieu-" + new Date().toISOString().slice(0, 10) + ".json",
    "application/json",
  );
  try {
    meta = await setBackupAt(Date.now(), exportRevision, !photos);
    render();
  } catch {}
  notify("Đã tạo JSON không ảnh. Kiểm tra tệp đã lưu trong Files/Tải về.");
}
async function exportFull() {
  const snapshot = structuredClone(state),
    exportRevision = revision;
  notify("Đang chuẩn bị ZIP gồm sổ và ảnh…");
  const zip = await fullBackup(snapshot);
  const delivery = await deliverBackup(
    zip,
    "CamShop-day-du-" + new Date().toISOString().slice(0, 10) + ".zip",
    { download },
  );
  if (delivery === "cancelled") {
    notify("Đã hủy chia sẻ; chưa ghi nhận sao lưu.");
    return;
  }
  try {
    meta = await setBackupAt(Date.now(), exportRevision, true);
    render();
  } catch {}
  notify(
    "Đã tạo ZIP gồm sổ và ảnh. Kiểm tra tệp trong Tệp / nơi bạn vừa chia sẻ.",
  );
}
function exportCSV() {
  const a = annual(state, year),
    rows = [
      ["Báo cáo CamShop", String(year)],
      ["Chỉ tiêu", "JPY"],
      ["Doanh thu thuần", a.revenue],
      ["Giá vốn đã bán", a.cogs],
      ["Phí gửi", a.shipping],
      ["Lợi nhuận bán hàng", a.profit],
      ["Lương và phụ cấp", a.wages],
      ["Tồn đầu năm", a.openingStock],
      ["Nhập trong năm", a.imports],
      ["Tồn cuối năm", a.closingStock],
      [],
      ["Tháng", "Doanh thu thuần JPY", "Lợi nhuận JPY", "Vốn nhập hàng JPY"],
      ...monthStats().map((m, i) => [i + 1, m.revenue, m.profit, m.imports]),
      [],
      [
        "Lương theo ngày nhận",
        "Giờ làm",
        "JPY/giờ",
        "Phụ cấp JPY",
        "Lương gộp JPY",
        "Ghi chú",
      ],
      ...state.wages
        .filter((w) => Number(tokyoParts(w.date).year) === year)
        .map((w) => [
          day(w.date),
          w.hours,
          w.rate,
          w.allowance,
          wageTotal(w),
          w.note,
        ]),
    ];
  download(
    csvDocument(rows),
    "CamShop-bao-cao-" + year + ".csv",
    "text/csv;charset=utf-8",
  );
  notify("Đã xuất CSV báo cáo. Đây không phải tệp nhập đồng bộ Excel.");
}
async function importJSON(file) {
  if (!file) return;
  try {
    const zip = /\.zip$/i.test(file.name);
    let next,
      assets = [];
    if (zip) {
      if (file.size > 100000000) throw Error("ZIP vượt 100 MB.");
      const result = await importFullBackup(file);
      next = result.ledger;
      assets = result.assets;
    } else {
      if (file.size > 25000000) throw Error("JSON vượt 25 MB.");
      const raw = await file.text();
      let decoded;
      try {
        decoded = JSON.parse(raw);
      } catch {
        throw Error("Tệp JSON không đọc được.");
      }
      next = ["camshop-pwa", "vietshop-pwa"].includes(decoded?.format)
        ? decoded.version === 1
          ? decoded.ledger
          : null
        : fromSwiftJSON(raw);
      if (!next) throw Error("Phiên bản backup không hỗ trợ.");
      for (const p of next.products || []) {delete p.imageId; delete p.imageIds;}
    }
    next.settings.recognized = {};
    validate(next);
    if (
      await confirmBox(
        "Thay thế sổ bằng tệp " + (zip ? "ZIP" : "JSON") + "?",
        `Tệp có ${next.products.length} sản phẩm, ${next.purchases.length} phiếu nhập, ${next.orders.length} đơn, ${next.cash.length} dòng tiền và ${next.wages.length} bản ghi lương. ${zip ? assets.length + " ảnh sẽ được khôi phục." : "JSON không có ảnh; ảnh trong sổ hiện tại sẽ không còn trong sổ nhập."} Thay thế toàn bộ, không cộng dồn. Nên lưu ZIP hiện tại trước.`,
        "Nhập và thay thế",
        true,
      )
    ) {
      await commit(
        next,
        "Đã nhập sổ. Hãy kiểm tra số tồn và báo cáo năm.",
        assets,
      );
      clearPhotoCache();
      hydratePhotos();
      for (const d of document.querySelectorAll("dialog[open]")) d.close();
    }
  } catch (err) {
    notify(err.message, true);
  } finally {
    $("#import-file").value = "";
  }
}
async function undo(expected = revision, immediate = false) {
  if (stale || expected !== revision)
    throw Error("Sổ đã thay đổi. Chỉ hoàn tác bản hiện tại trong Cài đặt.");
  const previous = await getPrevious();
  if (!previous) throw Error("Chưa có bản ghi trước để hoàn tác.");
  validate(previous.ledger);
  if (
    immediate ||
    (await confirmBox(
      "Hoàn tác toàn bộ lần ghi cuối?",
      "Khôi phục cả sổ về trạng thái ngay trước lần thay đổi gần nhất. Không chỉ hoàn tác một dòng đang xem.",
      "Khôi phục bản trước",
      true,
    ))
  ) {
    const r = await restoreStore(expected);
    state = r.ledger;
    meta = r;
    revision = r.revision;
    render();
    notify("Đã khôi phục trạng thái trước lần ghi cuối.");
    void requestPersistence();
  }
}
function reset() {
  const d = $("#action-dialog");
  showDialog(
    d,
    "Dọn dữ liệu / về ban đầu",
    `<div class="warning-box">Thao tác này xóa cùng lúc các lô, đơn, thu tiền, hoàn hàng và lương trong sổ trên trình duyệt này. Không cần xóa theo thứ tự phụ thuộc.</div><p class="muted spacer-top">Có ${state.products.length} sản phẩm, ${state.orders.length} đơn và ${state.wages.length} bản ghi lương. Nên xuất JSON trước khi tiếp tục.</p><label class="check-line"><input id="keep-catalog" type="checkbox"><span>Giữ sản phẩm và cài đặt. Tồn kho vẫn về 0.</span></label><label class="field">${tr("Nhập XOA để xác nhận")}<input id="reset-word" autocomplete="off" placeholder="XOA"></label><p class="muted spacer-top">Bản trước được giữ để hoàn tác một bước, cho đến lần ghi tiếp theo. Đây không phải xóa bảo mật vĩnh viễn; tệp JSON ngoài app vẫn giữ.</p>`,
    `<button class="btn secondary" data-no>${tr("Giữ nguyên")}</button><button class="btn danger" id="reset-confirm" disabled>${tr("Xác nhận xóa dữ liệu")}</button>`,
  );
  const word = d.querySelector("#reset-word"),
    yes = d.querySelector("#reset-confirm");
  word.oninput = () =>
    (yes.disabled = word.value.trim().toUpperCase() !== "XOA");
  d.querySelector("[data-no]").onclick = () => d.close();
  yes.onclick = async () => {
    try {
      if (word.value.trim().toUpperCase() !== "XOA") return;
      await commit(
        resetLedger(state, d.querySelector("#keep-catalog").checked),
        "Đã bắt đầu lại. Có thể hoàn tác ngay trước lần ghi tiếp theo.",
      );
      d.close();
    } catch (err) {
      notify(err.message, true);
    }
  };
}
function historyDialog() {
  showDialog(
    $("#detail-dialog"),
    "Lịch sử thay đổi",
    `<p class="muted">Tối đa 1.000 thao tác tóm tắt. Nhật ký không thay thế bản sao lưu.</p>${
      [...(state.history || [])]
        .reverse()
        .map(
          (h) =>
            `<div class="detail-item"><div><strong>${e(h.action)} · ${e(h.entity)}</strong><p>${day(h.date)} · #${short(h.reference)}</p></div></div>`,
        )
        .join("") || "<p>Chưa có thay đổi được ghi.</p>"
    }`,
  );
}
function help() {
  const sections = [
    [
      "Cài trên iPhone",
      "Mở đường dẫn bằng Safari → Chia sẻ → Thêm vào Màn hình chính. Bật Mở dưới dạng ứng dụng nếu có. Mở từ biểu tượng mới, tải xong một lần có mạng rồi thử bật chế độ máy bay. PWA không dùng hồ sơ ký Xcode 7 ngày.",
    ],
    [
      "Chuyển dữ liệu từ bản SwiftUI",
      "Trên Sổ bán hàng native 1.1.1: Cài đặt → Xuất toàn bộ JSON. Lưu vào Files. Mở PWA từ biểu tượng Màn hình chính → Cài đặt → Nhập JSON. Kiểm tra số sản phẩm, đơn, tồn và tổng năm sau khi nhập. PWA và app native giữ sổ riêng, không tự đồng bộ.",
    ],
    [
      "Nhập hàng",
      "Phiếu mới: chọn tiền hàng và tỷ giá chung một lần. App nhớ tỷ giá và nhà cung cấp của lần lưu gần nhất. Mỗi dòng mặc định Tổng tiền cả dòng: nhập 22 chiếc, tổng tiền 3.151.000 VND; app tự chia và quy đổi. Nếu nhập giá một chiếc, đổi lựa chọn trước khi lưu. Gõ số liền sẽ tự chia nhóm hàng nghìn; dùng dấu phẩy cho phần lẻ. Nhập phí cả đợt một lần; nếu tiền phí VND, mặc định dùng tỷ giá chung. Phiếu cũ giữ cách tính đã lưu. Tạo sản phẩm/SKU cho từng màu và kích cỡ. Mở Nhập hàng, thêm các dòng trực tiếp, chọn VND/JPY và tỷ giá VND cho 1 JPY. Nhập phí chung và cách phân bổ theo giá trị hoặc số chiếc. Xem lại giá vốn trước khi lưu.",
    ],
    [
      "Bán và thu tiền",
      "Trong Kho hàng, bấm Bán để chọn sẵn lô còn hàng cũ nhất và giá bán gần nhất; vẫn có thể đổi trong đơn. Nhập số chiếc, giá và hai khoản phí gửi: phí bạn trả bưu điện và phí khách trả. Xem lại rồi lưu đơn để ghi doanh thu/xuất kho. Bấm Thu tiền ngay trên danh sách đơn để ghi tiền nhận, không cộng doanh thu lần nữa. Dán tracking, bấm Lưu mã hoặc chuyển Chờ gửi → Đã gửi → Hoàn tất ngay trên dòng đơn.",
    ],
    [
      "Thao tác nhanh và hoàn tác",
      "Thu tiền, lương, chuyển nội bộ, sản phẩm và cài đặt dùng nút Lưu một chạm. Phiếu nhập, đơn bán và phiếu hoàn vẫn cần xem lại. Sau mỗi lần lưu, nút Hoàn tác hiện trong 8 giây để trở về trước lần ghi đó; trong Cài đặt cũng có Hoàn tác lần ghi gần nhất. Kho hàng có bộ lọc Sắp hết (1–3 chiếc), Hết hàng và sắp xếp. Danh sách dài có Xem thêm từng 50 dòng.",
    ],
    [
      "Hoàn hàng và sửa sai",
      "Hoàn hàng giảm doanh thu; bật nhập lại kho chỉ khi nhận hàng có thể bán tiếp. Sau đó ghi Chi hoàn tiền nếu thực trả khách. Muốn chữa dữ liệu nhập nhầm, dùng Sửa/Xóa. App chặn sửa phiếu nhập đã bán, đơn có tiền/hoàn hoặc thao tác làm âm tồn. Dọn toàn bộ dữ liệu thử qua Đặt lại.",
    ],
    [
      "Lương và báo cáo",
      "Nhập ngày nhận, giờ làm, đơn giá và phụ cấp; không ghi trùng từng ca lẫn tổng tháng. Báo cáo theo năm dương lịch và múi giờ Nhật. Biểu đồ có thêm vốn nhập hàng; số âm vẽ dưới đường 0, chọn tháng hoặc mở bảng 12 tháng để xem giá trị. Tiền yên hiển thị bỏ phần lẻ, dữ liệu và CSV giữ độ chính xác gốc. Giá vốn chỉ tính hàng đã bán; hàng chưa bán vẫn trong tồn kho. Các mục tiêu 200k/1.01m/1.3m không xác nhận điều kiện thuế/bảo hiểm.",
    ],
    [
      "Ảnh và biến thể",
      "Kho hàng → Thêm sản phẩm: nhập tên mẫu, màu, kích cỡ; bấm Gợi ý SKU. Chọn ảnh từ máy hoặc chụp ảnh rồi bấm Lưu. Ảnh được thu nhỏ tối đa 1280px và lưu trong thiết bị. Mở chi tiết sản phẩm → Tạo biến thể để giữ tên mẫu và ảnh, rồi đổi màu/size và SKU. Trong đơn bán, mở Chọn hàng bằng ảnh và chọn đúng lô.",
    ],
    [
      "Sao lưu và dữ liệu thiết bị",
      "ZIP đầy đủ chứa cả sổ và ảnh. JSON chỉ chứa dữ liệu số, không có ảnh. Trên máy đang dùng sổ mới nhất, xuất ZIP, chuyển qua AirDrop/Files, rồi nhập thay thế trên máy còn lại. Không nhập qua lại hai sổ cùng sửa vì không có ghép tự động. Nhắc backup xuất hiện sau 10 thay đổi hoặc 7 ngày có thay đổi. CSV chỉ là báo cáo mở bằng Excel, không phải đồng bộ hai chiều. Backup PWA có định dạng riêng; không cam kết nhập ngược vào app SwiftUI cũ. Đổi trình duyệt, cài lại PWA, xóa dữ liệu trang hoặc mất máy có thể làm mất sổ. Giữ ZIP bên ngoài app thường xuyên. Tệp sao lưu không được khóa mật khẩu.",
    ],
    [
      "Giới hạn hiện tại",
      "Không có server dữ liệu, không liên kết ngân hàng, không đồng bộ giữa thiết bị, không tự tra cứu tracking. Chưa tính chi phí khác ngoài vận chuyển, thuế, chênh lệch tỷ giá hoặc giảm giá trị tồn kho. Lưu trữ bền vững do trình duyệt quyết định; không có bảo đảm dữ liệu tồn tại vĩnh viễn.",
    ],
  ];
  showDialog(
    $("#detail-dialog"),
    "Hướng dẫn CamShop 1.4",
    sections
      .map(
        ([t, b]) =>
          `<section class="help-section"><h3>${t}</h3><p>${e(b)}</p></section>`,
      )
      .join(""),
  );
}
async function demo() {
  if (state.products.length || state.orders.length)
    throw Error("Chỉ dùng dữ liệu mẫu khi sổ trống.");
  if (
    !(await confirmBox(
      "Tạo dữ liệu mẫu để thử?",
      "Tạo hai sản phẩm, một phiếu nhập, một đơn có thu tiền và một bản ghi lương. Không phải dữ liệu bán hàng thật. Sau khi thử có thể dùng Đặt lại để dọn.",
      "Tạo sổ mẫu",
    ))
  )
    return;
  let n = emptyLedger(),
    p1 = { id: uuid(), name: "Áo thun trắng · M", sku: "AO-TRANG-M" },
    p2 = { id: uuid(), name: "Quần denim xanh · S", sku: "QUAN-XANH-S" };
  n = saveProduct(n, p1);
  n = saveProduct(n, p2);
  const y = year,
    d = (m, day) =>
      `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}T03:00:00.000Z`;
  n = savePurchase(n, {
    id: uuid(),
    date: d(1, 3),
    note: "DỮ LIỆU MẪU · Lô quần áo đầu năm",
    lines: [
      {
        id: uuid(),
        productID: p1.id,
        quantity: 10,
        price: "170000",
        currency: "VND",
        fx: "170",
      },
      {
        id: uuid(),
        productID: p2.id,
        quantity: 5,
        price: "2000",
        currency: "JPY",
        fx: "1",
      },
    ],
    freightJPY: "3000",
    allocation: "Giá trị",
  });
  const lot = n.lots[0],
    order = {
      id: uuid(),
      date: d(1, 5),
      customer: "DỮ LIỆU MẪU · Khách A",
      lines: [
        {
          id: uuid(),
          lotID: lot.id,
          quantity: 2,
          unitPrice: "2000",
          unitCost: div(lot.totalCost, lot.quantity),
        },
      ],
      shippingMethod: "Letter Pack Light",
      shippingCost: "430",
      shippingCharged: "500",
      tracking: "",
      method: ACCOUNTS[1],
      fulfillment: "Chờ gửi",
    };
  n = saveOrder(n, order);
  n = saveCash(n, {
    id: uuid(),
    date: d(1, 5),
    kind: "Thu đơn",
    account: ACCOUNTS[1],
    destination: "",
    currency: "JPY",
    amount: "2000",
    fx: "1",
    orderID: order.id,
    note: "DỮ LIỆU MẪU · Thu trước",
  });
  n = saveWage(n, {
    id: uuid(),
    date: d(1, 10),
    hours: "10.5",
    rate: "1300",
    allowance: "500",
    note: "DỮ LIỆU MẪU · Lương thử",
  });
  await commit(
    n,
    "Đã tạo dữ liệu mẫu. Có thể bắt đầu thử sửa/thu tiền/hoàn hàng.",
  );
  changeView("overview");
}
async function action(name, target) {
  switch (name) {
    case "toast-undo":
      await undo(Number(target.dataset.revision), true);
      break;
    case "show-more":
      limits[target.dataset.collection] += 50;
      render();
      break;
    case "low-stock":
      stockFilter = "low";
      stockMode = "products";
      changeView("stock");
      break;
    case "sell-product":
      editors.open("order", null, {
        line: salePreset(state, target.dataset.id),
      });
      break;
    case "advance-shipping": {
      const row = target.closest("form");
      await commit(
        updateShipping(
          state,
          target.dataset.id,
          row?.querySelector('[name="tracking"]')?.value ||
            state.orders.find((o) => o.id === target.dataset.id).tracking,
          true,
        ),
        "Đã chuyển trạng thái gửi hàng.",
      );
      break;
    }
    case "variant": {
      const copy = state.products.find((p) => p.id === target.dataset.id);
      if (!copy) throw Error("Không tìm thấy sản phẩm.");
      $("#detail-dialog").close();
      editors.open("product", null, { copy });
      break;
    }
    case "export-full":
      await exportFull();
      break;
    case "new-product":
      editors.open("product");
      break;
    case "new-purchase":
      if (!state.products.length)
        throw Error("Thêm sản phẩm trước khi tạo phiếu nhập.");
      editors.open("purchase");
      break;
    case "new-order":
      if (
        !state.lots.some(
          (l) => available(state, l.id, new Date().toISOString()) > 0,
        )
      )
        throw Error("Kho chưa có hàng. Hãy tạo sản phẩm và nhập hàng trước.");
      editors.open("order");
      break;
    case "new-wage":
      editors.open("wage");
      break;
    case "new-transfer":
      editors.open("cash", null, { kind: "Chuyển nội bộ" });
      break;
    case "edit-settings":
      editors.open("settings");
      break;
    case "help":
      help();
      break;
    case "import":
      $("#import-file").click();
      break;
    case "export":
      await exportJSON();
      break;
    case "export-csv":
      exportCSV();
      break;
    case "undo":
      await undo();
      break;
    case "reset":
      reset();
      break;
    case "history":
      historyDialog();
      break;
    case "demo":
      await demo();
      break;
    case "collect":
      $("#detail-dialog").close();
      editors.open("cash", null, {
        orderID: target.dataset.id,
        kind: "Thu đơn",
      });
      break;
    case "payout":
      $("#detail-dialog").close();
      editors.open("cash", null, {
        orderID: target.dataset.id,
        kind: "Hoàn tiền",
      });
      break;
    case "refund":
      $("#detail-dialog").close();
      editors.open("refund", null, { orderID: target.dataset.id });
      break;
    case "detail-edit":
      editCollection(target.dataset.collection, target.dataset.id);
      break;
    case "detail-delete": {
      const c = target.dataset.collection,
        id = target.dataset.id;
      if (
        await confirmBox(
          "Xóa bản ghi nhập sai?",
          "Bản ghi bị bỏ khỏi sổ. App sẽ kiểm tra liên kết và tính lại tồn kho, doanh thu hoặc thanh toán. Nếu là khách trả hàng thật, hãy dùng phiếu hoàn.",
          "Xóa bản ghi",
          true,
        )
      ) {
        await commit(removeRecord(state, c, id), "Đã xóa bản ghi.");
        $("#detail-dialog").close();
      }
      break;
    }
    case "persist-storage": {
      if (!navigator.storage?.persist) {
        notify(
          "Trình duyệt không cung cấp chức năng này. Hãy xuất JSON thường xuyên.",
        );
        break;
      }
      const allowed = await navigator.storage.persist();
      notify(
        allowed
          ? "Trình duyệt đã cấp chế độ giữ dữ liệu lâu dài. Vẫn cần sao lưu."
          : "Trình duyệt tự quản lý lưu trữ; hãy dùng biểu tượng PWA và sao lưu JSON.",
      );
      break;
    }
    case "reload-data":
      if (
        await confirmBox(
          "Tải lại sổ mới nhất?",
          "Các thay đổi đang điền mà chưa lưu sẽ bị bỏ.",
          "Tải lại",
        )
      ) {
        for (const d of document.querySelectorAll("dialog[open]")) d.close();
        const r = await loadStore();
        state = r.ledger || emptyLedger();
        revision = r.revision;
        meta = r;
        stale = false;
        $("#global-banner").hidden = true;
        render();
      }
      break;
    case "check-update": {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.update();
        notify(
          reg.waiting
            ? "Có bản mới. Bấm Cập nhật app ở thanh trên."
            : "Đã kiểm tra cập nhật.",
        );
      } else
        notify(
          "Chưa đăng ký được phần ngoại tuyến. Hãy mở bằng HTTPS hoặc localhost.",
          true,
        );
      break;
    }
  }
}
document.addEventListener("click", (ev) => {
  const target = ev.target.closest("button,[data-detail],[data-edit]");
  if (!target) return;
  Promise.resolve()
    .then(() => {
      if (target.hasAttribute("data-chart-month")) {
        const left = $(".chart-scroll")?.scrollLeft || 0;
        chartMonth = Number(target.dataset.chartMonth);
        render();
        $(".chart-scroll").scrollLeft = left;
        $('[data-chart-month="' + chartMonth + '"]').focus({
          preventScroll: true,
        });
      } else if (target.dataset.view) changeView(target.dataset.view);
      else if (target.dataset.stockMode) {
        stockMode = target.dataset.stockMode;
        search = "";
        render();
      } else if (target.dataset.financeMode) {
        financeMode = target.dataset.financeMode;
        render();
      } else if (target.dataset.detail)
        details(target.dataset.detail, target.dataset.id);
      else if (target.dataset.edit)
        editCollection(target.dataset.edit, target.dataset.id);
      else if (target.dataset.action)
        return action(target.dataset.action, target);
    })
    .catch((err) => notify(err.message, true));
});
document.addEventListener("submit", async (ev) => {
  if (!ev.target.matches(".quick-shipping")) return;
  ev.preventDefault();
  const form = ev.target;
  try {
    await commit(
      updateShipping(
        state,
        form.dataset.id,
        form.querySelector('[name="tracking"]').value,
      ),
      "Đã lưu tracking.",
    );
  } catch (err) {
    notify(err.message, true);
  }
});
$("#import-file").addEventListener("change", (ev) =>
  importJSON(ev.target.files[0]),
);
window.addEventListener("hashchange", () => {
  const k = location.hash.slice(1);
  if (navs.some((x) => x[0] === k)) changeView(k);
});
window.addEventListener("camshop-external-change", (ev) => {
  if (isNewerRevision(ev.detail.revision, revision)) {
    stale = true;
    showStale();
  }
});
document.addEventListener("visibilitychange", async () => {
  if (document.hidden || !ready) return;
  try {
    const r = await loadStore();
    if (isNewerRevision(r.revision, revision)) {
      stale = true;
      showStale();
    }
  } catch {}
});
function connection() {
  const box = $("#connection");
  box.className = "connection" + (!navigator.onLine ? " offline" : "");
  box.textContent = !navigator.onLine
    ? "Ngoại tuyến"
    : navigator.serviceWorker?.controller
      ? "Sẵn sàng ngoại tuyến"
      : "Lưu trên thiết bị";
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
async function serviceWorker() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  try {
    const reg = await navigator.serviceWorker.register("./sw.js", {
      scope: "./",
    });
    const waiting = () => {
      if (reg.waiting) {
        waitingWorker = reg.waiting;
        $("#update-app").hidden = false;
      }
    };
    waiting();
    reg.addEventListener("updatefound", () =>
      reg.installing?.addEventListener("statechange", waiting),
    );
    navigator.serviceWorker.addEventListener("controllerchange", connection);
    $("#update-app").onclick = async () => {
      if (
        await confirmBox(
          "Cập nhật giao diện ứng dụng?",
          "Dữ liệu trên máy được giữ. Hãy lưu hoặc bỏ biểu mẫu đang nhập trước khi tải lại.",
          "Cập nhật",
        )
      ) {
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => location.reload(),
          { once: true },
        );
        waitingWorker?.postMessage({ type: "SKIP_WAITING" });
      }
    };
    connection();
  } catch (err) {
    console.warn("Offline registration unavailable:", err.message);
    notify(
      "Chưa tải được phần ngoại tuyến. Giữ mạng và thử mở lại trước khi dùng thật.",
      true,
    );
  }
}
async function openApp() {
  const r = await loadStore();
  state = r.ledger || emptyLedger();
  validate(state);
  revision = r.revision;
  meta = r;
  ready = true;
  document.body.classList.remove("locked");
  $("#unlock-screen").hidden = true;
  const h = location.hash.slice(1);
  if (navs.some((x) => x[0] === h)) active = h;
  render();
}
await serviceWorker();
try {
  await openApp();
} catch (err) {
  if (err.code === "MIGRATION_REQUIRED") {
    $("#unlock-screen").hidden = false;
    $("#legacy-download").onclick = async () => {
      try {
        download(
          JSON.stringify(
            {
              format: "camshop-legacy-encrypted",
              version: 1,
              snapshot: await getEncryptedBackup(),
            },
            null,
            2,
          ),
          "CamShop-du-lieu-cu-ma-hoa.json",
          "application/json",
        );
      } catch (e) {
        $("#unlock-error").textContent = e.message;
      }
    };
    $("#unlock-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const button = ev.target.querySelector("[type=submit]"),
        input = ev.target.querySelector("input");
      button.disabled = true;
      $("#unlock-error").textContent = "Đang kiểm tra và chuyển dữ liệu…";
      try {
        await unlock(input.value);
        await migrateStore(validate);
        input.value = "";
        await openApp();
        notify(
          "Đã chuyển sổ cũ. Từ lần sau mở trực tiếp, không cần mật khẩu. Hãy lưu ZIP mới.",
        );
      } catch (error) {
        $("#unlock-error").textContent = error.message;
        input.value = "";
        input.focus();
      } finally {
        button.disabled = false;
      }
    });
  } else {
    document.body.classList.remove("locked");
    $("#unlock-screen").hidden = true;
    $("#main").innerHTML =
      `<div class="error-page"><h1>Chưa mở được dữ liệu</h1><p>${e(err.message)}</p><p class="muted">Giữ nguyên dữ liệu trang web. Kiểm tra dung lượng rồi thử mở lại.</p><button class="btn secondary" id="retry-open">${tr("Thử mở lại")}</button></div>`;
    $("#retry-open").onclick = () => location.reload();
    $("#connection").textContent = "Chưa sẵn sàng";
  }
}

if (language() === 'ja') {
  for(const element of document.querySelectorAll('[data-ui-label]')){
    const translated=tr(element.dataset.uiLabel);
    if(element.childElementCount===0)element.textContent=translated;
  }
  for(const element of document.querySelectorAll('[aria-label]')){
    const label=element.getAttribute('aria-label');
    element.setAttribute('aria-label',tr(label));
  }
}
