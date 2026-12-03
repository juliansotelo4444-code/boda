import React, { useState } from 'react';
import { ShieldCheck, MessageCircleHeart, Camera, Check, EyeOff, Trash2, Heart, Video, Sparkles } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';

export const ModerationCenter = () => {
  const {
    data,
    updateCouple,
    updatePhotoStatus,
    deletePhoto,
    moderateWish,
    deleteWish,
    clearAllWishes,
  } = useWedding();
  const { toast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState('wishes'); // 'wishes' | 'photos'
  const [statusFilter, setStatusFilter] = useState('todos'); // 'todos' | 'approved' | 'pending' | 'hidden'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClearAllWishes, setConfirmClearAllWishes] = useState(false);

  const wishes = data.guestbook || [];
  const photos = data.photos || [];

  const filteredWishes = wishes.filter((w) => statusFilter === 'todos' || (w.status || 'approved') === statusFilter);
  const filteredPhotos = photos.filter((p) => statusFilter === 'todos' || (p.status || 'approved') === statusFilter);

  const pendingWishesCount = wishes.filter((w) => w.status === 'pending').length;
  const pendingPhotosCount = photos.filter((p) => p.status === 'pending').length;

  const statusLabel = (st) => {
    if (st === 'pending') return { text: 'Pendiente', cls: 'badge-warning' };
    if (st === 'hidden') return { text: 'Oculto', cls: 'badge-burgundy' };
    return { text: 'Aprobado', cls: 'badge-success' };
  };

  return (
    <div className="moderation-container animate-fade-in" style={{ maxWidth: '1320px', margin: '0 auto', padding: '2rem 1.25rem 4rem 1.25rem' }}>
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">CONTROL EDITORIAL DE INVITADOS</span>
          <h2 className="module-title font-serif">Moderación &amp; Muro de Buenos Deseos</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem' }}>
            Aprueba, oculta o elimina fotos del álbum en vivo y dedicatorias escritas por los invitados.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', background: '#F6F1EA', padding: '4px', borderRadius: '9999px', border: '1px solid var(--border-gold-subtle)' }}>
          <button
            type="button"
            onClick={() => setActiveSubTab('wishes')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              background: activeSubTab === 'wishes' ? 'var(--burgundy-700)' : 'transparent',
              color: activeSubTab === 'wishes' ? '#FCFBF9' : 'var(--text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <MessageCircleHeart size={15} />
            Buenos Deseos ({wishes.length})
            {pendingWishesCount > 0 && <span className="badge badge-warning" style={{ padding: '0.05rem 0.4rem' }}>{pendingWishesCount}</span>}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('photos')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              background: activeSubTab === 'photos' ? 'var(--burgundy-700)' : 'transparent',
              color: activeSubTab === 'photos' ? '#FCFBF9' : 'var(--text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Camera size={15} />
            Álbum en Vivo ({photos.length})
            {pendingPhotosCount > 0 && <span className="badge badge-warning" style={{ padding: '0.05rem 0.4rem' }}>{pendingPhotosCount}</span>}
          </button>
        </div>
      </div>

      {/* Barra de controles de pre-moderación y filtros */}
      <div className="card-luxury" style={{ padding: '1.1rem 1.4rem', marginBottom: '1.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'approved', label: 'Visibles / Aprobados' },
            { id: 'pending', label: 'Pendientes' },
            { id: 'hidden', label: 'Ocultos' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              style={{
                padding: '0.42rem 0.9rem',
                borderRadius: '9999px',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: statusFilter === f.id ? 'var(--burgundy-700)' : 'var(--surface-card-subtle)',
                color: statusFilter === f.id ? '#FCFBF9' : 'var(--text-secondary)',
                border: '1px solid var(--border-gold-subtle)',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {activeSubTab === 'wishes' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer', color: 'var(--burgundy-800)' }}>
              <input
                type="checkbox"
                checked={Boolean(data.couple?.moderateWishesBeforePublish)}
                onChange={(e) => {
                  updateCouple({ moderateWishesBeforePublish: e.target.checked });
                  toast.info(e.target.checked ? 'Los nuevos deseos requerirán tu aprobación' : 'Los deseos se publicarán automáticamente');
                }}
                style={{ width: '16px', height: '16px', accentColor: 'var(--burgundy-700)' }}
              />
              Revisar deseos antes de publicar en la web
            </label>

            {wishes.length > 0 && (
              confirmClearAllWishes ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    style={{ background: '#DC2626', borderColor: '#DC2626' }}
                    onClick={() => {
                      clearAllWishes();
                      setConfirmClearAllWishes(false);
                      setConfirmDeleteId(null);
                      toast.success('Todos los buenos deseos fueron eliminados');
                    }}
                  >
                    Confirmar vaciar ({wishes.length})
                  </button>
                  <button
                    type="button"
                    className="btn-outline-subtle btn-sm"
                    onClick={() => setConfirmClearAllWishes(false)}
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-outline-subtle btn-sm"
                  style={{ color: '#DC2626', borderColor: 'rgba(220, 38, 38, 0.3)' }}
                  onClick={() => setConfirmClearAllWishes(true)}
                >
                  <Trash2 size={13} /> Eliminar todos
                </button>
              )
            )}
          </div>
        ) : (
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 500, cursor: 'pointer', color: 'var(--burgundy-800)' }}>
            <input
              type="checkbox"
              checked={Boolean(data.couple?.moderatePhotosBeforePublish)}
              onChange={(e) => {
                updateCouple({ moderatePhotosBeforePublish: e.target.checked });
                toast.info(e.target.checked ? 'Las nuevas fotos requerirán aprobación previa' : 'Las fotos se mostrarán automáticamente en vivo');
              }}
              style={{ width: '16px', height: '16px', accentColor: 'var(--burgundy-700)' }}
            />
            Revisar fotos/videos antes de publicar en la web
          </label>
        )}
      </div>

      {/* SUBTAB 1: MODERACIÓN DE BUENOS DESEOS */}
      {activeSubTab === 'wishes' && (
        filteredWishes.length === 0 ? (
          <div className="card-luxury" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <Sparkles size={36} color="var(--gold-500)" style={{ margin: '0 auto 0.75rem auto' }} />
            <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--burgundy-800)' }}>
              No hay mensajes en esta categoría
            </h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Las dedicatorias enviadas por los invitados aparecerán aquí para que puedas gestionarlas.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.2rem' }}>
            {filteredWishes.map((wish) => {
              const badge = statusLabel(wish.status || 'approved');
              return (
                <div key={wish.id} className="card-luxury" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                      <span className={`badge ${badge.cls}`}>{badge.text}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--burgundy-600)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Heart size={13} fill="currentColor" /> {wish.hearts || 0}
                      </span>
                    </div>
                    <p className="font-display" style={{ fontSize: '1.08rem', fontStyle: 'italic', color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                      "{wish.message}"
                    </p>
                    <div>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--burgundy-800)', display: 'block' }}>{wish.author}</strong>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{wish.relation || 'Invitado'}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-gold-subtle)' }}>
                    {wish.status !== 'approved' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        style={{ flex: 1, borderColor: '#1B5E38', color: '#1B5E38' }}
                        onClick={() => {
                          moderateWish(wish.id, 'approved');
                          toast.success('Deseo aprobado y visible');
                        }}
                      >
                        <Check size={14} /> Aprobar
                      </button>
                    )}
                    {wish.status !== 'hidden' && (
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          moderateWish(wish.id, 'hidden');
                          toast.info('Deseo ocultado de la web pública');
                        }}
                      >
                        <EyeOff size={14} /> Ocultar
                      </button>
                    )}
                    {confirmDeleteId === `wish:${wish.id}` ? (
                      <div style={{ display: 'inline-flex', gap: '0.35rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          style={{ background: '#DC2626', borderColor: '#DC2626', padding: '0.32rem 0.68rem' }}
                          onClick={() => {
                            deleteWish(wish.id);
                            setConfirmDeleteId(null);
                            toast.success('Mensaje eliminado permanentemente');
                          }}
                        >
                          Borrar
                        </button>
                        <button
                          type="button"
                          className="btn-outline-subtle btn-sm"
                          style={{ padding: '0.32rem 0.6rem' }}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn-icon-subtle danger"
                        title="Eliminar permanentemente"
                        onClick={() => setConfirmDeleteId(`wish:${wish.id}`)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* SUBTAB 2: MODERACIÓN DE FOTOS Y VIDEOS */}
      {activeSubTab === 'photos' && (
        filteredPhotos.length === 0 ? (
          <div className="card-luxury" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <Camera size={36} color="var(--gold-500)" style={{ margin: '0 auto 0.75rem auto' }} />
            <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--burgundy-800)' }}>
              No hay recuerdos multimedia en esta categoría
            </h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Las fotos y videos subidos por los invitados aparecerán aquí para moderarlos en un clic.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '1.2rem' }}>
            {filteredPhotos.map((photo) => {
              const badge = statusLabel(photo.status || 'approved');
              return (
                <div key={photo.id} className="card-luxury" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <div style={{ position: 'relative', height: '200px', background: '#F5EFE8' }}>
                    {photo.mediaType === 'video' ? (
                      <video src={photo.url} controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <img src={photo.url} alt={photo.caption} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                    <span className={`badge ${badge.cls}`} style={{ position: 'absolute', top: '0.65rem', left: '0.65rem' }}>
                      {badge.text}
                    </span>
                    {photo.mediaType === 'video' && (
                      <span className="badge badge-burgundy" style={{ position: 'absolute', top: '0.65rem', right: '0.65rem' }}>
                        <Video size={12} /> Video
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.86rem', color: 'var(--burgundy-800)' }}>📸 {photo.uploader}</strong>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{photo.caption}</p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border-gold-subtle)' }}>
                      {photo.status !== 'approved' && (
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          style={{ flex: 1, borderColor: '#1B5E38', color: '#1B5E38' }}
                          onClick={() => {
                            updatePhotoStatus(photo.id, 'approved');
                            toast.success('Recuerdo aprobado');
                          }}
                        >
                          <Check size={14} /> Aprobar
                        </button>
                      )}
                      {photo.status !== 'hidden' && (
                        <button
                          type="button"
                          className="btn-outline btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => {
                            updatePhotoStatus(photo.id, 'hidden');
                            toast.info('Recuerdo ocultado');
                          }}
                        >
                          <EyeOff size={14} /> Ocultar
                        </button>
                      )}
                      {confirmDeleteId === `photo:${photo.id}` ? (
                        <div style={{ display: 'inline-flex', gap: '0.35rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            style={{ background: '#DC2626', borderColor: '#DC2626', padding: '0.32rem 0.68rem' }}
                            onClick={() => {
                              deletePhoto(photo.id);
                              setConfirmDeleteId(null);
                              toast.success('Recuerdo eliminado');
                            }}
                          >
                            Borrar
                          </button>
                          <button
                            type="button"
                            className="btn-outline-subtle btn-sm"
                            style={{ padding: '0.32rem 0.6rem' }}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-icon-subtle danger"
                          title="Eliminar"
                          onClick={() => setConfirmDeleteId(`photo:${photo.id}`)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};

export default ModerationCenter;
