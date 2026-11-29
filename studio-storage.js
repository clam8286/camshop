import {emptyLedger, validate, fromSwiftJSON} from './domain.js';
import {loadStore, saveStore, getImage, getHistory, restoreStore} from './storage.js';
import {importFullBackup, fullBackup} from './backups.js';
import {applyView, imageRefs, project} from './studio-ledger.js';

let current;
const urls = new Map();
const newPhotos = new Map();

export function addPhoto(asset) {
  const url = URL.createObjectURL(asset.blob);
  newPhotos.set(url, asset);
  return url;
}

async function imagesFor(ledgers, incoming = []) {
  const provided = new Map(incoming.map(a => [a.id, a.blob]));
  const ids = new Set(ledgers.flatMap(s => s.products.flatMap(imageRefs)));
  await Promise.all([...ids].map(async id => {
    if (!urls.has(id)) {
      const blob = provided.get(id) || await getImage(id);
      if (!blob) throw Error('Ảnh trong sổ không đọc được.');
      urls.set(id, URL.createObjectURL(blob));
    }
  }));
  return urls;
}

export async function read() {
  current = await loadStore();
  const ledger = current.ledger || emptyLedger();
  validate(ledger);
  const history = (await getHistory()).filter(v => !v.ledger.encrypted);
  const images = await imagesFor([ledger, ...history.map(h => h.ledger)]);
  return {
    revision:current.revision, state:project(ledger,images,current.savedAt),
    history:history.map(h => ({state:project(h.ledger,images,h.savedAt),date:h.savedAt,label:h.label || 'Thay đổi trước đó'})),
  };
}

export async function write(next, expected, label, restoreIndex = null) {
  if (restoreIndex !== null) {
    const versions = await getHistory();
    if (!versions[restoreIndex]) throw Error('Chưa có bản trước để khôi phục.');
    validate(versions[restoreIndex].ledger);
    await restoreStore(expected, restoreIndex);
  } else {
    const reverse = new Map([...urls].map(([id,url]) => [url,id]));
    const resolveImages = async (entries, assets) => entries.map(url => {
      if (reverse.has(url)) return reverse.get(url);
      const asset = newPhotos.get(url);
      if (!asset) throw Error('Không tìm thấy ảnh đã chọn.');
      if (!assets.some(a => a.id === asset.id)) assets.push(asset);
      return asset.id;
    });
    const {ledger,assets} = await applyView(current.ledger,next,resolveImages,label);
    await saveStore(ledger,expected,assets,label);
  }
  return read();
}

export async function backup() {
  return fullBackup(current.ledger || emptyLedger(), current.savedAt);
}

export async function readBackup(file) {
  let incoming;
  if (/\.zip$/i.test(file.name)) {
    if (file.size > 100000000) throw Error('ZIP vượt 100 MB.');
    incoming = await importFullBackup(file);
  } else {
    if (file.size > 25000000) throw Error('JSON vượt 25 MB.');
    const raw = await file.text();
    const doc = JSON.parse(raw);
    const ledger = ['camshop-pwa','vietshop-pwa'].includes(doc.format) && doc.version === 1
      ? doc.ledger : fromSwiftJSON(raw);
    for (const p of ledger.products) { delete p.imageId; delete p.imageIds; }
    incoming = {ledger,assets:[],modifiedAt:doc.modifiedAt || null};
  }
  validate(incoming.ledger);
  const images = await imagesFor([incoming.ledger], incoming.assets);
  return {...incoming,state:project(incoming.ledger,images,incoming.modifiedAt)};
}

export async function replaceFromBackup(incoming, expected) {
  validate(incoming.ledger);
  await saveStore(incoming.ledger, expected, incoming.assets, 'Nhập sổ từ tệp');
  return read();
}

export async function reset(expected) {
  await saveStore(emptyLedger(), expected, [], 'Đặt lại sổ');
  return read();
}
