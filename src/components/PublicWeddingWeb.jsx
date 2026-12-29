import React, { useState, useEffect, useMemo } from 'react';
import {
  Heart, Music, Utensils, Camera, MapPin, Calendar, Clock,
  CheckCircle, ThumbsUp, Send, Sparkles, Gift, Copy, Check,
  QrCode, Search, X, Lock, Play, Pause, Volume2, VolumeX,
  Wine, MessageCircleHeart, ChevronDown, RotateCcw
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { QrPassModal } from './QrPassModal';
import { PublicHoneymoonBariloche } from './PublicHoneymoonBariloche';
import { PublicPhysicalGifts } from './PublicPhysicalGifts';
import { PublicLiveGallery } from './PublicLiveGallery';
import { GuestbookSection } from './GuestbookSection';
import { FloatingMusicPlayer } from './FloatingMusicPlayer';
import { useInvitationAudio } from '../hooks/useInvitationAudio';
import { parseLocalDateParts } from '../utils/weddingMeta';
import './PublicWeddingWeb.css';

/**
 * Guirnalda floral botánica delicada en paleta editorial (bordó, terracota, rosa empolvado, salvia)
 * inspirada directamente en los remates florales del modelo.
 */
const FloralGarlandSVG = ({ flip = false, className = '' }) => (
  <svg
    viewBox="0 0 420 74"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inv-floral-garland ${className}`}
    style={flip ? { transform: 'scaleY(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Tallos curvos suaves */}
    <path d="M 28,12 C 95,42 155,46 210,32 C 265,46 325,42 392,12" stroke="#8C9A86" strokeWidth="1.05" strokeLinecap="round" opacity="0.7" />
    <path d="M 65,10 C 115,32 165,36 210,20 C 255,36 305,32 355,10" stroke="#B86B58" strokeWidth="0.85" strokeLinecap="round" opacity="0.55" />

    {/* Hojas de olivo y eucalipto a lo largo del arco */}
    <g fill="#9AA892" opacity="0.62">
      <path d="M 48,22 C 38,14 32,20 40,28 C 44,31 48,27 48,22 Z" />
      <path d="M 78,31 C 68,24 62,32 72,38 C 77,40 80,35 78,31 Z" />
      <path d="M 118,38 C 110,48 119,54 126,45 C 128,41 123,37 118,38 Z" />
      <path d="M 162,38 C 154,28 164,22 170,31 C 172,35 167,39 162,38 Z" />
      <path d="M 258,38 C 266,28 256,22 250,31 C 248,35 253,39 258,38 Z" />
      <path d="M 302,38 C 310,48 301,54 294,45 C 292,41 297,37 302,38 Z" />
      <path d="M 342,31 C 352,24 358,32 348,38 C 343,40 340,35 342,31 Z" />
      <path d="M 372,22 C 382,14 388,20 380,28 C 376,31 372,27 372,22 Z" />
    </g>

    {/* Hojas secundarias en tono terracota suave */}
    <g fill="#C98A7A" opacity="0.48">
      <path d="M 96,26 C 92,16 102,13 106,22 C 107,26 101,28 96,26 Z" />
      <path d="M 142,42 C 138,52 148,56 152,47 C 153,43 147,40 142,42 Z" />
      <path d="M 278,42 C 282,52 272,56 268,47 C 267,43 273,40 278,42 Z" />
      <path d="M 324,26 C 328,16 318,13 314,22 C 313,26 319,28 324,26 Z" />
    </g>

    {/* Flor central bordó delicada (rosa acuarelada) */}
    <g transform="translate(210, 31)">
      <circle cx="0" cy="0" r="10.5" fill="#5B1322" opacity="0.14" />
      <circle cx="-4" cy="-3" r="5.5" fill="#7A1D30" opacity="0.72" />
      <circle cx="4" cy="-3" r="5.5" fill="#631526" opacity="0.76" />
      <circle cx="0" cy="4" r="5.8" fill="#5B1322" opacity="0.82" />
      <circle cx="0" cy="0" r="3.6" fill="#9A364B" opacity="0.85" />
      <circle cx="0" cy="0" r="1.4" fill="#EFE5D8" />
    </g>

    {/* Flores laterales rosado-terracota */}
    <g transform="translate(132, 33)">
      <circle cx="-3" cy="-2" r="4.2" fill="#C97B69" opacity="0.68" />
      <circle cx="3" cy="-2" r="4.2" fill="#B86B58" opacity="0.72" />
      <circle cx="0" cy="3" r="4.4" fill="#A65A48" opacity="0.74" />
      <circle cx="0" cy="0" r="1.5" fill="#FAF6F0" />
    </g>
    <g transform="translate(288, 33)">
      <circle cx="-3" cy="-2" r="4.2" fill="#C97B69" opacity="0.68" />
      <circle cx="3" cy="-2" r="4.2" fill="#B86B58" opacity="0.72" />
      <circle cx="0" cy="3" r="4.4" fill="#A65A48" opacity="0.74" />
      <circle cx="0" cy="0" r="1.5" fill="#FAF6F0" />
    </g>

    {/* Capullos bordó y puntitos delicados */}
    <circle cx="64" cy="24" r="3.2" fill="#6E192B" opacity="0.7" />
    <circle cx="182" cy="39" r="2.8" fill="#B86B58" opacity="0.7" />
    <circle cx="238" cy="39" r="2.8" fill="#B86B58" opacity="0.7" />
    <circle cx="356" cy="24" r="3.2" fill="#6E192B" opacity="0.7" />

    <circle cx="94" cy="40" r="1.6" fill="#5B1322" opacity="0.55" />
    <circle cx="164" cy="22" r="1.4" fill="#5B1322" opacity="0.45" />
    <circle cx="256" cy="22" r="1.4" fill="#5B1322" opacity="0.45" />
    <circle cx="326" cy="40" r="1.6" fill="#5B1322" opacity="0.55" />
  </svg>
);

/**
 * Silueta minimalista formal (traje y vestido de gala) para Código de Vestimenta — fiel al modelo.
 */
const FormalCoupleSilhouetteSVG = () => (
  <svg viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg" className="inv-dresscode-silhouette" aria-hidden="true">
    {/* Silueta Traje (Izquierda) */}
    <g fill="#5B1322">
      <circle cx="36" cy="22" r="6.5" />
      <path d="M 27,32 C 27,30 30,29 36,29 C 42,29 45,30 45,32 L 47,56 L 43,56 L 42,41 L 41,62 L 42,96 L 37,96 L 36,68 L 35,96 L 30,96 L 31,62 L 30,41 L 29,56 L 25,56 Z" />
      {/* Camisa y moño sutil */}
      <polygon points="36,39 33,31 39,31" fill="#FAF7F2" />
      <rect x="34.5" y="31.5" width="3" height="1.8" rx="0.6" fill="#B86B58" />
    </g>

    {/* Silueta Vestido de Gala (Derecha) */}
    <g fill="#5B1322">
      <circle cx="72" cy="24" r="6.2" />
      {/* Peinado recogido */}
      <circle cx="77" cy="21" r="2.6" />
      {/* Vestido largo estilizado */}
      <path d="M 65,33 C 67,31.5 77,31.5 79,33 L 82,49 L 78.5,49 L 77,39 L 75.5,52 C 79,65 84,82 88,96 L 56,96 C 60,82 65,65 68.5,52 L 67,39 L 65.5,49 L 62,49 Z" />
      {/* Cintura terracota fina */}
      <path d="M 68.2,52 Q 72,53.5 75.8,52" stroke="#EFE5D8" strokeWidth="1.2" fill="none" />
    </g>
  </svg>
);

const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0');

export const PublicWeddingWeb = ({
  initialGuestName = '',
  initialPassCode = '',
  initialSeats = null,
  autoOpenAdminLogin = false,
  previewMode = false,
  onAdminAccess
}) => {
  const { data, addGuest, updateGuest, addSong, voteSong, loginUser, updateCouple } = useWedding();
  const toast = useToast();

  // Resolver invitado personalizado por código QR (?pase=...) o nombre (?invitado=...)
  const matchedGuestRecord = useMemo(() => {
    const list = data.guests || [];
    if (initialPassCode) {
      const byPass = list.find(
        (g) =>
          (g.passCode && g.passCode.toUpperCase() === initialPassCode.toUpperCase()) ||
          (g.id && String(g.id) === String(initialPassCode))
      );
      if (byPass) return byPass;
    }
    if (initialGuestName?.trim()) {
      const target = initialGuestName.trim().toLowerCase();
      return list.find((g) => (g.name || '').trim().toLowerCase() === target) || null;
    }
    return null;
  }, [data.guests, initialPassCode, initialGuestName]);

  const guestDisplayName = (initialGuestName || matchedGuestRecord?.name || '').trim();
  const guestSeats =
    initialSeats && Number(initialSeats) > 0
      ? Number(initialSeats)
      : matchedGuestRecord?.maxAllowedSeats ?? null;

  // Estados de modales limpios
  const [activeModal, setActiveModal] = useState(null); // 'rsvp' | 'bariloche' | 'album' | 'songs' | 'wishes' | null
  const [showBankInline, setShowBankInline] = useState(false);
  const [copiedAlias, setCopiedAlias] = useState(false);

  // Estado del sobre a pantalla completa (100dvh fijo bloqueando scroll hasta abrir)
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(Boolean(previewMode || autoOpenAdminLogin));
  const [isEnvelopeDismissed, setIsEnvelopeDismissed] = useState(Boolean(previewMode || autoOpenAdminLogin));

  useEffect(() => {
    if (previewMode || isEnvelopeOpened) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [previewMode, isEnvelopeOpened]);

  // Modal de acceso privado de los novios
  const [showAdminPinModal, setShowAdminPinModal] = useState(Boolean(autoOpenAdminLogin));
  const [selectedAdminUser, setSelectedAdminUser] = useState('yanet');
  const [adminPinInput, setAdminPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Datos sincronizados de los novios (siempre Yanet primero, Julián después)
  const bride = data.couple?.bride || 'Yanet';
  const groom = data.couple?.groom || 'Julián';
  const musicEnabled = data.couple?.music?.enabled !== false;

  const coupleAvatar =
    data.couple?.avatarUrl === 'NONE'
      ? null
      : data.couple?.avatarUrl || '/assets/couple.jpg';

  // Sistema de audio unificado (solo activo en la invitación pública real)
  const audio = useInvitationAudio({
    enabled: musicEnabled && !previewMode,
    songUrl: data.couple?.music?.songUrl || '/sounds/wedding-song.mp3',
    trackTitle: data.couple?.music?.trackTitle || 'Die With A Smile — Lady Gaga & Bruno Mars',
    crackUrl: data.couple?.music?.foleyCrackUrl || '/sounds/wax-crack.mp3',
    slideUrl: data.couple?.music?.foleySlideUrl || '/sounds/paper-slide.mp3'
  });

  // Fechas y logística Civil & Fiesta
  const civilInfo = data.couple?.civil || {
    enabled: true,
    title: 'Ceremonia Civil',
    date: '2027-10-08T11:30:00',
    venue: 'Registro Civil de Ituzaingó',
    address: 'Ituzaingó, Buenos Aires',
    time: '11:30 hs',
    mapsUrl: 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl: 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires'
  };

  const partyInfo = data.couple?.party || {
    enabled: true,
    title: 'Recepción & Fiesta',
    date: data.couple?.date || '2027-10-09T21:00:00',
    venue: data.couple?.venue || 'Ituzaingó · Buenos Aires',
    address: data.couple?.address || 'Ituzaingó, Buenos Aires',
    time: '21:00 hs',
    mapsUrl: 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
    wazeUrl: 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires'
  };

  const civilEnabled = civilInfo.enabled !== false;
  const partyEnabled = partyInfo.enabled !== false;

  const civilParts = useMemo(
    () => parseLocalDateParts(civilInfo.date, '2027-10-08T11:30:00'),
    [civilInfo.date]
  );
  const partyParts = useMemo(
    () => parseLocalDateParts(partyInfo.date || data.couple?.date, '2027-10-09T21:00:00'),
    [partyInfo.date, data.couple?.date]
  );

  const civilMapsHref =
    civilInfo.mapsUrl || civilInfo.mapUrl || 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires';
  const partyMapsHref =
    partyInfo.mapsUrl || partyInfo.mapUrl || 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires';

  const displayPartyVenue =
    partyInfo?.venue && !partyInfo.venue.includes('Palacio San Souci')
      ? partyInfo.venue
      : 'Ituzaingó · Buenos Aires';

  // Fechas formateadas dinámicamente para portada, calendario y pie
  const sameMonthAndYear =
    civilParts.monthNum === partyParts.monthNum && civilParts.year === partyParts.year;

  const coverDateLabel = useMemo(() => {
    if (civilEnabled && partyEnabled) {
      if (sameMonthAndYear) {
        return `${civilParts.dayPad} & ${partyParts.dayPad} · ${partyParts.monthPad} · ${partyParts.year}`;
      }
      return `${civilParts.dayPad}.${civilParts.monthPad} & ${partyParts.dayPad}.${partyParts.monthPad} · ${partyParts.year}`;
    }
    const active = partyEnabled ? partyParts : civilParts;
    return `${active.dayPad} · ${active.monthPad} · ${active.year}`;
  }, [civilEnabled, partyEnabled, sameMonthAndYear, civilParts, partyParts]);

  const calendarMeta = useMemo(() => {
    if (civilEnabled && partyEnabled) {
      return {
        month: sameMonthAndYear
          ? partyParts.monthUpper
          : `${civilParts.monthShort.toUpperCase()} / ${partyParts.monthShort.toUpperCase()}`,
        weekdays: `${civilParts.weekdayShort} & ${partyParts.weekdayShort}`,
        days: `${civilParts.dayPad} & ${partyParts.dayPad}`,
        year: String(partyParts.year),
        proseDate: sameMonthAndYear
          ? `${civilParts.dayNum} & ${partyParts.dayNum} de ${partyParts.monthTitle}, ${partyParts.year}`
          : `${civilParts.dayNum} ${civilParts.monthShort} & ${partyParts.dayNum} ${partyParts.monthShort} ${partyParts.year}`
      };
    }
    const active = partyEnabled ? partyParts : civilParts;
    return {
      month: active.monthUpper,
      weekdays: active.weekdayFull.toUpperCase(),
      days: active.dayPad,
      year: String(active.year),
      proseDate: `${active.dayNum} de ${active.monthTitle}, ${active.year}`
    };
  }, [civilEnabled, partyEnabled, sameMonthAndYear, civilParts, partyParts]);

  const locationSummary = useMemo(() => {
    const addr = partyEnabled ? partyInfo.address : civilInfo.address;
    if (addr && !addr.includes('San Fernando')) return addr;
    return 'Ituzaingó, Buenos Aires';
  }, [partyEnabled, partyInfo.address, civilInfo.address]);

  // Cuenta regresiva (Fiesta o Civil) — derivado sin cascading renders
  const [selectedCountdownTarget, setCountdownTarget] = useState('party');
  const countdownTarget =
    selectedCountdownTarget === 'party' && !partyEnabled && civilEnabled
      ? 'civil'
      : selectedCountdownTarget === 'civil' && !civilEnabled && partyEnabled
        ? 'party'
        : selectedCountdownTarget;
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const targetDateObj =
        countdownTarget === 'party' ? partyParts.dateObj : civilParts.dateObj;
      const diff = targetDateObj.getTime() - Date.now();
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [countdownTarget, partyParts.dateObj, civilParts.dateObj]);

  // Itinerario filtrado (Fiesta o Civil) — derivado sin cascading renders
  const [selectedTimelineTab, setTimelineTab] = useState('party');
  const timelineTab =
    selectedTimelineTab === 'party' && !partyEnabled && civilEnabled
      ? 'civil'
      : selectedTimelineTab === 'civil' && !civilEnabled && partyEnabled
        ? 'party'
        : selectedTimelineTab;

  const filteredTimeline = useMemo(() => {
    const list = (data.timeline || []).filter((item) => item.isPublic !== false);
    const items = list
      .filter((item) => (timelineTab === 'civil' ? item.day === 'civil' : item.day !== 'civil'))
      .sort((a, b) => {
        const orderA = Number.isFinite(Number(a.orderIndex)) ? Number(a.orderIndex) : 999;
        const orderB = Number.isFinite(Number(b.orderIndex)) ? Number(b.orderIndex) : 999;
        if (orderA !== orderB) return orderA - orderB;
        return String(a.startTime || a.time || '').localeCompare(String(b.startTime || b.time || ''));
      });
    if (items.length > 0) return items;
    if (timelineTab === 'civil') {
      return [
        { id: 'c1', time: '11:15 hs', title: 'Llegada al Registro Civil' },
        { id: 'c2', time: '11:30 hs', title: 'Ceremonia Civil' },
        { id: 'c3', time: '12:15 hs', title: 'Fotos y Arroz' },
        { id: 'c4', time: '13:00 hs', title: 'Brindis Íntimo' }
      ];
    }
    return [
      { id: 'p1', time: '21:00 hs', title: 'Recepción y Cóctel' },
      { id: 'p2', time: '22:00 hs', title: 'Entrada de los Novios' },
      { id: 'p3', time: '22:30 hs', title: 'Cena de Gala' },
      { id: 'p4', time: '00:00 hs', title: 'Brindis y Vals' },
      { id: 'p5', time: '00:30 hs', title: '¡A Bailar!' }
    ];
  }, [data.timeline, timelineTab]);

  // Modal de Pase Digital QR
  const [manualPassGuest, setManualPassGuest] = useState(null);
  const [dismissedInitialPass, setDismissedInitialPass] = useState(false);
  const [passLookupOpen, setPassLookupOpen] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');

  const initialMatchedGuest = useMemo(() => {
    if (!initialPassCode || dismissedInitialPass || !data.guests?.length) return null;
    return (
      data.guests.find(
        (g) =>
          (g.passCode && g.passCode.toUpperCase() === initialPassCode.toUpperCase()) ||
          (g.id && String(g.id) === String(initialPassCode))
      ) || null
    );
  }, [initialPassCode, dismissedInitialPass, data.guests]);

  const passGuest = manualPassGuest || initialMatchedGuest;
  const setPassGuest = (guestObj) => {
    if (!guestObj) {
      setManualPassGuest(null);
      setDismissedInitialPass(true);
    } else {
      setManualPassGuest(guestObj);
    }
  };

  const handleLookupPass = (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    const q = lookupQuery.toLowerCase().trim();
    const found = data.guests?.find(
      (g) =>
        g.name?.toLowerCase().includes(q) ||
        (Array.isArray(g.familyMembers) && g.familyMembers.some((m) => m.toLowerCase().includes(q))) ||
        g.phone?.toLowerCase().includes(q) ||
        (g.passCode && g.passCode.toLowerCase().includes(q))
    );
    if (found) {
      setPassGuest(found);
      setPassLookupOpen(false);
      setLookupQuery('');
    } else {
      toast.info('No encontramos una confirmación con esos datos. Completá tu RSVP primero.');
    }
  };

  // RSVP Form
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [registeredGuest, setRegisteredGuest] = useState(null);
  const [rsvpMemberInput, setRsvpMemberInput] = useState('');
  const [rsvpData, setRsvpData] = useState({
    name: guestDisplayName || '',
    phone: matchedGuestRecord?.phone || '',
    status: 'Confirmado',
    attendingCivil: matchedGuestRecord?.attendingCivil ?? true,
    attendingParty: matchedGuestRecord?.attendingParty ?? true,
    companions: guestSeats && guestSeats > 1 ? guestSeats - 1 : 0,
    childrenCount: Number(matchedGuestRecord?.childrenCount) || 0,
    isChild: Boolean(matchedGuestRecord?.isChild),
    childMembers: Array.isArray(matchedGuestRecord?.childMembers) ? matchedGuestRecord.childMembers : [],
    familyMembers: Array.isArray(matchedGuestRecord?.familyMembers) ? matchedGuestRecord.familyMembers : [],
    companionNames: Array.isArray(matchedGuestRecord?.familyMembers)
      ? matchedGuestRecord.familyMembers.join(', ')
      : '',
    menu: matchedGuestRecord?.menu || 'Tradicional',
    allergies: '',
    notes: ''
  });

  const handleAddRsvpMember = () => {
    const parsed = String(rsvpMemberInput || '')
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsed.length === 0) return;
    setRsvpData((prev) => {
      const nextMembers = [...(prev.familyMembers || []), ...parsed];
      return {
        ...prev,
        familyMembers: nextMembers,
        companionNames: nextMembers.join(', '),
        companions: Math.max(Number(prev.companions) || 0, nextMembers.length - 1),
      };
    });
    setRsvpMemberInput('');
  };

  const handleRemoveRsvpMember = (indexToRemove) => {
    setRsvpData((prev) => {
      const removedName = (prev.familyMembers || [])[indexToRemove];
      const nextMembers = (prev.familyMembers || []).filter((_, idx) => idx !== indexToRemove);
      const nextChildMembers = removedName
        ? (prev.childMembers || []).filter((c) => c.toLowerCase() !== removedName.toLowerCase())
        : (prev.childMembers || []);
      const nextCompanions = nextMembers.length > 0 ? Math.max(0, nextMembers.length - 1) : Number(prev.companions) || 0;
      const maxPax = 1 + nextCompanions;
      return {
        ...prev,
        familyMembers: nextMembers,
        childMembers: nextChildMembers,
        childrenCount: Math.min(maxPax, Math.max(nextChildMembers.length, Math.min(Number(prev.childrenCount) || 0, maxPax))),
        companionNames: nextMembers.join(', '),
        companions: nextCompanions,
      };
    });
  };

  const handleToggleRsvpMemberChild = (memberName) => {
    setRsvpData((prev) => {
      const current = prev.childMembers || [];
      const exists = current.some((c) => c.toLowerCase() === memberName.toLowerCase());
      const nextChildMembers = exists
        ? current.filter((c) => c.toLowerCase() !== memberName.toLowerCase())
        : [...current, memberName];
      return {
        ...prev,
        childMembers: nextChildMembers,
        childrenCount: nextChildMembers.length,
      };
    });
  };

  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!rsvpData.name.trim()) {
      toast.error('Por favor ingresá tu nombre y apellido');
      return;
    }
    const pendingMembers = String(rsvpMemberInput || '')
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalMembers = [...(rsvpData.familyMembers || []), ...pendingMembers];
    const finalCompanions = finalMembers.length > 0
      ? Math.max(Number(rsvpData.companions) || 0, finalMembers.length - 1)
      : (Number(rsvpData.companions) || 0);
    const finalTotalPax = 1 + finalCompanions;
    const finalChildMembers = Array.isArray(rsvpData.childMembers) ? rsvpData.childMembers : [];
    const finalChildrenCount = Math.min(
      finalTotalPax,
      Math.max(Number(rsvpData.childrenCount) || 0, finalChildMembers.length, rsvpData.isChild ? 1 : 0)
    );
    const attendCivilFinal = civilEnabled ? Boolean(rsvpData.attendingCivil) : false;
    const attendPartyFinal = partyEnabled ? Boolean(rsvpData.attendingParty) : false;
    const isAttendingAny = (civilEnabled || partyEnabled) ? (attendCivilFinal || attendPartyFinal) : true;
    const finalStatus = isAttendingAny ? 'Confirmado' : 'Rechazado';
    const payload = {
      ...rsvpData,
      status: finalStatus,
      isUndecided: false,
      ...(finalStatus === 'Rechazado' ? { tableId: null } : {}),
      familyMembers: finalMembers,
      companionNames: finalMembers.join(', '),
      childMembers: finalChildMembers,
      childrenCount: finalChildrenCount,
      isChild: Boolean(rsvpData.isChild),
      companions: finalCompanions,
      maxAllowedSeats: Math.max(guestSeats || 1, 1 + finalCompanions, finalMembers.length),
      notes: rsvpData.allergies || rsvpData.notes || '',
      attendingCivil: attendCivilFinal,
      attendingParty: attendPartyFinal,
      attendsCivil: attendCivilFinal,
      attendsParty: attendPartyFinal
    };

    let savedGuest = null;
    if (matchedGuestRecord && matchedGuestRecord.id) {
      updateGuest(matchedGuestRecord.id, payload);
      savedGuest = { ...matchedGuestRecord, ...payload };
    } else {
      savedGuest = addGuest(payload);
    }

    setRsvpMemberInput('');
    setRegisteredGuest(savedGuest);
    setRsvpSubmitted(true);
    toast.success(
      finalStatus === 'Rechazado'
        ? `Gracias por avisarnos, ${rsvpData.name}. ¡Los vamos a extrañar!`
        : `¡Gracias ${rsvpData.name}! Tu asistencia fue confirmada.`
    );
  };

  // Canciones
  const [songForm, setSongForm] = useState({
    title: '',
    artist: '',
    requestedBy: initialGuestName || ''
  });
  const handleSongSubmit = (e) => {
    e.preventDefault();
    if (!songForm.title.trim() || !songForm.artist.trim()) {
      toast.error('Indicá título y artista de la canción');
      return;
    }
    addSong(songForm);
    setSongForm({ title: '', artist: '', requestedBy: rsvpData.name || '' });
    toast.success('¡Canción sumada a la pista de baile!');
  };

  // Apertura con música desde la portada del sobre a pantalla completa
  const handleOpenCoverWithMusic = () => {
    if (musicEnabled) {
      if (audio?.unlockAudio) audio.unlockAudio();
      if (audio?.playCrackSound) audio.playCrackSound();
      if (audio?.playSlideSound) audio.playSlideSound();
      if (audio?.startMusic) audio.startMusic();
    }
    if (!previewMode && !isEnvelopeOpened) {
      setIsEnvelopeOpened(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.setTimeout(() => {
        setIsEnvelopeDismissed(true);
      }, 880);
      return;
    }
    const target = document.getElementById('inv-monograma');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyAlias = () => {
    const aliasText = data.couple?.gifts?.alias || data.couple?.giftAlias || 'BODA.YANET.JULIAN';
    navigator.clipboard?.writeText(aliasText).catch(() => {});
    setCopiedAlias(true);
    toast.success(`Alias copiado: ${aliasText}`);
    setTimeout(() => setCopiedAlias(false), 2200);
  };

  const rawDressCode = data.couple?.dressCode;
  const dressCode = useMemo(() => {
    if (typeof rawDressCode === 'string') {
      return {
        title: rawDressCode || 'Elegante / Formal',
        description: 'Los invitamos a vestir de gala para una noche inolvidable. Reservamos el blanco y marfil exclusivamente para la novia.',
        womenTips: '',
        menTips: '',
        weatherTip: '',
        avoidedColors: []
      };
    }
    const dc = rawDressCode || {};
    const avoided = Array.isArray(dc.avoidedColors)
      ? dc.avoidedColors.map((c) =>
          typeof c === 'string' ? { name: c, hex: '#FFFFFF' } : c
        )
      : Array.isArray(dc.colorsAvoid)
        ? dc.colorsAvoid.map((c) =>
            typeof c === 'string' ? { name: c, hex: '#FFFFFF' } : c
          )
        : [];
    return {
      title: dc.title || 'Elegante / Formal',
      description:
        dc.description ||
        dc.tips ||
        'Los invitamos a vestir de gala para una noche inolvidable. Reservamos el blanco y marfil exclusivamente para la novia.',
      womenTips: dc.womenTips || '',
      menTips: dc.menTips || '',
      weatherTip: dc.weatherTip || '',
      avoidedColors: avoided
    };
  }, [rawDressCode]);

  const introMessage =
    data.couple?.invitationMessage ||
    'Love never fails. Con inmensa alegría queremos invitarte a celebrar el comienzo de nuestra vida juntos.';

  const storyHeadline = data.couple?.storyHeadline || 'Nuestra Historia';
  const storyText =
    data.couple?.storyNarrative ||
    "Todo empezó como empiezan las mejores historias: compartiendo los momentos simples. Entre charlas infinitas, cafés con tostadas de palta, caminatas al aire libre y escapadas a la naturaleza, descubrimos que juntos cualquier plan se vuelve nuestro lugar favorito. Con el tiempo fuimos construyendo nuestro propio equipo, acompañándonos en cada proyecto, cada meta y cada sueño que nos propusimos. En noviembre de 2026, dimos el paso de comprometernos con la certeza de querer caminar toda la vida a la par. Hoy estamos listos para celebrar este amor rodeados de las personas que más queremos. El 8 de octubre de 2027 daremos el 'sí' en el civil, y el 9 de octubre los esperamos para brindar, bailar y festejar el comienzo de nuestra próxima gran aventura: nuestra vida de casados y nuestra luna de miel en Bariloche.";

  const giftsIntro =
    data.couple?.gifts?.intro ||
    'Tu presencia es nuestro mejor regalo. Si deseás hacernos un obsequio, podés ayudarnos a cumplir nuestra luna de miel en Bariloche.';

  const coverButtonLabel =
    data.couple?.coverButtonText ||
    (musicEnabled ? 'Abrir invitación con música' : 'Abrir invitación');

  const thankYouKicker =
    data.couple?.thankYouKicker || 'Esperamos contar con tu presencia';
  const thankYouScript =
    data.couple?.thankYouScript || '¡Muchas Gracias!';

  const getTimelineIcon = (title = '', idx = 0) => {
    const lower = title.toLowerCase();
    if (lower.includes('cena') || lower.includes('plato') || lower.includes('almuerzo')) return <Utensils size={14} />;
    if (lower.includes('brindis') || lower.includes('cóctel') || lower.includes('recepción')) return <Wine size={14} />;
    if (lower.includes('foto') || lower.includes('arroz')) return <Camera size={14} />;
    if (lower.includes('bailar') || lower.includes('vals') || lower.includes('música') || lower.includes('fiesta')) return <Music size={14} />;
    if (lower.includes('civil') || lower.includes('ceremonia') || lower.includes('novios')) return <Heart size={14} />;
    return idx % 2 === 0 ? <Sparkles size={14} /> : <Clock size={14} />;
  };

  return (
    <div className={`inv-page-shell paper-cotton-champagne ${previewMode ? 'inv-preview-embedded' : ''}`}>
      {/* ============================================================
          PORTADA SOBRE BORDÓ A PANTALLA COMPLETA (100dvh FIJO)
         ============================================================ */}
      {!previewMode && !isEnvelopeDismissed && (
        <header
          id="sobre-nupcial"
          className={`inv-cover-fullscreen-overlay ${isEnvelopeOpened ? 'is-opening' : ''}`}
          aria-label={`Portada del sobre de boda de ${bride} y ${groom}`}
        >
          <div className="inv-cover-fs-flap-host" aria-hidden="true">
            <div className="inv-cover-fs-flap-shape" />
          </div>

          <div className="inv-cover-fs-center">
            <div className="inv-cover-fs-names-wrap">
              <h1 className="inv-script-names inv-script-names-fs">
                {bride}
                <span className="inv-script-amp">&amp;</span>
                {groom}
              </h1>
            </div>

            <div className="inv-cover-fs-bottom-wrap">
              {guestDisplayName && (
                <div className="inv-cover-guest-plaque">
                  <span className="inv-cover-guest-kicker">Invitación especial para</span>
                  <span className="inv-cover-guest-name">{guestDisplayName}</span>
                  {guestSeats > 0 && (
                    <span className="inv-cover-guest-seats">
                      {guestSeats === 1 ? '1 lugar reservado' : `${guestSeats} lugares reservados`}
                    </span>
                  )}
                </div>
              )}
              <p className="inv-cover-date">{coverDateLabel}</p>
              <button
                type="button"
                className="inv-cover-open-btn inv-cover-open-btn-fs"
                onClick={handleOpenCoverWithMusic}
              >
                {musicEnabled && <Play size={13} fill="currentColor" />}
                <span>{coverButtonLabel}</span>
                <ChevronDown size={14} />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* MINI REPRODUCTOR DISCRETO FLOTANTE — SOLO VISIBLE AL ABRIR EL SOBRE */}
      {musicEnabled && !previewMode && isEnvelopeOpened && (
        <FloatingMusicPlayer
          isPlaying={audio.isPlaying}
          isMuted={audio.isMuted}
          trackTitle={audio.currentTrackTitle}
          onTogglePlay={audio.togglePlay}
          onToggleMute={audio.toggleMute}
        />
      )}

      {/* TARJETÓN EDITORIAL VERTICAL — FIEL AL MODELO */}
      <article className="inv-card-strip" aria-label={`Invitación de boda de ${bride} y ${groom}`}>
        {/* PORTADA INLINE (VISIBLE EN MODO VISTA PREVIA DEL EDITOR) */}
        {previewMode && (
          <header className="inv-block-burgundy inv-cover-envelope" id="sobre-nupcial-preview">
            <div className="inv-cover-flap-shadow-host">
              <div className="inv-cover-flap-wrap">
                <h1 className="inv-script-names">
                  {bride}
                  <span className="inv-script-amp">&amp;</span>
                  {groom}
                </h1>
              </div>
            </div>

            <div className="inv-cover-flap-shadow-bar">
              {guestDisplayName && (
                <div className="inv-cover-guest-plaque">
                  <span className="inv-cover-guest-kicker">Invitación especial para</span>
                  <span className="inv-cover-guest-name">{guestDisplayName}</span>
                  {guestSeats > 0 && (
                    <span className="inv-cover-guest-seats">
                      {guestSeats === 1 ? '1 lugar reservado' : `${guestSeats} lugares reservados`}
                    </span>
                  )}
                </div>
              )}
              <p className="inv-cover-date">{coverDateLabel}</p>
              <button
                type="button"
                className="inv-cover-open-btn"
                onClick={handleOpenCoverWithMusic}
              >
                {musicEnabled && <Play size={12} fill="currentColor" />}
                <span>{coverButtonLabel}</span>
                <ChevronDown size={13} />
              </button>
            </div>
          </header>
        )}

        {/* ============================================================
            BLOQUE 2: MONOGRAMA Y | J + ¡NOS CASAMOS! + RETRATO
           ============================================================ */}
        <section className="inv-block-ivory" id="inv-monograma">
          <FloralGarlandSVG className="top" />

          {guestDisplayName && (
            <p className="inv-personal-salutation">¡Hola, {guestDisplayName}!</p>
          )}
          <p className="inv-intro-caption">{introMessage}</p>

          <div className="inv-monogram-lockup" aria-label={`Monograma ${bride[0]} y ${groom[0]}`}>
            <span className="inv-monogram-letter">{bride[0]}</span>
            <span className="inv-monogram-divider" aria-hidden="true" />
            <span className="inv-monogram-letter">{groom[0]}</span>
          </div>

          <p className="inv-nos-casamos">¡NOS CASAMOS!</p>

          <div className="inv-portrait-frame">
            {coupleAvatar ? (
              <img src={coupleAvatar} alt={`${bride} y ${groom}`} className="inv-portrait-img" />
            ) : (
              <div className="inv-portrait-placeholder">
                <Heart size={22} color="#B86B58" strokeWidth={1.5} />
                <div className="inv-portrait-script">
                  {bride} &amp; {groom}
                </div>
                <span className="inv-portrait-motto">{calendarMeta.proseDate} · {locationSummary.split(',')[0]}</span>
                <label className="inv-portrait-upload-btn" title="Cargar foto real de los novios">
                  <Camera size={13} />
                  <span>Subir nuestra foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const result = ev.target?.result;
                        if (result && updateCouple) {
                          updateCouple({ avatarUrl: result, heroImageUrl: result });
                          toast.success(`¡Foto de ${bride} & ${groom} actualizada!`);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
            )}
          </div>

          <FloralGarlandSVG flip className="bottom" />
        </section>

        {/* ============================================================
            BLOQUE 3: REPRODUCTOR INTEGRADO + NUESTRA HISTORIA (BORDÓ)
           ============================================================ */}
        <section className="inv-block-burgundy" id="nuestra-historia">
          {musicEnabled && (
            <>
              <p className="inv-music-kicker">Dale play a nuestra canción</p>

              <div className="inv-music-progress-track" aria-hidden="true">
                <div className={`inv-music-progress-fill ${audio.isPlaying && !audio.isMuted ? 'playing' : ''}`}>
                  <span className="inv-music-progress-dot" />
                </div>
              </div>

              <div className="inv-music-controls-row">
                <button
                  type="button"
                  className="inv-music-side-btn"
                  onClick={() => {
                    if (audio?.unlockAudio) audio.unlockAudio();
                    if (audio?.startMusic) audio.startMusic();
                  }}
                  aria-label="Reiniciar canción"
                  title="Reproducir desde el inicio"
                >
                  <RotateCcw size={16} />
                </button>

                <button
                  type="button"
                  className="inv-music-play-circle"
                  onClick={audio.togglePlay}
                  aria-label={audio.isPlaying ? 'Pausar canción' : 'Reproducir canción'}
                >
                  {audio.isPlaying ? (
                    <Pause size={18} fill="currentColor" />
                  ) : (
                    <Play size={18} fill="currentColor" style={{ transform: 'translateX(1px)' }} />
                  )}
                </button>

                <button
                  type="button"
                  className="inv-music-side-btn"
                  onClick={audio.toggleMute}
                  aria-label={audio.isMuted ? 'Activar sonido' : 'Silenciar'}
                  title={audio.isMuted ? 'Activar sonido' : 'Silenciar'}
                >
                  {audio.isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                </button>
              </div>

              <p className="inv-music-track-caption">{audio.currentTrackTitle}</p>

              <div className="inv-burgundy-hairline" />
            </>
          )}

          <h2 className="inv-story-title">{storyHeadline}</h2>
          <p className="inv-story-body">{storyText}</p>
        </section>

        {/* ============================================================
            BLOQUE 4: CALENDARIO EDITORIAL + CUENTA REGRESIVA (BORDÓ)
           ============================================================ */}
        <section className="inv-block-burgundy inv-calendar-block" id="inicio">
          <div className="inv-cal-month">{calendarMeta.month}</div>

          <div className="inv-cal-grid">
            <div className="inv-cal-side">{calendarMeta.weekdays}</div>
            <div className="inv-cal-day-big">{calendarMeta.days}</div>
            <div className="inv-cal-side">{calendarMeta.year}</div>
          </div>

          {civilEnabled && partyEnabled && (
            <div className="inv-countdown-switch" role="tablist" aria-label="Elegir fecha para cuenta regresiva">
              <button
                type="button"
                className={`inv-switch-pill ${countdownTarget === 'party' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('party')}
              >
                Fiesta · {partyParts.dayNum} {partyParts.monthShort}
              </button>
              <button
                type="button"
                className={`inv-switch-pill ${countdownTarget === 'civil' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('civil')}
              >
                Civil · {civilParts.dayNum} {civilParts.monthShort}
              </button>
            </div>
          )}

          <p className="inv-countdown-kicker">FALTAN</p>

          <div className="inv-countdown-digits-row" aria-live="polite">
            <div className="inv-cd-unit">
              <span className="inv-cd-num">{pad2(timeLeft.days)}</span>
              <span className="inv-cd-label">Días</span>
            </div>
            <span className="inv-cd-colon">:</span>
            <div className="inv-cd-unit">
              <span className="inv-cd-num">{pad2(timeLeft.hours)}</span>
              <span className="inv-cd-label">Horas</span>
            </div>
            <span className="inv-cd-colon">:</span>
            <div className="inv-cd-unit">
              <span className="inv-cd-num">{pad2(timeLeft.minutes)}</span>
              <span className="inv-cd-label">Min</span>
            </div>
            <span className="inv-cd-colon">:</span>
            <div className="inv-cd-unit">
              <span className="inv-cd-num">{pad2(timeLeft.seconds)}</span>
              <span className="inv-cd-label">Seg</span>
            </div>
          </div>
        </section>

        {/* ============================================================
            BLOQUE 5: UBICACIONES + ITINERARIO VERTICAL + DRESS CODE (MARFIL)
           ============================================================ */}
        <section className="inv-block-ivory" id="donde-cuando">
          <FloralGarlandSVG className="top" />

          {/* UBICACIONES CIVIL & FIESTA */}
          <div className="inv-venue-stack">
            {civilEnabled && (
              <div className="inv-venue-item">
                <div className="inv-venue-icon-circle" aria-hidden="true">
                  <Calendar size={17} strokeWidth={1.6} />
                </div>
                <h2 className="inv-section-kicker-dark">{civilInfo.title || 'Ceremonia Civil'}</h2>
                <p className="inv-venue-time">
                  {civilParts.weekdayFull} {civilParts.dayNum} de {civilParts.monthTitle} · {civilInfo.time || civilParts.timeText}
                </p>
                <p className="inv-venue-place">{civilInfo.venue || 'Registro Civil de Ituzaingó'}</p>
                <p className="inv-venue-address">{civilInfo.address || 'Ituzaingó, Buenos Aires'}</p>
                {civilInfo.directions && (
                  <p className="inv-venue-extra">{civilInfo.directions}</p>
                )}
                {civilInfo.parking && (
                  <p className="inv-venue-extra inv-venue-parking">🅿 {civilInfo.parking}</p>
                )}
                <a
                  href={civilMapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inv-btn-burgundy-pill"
                >
                  <MapPin size={13} /> Ver ubicación
                </a>
                {civilInfo.wazeUrl && (
                  <a
                    href={civilInfo.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inv-venue-secondary-link"
                  >
                    Abrir en Waze
                  </a>
                )}
              </div>
            )}

            {partyEnabled && (
              <div className="inv-venue-item">
                <div className="inv-venue-icon-circle" aria-hidden="true">
                  <Wine size={17} strokeWidth={1.6} />
                </div>
                <h2 className="inv-section-kicker-dark">{partyInfo.title || 'Recepción & Fiesta'}</h2>
                <p className="inv-venue-time">
                  {partyParts.weekdayFull} {partyParts.dayNum} de {partyParts.monthTitle} · {partyInfo.time || partyParts.timeText}
                </p>
                <p className="inv-venue-place">{displayPartyVenue}</p>
                <p className="inv-venue-address">{partyInfo.address || 'Ituzaingó, Buenos Aires'}</p>
                {partyInfo.directions && (
                  <p className="inv-venue-extra">{partyInfo.directions}</p>
                )}
                {partyInfo.parking && (
                  <p className="inv-venue-extra inv-venue-parking">🅿 {partyInfo.parking}</p>
                )}
                <a
                  href={partyMapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inv-btn-burgundy-pill"
                >
                  <MapPin size={13} /> Ver ubicación
                </a>
                {partyInfo.wazeUrl && (
                  <a
                    href={partyInfo.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inv-venue-secondary-link"
                  >
                    Abrir en Waze
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="inv-ivory-divider" />

          {/* ITINERARIO DE ACTIVIDADES EN LÍNEA CENTRAL VERTICAL */}
          <div className="inv-itinerary-section" id="itinerario">
            <h2 className="inv-section-kicker-dark">Itinerario de Actividades</h2>
            {civilEnabled && partyEnabled && (
              <div className="inv-itinerary-tabs">
                <button
                  type="button"
                  className={`inv-itin-tab ${timelineTab === 'party' ? 'active' : ''}`}
                  onClick={() => setTimelineTab('party')}
                >
                  Fiesta · {partyParts.dayNum} {partyParts.monthShort}
                </button>
                <button
                  type="button"
                  className={`inv-itin-tab ${timelineTab === 'civil' ? 'active' : ''}`}
                  onClick={() => setTimelineTab('civil')}
                >
                  Civil · {civilParts.dayNum} {civilParts.monthShort}
                </button>
              </div>
            )}

            <div className="inv-timeline-vertical">
              {filteredTimeline.map((item, idx) => {
                const isLeftText = idx % 2 === 0;
                const timeLabel = item.time || (item.startTime ? `${item.startTime} hs` : '');
                return (
                  <div key={item.id || idx} className="inv-timeline-row">
                    <div className="inv-tl-cell left">
                      {isLeftText ? (
                        <>
                          {timeLabel && <span className="inv-tl-time">{timeLabel}</span>}
                          <span className="inv-tl-title">{item.title}</span>
                          {item.location && <span className="inv-tl-loc">{item.location}</span>}
                        </>
                      ) : (
                        <span className="inv-tl-icon-badge" aria-hidden="true">
                          {getTimelineIcon(item.title, idx)}
                        </span>
                      )}
                    </div>

                    <div className="inv-tl-dot" aria-hidden="true" />

                    <div className="inv-tl-cell right">
                      {!isLeftText ? (
                        <>
                          {timeLabel && <span className="inv-tl-time">{timeLabel}</span>}
                          <span className="inv-tl-title">{item.title}</span>
                          {item.location && <span className="inv-tl-loc">{item.location}</span>}
                        </>
                      ) : (
                        <span className="inv-tl-icon-badge" aria-hidden="true">
                          {getTimelineIcon(item.title, idx)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="inv-ivory-divider" />

          {/* CÓDIGO DE VESTIMENTA */}
          <div className="inv-dresscode-section" id="dresscode">
            <h2 className="inv-section-kicker-dark">Código de Vestimenta</h2>
            <p className="inv-dresscode-subtitle">{dressCode.title}</p>
            <FormalCoupleSilhouetteSVG />
            <p className="inv-dresscode-note">{dressCode.description}</p>

            {(dressCode.womenTips || dressCode.menTips || dressCode.weatherTip) && (
              <div className="inv-dresscode-tips-list">
                {dressCode.womenTips && (
                  <p className="inv-dresscode-tip-line">
                    <strong>Mujeres:</strong> {dressCode.womenTips}
                  </p>
                )}
                {dressCode.menTips && (
                  <p className="inv-dresscode-tip-line">
                    <strong>Hombres:</strong> {dressCode.menTips}
                  </p>
                )}
                {dressCode.weatherTip && (
                  <p className="inv-dresscode-tip-line">
                    <strong>Clima &amp; Calzado:</strong> {dressCode.weatherTip}
                  </p>
                )}
              </div>
            )}

            {dressCode.avoidedColors.length > 0 && (
              <div className="inv-dresscode-avoid-box">
                <span className="inv-dresscode-avoid-label">Colores reservados para los novios:</span>
                <div className="inv-dresscode-swatches">
                  {dressCode.avoidedColors.map((col, idx) => (
                    <span key={idx} className="inv-color-swatch-pill">
                      <span
                        className="inv-color-swatch-dot"
                        style={{ backgroundColor: col.hex || '#FFFFFF' }}
                      />
                      <span>{col.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <FloralGarlandSVG flip className="bottom" />
        </section>

        {/* ============================================================
            BLOQUE 6: REGALOS BARILOCHE + RSVP + PARTICIPACIÓN + GRACIAS (BORDÓ)
           ============================================================ */}
        <section className="inv-block-burgundy" id="rsvp-section">
          <div className="inv-action-stack">
            {/* SUGERENCIA DE REGALOS / LUNA DE MIEL EN BARILOCHE */}
            <div className="inv-action-group" id="bariloche">
              <Gift size={26} strokeWidth={1.4} className="inv-action-icon" />
              <h2 className="inv-action-heading">Sugerencia de Regalos</h2>
              <p className="inv-action-desc">{giftsIntro}</p>

              <div className="inv-btn-row-vertical">
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setShowBankInline((v) => !v)}
                >
                  {showBankInline ? 'Ocultar datos bancarios' : 'Ver datos bancarios / Alias'}
                </button>
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setActiveModal('bariloche')}
                >
                  <Sparkles size={13} /> Regalar experiencia en Bariloche
                </button>
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setActiveModal('physicalGifts')}
                >
                  <Gift size={13} /> Lista de regalos físicos (Hogar)
                </button>
              </div>

              {showBankInline && (
                <div className="inv-bank-card-inline">
                  <div><strong>Titular:</strong> {data.couple?.gifts?.holder || data.couple?.giftAccountHolder || `${bride} & ${groom}`}</div>
                  <div><strong>Banco:</strong> {data.couple?.gifts?.bank || data.couple?.giftBank || 'Banco Santander / Mercado Pago'}</div>
                  <div><strong>Alias:</strong> {data.couple?.gifts?.alias || data.couple?.giftAlias || 'BODA.YANET.JULIAN'}</div>
                  {(data.couple?.gifts?.cbu || data.couple?.giftCbu) && (
                    <div><strong>CBU/CVU:</strong> {data.couple?.gifts?.cbu || data.couple?.giftCbu}</div>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyAlias}
                    className="inv-btn-ivory-solid"
                    style={{ marginTop: '10px', padding: '7px 14px', fontSize: '0.68rem' }}
                  >
                    {copiedAlias ? <Check size={13} /> : <Copy size={13} />}
                    {copiedAlias ? '¡Alias copiado!' : 'Copiar Alias'}
                  </button>
                </div>
              )}
            </div>

            {/* CONFIRMAR ASISTENCIA (RSVP) */}
            <div className="inv-action-group">
              <CheckCircle size={26} strokeWidth={1.4} className="inv-action-icon" />
              <h2 className="inv-action-heading">Confirmar Asistencia</h2>
              <p className="inv-action-desc">
                Por favor confirmá tu presencia antes del{' '}
                <strong>{data.couple?.rsvpDeadline || '1 de Septiembre de 2027'}</strong> para organizar tu lugar y menú.
              </p>

              <div className="inv-btn-row-vertical">
                <button
                  type="button"
                  className="inv-btn-ivory-solid"
                  onClick={() => {
                    if (matchedGuestRecord && !rsvpSubmitted) {
                      const existingMembers = Array.isArray(matchedGuestRecord.familyMembers)
                        ? matchedGuestRecord.familyMembers.filter(Boolean)
                        : [];
                      const existingChildMembers = Array.isArray(matchedGuestRecord.childMembers)
                        ? matchedGuestRecord.childMembers.filter(Boolean)
                        : [];
                      setRsvpData((prev) => ({
                        ...prev,
                        name: prev.name || matchedGuestRecord.name || guestDisplayName || '',
                        phone: prev.phone || matchedGuestRecord.phone || '',
                        familyMembers: prev.familyMembers?.length > 0 ? prev.familyMembers : existingMembers,
                        childMembers: prev.childMembers?.length > 0 ? prev.childMembers : existingChildMembers,
                        childrenCount:
                          prev.childrenCount > 0
                            ? prev.childrenCount
                            : Math.max(Number(matchedGuestRecord.childrenCount) || 0, existingChildMembers.length),
                        isChild: prev.isChild || Boolean(matchedGuestRecord.isChild),
                        companionNames:
                          prev.familyMembers?.length > 0
                            ? prev.familyMembers.join(', ')
                            : existingMembers.join(', '),
                        companions:
                          prev.companions > 0
                            ? prev.companions
                            : Math.max(
                                Number(matchedGuestRecord.companions) || 0,
                                Math.max(0, existingMembers.length - 1)
                              ),
                      }));
                    }
                    setActiveModal('rsvp');
                  }}
                >
                  <Send size={13} /> Confirmar asistencia
                </button>
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setPassLookupOpen(true)}
                >
                  <QrCode size={13} /> Consultar mi Pase QR
                </button>
              </div>
            </div>

            {/* MÚSICA, FOTOS EN VIVO & BUENOS DESEOS */}
            <div className="inv-action-group" id="musica">
              <Music size={24} strokeWidth={1.4} className="inv-action-icon" />
              <h2 className="inv-action-heading">Celebrá con Nosotros</h2>
              <p className="inv-action-desc">
                Sumá tus canciones infaltables, compartí fotos del Civil y la Fiesta, o dejanos un mensaje en el libro de firmas.
              </p>

              <div className="inv-btn-row-vertical">
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setActiveModal('songs')}
                >
                  <Music size={13} /> Sugerir canción para bailar
                </button>
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setActiveModal('album')}
                >
                  <Camera size={13} /> Álbum de fotos en vivo
                </button>
                <button
                  type="button"
                  className="inv-btn-ivory-outline"
                  onClick={() => setActiveModal('wishes')}
                >
                  <MessageCircleHeart size={13} /> Muro de buenos deseos
                </button>
              </div>
            </div>

            {/* CIERRE EMOTIVO — EXACTO AL MODELO */}
            <div className="inv-thanks-closing">
              <p className="inv-thanks-kicker">
                {guestDisplayName ? `¡Te esperamos, ${guestDisplayName}!` : thankYouKicker}
              </p>
              <p className="inv-thanks-script">{thankYouScript}</p>
            </div>
          </div>
        </section>

        {/* ============================================================
            BLOQUE 7: PIE BOTÁNICO & ACCESO PRIVADO NOVIOS (MARFIL)
           ============================================================ */}
        <footer className="inv-block-ivory inv-footer-block">
          <FloralGarlandSVG className="top" />

          <div className="inv-monogram-lockup" style={{ transform: 'scale(0.68)', margin: '0' }}>
            <span className="inv-monogram-letter">{bride[0]}</span>
            <span className="inv-monogram-divider" aria-hidden="true" />
            <span className="inv-monogram-letter">{groom[0]}</span>
          </div>

          <p className="inv-footer-sig">
            {bride} &amp; {groom}
          </p>
          <p className="inv-footer-sub">{calendarMeta.proseDate} · {locationSummary}</p>

          {onAdminAccess && (
            <button
              type="button"
              className="inv-admin-gate-btn"
              onClick={() => {
                setPinError(false);
                setAdminPinInput('');
                setShowAdminPinModal(true);
              }}
            >
              <Lock size={11} /> ¿Sos {bride} o {groom}? Ingreso Privado
            </button>
          )}
        </footer>
      </article>

      {/* ============================================================
          MODAL: CONFIRMAR ASISTENCIA (RSVP)
         ============================================================ */}
      {activeModal === 'rsvp' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <CheckCircle size={18} /> Confirmar Asistencia (RSVP)
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body">
              {rsvpSubmitted ? (
                <div style={{ textAlign: 'center', padding: '14px 4px' }}>
                  <CheckCircle size={44} color="#5B1322" style={{ marginBottom: '10px' }} />
                  <h4 style={{ fontFamily: 'Playfair Display, serif', color: '#5B1322', marginBottom: '6px' }}>
                    ¡Gracias por confirmar, {registeredGuest?.name || rsvpData.name}!
                  </h4>
                  <p style={{ fontSize: '0.86rem', color: '#5E464A', marginBottom: '16px' }}>
                    Tu lugar quedó registrado en la lista oficial de {bride} &amp; {groom}.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {registeredGuest && (
                      <button
                        type="button"
                        className="inv-btn-burgundy-pill"
                        onClick={() => {
                          setActiveModal(null);
                          setPassGuest(registeredGuest);
                        }}
                      >
                        <QrCode size={14} /> Ver mi Pase QR
                      </button>
                    )}
                    <button
                      type="button"
                      className="inv-admin-gate-btn"
                      onClick={() => {
                        setRsvpSubmitted(false);
                        setActiveModal(null);
                      }}
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit}>
                  <div className="inv-form-group">
                    <label>Nombre y Apellido *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Familia Rouse / Sofía Gómez"
                      value={rsvpData.name}
                      onChange={(e) => setRsvpData({ ...rsvpData, name: e.target.value })}
                    />
                  </div>
                  <div className="inv-form-group">
                    <label>WhatsApp / Teléfono</label>
                    <input
                      type="tel"
                      placeholder="+54 9 11..."
                      value={rsvpData.phone}
                      onChange={(e) => setRsvpData({ ...rsvpData, phone: e.target.value })}
                    />
                  </div>

                  {(civilEnabled || partyEnabled) && (
                    <div className="inv-form-checks">
                      {civilEnabled && (
                        <label className="inv-check-pill">
                          <input
                            type="checkbox"
                            checked={rsvpData.attendingCivil}
                            onChange={(e) => setRsvpData({ ...rsvpData, attendingCivil: e.target.checked })}
                          />
                          Asisto al Civil ({civilParts.dayNum} {civilParts.monthShort})
                        </label>
                      )}
                      {partyEnabled && (
                        <label className="inv-check-pill">
                          <input
                            type="checkbox"
                            checked={rsvpData.attendingParty}
                            onChange={(e) => setRsvpData({ ...rsvpData, attendingParty: e.target.checked })}
                          />
                          Asisto a la Fiesta ({partyParts.dayNum} {partyParts.monthShort})
                        </label>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div className="inv-form-group">
                      <label>Acompañantes adicionales</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={rsvpData.companions}
                        onChange={(e) => {
                          const nextComp = Math.max(0, Number(e.target.value) || 0);
                          const maxPax = 1 + nextComp;
                          setRsvpData((prev) => ({
                            ...prev,
                            companions: nextComp,
                            childrenCount: Math.min(Number(prev.childrenCount) || 0, maxPax),
                          }));
                        }}
                      />
                    </div>
                    <div className="inv-form-group">
                      <label>🧒 ¿Asisten niños? (Cantidad)</label>
                      <input
                        type="number"
                        min="0"
                        max={1 + (Number(rsvpData.companions) || 0)}
                        value={rsvpData.childrenCount || 0}
                        onChange={(e) => {
                          const maxPax = 1 + (Number(rsvpData.companions) || 0);
                          setRsvpData({
                            ...rsvpData,
                            childrenCount: Math.max(0, Math.min(maxPax, Number(e.target.value) || 0)),
                          });
                        }}
                      />
                    </div>
                  </div>

                  <div className="inv-form-group">
                    <label>Integrantes de la familia / nombres (opcional)</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Ej. Carlos, Laura, Mateo..."
                        value={rsvpMemberInput}
                        onChange={(e) => setRsvpMemberInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddRsvpMember();
                          }
                        }}
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={handleAddRsvpMember}
                        style={{
                          padding: '9px 12px',
                          borderRadius: '10px',
                          border: '1px solid rgba(91, 19, 34, 0.25)',
                          background: '#FAF3F5',
                          color: '#5B1322',
                          fontWeight: 600,
                          fontSize: '0.78rem',
                          whiteSpace: 'nowrap',
                          cursor: 'pointer'
                        }}
                      >
                        + Agregar
                      </button>
                    </div>
                    {(rsvpData.familyMembers || []).length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                        {rsvpData.familyMembers.map((memberName, idx) => {
                          const isChildMem = (rsvpData.childMembers || []).some(
                            (c) => c.toLowerCase() === memberName.toLowerCase()
                          );
                          return (
                            <span
                              key={`rsvp-m-${idx}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '3px 8px 3px 10px',
                                borderRadius: '999px',
                                background: isChildMem ? '#FFF7E8' : '#FAF5EE',
                                border: `1px solid ${isChildMem ? 'rgba(154, 91, 19, 0.4)' : 'rgba(184, 107, 88, 0.35)'}`,
                                color: isChildMem ? '#7C440D' : '#5B1322',
                                fontSize: '0.78rem',
                                fontWeight: 600
                              }}
                            >
                              <span>{memberName}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleRsvpMemberChild(memberName)}
                                title={isChildMem ? 'Marcado como niño' : 'Marcar como niño'}
                                style={{
                                  background: 'transparent',
                                  padding: '0 2px',
                                  fontSize: '0.76rem',
                                  opacity: isChildMem ? 1 : 0.45,
                                  cursor: 'pointer'
                                }}
                              >
                                🧒
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveRsvpMember(idx)}
                                aria-label={`Quitar a ${memberName}`}
                                style={{
                                  background: 'transparent',
                                  color: '#8E263D',
                                  padding: '0 2px',
                                  fontSize: '0.8rem',
                                  lineHeight: 1,
                                  cursor: 'pointer'
                                }}
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="inv-form-group">
                    <label>Preferencia de Menú</label>
                    <select
                      value={rsvpData.menu}
                      onChange={(e) => setRsvpData({ ...rsvpData, menu: e.target.value })}
                    >
                      <option value="Tradicional">Tradicional</option>
                      <option value="Vegetariano">Vegetariano</option>
                      <option value="Vegano">Vegano</option>
                      <option value="Celíaco">Celíaco (Sin TACC)</option>
                      <option value="Menú Infantil">Menú Infantil</option>
                    </select>
                  </div>

                  <div className="inv-form-group">
                    <label>Alergias o comentarios (opcional)</label>
                    <textarea
                      rows={2}
                      placeholder="Avisanos si tenés alguna restricción alimentaria o mensaje..."
                      value={rsvpData.allergies}
                      onChange={(e) => setRsvpData({ ...rsvpData, allergies: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="inv-btn-burgundy-pill" style={{ width: '100%', padding: '11px' }}>
                    <Send size={14} /> Enviar Confirmación
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: LUNA DE MIEL EN BARILOCHE
         ============================================================ */}
      {activeModal === 'bariloche' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet wide" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <Gift size={18} /> Luna de Miel en Bariloche
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body" style={{ padding: '12px' }}>
              <PublicHoneymoonBariloche />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: LISTA DE REGALOS FÍSICOS (HOGAR)
         ============================================================ */}
      {activeModal === 'physicalGifts' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet wide" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <Gift size={18} /> Lista de Regalos Físicos (Hogar)
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body" style={{ padding: '12px' }}>
              <PublicPhysicalGifts defaultGuestName={guestDisplayName} />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: ÁLBUM COLABORATIVO EN VIVO
         ============================================================ */}
      {activeModal === 'album' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet wide" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <Camera size={18} /> Álbum de Fotos en Vivo
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body" style={{ padding: '12px' }}>
              <PublicLiveGallery />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: SUGERIR CANCIONES
         ============================================================ */}
      {activeModal === 'songs' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <Music size={18} /> ¿Qué canción no puede faltar?
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body">
              <form onSubmit={handleSongSubmit}>
                <div className="inv-form-group">
                  <label>Título de la canción *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Vivir Mi Vida"
                    value={songForm.title}
                    onChange={(e) => setSongForm({ ...songForm, title: e.target.value })}
                  />
                </div>
                <div className="inv-form-group">
                  <label>Artista *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Marc Anthony"
                    value={songForm.artist}
                    onChange={(e) => setSongForm({ ...songForm, artist: e.target.value })}
                  />
                </div>
                <div className="inv-form-group">
                  <label>Tu nombre</label>
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    value={songForm.requestedBy}
                    onChange={(e) => setSongForm({ ...songForm, requestedBy: e.target.value })}
                  />
                </div>
                <button type="submit" className="inv-btn-burgundy-pill" style={{ width: '100%', padding: '10px' }}>
                  <Send size={14} /> Sugerir tema
                </button>
              </form>

              <div className="inv-song-list">
                {(data.songs || []).map((song) => (
                  <div key={song.id} className="inv-song-row">
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#5B1322' }}>🎵 {song.title}</div>
                      <div style={{ fontSize: '0.74rem', color: '#6B5357' }}>
                        {song.artist} {song.requestedBy ? `• por ${song.requestedBy}` : ''}
                      </div>
                    </div>
                    <button type="button" className="inv-vote-chip" onClick={() => voteSong(song.id)}>
                      <ThumbsUp size={12} /> {song.votes || 0}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: MURO DE BUENOS DESEOS
         ============================================================ */}
      {activeModal === 'wishes' && (
        <div className="inv-modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="inv-modal-sheet wide" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <MessageCircleHeart size={18} /> Muro de Buenos Deseos
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setActiveModal(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body" style={{ padding: '12px' }}>
              <GuestbookSection />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: ACCESO PRIVADO DE LOS NOVIOS (YANET / JULIÁN)
         ============================================================ */}
      {showAdminPinModal && (
        <div className="inv-modal-backdrop" onClick={() => setShowAdminPinModal(false)}>
          <div className="inv-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <Lock size={17} /> Panel Privado de los Novios
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setShowAdminPinModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body">
              <p style={{ fontSize: '0.85rem', color: '#5E464A', marginBottom: '14px' }}>
                Acceso privado exclusivo para <strong>{bride} &amp; {groom}</strong>. Seleccioná tu usuario e ingresá tu clave personal.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAdminUser('yanet');
                    setPinError(false);
                  }}
                  style={{
                    padding: '12px 8px',
                    borderRadius: '10px',
                    border: selectedAdminUser === 'yanet' ? '2px solid #5B1322' : '1px solid rgba(184, 107, 88, 0.35)',
                    background: selectedAdminUser === 'yanet' ? '#FAF2F4' : '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>👰</span>
                  <strong style={{ fontSize: '0.82rem', color: '#5B1322' }}>{bride}</strong>
                  <small style={{ fontSize: '0.68rem', color: '#8A656B' }}>La Novia</small>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedAdminUser('julian');
                    setPinError(false);
                  }}
                  style={{
                    padding: '12px 8px',
                    borderRadius: '10px',
                    border: selectedAdminUser === 'julian' ? '2px solid #5B1322' : '1px solid rgba(91, 19, 34, 0.25)',
                    background: selectedAdminUser === 'julian' ? '#FAF2F4' : '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>🤵</span>
                  <strong style={{ fontSize: '0.82rem', color: '#5B1322' }}>{groom}</strong>
                  <small style={{ fontSize: '0.68rem', color: '#8A656B' }}>El Novio</small>
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const val = adminPinInput.trim();
                  if (!val) {
                    setPinError(true);
                    return;
                  }
                  const res = await loginUser(selectedAdminUser, val);
                  if (res?.success) {
                    setShowAdminPinModal(false);
                    setAdminPinInput('');
                    onAdminAccess();
                    toast.success(`¡Bienvenido/a, ${res.user?.name || ''}!`);
                  } else {
                    setPinError(true);
                  }
                }}
              >
                <div className="inv-form-group">
                  <label>Clave de acceso</label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Ingresá tu clave"
                    value={adminPinInput}
                    onChange={(e) => {
                      setAdminPinInput(e.target.value);
                      setPinError(false);
                    }}
                  />
                  {pinError && (
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#DC2626', marginTop: '4px' }}>
                      Clave incorrecta. Verificá tu usuario y contraseña.
                    </span>
                  )}
                </div>
                <button type="submit" className="inv-btn-burgundy-pill" style={{ width: '100%', padding: '10px' }}>
                  Ingresar
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE PASE DIGITAL QR */}
      {passGuest && <QrPassModal isOpen={Boolean(passGuest)} guest={passGuest} onClose={() => setPassGuest(null)} />}

      {/* MODAL DE CONSULTA DE PASE QR */}
      {passLookupOpen && (
        <div className="inv-modal-backdrop" onClick={() => setPassLookupOpen(false)}>
          <div className="inv-modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="inv-modal-head">
              <h3>
                <QrCode size={18} /> Consultar Pase Digital QR
              </h3>
              <button type="button" className="inv-modal-close" onClick={() => setPassLookupOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="inv-modal-body">
              <p style={{ fontSize: '0.84rem', color: '#5E464A', marginBottom: '12px' }}>
                Ingresá tu nombre, apellido o WhatsApp con el que confirmaste tu asistencia:
              </p>
              <form onSubmit={handleLookupPass}>
                <div className="inv-form-group">
                  <input
                    type="text"
                    required
                    placeholder="Ej. Familia Rouse"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    autoFocus
                  />
                </div>
                <button type="submit" className="inv-btn-burgundy-pill" style={{ width: '100%', padding: '10px' }}>
                  <Search size={14} /> Buscar mi Pase
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
