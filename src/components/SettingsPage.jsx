import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  Calendar,
  MapPin,
  Sparkles,
  Gift,
  ShieldCheck,
  Compass,
  Database,
  Camera,
  Upload,
  Check,
  Save,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  Download,
  RotateCcw,
  AlertCircle,
  Eye,
  EyeOff,
  Sliders,
  CheckCircle,
  Clock,
  Phone,
  User,
  Image as ImageIcon,
  Music,
  ListOrdered,
  ArrowUp,
  ArrowDown,
  KeyRound
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { compressAvatar, compressHero } from '../utils/imageCompressor';
import { getWeddingMeta } from '../utils/weddingMeta';

const buildFormDataFromStore = (data) => ({
  // Pareja & Datos Generales
  bride: data.couple?.bride || 'Yanet',
  groom: data.couple?.groom || 'Julián',
  heroImageUrl:
    data.couple?.heroImageUrl && data.couple.heroImageUrl !== 'NONE'
      ? data.couple.heroImageUrl
      : '/assets/couple.jpg',
  avatarUrl:
    data.couple?.avatarUrl && data.couple.avatarUrl !== 'NONE'
      ? data.couple.avatarUrl
      : '/assets/couple.jpg',
  storyHeadline: data.couple?.storyHeadline || 'Nuestra Historia',
  storyNarrative: data.couple?.storyNarrative || data.story?.description || '',
  invitationMessage: data.couple?.invitationMessage || '',
  coverButtonText: data.couple?.coverButtonText || 'Abrir invitación con música',
  thankYouKicker: data.couple?.thankYouKicker || 'Esperamos contar con tu presencia',
  thankYouScript: data.couple?.thankYouScript || '¡Muchas Gracias!',
  totalBudget: data.couple?.totalBudget ?? 25000000,
  currency: data.couple?.currency || 'ARS',
  rsvpDeadline: data.couple?.rsvpDeadline || '1 de Septiembre de 2027',
  music: {
    enabled: data.couple?.music?.enabled ?? true,
    trackTitle: data.couple?.music?.trackTitle || 'Die With A Smile — Lady Gaga & Bruno Mars',
    songUrl: data.couple?.music?.songUrl || '/sounds/wedding-song.mp3'
  },

  // Registro Civil (8 Oct 2027)
  civil: {
    enabled: data.couple?.civil?.enabled ?? true,
    title: data.couple?.civil?.title || 'Ceremonia Civil',
    date: data.couple?.civil?.date || '2027-10-08T11:30:00',
    venue: data.couple?.civil?.venue || 'Registro Civil de Ituzaingó',
    address: data.couple?.civil?.address || 'Ituzaingó, Buenos Aires',
    mapsUrl:
      data.couple?.civil?.mapsUrl ||
      data.couple?.civil?.mapUrl ||
      'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl:
      data.couple?.civil?.wazeUrl || 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
    directions:
      data.couple?.civil?.directions ||
      data.couple?.civil?.notes ||
      'Les pedimos llegar 15 minutos antes. Al salir celebraremos con lluvia de pétalos y fotos.',
    parking: data.couple?.civil?.parking || ''
  },

  // Gran Fiesta (9 Oct 2027)
  party: {
    enabled: data.couple?.party?.enabled ?? true,
    title: data.couple?.party?.title || 'Recepción & Fiesta',
    date: data.couple?.party?.date || data.couple?.date || '2027-10-09T21:00:00',
    venue:
      data.couple?.party?.venue && !data.couple.party.venue.includes('Palacio San Souci')
        ? data.couple.party.venue
        : 'Ituzaingó · Buenos Aires',
    address:
      data.couple?.party?.address && !data.couple.party.address.includes('San Fernando')
        ? data.couple.party.address
        : 'Ituzaingó, Buenos Aires',
    mapsUrl:
      data.couple?.party?.mapsUrl ||
      data.couple?.party?.mapUrl ||
      'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl:
      data.couple?.party?.wazeUrl || 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
    directions:
      data.couple?.party?.directions ||
      data.couple?.party?.notes ||
      'Recepción y cóctel de bienvenida a partir de las 21:00 hs.',
    parking: data.couple?.party?.parking || ''
  },

  // Dress Code & Tips
  dressCode: {
    title:
      typeof data.couple?.dressCode === 'string'
        ? data.couple.dressCode
        : data.couple?.dressCode?.title || 'Elegante / Formal',
    description:
      data.couple?.dressCode?.description ||
      data.couple?.dressCode?.tips ||
      'Los invitamos a vestir de gala para una noche inolvidable. Reservamos el blanco y marfil exclusivamente para la novia.',
    womenTips: data.couple?.dressCode?.womenTips || '',
    menTips: data.couple?.dressCode?.menTips || '',
    weatherTip: data.couple?.dressCode?.weatherTip || '',
    avoidedColors: Array.isArray(data.couple?.dressCode?.avoidedColors)
      ? data.couple.dressCode.avoidedColors
      : [
          { name: 'Blanco Puro', hex: '#FFFFFF' },
          { name: 'Marfil / Ivory', hex: '#F7F3E9' }
        ]
  },

  // Regalos & Datos Bancarios
  gifts: {
    intro:
      data.couple?.gifts?.intro ||
      'Tu presencia es nuestro mejor regalo. Si deseás hacernos un obsequio, podés ayudarnos a cumplir nuestra luna de miel en Bariloche.',
    alias: data.couple?.gifts?.alias || data.couple?.giftAlias || 'BODA.YANET.JULIAN',
    cbu: data.couple?.gifts?.cbu || data.couple?.giftCbu || '',
    bank: data.couple?.gifts?.bank || data.couple?.giftBank || 'Banco Santander / Mercado Pago',
    holder:
      data.couple?.gifts?.holder ||
      data.couple?.giftAccountHolder ||
      `${data.couple?.bride || 'Yanet'} & ${data.couple?.groom || 'Julián'}`
  },

  // Luna de Miel (Bariloche)
  honeymoon: {
    destination: data.honeymoon?.destination || 'San Carlos de Bariloche, Patagonia Argentina',
    dates: data.honeymoon?.dates || '12 al 21 de Octubre de 2027',
    budget: data.honeymoon?.budget ?? 4500000,
    description:
      data.honeymoon?.description ||
      'Lagos cristalinos, montañas nevadas, Circuito Chico, chocolaterías artesanales y atardeceres inolvidables frente al Lago Nahuel Huapi.'
  },

  // Moderación & Privacidad
  moderatePhotosBeforePublish: Boolean(data.couple?.moderatePhotosBeforePublish),
  moderateWishesBeforePublish: Boolean(data.couple?.moderateWishesBeforePublish)
});

export const SettingsPage = ({ onNavigateToPublic }) => {
  const {
    data,
    updateCouple,
    updateHoneymoon,
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    reorderTimelineEvents,
    updateUserPassword,
    sendTestNotification,
    resetToZero,
    currentUser,
    switchUser,
    syncAllData
  } = useWedding();
  const toast = useToast();

  // Subsección activa
  const [activeSubTab, setActiveSubTab] = useState('general');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#FFFFFF');

  // Estado para editor de Itinerario
  const [itineraryDayFilter, setItineraryDayFilter] = useState('party');
  const [newEventForm, setNewEventForm] = useState({
    startTime: '21:30',
    title: '',
    location: '',
    isPublic: true
  });

  // Estado para cambio de claves en pestaña Usuarios
  const [passwordInputs, setPasswordInputs] = useState({ yanet: '', julian: '' });
  const [showPasswords, setShowPasswords] = useState({ yanet: false, julian: false });

  // Estado del formulario completo
  const [formData, setFormData] = useState(() => buildFormDataFromStore(data));

  // Sincronizar el formulario cuando data cambia desde hidratación / otra pestaña,
  // SIN sobrescribir cambios locales sin guardar.
  useEffect(() => {
    if (data && data.couple && !hasUnsavedChanges) {
      setFormData(buildFormDataFromStore(data));
    }
  }, [data, hasUnsavedChanges]);

  // Manejo de carga de imágenes y audio
  const avatarInputRef = useRef(null);
  const heroInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  // Subir y comprimir avatar de novios
  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingImage(true);
    try {
      const compressed = await compressAvatar(file);
      setFormData((prev) => ({ ...prev, avatarUrl: compressed }));
      setHasUnsavedChanges(true);
      toast.success('Retrato de los novios cargado y optimizado');
    } catch (err) {
      toast.error('Error al procesar la imagen de perfil');
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  // Subir y comprimir foto de portada
  const handleHeroFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingImage(true);
    try {
      const compressed = await compressHero(file);
      setFormData((prev) => ({ ...prev, heroImageUrl: compressed }));
      setHasUnsavedChanges(true);
      toast.success('Foto de portada cargada y optimizada');
    } catch (err) {
      toast.error('Error al procesar la imagen de portada');
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  // Subir archivo MP3/audio local
  const handleAudioFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('El archivo de audio supera los 10 MB. Comprimilo en MP3 antes de subirlo.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (dataUrl) {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
        setFormData((prev) => ({
          ...prev,
          music: {
            ...prev.music,
            songUrl: dataUrl,
            trackTitle: prev.music.trackTitle || cleanTitle
          }
        }));
        setHasUnsavedChanges(true);
        toast.success(`Audio "${file.name}" cargado. Guardá los cambios para aplicarlo.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Agregar color a evitar en Dress Code
  const handleAddAvoidedColor = (e) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      dressCode: {
        ...prev.dressCode,
        avoidedColors: [
          ...prev.dressCode.avoidedColors,
          { name: newColorName.trim(), hex: newColorHex }
        ]
      }
    }));
    setNewColorName('');
    setHasUnsavedChanges(true);
  };

  // Quitar color a evitar
  const handleRemoveAvoidedColor = (index) => {
    setFormData((prev) => ({
      ...prev,
      dressCode: {
        ...prev.dressCode,
        avoidedColors: prev.dressCode.avoidedColors.filter((_, i) => i !== index)
      }
    }));
    setHasUnsavedChanges(true);
  };

  // Guardar configuración general
  const handleSaveAll = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);

    try {
      const civilPayload = {
        ...formData.civil,
        mapUrl: formData.civil.mapsUrl
      };
      const partyPayload = {
        ...formData.party,
        mapUrl: formData.party.mapsUrl
      };

      // 1. Actualizar configuración de la pareja y evento
      updateCouple({
        groom: formData.groom,
        bride: formData.bride,
        avatarUrl: formData.avatarUrl,
        heroImageUrl: formData.heroImageUrl,
        storyHeadline: formData.storyHeadline,
        storyNarrative: formData.storyNarrative,
        invitationMessage: formData.invitationMessage,
        coverButtonText: formData.coverButtonText,
        thankYouKicker: formData.thankYouKicker,
        thankYouScript: formData.thankYouScript,
        totalBudget: Number(formData.totalBudget) || 0,
        currency: formData.currency,
        rsvpDeadline: formData.rsvpDeadline,
        moderatePhotosBeforePublish: formData.moderatePhotosBeforePublish,
        moderateWishesBeforePublish: formData.moderateWishesBeforePublish,
        civil: civilPayload,
        party: partyPayload,
        date: partyPayload.date,
        venue: partyPayload.venue,
        address: partyPayload.address,
        dressCode: formData.dressCode,
        gifts: formData.gifts,
        giftAlias: formData.gifts.alias,
        giftCbu: formData.gifts.cbu,
        giftBank: formData.gifts.bank,
        giftAccountHolder: formData.gifts.holder,
        music: formData.music
      });

      // 2. Actualizar luna de miel
      updateHoneymoon({
        destination: formData.honeymoon.destination,
        dates: formData.honeymoon.dates,
        budget: Number(formData.honeymoon.budget) || 0,
        description: formData.honeymoon.description
      });

      // 3. Sincronizar en IndexedDB + BroadcastChannel + Nube
      if (syncAllData) {
        await syncAllData();
      }

      setHasUnsavedChanges(false);
      toast.success('¡Configuración guardada y publicada en vivo!');
    } catch (err) {
      console.error(err);
      toast.error('Ocurrió un error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };

  // Acciones del editor de Itinerario
  const dayTimelineEvents = (data.timeline || [])
    .filter((item) => (itineraryDayFilter === 'civil' ? item.day === 'civil' : item.day !== 'civil'))
    .sort((a, b) => {
      const orderA = Number.isFinite(Number(a.orderIndex)) ? Number(a.orderIndex) : 999;
      const orderB = Number.isFinite(Number(b.orderIndex)) ? Number(b.orderIndex) : 999;
      if (orderA !== orderB) return orderA - orderB;
      return String(a.startTime || a.time || '').localeCompare(String(b.startTime || b.time || ''));
    });

  const handleAddItineraryItem = () => {
    if (!newEventForm.title.trim()) {
      toast.error('Escribí el nombre de la actividad');
      return;
    }
    const timeClean = (newEventForm.startTime || '21:00').trim();
    addTimelineEvent({
      day: itineraryDayFilter,
      startTime: timeClean,
      time: timeClean.includes('hs') ? timeClean : `${timeClean} hs`,
      title: newEventForm.title.trim(),
      location: newEventForm.location.trim(),
      isPublic: newEventForm.isPublic,
      orderIndex: dayTimelineEvents.length + 1
    });
    setNewEventForm({
      startTime: itineraryDayFilter === 'civil' ? '12:00' : '22:00',
      title: '',
      location: '',
      isPublic: true
    });
    toast.success('Actividad agregada al itinerario en vivo');
  };

  const handleMoveItineraryItem = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= dayTimelineEvents.length) return;
    const orderedIds = dayTimelineEvents.map((ev) => ev.id);
    const [moved] = orderedIds.splice(index, 1);
    orderedIds.splice(targetIdx, 0, moved);
    reorderTimelineEvents(itineraryDayFilter, orderedIds);
  };

  // Exportar Backup JSON de toda la boda
  const handleExportBackup = () => {
    try {
      const backupData = JSON.stringify(data, null, 2);
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_boda_${formData.bride}_${formData.groom}_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Copia de seguridad descargada correctamente');
    } catch (err) {
      toast.error('No se pudo generar la copia de seguridad');
    }
  };

  // Importar Backup JSON
  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        if (parsed && parsed.couple) {
          if (
            window.confirm(
              '¿Estás seguro de restaurar este archivo de respaldo? Se reemplazarán los datos actuales de la boda.'
            )
          ) {
            localStorage.setItem('nuestro_gran_dia_data_clean', JSON.stringify(parsed));
            window.location.reload();
          }
        } else {
          toast.error('El archivo no parece tener una estructura válida de respaldo');
        }
      } catch (err) {
        toast.error('Error al leer el archivo JSON');
      }
    };
    reader.readAsText(file);
  };

  const meta = getWeddingMeta(data);

  const navSections = [
    { id: 'general', label: 'Pareja, Portada & Música', icon: Heart, desc: 'Nombres, fotos, historia, textos y audio' },
    { id: 'civil', label: `Civil (${meta.civil.parts.shortDate})`, icon: Calendar, desc: `${meta.civil.time} • lugar, mapas y visibilidad` },
    { id: 'party', label: `Fiesta (${meta.party.parts.shortDate})`, icon: MapPin, desc: `${meta.party.time} • salón, mapas y visibilidad` },
    { id: 'itinerary', label: 'Itinerario', icon: ListOrdered, desc: 'Actividades y horarios del Civil y Fiesta' },
    { id: 'dresscode', label: 'Dress Code & Tips', icon: Sparkles, desc: 'Código de vestimenta y colores' },
    { id: 'gifts', label: 'Regalos & Bancos', icon: Gift, desc: 'Alias, CBU, banco y titular' },
    { id: 'honeymoon', label: 'Luna de Miel', icon: Compass, desc: `${meta.honeymoon.shortDest}, fechas y presupuesto` },
    { id: 'moderation', label: 'Moderación & RSVP', icon: ShieldCheck, desc: 'Privacidad y fecha límite' },
    { id: 'users', label: 'Usuarios & Claves', icon: User, desc: `Perfiles de ${meta.bride} y ${meta.groom}, claves y sync` },
    { id: 'backup', label: 'Respaldos & Datos', icon: Database, desc: 'Copias de seguridad y estado' }
  ];

  return (
    <div className="settings-page-wrapper animate-fade-in">
      {/* CABECERA PRINCIPAL CON BOTÓN DE GUARDADO PERMANENTE */}
      <div className="settings-top-header card-luxury">
        <div className="settings-header-copy">
          <span className="settings-kicker">PANEL DE CONTROL EXCLUSIVO</span>
          <h1 className="settings-main-title font-serif">Configuración Integral de la Boda</h1>
          <p className="settings-subtitle">
            Acceso permanente a todos los datos y detalles de la boda sin ventanas emergentes. Todos los cambios se reflejan inmediatamente en la web pública de los invitados.
          </p>
        </div>

        <div className="settings-header-actions">
          {hasUnsavedChanges && (
            <span className="unsaved-badge animate-pulse">
              ⚠️ Tienes cambios pendientes
            </span>
          )}
          {onNavigateToPublic && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onNavigateToPublic}
            >
              <ExternalLink size={15} />
              <span>Ver Invitación</span>
            </button>
          )}
          <button
            type="button"
            className="btn-primary btn-save-prominent"
            onClick={handleSaveAll}
            disabled={isSaving}
          >
            <Save size={16} />
            <span>{isSaving ? 'Guardando...' : 'Guardar Todos los Cambios'}</span>
          </button>
        </div>
      </div>

      {/* DISPOSICIÓN PRINCIPAL: NAVEGADOR LATERAL + PANEL DE EDICIÓN */}
      <div className="settings-grid-layout">
        
        {/* BARRA LATERAL DE SECCIONES */}
        <aside className="settings-sidebar card-luxury">
          <div className="sidebar-title font-serif">Secciones de Ajustes</div>
          <nav className="settings-nav-list" aria-label="Secciones de configuración">
            {navSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSubTab === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  className={`settings-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveSubTab(sec.id)}
                >
                  <div className="nav-item-icon">
                    <Icon size={17} />
                  </div>
                  <div className="nav-item-text">
                    <strong className="nav-item-label">{sec.label}</strong>
                    <span className="nav-item-desc">{sec.desc}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* CONTENEDOR PRINCIPAL DEL FORMULARIO */}
        <main className="settings-main-panel">
          <form onSubmit={handleSaveAll} className="settings-form">

            {/* ============================================================== */}
            {/* SECCIÓN 1: PAREJA & PORTADA */}
            {/* ============================================================== */}
            {activeSubTab === 'general' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Heart size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Nombres, Portada &amp; Historia de Amor</h2>
                    <p className="section-desc">Configura los nombres principales, fotos de alta resolución y el relato que leerán tus invitados.</p>
                  </div>
                </div>

                {/* NOMBRES DE LOS NOVIOS */}
                <div className="form-row">
                  <div className="form-group">
                    <label>Nombre de la Novia *</label>
                    <input
                      type="text"
                      required
                      value={formData.bride}
                      onChange={(e) => {
                        setFormData({ ...formData, bride: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Yanet"
                    />
                  </div>
                  <div className="form-group">
                    <label>Nombre del Novio *</label>
                    <input
                      type="text"
                      required
                      value={formData.groom}
                      onChange={(e) => {
                        setFormData({ ...formData, groom: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Julián"
                    />
                  </div>
                </div>

                {/* GESTIÓN DE FOTOGRAFÍAS CON PREVIEW Y SUBIDA DIRECTA */}
                <div className="photos-management-grid">
                  {/* FOTO DE PERFIL / RETRATO */}
                  <div className="photo-box card-luxury">
                    <span className="photo-box-label">Retrato de la Pareja (Invitación)</span>
                    <div className="avatar-preview-wrapper">
                      {formData.avatarUrl && formData.avatarUrl !== 'NONE' ? (
                        <img
                          src={formData.avatarUrl}
                          alt="Retrato Pareja"
                          className="avatar-round-preview"
                        />
                      ) : (
                        <div className="photo-empty-crest">
                          <span>{(formData.bride || 'Y')[0]} | {(formData.groom || 'J')[0]}</span>
                        </div>
                      )}
                    </div>
                    <div className="photo-actions-group" style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        type="file"
                        accept="image/*"
                        ref={avatarInputRef}
                        style={{ display: 'none' }}
                        onChange={handleAvatarFile}
                      />
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => avatarInputRef.current?.click()}
                        disabled={isProcessingImage}
                      >
                        <Upload size={14} /> Subir Retrato
                      </button>
                      {formData.avatarUrl !== '/assets/couple.jpg' && (
                        <button
                          type="button"
                          className="btn-outline-subtle btn-sm"
                          onClick={() => {
                            setFormData({ ...formData, avatarUrl: '/assets/couple.jpg' });
                            setHasUnsavedChanges(true);
                          }}
                        >
                          <RotateCcw size={13} /> Foto Oficial
                        </button>
                      )}
                      {formData.avatarUrl && formData.avatarUrl !== 'NONE' && (
                        <button
                          type="button"
                          className="btn-outline-subtle btn-sm"
                          onClick={() => {
                            setFormData({ ...formData, avatarUrl: 'NONE' });
                            setHasUnsavedChanges(true);
                          }}
                        >
                          <Trash2 size={13} /> Quitar
                        </button>
                      )}
                    </div>
                    <div className="form-group" style={{ marginTop: '0.8rem' }}>
                      <label style={{ fontSize: '0.74rem' }}>O ingresar URL directa:</label>
                      <input
                        type="text"
                        placeholder="https://... (dejar vacío para mostrar monograma)"
                        value={formData.avatarUrl}
                        onChange={(e) => {
                          setFormData({ ...formData, avatarUrl: e.target.value });
                          setHasUnsavedChanges(true);
                        }}
                      />
                    </div>
                  </div>

                  {/* FOTO DE PORTADA / HERO BANNER */}
                  <div className="photo-box card-luxury">
                    <span className="photo-box-label">Foto de Portada Secundaria (Opcional)</span>
                    <div className="hero-preview-wrapper">
                      {formData.heroImageUrl && formData.heroImageUrl !== 'NONE' ? (
                        <img
                          src={formData.heroImageUrl}
                          alt="Portada Boda"
                          className="hero-landscape-preview"
                        />
                      ) : (
                        <div className="photo-empty-crest" style={{ borderRadius: 0 }}>
                          <span style={{ fontSize: '0.82rem', letterSpacing: '0.1em' }}>SIN IMAGEN ADICIONAL</span>
                        </div>
                      )}
                    </div>
                    <div className="photo-actions-group" style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        type="file"
                        accept="image/*"
                        ref={heroInputRef}
                        style={{ display: 'none' }}
                        onChange={handleHeroFile}
                      />
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => heroInputRef.current?.click()}
                        disabled={isProcessingImage}
                      >
                        <Upload size={14} /> Subir Portada
                      </button>
                      {formData.heroImageUrl && (
                        <button
                          type="button"
                          className="btn-outline-subtle btn-sm"
                          onClick={() => {
                            setFormData({ ...formData, heroImageUrl: '' });
                            setHasUnsavedChanges(true);
                          }}
                        >
                          <Trash2 size={13} /> Quitar
                        </button>
                      )}
                    </div>
                    <div className="form-group" style={{ marginTop: '0.8rem' }}>
                      <label style={{ fontSize: '0.74rem' }}>O ingresar URL directa:</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={formData.heroImageUrl}
                        onChange={(e) => {
                          setFormData({ ...formData, heroImageUrl: e.target.value });
                          setHasUnsavedChanges(true);
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* HISTORIA DE AMOR & TEXTOS DE LA INVITACIÓN */}
                <div className="form-group" style={{ marginTop: '1.2rem' }}>
                  <label>Título de la Historia</label>
                  <input
                    type="text"
                    value={formData.storyHeadline}
                    onChange={(e) => {
                      setFormData({ ...formData, storyHeadline: e.target.value });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Ej. Nuestra Historia"
                  />
                </div>

                <div className="form-group">
                  <label>Relato de Nuestra Historia</label>
                  <textarea
                    rows={4}
                    value={formData.storyNarrative}
                    onChange={(e) => {
                      setFormData({ ...formData, storyNarrative: e.target.value });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Escribe la dedicatoria o historia sobre cómo se conocieron y el significado de celebrar juntos..."
                  />
                </div>

                <div className="form-group">
                  <label>Frase de Bienvenida (bajo la portada, antes del monograma)</label>
                  <textarea
                    rows={2}
                    value={formData.invitationMessage}
                    onChange={(e) => {
                      setFormData({ ...formData, invitationMessage: e.target.value });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Love never fails. Con inmensa alegría queremos invitarte a celebrar el comienzo de nuestra vida juntos."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Texto del Botón de Portada</label>
                    <input
                      type="text"
                      value={formData.coverButtonText}
                      onChange={(e) => {
                        setFormData({ ...formData, coverButtonText: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Abrir invitación con música"
                    />
                  </div>
                  <div className="form-group">
                    <label>Frase Superior de Despedida</label>
                    <input
                      type="text"
                      value={formData.thankYouKicker}
                      onChange={(e) => {
                        setFormData({ ...formData, thankYouKicker: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Esperamos contar con tu presencia"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Firma de Cierre en Caligrafía</label>
                    <input
                      type="text"
                      value={formData.thankYouScript}
                      onChange={(e) => {
                        setFormData({ ...formData, thankYouScript: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="¡Muchas Gracias!"
                    />
                  </div>
                  <div className="form-group">
                    <label>Presupuesto General de la Boda ({formData.currency})</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.totalBudget}
                      onChange={(e) => {
                        setFormData({ ...formData, totalBudget: Number(e.target.value) || 0 });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                </div>

                {/* CANCIÓN DE BODAS Y AUDIO */}
                <div style={{ marginTop: '1.5rem', paddingTop: '1.2rem', borderTop: '1px solid #EFE5D8' }}>
                  <div className="switch-card" style={{ marginBottom: '1rem' }}>
                    <div className="switch-info">
                      <strong className="switch-title">🎵 Reproductor Musical en la Invitación</strong>
                      <p className="switch-desc">
                        Activa o desactiva la música de fondo y el reproductor "Dale play a nuestra canción".
                      </p>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={formData.music?.enabled !== false}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            music: { ...formData.music, enabled: e.target.checked }
                          });
                          setHasUnsavedChanges(true);
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Título y Artista de la Canción</label>
                      <input
                        type="text"
                        value={formData.music?.trackTitle || ''}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            music: { ...formData.music, trackTitle: e.target.value }
                          });
                          setHasUnsavedChanges(true);
                        }}
                        placeholder="Ej. Die With A Smile — Lady Gaga & Bruno Mars"
                      />
                    </div>
                    <div className="form-group">
                      <label>Ruta o URL del Archivo de Audio (MP3)</label>
                      <input
                        type="text"
                        value={
                          formData.music?.songUrl?.startsWith('data:audio')
                            ? '(Archivo MP3 personalizado cargado)'
                            : formData.music?.songUrl || ''
                        }
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            music: { ...formData.music, songUrl: e.target.value }
                          });
                          setHasUnsavedChanges(true);
                        }}
                        placeholder="/sounds/wedding-song.mp3"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                    <input
                      type="file"
                      accept="audio/*"
                      ref={audioInputRef}
                      style={{ display: 'none' }}
                      onChange={handleAudioFile}
                    />
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => audioInputRef.current?.click()}
                    >
                      <Music size={14} /> Subir Archivo MP3 Propio
                    </button>
                    {formData.music?.songUrl !== '/sounds/wedding-song.mp3' && (
                      <button
                        type="button"
                        className="btn-outline-subtle btn-sm"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            music: {
                              ...formData.music,
                              trackTitle: 'Die With A Smile — Lady Gaga & Bruno Mars',
                              songUrl: '/sounds/wedding-song.mp3'
                            }
                          });
                          setHasUnsavedChanges(true);
                        }}
                      >
                        <RotateCcw size={13} /> Restaurar Canción Original
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 2: REGISTRO CIVIL (8 OCTUBRE 2027) */}
            {/* ============================================================== */}
            {activeSubTab === 'civil' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Calendar size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Ceremonia Civil</h2>
                    <p className="section-desc">Datos oficiales del Registro Civil, fecha, horario, mapas e indicaciones para los invitados.</p>
                  </div>
                </div>

                <div className="switch-card" style={{ marginBottom: '1.2rem' }}>
                  <div className="switch-info">
                    <strong className="switch-title">Mostrar Ceremonia Civil en la Invitación</strong>
                    <p className="switch-desc">Si lo desactivás, se ocultará el bloque del Civil en la invitación, calendario y formulario RSVP.</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={formData.civil.enabled !== false}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, enabled: e.target.checked }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Título de la Ceremonia</label>
                    <input
                      type="text"
                      value={formData.civil.title}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, title: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha y Hora Exacta (Civil) *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.civil.date ? formData.civil.date.substring(0, 16) : '2027-10-08T11:30'}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, date: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Lugar / Sala del Registro Civil *</label>
                    <input
                      type="text"
                      required
                      value={formData.civil.venue}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, venue: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Registro Civil de Ituzaingó"
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección Exacta *</label>
                    <input
                      type="text"
                      required
                      value={formData.civil.address}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, address: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Ituzaingó, Buenos Aires"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Enlace Directo a Google Maps</label>
                    <input
                      type="url"
                      value={formData.civil.mapsUrl}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, mapsUrl: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="https://maps.google.com/?q=..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Enlace Directo a Waze</label>
                    <input
                      type="url"
                      value={formData.civil.wazeUrl}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          civil: { ...formData.civil, wazeUrl: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="https://waze.com/ul?q=..."
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Indicaciones de Llegada y Puntualidad</label>
                  <textarea
                    rows={3}
                    value={formData.civil.directions}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        civil: { ...formData.civil, directions: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Les pedimos llegar 15 minutos antes para ubicarse en el salón..."
                  />
                </div>

                <div className="form-group">
                  <label>Información de Estacionamiento (Civil)</label>
                  <input
                    type="text"
                    value={formData.civil.parking}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        civil: { ...formData.civil, parking: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Estacionamiento cercano o recomendaciones de acceso..."
                  />
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 3: GRAN FIESTA (9 OCTUBRE 2027) */}
            {/* ============================================================== */}
            {activeSubTab === 'party' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><MapPin size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Recepción &amp; Gran Fiesta</h2>
                    <p className="section-desc">Ubicación del salón o quinta, fecha, horario de recepción, links GPS y datos de acceso.</p>
                  </div>
                </div>

                <div className="switch-card" style={{ marginBottom: '1.2rem' }}>
                  <div className="switch-info">
                    <strong className="switch-title">Mostrar Recepción &amp; Fiesta en la Invitación</strong>
                    <p className="switch-desc">Permite mostrar u ocultar el bloque de la fiesta en la invitación pública.</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={formData.party.enabled !== false}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, enabled: e.target.checked }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Título del Evento Principal</label>
                    <input
                      type="text"
                      value={formData.party.title}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, title: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Fecha y Hora de la Fiesta *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.party.date ? formData.party.date.substring(0, 16) : '2027-10-09T21:00'}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, date: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Nombre del Salón / Quinta *</label>
                    <input
                      type="text"
                      required
                      value={formData.party.venue}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, venue: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Quinta / Salón en Ituzaingó"
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección Completa *</label>
                    <input
                      type="text"
                      required
                      value={formData.party.address}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, address: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Ituzaingó, Buenos Aires"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Enlace Directo a Google Maps</label>
                    <input
                      type="url"
                      value={formData.party.mapsUrl}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, mapsUrl: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="https://maps.google.com/?q=..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Enlace Directo a Waze</label>
                    <input
                      type="url"
                      value={formData.party.wazeUrl}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          party: { ...formData.party, wazeUrl: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="https://waze.com/ul?q=..."
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Instrucciones de Acceso y Portón</label>
                  <textarea
                    rows={3}
                    value={formData.party.directions}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        party: { ...formData.party, directions: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Recepción de bienvenida, código de acceso o referencia para los invitados..."
                  />
                </div>

                <div className="form-group">
                  <label>Estacionamiento y Valet Parking</label>
                  <input
                    type="text"
                    value={formData.party.parking}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        party: { ...formData.party, parking: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Estacionamiento privado gratuito dentro del predio con seguridad..."
                  />
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 3B: ITINERARIO DE ACTIVIDADES (CIVIL & FIESTA) */}
            {/* ============================================================== */}
            {activeSubTab === 'itinerary' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><ListOrdered size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Itinerario de Actividades (En Vivo)</h2>
                    <p className="section-desc">
                      Editá horarios, títulos, ubicaciones, orden y visibilidad de cada momento del Civil y de la Fiesta. Los cambios se aplican al instante en la invitación.
                    </p>
                  </div>
                </div>

                <div className="itinerary-day-switcher">
                  <button
                    type="button"
                    className={`itinerary-day-btn ${itineraryDayFilter === 'party' ? 'active' : ''}`}
                    onClick={() => setItineraryDayFilter('party')}
                  >
                    🎉 Itinerario Fiesta ({(data.timeline || []).filter((t) => t.day !== 'civil').length})
                  </button>
                  <button
                    type="button"
                    className={`itinerary-day-btn ${itineraryDayFilter === 'civil' ? 'active' : ''}`}
                    onClick={() => setItineraryDayFilter('civil')}
                  >
                    💍 Itinerario Civil ({(data.timeline || []).filter((t) => t.day === 'civil').length})
                  </button>
                </div>

                <div className="itinerary-editor-list">
                  {dayTimelineEvents.length === 0 ? (
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                      Todavía no hay actividades cargadas para esta jornada. Agregá la primera abajo.
                    </p>
                  ) : (
                    dayTimelineEvents.map((ev, idx) => (
                      <div key={ev.id} className="itinerary-editor-row">
                        <div className="itinerary-order-controls">
                          <button
                            type="button"
                            className="btn-icon-mini"
                            onClick={() => handleMoveItineraryItem(idx, -1)}
                            disabled={idx === 0}
                            title="Subir"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-mini"
                            onClick={() => handleMoveItineraryItem(idx, 1)}
                            disabled={idx === dayTimelineEvents.length - 1}
                            title="Bajar"
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>

                        <input
                          type="text"
                          className="itinerary-time-input"
                          value={ev.startTime || (ev.time ? ev.time.replace(/\s*hs$/i, '') : '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateTimelineEvent(ev.id, {
                              startTime: val,
                              time: val ? (val.includes('hs') ? val : `${val} hs`) : ''
                            });
                          }}
                          placeholder="21:00"
                          title="Horario"
                        />

                        <input
                          type="text"
                          className="itinerary-title-input"
                          value={ev.title || ''}
                          onChange={(e) => updateTimelineEvent(ev.id, { title: e.target.value })}
                          placeholder="Nombre de la actividad"
                        />

                        <input
                          type="text"
                          className="itinerary-loc-input"
                          value={ev.location || ''}
                          onChange={(e) => updateTimelineEvent(ev.id, { location: e.target.value })}
                          placeholder="Lugar (opcional)"
                        />

                        <label className="itinerary-public-check" title="Mostrar en la invitación pública">
                          <input
                            type="checkbox"
                            checked={ev.isPublic !== false}
                            onChange={(e) => updateTimelineEvent(ev.id, { isPublic: e.target.checked })}
                          />
                          <span>Público</span>
                        </label>

                        <button
                          type="button"
                          className="btn-icon-mini danger"
                          onClick={() => {
                            deleteTimelineEvent(ev.id);
                            toast.info('Actividad eliminada del itinerario');
                          }}
                          title="Eliminar actividad"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="itinerary-add-box">
                  <strong className="field-bold-label">
                    Agregar nueva actividad a {itineraryDayFilter === 'civil' ? 'Civil' : 'Fiesta'}:
                  </strong>
                  <div className="itinerary-add-grid">
                    <input
                      type="text"
                      placeholder="Horario (ej. 23:30)"
                      value={newEventForm.startTime}
                      onChange={(e) => setNewEventForm({ ...newEventForm, startTime: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Actividad (ej. Carnaval Carioca)"
                      value={newEventForm.title}
                      onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Ubicación (opcional)"
                      value={newEventForm.location}
                      onChange={(e) => setNewEventForm({ ...newEventForm, location: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={handleAddItineraryItem}
                    >
                      <Plus size={14} /> Agregar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 4: DRESS CODE & TIPS */}
            {/* ============================================================== */}
            {activeSubTab === 'dresscode' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Sparkles size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Código de Vestimenta (Dress Code) &amp; Guía de Estilo</h2>
                    <p className="section-desc">Establece la vestimenta sugerida, colores reservados exclusivamente para los novios y tips climáticos.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Título del Dress Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.dressCode.title}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        dressCode: { ...formData.dressCode, title: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Ej. Elegante / Formal de Noche / Black Tie"
                  />
                </div>

                <div className="form-group">
                  <label>Descripción General de la Vestimenta</label>
                  <textarea
                    rows={3}
                    value={formData.dressCode.description}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        dressCode: { ...formData.dressCode, description: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Nos encantaría que luzcas tu mejor atuendo de gala para vivir juntos una noche mágica..."
                  />
                </div>

                {/* COLORES RESERVADOS PARA LOS NOVIOS */}
                <div className="avoided-colors-manager">
                  <label className="field-bold-label">Colores Reservados para los Novios (a evitar por los invitados):</label>
                  <div className="color-chips-list">
                    {formData.dressCode.avoidedColors.map((col, idx) => (
                      <div key={idx} className="color-chip-pill">
                        <span className="color-circle" style={{ background: col.hex }}></span>
                        <span className="color-chip-name">{col.name}</span>
                        <button
                          type="button"
                          className="btn-remove-color"
                          onClick={() => handleRemoveAvoidedColor(idx)}
                          title="Quitar color"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* FORMULARIO AGREGAR COLOR */}
                  <div className="add-color-bar">
                    <input
                      type="text"
                      placeholder="Nombre del color (ej. Blanco Puro, Marfil)"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                    />
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      title="Seleccionar tono exacto"
                    />
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={handleAddAvoidedColor}
                    >
                      <Plus size={14} /> Añadir Color
                    </button>
                  </div>
                </div>

                <div className="form-row" style={{ marginTop: '1.2rem' }}>
                  <div className="form-group">
                    <label>Sugerencias para Mujeres</label>
                    <textarea
                      rows={2}
                      value={formData.dressCode.womenTips}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          dressCode: { ...formData.dressCode, womenTips: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Vestido largo o midi elegante. Taco ancho para jardines..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Sugerencias para Hombres</label>
                    <textarea
                      rows={2}
                      value={formData.dressCode.menTips}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          dressCode: { ...formData.dressCode, menTips: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Traje oscuro, camisa clara, corbata o moño..."
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Consejo Climático y de Calzado</label>
                  <input
                    type="text"
                    value={formData.dressCode.weatherTip}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        dressCode: { ...formData.dressCode, weatherTip: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Recomendamos llevar abrigo liviano o chalina para la noche exterior..."
                  />
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 5: REGALOS & DATOS BANCARIOS */}
            {/* ============================================================== */}
            {activeSubTab === 'gifts' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Gift size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Regalos de Bodas &amp; Cuentas Bancarias</h2>
                    <p className="section-desc">Datos de transferencia para colaboraciones de los invitados con botón de copiado con un clic.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Mensaje Introductorio para los Invitados</label>
                  <textarea
                    rows={2}
                    value={formData.gifts.intro}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        gifts: { ...formData.gifts, intro: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Tu presencia en nuestro gran día es el mejor regalo. Si deseas hacernos un presente..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Alias Bancario / Billetera Virtual *</label>
                    <div className="input-with-copy">
                      <input
                        type="text"
                        required
                        value={formData.gifts.alias}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            gifts: { ...formData.gifts, alias: e.target.value.toUpperCase() }
                          });
                          setHasUnsavedChanges(true);
                        }}
                        placeholder="Ej. BODA.YANET.JULIAN"
                      />
                      <button
                        type="button"
                        className="btn-copy-test"
                        onClick={() => {
                          navigator.clipboard.writeText(formData.gifts.alias);
                          toast.success('Alias copiado al portapapeles');
                        }}
                        title="Probar copiado"
                      >
                        <Copy size={14} /> Probar
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>CBU / CVU (22 dígitos) *</label>
                    <div className="input-with-copy">
                      <input
                        type="text"
                        required
                        value={formData.gifts.cbu}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            gifts: { ...formData.gifts, cbu: e.target.value }
                          });
                          setHasUnsavedChanges(true);
                        }}
                        placeholder="0000003100012345678901"
                      />
                      <button
                        type="button"
                        className="btn-copy-test"
                        onClick={() => {
                          navigator.clipboard.writeText(formData.gifts.cbu);
                          toast.success('CBU copiado al portapapeles');
                        }}
                        title="Probar copiado"
                      >
                        <Copy size={14} /> Probar
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Banco o Entidad Financiera</label>
                    <input
                      type="text"
                      value={formData.gifts.bank}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          gifts: { ...formData.gifts, bank: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Banco Santander / Mercado Pago"
                    />
                  </div>
                  <div className="form-group">
                    <label>Titular de la Cuenta</label>
                    <input
                      type="text"
                      value={formData.gifts.holder}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          gifts: { ...formData.gifts, holder: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. Yanet & Julián"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 6: LUNA DE MIEL (BARILOCHE) */}
            {/* ============================================================== */}
            {activeSubTab === 'honeymoon' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Compass size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Luna de Miel — San Carlos de Bariloche</h2>
                    <p className="section-desc">Detalles del destino nupcial patagónico, fechas de viaje y presupuesto estimado.</p>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Destino Oficial de Luna de Miel *</label>
                    <input
                      type="text"
                      required
                      value={formData.honeymoon.destination}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          honeymoon: { ...formData.honeymoon, destination: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. San Carlos de Bariloche, Patagonia Argentina"
                    />
                  </div>
                  <div className="form-group">
                    <label>Fechas Estimadas del Viaje</label>
                    <input
                      type="text"
                      value={formData.honeymoon.dates}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          honeymoon: { ...formData.honeymoon, dates: e.target.value }
                        });
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Ej. 12 al 21 de Octubre de 2027"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Presupuesto Total Estimado (ARS)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.honeymoon.budget}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          honeymoon: { ...formData.honeymoon, budget: parseInt(e.target.value, 10) || 0 }
                        });
                        setHasUnsavedChanges(true);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Moneda de Referencia</label>
                    <select
                      value={formData.currency}
                      onChange={(e) => {
                        setFormData({ ...formData, currency: e.target.value });
                        setHasUnsavedChanges(true);
                      }}
                    >
                      <option value="ARS">ARS ($ Pesos Argentinos)</option>
                      <option value="USD">USD ($ Dólares)</option>
                      <option value="EUR">EUR (€ Euros)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Descripción y Atractivos del Viaje</label>
                  <textarea
                    rows={3}
                    value={formData.honeymoon.description}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        honeymoon: { ...formData.honeymoon, description: e.target.value }
                      });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Lagos cristalinos, montañas nevadas, Circuito Chico, chocolaterías de la Calle Mitre y navegación en Puerto Blest..."
                  />
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 7: MODERACIÓN & PRIVACIDAD */}
            {/* ============================================================== */}
            {activeSubTab === 'moderation' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><ShieldCheck size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Moderación de Contenido &amp; Plazos de Confirmación</h2>
                    <p className="section-desc">Controla la publicación de fotos en vivo, dedicatorias del libro de firmas y la fecha límite para confirmar.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Fecha Límite de Confirmación de Asistencia (RSVP Deadline)</label>
                  <input
                    type="text"
                    value={formData.rsvpDeadline}
                    onChange={(e) => {
                      setFormData({ ...formData, rsvpDeadline: e.target.value });
                      setHasUnsavedChanges(true);
                    }}
                    placeholder="Ej. 1 de Agosto de 2027"
                  />
                </div>

                <div className="switches-box-list">
                  <div className="switch-card">
                    <div className="switch-info">
                      <strong className="switch-title">Moderar fotos del Álbum en Vivo antes de publicar</strong>
                      <p className="switch-desc">Si está activado, las fotos y videos subidos por los invitados desde el celular requerirán tu aprobación en el panel de Moderación antes de mostrarse en la web y pantalla del salón.</p>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={formData.moderatePhotosBeforePublish}
                        onChange={(e) => {
                          setFormData({ ...formData, moderatePhotosBeforePublish: e.target.checked });
                          setHasUnsavedChanges(true);
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="switch-card">
                    <div className="switch-info">
                      <strong className="switch-title">Moderar dedicatorias del Libro de Firmas (Guestbook)</strong>
                      <p className="switch-desc">Si está activado, los mensajes del Muro de Buenos Deseos quedarán pendientes hasta que los apruebes.</p>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={formData.moderateWishesBeforePublish}
                        onChange={(e) => {
                          setFormData({ ...formData, moderateWishesBeforePublish: e.target.checked });
                          setHasUnsavedChanges(true);
                        }}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN: USUARIOS NOVIOS, CLAVES & SINCRONIZACIÓN TOTAL */}
            {/* ============================================================== */}
            {activeSubTab === 'users' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><User size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Usuarios Oficiales &amp; Claves ({formData.bride} &amp; {formData.groom})</h2>
                    <p className="section-desc">Gestioná las cuentas personales, cambiá las claves de acceso cuando quieras y sincronizá en tiempo real.</p>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  {[
                    {
                      key: 'yanet',
                      emoji: '👰',
                      displayName: formData.bride || 'Yanet',
                      role: 'La Novia • Administradora General',
                      email: 'yanet@boda.com',
                      activeLabel: '✓ Estás conectada como ' + (formData.bride || 'Yanet'),
                      switchLabel: 'Cambiar a ' + (formData.bride || 'Yanet')
                    },
                    {
                      key: 'julian',
                      emoji: '🤵',
                      displayName: formData.groom || 'Julián',
                      role: 'El Novio • Administrador General',
                      email: 'julian@boda.com',
                      activeLabel: '✓ Estás conectado como ' + (formData.groom || 'Julián'),
                      switchLabel: 'Cambiar a ' + (formData.groom || 'Julián')
                    }
                  ].map((u) => {
                    const isActiveUser = currentUser?.key === u.key;
                    const storedPass = data.couple?.userPasswords?.[u.key] || '2027';
                    const isVisible = showPasswords[u.key];
                    return (
                      <div
                        key={u.key}
                        className="card-luxury"
                        style={{
                          padding: '1.5rem',
                          border: isActiveUser ? '2px solid var(--burgundy-700)' : '1px solid var(--border-gold-subtle)',
                          background: isActiveUser ? 'var(--burgundy-50)' : '#FFFDF9',
                          position: 'relative'
                        }}
                      >
                        {isActiveUser && (
                          <span style={{
                            position: 'absolute',
                            top: '12px',
                            right: '12px',
                            background: 'var(--burgundy-700)',
                            color: '#FFF',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.6rem',
                            borderRadius: '999px'
                          }}>
                            Sesión Activa 🟢
                          </span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.2rem' }}>
                          <span style={{ fontSize: '2.4rem' }}>{u.emoji}</span>
                          <div>
                            <h3 className="font-serif" style={{ margin: 0, color: 'var(--burgundy-900)' }}>{u.displayName}</h3>
                            <span style={{ fontSize: '0.78rem', color: 'var(--burgundy-700)', fontWeight: 600 }}>{u.role}</span>
                          </div>
                        </div>

                        <div style={{ background: '#FFF', padding: '0.85rem', borderRadius: '6px', border: '1px solid rgba(184, 107, 88, 0.25)', marginBottom: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.5rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Email de usuario:</span>
                            <strong style={{ color: 'var(--burgundy-800)' }}>{u.email}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Clave actual:</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <code style={{ background: 'var(--burgundy-50)', padding: '0.12rem 0.45rem', borderRadius: '4px' }}>
                                {isVisible ? storedPass : '••••'}
                              </code>
                              <button
                                type="button"
                                className="btn-icon-mini"
                                onClick={() => setShowPasswords((p) => ({ ...p, [u.key]: !p[u.key] }))}
                                title={isVisible ? 'Ocultar clave' : 'Mostrar clave'}
                              >
                                {isVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* CAMBIO DE CLAVE PERSONAL */}
                        <div style={{ display: 'flex', gap: '6px', marginBottom: '1rem' }}>
                          <input
                            type="password"
                            placeholder="Nueva clave..."
                            value={passwordInputs[u.key] || ''}
                            onChange={(e) => setPasswordInputs((p) => ({ ...p, [u.key]: e.target.value }))}
                            style={{ flex: 1, padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
                          />
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => {
                              const nextPass = (passwordInputs[u.key] || '').trim();
                              if (nextPass.length < 4) {
                                toast.error('La clave debe tener al menos 4 caracteres');
                                return;
                              }
                              const res = updateUserPassword(u.key, nextPass);
                              if (res?.success) {
                                setPasswordInputs((p) => ({ ...p, [u.key]: '' }));
                                toast.success(`Clave de ${u.displayName} actualizada`);
                              }
                            }}
                          >
                            <KeyRound size={13} /> Cambiar
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            switchUser && switchUser(u.key);
                            toast.success(`Sesión activa establecida para ${u.displayName}`);
                          }}
                        >
                          {isActiveUser ? u.activeLabel : u.switchLabel}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* MOTOR DE SINCRONIZACIÓN EN TIEMPO REAL */}
                <div className="card-luxury" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #FFFDF9 0%, #FBF6EE 100%)', border: '1px solid var(--border-gold-subtle)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.2rem' }}>
                    <div>
                      <h4 className="font-serif" style={{ margin: 0, color: 'var(--burgundy-900)', fontSize: '1.15rem' }}>
                        Sincronización Total en Vivo
                      </h4>
                      <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: '650px', lineHeight: 1.5 }}>
                        Cualquier edición guardada se transmite al instante a la base de datos IndexedDB, LocalStorage, la nube Neon y a la invitación pública de los invitados en tiempo real.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn-primary"
                      onClick={async () => {
                        setIsSaving(true);
                        const res = await syncAllData();
                        setIsSaving(false);
                        if (res.success) {
                          toast.success('¡Toda la información fue sincronizada y publicada en vivo!');
                        } else {
                          toast.error('Error al sincronizar');
                        }
                      }}
                    >
                      <RotateCcw size={16} /> Forzar Sincronización Total Ahora
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* SECCIÓN 8: RESPALDOS & GESTIÓN DE DATOS */}
            {/* ============================================================== */}
            {activeSubTab === 'backup' && (
              <div className="settings-card card-luxury animate-fade-in">
                <div className="card-section-header">
                  <div className="icon-badge-round"><Database size={20} color="var(--burgundy-700)" /></div>
                  <div>
                    <h2 className="font-serif section-title">Copias de Seguridad &amp; Sincronización</h2>
                    <p className="section-desc">Exporta una copia de respaldo completa de todos tus invitados, finanzas y mesas, o restaura datos previos.</p>
                  </div>
                </div>

                <div className="backup-actions-grid">
                  <div className="backup-card card-luxury">
                    <Download size={32} color="var(--burgundy-700)" />
                    <h4 className="font-serif">Exportar Respaldo Completo</h4>
                    <p>Descarga un archivo .JSON con todos los datos de la boda (pareja, invitados, mesas, catering, finanzas, tareas y fotos).</p>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={handleExportBackup}
                    >
                      <Download size={14} /> Descargar Backup JSON
                    </button>
                  </div>

                  <div className="backup-card card-luxury">
                    <Upload size={32} color="var(--gold-600)" />
                    <h4 className="font-serif">Importar / Restaurar Respaldo</h4>
                    <p>Carga un archivo de respaldo .JSON previamente exportado para recuperar toda tu información.</p>
                    <label className="btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={14} /> Seleccionar Archivo JSON
                      <input
                        type="file"
                        accept=".json,application/json"
                        style={{ display: 'none' }}
                        onChange={handleImportBackup}
                      />
                    </label>
                  </div>
                </div>

                <div className="test-notifications-panel card-luxury">
                  <h4 className="font-serif" style={{ color: 'var(--burgundy-900)', marginBottom: '0.4rem' }}>
                    Notificaciones en el Navegador
                  </h4>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Prueba el sistema de notificaciones nativas push para recordatorios de pagos y confirmaciones de asistencia.
                  </p>
                  <button
                    type="button"
                    className="btn-outline-subtle btn-sm"
                    onClick={() => {
                      sendTestNotification(
                        `🔔 Recordatorio de Boda: ${meta.coupleTitle}`,
                        `El Civil es el ${meta.civil.parts.fullDate} (${meta.civil.time}) y la Fiesta el ${meta.party.parts.fullDate} (${meta.party.time}).`
                      );
                      toast.info('Notificación de prueba enviada');
                    }}
                  >
                    Enviar Notificación de Prueba
                  </button>
                </div>
              </div>
            )}

            {/* BOTÓN INFERIOR DE GUARDADO */}
            <div className="settings-bottom-bar">
              <button
                type="submit"
                className="btn-primary btn-lg"
                disabled={isSaving}
              >
                <Save size={18} />
                <span>{isSaving ? 'Guardando...' : 'Guardar Todos los Cambios'}</span>
              </button>
            </div>
          </form>
        </main>
      </div>

      <style>{`
        .settings-page-wrapper {
          max-width: 1360px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }

        .settings-main-panel {
          min-width: 0;
        }

        .settings-form {
          display: flex;
          flex-direction: column;
        }

        .settings-top-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.75rem 2.1rem;
          margin-bottom: 1.75rem;
          background: linear-gradient(135deg, #FFFFFF 0%, #FAF4EC 100%);
          border-top: 3px solid var(--burgundy-700);
          flex-wrap: wrap;
          gap: 1.2rem;
        }

        .settings-kicker {
          font-size: 0.72rem;
          letter-spacing: 0.2em;
          color: var(--burgundy-700);
          font-weight: 700;
          display: block;
          margin-bottom: 0.3rem;
        }

        .settings-main-title {
          font-size: 2.2rem;
          color: var(--burgundy-900);
          margin: 0;
          line-height: 1.2;
        }

        .settings-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-top: 0.35rem;
          max-width: 680px;
        }

        .settings-header-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .unsaved-badge {
          background: #FEF3C7;
          color: #92400E;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 0.4rem 0.8rem;
          border-radius: var(--radius-pill);
          border: 1px solid #FCD34D;
        }

        .btn-save-prominent {
          padding: 0.85rem 1.8rem;
          font-size: 0.95rem;
        }

        /* GRID LAYOUT */
        .settings-grid-layout {
          display: grid;
          grid-template-columns: 290px 1fr;
          gap: 1.8rem;
          align-items: start;
        }

        /* SIDEBAR */
        .settings-sidebar {
          padding: 1.4rem;
          position: sticky;
          top: 80px;
        }

        .sidebar-title {
          font-size: 1.15rem;
          color: var(--burgundy-900);
          margin-bottom: 1rem;
          padding-bottom: 0.6rem;
          border-bottom: 1px solid var(--border-gold-subtle);
        }

        .settings-nav-list {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .settings-nav-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.75rem 0.9rem;
          border-radius: var(--radius-md);
          border: 1px solid transparent;
          background: transparent;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }

        .settings-nav-item:hover {
          background: var(--burgundy-50);
          border-color: var(--border-gold-subtle);
        }

        .settings-nav-item.active {
          background: var(--burgundy-700);
          color: #FFF;
          box-shadow: 0 4px 14px rgba(110, 20, 40, 0.18);
        }

        .nav-item-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.6);
          color: var(--burgundy-800);
          flex-shrink: 0;
        }

        .settings-nav-item.active .nav-item-icon {
          background: rgba(255, 255, 255, 0.2);
          color: #FFF;
        }

        .nav-item-text {
          flex: 1;
          min-width: 0;
        }

        .nav-item-label {
          display: block;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .settings-nav-item.active .nav-item-label {
          color: #FFF;
        }

        .nav-item-desc {
          display: block;
          font-size: 0.7rem;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .settings-nav-item.active .nav-item-desc {
          color: var(--champagne-200);
        }

        /* MAIN PANEL */
        .settings-card {
          padding: 2.2rem;
          margin-bottom: 1.5rem;
        }

        .card-section-header {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1.8rem;
          padding-bottom: 1.2rem;
          border-bottom: 1px solid var(--border-gold-subtle);
        }

        .icon-badge-round {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: var(--burgundy-50);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .section-title {
          font-size: 1.6rem;
          color: var(--burgundy-900);
          margin: 0;
        }

        .section-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        /* FOTOS GRID */
        .photos-management-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-top: 1.2rem;
        }

        .photo-box {
          padding: 1.4rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          text-align: center;
        }

        .photo-box-label {
          display: block;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--burgundy-900);
          margin-bottom: 0.8rem;
        }

        .avatar-preview-wrapper {
          width: 110px;
          height: 110px;
          margin: 0 auto 1rem auto;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid var(--gold-500);
          box-shadow: 0 4px 14px rgba(0,0,0,0.1);
        }

        .avatar-round-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .hero-preview-wrapper {
          width: 100%;
          height: 110px;
          margin: 0 auto 1rem auto;
          border-radius: var(--radius-md);
          overflow: hidden;
          border: 2px solid var(--gold-500);
          box-shadow: 0 4px 14px rgba(0,0,0,0.1);
        }

        .hero-landscape-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-empty-crest {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(145deg, #FAF7F2 0%, #EFE5D8 100%);
          color: var(--burgundy-800);
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.45rem;
          font-weight: 600;
          letter-spacing: 0.08em;
        }

        /* EDITOR DE ITINERARIO */
        .itinerary-day-switcher {
          display: flex;
          gap: 0.7rem;
          margin-bottom: 1.2rem;
          flex-wrap: wrap;
        }

        .itinerary-day-btn {
          padding: 0.55rem 1.1rem;
          border-radius: 999px;
          border: 1px solid var(--border-gold-subtle);
          background: #FFF;
          color: var(--burgundy-900);
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .itinerary-day-btn.active {
          background: var(--burgundy-700);
          color: #FFF;
          border-color: var(--burgundy-700);
        }

        .itinerary-editor-list {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          margin-bottom: 1.4rem;
        }

        .itinerary-editor-row {
          display: grid;
          grid-template-columns: auto 88px 1.2fr 1fr auto auto;
          gap: 0.55rem;
          align-items: center;
          padding: 0.65rem 0.75rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
        }

        .itinerary-order-controls {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .btn-icon-mini {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 6px;
          border: 1px solid rgba(91, 19, 34, 0.2);
          background: #FFF;
          color: var(--burgundy-800);
          cursor: pointer;
        }

        .btn-icon-mini:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .btn-icon-mini.danger {
          color: #DC2626;
          border-color: rgba(220, 38, 38, 0.28);
        }

        .itinerary-public-check {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.74rem;
          color: var(--text-secondary);
          white-space: nowrap;
          cursor: pointer;
        }

        .itinerary-add-box {
          padding: 1.1rem;
          background: var(--surface-card-subtle);
          border: 1px dashed rgba(91, 19, 34, 0.28);
          border-radius: var(--radius-md);
        }

        .itinerary-add-grid {
          display: grid;
          grid-template-columns: 120px 1.2fr 1fr auto;
          gap: 0.6rem;
          align-items: center;
        }

        @media (max-width: 780px) {
          .itinerary-editor-row,
          .itinerary-add-grid {
            grid-template-columns: 1fr;
          }
          .itinerary-order-controls {
            flex-direction: row;
          }
        }

        /* COLORES A EVITAR */
        .avoided-colors-manager {
          background: var(--surface-card-subtle);
          padding: 1.2rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-gold-subtle);
          margin-top: 1.2rem;
        }

        .field-bold-label {
          display: block;
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--burgundy-900);
          margin-bottom: 0.6rem;
        }

        .color-chips-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          margin-bottom: 1rem;
        }

        .color-chip-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #FFF;
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--border-gold-subtle);
          font-size: 0.78rem;
        }

        .color-circle {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 1px solid rgba(0,0,0,0.2);
        }

        .btn-remove-color {
          background: none;
          border: none;
          color: #DC2626;
          font-weight: 700;
          cursor: pointer;
          margin-left: 2px;
        }

        .add-color-bar {
          display: flex;
          gap: 0.6rem;
          align-items: center;
        }

        .add-color-bar input[type="text"] {
          flex: 1;
        }

        .add-color-bar input[type="color"] {
          width: 44px;
          height: 38px;
          padding: 2px;
          border-radius: var(--radius-md);
          cursor: pointer;
        }

        /* INPUT WITH COPY */
        .input-with-copy {
          display: flex;
          gap: 0.4rem;
        }

        .btn-copy-test {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.5rem 0.9rem;
          background: var(--burgundy-50);
          border: 1px solid var(--border-gold-subtle);
          color: var(--burgundy-800);
          border-radius: var(--radius-md);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        /* SWITCHES */
        .switches-box-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1.2rem;
        }

        .switch-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          gap: 1rem;
        }

        .switch-title {
          display: block;
          font-size: 0.92rem;
          color: var(--burgundy-900);
        }

        .switch-desc {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin: 0.25rem 0 0 0;
          line-height: 1.4;
        }

        /* TOGGLE SWITCH STYLES */
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 46px;
          height: 26px;
          flex-shrink: 0;
        }

        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #CBD5E1;
          transition: 0.3s;
          border-radius: 34px;
        }

        .slider:before {
          position: absolute;
          content: "";
          height: 20px;
          width: 20px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.3s;
          border-radius: 50%;
        }

        input:checked + .slider {
          background-color: var(--burgundy-700);
        }

        input:checked + .slider:before {
          transform: translateX(20px);
        }

        /* BACKUP */
        .backup-actions-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .backup-card {
          padding: 1.8rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .backup-card h4 {
          font-size: 1.2rem;
          color: var(--burgundy-900);
          margin: 0.8rem 0 0.4rem 0;
        }

        .backup-card p {
          font-size: 0.82rem;
          color: var(--text-secondary);
          margin-bottom: 1.2rem;
          line-height: 1.4;
        }

        .test-notifications-panel {
          padding: 1.4rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
        }

        /* BOTTOM BAR */
        .settings-bottom-bar {
          display: flex;
          justify-content: flex-end;
          padding: 1.2rem 0;
        }

        @media (max-width: 900px) {
          .settings-grid-layout { grid-template-columns: 1fr; }
          .settings-sidebar { position: static; }
          .photos-management-grid { grid-template-columns: 1fr; }
          .backup-actions-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};