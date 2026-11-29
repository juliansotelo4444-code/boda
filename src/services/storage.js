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
 * Guarda los datos de la boda en IndexedDB y en LocalStorage de forma resiliente
 * @param {object} data
 */
export const saveWeddingData = async (data) => {
  if (!data) return;

  // 1. Guardar en IndexedDB (sin límites de cuota de 5MB)
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(data, KEY_NAME);
    await new Promise((res, rej) => {
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  } catch (err) {
    console.warn('[Storage] Error guardando en IndexedDB:', err.message);
  }

  // 2. Guardar en LocalStorage con control de cuota
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('[Storage] Cuota de LocalStorage excedida, los datos persisten en IndexedDB:', err.message);
    try {
      // Si excede la cuota en localStorage, guardar una copia ligera sin las fotos pesadas
      const lightweightCopy = {
        ...data,
        photos: (data.photos || []).slice(0, 10).map(p => ({
          ...p,
          url: p.url && p.url.length > 500 ? '/assets/couple.jpg' : p.url
        }))
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(lightweightCopy));
    } catch (fallbackErr) {
      // Ignorar si falla el fallback
    }
  }
};

/**
 * Carga los datos de la boda primero desde IndexedDB, con fallback a LocalStorage
 * @param {object} defaultData
 * @returns {Promise<object>}
 */
export const loadWeddingData = async (defaultData) => {
  // Intentar cargar desde IndexedDB
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const getRequest = store.get(KEY_NAME);

    const idbData = await new Promise((resolve, reject) => {
      getRequest.onsuccess = () => resolve(getRequest.result);
      getRequest.onerror = () => reject(getRequest.error);
    });

    if (idbData && typeof idbData === 'object' && idbData.couple) {
      return idbData;
    }
  } catch (err) {
    console.warn('[Storage] IndexedDB no disponible para lectura, usando LocalStorage:', err.message);
  }

  // Fallback a LocalStorage
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object' && parsed.couple) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[Storage] Error leyendo de LocalStorage:', err.message);
  }

  return defaultData;
};
