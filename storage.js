import {unseal} from './vault.js';
/** Local-only persistence. A single IndexedDB transaction saves current+previous.
 * No localStorage/in-memory fallback: a failed durable write must stay visible.
 * Domain validation belongs to the caller, including before restoring previous.
 */
const DATABASE = 'CamShopPWA-local-v1:' + new URL('./', import.meta.url).pathname;
const TABLE = 'snapshots';
const prior = state => state.undo || (state.previous ? [state.previous] : []);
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
    return new StorageError('STORAGE_QUOTA', 'Bộ nhớ trình duyệt đã đầy. Chưa lưu thay đổi. Xuất ZIP hiện tại, giải phóng dung lượng rồi thử lại.', cause);
  }
  return new StorageError('STORAGE_FAILED', `Không thể ${action} dữ liệu trên thiết bị. Thay đổi chưa được lưu. Không xóa dữ liệu trang web; thử lại hoặc xuất ZIP để giữ bản sao.`, cause);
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
    lastFullBackupAt: state.lastFullBackupAt || 0,
    backupRevision: state.backupRevision || 0,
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
    channel.unref?.();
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
      try { request = indexedDBFactory.open(name, 2); }
      catch (error) { reject(storageError(error, 'mở')); return; }
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(TABLE)) db.createObjectStore(TABLE);
        if (!db.objectStoreNames.contains('images')) db.createObjectStore('images');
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
  async function write(change, reason, assets=[]) {
    const db = await open();
    const result = await new Promise((resolve, reject) => {
      let next;
      let failure;
      let tx;
      try {
        // No await is allowed between get and put: the read/check/write share
        // one exclusive transaction, including races from other browser tabs.
        tx = db.transaction([TABLE,'images'], 'readwrite');
        const table = tx.objectStore(TABLE);
        const request = table.get(KEY);
        request.onsuccess = () => {
          try {
            next = change(checkedState(request.result));
            const images=tx.objectStore('images');
            for(const asset of assets){
              if(!/^[a-z0-9-]{1,80}$/.test(asset.id)||!(asset.blob instanceof Blob)||asset.blob.type!=='image/jpeg'||asset.blob.size>2000000)throw new StorageError('PHOTO_FORMAT','Ảnh lưu không hợp lệ.');
              images.put(asset.blob,asset.id);
            }
            const refs = new Set([next.ledger, ...prior(next).map(item => item.ledger)]
              .flatMap(ledger => ledger?.products || [])
              .flatMap(p => p.imageIds || (p.imageId ? [p.imageId] : [])));
            for(const id of refs){const req=images.get(id);req.onsuccess=()=>{if(!(req.result instanceof Blob)){failure=new StorageError('PHOTO_MISSING','Thiếu ảnh trong bản sao lưu. Sổ chưa được thay thế.');tx.abort();}};}
            // Retain photos used by the current and one-step undo snapshots.
            const cursor=images.openKeyCursor();cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;if(!refs.has(c.key))images.delete(c.key);c.continue();};
            if(reason==='migration')table.put(checkedState(request.result),'legacy-encrypted-backup');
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
    async readBackup(){return readInternal();},
    async loadStore() { return publicState(await readInternal()); },
    async saveStore(ledger, expectedRevision, assets=[], label="Đã lưu") {
      checkedLedger(ledger);
      // Detach caller-owned arrays before the first asynchronous operation.
      // This prevents a form mutation during an IndexedDB open from altering
      // the snapshot that the user just confirmed.
      let snapshot;
      try { snapshot = globalThis.structuredClone ? structuredClone(ledger) : JSON.parse(JSON.stringify(ledger)); }
      catch (error) { throw storageError(error); }
      return write(state => {
        checkRevision(state, expectedRevision);
        if(state.ledger?.encrypted)throw new StorageError('MIGRATION_REQUIRED','Chuyển dữ liệu mã hóa cũ trước khi lưu.');
        const undo = state.ledger ? [
          {ledger:state.ledger, revision:state.revision, savedAt:state.savedAt, label}, ...prior(state)
        ].slice(0,3) : [];
        return {
          ...state,
          undo,
          ledger: snapshot,
          revision: state.revision + 1,
          previous: state.ledger === null ? null : {ledger: state.ledger, revision: state.revision, savedAt: state.savedAt},
          savedAt: new Date().toISOString(),
          lastBackupAt: state.lastBackupAt || 0,
        };
      }, 'save', assets);
    },
    async getPrevious() { return (await readInternal()).previous || null; },
    async getHistory() { return prior(await readInternal()); },
    async restoreStore(expectedRevision, index = 0) {
      return write(state => {
        checkRevision(state, expectedRevision);
        const versions = prior(state);
        const target = versions[index];
        if (!target) throw new StorageError('NO_PREVIOUS', 'Chưa có bản trước để hoàn tác.');
        checkedLedger(target.ledger);
        return {
          ...state,
          ledger: target.ledger,
          undo: [ {ledger:state.ledger,revision:state.revision,savedAt:state.savedAt,label:"Trước lần khôi phục"}, ...versions.filter((_, i) => i !== index) ].slice(0,3),
          revision: state.revision + 1,
          previous: {ledger: state.ledger, revision: state.revision, savedAt: state.savedAt},
          savedAt: new Date().toISOString(),
          lastBackupAt: state.lastBackupAt || 0,
        };
      }, 'restore');
    },
    async setBackupAt(timestamp, expectedRevision, full=false) {
      if (!Number.isFinite(timestamp) || timestamp < 0) throw new StorageError('STORAGE_FORMAT', 'Thời điểm sao lưu không hợp lệ.');
      return write(state => {
        if (expectedRevision !== undefined) checkRevision(state, expectedRevision);
        return {...state, lastBackupAt: timestamp, ...(full?{lastFullBackupAt:timestamp,backupRevision:state.revision}:{})};
      }, 'backup');
    },
    async getImage(id){
      const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('images','readonly');let value;const req=tx.objectStore('images').get(id);req.onsuccess=()=>value=req.result;tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(storageError(tx.error,'đọc ảnh'));});
    },
    async migrateStore(validate){
      const old=await readInternal();
      if(!old.ledger?.encrypted&&!old.previous?.ledger?.encrypted)return publicState(old);
      const ledger=old.ledger?.encrypted?await unseal(old.ledger):old.ledger;
      const previous=old.previous?{...old.previous,ledger:old.previous.ledger?.encrypted?await unseal(old.previous.ledger):old.previous.ledger}:null;
      if(ledger)validate(ledger);if(previous?.ledger)validate(previous.ledger);
      return write(current=>{checkRevision(current,old.revision);if(JSON.stringify(current)!==JSON.stringify(old))throw new StorageError('STALE_REVISION','Sổ vừa đổi. Tải lại rồi chuyển dữ liệu.');return {...old,ledger,previous,undo:previous?[previous]:[],revision:old.revision+1,savedAt:new Date().toISOString()};},'migration');
    },
    close() {
      database?.close();
      database = null; opening = null;
      channel?.close(); channel = null;
    },
  };
}

const store = createStore();
function checkPlain(value){if(value.ledger?.encrypted)throw new StorageError('MIGRATION_REQUIRED','Nhập mật khẩu cũ một lần để chuyển dữ liệu.');return value;}
export const loadStore = async () => checkPlain(await store.loadStore());
export const saveStore = (ledger,revision,assets=[],label) => store.saveStore(ledger,revision,assets,label);
export const getHistory = () => store.getHistory();
export const getPrevious = () => store.getPrevious();
export const restoreStore = (revision,index) => store.restoreStore(revision,index);
export const setBackupAt = (timestamp,revision,full=false) => store.setBackupAt(timestamp,revision,full);
export const getImage = id => store.getImage(id);
export const migrateStore = validate => store.migrateStore(validate);
export const getEncryptedBackup = () => store.readBackup();
