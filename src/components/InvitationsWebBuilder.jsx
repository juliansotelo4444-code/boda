import React, { useState, useRef } from 'react';
import {
  Share2,
  Copy,
  Check,
  Eye,
  QrCode,
  Heart,
  Music,
  Calendar,
  ListOrdered,
  Gift,
  Save,
  Upload,
  Trash2,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { compressAvatar } from '../utils/imageCompressor';
import { QrPassModal } from './QrPassModal';
import { PublicWeddingWeb } from './PublicWeddingWeb';
import { isUndecidedGuest } from '../utils/weddingMeta';

export const InvitationsWebBuilder = ({ setViewMode }) => {
  const {
    data,
    updateCouple,
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    syncAllData
  } = useWedding();
  const { toast } = useToast();

  const [activeEditorTab, setActiveEditorTab] = useState('cover'); // 'cover' | 'music' | 'events' | 'itinerary' | 'share'
  const [itineraryDay, setItineraryDay] = useState('party');
  const [newActivity, setNewActivity] = useState({ startTime: '22:00', title: '', location: '' });
  const [copiedLink, setCopiedLink] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [customGuestName, setCustomGuestName] = useState('');
  const [customSeats, setCustomSeats] = useState(2);
  const [selectedGuestId, setSelectedGuestId] = useState('');
  const [customPassCode, setCustomPassCode] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [previewWidth, setPreviewWidth] = useState('mobile'); // 'mobile' (390px) | 'card' (460px)

  const avatarInputRef = useRef(null);
  const audioInputRef = useRef(null);

  const couple = data.couple || {};
  const bride = couple.bride || 'Yanet';
  const groom = couple.groom || 'Julián';
  const civil = couple.civil || {};
  const party = couple.party || {};
  const music = couple.music || {
    enabled: true,
    trackTitle: 'Die With A Smile — Lady Gaga & Bruno Mars',
    songUrl: '/sounds/wedding-song.mp3'
  };
  const dressCode =
    typeof couple.dressCode === 'string'
      ? { title: couple.dressCode, description: '' }
      : couple.dressCode || {};
  const gifts = couple.gifts || {};

  const hasCustomAvatar = Boolean(couple.avatarUrl && couple.avatarUrl !== 'NONE');

  const guestsList = (data.guests || []).filter((g) => !isUndecidedGuest(g));
  const shareGuestLabel = customGuestName.trim() || 'Invitado Especial';
  const shareUrl = (() => {
    const params = new URLSearchParams();
    if (customGuestName.trim()) {
      params.set('invitado', customGuestName.trim());
      if (Number(customSeats) > 0) params.set('lugares', String(Number(customSeats)));
      if (customPassCode) params.set('pase', customPassCode);
    }
    params.set('vista', 'publica');
    return `${window.location.origin}/?${params.toString()}`;
  })();

  const handleSelectGuestFromList = (guestId) => {
    setSelectedGuestId(guestId);
    if (!guestId) {
      setCustomGuestName('');
      setCustomSeats(2);
      setCustomPassCode('');
      return;
    }
    const found = guestsList.find((g) => String(g.id) === String(guestId));
    if (found) {
      setCustomGuestName(found.name || '');
      setCustomSeats(found.maxAllowedSeats ?? (1 + (Number(found.companions) || 0)));
      setCustomPassCode(found.passCode || '');
    }
  };

  const previewPassGuest = {
    name: shareGuestLabel,
    maxAllowedSeats: Number(customSeats) || 2,
    companions: Math.max(0, (Number(customSeats) || 1) - 1),
    attendingCivil: civil.enabled !== false,
    attendingParty: party.enabled !== false,
    passCode: customPassCode || `YJ-${shareGuestLabel.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'VIP'}7`
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatar(file);
      updateCouple({ avatarUrl: compressed, heroImageUrl: compressed });
      toast.success('Retrato actualizado en vivo en la invitación');
    } catch {
      toast.error('No se pudo procesar la foto');
    } finally {
      e.target.value = '';
    }
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('El archivo MP3 supera los 10 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (dataUrl) {
        updateCouple({
          music: {
            ...music,
            songUrl: dataUrl,
            trackTitle: file.name.replace(/\.[^/.]+$/, '')
          }
        });
        toast.success(`Canción "${file.name}" aplicada en la invitación`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishLive = async () => {
    setIsPublishing(true);
    try {
      const res = await syncAllData();
      if (res?.success) {
        toast.success('¡Invitación pública guardada y sincronizada en vivo!');
      } else {
        toast.info('Cambios guardados localmente en tu invitación pública');
      }
    } catch {
      toast.error('No se pudo sincronizar con el servidor');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    toast.success('Enlace de la invitación pública copiado');
    setTimeout(() => setCopiedLink(false), 2400);
  };

  const dayEvents = (data.timeline || [])
    .filter((ev) => (itineraryDay === 'civil' ? ev.day === 'civil' : ev.day !== 'civil'))
    .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));

  const handleAddActivity = () => {
    if (!newActivity.title.trim()) {
      toast.error('Ingresá el nombre de la actividad');
      return;
    }
    const t = (newActivity.startTime || '21:00').trim();
    addTimelineEvent({
      day: itineraryDay,
      startTime: t,
      time: t.includes('hs') ? t : `${t} hs`,
      title: newActivity.title.trim(),
      location: newActivity.location.trim(),
      isPublic: true,
      orderIndex: dayEvents.length + 1
    });
    setNewActivity({ startTime: itineraryDay === 'civil' ? '12:00' : '22:30', title: '', location: '' });
    toast.success('Actividad agregada a la invitación');
  };

  const editorTabs = [
    { id: 'cover', label: 'Portada & Foto', icon: Heart },
    { id: 'music', label: 'Música & Historia', icon: Music },
    { id: 'events', label: 'Civil & Fiesta', icon: Calendar },
    { id: 'itinerary', label: 'Itinerario & Estilo', icon: ListOrdered },
    { id: 'share', label: 'Regalos, Cierre & Envío', icon: Gift }
  ];

  return (
    <div className="invitations-module-container animate-fade-in">
      {/* CABECERA */}
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">EDITOR EN VIVO DE LA INVITACIÓN OFICIAL</span>
          <h2 className="module-title font-serif">Invitación Digital Pública &amp; Pases QR</h2>
          <p className="subtitle-text">
            Todo lo que editás acá modifica directamente la <strong>Web Pública</strong> que verán tus invitados. La vista previa de la derecha es la invitación real en tiempo real.
          </p>
        </div>

        <div className="inv-builder-header-actions">
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => setShowQrModal(true)}
          >
            <QrCode size={15} /> Pase QR
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setViewMode('public')}
          >
            <Eye size={15} /> Abrir Web Pública
          </button>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={handlePublishLive}
            disabled={isPublishing}
          >
            <Save size={15} /> {isPublishing ? 'Publicando...' : 'Publicar Cambios'}
          </button>
        </div>
      </div>

      <div className="invitation-live-workspace">
        {/* COLUMNA IZQUIERDA: CONTROLES DIRECTOS SOBRE LA WEB PÚBLICA */}
        <div className="editor-controls card-luxury">
          <div className="editor-tabs-bar" role="tablist">
            {editorTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeEditorTab === tab.id}
                  className={`editor-tab-pill ${activeEditorTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveEditorTab(tab.id)}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: PORTADA & FOTO */}
          {activeEditorTab === 'cover' && (
            <div className="editor-pane animate-fade-in">
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre de la Novia</label>
                  <input
                    type="text"
                    value={bride}
                    onChange={(e) => updateCouple({ bride: e.target.value })}
                    placeholder="Yanet"
                  />
                </div>
                <div className="form-group">
                  <label>Nombre del Novio</label>
                  <input
                    type="text"
                    value={groom}
                    onChange={(e) => updateCouple({ groom: e.target.value })}
                    placeholder="Julián"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Texto del Botón de Portada</label>
                <input
                  type="text"
                  value={couple.coverButtonText ?? 'Abrir invitación con música'}
                  onChange={(e) => updateCouple({ coverButtonText: e.target.value })}
                  placeholder="Abrir invitación con música"
                />
              </div>

              <div className="form-group">
                <label>Frase de Bienvenida (antes del monograma {bride[0]} | {groom[0]})</label>
                <textarea
                  rows={3}
                  value={couple.invitationMessage ?? ''}
                  onChange={(e) => updateCouple({ invitationMessage: e.target.value })}
                  placeholder="Love never fails. Con inmensa alegría queremos invitarte a celebrar el comienzo de nuestra vida juntos."
                />
              </div>

              <div className="editor-photo-card">
                <div className="editor-photo-info">
                  <strong>Foto de Retrato en la Invitación</strong>
                  <small>
                    {hasCustomAvatar
                      ? 'Foto personalizada activa en la web pública.'
                      : 'Sin foto cargada: se muestra el marco editorial con monograma.'}
                  </small>
                </div>
                <div className="editor-photo-actions">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Upload size={14} /> {hasCustomAvatar ? 'Cambiar Foto' : 'Subir Foto'}
                  </button>
                  {couple.avatarUrl !== '/assets/couple.jpg' && (
                    <button
                      type="button"
                      className="btn-outline-subtle btn-sm"
                      onClick={() => {
                        updateCouple({ avatarUrl: '/assets/couple.jpg', heroImageUrl: '/assets/couple.jpg' });
                        toast.success('Foto oficial de Yanet & Julián restaurada');
                      }}
                    >
                      <RotateCcw size={13} /> Foto Oficial
                    </button>
                  )}
                  {hasCustomAvatar && (
                    <button
                      type="button"
                      className="btn-outline-subtle btn-sm"
                      onClick={() => {
                        updateCouple({ avatarUrl: 'NONE', heroImageUrl: 'NONE' });
                        toast.info('Foto quitada de la invitación');
                      }}
                    >
                      <Trash2 size={13} /> Quitar
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MÚSICA & HISTORIA */}
          {activeEditorTab === 'music' && (
            <div className="editor-pane animate-fade-in">
              <div className="editor-toggle-row">
                <div>
                  <strong>Reproductor Musical ("Dale play a nuestra canción")</strong>
                  <small>Mostrá u ocultá la canción de fondo en la invitación pública.</small>
                </div>
                <input
                  type="checkbox"
                  checked={music.enabled !== false}
                  onChange={(e) => updateCouple({ music: { ...music, enabled: e.target.checked } })}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
              </div>

              <div className="form-group">
                <label>Título y Artista de la Canción</label>
                <input
                  type="text"
                  value={music.trackTitle || ''}
                  onChange={(e) => updateCouple({ music: { ...music, trackTitle: e.target.value } })}
                  placeholder="Die With A Smile — Lady Gaga & Bruno Mars"
                />
              </div>

              <div className="editor-audio-actions">
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleAudioUpload}
                />
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => audioInputRef.current?.click()}
                >
                  <Music size={14} /> Subir MP3 Propio
                </button>
                {music.songUrl !== '/sounds/wedding-song.mp3' && (
                  <button
                    type="button"
                    className="btn-outline-subtle btn-sm"
                    onClick={() => {
                      updateCouple({
                        music: {
                          ...music,
                          trackTitle: 'Die With A Smile — Lady Gaga & Bruno Mars',
                          songUrl: '/sounds/wedding-song.mp3'
                        }
                      });
                      toast.info('Canción original restaurada');
                    }}
                  >
                    <RotateCcw size={13} /> Restaurar Original
                  </button>
                )}
              </div>

              <div className="form-group" style={{ marginTop: '1.1rem' }}>
                <label>Título de la Sección Historia</label>
                <input
                  type="text"
                  value={couple.storyHeadline ?? 'Nuestra Historia'}
                  onChange={(e) => updateCouple({ storyHeadline: e.target.value })}
                  placeholder="Nuestra Historia"
                />
              </div>

              <div className="form-group">
                <label>Relato de Nuestra Historia</label>
                <textarea
                  rows={5}
                  value={couple.storyNarrative ?? ''}
                  onChange={(e) => updateCouple({ storyNarrative: e.target.value })}
                  placeholder="Contá la historia de amor que leerán tus invitados..."
                />
              </div>
            </div>
          )}

          {/* TAB 3: CIVIL & FIESTA */}
          {activeEditorTab === 'events' && (
            <div className="editor-pane animate-fade-in">
              {/* BLOQUE CIVIL */}
              <div className="editor-subcard">
                <div className="editor-toggle-row" style={{ marginBottom: '0.85rem' }}>
                  <strong>💍 Ceremonia Civil</strong>
                  <label className="inline-check-label">
                    <input
                      type="checkbox"
                      checked={civil.enabled !== false}
                      onChange={(e) => updateCouple({ civil: { ...civil, enabled: e.target.checked } })}
                    />
                    Mostrar en invitación
                  </label>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Título</label>
                    <input
                      type="text"
                      value={civil.title || 'Ceremonia Civil'}
                      onChange={(e) => updateCouple({ civil: { ...civil, title: e.target.value } })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha y Hora</label>
                    <input
                      type="datetime-local"
                      value={(civil.date || '2027-10-08T11:30').substring(0, 16)}
                      onChange={(e) => updateCouple({ civil: { ...civil, date: e.target.value } })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Lugar / Registro Civil</label>
                    <input
                      type="text"
                      value={civil.venue || ''}
                      onChange={(e) => updateCouple({ civil: { ...civil, venue: e.target.value } })}
                      placeholder="Registro Civil de Ituzaingó"
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección</label>
                    <input
                      type="text"
                      value={civil.address || ''}
                      onChange={(e) => updateCouple({ civil: { ...civil, address: e.target.value } })}
                      placeholder="Ituzaingó, Buenos Aires"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Link Google Maps</label>
                  <input
                    type="url"
                    value={civil.mapsUrl || civil.mapUrl || ''}
                    onChange={(e) =>
                      updateCouple({ civil: { ...civil, mapsUrl: e.target.value, mapUrl: e.target.value } })
                    }
                    placeholder="https://maps.google.com/?q=..."
                  />
                </div>
              </div>

              {/* BLOQUE FIESTA */}
              <div className="editor-subcard" style={{ marginTop: '1rem' }}>
                <div className="editor-toggle-row" style={{ marginBottom: '0.85rem' }}>
                  <strong>🥂 Recepción &amp; Fiesta</strong>
                  <label className="inline-check-label">
                    <input
                      type="checkbox"
                      checked={party.enabled !== false}
                      onChange={(e) => updateCouple({ party: { ...party, enabled: e.target.checked } })}
                    />
                    Mostrar en invitación
                  </label>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Título</label>
                    <input
                      type="text"
                      value={party.title || 'Recepción & Fiesta'}
                      onChange={(e) => updateCouple({ party: { ...party, title: e.target.value } })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha y Hora</label>
                    <input
                      type="datetime-local"
                      value={(party.date || '2027-10-09T21:00').substring(0, 16)}
                      onChange={(e) =>
                        updateCouple({ date: e.target.value, party: { ...party, date: e.target.value } })
                      }
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Salón / Quinta</label>
                    <input
                      type="text"
                      value={party.venue || ''}
                      onChange={(e) =>
                        updateCouple({ venue: e.target.value, party: { ...party, venue: e.target.value } })
                      }
                      placeholder="Ituzaingó · Buenos Aires"
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección</label>
                    <input
                      type="text"
                      value={party.address || ''}
                      onChange={(e) =>
                        updateCouple({ address: e.target.value, party: { ...party, address: e.target.value } })
                      }
                      placeholder="Ituzaingó, Buenos Aires"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Link Google Maps</label>
                  <input
                    type="url"
                    value={party.mapsUrl || party.mapUrl || ''}
                    onChange={(e) =>
                      updateCouple({ party: { ...party, mapsUrl: e.target.value, mapUrl: e.target.value } })
                    }
                    placeholder="https://maps.google.com/?q=..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ITINERARIO & VESTIMENTA */}
          {activeEditorTab === 'itinerary' && (
            <div className="editor-pane animate-fade-in">
              <div className="editor-subcard">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong>🕒 Itinerario en Vivo</strong>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className={`mini-pill-btn ${itineraryDay === 'party' ? 'active' : ''}`}
                      onClick={() => setItineraryDay('party')}
                    >
                      Fiesta
                    </button>
                    <button
                      type="button"
                      className={`mini-pill-btn ${itineraryDay === 'civil' ? 'active' : ''}`}
                      onClick={() => setItineraryDay('civil')}
                    >
                      Civil
                    </button>
                  </div>
                </div>

                <div className="mini-itin-list">
                  {dayEvents.map((ev) => (
                    <div key={ev.id} className="mini-itin-row">
                      <input
                        type="text"
                        style={{ width: '78px' }}
                        value={ev.startTime || (ev.time ? ev.time.replace(/\s*hs$/i, '') : '')}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateTimelineEvent(ev.id, {
                            startTime: v,
                            time: v ? (v.includes('hs') ? v : `${v} hs`) : ''
                          });
                        }}
                        placeholder="21:00"
                      />
                      <input
                        type="text"
                        style={{ flex: 1 }}
                        value={ev.title || ''}
                        onChange={(e) => updateTimelineEvent(ev.id, { title: e.target.value })}
                        placeholder="Actividad"
                      />
                      <button
                        type="button"
                        className="btn-icon-subtle danger"
                        onClick={() => deleteTimelineEvent(ev.id)}
                        title="Eliminar"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mini-itin-add">
                  <input
                    type="text"
                    style={{ width: '82px' }}
                    placeholder="23:30"
                    value={newActivity.startTime}
                    onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                  />
                  <input
                    type="text"
                    style={{ flex: 1 }}
                    placeholder="Nueva actividad (ej. Brindis)"
                    value={newActivity.title}
                    onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                  />
                  <button type="button" className="btn-primary btn-sm" onClick={handleAddActivity}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="editor-subcard" style={{ marginTop: '1rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  <Sparkles size={15} color="var(--burgundy-700)" /> Código de Vestimenta (Dress Code)
                </strong>
                <div className="form-group">
                  <label>Estilo / Título</label>
                  <input
                    type="text"
                    value={dressCode.title || ''}
                    onChange={(e) => updateCouple({ dressCode: { ...dressCode, title: e.target.value } })}
                    placeholder="Elegante / Formal"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Nota para los invitados</label>
                  <textarea
                    rows={2}
                    value={dressCode.description || dressCode.tips || ''}
                    onChange={(e) => updateCouple({ dressCode: { ...dressCode, description: e.target.value } })}
                    placeholder="Los invitamos a vestir de gala..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REGALOS, CIERRE & ENVÍO PERSONALIZADO */}
          {activeEditorTab === 'share' && (
            <div className="editor-pane animate-fade-in">
              <div className="editor-subcard">
                <strong style={{ display: 'block', marginBottom: '0.75rem' }}>🎁 Regalos, RSVP &amp; Despedida</strong>
                <div className="form-group">
                  <label>Mensaje de Regalos</label>
                  <textarea
                    rows={2}
                    value={gifts.intro || ''}
                    onChange={(e) => updateCouple({ gifts: { ...gifts, intro: e.target.value } })}
                    placeholder="Tu presencia es nuestro mejor regalo..."
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Alias Bancario</label>
                    <input
                      type="text"
                      value={gifts.alias || couple.giftAlias || ''}
                      onChange={(e) =>
                        updateCouple({
                          giftAlias: e.target.value.toUpperCase(),
                          gifts: { ...gifts, alias: e.target.value.toUpperCase() }
                        })
                      }
                      placeholder="BODA.YANET.JULIAN"
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha Límite RSVP</label>
                    <input
                      type="text"
                      value={couple.rsvpDeadline || ''}
                      onChange={(e) => updateCouple({ rsvpDeadline: e.target.value })}
                      placeholder="1 de Septiembre de 2027"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Frase Superior de Cierre</label>
                    <input
                      type="text"
                      value={couple.thankYouKicker ?? 'Esperamos contar con tu presencia'}
                      onChange={(e) => updateCouple({ thankYouKicker: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Firma en Caligrafía</label>
                    <input
                      type="text"
                      value={couple.thankYouScript ?? '¡Muchas Gracias!'}
                      onChange={(e) => updateCouple({ thankYouScript: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="share-box-section">
                <span className="share-label">💌 Enviar Invitación Personalizada con el Nombre del Invitado</span>

                {guestsList.length > 0 && (
                  <div className="form-group">
                    <label>Elegir de tu lista de invitados ({guestsList.length})</label>
                    <select
                      value={selectedGuestId}
                      onChange={(e) => handleSelectGuestFromList(e.target.value)}
                    >
                      <option value="">— Escribir un nombre manualmente —</option>
                      {guestsList.map((g) => {
                        const pax = g.maxAllowedSeats ?? (1 + (Number(g.companions) || 0));
                        return (
                          <option key={g.id} value={g.id}>
                            {g.name} ({pax} {pax === 1 ? 'lugar' : 'lugares'})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label>Nombre del Invitado (aparece en portada, saludo y cierre)</label>
                    <input
                      type="text"
                      value={customGuestName}
                      onChange={(e) => {
                        setSelectedGuestId('');
                        setCustomPassCode('');
                        setCustomGuestName(e.target.value);
                      }}
                      placeholder="Ej. Familia Rossi / Sofía Gómez"
                    />
                  </div>
                  <div className="form-group">
                    <label>Lugares Reservados</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={customSeats}
                      onChange={(e) => setCustomSeats(Number(e.target.value) || 1)}
                    />
                  </div>
                </div>

                <div className="share-link-input-wrap">
                  <input type="text" readOnly value={shareUrl} />
                  <button type="button" className="btn-primary btn-sm" onClick={handleCopyLink}>
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    {copiedLink ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <div className="quick-share-buttons">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      `¡Hola${customGuestName.trim() ? ' ' + customGuestName.trim() : ''}! ${bride} y ${groom} te invitan a celebrar su boda. Mirá la invitación oficial y confirmá tu asistencia acá: ${shareUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-whatsapp"
                  >
                    <Share2 size={15} /> Compartir Invitación por WhatsApp
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: VISTA PREVIA EN VIVO DE LA WEB PÚBLICA REAL */}
        <div className="live-public-preview-column">
          <div className="preview-device-bar">
            <span className="preview-live-dot" />
            <Smartphone size={15} color="var(--burgundy-700)" />
            <strong>Vista Previa Real</strong>
            <div className="preview-width-switch">
              <button
                type="button"
                className={previewWidth === 'mobile' ? 'active' : ''}
                onClick={() => setPreviewWidth('mobile')}
              >
                Móvil
              </button>
              <button
                type="button"
                className={previewWidth === 'card' ? 'active' : ''}
                onClick={() => setPreviewWidth('card')}
              >
                Tarjetón
              </button>
            </div>
          </div>

          <div
            className="preview-phone-shell"
            style={{ maxWidth: previewWidth === 'mobile' ? '396px' : '468px', width: '100%', margin: '0 auto' }}
          >
            <div className="preview-device-notch" aria-hidden="true" />
            <div className="preview-phone-scroll">
              <PublicWeddingWeb
                previewMode={true}
                initialGuestName={customGuestName}
                initialSeats={customGuestName.trim() ? customSeats : null}
              />
            </div>
          </div>
        </div>
      </div>

      <QrPassModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        guest={previewPassGuest}
      />

      <style>{`
        .invitations-module-container {
          max-width: 1380px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .subtitle-text {
          color: var(--text-secondary);
          margin-top: 0.25rem;
          font-size: 0.9rem;
          max-width: 680px;
        }
        .inv-builder-header-actions {
          display: flex;
          gap: 0.6rem;
          flex-wrap: wrap;
          align-items: center;
        }
        .invitation-live-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 460px;
          gap: 2rem;
          margin-top: 1.4rem;
          align-items: start;
        }
        .editor-controls {
          padding: 1.5rem;
        }
        .editor-tabs-bar {
          display: flex;
          gap: 0.45rem;
          flex-wrap: wrap;
          margin-bottom: 1.35rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-gold-subtle);
        }
        .editor-tab-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.88rem;
          border-radius: 9999px;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          color: var(--text-secondary);
          font-size: 0.78rem;
          font-weight: 600;
        }
        .editor-tab-pill:hover {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
        }
        .editor-tab-pill.active {
          background: var(--burgundy-700);
          color: #FAF6F0;
          border-color: var(--burgundy-700);
        }
        .editor-pane {
          display: flex;
          flex-direction: column;
        }
        .editor-subcard {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 14px;
          padding: 1.1rem;
        }
        .editor-photo-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 14px;
          padding: 1rem 1.1rem;
          margin-top: 0.4rem;
        }
        .editor-photo-info strong,
        .editor-toggle-row strong {
          display: block;
          font-size: 0.88rem;
          color: var(--burgundy-900);
        }
        .editor-photo-info small,
        .editor-toggle-row small {
          display: block;
          font-size: 0.76rem;
          color: var(--text-secondary);
          margin-top: 0.15rem;
        }
        .editor-photo-actions,
        .editor-audio-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .editor-toggle-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .inline-check-label {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--burgundy-800);
          cursor: pointer;
        }
        .inline-check-label input {
          width: 16px !important;
          height: 16px !important;
          padding: 0 !important;
        }
        .mini-pill-btn {
          padding: 0.32rem 0.78rem;
          border-radius: 9999px;
          border: 1px solid var(--border-gold-subtle);
          background: #FFF;
          color: var(--burgundy-800);
          font-size: 0.75rem;
          font-weight: 600;
        }
        .mini-pill-btn.active {
          background: var(--burgundy-700);
          color: #FFF;
          border-color: var(--burgundy-700);
        }
        .mini-itin-list {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          margin-bottom: 0.85rem;
        }
        .mini-itin-row,
        .mini-itin-add {
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .share-box-section {
          margin-top: 1.25rem;
          padding-top: 1.25rem;
          border-top: 1px solid var(--border-gold-subtle);
        }
        .share-label {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--burgundy-800);
          display: block;
          margin-bottom: 0.7rem;
        }
        .share-link-input-wrap {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }
        .share-link-input-wrap input {
          flex: 1;
          font-size: 0.78rem;
        }
        .quick-share-buttons {
          display: flex;
          gap: 0.6rem;
        }
        .btn-whatsapp {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          background: #25D366;
          color: #FFFFFF;
          padding: 0.72rem 1rem;
          border-radius: 9999px;
          font-weight: 700;
          font-size: 0.86rem;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(37, 211, 102, 0.24);
        }
        .btn-whatsapp:hover {
          background: #1FB858;
        }

        /* COLUMNA DERECHA: MARCO DE VISTA PREVIA REAL */
        .live-public-preview-column {
          position: sticky;
          top: 96px;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .preview-device-bar {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.65rem 1rem;
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 14px;
          font-size: 0.82rem;
          color: var(--burgundy-900);
        }
        .preview-live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #16A34A;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.2);
          flex-shrink: 0;
        }
        .preview-width-switch {
          margin-left: auto;
          display: inline-flex;
          background: #F4ECE2;
          padding: 3px;
          border-radius: 9999px;
          border: 1px solid rgba(184, 107, 88, 0.25);
          gap: 2px;
        }
        .preview-width-switch button {
          padding: 0.22rem 0.65rem;
          border-radius: 9999px;
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--text-secondary);
          background: transparent;
        }
        .preview-width-switch button.active {
          background: var(--burgundy-700);
          color: #FAF6F0;
        }
        .preview-phone-shell {
          background: linear-gradient(160deg, #35141C 0%, #1E090E 100%);
          padding: 12px 10px 10px 10px;
          border-radius: 32px;
          box-shadow:
            0 28px 60px -12px rgba(45, 10, 18, 0.34),
            inset 0 1px 0 rgba(255, 255, 255, 0.14);
          border: 2px solid rgba(184, 107, 88, 0.45);
          transition: max-width 0.28s ease;
        }
        .preview-device-notch {
          width: 72px;
          height: 5px;
          border-radius: 999px;
          background: rgba(246, 239, 230, 0.26);
          margin: 0 auto 9px auto;
        }
        .preview-phone-scroll {
          height: 76vh;
          max-height: 760px;
          overflow-y: auto;
          border-radius: 20px;
          background: #FAF7F2;
          scrollbar-width: thin;
        }

        @media (max-width: 1060px) {
          .invitation-live-workspace {
            grid-template-columns: 1fr;
          }
          .live-public-preview-column {
            position: static;
          }
          .preview-phone-shell {
            max-width: 460px;
            width: 100%;
            margin: 0 auto;
          }
        }
      `}</style>
    </div>
  );
};
