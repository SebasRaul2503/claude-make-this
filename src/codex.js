// augur · codex
// the inscriptions you choose to keep, kept in indexeddb.
// the codex is yours alone. nothing leaves this machine.

const DB_NAME = "augur";
const DB_VERSION = 1;
const STORE = "inscriptions";

let _db;

function open() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "hex" });
        store.createIndex("createdAt", "createdAt");
        store.createIndex("aspect", "aspect");
      }
    };
    req.onsuccess = () => { _db = req.result; resolve(_db); };
    req.onerror = () => reject(req.error);
  });
}

function tx(mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const store = t.objectStore(STORE);
    const out = fn(store);
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

// store the whole augury record (it's small) + raw offering snippet
export async function inscribe(augury, offering) {
  const record = {
    hex: augury.hex,
    name: augury.name,
    glyph: augury.glyph,
    color: augury.color,
    aspect: augury.aspect,
    aspectLabel: augury.aspectLabel,
    stanzas: augury.stanzas,
    omens: augury.omens,
    verdict: augury.verdict,
    vitals: augury.vitals,
    metrics: {
      // store only what we need to recompute resonance
      aspects: augury.metrics.aspects,
      dominant: augury.metrics.dominant,
      tongue: augury.metrics.tongue,
    },
    tongue: augury.tongue,
    createdAt: augury.createdAt || Date.now(),
    // first 320 chars of the offering — for context (never leaves device)
    snippet: (offering || "").slice(0, 320),
  };
  return tx("readwrite", (s) => s.put(record));
}

export async function all() {
  return tx("readonly", (s) => new Promise((resolve, reject) => {
    const req = s.index("createdAt").openCursor(null, "prev");
    const out = [];
    req.onsuccess = (e) => {
      const cur = e.target.result;
      if (cur) { out.push(cur.value); cur.continue(); }
      else resolve(out);
    };
    req.onerror = () => reject(req.error);
  }));
}

export async function get(hex) {
  return tx("readonly", (s) => new Promise((resolve, reject) => {
    const req = s.get(hex);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export async function remove(hex) {
  return tx("readwrite", (s) => s.delete(hex));
}

export async function count() {
  return tx("readonly", (s) => new Promise((resolve, reject) => {
    const req = s.count();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export async function purge() {
  return tx("readwrite", (s) => s.clear());
}

// export as a small json blob
export async function exportAll() {
  const records = await all();
  return {
    grimoire: "augur::codex",
    version: 1,
    exportedAt: new Date().toISOString(),
    count: records.length,
    inscriptions: records,
  };
}
