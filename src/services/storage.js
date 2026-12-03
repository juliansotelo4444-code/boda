// src/services/storage.js
// Servicio híbrido de persistencia: IndexedDB (almacenamiento ilimitado para fotos y datos) + LocalStorage con salvaguardas

const DB_NAME = 'boda_julian_yanet_db';
const DB_VERSION = 1;
const STORE_NAME = 'wedding_data_store';
const KEY_NAME = 'main_state';
const LOCAL_STORAGE_KEY = 'nuestro_gran_dia_data_clean';

// Inicializar base de datos IndexedDB
const openDB = () => {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      return reject(new Error('IndexedDB no soportado en este navegador'));
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Guarda los datos de la boda de forma síncrona en LocalStorage y persistente en IndexedDB
 * @param {object} data
 */
export const saveWeddingData = async (data) => {
  if (!data) return;

  const stamped = {
    ...data,
    _savedAt: Date.now()
  };

  // 1. Guardar primero de forma SÍNCRONA en LocalStorage para que un F5 inmediato nunca pierda cambios/borrados
  try {
    const serialized = JSON.stringify(stamped);
    localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('[Storage] Cuota de LocalStorage excedida, guardando copia ligera:', err.message);
    try {
      const lightweightCopy = {
        ...stamped,
        photos: (stamped.photos || []).slice(0, 10).map(p => ({
          ...p,
          url: p.url && p.url.length > 500 ? '' : p.url
        }))
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(lightweightCopy));
    } catch {
      // Ignorar si falla el fallback
    }
  }

  // 2. Guardar en IndexedDB (sin límites de cuota de 5MB)
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(stamped, KEY_NAME);
    await new Promise((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  } catch (err) {
    console.warn('[Storage] Error guardando en IndexedDB:', err.message);
  }
};

/**
 * Carga los datos de la boda comparando IndexedDB y LocalStorage y eligiendo la versión más reciente
 * @param {object} defaultData
 * @returns {Promise<object>}
 */
export const loadWeddingData = async (defaultData) => {
  let idbData = null;
  let lsData = null;

  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(KEY_NAME);

    const res = await new Promise((resolve, reject) => {
      getRequest.onsuccess = () => resolve(getRequest.result);
      getRequest.onerror = () => reject(getRequest.error);
    });

    if (res && typeof res === 'object' && res.couple) {
      idbData = res;
    }
  } catch (err) {
    console.warn('[Storage] IndexedDB no disponible para lectura, usando LocalStorage:', err.message);
  }

  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && parsed.couple) {
        lsData = parsed;
      }
    }
  } catch (err) {
    console.warn('[Storage] Error leyendo de LocalStorage:', err.message);
  }

  if (idbData && lsData) {
    const idbTs = Number(idbData._savedAt) || 0;
    const lsTs = Number(lsData._savedAt) || 0;
    return lsTs > idbTs ? lsData : idbData;
  }

  if (idbData) return idbData;
  if (lsData) return lsData;
  return defaultData;
};
