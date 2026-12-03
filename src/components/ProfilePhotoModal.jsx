import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X, Check, Loader } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { compressAvatar, compressHero } from '../utils/imageCompressor';

export const ProfilePhotoModal = ({ isOpen, onClose, initialTab = 'avatar' }) => {
  const { data, updateCouple } = useWedding();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState(initialTab);

  const [avatarPreview, setAvatarPreview] = useState(
    data.couple?.avatarUrl && !data.couple.avatarUrl.includes('/assets/couple.jpg')
      ? data.couple.avatarUrl
      : ''
  );
  const [heroPreview, setHeroPreview] = useState(
    data.couple?.heroImageUrl && !data.couple.heroImageUrl.includes('/assets/hero-bg.jpg')
      ? data.couple.heroImageUrl
      : ''
  );
  const [urlInput, setUrlInput] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef(null);

  // Sincronizar previews cada vez que se abre el modal
  useEffect(() => {
    if (isOpen) {
      setAvatarPreview(
        data.couple?.avatarUrl && !data.couple.avatarUrl.includes('/assets/couple.jpg')
          ? data.couple.avatarUrl
          : ''
      );
      setHeroPreview(
        data.couple?.heroImageUrl && !data.couple.heroImageUrl.includes('/assets/hero-bg.jpg')
          ? data.couple.heroImageUrl
          : ''
      );
      setActiveTab(initialTab);
    }
  }, [isOpen, data.couple?.avatarUrl, data.couple?.heroImageUrl, initialTab]);

  if (!isOpen) return null;

  const samplePhotos = [
    { label: 'Yanet & Julián (Principal)', url: '/assets/couple.jpg' },
    { label: 'Palacio & Jardines (Paisaje)', url: '/assets/hero-bg.jpg' },
    { label: 'Brindis de Novios', url: '/assets/toast.jpg' },
    { label: 'Alianzas de Matrimonio', url: '/assets/rings.jpg' },
  ];

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      if (activeTab === 'avatar') {
        const compressed = await compressAvatar(file);
        setAvatarPreview(compressed);
      } else {
        const compressed = await compressHero(file);
        setHeroPreview(compressed);
      }
      toast.info('Imagen optimizada y lista para guardar');
    } catch (err) {
      console.warn('Error comprimiendo imagen:', err);
      toast.error('No se pudo procesar esta imagen');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    if (activeTab === 'avatar') {
      setAvatarPreview(urlInput.trim());
    } else {
      setHeroPreview(urlInput.trim());
    }
    setUrlInput('');
  };

  const handleSave = () => {
    updateCouple({
      avatarUrl: avatarPreview,
      heroImageUrl: heroPreview,
    });
    setSaveSuccess(true);
    toast.success('Fotografías actualizadas correctamente');
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 650);
  };

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
        <div className="modal-header">
          <div>
            <span className="editorial-kicker">IDENTIDAD VISUAL</span>
            <h3 className="font-serif" style={{ marginTop: '0.2rem' }}>
              Fotos de {data.couple?.bride || 'Yanet'} &amp; {data.couple?.groom || 'Julián'}
            </h3>
          </div>
          <button type="button" className="btn-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Selector de tipo de foto */}
        <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '1.25rem', background: '#F6F1EA', padding: '0.35rem', borderRadius: '9999px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('avatar')}
            style={{
              flex: 1,
              padding: '0.55rem 0.75rem',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.82rem',
              background: activeTab === 'avatar' ? 'var(--burgundy-700)' : 'transparent',
              color: activeTab === 'avatar' ? '#FCFBF9' : 'var(--text-secondary)',
            }}
          >
            👤 Foto de Perfil (Retrato)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hero')}
            style={{
              flex: 1,
              padding: '0.55rem 0.75rem',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.82rem',
              background: activeTab === 'hero' ? 'var(--burgundy-700)' : 'transparent',
              color: activeTab === 'hero' ? '#FCFBF9' : 'var(--text-secondary)',
            }}
          >
            🌄 Foto de Portada (Hero)
          </button>
        </div>

        {/* Vista Previa */}
        <div style={{ textAlign: 'center', marginBottom: '1.35rem', background: 'var(--surface-card-subtle)', padding: '1.2rem', borderRadius: '16px', border: '1px dashed var(--border-gold-bright)' }}>
          <span className="editorial-kicker" style={{ display: 'block', marginBottom: '0.65rem' }}>
            VISTA PREVIA ({activeTab === 'avatar' ? 'PERFIL' : 'PORTADA'})
          </span>

          {isProcessing ? (
            <div style={{ padding: '2rem', color: 'var(--burgundy-700)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <Loader size={24} className="animate-spin" />
              <span style={{ fontSize: '0.85rem' }}>Optimizando fotografía...</span>
            </div>
          ) : activeTab === 'avatar' ? (
            <div style={{ width: '124px', height: '124px', margin: '0 auto', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--gold-500)', boxShadow: '0 8px 24px rgba(110, 20, 40, 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF7F2' }}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="Perfil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--burgundy-700)', fontWeight: 600 }}>
                  {(data.couple?.bride || 'Y')[0]} | {(data.couple?.groom || 'J')[0]}
                </span>
              )}
            </div>
          ) : (
            <div style={{ width: '100%', height: '155px', borderRadius: '12px', overflow: 'hidden', border: '2px solid var(--gold-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg, #440C18 0%, #5B1322 100%)', color: '#FAF6F0' }}>
              {heroPreview ? (
                <img src={heroPreview} alt="Portada" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', letterSpacing: '0.08em' }}>
                  Fondo Editorial Bordó (Sin foto adicional)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Controles de carga */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.35rem' }}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            style={{ width: '100%' }}
          >
            <Upload size={16} /> Subir Foto desde Dispositivo / Móvil
          </button>

          <form onSubmit={handleApplyUrl} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="url"
              className="input-luxury"
              placeholder="O pega una URL de imagen (https://...)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              style={{ flex: 1, fontSize: '0.84rem' }}
            />
            <button type="submit" className="btn-outline btn-sm">
              Aplicar URL
            </button>
          </form>

          <div>
            <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Galería rápida:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              {samplePhotos.map((photo, i) => (
                <div
                  key={i}
                  title={photo.label}
                  onClick={() => {
                    if (activeTab === 'avatar') setAvatarPreview(photo.url);
                    else setHeroPreview(photo.url);
                  }}
                  style={{
                    height: '62px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: (activeTab === 'avatar' ? avatarPreview : heroPreview) === photo.url ? '2px solid var(--burgundy-700)' : '1px solid var(--border-gold-subtle)',
                  }}
                >
                  <img src={photo.url} alt={photo.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleSave}
            disabled={isProcessing}
            style={{ minWidth: '150px' }}
          >
            {saveSuccess ? (
              <>
                <Check size={16} /> ¡Guardado!
              </>
            ) : (
              <>
                <Camera size={16} /> Guardar Fotos
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoModal;
