import {tr} from './studio-language.js';
import { cashOrderCandidates } from "./workflows.js";
import {
  purchaseDefaults,
  lineBaseJPY,
  lineOriginalTotal,
  suggestSKU,
  saveProduct,
  savePurchase,
  saveOrder,
  saveRefund,
  saveCash,
  saveWage,
  available,
  orderTotal,
  orderCOGS,
  paid,
  netDue,
  productName,
  purchaseLots,
  validate,
  ACCOUNTS,
  uuid,
} from "./domain.js";
import { photoMarkup, hydratePhotos, preparePhoto } from "./photos.js";
import {
  readNumberInput,
  groupNumber,
  formatInputField,
  amountWords,
} from "./input-numbers.js";
import { add, sub, mul, div, cmp, dec, formatJPY } from "./decimal.js";

const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const today = () => tokyoDay(new Date());
function tokyoDay(value) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(value));
  return ["year", "month", "day"]
    .map((key) => parts.find((part) => part.type === key)?.value)
    .join("-");
}
function entryDate(day, old) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day > today())
    throw new Error("Chọn ngày hợp lệ, không sau hôm nay (giờ Nhật).");
  if (old && tokyoDay(old) === day) return old;
  const value = new Date(`${day}T12:00:00+09:00`);
  if (!Number.isFinite(value.getTime()) || tokyoDay(value) !== day)
    throw new Error("Ngày không hợp lệ.");
  return value.toISOString();
}
function valueOf(scope, name) {
  return scope.querySelector(`[name="${name}"]`)?.value ?? "";
}
function moneyValue(scope, name, label, positive = false) {
  const field = scope.querySelector(`[name="${name}"]`);
  const value = field?.hasAttribute("data-grouped")
    ? readNumberInput(field.value)
    : valueOf(scope, name).trim().replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(value))
    throw new Error(
      `${label}: nhập số, ví dụ 170000 hoặc 10,5. Không dùng dấu phân cách hàng nghìn.`,
    );
  const result = dec(value);
  if (cmp(result, "0") < 0 || (positive && cmp(result, "0") <= 0))
    throw new Error(`${label} phải ${positive ? "lớn hơn 0" : "không âm"}.`);
  return result;
}
function quantityValue(scope, name = "quantity") {
  const text = valueOf(scope, name).trim();
  const result = Number(text);
  if (
    !/^\d+$/.test(text) ||
    !Number.isSafeInteger(result) ||
    result < 1 ||
    result > 1000000
  )
    throw new Error("Số lượng phải là số nguyên từ 1 đến 1.000.000.");
  return result;
}
const input = (name, label, value = "", options = {}) =>
  `<label class="field ${options.wide ? "wide" : ""}"><span>${escapeHTML(tr(label))}</span><input name="${escapeHTML(name)}" type="${options.type || "text"}" value="${escapeHTML(value)}" ${options.required === false ? "" : "required"} ${options.decimal ? 'inputmode="decimal" enterkeyhint="next"' : ""} ${options.integer ? 'inputmode="numeric" enterkeyhint="next"' : ""} ${options.type === "date" ? `max="${today()}"` : ""} ${options.placeholder ? `placeholder="${escapeHTML(tr(options.placeholder))}"` : ""} autocomplete="off">${options.hint ? `<small class="muted">${escapeHTML(tr(options.hint))}</small>` : ""}</label>`;
const select = (name, label, value, options, wide = false) =>
  `<label class="field ${wide ? "wide" : ""}"><span>${escapeHTML(tr(label))}</span><select name="${escapeHTML(name)}" required>${options
    .map((option) => {
      const [v, title] = Array.isArray(option) ? option : [option, option];
      return `<option value="${escapeHTML(v)}" ${String(value ?? "") === String(v) ? "selected" : ""}>${escapeHTML(typeof option==='string' || title!==v ? tr(title) : title)}</option>`;
    })
    .join("")}</select></label>`;
const section = (title, body, help = "") =>
  `<section class="form-section"><h3>${escapeHTML(tr(title))}</h3>${help ? `<p class="muted">${escapeHTML(tr(help))}</p>` : ""}<div class="form-grid">${body}</div></section>`;
const moneyInput = (name, label, value = "0", hint = "") =>
  input(name, label, value, { decimal: true, hint });
const purchaseMoney = (name, label, value = "", hint = "") =>
  `<label class="field"><span>${escapeHTML(tr(label))}</span><input name="${name}" data-grouped inputmode="decimal" enterkeyhint="next" value="${escapeHTML(value === "" ? "" : groupNumber(value))}" autocomplete="off" required>${hint ? `<small class="muted">${escapeHTML(tr(hint))}</small>` : ""}</label>`;
const currencyOptions = ["JPY", "VND"];
const shippingOptions = [
  ["Letter Pack Light", "レターパックライト"],
  ["Letter Pack Plus", "レターパックプラス"],
];
const fulfillmentOptions = ["Chờ gửi", "Đã gửi", "Hoàn tất"];
const zeroMax = (x) => (cmp(x, "0") < 0 ? "0" : x);
const minMoney = (a, b) => (cmp(a, b) < 0 ? a : b);
const shortID = (id) => String(id ?? "").slice(0, 6);
function productOptions(state) {
  return [
    ["", "Chọn sản phẩm"],
    ...state.products.map((p) => [p.id, `${p.name} • ${p.sku}`]),
  ];
}
function orderOptions(state, kind, selected) {
  return [
    ["", "Chọn đơn"],
    ...(kind ? cashOrderCandidates(state, kind, selected) : state.orders)
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((o) => [
        o.id,
        `${o.customer} • ${shortID(o.id)} • ${formatJPY(netDue(state, o))}`,
      ]),
  ];
}
function lotLabel(state, lot) {
  return `${productName(state, lot.productID)} • lô ${shortID(lot.id)}`;
}
function lineProductName(state, line) {
  const lot = state.lots.find((l) => l.id === line.lotID);
  return lot ? productName(state, lot.productID) : "Lô không tồn tại";
}

export function createEditors({ getState, commit, notify, confirm }) {
  const dialog = document.getElementById("editor-dialog");
  if (!dialog) throw new Error("Thiếu #editor-dialog.");
  let context = null;
  let submitting = false;
  let initialMarkup = "";
  let photoBusy = false,
    photoURL;
  function disposePhoto() {
    if (photoURL) URL.revokeObjectURL(photoURL);
    photoURL = null;
  }
  function updatePhoto() {
    const box = dialog.querySelector("[data-photo-preview]");
    if (!box || !context) return;
    if (context.asset) {
      disposePhoto();
      photoURL = URL.createObjectURL(context.asset.blob);
      box.innerHTML = '<img class=product-preview alt="Ảnh đang chọn">';
      box.querySelector("img").src = photoURL;
    } else {
      disposePhoto();
      box.innerHTML = photoMarkup({ imageId: context.imageId }, true);
      hydratePhotos(box);
    }
  }
  const titles = {
    product: "Sản phẩm",
    purchase: "Phiếu nhập hàng",
    order: "Đơn bán",
    refund: "Phiếu hoàn hàng",
    cash: "Giao dịch tiền",
    wage: "Lương siêu thị",
    settings: "Cài đặt",
  };

  function showError(error) {
    const box = dialog.querySelector("[data-editor-error]");
    if (box) {
      box.hidden = false;
      box.textContent = error?.message || String(error);
      box.focus();
    }
    notify?.(error?.message || String(error), "error");
  }
  function clearError() {
    const box = dialog.querySelector("[data-editor-error]");
    if (box) {
      box.hidden = true;
      box.textContent = "";
    }
  }
  function purchaseLine(state, line = {}, common = context.purchaseDefaults) {
    const mode =
      line.priceMode || (line.price !== undefined ? "unit" : "total");
    const currency = line.currency || common.currency,
      fx = line.currency === "VND" ? line.fx : common.fx;
    const custom =
      line.currency !== undefined &&
      (currency !== common.currency ||
        (currency === "VND" && cmp(fx, common.fx) !== 0));
    return `<div class="line-card wide purchase-line" data-line="purchase" data-id="${escapeHTML(line.id || uuid())}"><div class="form-grid">${select("productID", "Sản phẩm", line.productID || "", productOptions(state), true)}<label class="field"><span>Số chiếc</span><span class="quantity-stepper"><button type="button" data-action="quantity-down" aria-label="Giảm số chiếc">−</button><input name="quantity" value="${line.quantity ?? 1}" inputmode="numeric" enterkeyhint="next" required aria-label="Số chiếc"><span class="input-unit">chiếc</span><button type="button" data-action="quantity-up" aria-label="Tăng số chiếc">＋</button></span></label>${select(
      "priceMode",
      "Bạn nhập giá theo",
      mode,
      [
        ["total", "Tổng tiền cả dòng hàng"],
        ["unit", "Đơn giá một chiếc"],
      ],
    )}${purchaseMoney("purchaseAmount", mode === "total" ? "Tổng tiền dòng hàng" : "Đơn giá một chiếc", mode === "total" ? (line.lineTotal ?? "") : (line.price ?? ""), "Dấu chấm chia hàng nghìn; dùng dấu phẩy cho phần lẻ.")}<div class="money-context wide"><span class="pill" data-currency-label></span><p class="amount-words" data-amount-words></p></div><label class="check-line wide"><input type="checkbox" name="customCurrency" ${custom ? "checked" : ""}><span>${tr("Tiền tệ / tỷ giá riêng cho dòng này")}</span></label><div class="wide form-grid" data-line-custom>${select("currency", "Tiền riêng", currency, currencyOptions)}<div data-fx>${purchaseMoney("fx", "Tỷ giá riêng: VND cho 1 JPY", fx)}</div></div><div class="wide line-estimate" data-line-estimate aria-live="polite"></div></div><button type="button" class="btn danger small" data-action="remove-line">${tr("Bỏ dòng")}</button></div>`;
  }
  function commonPurchase(form) {
    return {
      currency: valueOf(form, "commonCurrency"),
      fx:
        valueOf(form, "commonCurrency") === "JPY"
          ? "1"
          : moneyValue(form, "commonFX", "Tỷ giá chung", true),
    };
  }
  function readPurchaseLine(row, form) {
    const common = commonPurchase(form),
      custom = row.querySelector('[name="customCurrency"]').checked;
    const currency = custom ? valueOf(row, "currency") : common.currency;
    const fx =
      currency === "JPY"
        ? "1"
        : custom
          ? moneyValue(row, "fx", "Tỷ giá riêng", true)
          : common.fx;
    const quantity = quantityValue(row),
      priceMode = valueOf(row, "priceMode"),
      amount = moneyValue(
        row,
        "purchaseAmount",
        priceMode === "total" ? "Tổng tiền dòng hàng" : "Đơn giá",
      );
    return {
      id: row.dataset.id,
      productID: valueOf(row, "productID"),
      quantity,
      priceMode,
      price: priceMode === "total" ? div(amount, quantity) : amount,
      ...(priceMode === "total" ? { lineTotal: amount } : {}),
      currency,
      fx,
    };
  }
  function collectPurchase(form) {
    const common = commonPurchase(form),
      freightCurrency = valueOf(form, "freightCurrency");
    const own =
      form.querySelector('[name="freightOwnFX"]').checked ||
      common.currency !== "VND";
    const freightFX =
      freightCurrency === "JPY"
        ? "1"
        : own
          ? moneyValue(form, "freightFX", "Tỷ giá phí", true)
          : common.fx;
    const freightOriginal = moneyValue(form, "freightOriginal", "Phí nhập");
    return {
      id: context.record?.id || context.extras.id,
      date: entryDate(valueOf(form, "date"), context.record?.date),
      note: valueOf(form, "note").trim(),
      lines: [...form.querySelectorAll('[data-line="purchase"]')].map((row) =>
        readPurchaseLine(row, form),
      ),
      freightOriginal,
      freightCurrency,
      freightFX,
      freightJPY:
        freightCurrency === "VND"
          ? div(freightOriginal, freightFX)
          : freightOriginal,
      allocation: valueOf(form, "allocation"),
    };
  }
  function updatePurchase() {
    if (context?.type !== "purchase") return;
    const form = dialog.querySelector("form");
    if (!form) return;
    let common;
    try {
      common = commonPurchase(form);
    } catch {}
    for (const row of form.querySelectorAll('[data-line="purchase"]')) {
      const custom = row.querySelector('[name="customCurrency"]').checked,
        currency = custom
          ? valueOf(row, "currency")
          : valueOf(form, "commonCurrency");
      row.querySelector("[data-line-custom]").hidden = !custom;
      row.querySelector("[data-fx]").hidden = currency !== "VND";
      row.querySelector("[data-currency-label]").textContent =
        currency +
        (currency === "VND"
          ? " · 1 JPY = " +
            (custom ? valueOf(row, "fx") : valueOf(form, "commonFX")) +
            " VND"
          : "");
      row.querySelector(
        '[name="purchaseAmount"]',
      ).previousElementSibling.textContent =
        valueOf(row, "priceMode") === "total"
          ? "Tổng tiền dòng hàng (" + currency + ")"
          : "Đơn giá một chiếc (" + currency + ")";
      try {
        row.querySelector("[data-amount-words]").textContent = amountWords(
          readNumberInput(valueOf(row, "purchaseAmount")),
          currency,
        );
      } catch {
        row.querySelector("[data-amount-words]").textContent = "";
      }
      const minus = row.querySelector('[data-action="quantity-down"]'),
        plus = row.querySelector('[data-action="quantity-up"]');
      minus.disabled = Number(valueOf(row, "quantity")) <= 1;
      plus.disabled = Number(valueOf(row, "quantity")) >= 1000000;
      try {
        const line = readPurchaseLine(row, form);
        row.querySelector("[data-line-estimate]").innerHTML =
          `<strong>${line.quantity} chiếc · tiền hàng ${escapeHTML(groupNumber(lineOriginalTotal(line)))} ${currency}</strong><span>Quy đổi ${escapeHTML(formatJPY(lineBaseJPY(line)))} · ${escapeHTML(formatJPY(div(lineBaseJPY(line), line.quantity)))}/chiếc, chưa gồm phí nhập</span>`;
      } catch {
        row.querySelector("[data-line-estimate]").textContent =
          "Nhập số chiếc và tiền hàng để xem quy đổi.";
      }
    }
    const vnd = valueOf(form, "commonCurrency") === "VND";
    form.querySelector("[data-common-fx]").hidden = !vnd;
    const feeVND = valueOf(form, "freightCurrency") === "VND",
      own = form.querySelector('[name="freightOwnFX"]').checked || !vnd;
    form.querySelector("[data-freight-choice]").hidden = !feeVND || !vnd;
    form.querySelector("[data-freight-fx]").hidden = !feeVND || !own;
    form.querySelector("[data-freight-inherit]").textContent =
      feeVND && !own
        ? "Dùng tỷ giá chung: 1 JPY = " + valueOf(form, "commonFX") + " VND."
        : "";
    const box = form.querySelector("[data-purchase-total]");
    try {
      const item = collectPurchase(form),
        lots = purchaseLots(getState(), item),
        goods = item.lines.reduce((n, l) => add(n, lineBaseJPY(l)), "0"),
        total = lots.reduce((n, l) => add(n, l.totalCost), "0");
      box.innerHTML = `<div><span>${tr("Tiền hàng")}</span><strong>${escapeHTML(formatJPY(goods))}</strong></div><div><span>Phí nhập chung</span><strong>${escapeHTML(formatJPY(item.freightJPY))}</strong></div><div><span>Tổng vốn · ${item.lines.reduce((n, l) => n + l.quantity, 0)} chiếc</span><strong>${escapeHTML(formatJPY(total))}</strong></div><p>Đã cộng phí nhập một lần. Tiền yên hiển thị bỏ phần lẻ; phép tính giữ số gốc.</p>`;
    } catch {
      box.innerHTML =
        `<p>${tr("Chọn sản phẩm và điền đủ các dòng để xem tổng vốn sau phí.")}</p>`;
    }
  }
  function lotCards(state, line, original) {
    return `<details class="lot-picker wide"><summary>${tr("Chọn hàng bằng ảnh")}</summary><label class="field"><span>${tr("Tìm sản phẩm / SKU")}</span><input type="search" data-lot-search placeholder="Tên, màu, size hoặc SKU…"></label><div class="lot-grid">${state.lots
      .map((lot) => {
        const p = state.products.find((p) => p.id === lot.productID),
          held =
            original?.lines
              ?.filter((l) => l.lotID === lot.id)
              .reduce((n, l) => n + l.quantity, 0) || 0,
          count = available(state, lot.id) + held;
        if ((count <= 0 || p?.archived) && line.lotID !== lot.id && !held) return "";
        return `<button type="button" class="lot-choice ${line.lotID === lot.id ? "selected" : ""}" data-action="choose-lot" data-lot="${escapeHTML(lot.id)}" data-search="${escapeHTML((p?.name + " " + p?.sku).toLocaleLowerCase("vi"))}">${photoMarkup(p)}<strong>${escapeHTML(p?.name)}</strong><small>${escapeHTML(p?.sku)} · lô ${shortID(lot.id)} · còn ${count}</small></button>`;
      })
      .join("")}</div></details>`;
  }
  function orderLine(state, line = {}, original = null) {
    const options = [
      ["", "Chọn lô nhập"],
      ...state.lots.filter(lot =>
        lot.id === line.lotID ||
        original?.lines.some(l => l.lotID === lot.id) ||
        !state.products.find(p => p.id === lot.productID)?.archived
      ).map((lot) => {
        const held =
          original?.lines
            ?.filter((l) => l.lotID === lot.id)
            .reduce((n, l) => n + l.quantity, 0) || 0;
        const count = available(state, lot.id) + held;
        return [lot.id, `${lotLabel(state, lot)} • có thể bán ${count}`];
      }),
    ];
    return `<div class="line-card wide" data-line="order" data-id="${escapeHTML(line.id || uuid())}"><div class="form-grid">${select("lotID", "Lô hàng", line.lotID || "", options, true)}${lotCards(state, line, original)}${input("quantity", "Số chiếc", line.quantity ?? 1, { integer: true })}${moneyInput("unitPrice", "Giá bán / chiếc JPY", line.unitPrice ?? "")}</div><button type="button" class="btn danger" data-action="remove-line">${tr("Bỏ dòng")}</button></div>`;
  }
  function refundLines(state, orderID, current) {
    const order = state.orders.find((o) => o.id === orderID);
    return [
      ["", "Chọn dòng hàng"],
      ...(order?.lines || []).map((line) => {
        const refunded = state.refunds
          .filter((r) => r.lineID === line.id && r.id !== current?.id)
          .reduce((n, r) => n + r.quantity, 0);
        return [
          line.id,
          `${lineProductName(state, line)} • còn hoàn ${line.quantity - refunded} chiếc`,
        ];
      }),
    ];
  }
  function suggestCash(state, kind, orderID) {
    const order = state.orders.find((o) => o.id === orderID);
    if (!order) return "0";
    if (kind === "Thu đơn")
      return zeroMax(sub(netDue(state, order), paid(state, order)));
    const credit = state.refunds
      .filter((r) => r.orderID === orderID)
      .reduce((n, r) => add(n, r.amount), "0");
    const already = state.cash
      .filter((c) => c.orderID === orderID && c.kind === "Hoàn tiền")
      .reduce((n, c) => add(n, divCash(c)), "0");
    return zeroMax(minMoney(sub(credit, already), paid(state, order)));
  }
  function divCash(c) {
    return c.currency === "VND" ? div(c.amount, c.fx) : c.amount;
  }
  function formMarkup(type, record, extras, state) {
    const r = record || extras.copy || {};
    const date = input(
      "date",
      type === "wage" ? "Ngày nhận lương" : "Ngày ghi nhận",
      r.date ? tokyoDay(r.date) : today(),
      { type: "date" },
    );
    if (type === "product")
      return (
        section(
          "Thông tin sản phẩm",
          input("modelName", "Tên mẫu", r.modelName || r.name || "", {
            wide: true,
            hint: "Ví dụ Áo thun. Mỗi màu và size có một SKU riêng.",
          }) +
            input("color", "Màu sắc", r.color || "", {
              required: false,
              placeholder: "Trắng",
            }) +
            input("size", "Kích cỡ", r.size || "", {
              required: false,
              placeholder: "M / L / Free size",
            }) +
            input("sku", "SKU duy nhất", record?.sku || "", {
              hint: "Có thể sửa SKU gợi ý trước khi lưu.",
            }) +
            `<button type="button" class="btn secondary" data-action="suggest-sku">${tr("Gợi ý SKU")}</button>`,
        ) +
        section(
          "Ảnh sản phẩm",
          `<div class="wide photo-editor"><div data-photo-preview></div><div class="photo-controls"><button type="button" class="btn secondary" data-action="photo-library">${tr("Chọn ảnh từ máy")}</button><button type="button" class="btn secondary" data-action="photo-camera">Chụp ảnh</button><button type="button" class="btn secondary" data-action="photo-remove">Bỏ ảnh</button><small class="muted" data-photo-status>Một ảnh chính. Ảnh được thu nhỏ và lưu trên thiết bị.</small></div><input type="file" data-photo-file accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden><input type="file" data-photo-camera accept="image/*" capture="environment" hidden></div>`,
          "Ảnh dùng chung khi tạo biến thể. Đổi ảnh của một sản phẩm không đổi ảnh của sản phẩm khác.",
        )
      );
    if (type === "purchase") {
      const defaults = context.purchaseDefaults,
        first = r.lines?.[0],
        currency = first?.currency || defaults.currency,
        fx = first?.currency === "VND" ? first.fx : defaults.fx;
      const freightCurrency = r.freightCurrency || (record ? "JPY" : currency),
        freightFX = r.freightFX || fx;
      const own =
        freightCurrency === "VND" &&
        currency === "VND" &&
        cmp(freightFX, fx) !== 0;
      return (
        section(
          "Thông tin đợt nhập",
          date +
            input(
              "note",
              "Nhà cung cấp / ghi chú",
              record ? r.note || "" : defaults.note || "",
              { required: false },
            ) +
            select(
              "commonCurrency",
              "Tiền hàng mặc định",
              currency,
              currencyOptions,
            ) +
            `<div data-common-fx>${purchaseMoney("commonFX", "Tỷ giá chung: VND cho 1 JPY", fx, "Nhớ lần nhập trước. 160 nghĩa là 1 JPY = 160 VND.")}</div>`,
          "Chọn tiền tệ và tỷ giá một lần cho cả phiếu. App tự tính tiền yên.",
        ) +
        section(
          "Phí nhập chung",
          purchaseMoney(
            "freightOriginal",
            "Phí vận chuyển / thuế cả đợt",
            r.freightOriginal ?? r.freightJPY ?? "0",
          ) +
            select(
              "freightCurrency",
              "Tiền phí",
              freightCurrency,
              currencyOptions,
            ) +
            `<label class="check-line wide" data-freight-choice><input type="checkbox" name="freightOwnFX" ${own ? "checked" : ""}><span>${tr("Dùng tỷ giá riêng cho phí nhập")}</span></label><div data-freight-fx>${purchaseMoney("freightFX", "Tỷ giá phí: VND cho 1 JPY", freightFX)}</div><p class="muted wide" data-freight-inherit></p>` +
            select("allocation", "Chia phí theo", r.allocation || "Số lượng", [
              ["Số lượng", "Số chiếc"],
              ["Giá trị", "Giá trị tiền hàng"],
            ]),
          "Nhập tổng phí của cả đợt một lần; app chia cho các dòng bên dưới.",
        ) +
        section(
          "Các mặt hàng",
          `<div class="wide" data-lines>${(r.lines?.length ? r.lines : [{}]).map((line) => purchaseLine(state, line)).join("")}</div><button type="button" class="btn secondary wide" data-action="add-purchase-line">${tr("＋ Thêm mặt hàng vào đợt này")}</button>`,
          "Phiếu mới mặc định Tổng tiền cả dòng hàng. Phiếu cũ giữ cách nhập đã lưu; kiểm tra lựa chọn trước khi sửa.",
        ) +
        `<section class="purchase-total" data-purchase-total aria-live="polite"></section>`
      );
    }
    if (type === "order")
      return (
        section(
          "Thông tin đơn",
          date +
            input("customer", "Tên khách / mã đơn riêng", r.customer || "", {
              wide: true,
            }) +
            select(
              "method",
              "Thanh toán dự kiến",
              r.method || state.settings.defaultMethod || ACCOUNTS[0],
              state.settings.paymentMethods?.map(m => [m.id,m.name]) || ACCOUNTS,
            ),
        ) +
        section(
          "Mặt hàng bán",
          `<div class="wide" data-lines>${(r.lines?.length ? r.lines : extras.line ? [extras.line] : [{}]).map((line) => orderLine(state, line, record)).join("")}</div><button type="button" class="btn secondary" data-action="add-order-line">${tr("＋ Thêm mặt hàng")}</button>`,
          "Chọn lô nhập cụ thể; giá vốn theo lô. Mỗi lô chỉ xuất hiện một lần trong đơn.",
        ) +
        section(
          "Vận chuyển",
          select(
            "shippingMethod",
            "Dịch vụ",
            r.shippingMethod || "Letter Pack Light",
            shippingOptions,
          ) +
            moneyInput(
              "shippingCost",
              "Phí bạn trả bưu điện JPY",
              r.shippingCost ?? state.settings.light,
            ) +
            `<button type="button" class="btn secondary" data-action="shipping-default">${tr("Dùng giá gửi mặc định")}</button>` +
            moneyInput(
              "shippingCharged",
              "Phí thu khách JPY",
              r.shippingCharged ?? "0",
            ) +
            input("tracking", "Mã theo dõi", r.tracking || "", {
              required: false,
            }) +
            select(
              "fulfillment",
              "Trạng thái gửi hàng",
              r.fulfillment || "Chờ gửi",
              fulfillmentOptions,
            ),
          "Lưu đơn ghi doanh thu và xuất kho. Ghi tiền thực nhận riêng sau khi lưu đơn.",
        )
      );
    if (type === "refund") {
      const orderID = r.orderID || extras.orderID || "";
      return section(
        "Phiếu hoàn",
        date +
          select("orderID", "Đơn hàng", orderID, orderOptions(state), true) +
          select(
            "lineID",
            "Mặt hàng hoàn",
            r.lineID || "",
            refundLines(state, orderID, record),
            true,
          ) +
          input("quantity", "Số chiếc hoàn", r.quantity ?? 1, {
            integer: true,
          }) +
          moneyInput("amount", "Số tiền giảm doanh thu JPY", r.amount ?? "0") +
          `<label class="field wide"><span><input type="checkbox" name="restock" ${r.restock === false ? "" : "checked"}> Nhập lại kho để bán tiếp</span></label>`,
        "Chỉ bật nhập lại kho khi nhận được hàng bán tiếp được. Phiếu này chưa ghi tiền thực trả khách; ghi Chi hoàn tiền riêng.",
      );
    }
    if (type === "cash") {
      const kind = r.kind || extras.kind || "Thu đơn";
      const orderID = r.orderID || extras.orderID || "";
      const order = state.orders.find((o) => o.id === orderID);
      return section(
        "Dòng tiền",
        date +
          select("kind", "Loại giao dịch", kind, [
            "Thu đơn",
            "Hoàn tiền",
            "Chuyển nội bộ",
          ]) +
          `<div class="wide" data-cash-order>${select("orderID", "Đơn hàng", orderID, orderOptions(state, kind, orderID), true)}</div>` +
          select(
            "account",
            kind === "Chuyển nội bộ" ? "Từ tài khoản" : "Tài khoản",
            r.account || order?.method || state.settings.defaultMethod || ACCOUNTS[0],
            state.settings.paymentMethods?.map(m => [m.id,m.name]) || ACCOUNTS,
          ) +
          `<div data-cash-destination>${select("destination", "Đến tài khoản", r.destination || ACCOUNTS[1], state.settings.paymentMethods?.map(m => [m.id,m.name]) || ACCOUNTS)}</div>` +
          select(
            "currency",
            "Tiền giao dịch",
            r.currency || "JPY",
            currencyOptions,
          ) +
          moneyInput(
            "amount",
            "Số tiền",
            r.amount ??
              (kind === "Chuyển nội bộ"
                ? ""
                : suggestCash(state, kind, orderID)),
          ) +
          `<div data-cash-fx>${moneyInput("fx", "VND cho 1 JPY", r.fx ?? "170")}</div><button type="button" class="btn secondary" data-action="suggest-cash">${tr("Điền số tiền còn thu / cần hoàn")}</button>` +
          input("note", "Ghi chú", r.note || "", {
            required: false,
            wide: true,
          }),
        "Thu tiền và chi hoàn không cộng lại doanh thu. Chuyển nội bộ chỉ cùng đơn vị tiền, không làm thay đổi lợi nhuận và chưa phải đối soát số dư ngân hàng.",
      );
    }
    if (type === "wage")
      return section(
        "Lương gộp trước khấu trừ",
        date +
          moneyInput("hours", "Số giờ làm", r.hours ?? "") +
          moneyInput("rate", "JPY / giờ", r.rate ?? state.settings.wageRate) +
          moneyInput("allowance", "Phụ cấp JPY", r.allowance ?? "0") +
          input("note", "Kỳ lương / ghi chú", r.note || "", {
            required: false,
            wide: true,
          }),
        "Có thể ghi từng ca hoặc tổng kỳ, tránh ghi trùng cả hai. Tất cả phụ cấp được cộng vào mục tiêu lương.",
      );
    if (type === "settings") {
      const s = state.settings;
      const year =
        extras.year ||
        new Date().toLocaleString("en-US", {
          timeZone: "Asia/Tokyo",
          year: "numeric",
        });
      return (
        section(
          "Mặc định cho chứng từ mới",
          moneyInput("light", "Letter Pack Light JPY", s.light) +
            moneyInput("plus", "Letter Pack Plus JPY", s.plus) +
            moneyInput("wageRate", "Lương JPY / giờ", s.wageRate),
        ) +
        section(
          "Mục tiêu cá nhân",
          moneyInput("sideTarget", "Thu nhập phụ JPY", s.sideTarget) +
            moneyInput("wageTarget", "Lương JPY", s.wageTarget),
          "Đây là các mốc cá nhân có thể sửa.",
        )
      );
    }
    throw new Error("Chưa hỗ trợ biểu mẫu này.");
  }
  function toggleFields() {
    const form = dialog.querySelector("form");
    if (!form) return;
    updatePurchase();
    const cashOrder = form.querySelector("[data-cash-order]");
    const destination = form.querySelector("[data-cash-destination]");
    const transfer = valueOf(form, "kind") === "Chuyển nội bộ";
    if (cashOrder) {
      cashOrder.hidden = transfer;
      cashOrder.querySelector("select").required = !transfer;
    }
    if (destination) {
      destination.hidden = !transfer;
      destination.querySelector("select").required = transfer;
    }
    const cashFX = form.querySelector("[data-cash-fx]");
    if (cashFX) {
      const show = valueOf(form, "currency") === "VND";
      cashFX.hidden = !show;
      cashFX.querySelector("input").required = show;
    }
    const suggestion = form.querySelector('[data-action="suggest-cash"]');
    if (suggestion) suggestion.hidden = transfer;
  }
  function build(type, record, extras, form, state) {
    const id = record?.id || extras.id;
    if (type === "product") {
      const modelName = valueOf(form, "modelName").trim(),
        color = valueOf(form, "color").trim(),
        size = valueOf(form, "size").trim();
      if (!modelName) throw Error("Nhập tên mẫu sản phẩm.");
      const item = {
        ...record,
        id,
        modelName,
        color,
        size,
        name: [modelName, color, size].filter(Boolean).join(" · "),
        sku: valueOf(form, "sku").trim(),
        ...(context.imageId ? { imageId: context.imageId } : {}),
      };
      if (context.imageId !== record?.imageId) {
        delete item.imageIds;
        if (!context.imageId) delete item.imageId;
      }
      return {
        next: saveProduct(state, item),
        assets: context.asset ? [context.asset] : [],
        rows: [
          ["Tên", item.name],
          ["SKU", item.sku],
          ["Ảnh", context.imageId ? "Có ảnh" : "Chưa có ảnh"],
        ],
        message: record ? "Đã sửa sản phẩm." : "Đã thêm sản phẩm.",
      };
    }
    if (type === "purchase") {
      const item = collectPurchase(form),
        common = commonPurchase(form),
        next = savePurchase(state, item, {
          currency: common.currency,
          fx:
            common.currency === "VND" ? common.fx : context.purchaseDefaults.fx,
          note: item.note,
        }),
        lots = next.lots.filter((l) => l.purchaseID === id);
      return {
        next,
        rows: [
          ["Số mặt hàng", String(item.lines.length)],
          [
            "Tổng số chiếc",
            String(item.lines.reduce((n, l) => n + l.quantity, 0)),
          ],
          ...item.lines.map((l) => [
            productName(next, l.productID),
            `${l.quantity} chiếc · ${l.priceMode === "total" ? "tổng tiền" : "đơn giá/chiếc"} ${groupNumber(l.priceMode === "total" ? l.lineTotal : l.price)} ${l.currency}`,
          ]),
          [
            "Tiền hàng quy đổi",
            formatJPY(item.lines.reduce((n, l) => add(n, lineBaseJPY(l)), "0")),
          ],
          ["Phí nhập cả đợt", formatJPY(item.freightJPY)],
          [
            "Tổng vốn",
            formatJPY(lots.reduce((a, l) => add(a, l.totalCost), "0")),
          ],
          ...lots.map((l) => [
            `${productName(next, l.productID)} · ${l.quantity} chiếc`,
            `${formatJPY(div(l.totalCost, String(l.quantity)))}/chiếc sau phí`,
          ]),
        ],
        message: record ? "Đã sửa phiếu nhập." : "Đã nhập hàng vào kho.",
      };
    }
    if (type === "order") {
      const lines = [...form.querySelectorAll('[data-line="order"]')].map(
        (row) => {
          const lotID = valueOf(row, "lotID");
          const lot = state.lots.find((l) => l.id === lotID);
          if (!lot) throw new Error("Chọn lô hàng cho từng dòng.");
          return {
            id: row.dataset.id,
            lotID,
            quantity: quantityValue(row),
            unitPrice: moneyValue(row, "unitPrice", "Giá bán"),
            unitCost: div(lot.totalCost, String(lot.quantity)),
          };
        },
      );
      const item = {
        ...record,
        id,
        date: entryDate(valueOf(form, "date"), record?.date),
        customer: valueOf(form, "customer").trim(),
        lines,
        shippingMethod: valueOf(form, "shippingMethod"),
        shippingCost: moneyValue(form, "shippingCost", "Phí gửi"),
        shippingCharged: moneyValue(form, "shippingCharged", "Phí thu khách"),
        tracking: valueOf(form, "tracking").trim(),
        method: valueOf(form, "method"),
        fulfillment: valueOf(form, "fulfillment"),
      };
      const next = saveOrder(state, item);
      return {
        next,
        rows: [
          ["Khách hàng", item.customer],
          ["Ngày bán (giờ Nhật)", tokyoDay(item.date)],
          ["Khách phải trả", formatJPY(orderTotal(item))],
          ["Giá vốn", formatJPY(orderCOGS(item))],
          ["Phí gửi", formatJPY(item.shippingCost)],
          [
            "Lợi nhuận dự kiến",
            formatJPY(
              sub(sub(orderTotal(item), orderCOGS(item)), item.shippingCost),
            ),
          ],
          ["Kho", "Sẽ xuất các mặt hàng trong đơn; chưa ghi nhận thu tiền."],
        ],
        message: record
          ? "Đã cập nhật đơn bán."
          : "Đã lưu đơn. Mở chi tiết để ghi thu tiền.",
      };
    }
    if (type === "refund") {
      const item = {
        id,
        orderID: valueOf(form, "orderID"),
        lineID: valueOf(form, "lineID"),
        date: entryDate(valueOf(form, "date"), record?.date),
        quantity: quantityValue(form),
        amount: moneyValue(form, "amount", "Số tiền hoàn"),
        restock: form.querySelector('[name="restock"]').checked,
      };
      return {
        next: saveRefund(state, item),
        rows: [
          ["Số lượng hoàn", `${item.quantity} chiếc`],
          ["Giảm doanh thu", formatJPY(item.amount)],
          [
            "Hàng hóa",
            item.restock ? "Nhập lại kho" : "Không nhập lại kho; giữ giá vốn",
          ],
          [
            "Tiền thực trả",
            "Chưa ghi nhận. Ghi chi hoàn tiền riêng khi đã trả khách.",
          ],
        ],
        message: record ? "Đã cập nhật phiếu hoàn." : "Đã lưu phiếu hoàn hàng.",
      };
    }
    if (type === "cash") {
      const kind = valueOf(form, "kind"),
        currency = valueOf(form, "currency");
      const item = {
        id,
        date: entryDate(valueOf(form, "date"), record?.date),
        kind,
        account: valueOf(form, "account"),
        destination:
          kind === "Chuyển nội bộ" ? valueOf(form, "destination") : "",
        currency,
        amount: moneyValue(form, "amount", "Số tiền", true),
        fx: currency === "JPY" ? "1" : moneyValue(form, "fx", "Tỷ giá", true),
        orderID: kind === "Chuyển nội bộ" ? null : valueOf(form, "orderID"),
        note: valueOf(form, "note").trim(),
      };
      return {
        next: saveCash(state, item),
        rows: [
          ["Loại", item.kind],
          [
            "Tài khoản",
            item.account + (item.destination ? " → " + item.destination : ""),
          ],
          ["Số tiền gốc", `${item.amount} ${item.currency}`],
          ["Quy đổi", formatJPY(divCash(item))],
          ["Báo cáo", "Không cộng lại doanh thu hoặc chi phí."],
        ],
        message: record ? "Đã sửa giao dịch tiền." : "Đã ghi giao dịch tiền.",
      };
    }
    if (type === "wage") {
      const item = {
        id,
        date: entryDate(valueOf(form, "date"), record?.date),
        hours: moneyValue(form, "hours", "Giờ làm"),
        rate: moneyValue(form, "rate", "Đơn giá lương", true),
        allowance: moneyValue(form, "allowance", "Phụ cấp"),
        note: valueOf(form, "note").trim(),
      };
      return {
        next: saveWage(state, item),
        rows: [
          ["Giờ làm", item.hours],
          ["Lương / giờ", formatJPY(item.rate)],
          ["Phụ cấp", formatJPY(item.allowance)],
          [
            "Tổng lương gộp",
            formatJPY(add(mul(item.hours, item.rate), item.allowance)),
          ],
        ],
        message: record ? "Đã sửa lương." : "Đã ghi lương.",
      };
    }
    if (type === "settings") {
      const next = structuredClone(state);
      const s = next.settings;
      for (const name of [
        "light",
        "plus",
        "wageRate",
        "sideTarget",
        "wageTarget",
      ])
        s[name] = moneyValue(
          form,
          name,
          name,
          !["light", "plus"].includes(name),
        );
      s.recognized = {};
      validate(next);
      return {
        next,
        rows: [
          ["Light / Plus", `${formatJPY(s.light)} / ${formatJPY(s.plus)}`],
          ["Lương mặc định", `${formatJPY(s.wageRate)}/giờ`],
          ["Áp dụng", "Giá mặc định chỉ áp dụng chứng từ mới."],
        ],
        message: "Đã lưu cài đặt.",
      };
    }
    throw new Error("Biểu mẫu không hợp lệ.");
  }
  function showReview(result) {
    clearError();
    dialog.querySelector("form").hidden = true;
    dialog.querySelector("[data-review]")?.remove();
    const review = document.createElement("section");
    review.dataset.review = "";
    review.className = "review-card";
    review.innerHTML = `<h3>Xem lại trước khi lưu</h3><dl>${result.rows.map(([label, value]) => `<div><dt>${escapeHTML(tr(label))}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl><p class="muted">Kiểm tra kỹ số tiền, ngày và ảnh hưởng kho. Chỉ xác nhận khi thông tin đúng.</p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="back">${tr("Quay lại sửa")}</button><button type="button" class="btn primary" data-action="confirm">Xác nhận lưu</button></div>`;
    dialog.querySelector("[data-body]").append(review);
    review.querySelector('[data-action="confirm"]').focus();
  }
  function changed() {
    const form = dialog.querySelector("form");
    if (!form) return false;
    return (
      !!context?.photoChanged ||
      [...form.querySelectorAll("input,select")]
        .map((el) => (el.type === "checkbox" ? el.checked : el.value))
        .join("\u0000") !== initialMarkup
    );
  }
  const simple = () =>
    ["cash", "wage", "product", "settings"].includes(context?.type);
  async function close(force = false) {
    if (submitting || photoBusy) return;
    if (
      !force &&
      changed() &&
      !(await confirm(
        "Bỏ thay đổi chưa lưu?",
        "Nội dung đang nhập chưa được ghi vào sổ.",
        "Bỏ thay đổi",
        true,
      ))
    )
      return;
    dialog.close();
    disposePhoto();
    context = null;
  }
  async function saveForm(button, result) {
    if (submitting || photoBusy) return;
    submitting = true;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = "Đang lưu…";
    try {
      result ??= build(
        context.type,
        context.record,
        context.extras,
        dialog.querySelector("form"),
        getState(),
      );
      await commit(result.next, result.message, result.assets || []);
      submitting = false;
      await close(true);
    } catch (error) {
      submitting = false;
      button.disabled = false;
      button.textContent = label;
      showError(error);
    }
  }
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    void close();
  });
  dialog.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!context || submitting) return;
    if (photoBusy) {
      showError(Error("Đang xử lý ảnh, vui lòng chờ."));
      return;
    }
    try {
      const result = build(
        context.type,
        context.record,
        context.extras,
        dialog.querySelector("form"),
        getState(),
      );
      if (simple())
        await saveForm(dialog.querySelector('[type="submit"]'), result);
      else showReview(result);
    } catch (error) {
      showError(error);
    }
  });
  dialog.addEventListener("input", (event) => {
    if (event.target.matches("[data-grouped]"))
      formatInputField(event.target, event);
    if (context?.type === "purchase") updatePurchase();
    if (context?.type === "product") {
      if (event.target.name === "sku") context.skuAuto = false;
      else if (
        ["modelName", "color", "size"].includes(event.target.name) &&
        context.skuAuto
      ) {
        const form = dialog.querySelector("form");
        form.querySelector('[name="sku"]').value = suggestSKU(
          getState(),
          valueOf(form, "modelName"),
          valueOf(form, "color"),
          valueOf(form, "size"),
        );
      }
    }
    if (event.target.matches("[data-lot-search]")) {
      const q = event.target.value.toLocaleLowerCase("vi");
      event.target
        .closest(".lot-picker")
        .querySelectorAll("[data-search]")
        .forEach((el) => (el.hidden = !el.dataset.search.includes(q)));
    }
  });
  dialog.addEventListener("change", async (event) => {
    if (!context) return;
    toggleFields();
    if (event.target.matches("[data-photo-file],[data-photo-camera]")) {
      const file = event.target.files[0];
      event.target.value = "";
      if (!file) return;
      const current = context;
      photoBusy = true;
      const status = dialog.querySelector("[data-photo-status]");
      status.textContent = "Đang thu nhỏ ảnh…";
      try {
        const asset = await preparePhoto(file);
        if (current !== context) return;
        context.asset = asset;
        context.imageId = asset.id;
        context.photoChanged = true;
        updatePhoto();
        status.textContent = `Ảnh đã sẵn sàng · ${Math.ceil(asset.blob.size / 1024)} KB. Chưa lưu đến khi xác nhận.`;
        clearError();
      } catch (error) {
        showError(error);
        status.textContent = "Chưa thay ảnh. Chọn ảnh khác để thử lại.";
      } finally {
        photoBusy = false;
      }
      return;
    }
    if (event.target.name === "lotID") {
      const row = event.target.closest("[data-line]");
      row
        .querySelectorAll("[data-lot]")
        .forEach((b) =>
          b.classList.toggle("selected", b.dataset.lot === event.target.value),
        );
    }

    if (context.type === "cash" && event.target.name === "kind") {
      const select = dialog.querySelector('[name="orderID"]');
      const current = select.value;
      select.innerHTML = orderOptions(
        getState(),
        event.target.value,
        context.record?.orderID,
      )
        .map(
          ([id, label]) =>
            `<option value="${escapeHTML(id)}" ${id === current ? "selected" : ""}>${escapeHTML(tr(label))}</option>`,
        )
        .join("");
    }
    if (context.type === "refund" && event.target.name === "orderID") {
      const field = dialog.querySelector('[name="lineID"]');
      field.innerHTML = refundLines(
        getState(),
        event.target.value,
        context.record,
      )
        .map(
          ([id, label]) =>
            `<option value="${escapeHTML(id)}">${escapeHTML(tr(label))}</option>`,
        )
        .join("");
    }
  });
  dialog.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button || !context) return;
    const action = button.dataset.action;
    const form = dialog.querySelector("form");
    if (action === "close") {
      close();
      return;
    }
    if (action === "photo-library" || action === "photo-camera") {
      if (!photoBusy)
        dialog
          .querySelector(
            action === "photo-camera"
              ? "[data-photo-camera]"
              : "[data-photo-file]",
          )
          .click();
      return;
    }
    if (action === "photo-remove") {
      if (photoBusy) return;
      context.asset = null;
      context.imageId = null;
      context.photoChanged = true;
      updatePhoto();
      dialog.querySelector("[data-photo-status]").textContent =
        "Ảnh sẽ được bỏ khi xác nhận lưu.";
      return;
    }
    if (action === "suggest-sku") {
      context.skuAuto = true;
      form.querySelector('[name="sku"]').value = suggestSKU(
        getState(),
        valueOf(form, "modelName"),
        valueOf(form, "color"),
        valueOf(form, "size"),
        context.record?.id,
      );
      return;
    }
    if (action === "choose-lot") {
      const row = button.closest("[data-line]"),
        field = row.querySelector('[name="lotID"]');
      field.value = button.dataset.lot;
      row
        .querySelectorAll("[data-lot]")
        .forEach((b) => b.classList.toggle("selected", b === button));
      button.closest("details").open = false;
      row.querySelector('[name="quantity"]').focus();
      return;
    }

    if (action === "remove-line") {
      button.closest("[data-line]").remove();
      updatePurchase();
      return;
    }
    if (action === "quantity-down" || action === "quantity-up") {
      const row = button.closest("[data-line]"),
        field = row.querySelector('[name="quantity"]'),
        current = Number(field.value);
      field.value = String(
        Math.max(
          1,
          Math.min(
            1000000,
            (Number.isSafeInteger(current) ? current : 1) +
              (action === "quantity-up" ? 1 : -1),
          ),
        ),
      );
      updatePurchase();
      return;
    }
    if (action === "add-purchase-line" || action === "add-order-line") {
      form.querySelector("[data-lines]").insertAdjacentHTML(
        "beforeend",
        action === "add-purchase-line"
          ? purchaseLine(
              getState(),
              {},
              (() => {
                try {
                  const c = commonPurchase(form);
                  return {
                    currency: c.currency,
                    fx:
                      c.currency === "VND" ? c.fx : context.purchaseDefaults.fx,
                  };
                } catch {
                  return context.purchaseDefaults;
                }
              })(),
            )
          : orderLine(getState(), {}, context.record),
      );
      toggleFields();
      hydratePhotos(dialog);
      form.querySelector("[data-lines] [data-line]:last-child select")?.focus();
      return;
    }
    if (action === "back") {
      dialog.querySelector("[data-review]")?.remove();
      form.hidden = false;
      return;
    }
    if (action === "shipping-default") {
      form.querySelector('[name="shippingCost"]').value =
        valueOf(form, "shippingMethod") === "Letter Pack Plus"
          ? getState().settings.plus
          : getState().settings.light;
      return;
    }
    if (action === "suggest-cash") {
      try {
        const v = suggestCash(
          getState(),
          valueOf(form, "kind"),
          valueOf(form, "orderID"),
        );
        form.querySelector('[name="amount"]').value =
          valueOf(form, "currency") === "VND"
            ? mul(v, moneyValue(form, "fx", "Tỷ giá", true))
            : v;
      } catch (error) {
        showError(error);
      }
      return;
    }
    if (action === "confirm") {
      await saveForm(button);
      return;
    }
  });
  async function open(type, record = null, extras = {}) {
    if (submitting || photoBusy) return;
    try {
      if (
        dialog.open &&
        !(await confirm(
          "Đóng biểu mẫu hiện tại?",
          "Bỏ nội dung chưa lưu để mở biểu mẫu khác.",
          "Đóng và mở biểu mẫu",
        ))
      )
        return;
      disposePhoto();
      context = {
        type,
        record: record ? structuredClone(record) : null,
        extras: { ...extras, id: record?.id || uuid() },
        imageId: record?.imageId || extras.copy?.imageId || null,
        asset: null,
        photoChanged: false,
        skuAuto: !record,
        purchaseDefaults:
          type === "purchase"
            ? (() => {
                const d = purchaseDefaults(getState()),
                  first = record?.lines?.[0];
                return {
                  ...d,
                  ...(first
                    ? {
                        currency: first.currency,
                        fx: first.currency === "VND" ? first.fx : d.fx,
                      }
                    : {}),
                };
              })()
            : null,
      };
      dialog.innerHTML = `<div class="dialog-head"><div><p class="muted">${record ? "Chỉnh sửa" : "Thêm mới"}</p><h2>${escapeHTML(titles[type] || "Nhập liệu")}</h2></div><button type="button" class="btn secondary" data-action="close" aria-label="Đóng biểu mẫu">Đóng</button></div><div class="error" data-editor-error tabindex="-1" role="alert" hidden></div><div data-body><form novalidate><div>${formMarkup(type, record, extras, getState())}</div><details class="form-section"><summary>${tr("Hướng dẫn nhập nhanh")}</summary><p class="muted">Phiếu nhập tự chia nhóm hàng nghìn: gõ 3151000 sẽ hiện 3.151.000. Dùng dấu phẩy cho phần lẻ. Ở biểu mẫu khác, nhập số liền không phân cách; ví dụ 170000 hoặc 10,5 cho số giờ. Ngày được tính theo giờ Nhật. Bấm Xem lại để kiểm tra, sau đó Xác nhận lưu. Không mất dòng hàng đang nhập khi thêm mặt hàng khác.</p></details><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close">Hủy</button><button type="submit" class="btn primary">${simple() ? "Lưu" : "Xem lại trước khi lưu"}</button></div></form></div>`;
      toggleFields();
      if (type === "product") {
        updatePhoto();
        if (!record && extras.copy)
          dialog.querySelector('[name="sku"]').value = suggestSKU(
            getState(),
            extras.copy?.modelName || extras.copy?.name || "SP",
            extras.copy?.color,
            extras.copy?.size,
          );
      }
      hydratePhotos(dialog);
      const form = dialog.querySelector("form");
      initialMarkup = [...form.querySelectorAll("input,select")]
        .map((el) => (el.type === "checkbox" ? el.checked : el.value))
        .join("\u0000");
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector("input,select")?.focus();
    } catch (error) {
      notify?.(error.message, "error");
    }
  }
  return { open };
}
