// src/utils/imageCompressor.js
// Utilidad de compresión y redimensionado de imágenes en Canvas
// Evita el error 'QuotaExceededError' en localStorage y optimiza la carga

/**
 * Redimensiona y comprime un archivo o DataURL de imagen a dimensiones máximas dadas
 * @param {File|Blob|string} imageSource - Archivo o DataURL de la imagen
 * @param {number} maxWidth - Ancho máximo permitido
 * @param {number} maxHeight - Alto máximo permitido
 * @param {number} quality - Calidad de compresión (0.1 a 1.0)
 * @returns {Promise<string>} DataURL comprimido (image/webp o image/jpeg)
 */
export const compressImage = (imageSource, maxWidth = 1200, maxHeight = 900, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    const handleLoadedImage = (img) => {
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;

      if (!width || !height) {
        return resolve(typeof imageSource === 'string' ? imageSource : '');
      }

      // Calcular nuevas dimensiones manteniendo aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return resolve(typeof imageSource === 'string' ? imageSource : '');
      }

      // Suavizado de bordes para alta calidad
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Intentar WebP para máxima compresión, fallback a JPEG
      try {
        const webpUrl = canvas.toDataURL('image/webp', quality);
        if (webpUrl && webpUrl.startsWith('data:image/webp')) {
          return resolve(webpUrl);
        }
      } catch (e) {
        // Fallback a JPEG
      }

      const jpegUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(jpegUrl);
    };

    if (typeof imageSource === 'string') {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => handleLoadedImage(img);
      img.onerror = () => resolve(imageSource);
      img.src = imageSource;
    } else if (imageSource instanceof File || imageSource instanceof Blob) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => handleLoadedImage(img);
        img.onerror = (err) => reject(err);
        img.src = e.target.result;
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(imageSource);
    } else {
      resolve('');
    }
  });
};

/**
 * Comprime imagen de avatar / perfil (400x400 máx) -> ~25-40 KB
 */
export const compressAvatar = (file) => compressImage(file, 400, 400, 0.85);

/**
 * Comprime imagen de portada / banner hero (1440x900 máx) -> ~100-160 KB
 */
export const compressHero = (file) => compressImage(file, 1440, 900, 0.80);

/**
 * Comprime foto del álbum colaborativo (1200x800 máx) -> ~80-120 KB
 */
export const compressAlbumPhoto = (file) => compressImage(file, 1200, 800, 0.78);
