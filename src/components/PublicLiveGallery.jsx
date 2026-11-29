import React, { useState, useRef } from 'react';
import { Camera, Upload, Heart, Maximize2, X, ChevronLeft, ChevronRight, Video, Sparkles } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { compressAlbumPhoto } from '../utils/imageCompressor';

export const PublicLiveGallery = () => {
  const { data, addPhoto, togglePhotoLike } = useWedding();
  const { toast } = useToast();

  const [uploaderName, setUploaderName] = useState('');
  const [caption, setCaption] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const fileInputRef = useRef(null);

  const approvedPhotos = (data.photos || []).filter((p) => (p.status || 'approved') === 'approved');
  const selectedPhoto = selectedIndex !== null ? approvedPhotos[selectedIndex] : null;
  const requiresModeration = Boolean(data.couple?.moderatePhotosBeforePublish);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    if (isVideo && file.size > 12 * 1024 * 1024) {
      toast.error('El video supera el tamaño máximo de 12 MB');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    try {
      let mediaUrl = '';
      if (isVideo) {
        mediaUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } else {
        mediaUrl = await compressAlbumPhoto(file);
      }

      addPhoto({
        url: mediaUrl,
        mediaType: isVideo ? 'video' : 'image',
        uploader: uploaderName.trim() || 'Invitado',
        caption: caption.trim() || `¡Celebrando con ${data.couple?.groom || 'Julián'} & ${data.couple?.bride || 'Yanet'}!`
      });

      setCaption('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      if (requiresModeration) {
        toast.info('Recuerdo enviado. Los novios lo aprobarán en instantes.');
      } else {
        toast.success('¡Tu recuerdo ya brilla en el álbum en vivo!');
      }
    } catch (err) {
      console.error('Error al subir archivo:', err);
      toast.error('No se pudo procesar tu foto o video');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section id="galeria-viva" className="pub-section card-luxury animate-fade-in">
      <div className="pub-section-head">
        <span className="editorial-kicker">ÁLBUM COLABORATIVO EN VIVO</span>
        <h2 className="pub-section-title font-serif">Captura y Comparte la Fiesta</h2>
        <p className="pub-section-sub">
          Sube fotos o videos espontáneos directamente desde tu celular durante el Civil y la Fiesta.
        </p>
      </div>

      {/* Subida rápida móvil */}
      <div className="pub-upload-box">
        <div className="pub-upload-inputs">
          <input
            type="text"
            className="input-luxury"
            placeholder="Tu nombre o familia (opcional)"
            value={uploaderName}
            onChange={(e) => setUploaderName(e.target.value)}
          />
          <input
            type="text"
            className="input-luxury"
            placeholder="Escribe una frase o dedicatoria..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleUpload}
          accept="image/*,video/*"
          style={{ display: 'none' }}
        />

        <button
          type="button"
          className="btn-primary"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          style={{ width: '100%', maxWidth: '340px', margin: '0.3rem auto 0 auto' }}
        >
          {isUploading ? (
            <>Optimizando recuerdo...</>
          ) : (
            <>
              <Upload size={16} /> Subir Foto o Video desde mi Celular
            </>
          )}
        </button>
      </div>

      {/* Grilla Masonry */}
      {approvedPhotos.length === 0 ? (
        <div className="pub-empty-gallery">
          <Camera size={38} color="var(--gold-500)" style={{ margin: '0 auto 0.65rem auto', display: 'block' }} />
          <h4 className="font-serif" style={{ color: 'var(--burgundy-800)', fontSize: '1.18rem' }}>
            ¡Sé el primero en inaugurar el álbum!
          </h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Las fotos del Civil (8 Oct) y de la Fiesta (9 Oct) aparecerán aquí en formato mosaico.
          </p>
        </div>
      ) : (
        <div className="pub-masonry">
          {approvedPhotos.map((photo, idx) => (
            <div key={photo.id} className="pub-masonry-card">
              <div className="pub-media-wrap" onClick={() => setSelectedIndex(idx)}>
                {photo.mediaType === 'video' ? (
                  <video src={photo.url} controls className="pub-masonry-img" />
                ) : (
                  <img src={photo.url} alt={photo.caption} loading="lazy" className="pub-masonry-img" />
                )}
                {photo.mediaType === 'video' ? (
                  <span className="pub-media-type-badge">
                    <Video size={11} /> Video
                  </span>
                ) : (
                  <span className="pub-expand-pill">
                    <Maximize2 size={13} />
                  </span>
                )}
              </div>
              <div className="pub-card-meta">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--burgundy-700)' }}>{photo.uploader}</strong>
                  <button
                    type="button"
                    className="pub-like-pill"
                    onClick={() => togglePhotoLike(photo.id)}
                  >
                    <Heart size={13} fill="var(--burgundy-700)" color="var(--burgundy-700)" /> {photo.likes || 0}
                  </button>
                </div>
                {photo.caption && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>{photo.caption}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {selectedPhoto && (
        <div className="pub-lightbox" onClick={() => setSelectedIndex(null)}>
          <div className="pub-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="pub-lb-close" onClick={() => setSelectedIndex(null)}>
              <X size={20} />
            </button>

            {approvedPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  className="pub-lb-nav prev"
                  onClick={() => setSelectedIndex((selectedIndex - 1 + approvedPhotos.length) % approvedPhotos.length)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  className="pub-lb-nav next"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % approvedPhotos.length)}
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            {selectedPhoto.mediaType === 'video' ? (
              <video src={selectedPhoto.url} controls autoPlay className="pub-lb-media" />
            ) : (
              <img src={selectedPhoto.url} alt={selectedPhoto.caption} className="pub-lb-media" />
            )}

            <div className="pub-lb-footer">
              <div>
                <strong style={{ color: 'var(--burgundy-800)' }}>{selectedPhoto.uploader}</strong>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '0.15rem 0 0 0' }}>{selectedPhoto.caption}</p>
              </div>
              <button type="button" className="pub-like-pill" onClick={() => togglePhotoLike(selectedPhoto.id)}>
                <Heart size={14} fill="var(--burgundy-700)" color="var(--burgundy-700)" /> {selectedPhoto.likes || 0}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .pub-upload-box {
          background: linear-gradient(135deg, #FFFDFB 0%, #FAF2EC 100%);
          border: 1px dashed rgba(196, 160, 98, 0.5);
          border-radius: 18px;
          padding: 1.35rem;
          text-align: center;
          margin-bottom: 1.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .pub-upload-inputs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .pub-empty-gallery {
          text-align: center;
          padding: 2.8rem 1rem;
          background: var(--surface-card-subtle);
          border-radius: 16px;
          border: 1px solid var(--border-gold-subtle);
        }
        .pub-masonry {
          column-count: 3;
          column-gap: 1.15rem;
        }
        .pub-masonry-card {
          break-inside: avoid;
          margin-bottom: 1.15rem;
          background: #FFFFFF;
          border-radius: 16px;
          border: 1px solid var(--border-gold-subtle);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }
        .pub-media-wrap {
          position: relative;
          cursor: pointer;
          background: #F6F1EA;
        }
        .pub-masonry-img {
          width: 100%;
          height: auto;
          max-height: 420px;
          object-fit: cover;
          display: block;
        }
        .pub-expand-pill {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(45, 35, 37, 0.65);
          color: #FFF;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .pub-media-type-badge {
          position: absolute;
          top: 8px;
          left: 8px;
          background: var(--burgundy-700);
          color: #FCFBF9;
          padding: 0.15rem 0.55rem;
          border-radius: 9999px;
          font-size: 0.7rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }
        .pub-card-meta {
          padding: 0.85rem 1rem;
        }
        .pub-like-pill {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          padding: 0.22rem 0.6rem;
          border-radius: 9999px;
          font-size: 0.76rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
        }
        .pub-lightbox {
          position: fixed;
          inset: 0;
          background: rgba(30, 14, 18, 0.92);
          backdrop-filter: blur(8px);
          z-index: 10500;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .pub-lightbox-inner {
          position: relative;
          max-width: 820px;
          width: 100%;
          background: #FCFBF9;
          border-radius: 20px;
          overflow: hidden;
        }
        .pub-lb-media {
          width: 100%;
          max-height: 70vh;
          object-fit: contain;
          background: #1C1416;
          display: block;
        }
        .pub-lb-close {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(45, 35, 37, 0.78);
          color: #FFF;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 5;
        }
        .pub-lb-nav {
          position: absolute;
          top: 42%;
          transform: translateY(-50%);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          color: var(--burgundy-800);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 5;
        }
        .pub-lb-nav.prev { left: 10px; }
        .pub-lb-nav.next { right: 10px; }
        .pub-lb-footer {
          padding: 1rem 1.25rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }
        @media (max-width: 860px) {
          .pub-masonry { column-count: 2; }
        }
        @media (max-width: 600px) {
          .pub-upload-inputs { grid-template-columns: 1fr; }
          .pub-masonry { column-count: 1; }
        }
      `}</style>
    </section>
  );
};
