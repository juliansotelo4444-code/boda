import React, { useState, useEffect, useMemo } from 'react';
import { 
  Heart, Music, Utensils, Camera, MapPin, Calendar, Clock, 
  CheckCircle, ThumbsUp, Send, Sparkles, Navigation, 
  ExternalLink, QrCode, Search, Shirt, ShieldCheck, HeartHandshake,
  AlertCircle, X, Lock
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { QrPassModal } from './QrPassModal';
import { PublicHoneymoonBariloche } from './PublicHoneymoonBariloche';
import { PublicLiveGallery } from './PublicLiveGallery';
import { GuestbookSection } from './GuestbookSection';
import { WeddingEnvelopeIntro } from './WeddingEnvelopeIntro';
import { FloatingMusicPlayer } from './FloatingMusicPlayer';
import { useInvitationAudio } from '../hooks/useInvitationAudio';

export const PublicWeddingWeb = ({ 
  initialGuestName = '', 
  initialPassCode = '', 
  onNavigateToAlbum,
  onAdminAccess
}) => {
  const { data, addGuest, addSong, voteSong, switchUser, currentUser, updateCouple } = useWedding();
  const toast = useToast();

  // Modal de clave para ingresar al panel de los novios
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Nombres y datos de los novios (evitando fotos stock de personas desconocidas)
  const bride = data.couple?.bride || 'Yanet';
  const groom = data.couple?.groom || 'Julián';
  const hasCustomHero = Boolean(
    data.couple?.heroImageUrl && 
    !data.couple.heroImageUrl.includes('/assets/hero-bg.jpg') && 
    !data.couple.heroImageUrl.includes('/assets/couple.jpg')
  );
  const hasCustomAvatar = Boolean(
    data.couple?.avatarUrl && 
    !data.couple.avatarUrl.includes('/assets/couple.jpg') && 
    !data.couple.avatarUrl.includes('/assets/hero-bg.jpg')
  );
  const heroImage = hasCustomHero ? data.couple.heroImageUrl : null;
  const coupleAvatar = hasCustomAvatar ? data.couple.avatarUrl : null;

  // Sistema de audio unificado con Foley y música ambiental
  const audio = useInvitationAudio({
    songUrl: data.couple?.music?.songUrl || '/sounds/wedding-song.mp3',
    trackTitle: data.couple?.music?.trackTitle || 'Die With A Smile — Lady Gaga & Bruno Mars',
    crackUrl: data.couple?.music?.foleyCrackUrl || '/sounds/wax-crack.mp3',
    slideUrl: data.couple?.music?.foleySlideUrl || '/sounds/paper-slide.mp3'
  });

  // Fechas y logística Civil y Fiesta
  const civilInfo = data.couple?.civil || {
    date: '2027-10-08T11:30:00',
    venue: 'Registro Civil de Ituzaingó',
    address: 'Ituzaingó, Buenos Aires',
    time: '11:30 hs',
    mapUrl: 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl: 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
    notes: 'Presentarse 15 minutos antes para ubicarse en el salón de ceremonias.'
  };

  const partyInfo = data.couple?.party || {
    date: data.couple?.date || '2027-10-09T21:00:00',
    venue: data.couple?.venue || 'Ituzaingó · Buenos Aires',
    address: 'Ituzaingó, Buenos Aires',
    time: '21:00 hs',
    mapUrl: 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl: 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
    notes: 'Recepción 21:00 hs. Brindis, banquete y fiesta para celebrar hasta el amanecer.'
  };

  // Selector de Cuenta Regresiva (Fiesta o Civil)
  const [countdownTarget, setCountdownTarget] = useState('party'); // 'party' | 'civil'
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const targetStr = countdownTarget === 'party' 
        ? (partyInfo.date || '2027-10-09T21:00:00') 
        : (civilInfo.date || '2027-10-08T11:30:00');
      
      const target = new Date(targetStr);
      const now = new Date();
      const diff = target.getTime() - now.getTime();
      
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [countdownTarget, partyInfo.date, civilInfo.date]);

  // Modal de Pase Digital QR
  const [passGuest, setPassGuest] = useState(null);
  const [passLookupOpen, setPassLookupOpen] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');

  // Auto-cargar pase si viene en URL
  useEffect(() => {
    if (initialPassCode && data.guests?.length) {
      const match = data.guests.find(g => 
        (g.passCode && g.passCode.toUpperCase() === initialPassCode.toUpperCase()) ||
        (g.id && String(g.id) === String(initialPassCode))
      );
      if (match) {
        setPassGuest(match);
      }
    }
  }, [initialPassCode, data.guests]);

  // Tab activo en Cronograma
  const [timelineTab, setTimelineTab] = useState('party'); // 'party' | 'civil'
  const filteredTimeline = useMemo(() => {
    const list = data.timeline || [];
    return list.filter(item => {
      if (timelineTab === 'civil') return item.day === 'civil';
      return item.day !== 'civil'; // default 'party'
    });
  }, [data.timeline, timelineTab]);

  // Formulario RSVP
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [registeredGuest, setRegisteredGuest] = useState(null);
  const [rsvpData, setRsvpData] = useState({
    name: initialGuestName || '',
    phone: '',
    status: 'Confirmado',
    attendsCivil: true,
    attendsParty: true,
    companions: 0,
    companionNames: '',
    menu: 'Tradicional',
    allergies: '',
    notes: ''
  });

  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!rsvpData.name.trim()) {
      toast.error('Por favor ingresa tu nombre y apellido');
      return;
    }

    const created = addGuest(rsvpData);
    setRegisteredGuest(created);
    setRsvpSubmitted(true);
    toast.success(`¡Gracias ${rsvpData.name}! Tu lugar ha sido reservado.`);
  };

  // Buscar pase de invitado por nombre o teléfono
  const handleLookupPass = (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    const q = lookupQuery.toLowerCase().trim();
    const found = data.guests?.find(g => 
      g.name?.toLowerCase().includes(q) ||
      g.phone?.toLowerCase().includes(q) ||
      (g.passCode && g.passCode.toLowerCase().includes(q))
    );

    if (found) {
      setPassGuest(found);
      setPassLookupOpen(false);
      setLookupQuery('');
    } else {
      toast.info('No encontramos una confirmación con esos datos. Por favor completa el formulario de RSVP.');
    }
  };

  // Formulario de Canciones
  const [songForm, setSongForm] = useState({ 
    title: '', 
    artist: '', 
    requestedBy: initialGuestName || '' 
  });
  const [songSubmitted, setSongSubmitted] = useState(false);

  const handleSongSubmit = (e) => {
    e.preventDefault();
    if (!songForm.title.trim() || !songForm.artist.trim()) {
      toast.error('Por favor indica título y artista de la canción');
      return;
    }
    addSong(songForm);
    setSongForm({ title: '', artist: '', requestedBy: rsvpData.name || '' });
    setSongSubmitted(true);
    toast.success('¡Canción sumada a la pista de baile!');
    setTimeout(() => setSongSubmitted(false), 3500);
  };

  // Opciones de Menú
  const menuOptions = [
    {
      id: 'Tradicional',
      title: 'Plato Tradicional de Autor',
      desc: 'Lomo en reducción de vino Malbec y frutos del bosque con papas bouchon doradas.',
      badge: 'Recomendación Chef'
    },
    {
      id: 'Vegetariano',
      title: 'Opción Vegetariana Gourmet',
      desc: 'Raviolones abiertos de calabaza asada, ricota de oveja y emulsión de salvia con avellanas.',
      badge: 'Vegetariano'
    },
    {
      id: 'Vegano',
      title: 'Opción Vegana Fina',
      desc: 'Risotto de hongos de pino y trufa con espárragos crocantes y velo de oliva extra virgen.',
      badge: 'Vegano'
    },
    {
      id: 'Celíaco',
      title: 'Menú Celíaco (Sin TACC)',
      desc: 'Suprema al vacío con costra crocante de hierbas, vegetales glaseados al champagne y puré trufado.',
      badge: 'Sin TACC'
    },
    {
      id: 'Menú Infantil',
      title: 'Menú Infantil',
      desc: 'Medallones tiernos crocantes con papas noisette y mini fondue de queso suave.',
      badge: 'Kids'
    }
  ];

  const dressCode = data.couple?.dressCode || {
    title: 'Elegante / Traje y Vestido de Fiesta',
    description: 'Los invitamos a vestir de gala para una velada mágica e inolvidable.',
    colorsAvoid: ['Blanco puro', 'Marfil / Ivory', 'Champagne muy claro'],
    tips: 'La recepción y ceremonia se llevarán a cabo en los jardines exteriores de la quinta; recomendamos calzado adecuado para césped.'
  };

  return (
    <div className="public-wedding-page">
      {/* MINI REPRODUCTOR FLOTANTE EDITORIAL */}
      <FloatingMusicPlayer
        isPlaying={audio.isPlaying}
        isMuted={audio.isMuted}
        trackTitle={audio.currentTrackTitle}
        onTogglePlay={audio.togglePlay}
        onToggleMute={audio.toggleMute}
      />

      {/* 1. GRAN ANIMACIÓN INTERACTIVA DEL SOBRE NUPCIAL ACTIVADA POR SCROLL */}
      <WeddingEnvelopeIntro
        guestName={initialGuestName}
        groom={groom}
        bride={bride}
        civilInfo={civilInfo}
        partyInfo={partyInfo}
        quote={data.couple?.invitationMessage || data.couple?.storyHeadline}
        audio={audio}
      />

      {/* 2. PORTAL EXCLUSIVO DE INVITADOS & DETALLES DEL EVENTO */}
      <div id="invitacion-contenido">
        {/* NAVEGACIÓN RÁPIDA FLOTANTE PARA INVITADOS */}
        <nav className="public-subnav" aria-label="Navegación de secciones">
          <div className="public-subnav-inner">
            <a href="#sobre-nupcial" className="subnav-pill envelope-shortcut" title="Volver a ver el sobre">
              Sobre Nupcial
            </a>
            <a href="#nuestra-historia" className="subnav-pill">Nuestra Historia</a>
            <a href="#inicio" className="subnav-pill">Cuenta Regresiva</a>
            <a href="#donde-cuando" className="subnav-pill">Civil &amp; Fiesta</a>
            <a href="#itinerario" className="subnav-pill">Itinerario</a>
            <a href="#dresscode" className="subnav-pill">Dress Code</a>
            <a href="#rsvp-section" className="subnav-pill highlight">Confirmar (RSVP)</a>
            <a href="#bariloche" className="subnav-pill">Luna de Miel</a>
            <a href="#album" className="subnav-pill">Fotos en Vivo</a>
            <a href="#musica" className="subnav-pill">Música</a>
            <a href="#deseos" className="subnav-pill">Buenos Deseos</a>
          </div>
        </nav>

      {/* NUESTRA HISTORIA — ENLAZADA DIRECTAMENTE DEBAJO DE LA TARJETA PRINCIPAL */}
      <div className="story-editorial-wrapper">
        <section className="our-story-section card-luxury" id="nuestra-historia">
          <div className="story-grid">
            <div className="story-image-wrap">
              {coupleAvatar ? (
                <>
                  <img 
                    src={coupleAvatar} 
                    alt={`${bride} & ${groom}`} 
                    className="story-couple-photo" 
                  />
                  <div className="photo-corner-badge">{bride[0]} &amp; {groom[0]} • 2027</div>
                </>
              ) : (
                <div className="story-monogram-crest-card">
                  <div className="crest-card-inner">
                    <svg viewBox="0 0 100 100" className="crest-wreath-svg" aria-hidden="true">
                      {/* Corona de laurel botánica fina */}
                      <path d="M 50,15 C 32,15 20,32 20,52 C 20,70 32,84 50,88" fill="none" stroke="#5B1322" strokeWidth="1.2" strokeLinecap="round" />
                      <path d="M 50,15 C 68,15 80,32 80,52 C 80,70 68,84 50,88" fill="none" stroke="#B86B58" strokeWidth="1.2" strokeLinecap="round" />
                      {/* Hojas izquierda */}
                      <path d="M 23,40 C 16,36 17,28 24,31 C 28,34 26,38 23,40 Z" fill="#5B1322" opacity="0.85" />
                      <path d="M 19,52 C 12,50 11,42 19,43 C 23,45 22,50 19,52 Z" fill="#5B1322" opacity="0.85" />
                      <path d="M 23,64 C 17,66 16,74 24,71 C 28,68 26,64 23,64 Z" fill="#5B1322" opacity="0.85" />
                      {/* Hojas derecha */}
                      <path d="M 77,40 C 84,36 83,28 76,31 C 72,34 74,38 77,40 Z" fill="#B86B58" opacity="0.85" />
                      <path d="M 81,52 C 88,50 89,42 81,43 C 77,45 78,50 81,52 Z" fill="#B86B58" opacity="0.85" />
                      <path d="M 77,64 C 83,66 84,74 76,71 C 72,68 74,64 77,64 Z" fill="#B86B58" opacity="0.85" />
                    </svg>
                    <span className="crest-eyebrow">RETRATO NUPCIAL</span>
                    <h3 className="crest-monogram">{bride[0]} &amp; {groom[0]}</h3>
                    <p className="crest-couple-names">{bride} &amp; {groom}</p>
                    <span className="crest-motto">Love never fails</span>
                    <div className="crest-date-line">8 &amp; 9 de Octubre, 2027</div>

                    <label className="btn-upload-real-photo" title="Subir foto real de los novios">
                      <Camera size={14} />
                      <span>Subir foto de los novios</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const result = event.target?.result;
                              if (result && updateCouple) {
                                updateCouple({ avatarUrl: result, heroImageUrl: result });
                                toast.success('¡Foto de Yanet & Julián actualizada con éxito!');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
            <div className="story-text-wrap">
              <span className="section-kicker">NUESTRA HISTORIA</span>
              <h2 className="story-heading font-serif">Todo empezó como empiezan las mejores historias</h2>
              <p className="story-paragraph font-display" style={{ lineHeight: 1.85, color: '#3A282B', textAlign: 'justify' }}>
                {data.couple?.storyNarrative || "Todo empezó como empiezan las mejores historias: compartiendo los momentos simples. Entre charlas infinitas, cafés con tostadas de palta, caminatas al aire libre y escapadas a la naturaleza, descubrimos que juntos cualquier plan se vuelve nuestro lugar favorito. Con el tiempo fuimos construyendo nuestro propio equipo, acompañándonos en cada proyecto, cada meta y cada sueño que nos propusimos. En noviembre de 2026, dimos el paso de comprometernos con la certeza de querer caminar toda la vida a la par. Hoy estamos listos para celebrar este amor rodeados de las personas que más queremos. El 8 de octubre de 2027 daremos el 'sí' en el civil, y el 9 de octubre los esperamos para brindar, bailar y festejar el comienzo de nuestra próxima gran aventura: nuestra vida de casados y nuestra luna de miel en Bariloche."}
              </p>
              
              <div className="wedding-details-mini">
                <div className="detail-item">
                  <div className="detail-icon-box">
                    <Calendar size={18} color="var(--burgundy-700)" />
                  </div>
                  <div>
                    <strong>Civil &amp; Fiesta</strong>
                    <span>8 y 9 de Octubre, 2027</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="detail-icon-box">
                    <MapPin size={18} color="var(--burgundy-700)" />
                  </div>
                  <div>
                    <strong>Recepción</strong>
                    <span>{partyInfo.venue || 'Ituzaingó · Buenos Aires'}</span>
                  </div>
                </div>
                <div className="detail-item">
                  <div className="detail-icon-box">
                    <HeartHandshake size={18} color="var(--burgundy-700)" />
                  </div>
                  <div>
                    <strong>Luna de Miel</strong>
                    <span>Bariloche, Patagonia</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* HERO ROMÁNTICO & CUENTA REGRESIVA */}
      <section 
        id="inicio" 
        className="public-hero" 
        style={heroImage ? { backgroundImage: `url('${heroImage}')` } : undefined}
      >
        <div className="public-hero-backdrop"></div>
        <div className="public-hero-content">
          <div className="hero-monogram">💍</div>
          <span className="hero-eyebrow">NUESTRA BODA</span>
          <h1 className="hero-names font-serif">
            {bride} <span className="hero-amp">&amp;</span> {groom}
          </h1>

          {/* DUAL DATES BADGE */}
          <div className="hero-dual-dates">
            <div className="dual-date-pill">
              <span className="date-tag">Civil</span>
              <strong>Viernes 8 de Octubre, 2027</strong>
              <small>{civilInfo.time || '11:30 hs'}</small>
            </div>
            <div className="dual-date-divider">•</div>
            <div className="dual-date-pill highlight">
              <span className="date-tag">Gran Fiesta</span>
              <strong>Sábado 9 de Octubre, 2027</strong>
              <small>{partyInfo.time || '21:00 hs'}</small>
            </div>
          </div>

          <p className="hero-venue-tag">
            <MapPin size={15} style={{ verticalAlign: 'text-bottom', marginRight: '4px' }} />
            {partyInfo.venue || 'Ituzaingó · Buenos Aires'}
          </p>

          {/* CUENTA REGRESIVA CONMUTABLE */}
          <div className="hero-countdown-wrapper">
            <div className="countdown-tab-switch">
              <button 
                type="button" 
                className={`countdown-tab-btn ${countdownTarget === 'party' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('party')}
              >
                Fiesta (9 Oct)
              </button>
              <button 
                type="button" 
                className={`countdown-tab-btn ${countdownTarget === 'civil' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('civil')}
              >
                Civil (8 Oct)
              </button>
            </div>

            <div className="public-countdown-pills">
              <div className="pill-item">
                <strong>{timeLeft.days}</strong>
                <span>Días</span>
              </div>
              <div className="pill-item">
                <strong>{timeLeft.hours}</strong>
                <span>Horas</span>
              </div>
              <div className="pill-item">
                <strong>{timeLeft.minutes}</strong>
                <span>Minutos</span>
              </div>
              <div className="pill-item">
                <strong>{timeLeft.seconds}</strong>
                <span>Segundos</span>
              </div>
            </div>
          </div>

          <div className="hero-cta-group">
            <a href="#rsvp-section" className="btn-secondary btn-hero-rsvp">
              Confirmar Asistencia (RSVP)
            </a>
            <button 
              type="button" 
              className="btn-hero-pass"
              onClick={() => setPassLookupOpen(true)}
            >
              <QrCode size={16} /> Consultar mi Pase QR
            </button>
          </div>
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <div className="public-content-container">

        {/* DÓNDE & CUÁNDO (CIVIL & FIESTA) */}
        <section id="donde-cuando" className="dual-locations-section">
          <div className="section-header-center">
            <span className="section-kicker">UBICACIONES &amp; LOGÍSTICA</span>
            <h2 className="section-title font-serif">Dónde &amp; Cuándo</h2>
            <p className="section-subtitle">
              Los detalles de cada momento especial con accesos directos de navegación
            </p>
          </div>

          <div className="locations-grid">
            {/* CIVIL CARD */}
            <div className="location-card card-luxury">
              <div className="location-card-header">
                <span className="location-tag civil-tag">REGISTRO CIVIL</span>
                <span className="location-date-badge">Viernes 8 de Octubre</span>
              </div>
              <h3 className="location-venue-title font-serif">{civilInfo.venue}</h3>
              <p className="location-address">
                <MapPin size={15} color="var(--burgundy-700)" />
                {civilInfo.address}
              </p>
              <p className="location-time">
                <Clock size={15} color="var(--burgundy-700)" />
                Horario: <strong>{civilInfo.time || '11:30 hs puntual'}</strong>
              </p>
              {civilInfo.notes && (
                <div className="location-notes">
                  <p>{civilInfo.notes}</p>
                </div>
              )}
              <div className="location-buttons-row">
                {civilInfo.mapUrl && (
                  <a 
                    href={civilInfo.mapUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-location btn-gmaps"
                  >
                    <Navigation size={15} /> Google Maps
                  </a>
                )}
                {civilInfo.wazeUrl && (
                  <a 
                    href={civilInfo.wazeUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-location btn-waze"
                  >
                    <ExternalLink size={15} /> Abrir Waze
                  </a>
                )}
              </div>
            </div>

            {/* FIESTA CARD */}
            <div className="location-card card-luxury featured-location">
              <div className="location-card-header">
                <span className="location-tag party-tag">CEREMONIA &amp; FIESTA</span>
                <span className="location-date-badge">Sábado 9 de Octubre</span>
              </div>
              <h3 className="location-venue-title font-serif">{partyInfo.venue}</h3>
              <p className="location-address">
                <MapPin size={15} color="var(--burgundy-700)" />
                {partyInfo.address}
              </p>
              <p className="location-time">
                <Clock size={15} color="var(--burgundy-700)" />
                Horario: <strong>{partyInfo.time || '21:00 hs'}</strong>
              </p>
              {partyInfo.notes && (
                <div className="location-notes">
                  <p>{partyInfo.notes}</p>
                </div>
              )}
              <div className="location-buttons-row">
                {partyInfo.mapUrl && (
                  <a 
                    href={partyInfo.mapUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-location btn-gmaps"
                  >
                    <Navigation size={15} /> Google Maps
                  </a>
                )}
                {partyInfo.wazeUrl && (
                  <a 
                    href={partyInfo.wazeUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-location btn-waze"
                  >
                    <ExternalLink size={15} /> Abrir Waze
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CRONOGRAMA / ITINERARIO INTERACTIVO */}
        <section id="itinerario" className="timeline-section card-luxury">
          <div className="section-header-center">
            <span className="section-kicker">MINUTO A MINUTO</span>
            <h2 className="section-title font-serif">Itinerario del Evento</h2>
            <p className="section-subtitle">
              Sigue el ritmo de la celebración para no perderte ningún instante
            </p>
          </div>

          <div className="timeline-day-tabs">
            <button 
              type="button"
              className={`timeline-tab-btn ${timelineTab === 'party' ? 'active' : ''}`}
              onClick={() => setTimelineTab('party')}
            >
              🎉 Fiesta Principal (Sábado 9 de Octubre)
            </button>
            <button 
              type="button"
              className={`timeline-tab-btn ${timelineTab === 'civil' ? 'active' : ''}`}
              onClick={() => setTimelineTab('civil')}
            >
              💍 Registro Civil (Viernes 8 de Octubre)
            </button>
          </div>

          {filteredTimeline.length === 0 ? (
            <p className="timeline-empty">El itinerario para este día se actualizará a la brevedad.</p>
          ) : (
            <div className="interactive-timeline">
              {filteredTimeline.map((item, index) => (
                <div key={item.id || index} className="timeline-step-item">
                  <div className="timeline-step-badge">
                    <span className="step-time">{item.time}</span>
                  </div>
                  <div className="timeline-step-dot"></div>
                  <div className="timeline-step-content">
                    <div className="step-title-row">
                      <span className="step-icon">{item.icon || '✨'}</span>
                      <h4 className="font-serif">{item.title}</h4>
                    </div>
                    {item.description && <p className="step-desc">{item.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* DRESS CODE & TIPS */}
        <section id="dresscode" className="dresscode-section card-luxury">
          <div className="section-header-center">
            <span className="section-kicker">CÓDIGO DE VESTIMENTA &amp; TIPS</span>
            <h2 className="section-title font-serif">Dress Code</h2>
            <p className="section-subtitle">
              Guía de estilo y sugerencias para disfrutar al máximo
            </p>
          </div>

          <div className="dresscode-grid">
            <div className="dresscode-main-card">
              <div className="dresscode-icon">
                <Shirt size={34} color="var(--burgundy-700)" />
              </div>
              <h3 className="font-serif dresscode-title">{dressCode.title}</h3>
              <p className="dresscode-desc">{dressCode.description}</p>

              {dressCode.colorsAvoid && dressCode.colorsAvoid.length > 0 && (
                <div className="avoid-colors-box">
                  <div className="avoid-colors-label">
                    <AlertCircle size={15} color="var(--burgundy-700)" />
                    <span>Colores reservados para los novios:</span>
                  </div>
                  <div className="avoid-colors-pills">
                    {dressCode.colorsAvoid.map((color, i) => (
                      <span key={i} className="avoid-color-pill">
                        <span className="avoid-strike">✕</span> {color}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="dresscode-tips-card">
              <h4 className="font-serif tips-title">Recomendaciones &amp; Clima</h4>
              <p className="tips-text">
                {dressCode.tips || 'La fiesta contará con espacios tanto al aire libre como climatizados. Les sugerimos contemplar abrigo liviano para la noche y calzado cómodo para bailar.'}
              </p>
              
              <div className="tips-checks-list">
                <div className="tip-check-item">
                  <CheckCircle size={16} color="var(--burgundy-700)" />
                  <span>Seguridad y guardarropa en el ingreso</span>
                </div>
                <div className="tip-check-item">
                  <CheckCircle size={16} color="var(--burgundy-700)" />
                  <span>Espacio de retoque de maquillaje y descanso</span>
                </div>
                <div className="tip-check-item">
                  <CheckCircle size={16} color="var(--burgundy-700)" />
                  <span>Barra libre y menú especial durante toda la velada</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONFIRMACIÓN DE ASISTENCIA (RSVP) & PASE DIGITAL */}
        <section id="rsvp-section" className="rsvp-section-card card-luxury">
          <div className="section-header-center">
            <span className="section-kicker">CONFIRMACIÓN DE ASISTENCIA</span>
            <h2 className="section-title font-serif">Acompáñanos en Nuestro Gran Día</h2>
            <p className="section-subtitle">
              Por favor completa tu confirmación antes del <strong>1 de Agosto de 2027</strong> para asignar tu mesa y pase de ingreso.
            </p>
          </div>

          {rsvpSubmitted && registeredGuest ? (
            <div className="rsvp-success-banner animate-fade-in">
              <CheckCircle size={54} color="var(--burgundy-700)" />
              <h3 className="font-serif">¡Gracias por confirmar, {registeredGuest.name}!</h3>
              <p>Tu asistencia ha sido registrada exitosamente.</p>
              <div className="rsvp-success-details">
                <span>Civil (8/10): <strong>{registeredGuest.attendsCivil ? 'Sí' : 'No'}</strong></span>
                <span>•</span>
                <span>Fiesta (9/10): <strong>{registeredGuest.attendsParty ? 'Sí' : 'No'}</strong></span>
                <span>•</span>
                <span>Menú: <strong>{registeredGuest.menu || 'Tradicional'}</strong></span>
                {registeredGuest.companions > 0 && (
                  <>
                    <span>•</span>
                    <span>+{registeredGuest.companions} acompañante(s)</span>
                  </>
                )}
              </div>

              {/* BOTÓN PARA ABRIR PASE DIGITAL */}
              <div className="pass-ready-action">
                <button 
                  type="button" 
                  className="btn-primary btn-lg"
                  onClick={() => setPassGuest(registeredGuest)}
                >
                  <QrCode size={20} /> Ver y Descargar mi Pase de Acceso QR
                </button>
              </div>

              <button 
                type="button" 
                className="btn-outline-subtle" 
                onClick={() => setRsvpSubmitted(false)}
              >
                Modificar datos o registrar a otro invitado
              </button>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="rsvp-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre y Apellido Completo *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ej. Martín Sánchez"
                    value={rsvpData.name}
                    onChange={e => setRsvpData({ ...rsvpData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Teléfono de Contacto (WhatsApp) *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="+54 9 11 5555 1234"
                    value={rsvpData.phone}
                    onChange={e => setRsvpData({ ...rsvpData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>¿Asistirás a la boda?</label>
                  <select 
                    value={rsvpData.status}
                    onChange={e => setRsvpData({ ...rsvpData, status: e.target.value })}
                  >
                    <option value="Confirmado">¡Sí, allí estaré con mucha alegría! 🎉</option>
                    <option value="Rechazado">Lamentablemente no podré asistir 💔</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Acompañantes adicionales</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="6"
                    value={rsvpData.companions}
                    onChange={e => setRsvpData({ ...rsvpData, companions: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {rsvpData.status === 'Confirmado' && (
                <>
                  {/* SELECCIÓN DE EVENTOS DUAL */}
                  <div className="events-checkbox-group">
                    <label className="checkbox-block">
                      <input 
                        type="checkbox"
                        checked={rsvpData.attendsCivil}
                        onChange={e => setRsvpData({ ...rsvpData, attendsCivil: e.target.checked })}
                      />
                      <div>
                        <strong>Asistiré al Civil</strong>
                        <small>Viernes 8 de Octubre, 11:30 hs</small>
                      </div>
                    </label>

                    <label className="checkbox-block">
                      <input 
                        type="checkbox"
                        checked={rsvpData.attendsParty}
                        onChange={e => setRsvpData({ ...rsvpData, attendsParty: e.target.checked })}
                      />
                      <div>
                        <strong>Asistiré a la Gran Fiesta</strong>
                        <small>Sábado 9 de Octubre, {partyInfo.time || '21:00 hs'}</small>
                      </div>
                    </label>
                  </div>

                  {rsvpData.companions > 0 && (
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label>Nombre(s) de tus acompañantes</label>
                      <input 
                        type="text"
                        placeholder="Ej. Paula Gómez y Mateo Sánchez"
                        value={rsvpData.companionNames}
                        onChange={e => setRsvpData({ ...rsvpData, companionNames: e.target.value })}
                      />
                    </div>
                  )}

                  {/* SELECCIÓN DE MENÚ INTERACTIVO */}
                  <div className="menu-selector-section">
                    <div className="menu-selector-header">
                      <Utensils size={18} color="var(--burgundy-700)" />
                      <h4>Selecciona tu Preferencia de Menú Gastronómico</h4>
                    </div>
                    <div className="menu-cards-grid">
                      {menuOptions.map(opt => (
                        <div 
                          key={opt.id}
                          className={`menu-option-card ${rsvpData.menu === opt.id ? 'selected' : ''}`}
                          onClick={() => setRsvpData({ ...rsvpData, menu: opt.id })}
                        >
                          <div className="menu-option-top">
                            <span className="menu-badge">{opt.badge}</span>
                            <input 
                              type="radio" 
                              name="menu" 
                              checked={rsvpData.menu === opt.id} 
                              readOnly 
                            />
                          </div>
                          <strong className="menu-title">{opt.title}</strong>
                          <p className="menu-desc">{opt.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="form-group" style={{ marginTop: '1.2rem' }}>
                    <label>Alergias o Restricciones Específicas</label>
                    <input 
                      type="text"
                      placeholder="Ej. Alergia severa a frutos secos, mariscos, etc."
                      value={rsvpData.allergies}
                      onChange={e => setRsvpData({ ...rsvpData, allergies: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div className="form-submit-row">
                <button type="submit" className="btn-primary btn-lg">
                  Confirmar Asistencia &amp; Generar Pase
                </button>
              </div>

              <div className="pass-lookup-hint">
                <span>¿Ya habías confirmado antes?</span>{' '}
                <button 
                  type="button" 
                  className="link-lookup-btn"
                  onClick={() => setPassLookupOpen(true)}
                >
                  Consulta tu Pase Digital QR aquí
                </button>
              </div>
            </form>
          )}
        </section>

        {/* LUNA DE MIEL EN BARILOCHE & REGALOS */}
        <section id="bariloche">
          <PublicHoneymoonBariloche />
        </section>

        {/* ÁLBUM COLABORATIVO EN VIVO */}
        <section id="album">
          <PublicLiveGallery onNavigateToAdminAlbum={onNavigateToAlbum} />
        </section>

        {/* MÚSICA & PLAYLIST COLABORATIVA */}
        <section id="musica" className="music-suggestions-section card-luxury">
          <div className="music-header">
            <div>
              <span className="section-kicker">LA FIESTA LA HACEMOS JUNTOS</span>
              <h2 className="section-title font-serif">¿Qué canción no puede faltar? 🎶</h2>
              <p className="section-subtitle">
                Comparte ese tema que te hará saltar a la pista de baile con {bride} y {groom}.
              </p>
            </div>
            <div className="music-icon-wrap">
              <Music size={30} />
            </div>
          </div>

          <form onSubmit={handleSongSubmit} className="song-form">
            <div className="song-inputs-row">
              <input 
                type="text" 
                placeholder="Título de la Canción (ej. Vivir Mi Vida)"
                required
                value={songForm.title}
                onChange={e => setSongForm({ ...songForm, title: e.target.value })}
              />
              <input 
                type="text" 
                placeholder="Artista (ej. Marc Anthony)"
                required
                value={songForm.artist}
                onChange={e => setSongForm({ ...songForm, artist: e.target.value })}
              />
              <input 
                type="text" 
                placeholder="Tu Nombre"
                value={songForm.requestedBy}
                onChange={e => setSongForm({ ...songForm, requestedBy: e.target.value })}
              />
              <button type="submit" className="btn-primary btn-song-submit">
                <Send size={15} /> Sugerir
              </button>
            </div>
          </form>

          {songSubmitted && (
            <div className="song-toast-success animate-fade-in">
              ✓ ¡Canción enviada al repertorio de los novios!
            </div>
          )}

          <div className="songs-playlist-preview">
            <span className="playlist-title">Temas más votados por los invitados:</span>
            {(!data.songs || data.songs.length === 0) ? (
              <p className="songs-empty">
                Aún no hay canciones pedidas. ¡Sé el primero en proponer un tema para la fiesta!
              </p>
            ) : (
              <div className="songs-grid">
                {data.songs.map(song => (
                  <div key={song.id} className="song-pill-item">
                    <div className="song-info">
                      <span className="song-title-text">🎵 {song.title}</span>
                      <span className="song-artist-text">{song.artist} • <small>por {song.requestedBy}</small></span>
                    </div>
                    <button 
                      type="button"
                      className="vote-btn"
                      onClick={() => voteSong(song.id)}
                      title="¡Votar por esta canción!"
                    >
                      <ThumbsUp size={13} /> {song.votes || 0}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* MURO DE BUENOS DESEOS */}
        <section id="deseos">
          <GuestbookSection />
        </section>

      </div>

      {/* FOOTER DELICADO */}
      <footer className="public-footer">
        <div className="footer-monogram font-serif">{bride[0]} &amp; {groom[0]}</div>
        <p className="footer-names font-serif">{bride} &amp; {groom}</p>
        <p className="footer-sub">Viernes 8 de Octubre &amp; Sábado 9 de Octubre de 2027</p>
        <p className="footer-quote font-display">
          "Gracias por formar parte de nuestra historia y acompañarnos en el día más feliz de nuestras vidas."
        </p>

        {/* INGRESO DISCRETO EXCLUSIVO PARA LOS NOVIOS */}
        {onAdminAccess && (
          <div className="novios-private-entry">
            <button 
              type="button" 
              className="btn-novios-gate" 
              onClick={() => {
                setPinError(false);
                setAdminPinInput('');
                setShowAdminPinModal(true);
              }}
            >
              <Lock size={12} /> ¿Sos Yanet o Julián? Ingreso Privado de los Novios
            </button>
          </div>
        )}
      </footer>

      </div> {/* FIN DE #invitacion-contenido */}

      {/* MODAL DE ACCESO PRIVADO DE LOS NOVIOS CON PIN */}
      {showAdminPinModal && (
        <div className="modal-backdrop-luxury animate-fade-in" onClick={() => setShowAdminPinModal(false)}>
          <div className="modal-card-luxury pin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-luxury">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Lock size={20} color="var(--burgundy-700)" />
                <h3 className="font-serif">Panel Privado de los Novios</h3>
              </div>
              <button 
                type="button" 
                className="btn-close-modal" 
                onClick={() => setShowAdminPinModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body-luxury">
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.2rem', lineHeight: 1.5 }}>
                Este acceso es exclusivo para que <strong>Yanet &amp; Julián</strong> administren invitados, mesas, pagos y la configuración general.
              </p>

              {/* ACCESO RÁPIDO SEGÚN USUARIO NOVIOS (YANET PRIMERO, LUEGO JULIÁN) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.4rem' }}>
                <button
                  type="button"
                  className="btn-outline-subtle"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '0.8rem 0.5rem',
                    borderRadius: '8px',
                    borderColor: 'rgba(184, 107, 88, 0.4)',
                    background: 'var(--surface-card-subtle)',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    switchUser && switchUser('yanet');
                    setShowAdminPinModal(false);
                    onAdminAccess();
                    toast && toast.success('¡Bienvenida, Yanet! Sesión sincronizada.');
                  }}
                >
                  <span style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>👰</span>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--burgundy-800)' }}>Soy Yanet</strong>
                  <small style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>La Novia (Admin)</small>
                </button>

                <button
                  type="button"
                  className="btn-outline-subtle"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '0.8rem 0.5rem',
                    borderRadius: '8px',
                    borderColor: 'rgba(110, 20, 40, 0.3)',
                    background: 'var(--surface-card-subtle)',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    switchUser && switchUser('julian');
                    setShowAdminPinModal(false);
                    onAdminAccess();
                    toast && toast.success('¡Bienvenido, Julián! Sesión sincronizada.');
                  }}
                >
                  <span style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>🤵</span>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--burgundy-800)' }}>Soy Julián</strong>
                  <small style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>El Novio (Admin)</small>
                </button>
              </div>

              <div style={{ textAlign: 'center', margin: '0.8rem 0', position: 'relative' }}>
                <span style={{ background: '#FFFDF9', padding: '0 0.8rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  O ingresa con PIN maestro de 4 dígitos (2027)
                </span>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = adminPinInput.trim();
                  if (!val || val === '2027' || val === 'Julian2027!' || val === 'admin123') {
                    switchUser && switchUser('julian');
                    setShowAdminPinModal(false);
                    onAdminAccess();
                    toast && toast.success('¡Acceso concedido al panel!');
                  } else if (val === 'Yanet2027!') {
                    switchUser && switchUser('yanet');
                    setShowAdminPinModal(false);
                    onAdminAccess();
                    toast && toast.success('¡Bienvenida, Yanet!');
                  } else {
                    setPinError(true);
                  }
                }}
              >
                <div className="form-group">
                  <label>PIN de Acceso (por defecto: 2027)</label>
                  <input
                    type="password"
                    placeholder="Ingresa 2027"
                    value={adminPinInput}
                    onChange={(e) => {
                      setAdminPinInput(e.target.value);
                      setPinError(false);
                    }}
                    autoFocus
                  />
                  {pinError && (
                    <span style={{ display: 'block', fontSize: '0.78rem', color: '#DC2626', marginTop: '0.35rem' }}>
                      PIN incorrecto. El PIN por defecto es 2027.
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.4rem' }}>
                  <button
                    type="button"
                    className="btn-outline-subtle"
                    onClick={() => setShowAdminPinModal(false)}
                  >
                    Seguir en la Invitación
                  </button>
                  <button type="submit" className="btn-primary">
                    Ingresar con Clave
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE PASE DIGITAL QR */}
      {passGuest && (
        <QrPassModal 
          guest={passGuest} 
          onClose={() => setPassGuest(null)} 
        />
      )}

      {/* MODAL DE CONSULTA DE PASE */}
      {passLookupOpen && (
        <div className="modal-backdrop-luxury animate-fade-in">
          <div className="modal-card-luxury lookup-modal-card">
            <div className="modal-header-luxury">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <QrCode size={22} color="var(--burgundy-700)" />
                <h3 className="font-serif">Consultar Pase Digital QR</h3>
              </div>
              <button 
                type="button" 
                className="btn-close-modal" 
                onClick={() => setPassLookupOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body-luxury">
              <p className="lookup-modal-desc">
                Ingresa tu nombre, apellido o número de WhatsApp con el que confirmaste tu asistencia para visualizar tu pase de entrada:
              </p>

              <form onSubmit={handleLookupPass} className="lookup-modal-form">
                <div className="form-group">
                  <input 
                    type="text" 
                    required
                    placeholder="Ej. Martín Sánchez o +54 9 11..."
                    value={lookupQuery}
                    onChange={e => setLookupQuery(e.target.value)}
                    autoFocus
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.2rem' }}>
                  <button 
                    type="button" 
                    className="btn-outline-subtle" 
                    onClick={() => setPassLookupOpen(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary">
                    <Search size={16} /> Buscar mi Pase
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .public-wedding-page {
          background-color: var(--surface-cream);
          min-height: 100vh;
          padding-bottom: 3rem;
          color: var(--text-primary);
        }

        /* NAVEGACIÓN RÁPIDA */
        .public-subnav {
          position: sticky;
          top: 0;
          z-index: 90;
          background: rgba(246, 239, 230, 0.94);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-gold-subtle);
          padding: 0.5rem clamp(1rem, 23vw, 315px) 0.5rem 1rem;
          overflow-x: auto;
          white-space: nowrap;
        }
        .public-subnav-inner {
          max-width: none;
          width: fit-content;
          min-width: 100%;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          justify-content: safe center;
        }
        .story-editorial-wrapper {
          max-width: 1080px;
          margin: 2.2rem auto 2.8rem auto;
          padding: 0 1.2rem;
        }
        .subnav-pill {
          font-size: 0.74rem;
          padding: 0.3rem 0.62rem;
          border-radius: var(--radius-pill);
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: all 0.2s ease;
          border: 1px solid transparent;
          flex-shrink: 0;
        }
        .subnav-pill:hover {
          color: var(--burgundy-800);
          background: var(--burgundy-50);
          border-color: var(--border-gold-subtle);
        }
        .subnav-pill.highlight {
          background: var(--burgundy-700);
          color: #FFF;
          font-weight: 600;
        }
        .subnav-pill.highlight:hover {
          background: var(--burgundy-800);
          color: #FFF;
        }

        /* HERO */
        .public-hero {
          position: relative;
          background-size: cover;
          background-position: center;
          padding: 5rem 1.5rem 4.5rem 1.5rem;
          text-align: center;
          color: white;
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.35);
        }
        .public-hero-backdrop {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(38, 7, 14, 0.88) 0%, rgba(103, 0, 26, 0.75) 50%, rgba(38, 7, 14, 0.94) 100%);
        }
        .public-hero-content {
          position: relative;
          z-index: 2;
          max-width: 820px;
          margin: 0 auto;
        }
        .hero-monogram {
          font-size: 2.3rem;
          margin-bottom: 0.4rem;
          filter: drop-shadow(0 0 12px rgba(245, 230, 200, 0.4));
        }
        .hero-eyebrow {
          letter-spacing: 0.35em;
          font-size: 0.8rem;
          color: var(--champagne-300);
          font-weight: 700;
          display: block;
          margin-bottom: 0.6rem;
        }
        .hero-names {
          font-size: clamp(2.8rem, 6vw, 4.4rem);
          color: #FFF9EE;
          margin-bottom: 1.2rem;
          line-height: 1.1;
          font-weight: 400;
          text-shadow: 0 4px 18px rgba(0, 0, 0, 0.6);
        }
        .hero-amp {
          font-style: italic;
          color: var(--gold-400);
          font-family: var(--font-serif);
        }

        /* DUAL DATES BADGE */
        .hero-dual-dates {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
          background: rgba(20, 3, 7, 0.65);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.6rem 1.4rem;
          border-radius: var(--radius-pill);
          margin-bottom: 1rem;
          backdrop-filter: blur(8px);
        }
        .dual-date-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          font-size: 0.82rem;
        }
        .dual-date-pill strong {
          color: var(--champagne-100);
          font-weight: 600;
        }
        .dual-date-pill small {
          color: var(--champagne-300);
          font-size: 0.72rem;
        }
        .date-tag {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--gold-400);
          font-weight: 700;
        }
        .dual-date-divider {
          color: var(--gold-500);
          font-size: 1.2rem;
        }
        .hero-venue-tag {
          font-size: 0.95rem;
          color: var(--champagne-200);
          margin-bottom: 1.8rem;
        }

        /* COUNTDOWN WRAPPER */
        .hero-countdown-wrapper {
          margin-bottom: 2.2rem;
        }
        .countdown-tab-switch {
          display: inline-flex;
          background: rgba(20, 3, 7, 0.6);
          padding: 3px;
          border-radius: var(--radius-pill);
          border: 1px solid rgba(184, 107, 88, 0.35);
          margin-bottom: 1rem;
        }
        .countdown-tab-btn {
          background: transparent;
          border: none;
          color: var(--champagne-300);
          font-size: 0.78rem;
          padding: 0.35rem 1rem;
          border-radius: var(--radius-pill);
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
        }
        .countdown-tab-btn.active {
          background: var(--burgundy-700);
          color: #FFF;
          font-weight: 700;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        .public-countdown-pills {
          display: flex;
          justify-content: center;
          gap: 0.8rem;
          flex-wrap: wrap;
        }
        .pill-item {
          background: rgba(25, 4, 9, 0.75);
          border: 1px solid var(--gold-500);
          padding: 0.7rem 1.2rem;
          border-radius: var(--radius-md);
          min-width: 82px;
          backdrop-filter: blur(6px);
        }
        .pill-item strong {
          display: block;
          font-size: 1.8rem;
          font-family: var(--font-serif);
          color: var(--champagne-100);
          line-height: 1;
        }
        .pill-item span {
          font-size: 0.68rem;
          letter-spacing: 0.15em;
          color: var(--champagne-300);
          text-transform: uppercase;
        }

        /* HERO CTA */
        .hero-cta-group {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .btn-hero-rsvp {
          padding: 0.85rem 2.2rem;
          font-size: 0.95rem;
          border-radius: var(--radius-pill);
          text-decoration: none;
        }
        .btn-hero-pass {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.15);
          color: var(--champagne-100);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.8rem 1.6rem;
          border-radius: var(--radius-pill);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          backdrop-filter: blur(6px);
          transition: all 0.2s ease;
        }
        .btn-hero-pass:hover {
          background: rgba(255, 255, 255, 0.25);
          color: #FFF;
          transform: translateY(-1px);
        }

        /* CONTAINER */
        .public-content-container {
          max-width: 1080px;
          margin: -2rem auto 0 auto;
          position: relative;
          z-index: 10;
          padding: 0 1.2rem;
          display: flex;
          flex-direction: column;
          gap: 2.8rem;
        }

        /* HISTORIA */
        .our-story-section {
          padding: 2.8rem 2.4rem;
        }
        .story-grid {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 2.5rem;
          align-items: center;
        }
        .story-image-wrap {
          position: relative;
        }
        .story-couple-photo {
          width: 100%;
          height: 390px;
          object-fit: cover;
          border-radius: var(--radius-md);
          border: 2px solid var(--border-gold-bright);
          box-shadow: var(--shadow-md);
        }
        .story-monogram-crest-card {
          width: 100%;
          min-height: 390px;
          background: #F6EFE6;
          border-radius: var(--radius-md);
          border: 1.5px solid #5B1322;
          box-shadow: 0 12px 32px -6px rgba(91, 19, 34, 0.22);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px;
          box-sizing: border-box;
          position: relative;
        }
        .crest-card-inner {
          width: 100%;
          height: 100%;
          border: 1px solid #B86B58;
          border-radius: 4px;
          padding: 24px 18px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          background: #FDFBF8;
        }
        .crest-wreath-svg {
          width: 82px;
          height: 82px;
          margin-bottom: 8px;
        }
        .crest-eyebrow {
          font-family: var(--font-sans);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #B86B58;
          margin-bottom: 4px;
        }
        .crest-monogram {
          margin: 0;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 2.4rem;
          font-weight: 600;
          color: #5B1322;
          line-height: 1.1;
        }
        .crest-couple-names {
          margin: 4px 0 0 0;
          font-family: var(--font-sans);
          font-size: 0.82rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #5B1322;
        }
        .crest-motto {
          font-family: var(--font-display);
          font-style: italic;
          font-size: 0.95rem;
          color: #B86B58;
          margin: 6px 0 10px 0;
        }
        .crest-date-line {
          font-family: var(--font-sans);
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          color: #7A3340;
          margin-bottom: 16px;
        }
        .btn-upload-real-photo {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #5B1322;
          color: #F6EFE6;
          border: 1px solid #5B1322;
          padding: 7px 14px;
          border-radius: var(--radius-pill);
          font-family: var(--font-sans);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(91, 19, 34, 0.25);
        }
        .btn-upload-real-photo:hover {
          background: #781A2F;
          transform: translateY(-1px);
        }
        .photo-corner-badge {
          position: absolute;
          bottom: 14px;
          right: 14px;
          background: var(--bg-burgundy-900);
          color: var(--champagne-200);
          padding: 0.3rem 0.8rem;
          border-radius: var(--radius-pill);
          font-size: 0.75rem;
          font-weight: 700;
          border: 1px solid var(--gold-500);
        }
        .section-kicker {
          font-size: 0.72rem;
          letter-spacing: 0.2em;
          color: var(--burgundy-700);
          font-weight: 700;
          display: block;
          margin-bottom: 0.4rem;
        }
        .story-heading {
          font-size: 2.2rem;
          color: var(--burgundy-900);
          margin-bottom: 1.2rem;
          font-weight: 400;
        }
        .story-paragraph {
          font-size: 1.35rem;
          color: #4A3A3D;
          line-height: 1.6;
          margin-bottom: 1.8rem;
          font-style: italic;
        }
        .wedding-details-mini {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 1.2rem;
        }
        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.7rem;
        }
        .detail-icon-box {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--burgundy-50);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .detail-item strong {
          display: block;
          font-size: 0.85rem;
          color: var(--burgundy-900);
        }
        .detail-item span {
          font-size: 0.78rem;
          color: var(--text-muted);
        }

        /* UBICACIONES DUALES */
        .locations-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.6rem;
        }
        .location-card {
          padding: 2.2rem;
          display: flex;
          flex-direction: column;
        }
        .featured-location {
          border: 1.5px solid var(--gold-400);
          box-shadow: 0 8px 26px rgba(103, 0, 26, 0.08);
        }
        .location-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        .location-tag {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 0.2rem 0.6rem;
          border-radius: var(--radius-pill);
        }
        .civil-tag {
          background: var(--champagne-100);
          color: var(--burgundy-900);
        }
        .party-tag {
          background: var(--burgundy-700);
          color: #FFF;
        }
        .location-date-badge {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--burgundy-800);
        }
        .location-venue-title {
          font-size: 1.6rem;
          color: var(--burgundy-900);
          margin-bottom: 0.6rem;
        }
        .location-address, .location-time {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-bottom: 0.4rem;
        }
        .location-notes {
          margin: 1.2rem 0;
          padding: 0.8rem 1rem;
          background: var(--surface-card-subtle);
          border-left: 3px solid var(--burgundy-700);
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
          font-size: 0.82rem;
          color: var(--text-secondary);
        }
        .location-buttons-row {
          display: flex;
          gap: 0.8rem;
          margin-top: auto;
          padding-top: 1rem;
        }
        .btn-location {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 0.65rem 0.8rem;
          font-size: 0.82rem;
          font-weight: 600;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-gmaps {
          background: var(--burgundy-700);
          color: #FFF;
        }
        .btn-gmaps:hover {
          background: var(--burgundy-800);
          color: #FFF;
        }
        .btn-waze {
          background: white;
          color: var(--burgundy-800);
          border: 1px solid var(--border-gold-subtle);
        }
        .btn-waze:hover {
          background: var(--burgundy-50);
        }

        /* TIMELINE */
        .timeline-section {
          padding: 2.8rem 2.2rem;
        }
        .timeline-day-tabs {
          display: flex;
          justify-content: center;
          gap: 0.8rem;
          margin-bottom: 2.2rem;
          flex-wrap: wrap;
        }
        .timeline-tab-btn {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.6rem 1.4rem;
          border-radius: var(--radius-pill);
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .timeline-tab-btn.active {
          background: var(--burgundy-700);
          color: #FFF;
          border-color: var(--burgundy-700);
          box-shadow: 0 4px 12px rgba(103, 0, 26, 0.15);
        }
        .timeline-empty {
          text-align: center;
          color: var(--text-muted);
          font-size: 0.9rem;
          padding: 2rem 0;
        }
        .interactive-timeline {
          position: relative;
          max-width: 680px;
          margin: 0 auto;
          padding-left: 2rem;
        }
        .interactive-timeline::before {
          content: '';
          position: absolute;
          left: 6px;
          top: 10px;
          bottom: 10px;
          width: 2px;
          background: var(--border-gold-bright);
        }
        .timeline-step-item {
          position: relative;
          margin-bottom: 2rem;
          display: flex;
          align-items: flex-start;
          gap: 1.2rem;
        }
        .timeline-step-dot {
          position: absolute;
          left: -2rem;
          top: 8px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--burgundy-700);
          border: 3px solid #FFF;
          box-shadow: 0 0 0 1px var(--gold-500);
        }
        .timeline-step-badge {
          background: var(--burgundy-50);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.35rem 0.8rem;
          border-radius: var(--radius-pill);
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--burgundy-800);
          white-space: nowrap;
        }
        .timeline-step-content {
          flex: 1;
        }
        .step-title-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.3rem;
        }
        .step-title-row h4 {
          font-size: 1.15rem;
          color: var(--burgundy-900);
          margin: 0;
        }
        .step-icon {
          font-size: 1.2rem;
        }
        .step-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin: 0;
          line-height: 1.45;
        }

        /* DRESS CODE */
        .dresscode-section {
          padding: 2.8rem 2.2rem;
        }
        .dresscode-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: stretch;
        }
        .dresscode-main-card {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          padding: 2rem;
          text-align: center;
        }
        .dresscode-icon {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: var(--champagne-100);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.2rem auto;
        }
        .dresscode-title {
          font-size: 1.4rem;
          color: var(--burgundy-900);
          margin-bottom: 0.6rem;
        }
        .dresscode-desc {
          font-size: 0.95rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }
        .avoid-colors-box {
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 1.2rem;
          text-align: left;
        }
        .avoid-colors-label {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--burgundy-800);
          margin-bottom: 0.6rem;
        }
        .avoid-colors-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .avoid-color-pill {
          background: #FFF;
          border: 1px solid #E5D5C8;
          padding: 0.25rem 0.7rem;
          border-radius: var(--radius-pill);
          font-size: 0.78rem;
          color: var(--text-primary);
        }
        .avoid-strike {
          color: #DC2626;
          font-weight: 700;
          margin-right: 2px;
        }
        .dresscode-tips-card {
          background: #FFF;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          padding: 2rem;
          display: flex;
          flex-direction: column;
        }
        .tips-title {
          font-size: 1.3rem;
          color: var(--burgundy-900);
          margin-bottom: 0.8rem;
        }
        .tips-text {
          font-size: 0.92rem;
          color: var(--text-secondary);
          line-height: 1.55;
          margin-bottom: 1.5rem;
        }
        .tips-checks-list {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          margin-top: auto;
        }
        .tip-check-item {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.85rem;
          color: var(--text-primary);
        }

        /* RSVP */
        .rsvp-section-card {
          padding: 3.2rem 2.5rem;
        }
        .events-checkbox-group {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .checkbox-block {
          display: flex;
          align-items: flex-start;
          gap: 0.8rem;
          padding: 1rem 1.2rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .checkbox-block input {
          margin-top: 3px;
          cursor: pointer;
        }
        .checkbox-block strong {
          display: block;
          font-size: 0.9rem;
          color: var(--burgundy-900);
        }
        .checkbox-block small {
          display: block;
          font-size: 0.78rem;
          color: var(--text-muted);
        }
        .menu-selector-section {
          margin: 1.8rem 0;
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 1.5rem;
        }
        .menu-selector-header {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 1.2rem;
        }
        .menu-selector-header h4 {
          font-size: 1.05rem;
          color: var(--burgundy-800);
          margin: 0;
        }
        .menu-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 0.9rem;
        }
        .menu-option-card {
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          padding: 1.1rem;
          background: var(--surface-card-subtle);
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
        }
        .menu-option-card:hover {
          border-color: var(--gold-500);
          background: white;
          transform: translateY(-2px);
        }
        .menu-option-card.selected {
          border: 2px solid var(--burgundy-700);
          background: #FFF9FA;
          box-shadow: 0 4px 14px rgba(103, 0, 26, 0.1);
        }
        .menu-option-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }
        .menu-badge {
          font-size: 0.68rem;
          font-weight: 700;
          background: var(--champagne-200);
          color: var(--burgundy-950);
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
        }
        .menu-title {
          font-size: 0.9rem;
          color: var(--burgundy-900);
          margin-bottom: 0.35rem;
        }
        .menu-desc {
          font-size: 0.78rem;
          color: var(--text-secondary);
          line-height: 1.4;
          margin: 0;
        }
        .form-submit-row {
          text-align: center;
          margin-top: 2rem;
        }
        .btn-lg {
          padding: 0.95rem 2.8rem;
          font-size: 1rem;
        }
        .pass-lookup-hint {
          text-align: center;
          margin-top: 1.4rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .link-lookup-btn {
          background: none;
          border: none;
          color: var(--burgundy-700);
          font-weight: 700;
          text-decoration: underline;
          cursor: pointer;
        }

        /* RSVP SUCCESS BANNER */
        .rsvp-success-banner {
          text-align: center;
          padding: 3rem 1.5rem;
        }
        .rsvp-success-banner h3 {
          font-size: 2rem;
          color: var(--burgundy-800);
          margin: 1rem 0 0.4rem 0;
        }
        .rsvp-success-details {
          display: flex;
          justify-content: center;
          gap: 0.8rem;
          flex-wrap: wrap;
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin: 1.2rem 0 1.8rem 0;
        }
        .pass-ready-action {
          margin-bottom: 1.8rem;
        }
        .btn-outline-subtle {
          background: transparent;
          border: 1px solid var(--border-gold-subtle);
          color: var(--text-secondary);
          padding: 0.55rem 1.2rem;
          border-radius: var(--radius-pill);
          font-size: 0.82rem;
          cursor: pointer;
        }
        .btn-outline-subtle:hover {
          color: var(--burgundy-800);
          background: var(--burgundy-50);
        }

        /* MÚSICA */
        .music-suggestions-section {
          padding: 2.8rem 2.4rem;
        }
        .music-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.8rem;
        }
        .music-icon-wrap {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: var(--champagne-200);
          color: var(--burgundy-700);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .song-inputs-row {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr auto;
          gap: 0.8rem;
        }
        .song-inputs-row input {
          padding: 0.75rem 0.9rem;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          background: #FFF;
        }
        .btn-song-submit {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.75rem 1.4rem;
          white-space: nowrap;
        }
        .song-toast-success {
          background: #E8F5E9;
          color: #2E7D32;
          padding: 0.6rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          margin-top: 0.8rem;
          font-weight: 600;
        }
        .songs-playlist-preview {
          margin-top: 2rem;
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 1.5rem;
        }
        .playlist-title {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--burgundy-700);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          display: block;
          margin-bottom: 0.9rem;
        }
        .songs-empty {
          color: var(--text-muted);
          font-size: 0.88rem;
          padding: 1rem 0;
          text-align: center;
        }
        .songs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 0.8rem;
        }
        .song-pill-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.65rem 0.9rem;
          background: #FFF;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
        }
        .song-title-text {
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--text-primary);
          display: block;
        }
        .song-artist-text {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .vote-btn {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          color: var(--burgundy-700);
          padding: 0.35rem 0.65rem;
          border-radius: var(--radius-pill);
          font-size: 0.78rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .vote-btn:hover {
          background: var(--burgundy-50);
          transform: scale(1.04);
        }

        /* FOOTER */
        .public-footer {
          margin-top: 5rem;
          text-align: center;
          padding: 3rem 1.5rem 2rem 1.5rem;
          border-top: 1px solid var(--border-gold-subtle);
          background: linear-gradient(180deg, transparent, rgba(235, 227, 219, 0.4));
        }
        .footer-monogram {
          font-size: 2.2rem;
          color: var(--gold-500);
          margin-bottom: 0.4rem;
        }
        .footer-names {
          font-size: 1.6rem;
          color: var(--burgundy-900);
          margin-bottom: 0.3rem;
        }
        .footer-sub {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 1.2rem;
        }
        .footer-quote {
          font-size: 1.05rem;
          color: var(--text-secondary);
          max-width: 550px;
          margin: 0 auto;
          font-style: italic;
        }

        /* MODAL LOOKUP */
        .lookup-modal-card {
          max-width: 440px;
        }
        .lookup-modal-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-bottom: 1.2rem;
          line-height: 1.5;
        }

        /* BOTON DISCRETO DE INGRESO NOVIOS */
        .novios-private-entry {
          margin-top: 2.5rem;
          display: flex;
          justify-content: center;
        }
        .btn-novios-gate {
          background: rgba(255, 255, 255, 0.6);
          border: 1px dashed rgba(110, 20, 40, 0.25);
          color: var(--text-muted);
          font-size: 0.78rem;
          padding: 0.5rem 1.2rem;
          border-radius: var(--radius-pill);
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          transition: all 0.25s ease;
          font-family: inherit;
        }
        .btn-novios-gate:hover {
          background: var(--burgundy-50);
          border-color: var(--burgundy-700);
          color: var(--burgundy-700);
          transform: translateY(-1px);
        }
        .pin-modal-card {
          max-width: 420px;
        }

        /* RESPONSIVE */
        @media (max-width: 850px) {
          .story-grid { grid-template-columns: 1fr; }
          .story-couple-photo { height: 320px; }
          .song-inputs-row { grid-template-columns: 1fr; }
          .wedding-details-mini { grid-template-columns: 1fr; }
          .events-checkbox-group { grid-template-columns: 1fr; }
          .dresscode-grid { grid-template-columns: 1fr; }
          .hero-dual-dates { flex-direction: column; gap: 0.4rem; }
          .dual-date-divider { display: none; }
          .public-subnav { display: none; }
        }
      `}</style>
    </div>
  );
};