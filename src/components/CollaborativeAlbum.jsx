import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  Heart,
  Maximize2,
  X,
  Play,
  Trash2,
  Check,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Video
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { compressAlbumPhoto } from '../utils/imageCompressor';
import { getWeddingMeta } from '../utils/weddingMeta';

export const CollaborativeAlbum = () => {
  const { data, addPhoto, updatePhotoStatus, deletePhoto, togglePhotoLike } = useWedding();
  const { toast } = useToast();

  const [uploaderName, setUploaderName] = useState('');
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const fileInputRef = useRef(null);

  const photos = data.photos || [];
  const approvedPhotos = photos.filter((p) => (p.status || 'approved') === 'approved');
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  useEffect(() => {
    let timer;
    if (isSlideshowActive && approvedPhotos.length > 0) {
      timer = setInterval(() => {
        setCurrentSlideIndex((prev) => (prev + 1) % approvedPhotos.length);
      }, 4500);
    }
    return () => clearInterval(timer);
  }, [isSlideshowActive, approvedPhotos.length]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    if (isVideo && file.size > 12 * 1024 * 1024) {
      toast.error('El video supera el máximo permitido de 12 MB');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setUploadProgress(25);

    try {
      let mediaUrl = '';
      if (isVideo) {
        setUploadProgress(55);
        mediaUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } else {
        setUploadProgress(55);
        mediaUrl = await compressAlbumPhoto(file);
      }

      setUploadProgress(90);
      setTimeout(() => {
        setUploadProgress(100);
        addPhoto({
          url: mediaUrl,
          mediaType: isVideo ? 'video' : 'image',
          uploader: uploaderName.trim() || 'Invitado Especial',
          caption: caption.trim() || '¡Capturando momentos inolvidables de la boda!',
          status: 'approved'
        });
        setIsUploading(false);
        setUploadProgress(0);
        setCaption('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        toast.success(isVideo ? 'Video guardado en el álbum en vivo' : 'Foto subida en alta calidad');
      }, 350);
    } catch (err) {
      console.error('Error procesando archivo:', err);
      toast.error('No se pudo procesar el archivo seleccionado');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const statusChip = (st) => {
    if (st === 'pending') return { label: 'Pendiente', cls: 'badge-warning' };
    if (st === 'hidden') return { label: 'Oculta', cls: 'badge-burgundy' };
    return { label: 'Visible', cls: 'badge-success' };
  };

  const meta = getWeddingMeta(data);
  const bride = meta.bride;
  const groom = meta.groom;

  return (
    <div className="album-module-container animate-fade-in">
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">RECUERDOS EN VIVO • {meta.summary.dualEventsLine.toUpperCase()}</span>
          <h2 className="module-title font-serif">Álbum Colaborativo (Fotos &amp; Videos)</h2>
          <p className="album-desc">
            Los invitados suben fotos y videos instantáneos desde el celular. Modera y proyecta el álbum en tiempo real durante la fiesta.
          </p>
        </div>

        <div className="album-actions-right">
          <button
            type="button"
            className="btn-secondary"
            disabled={approvedPhotos.length === 0}
            onClick={() => {
              setIsSlideshowActive(true);
              setCurrentSlideIndex(0);
            }}
          >
            <Play size={16} /> Modo Proyector ({approvedPhotos.length})
          </button>
        </div>
      </div>

      {/* ÁREA DE SUBIDA RÁPIDA */}
      <div className="upload-card card-luxury">
        <div className="upload-grid">
          <div className="upload-dropzone" onClick={() => fileInputRef.current?.click()}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*,video/*"
              style={{ display: 'none' }}
            />
            <div className="dropzone-inner">
              <div className="camera-icon-circle">
                <Camera size={28} />
              </div>
              <h4>Sube una foto o video al instante</h4>
              <p>Compresión automática WebP para fotos y soporte de video hasta 12 MB</p>
              <button type="button" className="btn-primary btn-sm">
                <Upload size={14} /> Seleccionar Foto o Video
              </button>
            </div>
          </div>

          <div className="upload-meta-form">
            <h4 className="meta-form-title font-serif">Detalles del Recuerdo</h4>
            <div className="form-group">
              <label>Tu Nombre o Familia (Opcional):</label>
              <input
                type="text"
                className="input-luxury"
                placeholder="Ej. Tía Graciela o Los Primos"
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Dedicatoria para {bride} y {groom}:</label>
              <textarea
                className="input-luxury"
                rows="2"
                placeholder="¡Qué vivan los novios! ¡Qué noche mágica!"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>

            {isUploading && (
              <div className="upload-progress-bar-wrap">
                <div className="progress-labels">
                  <span>Optimizando y guardando en vivo...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FEED MASONRY EN VIVO */}
      <div className="photos-feed-section">
        <div className="feed-header">
          <h3 className="font-serif">Galería en Tiempo Real ({photos.length} Recuerdos)</h3>
          <span className="live-pill">✨ En Vivo</span>
        </div>

        {photos.length === 0 ? (
          <div className="card-luxury" style={{ textAlign: 'center', padding: '4rem 1.5rem', color: 'var(--text-muted)' }}>
            <Camera size={42} color="var(--gold-500)" style={{ margin: '0 auto 1rem auto', display: 'block' }} />
            <h4 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--burgundy-800)', marginBottom: '0.5rem' }}>
              El Álbum está listo para los primeros recuerdos
            </h4>
            <p style={{ maxWidth: '520px', margin: '0 auto', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Sube tus fotos o videos desde el recuadro superior. Todos los recuerdos se guardan localmente en alta calidad y se pueden proyectar en pantalla completa.
            </p>
          </div>
        ) : (
          <div className="masonry-gallery">
            {photos.map((photo, index) => {
              const chip = statusChip(photo.status || 'approved');
              return (
                <div key={photo.id} className="masonry-item card-luxury">
                  <div className="photo-img-wrap" onClick={() => setSelectedIndex(index)}>
                    {photo.mediaType === 'video' ? (
                      <video src={photo.url} controls className="masonry-media" />
                    ) : (
                      <img src={photo.url} alt={photo.caption} loading="lazy" className="masonry-media" />
                    )}
                    <span className={`badge ${chip.cls}`} style={{ position: 'absolute', top: '10px', left: '10px' }}>
                      {chip.label}
                    </span>
                    {photo.mediaType === 'video' ? (
                      <span className="badge badge-burgundy" style={{ position: 'absolute', top: '10px', right: '10px' }}>
                        <Video size={12} /> Video
                      </span>
                    ) : (
                      <button type="button" className="expand-overlay-btn" title="Ampliar">
                        <Maximize2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="photo-card-body">
                    <div className="photo-author-row">
                      <span className="photo-author">📸 {photo.uploader}</span>
                      <span className="photo-time">{photo.time}</span>
                    </div>
                    <p className="photo-caption">{photo.caption}</p>

                    <div className="photo-footer-actions">
                      <button
                        type="button"
                        className="like-btn"
                        onClick={() => togglePhotoLike(photo.id)}
                      >
                        <Heart size={15} fill="var(--burgundy-700)" color="var(--burgundy-700)" />
                        <span>{photo.likes}</span>
                      </button>

                      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                        {photo.status !== 'approved' && (
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            title="Aprobar para web pública"
                            onClick={() => {
                              updatePhotoStatus(photo.id, 'approved');
                              toast.success('Recuerdo aprobado');
                            }}
                            style={{ color: '#1B5E38' }}
                          >
                            <Check size={14} />
                          </button>
                        )}
                        {photo.status !== 'hidden' && (
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            title="Ocultar de la web pública"
                            onClick={() => {
                              updatePhotoStatus(photo.id, 'hidden');
                              toast.info('Recuerdo ocultado de la web pública');
                            }}
                          >
                            <EyeOff size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-icon-subtle danger"
                          title="Eliminar recuerdo"
                          onClick={() => {
                            if (window.confirm(`¿Deseas eliminar este recuerdo de "${photo.uploader}"?`)) {
                              deletePhoto(photo.id);
                              toast.info('Recuerdo eliminado');
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* LIGHTBOX TÁCTIL */}
      {selectedPhoto && (
        <div className="lightbox-backdrop" onClick={() => setSelectedIndex(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setSelectedIndex(null)}>
              <X size={22} />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox-nav prev"
                  onClick={() => setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)}
                  aria-label="Anterior"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="lightbox-nav next"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
                  aria-label="Siguiente"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            {selectedPhoto.mediaType === 'video' ? (
              <video src={selectedPhoto.url} controls autoPlay className="lightbox-img" />
            ) : (
              <img src={selectedPhoto.url} alt="Recuerdo de boda" className="lightbox-img" />
            )}

            <div className="lightbox-info">
              <div>
                <h4 className="font-serif" style={{ color: 'var(--burgundy-800)', margin: 0 }}>{selectedPhoto.uploader}</h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>{selectedPhoto.caption}</p>
              </div>
              <button type="button" className="like-btn" onClick={() => togglePhotoLike(selectedPhoto.id)}>
                <Heart size={16} fill="var(--burgundy-700)" color="var(--burgundy-700)" />
                <span>{selectedPhoto.likes}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODO PROYECTOR */}
      {isSlideshowActive && approvedPhotos.length > 0 && (
        <div className="slideshow-fullscreen">
          <button type="button" className="slideshow-exit-btn" onClick={() => setIsSlideshowActive(false)}>
            <X size={22} /> Salir del Modo Proyector
          </button>

          <div className="slideshow-banner-top">
            <span className="slideshow-brand font-display">
              <em>💍 {bride} &amp; {groom}</em> — {meta.summary.dualEventsLine}
            </span>
            <span className="slideshow-counter">
              Recuerdo {currentSlideIndex + 1} de {approvedPhotos.length}
            </span>
          </div>

          <div className="slideshow-image-container">
            {approvedPhotos[currentSlideIndex]?.mediaType === 'video' ? (
              <video
                src={approvedPhotos[currentSlideIndex]?.url}
                controls
                autoPlay
                className="slideshow-main-img animate-fade-in"
                key={currentSlideIndex}
              />
            ) : (
              <img
                src={approvedPhotos[currentSlideIndex]?.url}
                alt="Slide"
                className="slideshow-main-img animate-fade-in"
                key={currentSlideIndex}
              />
            )}
          </div>

          <div className="slideshow-caption-footer">
            <h3 className="slide-uploader font-serif">{approvedPhotos[currentSlideIndex]?.uploader}</h3>
            <p className="slide-text">"{approvedPhotos[currentSlideIndex]?.caption}"</p>
          </div>
        </div>
      )}

      <style>{`
        .album-module-container {
          max-width: 1380px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .album-desc { color: var(--text-secondary); margin-top: 0.25rem; font-size: 0.92rem; }
        .upload-card {
          padding: 1.6rem;
          margin-bottom: 2rem;
          background: linear-gradient(135deg, #FFFFFF 0%, #FAF5EF 100%);
        }
        .upload-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.75rem;
        }
        .upload-dropzone {
          border: 1.5px dashed var(--gold-500);
          border-radius: var(--radius-md);
          background: rgba(249, 244, 235, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.25rem;
          cursor: pointer;
          text-align: center;
          transition: all 0.2s ease;
        }
        .upload-dropzone:hover {
          background: var(--burgundy-50);
          border-color: var(--burgundy-700);
        }
        .camera-icon-circle {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: var(--burgundy-700);
          color: #FCFBF9;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 0.85rem auto;
          box-shadow: 0 6px 18px rgba(110, 20, 40, 0.2);
        }
        .dropzone-inner h4 { font-size: 1.08rem; margin-bottom: 0.35rem; color: var(--burgundy-900); }
        .dropzone-inner p { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1rem; }
        .meta-form-title { font-size: 1.25rem; margin-bottom: 0.85rem; color: var(--burgundy-700); }
        .upload-progress-bar-wrap { margin-top: 0.85rem; }
        .progress-labels { display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; color: var(--burgundy-700); margin-bottom: 0.35rem; }
        .progress-track { height: 7px; background: #EAE2D6; border-radius: var(--radius-pill); overflow: hidden; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, var(--gold-500) 0%, var(--burgundy-700) 100%); transition: width 0.3s ease; }
        .feed-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.35rem; }
        .live-pill {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          font-weight: 700;
          font-size: 0.78rem;
          padding: 0.28rem 0.85rem;
          border-radius: var(--radius-pill);
        }
        .masonry-gallery {
          column-count: 3;
          column-gap: 1.35rem;
        }
        .masonry-item {
          break-inside: avoid;
          margin-bottom: 1.35rem;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: white;
        }
        .photo-img-wrap {
          position: relative;
          cursor: pointer;
          overflow: hidden;
          background: #F6F1EA;
        }
        .masonry-media {
          width: 100%;
          height: auto;
          max-height: 440px;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }
        .masonry-item:hover .masonry-media { transform: scale(1.03); }
        .expand-overlay-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(45, 35, 37, 0.65);
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .photo-card-body { padding: 1.05rem; }
        .photo-author-row { display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 0.4rem; }
        .photo-author { font-weight: 700; color: var(--burgundy-700); }
        .photo-time { color: var(--text-muted); }
        .photo-caption { font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 0.85rem; }
        .photo-footer-actions { display: flex; justify-content: space-between; align-items: center; }
        .like-btn {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          padding: 0.3rem 0.78rem;
          border-radius: var(--radius-pill);
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.82rem;
          font-weight: 600;
        }
        .lightbox-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(30, 14, 18, 0.92);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 1rem;
        }
        .lightbox-content {
          position: relative;
          max-width: 900px;
          width: 100%;
          max-height: 92vh;
          display: flex;
          flex-direction: column;
          background: #FCFBF9;
          border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .lightbox-img {
          width: 100%;
          max-height: 74vh;
          object-fit: contain;
          background: #1C1416;
        }
        .lightbox-close {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(45, 35, 37, 0.75);
          color: white;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 5;
        }
        .lightbox-nav {
          position: absolute;
          top: 42%;
          transform: translateY(-50%);
          background: rgba(255, 255, 255, 0.88);
          color: var(--burgundy-800);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 5;
        }
        .lightbox-nav.prev { left: 12px; }
        .lightbox-nav.next { right: 12px; }
        .lightbox-info {
          padding: 1.05rem 1.35rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }
        .slideshow-fullscreen {
          position: fixed;
          inset: 0;
          background: #1F080E;
          z-index: 10000;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          padding: 1rem;
        }
        .slideshow-exit-btn {
          position: absolute;
          top: 18px;
          right: 22px;
          background: rgba(255, 255, 255, 0.16);
          color: white;
          padding: 0.55rem 1.1rem;
          border-radius: var(--radius-pill);
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-weight: 600;
          z-index: 10;
        }
        .slideshow-banner-top {
          position: absolute;
          top: 22px;
          left: 28px;
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-wrap: wrap;
        }
        .slideshow-brand { font-size: 1.3rem; color: var(--champagne-200); }
        .slideshow-counter { font-size: 0.86rem; color: var(--champagne-300); }
        .slideshow-image-container { max-width: 88vw; max-height: 72vh; display: flex; align-items: center; justify-content: center; }
        .slideshow-main-img { max-width: 100%; max-height: 72vh; border-radius: 14px; border: 2px solid var(--gold-500); }
        .slideshow-caption-footer {
          position: absolute;
          bottom: 24px;
          text-align: center;
          background: rgba(45, 10, 20, 0.86);
          backdrop-filter: blur(8px);
          padding: 0.85rem 2.2rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--border-gold-bright);
          max-width: 90%;
        }
        .slide-uploader { font-size: 1.1rem; color: var(--champagne-200); margin-bottom: 0.15rem; }
        .slide-text { font-size: 0.94rem; color: #FCFBF9; }

        @media (max-width: 960px) {
          .masonry-gallery { column-count: 2; }
        }
        @media (max-width: 720px) {
          .upload-grid { grid-template-columns: 1fr; }
          .masonry-gallery { column-count: 1; }
          .slideshow-banner-top { display: none; }
        }
      `}</style>
    </div>
  );
};
