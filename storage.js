import {seal,unseal} from './vault.js';
/** Local-only persistence. A single IndexedDB transaction saves current+previous.
 * No localStorage/in-memory fallback: a failed durable write must stay visible.
 * Domain validation belongs to the caller, including before restoring previous.
 */
const DATABASE = 'CamShopPWA-local-v1:' + new URL('./', import.meta.url).pathname;
const TABLE = 'snapshots';
const KEY = 'ledger';

export class StorageError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    if (cause) this.cause = cause;
  }
}

function storageError(cause, action = 'ghi') {
  if (cause instanceof StorageError) return cause;
  if (cause?.name === 'QuotaExceededError') {
    return new StorageError('STORAGE_QUOTA', 'Bộ nhớ trình duyệt đã đầy. Chưa lưu thay đổi. Xuất JSON hiện tại, giải phóng dung lượng rồi thử lại.', cause);
  }
  return new StorageError('STORAGE_FAILED', `Không thể ${action} dữ liệu trên thiết bị. Thay đổi chưa được lưu. Không xóa dữ liệu trang web; thử lại hoặc xuất JSON để giữ bản sao.`, cause);
}
function emptyState() {
  return {ledger: null, revision: 0, previous: null, savedAt: null, lastBackupAt: 0};
}
function publicState(state) {
  return {
    ledger: state.ledger,
    revision: state.revision,
    savedAt: state.savedAt,
    lastBackupAt: state.lastBackupAt || 0,
    hasPrevious: !!state.previous,
  };
}
function checkedState(value) {
  if (value === undefined) return emptyState();
  if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0 || !('ledger' in value)) {
    throw new StorageError('STORAGE_CORRUPT', 'Dữ liệu lưu trên thiết bị không đúng định dạng. Không ghi đè hoặc xóa dữ liệu; hãy giữ bản sao JSON nếu còn mở được.');
  }
  return value;
}
function checkRevision(state, expectedRevision) {
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision !== state.revision) {
    throw new StorageError('STALE_REVISION', 'Dữ liệu đã thay đổi ở một cửa sổ khác. Chưa lưu nội dung này. Tải lại dữ liệu mới trước khi nhập lại thay đổi.');
  }
  if (state.revision >= Number.MAX_SAFE_INTEGER) {
    throw new StorageError('STORAGE_REVISION', 'Phiên bản dữ liệu vượt giới hạn. Hãy xuất JSON và liên hệ hỗ trợ trước khi ghi thêm.');
  }
}
function checkedLedger(ledger) {
  if (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)) {
    throw new StorageError('STORAGE_FORMAT', 'Dữ liệu cần lưu phải là một bộ sổ hợp lệ.');
  }
  return ledger;
}

/** Separate database names are useful for isolated tests without touching user data. */
export function createStore({name = DATABASE, indexedDBFactory = globalThis.indexedDB, broadcast = true} = {}) {
  let opening;
  let database;
  let channel;
  const source = globalThis.crypto?.randomUUID?.() || `tab-${Date.now()}-${Math.random()}`;
  function announce(revision, reason) {
    try { channel?.postMessage({source, revision, reason}); } catch { /* durable write already succeeded */ }
  }
  if (broadcast && typeof globalThis.BroadcastChannel === 'function') {
    channel = new BroadcastChannel(`${name}-changes`);
    channel.onmessage = ({data}) => {
      if (!data || data.source === source || !Number.isSafeInteger(data.revision)) return;
      if (typeof globalThis.dispatchEvent === 'function' && typeof globalThis.CustomEvent === 'function') {
        globalThis.dispatchEvent(new CustomEvent('camshop-external-change', {
          detail: {revision: data.revision, reason: data.reason || 'save'},
        }));
      }
    };
  }
  function open() {
    if (opening) return opening;
    opening = new Promise((resolve, reject) => {
      if (!indexedDBFactory) {
        reject(new StorageError('STORAGE_UNAVAILABLE', 'Trình duyệt không hỗ trợ lưu dữ liệu IndexedDB. Hãy mở Safari bình thường, không dùng chế độ riêng tư, và không nhập dữ liệu thật ở phiên này.'));
        return;
      }
      let request;
      let settled = false;
      try { request = indexedDBFactory.open(name, 1); }
      catch (error) { reject(storageError(error, 'mở')); return; }
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(TABLE)) db.createObjectStore(TABLE);
      };
      request.onerror = () => { settled = true; reject(storageError(request.error, 'mở')); };
      request.onblocked = () => {
        settled = true;
        reject(new StorageError('STORAGE_BLOCKED', 'Cửa sổ cũ đang giữ bộ nhớ. Đóng các cửa sổ Sổ bán hàng khác rồi tải lại trang.'));
      };
      request.onsuccess = () => {
        if (settled) { request.result.close(); return; }
        settled = true;
        database = request.result;
        database.onversionchange = () => { database.close(); database = null; opening = null; };
        resolve(database);
      };
    });
    // Allow a later explicit retry if the browser temporarily denies opening.
    opening.catch(() => { opening = null; });
    return opening;
  }
  async function readInternal() {
    const db = await open();
    return new Promise((resolve, reject) => {
      let state;
      let failure;
      let tx;
      try {
        tx = db.transaction(TABLE, 'readonly');
        const request = tx.objectStore(TABLE).get(KEY);
        request.onsuccess = () => {
          try { state = checkedState(request.result); }
          catch (error) { failure = error; tx.abort(); }
        };
        tx.oncomplete = () => resolve(state);
        tx.onerror = () => { failure ||= tx.error; };
        tx.onabort = () => reject(storageError(failure || tx.error, 'đọc'));
      } catch (error) { reject(storageError(error, 'đọc')); }
    });
  }
  async function write(change, reason) {
    const db = await open();
    const result = await new Promise((resolve, reject) => {
      let next;
      let failure;
      let tx;
      try {
        // No await is allowed between get and put: the read/check/write share
        // one exclusive transaction, including races from other browser tabs.
        tx = db.transaction(TABLE, 'readwrite');
        const table = tx.objectStore(TABLE);
        const request = table.get(KEY);
        request.onsuccess = () => {
          try {
            next = change(checkedState(request.result));
            table.put(next, KEY);
          } catch (error) { failure = error; tx.abort(); }
        };
        tx.oncomplete = () => resolve(publicState(next));
        tx.onerror = () => { failure ||= tx.error; };
        tx.onabort = () => reject(storageError(failure || tx.error));
      } catch (error) {
        try { tx?.abort(); } catch { /* transaction may already be inactive */ }
        reject(storageError(error));
      }
    });
    announce(result.revision, reason);
    return result;
  }
  return {
    async loadStore() { return publicState(await readInternal()); },
    async saveStore(ledger, expectedRevision) {
      checkedLedger(ledger);
      // Detach caller-owned arrays before the first asynchronous operation.
      // This prevents a form mutation during an IndexedDB open from altering
      // the snapshot that the user just confirmed.
      let snapshot;
      try { snapshot = globalThis.structuredClone ? structuredClone(ledger) : JSON.parse(JSON.stringify(ledger)); }
      catch (error) { throw storageError(error); }
      return write(state => {
        checkRevision(state, expectedRevision);
        return {
          ledger: snapshot,
          revision: state.revision + 1,
          previous: state.ledger === null ? null : {ledger: state.ledger, revision: state.revision, savedAt: state.savedAt},
          savedAt: new Date().toISOString(),
          lastBackupAt: state.lastBackupAt || 0,
        };
      }, 'save');
    },
    async getPrevious() { return (await readInternal()).previous || null; },
    async restoreStore(expectedRevision) {
      return write(state => {
        checkRevision(state, expectedRevision);
        if (!state.previous) throw new StorageError('NO_PREVIOUS', 'Chưa có bản trước để hoàn tác.');
        checkedLedger(state.previous.ledger);
        return {
          ledger: state.previous.ledger,
          revision: state.revision + 1,
          previous: {ledger: state.ledger, revision: state.revision, savedAt: state.savedAt},
          savedAt: new Date().toISOString(),
          lastBackupAt: state.lastBackupAt || 0,
        };
      }, 'restore');
    },
    async setBackupAt(timestamp, expectedRevision) {
      if (!Number.isFinite(timestamp) || timestamp < 0) throw new StorageError('STORAGE_FORMAT', 'Thời điểm sao lưu không hợp lệ.');
      return write(state => {
        if (expectedRevision !== undefined) checkRevision(state, expectedRevision);
        return {...state, lastBackupAt: timestamp};
      }, 'backup');
    },
    close() {
      database?.close();
      database = null; opening = null;
      channel?.close(); channel = null;
    },
  };
}

const store = createStore();
async function decoded(value){return {...value,ledger:await unseal(value.ledger)};}
export const loadStore = async () => decoded(await store.loadStore());
export const saveStore = async (ledger,revision) => decoded(await store.saveStore(await seal(ledger),revision));
export const getPrevious = async () => {const p=await store.getPrevious();return p?{...p,ledger:await unseal(p.ledger)}:null;};
export const restoreStore = async revision => decoded(await store.restoreStore(revision));
export const setBackupAt = async (timestamp,revision) => decoded(await store.setBackupAt(timestamp,revision));
