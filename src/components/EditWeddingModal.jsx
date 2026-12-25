import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Heart, X, Check, Save, Sparkles, Gift, ShieldCheck, Plus, Trash2 } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { getWeddingMeta } from '../utils/weddingMeta';

const buildInitialForm = (couple = {}) => ({
  bride: couple.bride || 'Yanet',
  groom: couple.groom || 'Julián',
  rsvpDeadline: couple.rsvpDeadline || '1 de Septiembre de 2027',
  totalBudget: couple.totalBudget ?? 25000000,
  currency: couple.currency || 'ARS',
  storyHeadline: couple.storyHeadline || 'Nuestra Historia',
  storyNarrative: couple.storyNarrative || '',
  invitationMessage: couple.invitationMessage || '',
  moderatePhotosBeforePublish: Boolean(couple.moderatePhotosBeforePublish),
  moderateWishesBeforePublish: Boolean(couple.moderateWishesBeforePublish),
  civil: {
    enabled: couple.civil?.enabled ?? true,
    title: couple.civil?.title || 'Ceremonia Civil',
    date: couple.civil?.date || '2027-10-08T11:30:00',
    venue: couple.civil?.venue || 'Registro Civil de Ituzaingó',
    address: couple.civil?.address || 'Ituzaingó, Buenos Aires',
    mapsUrl: couple.civil?.mapsUrl || couple.civil?.mapUrl || '',
    wazeUrl: couple.civil?.wazeUrl || '',
    directions: couple.civil?.directions || '',
    parking: couple.civil?.parking || '',
  },
  party: {
    enabled: couple.party?.enabled ?? true,
    title: couple.party?.title || 'Recepción & Fiesta',
    date: couple.party?.date || couple.date || '2027-10-09T21:00:00',
    venue:
      couple.party?.venue && !couple.party.venue.includes('Palacio San Souci')
        ? couple.party.venue
        : 'Ituzaingó · Buenos Aires',
    address: couple.party?.address || couple.address || 'Ituzaingó, Buenos Aires',
    mapsUrl: couple.party?.mapsUrl || couple.party?.mapUrl || '',
    wazeUrl: couple.party?.wazeUrl || '',
    directions: couple.party?.directions || '',
    parking: couple.party?.parking || '',
  },
  dressCode: {
    title: typeof couple.dressCode === 'string' ? couple.dressCode : (couple.dressCode?.title || 'Elegante / Formal'),
    description: couple.dressCode?.description || '',
    womenTips: couple.dressCode?.womenTips || '',
    menTips: couple.dressCode?.menTips || '',
    weatherTip: couple.dressCode?.weatherTip || '',
    avoidedColors: Array.isArray(couple.dressCode?.avoidedColors)
      ? couple.dressCode.avoidedColors
      : [
          { name: 'Blanco Puro', hex: '#FFFFFF' },
          { name: 'Marfil', hex: '#F7F3E9' }
        ],
  },
  gifts: {
    intro: couple.gifts?.intro || '',
    alias: couple.gifts?.alias || couple.giftAlias || 'BODA.YANET.JULIAN',
    cbu: couple.gifts?.cbu || couple.giftCbu || '',
    bank: couple.gifts?.bank || couple.giftBank || 'Banco Santander / Mercado Pago',
    holder: couple.gifts?.holder || couple.giftAccountHolder || `${couple.bride || 'Yanet'} & ${couple.groom || 'Julián'}`,
  }
});

export const EditWeddingModal = ({ isOpen, onClose, initialTab = 'general' }) => {
  const { data, updateCouple } = useWedding();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [form, setForm] = useState(() => buildInitialForm(data.couple));
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#F5E6C8');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sincronizar con el estado global cada vez que el modal se abre
  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(data.couple));
      if (initialTab) setActiveTab(initialTab);
    }
  }, [isOpen, data.couple, initialTab]);

  if (!isOpen) return null;

  const meta = getWeddingMeta(data);

  const tabs = [
    { id: 'general', label: 'General & Historia', icon: Heart },
    { id: 'civil', label: `Civil (${meta.civil.parts.shortDate})`, icon: Calendar },
    { id: 'party', label: `Fiesta (${meta.party.parts.shortDate})`, icon: MapPin },
    { id: 'dresscode', label: 'Dress Code', icon: Sparkles },
    { id: 'gifts', label: 'Regalos & Moderación', icon: Gift },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    updateCouple({
      groom: form.groom,
      bride: form.bride,
      rsvpDeadline: form.rsvpDeadline,
      totalBudget: Number(form.totalBudget) || 0,
      currency: form.currency,
      storyHeadline: form.storyHeadline,
      storyNarrative: form.storyNarrative,
      invitationMessage: form.invitationMessage,
      moderatePhotosBeforePublish: form.moderatePhotosBeforePublish,
      moderateWishesBeforePublish: form.moderateWishesBeforePublish,
      civil: { ...form.civil, mapUrl: form.civil.mapsUrl },
      party: { ...form.party, mapUrl: form.party.mapsUrl },
      date: form.party.date,
      venue: form.party.venue,
      address: form.party.address,
      dressCode: form.dressCode,
      gifts: form.gifts,
      giftAlias: form.gifts.alias,
      giftCbu: form.gifts.cbu,
      giftBank: form.gifts.bank,
      giftAccountHolder: form.gifts.holder,
    });

    setSaveSuccess(true);
    toast.success('Configuración guardada y publicada en vivo');
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 550);
  };

  const handleAddAvoidedColor = () => {
    if (!newColorName.trim()) return;
    setForm((prev) => ({
      ...prev,
      dressCode: {
        ...prev.dressCode,
        avoidedColors: [...(prev.dressCode.avoidedColors || []), { name: newColorName.trim(), hex: newColorHex }]
      }
    }));
    setNewColorName('');
  };

  const handleRemoveAvoidedColor = (idx) => {
    setForm((prev) => ({
      ...prev,
      dressCode: {
        ...prev.dressCode,
        avoidedColors: (prev.dressCode.avoidedColors || []).filter((_, i) => i !== idx)
      }
    }));
  };

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="modal-luxury card-luxury"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '720px', width: '95%' }}
      >
        <div className="modal-header">
          <div>
            <span className="editorial-kicker">CONFIGURACIÓN CENTRALIZADA</span>
            <h3 className="font-serif" style={{ marginTop: '0.2rem' }}>
              Editar Boda (100% Dinámica)
            </h3>
          </div>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        {/* Navegación por Pestañas */}
        <div
          style={{
            display: 'flex',
            gap: '0.4rem',
            overflowX: 'auto',
            paddingBottom: '0.6rem',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border-gold-subtle)',
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '0.52rem 0.9rem',
                  borderRadius: '9999px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: isActive ? 'var(--burgundy-700)' : 'var(--surface-card-subtle)',
                  color: isActive ? '#FCFBF9' : 'var(--text-secondary)',
                  border: isActive ? '1px solid var(--burgundy-700)' : '1px solid var(--border-gold-subtle)',
                }}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* TAB 1: GENERAL & HISTORIA */}
          {activeTab === 'general' && (
            <div className="animate-fade-in">
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre de la Novia *</label>
                  <input
                    type="text"
                    required
                    value={form.bride}
                    onChange={(e) => setForm({ ...form, bride: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Nombre del Novio *</label>
                  <input
                    type="text"
                    required
                    value={form.groom}
                    onChange={(e) => setForm({ ...form, groom: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha Límite de Confirmación (RSVP)</label>
                  <input
                    type="text"
                    value={form.rsvpDeadline}
                    onChange={(e) => setForm({ ...form, rsvpDeadline: e.target.value })}
                    placeholder="Ej. 1 de Septiembre de 2027"
                  />
                </div>
                <div className="form-group">
                  <label>Presupuesto Meta &amp; Moneda</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.5rem' }}>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={form.totalBudget}
                      onChange={(e) => setForm({ ...form, totalBudget: Number(e.target.value) })}
                    />
                    <select
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    >
                      <option value="ARS">ARS ($)</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Titular de "Nuestra Historia"</label>
                <input
                  type="text"
                  value={form.storyHeadline}
                  onChange={(e) => setForm({ ...form, storyHeadline: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Narrativa de Nuestra Historia (Web Pública)</label>
                <textarea
                  rows="3"
                  value={form.storyNarrative}
                  onChange={(e) => setForm({ ...form, storyNarrative: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Mensaje de Dedicatoria (Invitación Digital)</label>
                <textarea
                  rows="2"
                  value={form.invitationMessage}
                  onChange={(e) => setForm({ ...form, invitationMessage: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* TAB 2: CIVIL (8 OCT) */}
          {activeTab === 'civil' && (
            <div className="animate-fade-in">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--burgundy-50)',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  marginBottom: '1rem',
                  border: '1px solid var(--border-burgundy-subtle)',
                }}
              >
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--burgundy-800)' }}>
                  Mostrar sección Ceremonia Civil (8 de Octubre) en Web Pública
                </span>
                <input
                  type="checkbox"
                  checked={form.civil.enabled}
                  onChange={(e) => setForm({ ...form, civil: { ...form.civil, enabled: e.target.checked } })}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--burgundy-700)' }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Título del Evento</label>
                  <input
                    type="text"
                    value={form.civil.title}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, title: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Fecha y Hora Exacta (Civil)</label>
                  <input
                    type="datetime-local"
                    value={form.civil.date ? form.civil.date.slice(0, 16) : '2027-10-08T11:30'}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, date: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Nombre del Registro Civil / Lugar</label>
                  <input
                    type="text"
                    value={form.civil.venue}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, venue: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Dirección Exacta</label>
                  <input
                    type="text"
                    value={form.civil.address}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, address: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Link Google Maps</label>
                  <input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={form.civil.mapsUrl}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, mapsUrl: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Link Waze</label>
                  <input
                    type="url"
                    placeholder="https://waze.com/ul?..."
                    value={form.civil.wazeUrl}
                    onChange={(e) => setForm({ ...form, civil: { ...form.civil, wazeUrl: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Indicaciones de Cómo Llegar</label>
                <textarea
                  rows="2"
                  value={form.civil.directions}
                  onChange={(e) => setForm({ ...form, civil: { ...form.civil, directions: e.target.value } })}
                />
              </div>

              <div className="form-group">
                <label>Información de Estacionamiento</label>
                <input
                  type="text"
                  value={form.civil.parking}
                  onChange={(e) => setForm({ ...form, civil: { ...form.civil, parking: e.target.value } })}
                />
              </div>
            </div>
          )}

          {/* TAB 3: FIESTA (9 OCT) */}
          {activeTab === 'party' && (
            <div className="animate-fade-in">
              <div className="form-row">
                <div className="form-group">
                  <label>Título de la Fiesta</label>
                  <input
                    type="text"
                    value={form.party.title}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, title: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Fecha y Hora Exacta (Gran Fiesta)</label>
                  <input
                    type="datetime-local"
                    value={form.party.date ? form.party.date.slice(0, 16) : '2027-10-09T18:00'}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, date: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Salón / Quinta</label>
                  <input
                    type="text"
                    required
                    value={form.party.venue}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, venue: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Dirección Exacta</label>
                  <input
                    type="text"
                    value={form.party.address}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, address: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Link Google Maps</label>
                  <input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={form.party.mapsUrl}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, mapsUrl: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Link Waze</label>
                  <input
                    type="url"
                    placeholder="https://waze.com/ul?..."
                    value={form.party.wazeUrl}
                    onChange={(e) => setForm({ ...form, party: { ...form.party, wazeUrl: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Indicaciones de Cómo Llegar</label>
                <textarea
                  rows="2"
                  value={form.party.directions}
                  onChange={(e) => setForm({ ...form, party: { ...form.party, directions: e.target.value } })}
                />
              </div>

              <div className="form-group">
                <label>Estacionamiento &amp; Valet Parking</label>
                <input
                  type="text"
                  value={form.party.parking}
                  onChange={(e) => setForm({ ...form, party: { ...form.party, parking: e.target.value } })}
                />
              </div>
            </div>
          )}

          {/* TAB 4: DRESS CODE & TIPS */}
          {activeTab === 'dresscode' && (
            <div className="animate-fade-in">
              <div className="form-group">
                <label>Etiqueta Sugerida</label>
                <input
                  type="text"
                  value={form.dressCode.title}
                  onChange={(e) => setForm({ ...form, dressCode: { ...form.dressCode, title: e.target.value } })}
                />
              </div>

              <div className="form-group">
                <label>Descripción General</label>
                <textarea
                  rows="2"
                  value={form.dressCode.description}
                  onChange={(e) => setForm({ ...form, dressCode: { ...form.dressCode, description: e.target.value } })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Recomendaciones Mujeres</label>
                  <textarea
                    rows="2"
                    value={form.dressCode.womenTips}
                    onChange={(e) => setForm({ ...form, dressCode: { ...form.dressCode, womenTips: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Recomendaciones Hombres</label>
                  <textarea
                    rows="2"
                    value={form.dressCode.menTips}
                    onChange={(e) => setForm({ ...form, dressCode: { ...form.dressCode, menTips: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Tip Climático / Calzado</label>
                <input
                  type="text"
                  value={form.dressCode.weatherTip}
                  onChange={(e) => setForm({ ...form, dressCode: { ...form.dressCode, weatherTip: e.target.value } })}
                />
              </div>

              {/* Colores a evitar */}
              <div style={{ background: 'var(--champagne-100)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-gold-subtle)' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--burgundy-800)' }}>
                  Paleta de Colores a Evitar (Reservados para los novios)
                </label>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {(form.dressCode.avoidedColors || []).map((c, idx) => (
                    <span
                      key={idx}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: '#FFF',
                        border: '1px solid var(--border-gold-subtle)',
                        padding: '0.3rem 0.65rem',
                        borderRadius: '9999px',
                        fontSize: '0.78rem',
                      }}
                    >
                      <span
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          background: c.hex,
                          border: '1px solid #CCC',
                        }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveAvoidedColor(idx)}
                        style={{ background: 'none', color: '#DC2626', display: 'inline-flex', padding: 0 }}
                        title="Quitar color"
                      >
                        <Trash2 size={12} />
                      </button>
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    style={{ width: '40px', height: '36px', padding: '2px', borderRadius: '8px', border: '1px solid var(--border-gold-subtle)' }}
                  />
                  <input
                    type="text"
                    placeholder="Nombre color (ej. Crema)"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="btn-secondary btn-sm" onClick={handleAddAvoidedColor}>
                    <Plus size={14} /> Agregar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REGALOS & MODERACIÓN */}
          {activeTab === 'gifts' && (
            <div className="animate-fade-in">
              <div className="form-group">
                <label>Mensaje de Introducción a Regalos</label>
                <textarea
                  rows="2"
                  value={form.gifts.intro}
                  onChange={(e) => setForm({ ...form, gifts: { ...form.gifts, intro: e.target.value } })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Alias Bancario / Billetera</label>
                  <input
                    type="text"
                    value={form.gifts.alias}
                    onChange={(e) => setForm({ ...form, gifts: { ...form.gifts, alias: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>CBU / CVU</label>
                  <input
                    type="text"
                    value={form.gifts.cbu}
                    onChange={(e) => setForm({ ...form, gifts: { ...form.gifts, cbu: e.target.value } })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Banco / Entidad</label>
                  <input
                    type="text"
                    value={form.gifts.bank}
                    onChange={(e) => setForm({ ...form, gifts: { ...form.gifts, bank: e.target.value } })}
                  />
                </div>
                <div className="form-group">
                  <label>Titular de la Cuenta</label>
                  <input
                    type="text"
                    value={form.gifts.holder}
                    onChange={(e) => setForm({ ...form, gifts: { ...form.gifts, holder: e.target.value } })}
                  />
                </div>
              </div>

              {/* Configuración de Moderación */}
              <div
                style={{
                  background: 'var(--burgundy-50)',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid var(--border-burgundy-subtle)',
                  marginTop: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem', color: 'var(--burgundy-800)', fontWeight: 600, fontSize: '0.86rem' }}>
                  <ShieldCheck size={16} /> Control y Moderación de Invitados
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.84rem', marginBottom: '0.55rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.moderatePhotosBeforePublish}
                    onChange={(e) => setForm({ ...form, moderatePhotosBeforePublish: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--burgundy-700)' }}
                  />
                  Aprobar manualmente las fotos/videos del álbum antes de mostrarse en vivo
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.84rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.moderateWishesBeforePublish}
                    onChange={(e) => setForm({ ...form, moderateWishesBeforePublish: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: 'var(--burgundy-700)' }}
                  />
                  Aprobar manualmente las dedicatorias del Muro de Buenos Deseos antes de publicarlas
                </label>
              </div>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" style={{ minWidth: '160px' }}>
              {saveSuccess ? (
                <>
                  <Check size={16} /> ¡Publicado!
                </>
              ) : (
                <>
                  <Save size={16} /> Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditWeddingModal;
