import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { initialWeddingData } from '../data/initialData';
import { api } from '../services/api';
import { loadWeddingData, saveWeddingData } from '../services/storage';

const WeddingContext = createContext(null);

export const WEDDING_USERS = {
  yanet: {
    id: 'usr_yanet_2027',
    key: 'yanet',
    name: 'Yanet',
    shortName: 'Yanet',
    email: 'yanet@boda.com',
    role: 'BRIDE',
    roleLabel: 'La Novia',
    avatar: '/assets/couple.jpg',
    pin: '2027',
    password: '2027',
    color: '#C4A062',
    badge: '👰 La Novia'
  },
  julian: {
    id: 'usr_julian_2027',
    key: 'julian',
    name: 'Julián Sotelo',
    shortName: 'Julián',
    email: 'julian@boda.com',
    role: 'GROOM',
    roleLabel: 'El Novio',
    avatar: '/assets/couple.jpg',
    pin: '2027',
    password: '2027',
    color: '#6E1428',
    badge: '🤵 El Novio'
  }
};

const generatePassCode = () =>
  `YJ-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

const normalizeFamilyMembers = (rawMembers, companionNames = '') => {
  if (Array.isArray(rawMembers)) {
    return rawMembers
      .map((item) => (typeof item === 'string' ? item : item?.name || ''))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof companionNames === 'string' && companionNames.trim()) {
    return companionNames
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const extractTimeFromDate = (dateStr, fallback = '') => {
  if (!dateStr || typeof dateStr !== 'string') return fallback;
  const match = dateStr.match(/T(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]} hs` : fallback;
};

/**
 * Normaliza y migra cualquier snapshot guardado en localStorage/IndexedDB
 * para incorporar civil, party, dressCode, gifts, timeline, guestbook y experiencias de Bariloche
 * respetando siempre todos los cambios editados por los novios.
 */
const normalizeWeddingData = (raw) => {
  if (!raw || typeof raw !== 'object') return initialWeddingData;

  const rawCouple = raw.couple || {};
  const baseCouple = initialWeddingData.couple;

  const rawGifts = rawCouple.gifts || {};
  const mergedGifts = {
    ...baseCouple.gifts,
    ...rawGifts,
    alias: rawGifts.alias ?? rawCouple.giftAlias ?? baseCouple.gifts.alias,
    cbu: rawGifts.cbu ?? rawCouple.giftCbu ?? baseCouple.gifts.cbu,
    bank: rawGifts.bank ?? rawCouple.giftBank ?? baseCouple.gifts.bank,
    holder: rawGifts.holder ?? rawCouple.giftAccountHolder ?? baseCouple.gifts.holder,
  };

  // DressCode puede venir como string heredado o como objeto estructurado
  const mergedDressCode =
    typeof rawCouple.dressCode === 'string'
      ? { ...baseCouple.dressCode, title: rawCouple.dressCode }
      : {
          ...baseCouple.dressCode,
          ...(rawCouple.dressCode || {}),
          avoidedColors:
            Array.isArray(rawCouple.dressCode?.avoidedColors)
              ? rawCouple.dressCode.avoidedColors
              : baseCouple.dressCode.avoidedColors,
        };

  const isLegacyPartyVenue =
    rawCouple.party?.venue === 'Palacio San Souci / Jardines de la Reina' ||
    rawCouple.party?.venue === 'Palacio San Souci';

  const isLegacyCivilVenue =
    rawCouple.civil?.venue === 'Registro Civil Central';

  const resolvedPartyDate = rawCouple.party?.date || rawCouple.date || baseCouple.party.date;
  const resolvedPartyMaps =
    rawCouple.party?.mapsUrl ?? rawCouple.party?.mapUrl ?? baseCouple.party.mapsUrl ?? baseCouple.party.mapUrl;

  const mergedParty = {
    ...baseCouple.party,
    ...(rawCouple.party || {}),
    enabled: rawCouple.party?.enabled ?? baseCouple.party.enabled ?? true,
    title: rawCouple.party?.title || baseCouple.party.title,
    date: resolvedPartyDate,
    time: extractTimeFromDate(resolvedPartyDate, rawCouple.party?.time || baseCouple.party.time || '21:00 hs'),
    venue: isLegacyPartyVenue
      ? baseCouple.party.venue
      : (rawCouple.party?.venue ?? rawCouple.venue ?? baseCouple.party.venue),
    address: isLegacyPartyVenue
      ? baseCouple.party.address
      : (rawCouple.party?.address ?? rawCouple.address ?? baseCouple.party.address),
    mapsUrl: resolvedPartyMaps,
    mapUrl: resolvedPartyMaps,
  };

  const resolvedCivilDate = rawCouple.civil?.date || baseCouple.civil.date;
  const resolvedCivilMaps =
    rawCouple.civil?.mapsUrl ?? rawCouple.civil?.mapUrl ?? baseCouple.civil.mapsUrl ?? baseCouple.civil.mapUrl;

  const mergedCivil = {
    ...baseCouple.civil,
    ...(rawCouple.civil || {}),
    enabled: rawCouple.civil?.enabled ?? baseCouple.civil.enabled ?? true,
    title: rawCouple.civil?.title || baseCouple.civil.title,
    date: resolvedCivilDate,
    time: extractTimeFromDate(resolvedCivilDate, rawCouple.civil?.time || baseCouple.civil.time || '11:30 hs'),
    venue: isLegacyCivilVenue
      ? baseCouple.civil.venue
      : (rawCouple.civil?.venue ?? baseCouple.civil.venue),
    address: isLegacyCivilVenue
      ? baseCouple.civil.address
      : (rawCouple.civil?.address ?? baseCouple.civil.address),
    mapsUrl: resolvedCivilMaps,
    mapUrl: resolvedCivilMaps,
  };

  // Migrar luna de miel previa solo si era el texto antiguo de Neuquén
  const rawHoneymoon = raw.honeymoon || {};
  const isLegacyDefaultDest = rawHoneymoon.destination === 'Neuquén, Patagonia Argentina';

  const mergedHoneymoon = {
    ...initialWeddingData.honeymoon,
    ...rawHoneymoon,
    destination: isLegacyDefaultDest
      ? initialWeddingData.honeymoon.destination
      : (rawHoneymoon.destination ?? initialWeddingData.honeymoon.destination),
    dates:
      isLegacyDefaultDest && (!rawHoneymoon.dates || rawHoneymoon.dates === 'Octubre 2027')
        ? initialWeddingData.honeymoon.dates
        : (rawHoneymoon.dates ?? initialWeddingData.honeymoon.dates),
    description:
      isLegacyDefaultDest && (!rawHoneymoon.description || rawHoneymoon.description.includes('Ruta de los Siete Lagos'))
        ? initialWeddingData.honeymoon.description
        : (rawHoneymoon.description ?? initialWeddingData.honeymoon.description),
    items: Array.isArray(rawHoneymoon.items) && !isLegacyDefaultDest
      ? rawHoneymoon.items
      : initialWeddingData.honeymoon.items,
    experiences: Array.isArray(rawHoneymoon.experiences)
      ? rawHoneymoon.experiences
      : initialWeddingData.honeymoon.experiences,
    budget:
      rawHoneymoon.budget !== undefined && rawHoneymoon.budget !== '' && !Number.isNaN(Number(rawHoneymoon.budget))
        ? Number(rawHoneymoon.budget)
        : initialWeddingData.honeymoon.budget,
    giftsReceived: Array.isArray(rawHoneymoon.giftsReceived)
      ? rawHoneymoon.giftsReceived
      : [],
  };

  const normalizedGuests = (raw.guests || []).map((g) => {
    const familyMembers = normalizeFamilyMembers(g.familyMembers, g.companionNames);
    const companionsCount = g.companions !== undefined
      ? (Number(g.companions) || 0)
      : Math.max(0, familyMembers.length - 1);
    return {
      ...g,
      familyMembers,
      companionNames: familyMembers.join(', '),
      companions: companionsCount,
      passCode: g.passCode || generatePassCode(),
      maxAllowedSeats: g.maxAllowedSeats ?? Math.max(1 + companionsCount, familyMembers.length),
      attendingCivil: g.attendingCivil ?? g.attendsCivil ?? true,
      attendingParty: g.attendingParty ?? g.attendsParty ?? true,
    };
  });

  const normalizedPhotos = (raw.photos || []).map((ph) => ({
    ...ph,
    status: ph.status || 'approved',
    mediaType: ph.mediaType || 'image',
  }));

  const normalizedGuestbook =
    Array.isArray(raw.guestbook)
      ? raw.guestbook.map((w) => ({
          ...w,
          status: w.status || 'approved',
          hearts: Number(w.hearts) || 0,
        }))
      : initialWeddingData.guestbook;

  const hasLegacyPartyTimeline =
    Array.isArray(raw.timeline) &&
    raw.timeline.some((ev) => ev.id === 'tl-p1' && ev.startTime === '18:00' && ev.location === 'Jardines de la Reina');

  const normalizedTimeline =
    Array.isArray(raw.timeline) && !hasLegacyPartyTimeline
      ? raw.timeline.map((ev, idx) => ({
          ...ev,
          day: ev.day || 'party',
          isPublic: ev.isPublic ?? true,
          orderIndex: ev.orderIndex ?? idx,
        }))
      : initialWeddingData.timeline;

  // Garantizar orden Yanet (Novia) & Julián (Novio) si viene invertido de versiones viejas
  let resolvedBride = rawCouple.bride ?? baseCouple.bride;
  let resolvedGroom = rawCouple.groom ?? baseCouple.groom;
  if (/^juli[aá]n/i.test(resolvedBride) && /^yanet/i.test(resolvedGroom)) {
    const tmp = resolvedBride;
    resolvedBride = resolvedGroom;
    resolvedGroom = tmp;
  }

  return {
    ...initialWeddingData,
    ...raw,
    couple: {
      ...baseCouple,
      ...rawCouple,
      bride: resolvedBride,
      groom: resolvedGroom,
      avatarUrl:
        rawCouple.avatarUrl !== undefined && rawCouple.avatarUrl !== ''
          ? rawCouple.avatarUrl
          : baseCouple.avatarUrl,
      heroImageUrl:
        rawCouple.heroImageUrl !== undefined && rawCouple.heroImageUrl !== ''
          ? rawCouple.heroImageUrl
          : baseCouple.heroImageUrl,
      currency: rawCouple.currency || baseCouple.currency || 'ARS',
      totalBudget:
        rawCouple.totalBudget !== undefined && rawCouple.totalBudget !== '' && !Number.isNaN(Number(rawCouple.totalBudget))
          ? Number(rawCouple.totalBudget)
          : baseCouple.totalBudget,
      storyHeadline: rawCouple.storyHeadline ?? baseCouple.storyHeadline,
      storyNarrative: rawCouple.storyNarrative && !rawCouple.storyNarrative.includes('Lo que comenzó')
        ? rawCouple.storyNarrative
        : (rawCouple.storyNarrative === '' ? '' : baseCouple.storyNarrative),
      coverButtonText: rawCouple.coverButtonText ?? 'Abrir invitación con música',
      thankYouKicker: rawCouple.thankYouKicker ?? 'Esperamos contar con tu presencia',
      thankYouScript: rawCouple.thankYouScript ?? '¡Muchas Gracias!',
      userPasswords: {
        yanet: rawCouple.userPasswords?.yanet || WEDDING_USERS.yanet.password,
        julian: rawCouple.userPasswords?.julian || WEDDING_USERS.julian.password,
      },
      date: mergedParty.date,
      venue: mergedParty.venue,
      address: mergedParty.address,
      civil: mergedCivil,
      party: mergedParty,
      dressCode: mergedDressCode,
      gifts: mergedGifts,
      giftAlias: mergedGifts.alias,
      giftCbu: mergedGifts.cbu,
      giftBank: mergedGifts.bank,
      giftAccountHolder: mergedGifts.holder,
      music: {
        ...baseCouple.music,
        ...(rawCouple.music || {}),
        enabled: rawCouple.music?.enabled ?? baseCouple.music?.enabled ?? true,
        trackTitle:
          !rawCouple.music?.trackTitle ||
          rawCouple.music.trackTitle === 'A Thousand Years (Instrumental Cello & Piano)'
            ? baseCouple.music.trackTitle
            : rawCouple.music.trackTitle,
        songUrl: rawCouple.music?.songUrl || baseCouple.music.songUrl,
      },
    },
    guests: normalizedGuests,
    photos: normalizedPhotos,
    guestbook: normalizedGuestbook,
    timeline: normalizedTimeline,
    honeymoon: mergedHoneymoon,
    physicalGifts: Array.isArray(raw.physicalGifts)
      ? raw.physicalGifts
      : initialWeddingData.physicalGifts,
    salonLayout: {
      elements: Array.isArray(raw.salonLayout?.elements)
        ? raw.salonLayout.elements
        : initialWeddingData.salonLayout.elements,
      strokes: Array.isArray(raw.salonLayout?.strokes)
        ? raw.salonLayout.strokes
        : [],
      canvasWidth: Number(raw.salonLayout?.canvasWidth) >= 750
        ? Number(raw.salonLayout.canvasWidth)
        : initialWeddingData.salonLayout.canvasWidth || 1300,
      canvasHeight: Number(raw.salonLayout?.canvasHeight) >= 600
        ? Number(raw.salonLayout.canvasHeight)
        : initialWeddingData.salonLayout.canvasHeight || 1050,
    },
  };
};

export const WeddingProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    try {
      localStorage.removeItem('nuestro_gran_dia_data');
      const saved = localStorage.getItem('nuestro_gran_dia_data_clean');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.couple) {
          return normalizeWeddingData(parsed);
        }
      }
    } catch (e) {
      console.warn('Fallback a datos iniciales por error en LocalStorage:', e);
    }
    return initialWeddingData;
  });

  const [isHydrating, setIsHydrating] = useState(true);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const dataRef = useRef(data);
  const tabIdRef = useRef(`tab_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const skipNextBroadcastRef = useRef(false);
  const hasUserMutatedRef = useRef(false);
  const broadcastChannelRef = useRef(null);
  const saveDebounceTimerRef = useRef(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // --- GESTIÓN DE SESIÓN Y USUARIOS (YANET & JULIÁN) ---
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedKey = localStorage.getItem('boda_current_user_key');
      if (savedKey && WEDDING_USERS[savedKey]) {
        return WEDDING_USERS[savedKey];
      }
    } catch {
      // ignore
    }
    return WEDDING_USERS.yanet;
  });

  const switchUser = (userKey) => {
    const target = WEDDING_USERS[userKey] || WEDDING_USERS.yanet;
    setCurrentUser(target);
    try {
      localStorage.setItem('boda_current_user_key', target.key);
      localStorage.setItem('boda_authenticated_user', JSON.stringify({
        id: target.id,
        name: target.name,
        email: target.email,
        role: target.role,
        roleLabel: target.roleLabel
      }));
    } catch {
      // ignore
    }
    return target;
  };

  const loginUser = async (identifier = '', secret = '') => {
    const idClean = identifier.toLowerCase().trim();
    const secClean = secret.trim();

    let matchedUser = null;
    if (idClean.includes('yanet') || idClean === 'yanet@boda.com') {
      matchedUser = WEDDING_USERS.yanet;
    } else if (idClean.includes('julian') || idClean === 'julian@boda.com') {
      matchedUser = WEDDING_USERS.julian;
    } else {
      matchedUser = currentUser || WEDDING_USERS.yanet;
    }

    const activePassword =
      dataRef.current?.couple?.userPasswords?.[matchedUser.key] || matchedUser.password;

    if (secClean && secClean === activePassword) {
      switchUser(matchedUser.key);
      return { success: true, user: matchedUser };
    }

    // Intento con backend si está disponible
    try {
      const res = await api.login(matchedUser.email, secClean);
      if (res && res.user) {
        switchUser(matchedUser.key);
        return { success: true, user: matchedUser };
      }
    } catch {
      // ignore
    }

    return { success: false, error: 'Contraseña incorrecta' };
  };

  const updateUserPassword = (userKey, newPassword) => {
    const cleaned = String(newPassword || '').trim();
    if (!cleaned || !WEDDING_USERS[userKey]) return { success: false, error: 'Clave inválida' };
    updateCouple({
      userPasswords: {
        ...(dataRef.current?.couple?.userPasswords || {
          yanet: WEDDING_USERS.yanet.password,
          julian: WEDDING_USERS.julian.password
        }),
        [userKey]: cleaned
      }
    });
    return { success: true };
  };

  // --- SINCRONIZACIÓN EN TIEMPO REAL MULTI-PESTAÑA (BROADCAST CHANNEL PERSISTENTE) ---
  useEffect(() => {
    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('boda_realtime_sync_channel');
        broadcastChannelRef.current = bc;
        bc.onmessage = (event) => {
          if (
            event.data?.type === 'SYNC_DATA_CHANGE' &&
            event.data?.payload &&
            event.data?.senderId !== tabIdRef.current
          ) {
            skipNextBroadcastRef.current = true;
            setData((prev) => normalizeWeddingData({
              ...prev,
              ...event.data.payload,
            }));
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel no soportado:', e);
    }

    return () => {
      broadcastChannelRef.current = null;
      if (bc) bc.close();
    };
  }, []);

  // 1. Cargar desde IndexedDB (almacenamiento ilimitado para fotos, videos y configuración)
  useEffect(() => {
    let isMounted = true;
    loadWeddingData(initialWeddingData)
      .then((persisted) => {
        if (isMounted && !hasUserMutatedRef.current && persisted && persisted.couple) {
          skipNextBroadcastRef.current = true;
          setData((prev) => normalizeWeddingData({
            ...prev,
            ...persisted,
            couple: {
              ...prev.couple,
              ...persisted.couple,
            },
            photos: Array.isArray(persisted.photos) ? persisted.photos : prev.photos,
            guests: Array.isArray(persisted.guests) ? persisted.guests : prev.guests,
            tables: Array.isArray(persisted.tables) ? persisted.tables : prev.tables,
            tasks: Array.isArray(persisted.tasks) ? persisted.tasks : prev.tasks,
            timeline: Array.isArray(persisted.timeline) ? persisted.timeline : prev.timeline,
            guestbook: Array.isArray(persisted.guestbook) ? persisted.guestbook : prev.guestbook,
            budgetItems: Array.isArray(persisted.budgetItems) ? persisted.budgetItems : prev.budgetItems,
            vendors: Array.isArray(persisted.vendors) ? persisted.vendors : prev.vendors,
            songs: Array.isArray(persisted.songs) ? persisted.songs : prev.songs,
            catering: persisted.catering || prev.catering,
            honeymoon: persisted.honeymoon || prev.honeymoon,
          }));
        }
      })
      .finally(() => {
        if (isMounted) setIsHydrating(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Sincronizar con Neon Backend al montar SIN sobreescribir fotos/cambios locales
  useEffect(() => {
    let isMounted = true;
    api.getPublicWeddingInfo()
      .then((info) => {
        if (!isMounted || !info) return;
        setIsCloudConnected(true);
        if (info.settings) {
          let extendedFromCloud = {};
          if (info.settings.welcomeText && info.settings.welcomeText.trim().startsWith('{')) {
            try {
              extendedFromCloud = JSON.parse(info.settings.welcomeText);
            } catch {
              // welcomeText no es JSON
            }
          }

          setData((prev) => normalizeWeddingData({
            ...prev,
            couple: {
              ...prev.couple,
              groom: prev.couple.groom || info.settings.groomName,
              bride: prev.couple.bride || info.settings.brideName,
              date: prev.couple.date || info.settings.weddingDate,
              venue: prev.couple.venue || info.settings.venueName,
              address: prev.couple.address || info.settings.venueAddress,
              totalBudget: prev.couple.totalBudget ?? Number(info.settings.totalBudget),
              currency: prev.couple.currency || info.settings.currency,
              avatarUrl: prev.couple.avatarUrl || info.settings.avatarUrl || '',
              heroImageUrl: prev.couple.heroImageUrl || info.settings.heroImageUrl || '',
              civil: prev.couple.civil || extendedFromCloud.civil,
              party: prev.couple.party || extendedFromCloud.party,
              dressCode: prev.couple.dressCode || extendedFromCloud.dressCode,
              gifts: prev.couple.gifts || extendedFromCloud.gifts,
              music: prev.couple.music || extendedFromCloud.music,
              storyHeadline: prev.couple.storyHeadline || info.settings.storyHeadline || extendedFromCloud.storyHeadline,
              storyNarrative: prev.couple.storyNarrative || info.settings.storyNarrative || extendedFromCloud.storyNarrative,
              invitationMessage: prev.couple.invitationMessage || extendedFromCloud.invitationMessage,
              rsvpDeadline: prev.couple.rsvpDeadline || extendedFromCloud.rsvpDeadline,
              coverButtonText: prev.couple.coverButtonText || extendedFromCloud.coverButtonText,
              thankYouKicker: prev.couple.thankYouKicker || extendedFromCloud.thankYouKicker,
              thankYouScript: prev.couple.thankYouScript || extendedFromCloud.thankYouScript,
            },
            timeline: (prev.timeline && prev.timeline.length > 0) ? prev.timeline : (info.timeline || []),
            storyMilestones: (prev.storyMilestones && prev.storyMilestones.length > 0) ? prev.storyMilestones : (info.story || []),
          }));
        }
      })
      .catch((err) => {
        console.info('Backend Neon local no disponible aún, usando almacenamiento local:', err.message);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 3. Guardar automáticamente con debounce (250ms) para evitar bloqueos al escribir en vivo
  useEffect(() => {
    if (isHydrating) return undefined;

    if (saveDebounceTimerRef.current) {
      clearTimeout(saveDebounceTimerRef.current);
    }

    saveDebounceTimerRef.current = setTimeout(() => {
      saveWeddingData(data);
      if (skipNextBroadcastRef.current) {
        skipNextBroadcastRef.current = false;
        return;
      }
      try {
        if (broadcastChannelRef.current) {
          broadcastChannelRef.current.postMessage({
            type: 'SYNC_DATA_CHANGE',
            senderId: tabIdRef.current,
            payload: data
          });
        }
      } catch {
        // ignore
      }
    }, 250);

    return () => {
      if (saveDebounceTimerRef.current) {
        clearTimeout(saveDebounceTimerRef.current);
      }
    };
  }, [data, isHydrating]);

  // Función explícita para forzar sincronización total instantánea en la nube y local
  const syncAllData = async () => {
    try {
      const currentSnapshot = dataRef.current;
      await saveWeddingData(currentSnapshot);
      const couple = currentSnapshot.couple || {};
      const extendedPayload = {
        civil: couple.civil,
        party: couple.party,
        dressCode: couple.dressCode,
        gifts: couple.gifts,
        music: couple.music,
        invitationMessage: couple.invitationMessage,
        rsvpDeadline: couple.rsvpDeadline,
        coverButtonText: couple.coverButtonText,
        thankYouKicker: couple.thankYouKicker,
        thankYouScript: couple.thankYouScript,
        moderatePhotosBeforePublish: couple.moderatePhotosBeforePublish,
        moderateWishesBeforePublish: couple.moderateWishesBeforePublish,
      };

      await api.updateSettings({
        groomName: couple.groom,
        brideName: couple.bride,
        heroImageUrl: couple.heroImageUrl,
        avatarUrl: couple.avatarUrl,
        weddingDate: couple.date,
        venueName: couple.venue,
        venueAddress: couple.address,
        totalBudget: couple.totalBudget !== undefined ? Number(couple.totalBudget) : undefined,
        currency: couple.currency || 'ARS',
        storyHeadline: couple.storyHeadline,
        storyNarrative: couple.storyNarrative,
        welcomeText: JSON.stringify(extendedPayload),
      }).catch((e) => console.warn('Sync cloud backend:', e.message));

      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('boda_realtime_sync_channel');
        bc.postMessage({
          type: 'SYNC_DATA_CHANGE',
          senderId: tabIdRef.current,
          payload: currentSnapshot
        });
        bc.close();
      }

      return { success: true, timestamp: new Date() };
    } catch (err) {
      console.error('Error en syncAllData:', err);
      return { success: false, error: err.message };
    }
  };

  const resetToZero = () => {
    localStorage.removeItem('nuestro_gran_dia_data_clean');
    localStorage.removeItem('nuestro_gran_dia_data');
    setData(initialWeddingData);
    saveWeddingData(initialWeddingData);
  };

  // --- GESTOR DE INVITADOS (RSVP PRO + PASES QR) ---
  const addGuest = (guest) => {
    const familyMembers = normalizeFamilyMembers(guest.familyMembers, guest.companionNames);
    const companionsCount = guest.companions !== undefined
      ? (Number(guest.companions) || 0)
      : Math.max(0, familyMembers.length - 1);
    const newGuest = {
      ...guest,
      id: `g_${Date.now()}`,
      status: guest.status || 'Pendiente',
      familyMembers,
      companionNames: familyMembers.join(', '),
      companions: companionsCount,
      maxAllowedSeats: Number(guest.maxAllowedSeats ?? Math.max(1 + companionsCount, familyMembers.length)),
      attendingCivil: guest.attendingCivil ?? guest.attendsCivil ?? true,
      attendingParty: guest.attendingParty ?? guest.attendsParty ?? true,
      passCode: guest.passCode || generatePassCode(),
      createdAt: new Date().toISOString(),
    };
    setData(prev => ({ ...prev, guests: [newGuest, ...prev.guests] }));
    return newGuest;
  };

  const updateGuest = (id, updates) => {
    setData(prev => ({
      ...prev,
      guests: prev.guests.map(g => {
        if (g.id !== id) return g;
        const nextUpdates = { ...updates };
        if (updates.familyMembers !== undefined || updates.companionNames !== undefined) {
          const members = normalizeFamilyMembers(
            updates.familyMembers !== undefined ? updates.familyMembers : g.familyMembers,
            updates.companionNames !== undefined ? updates.companionNames : g.companionNames
          );
          nextUpdates.familyMembers = members;
          nextUpdates.companionNames = members.join(', ');
        }
        return { ...g, ...nextUpdates };
      })
    }));
  };

  const deleteGuest = (id) => {
    setData(prev => ({
      ...prev,
      guests: prev.guests.filter(g => g.id !== id)
    }));
  };

  const assignGuestToTable = (guestId, tableId) => {
    updateGuest(guestId, { tableId });
  };

  // --- GESTOR CENTRALIZADO DE LA PAREJA, EVENTOS, LOGÍSTICA, DRESS CODE, MÚSICA Y REGALOS ---
  const updateCouple = (updates) => {
    const prevCouple = dataRef.current?.couple || {};

    const mergedCivilRaw = updates.civil
      ? { ...(prevCouple.civil || {}), ...updates.civil }
      : (prevCouple.civil || {});
    const civilMaps = mergedCivilRaw.mapsUrl ?? mergedCivilRaw.mapUrl ?? '';
    const nextCivil = {
      ...mergedCivilRaw,
      mapsUrl: civilMaps,
      mapUrl: civilMaps,
      time: extractTimeFromDate(mergedCivilRaw.date, mergedCivilRaw.time || '11:30 hs'),
    };

    const mergedPartyRaw = updates.party
      ? { ...(prevCouple.party || {}), ...updates.party }
      : {
          ...(prevCouple.party || {}),
          ...(updates.date ? { date: updates.date } : {}),
          ...(updates.venue !== undefined ? { venue: updates.venue } : {}),
          ...(updates.address !== undefined ? { address: updates.address } : {}),
        };
    const partyMaps = mergedPartyRaw.mapsUrl ?? mergedPartyRaw.mapUrl ?? '';
    const nextParty = {
      ...mergedPartyRaw,
      mapsUrl: partyMaps,
      mapUrl: partyMaps,
      time: extractTimeFromDate(mergedPartyRaw.date, mergedPartyRaw.time || '21:00 hs'),
    };

    const nextGifts = updates.gifts
      ? { ...(prevCouple.gifts || {}), ...updates.gifts }
      : {
          ...(prevCouple.gifts || {}),
          ...(updates.giftAlias !== undefined ? { alias: updates.giftAlias } : {}),
          ...(updates.giftCbu !== undefined ? { cbu: updates.giftCbu } : {}),
          ...(updates.giftBank !== undefined ? { bank: updates.giftBank } : {}),
          ...(updates.giftAccountHolder !== undefined ? { holder: updates.giftAccountHolder } : {}),
        };

    const nextDressCode =
      updates.dressCode && typeof updates.dressCode === 'object'
        ? { ...(prevCouple.dressCode || {}), ...updates.dressCode }
        : typeof updates.dressCode === 'string'
        ? { ...(prevCouple.dressCode || {}), title: updates.dressCode }
        : prevCouple.dressCode;

    const nextMusic = updates.music
      ? { ...(prevCouple.music || {}), ...updates.music }
      : prevCouple.music;

    const nextUserPasswords = updates.userPasswords
      ? { ...(prevCouple.userPasswords || {}), ...updates.userPasswords }
      : prevCouple.userPasswords;

    const nextCoupleSnapshot = {
      ...prevCouple,
      ...updates,
      civil: nextCivil,
      party: nextParty,
      date: nextParty?.date || updates.date || prevCouple.date,
      venue: nextParty?.venue ?? updates.venue ?? prevCouple.venue,
      address: nextParty?.address ?? updates.address ?? prevCouple.address,
      dressCode: nextDressCode,
      gifts: nextGifts,
      music: nextMusic,
      userPasswords: nextUserPasswords,
      giftAlias: nextGifts?.alias ?? prevCouple.giftAlias,
      giftCbu: nextGifts?.cbu ?? prevCouple.giftCbu,
      giftBank: nextGifts?.bank ?? prevCouple.giftBank,
      giftAccountHolder: nextGifts?.holder ?? prevCouple.giftAccountHolder,
    };

    setData((prev) => {
      const updated = {
        ...prev,
        couple: nextCoupleSnapshot,
      };
      dataRef.current = updated;
      saveWeddingData(updated);
      return updated;
    });

    const extendedPayload = {
      civil: nextCoupleSnapshot.civil,
      party: nextCoupleSnapshot.party,
      dressCode: nextCoupleSnapshot.dressCode,
      gifts: nextCoupleSnapshot.gifts,
      music: nextCoupleSnapshot.music,
      invitationMessage: nextCoupleSnapshot.invitationMessage,
      rsvpDeadline: nextCoupleSnapshot.rsvpDeadline,
      coverButtonText: nextCoupleSnapshot.coverButtonText,
      thankYouKicker: nextCoupleSnapshot.thankYouKicker,
      thankYouScript: nextCoupleSnapshot.thankYouScript,
      moderatePhotosBeforePublish: nextCoupleSnapshot.moderatePhotosBeforePublish,
      moderateWishesBeforePublish: nextCoupleSnapshot.moderateWishesBeforePublish,
    };

    api.updateSettings({
      groomName: nextCoupleSnapshot.groom,
      brideName: nextCoupleSnapshot.bride,
      heroImageUrl: nextCoupleSnapshot.heroImageUrl,
      avatarUrl: nextCoupleSnapshot.avatarUrl,
      weddingDate: nextCoupleSnapshot.date,
      venueName: nextCoupleSnapshot.venue,
      venueAddress: nextCoupleSnapshot.address,
      totalBudget: nextCoupleSnapshot.totalBudget !== undefined ? Number(nextCoupleSnapshot.totalBudget) : undefined,
      currency: nextCoupleSnapshot.currency,
      storyHeadline: nextCoupleSnapshot.storyHeadline,
      storyNarrative: nextCoupleSnapshot.storyNarrative,
      welcomeText: JSON.stringify(extendedPayload),
    }).catch((err) => {
      console.warn('Sincronización en la nube en segundo plano:', err.message);
    });
  };

  // --- GESTOR DE MESAS ---
  const updateTablePosition = (tableId, x, y) => {
    setData(prev => ({
      ...prev,
      tables: prev.tables.map(t => t.id === tableId ? { ...t, x, y } : t)
    }));
  };

  const updateTable = (tableId, updates) => {
    const table = data.tables.find(t => t.id === tableId);
    if (!table) return { success: false, error: 'Mesa no encontrada' };

    if (updates.capacity !== undefined) {
      const seatedOccupants = data.guests.filter(g => g.tableId === tableId);
      const totalOccupants = seatedOccupants.reduce((sum, g) => sum + 1 + (Number(g.companions) || 0), 0);
      if (Number(updates.capacity) < totalOccupants) {
        const names = seatedOccupants.map(g => `${g.name}${g.companions ? ` (+${g.companions})` : ''}`).join(', ');
        return {
          success: false,
          error: `Capacidad insuficiente: Hay ${totalOccupants} personas asignadas a esta mesa (${names}). Reubica invitados antes de reducir la capacidad máxima a ${updates.capacity}.`
        };
      }
    }

    setData(prev => ({
      ...prev,
      tables: prev.tables.map(t => t.id === tableId ? { ...t, ...updates } : t)
    }));

    if (!tableId.startsWith('t_') && !tableId.startsWith('t-')) {
      api.updateTable(tableId, {
        name: updates.name,
        capacity: updates.capacity !== undefined ? Number(updates.capacity) : undefined,
        shape: updates.shape,
      }).catch(() => {});
    }

    return { success: true };
  };

  const deleteTable = (tableId) => {
    setData(prev => ({
      ...prev,
      guests: prev.guests.map(g => g.tableId === tableId ? { ...g, tableId: null } : g),
      tables: prev.tables.filter(t => t.id !== tableId)
    }));

    if (!tableId.startsWith('t_') && !tableId.startsWith('t-')) {
      api.deleteTable(tableId).catch(() => {});
    }
  };

  const emptyTable = (tableId) => {
    setData(prev => ({
      ...prev,
      guests: prev.guests.map(g => g.tableId === tableId ? { ...g, tableId: null } : g)
    }));
  };

  const autoArrangeTables = (canvasWidth = 760, canvasHeight = 1050) => {
    setData(prev => {
      const tables = prev.tables || [];
      if (tables.length === 0) return prev;

      const safeW = Math.max(460, Number(canvasWidth) || 760);
      const safeH = Math.max(600, Number(canvasHeight) || prev.salonLayout?.canvasHeight || 1050);
      const centerX = safeW / 2;

      const nonPresidentials = tables.filter(
        item => item.shape !== 'presidential' && !String(item.id || '').includes('novios')
      );

      // Puntos ordenados en filas amplias a lo largo de todo el salón
      const slots = [
        { x: Math.round(safeW * 0.14), y: 185 },
        { x: Math.round(safeW * 0.78), y: 185 },
        { x: Math.round(safeW * 0.14), y: 345 },
        { x: Math.round(safeW * 0.78), y: 345 },
        { x: Math.round(safeW * 0.18), y: 510 },
        { x: Math.round(safeW * 0.50), y: 510 },
        { x: Math.round(safeW * 0.80), y: 510 },
        { x: Math.round(safeW * 0.18), y: 675 },
        { x: Math.round(safeW * 0.50), y: 675 },
        { x: Math.round(safeW * 0.80), y: 675 },
        { x: Math.round(safeW * 0.18), y: 835 },
        { x: Math.round(safeW * 0.50), y: 835 },
        { x: Math.round(safeW * 0.80), y: 835 },
      ];

      const updated = tables.map((t) => {
        if (t.shape === 'presidential' || String(t.id || '').includes('novios')) {
          return {
            ...t,
            x: Math.max(24, Math.round(centerX - 88)),
            y: 74
          };
        }
        const pIndex = nonPresidentials.findIndex(item => item.id === t.id);
        let targetX;
        let targetY;
        if (pIndex < slots.length) {
          targetX = slots[pIndex].x - 50;
          targetY = slots[pIndex].y;
        } else {
          const extraIdx = pIndex - slots.length;
          const col = extraIdx % 3;
          const row = Math.floor(extraIdx / 3);
          targetX = 60 + col * Math.round((safeW - 220) / 2);
          targetY = 980 + row * 155;
        }

        return {
          ...t,
          x: Math.max(24, Math.min(safeW - 140, Math.round(targetX))),
          y: Math.max(66, Math.min(safeH - 125, Math.round(targetY)))
        };
      });

      return { ...prev, tables: updated };
    });
  };

  const addTable = (table) => {
    const newTable = {
      ...table,
      id: `t_${Date.now()}`,
      x: table.x || 120,
      y: table.y || 170,
      shape: table.shape || 'round',
      capacity: Number(table.capacity) || 10,
      color: table.color || '#6E1428'
    };
    setData(prev => ({ ...prev, tables: [...prev.tables, newTable] }));
  };

  // --- DISEÑADOR DE SALÓN 2D (ELEMENTOS MOVIBLES & TRAZOS ESTILO PAINT) ---
  const addSalonElement = (element) => {
    const newEl = {
      id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: element.type || 'custom',
      label: element.label || 'NUEVA SECCIÓN',
      sublabel: element.sublabel || '',
      icon: element.icon || '📍',
      x: Number.isFinite(Number(element.x)) ? Number(element.x) : 140,
      y: Number.isFinite(Number(element.y)) ? Number(element.y) : 140,
      width: Number(element.width) || 160,
      height: Number(element.height) || 64,
      color: element.color || '#FAF5EE',
      borderColor: element.borderColor || '#B86B58',
      textColor: element.textColor || '#5B1322',
      rotation: Number(element.rotation) || 0,
      dashed: Boolean(element.dashed),
    };
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: [...(prev.salonLayout?.elements || initialWeddingData.salonLayout.elements), newEl],
        strokes: prev.salonLayout?.strokes || [],
      },
    }));
    return newEl;
  };

  const updateSalonElement = (elementId, updates) => {
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: (prev.salonLayout?.elements || initialWeddingData.salonLayout.elements).map((el) =>
          el.id === elementId ? { ...el, ...updates } : el
        ),
        strokes: prev.salonLayout?.strokes || [],
      },
    }));
  };

  const deleteSalonElement = (elementId) => {
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: (prev.salonLayout?.elements || initialWeddingData.salonLayout.elements).filter(
          (el) => el.id !== elementId
        ),
        strokes: prev.salonLayout?.strokes || [],
      },
    }));
  };

  const addSalonStroke = (stroke) => {
    const newStroke = {
      ...stroke,
      id: stroke.id || `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
        strokes: [...(prev.salonLayout?.strokes || []), newStroke],
      },
    }));
    return newStroke;
  };

  const removeSalonStroke = (strokeId) => {
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
        strokes: (prev.salonLayout?.strokes || []).filter((st) => st.id !== strokeId),
      },
    }));
  };

  const undoSalonStroke = () => {
    setData((prev) => {
      const strokes = prev.salonLayout?.strokes || [];
      if (strokes.length === 0) return prev;
      return {
        ...prev,
        salonLayout: {
          ...(prev.salonLayout || {}),
          elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
          strokes: strokes.slice(0, -1),
        },
      };
    });
  };

  const clearSalonStrokes = () => {
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
        strokes: [],
      },
    }));
  };

  const resetSalonLayout = () => {
    setData((prev) => ({
      ...prev,
      salonLayout: {
        elements: initialWeddingData.salonLayout.elements.map((el) => ({ ...el })),
        strokes: [],
        canvasWidth: initialWeddingData.salonLayout.canvasWidth || 1300,
        canvasHeight: initialWeddingData.salonLayout.canvasHeight || 1050,
      },
    }));
  };

  const updateSalonCanvasWidth = (widthPx) => {
    const clamped = Math.max(750, Math.min(2600, Math.round(Number(widthPx) || 1300)));
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
        strokes: prev.salonLayout?.strokes || [],
        canvasWidth: clamped,
      },
    }));
  };

  const updateSalonCanvasHeight = (heightPx) => {
    const clamped = Math.max(650, Math.min(2400, Math.round(Number(heightPx) || 1050)));
    setData((prev) => ({
      ...prev,
      salonLayout: {
        ...(prev.salonLayout || {}),
        elements: prev.salonLayout?.elements || initialWeddingData.salonLayout.elements,
        strokes: prev.salonLayout?.strokes || [],
        canvasHeight: clamped,
      },
    }));
  };

  // --- GESTOR DE MENÚ & CATERING ---
  const updateCatering = (updates) => {
    setData(prev => ({
      ...prev,
      catering: {
        ...prev.catering,
        ...updates
      }
    }));
  };

  const addMenuItem = (section, item) => {
    const newItem = { ...item, id: `m_${Date.now()}` };
    setData(prev => ({
      ...prev,
      catering: {
        ...prev.catering,
        [section]: [...(prev.catering?.[section] || []), newItem]
      }
    }));
  };

  const deleteMenuItem = (section, itemId) => {
    setData(prev => ({
      ...prev,
      catering: {
        ...prev.catering,
        [section]: (prev.catering?.[section] || []).filter(i => i.id !== itemId)
      }
    }));
  };

  const updateMenuItem = (section, itemId, updates) => {
    setData(prev => ({
      ...prev,
      catering: {
        ...prev.catering,
        [section]: (prev.catering?.[section] || []).map(i => i.id === itemId ? { ...i, ...updates } : i)
      }
    }));
  };

  // --- GESTOR DE ITINERARIO INTERACTIVO (CIVIL 8/10 Y FIESTA 9/10) ---
  const addTimelineEvent = (event) => {
    const day = event.day || 'party';
    setData(prev => {
      const sameDayEvents = (prev.timeline || []).filter(e => e.day === day);
      const newEvent = {
        ...event,
        id: `tl_${Date.now()}`,
        day,
        isPublic: event.isPublic ?? true,
        orderIndex: sameDayEvents.length,
      };
      return { ...prev, timeline: [...(prev.timeline || []), newEvent] };
    });
  };

  const updateTimelineEvent = (id, updates) => {
    setData(prev => ({
      ...prev,
      timeline: (prev.timeline || []).map(ev => ev.id === id ? { ...ev, ...updates } : ev)
    }));
  };

  const deleteTimelineEvent = (id) => {
    setData(prev => ({
      ...prev,
      timeline: (prev.timeline || []).filter(ev => ev.id !== id)
    }));
  };

  const reorderTimelineEvents = (dayOrEvents, orderedIds) => {
    setData(prev => {
      if (Array.isArray(dayOrEvents)) {
        return { ...prev, timeline: dayOrEvents };
      }
      const day = dayOrEvents;
      const ids = Array.isArray(orderedIds) ? orderedIds : [];
      const orderMap = new Map(ids.map((id, idx) => [id, idx]));
      const updated = (prev.timeline || []).map(ev => {
        const evDay = ev.day || 'party';
        if (evDay === day && orderMap.has(ev.id)) {
          return { ...ev, orderIndex: orderMap.get(ev.id) };
        }
        return ev;
      });
      return { ...prev, timeline: updated };
    });
  };

  // --- GESTOR DE TAREAS ---
  const toggleTask = (id) => {
    setData(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
  };

  const addTask = (task) => {
    const newTask = {
      ...task,
      id: `tk_${Date.now()}`,
      completed: false
    };
    setData(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const updateTask = (id, updates) => {
    setData(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const deleteTask = (id) => {
    setData(prev => ({
      ...prev,
      tasks: prev.tasks.filter(t => t.id !== id)
    }));
  };

  // --- GESTOR DE FINANZAS & PAGOS ---
  const addBudgetItem = (item) => {
    const newItem = {
      ...item,
      id: `b_${Date.now()}`,
      paid: Number(item.paid) || 0,
      agreed: Number(item.agreed) || Number(item.estimated) || 0,
      estimated: Number(item.estimated) || Number(item.agreed) || 0,
      payments: item.payments || []
    };
    setData(prev => ({ ...prev, budgetItems: [...prev.budgetItems, newItem] }));
  };

  const updateBudgetItem = (id, updates) => {
    setData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.map(item => {
        if (item.id === id) {
          const agreed = updates.agreed !== undefined ? Number(updates.agreed) : item.agreed;
          const estimated = updates.estimated !== undefined ? Number(updates.estimated) : item.estimated;
          return { ...item, ...updates, agreed, estimated };
        }
        return item;
      })
    }));
  };

  const deleteBudgetItem = (id) => {
    setData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.filter(b => b.id !== id)
    }));
  };

  const addPayment = (budgetItemId, payment) => {
    setData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.map(item => {
        if (item.id === budgetItemId) {
          const newPayments = [...item.payments, { ...payment, id: `p_${Date.now()}` }];
          const totalPaid = newPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);
          return {
            ...item,
            paid: totalPaid,
            payments: newPayments
          };
        }
        return item;
      })
    }));
  };

  const deletePayment = (budgetItemId, paymentId) => {
    setData(prev => ({
      ...prev,
      budgetItems: prev.budgetItems.map(item => {
        if (item.id === budgetItemId) {
          const newPayments = item.payments.filter(p => p.id !== paymentId);
          const totalPaid = newPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);
          return {
            ...item,
            paid: totalPaid,
            payments: newPayments
          };
        }
        return item;
      })
    }));
  };

  // --- DIRECTORIO DE PROVEEDORES ---
  const addVendor = (vendor) => {
    const newVendor = {
      ...vendor,
      id: `v_${Date.now()}`,
      status: vendor.status || 'Confirmado',
      contractUrl: vendor.contractUrl || 'Contrato-Servicio.pdf',
    };
    setData(prev => ({ ...prev, vendors: [...(prev.vendors || []), newVendor] }));
  };

  const updateVendor = (id, updates) => {
    setData(prev => ({
      ...prev,
      vendors: (prev.vendors || []).map(v => v.id === id ? { ...v, ...updates } : v)
    }));
  };

  const deleteVendor = (id) => {
    setData(prev => ({
      ...prev,
      vendors: (prev.vendors || []).filter(v => v.id !== id)
    }));
  };

  // --- ÁLBUM COLABORATIVO EN VIVO & MODERACIÓN ---
  const addPhoto = (photoData) => {
    let createdPhoto = null;
    setData(prev => {
      const requireMod = Boolean(prev.couple?.moderatePhotosBeforePublish);
      createdPhoto = {
        id: `ph_${Date.now()}`,
        url: photoData.url,
        mediaType: photoData.mediaType || 'image',
        uploader: photoData.uploader || 'Invitado Especial',
        caption: photoData.caption || `Celebrando con ${prev.couple?.bride || 'Yanet'} y ${prev.couple?.groom || 'Julián'} ✨`,
        likes: 1,
        status: photoData.status || (requireMod ? 'pending' : 'approved'),
        time: 'Hace un instante',
        createdAt: new Date().toISOString()
      };
      return { ...prev, photos: [createdPhoto, ...(prev.photos || [])] };
    });
    return createdPhoto;
  };

  const updatePhotoStatus = (photoId, status) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = {
      ...prev,
      photos: (prev.photos || []).map(ph => String(ph.id) === String(photoId) ? { ...ph, status } : ph)
    };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  const deletePhoto = (photoId) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = {
      ...prev,
      photos: (prev.photos || []).filter(ph => String(ph.id) !== String(photoId))
    };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  const togglePhotoLike = (photoId) => {
    setData(prev => ({
      ...prev,
      photos: (prev.photos || []).map(ph => ph.id === photoId ? { ...ph, likes: (ph.likes || 0) + 1 } : ph)
    }));
  };

  // --- MURO DE BUENOS DESEOS (GUESTBOOK CON MODERACIÓN) ---
  const addWish = (wish) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const requireMod = Boolean(prev.couple?.moderateWishesBeforePublish);
    const createdWish = {
      id: `gb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      author: wish.author?.trim() || 'Invitado Especial',
      relation: wish.relation?.trim() || 'Con mucho cariño',
      message: wish.message?.trim() || '',
      status: wish.status || (requireMod ? 'pending' : 'approved'),
      hearts: 1,
      createdAt: new Date().toISOString(),
    };
    const nextState = { ...prev, guestbook: [createdWish, ...(prev.guestbook || [])] };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
    return createdWish;
  };

  const moderateWish = (id, status) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = {
      ...prev,
      guestbook: (prev.guestbook || []).map(w => String(w.id) === String(id) ? { ...w, status } : w)
    };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  const deleteWish = (id) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = {
      ...prev,
      guestbook: (prev.guestbook || []).filter(w => String(w.id) !== String(id))
    };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  const clearAllWishes = () => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = { ...prev, guestbook: [] };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  const heartWish = (id) => {
    hasUserMutatedRef.current = true;
    const prev = dataRef.current;
    const nextState = {
      ...prev,
      guestbook: (prev.guestbook || []).map(w => String(w.id) === String(id) ? { ...w, hearts: (w.hearts || 0) + 1 } : w)
    };
    dataRef.current = nextState;
    setData(nextState);
    saveWeddingData(nextState);
  };

  // --- CANCIONES ---
  const addSong = (song) => {
    const newSong = {
      id: `s_${Date.now()}`,
      title: song.title,
      artist: song.artist,
      requestedBy: song.requestedBy || 'Invitado',
      votes: 1
    };
    setData(prev => ({ ...prev, songs: [...prev.songs, newSong] }));
  };

  const deleteSong = (id) => {
    setData(prev => ({
      ...prev,
      songs: prev.songs.filter(s => s.id !== id)
    }));
  };

  const voteSong = (id) => {
    setData(prev => ({
      ...prev,
      songs: prev.songs.map(s => s.id === id ? { ...s, votes: s.votes + 1 } : s)
    }));
  };

  // --- LUNA DE MIEL (BARILOCHE + EXPERIENCIAS SIMBÓLICAS) ---
  const updateHoneymoon = (updates) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        ...updates
      }
    }));
    api.updateSettings({
      honeymoonDestination: updates.destination,
      honeymoonDates: updates.dates,
      honeymoonDescription: updates.description,
      honeymoonBudget: updates.budget !== undefined ? Number(updates.budget) : undefined,
    }).catch((err) => {
      console.warn('No se pudo guardar la luna de miel en la nube:', err.message);
    });
  };

  const addHoneymoonItem = (item) => {
    const newItem = {
      ...item,
      id: `h_${Date.now()}`,
      cost: Number(item.cost) || 0
    };
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        items: [...(prev.honeymoon?.items || []), newItem]
      }
    }));
  };

  const updateHoneymoonItem = (id, updates) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        items: (prev.honeymoon?.items || []).map(i => i.id === id ? { ...i, ...updates, cost: updates.cost !== undefined ? Number(updates.cost) : i.cost } : i)
      }
    }));
  };

  const deleteHoneymoonItem = (id) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        items: (prev.honeymoon?.items || []).filter(i => i.id !== id)
      }
    }));
  };

  const addHoneymoonExperience = (exp) => {
    const newExp = {
      ...exp,
      id: `exp_${Date.now()}`,
      amount: Number(exp.amount) || 50,
      icon: exp.icon || 'Sparkles',
      fundedCount: 0,
    };
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        experiences: [...(prev.honeymoon?.experiences || []), newExp]
      }
    }));
  };

  const updateHoneymoonExperience = (id, updates) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        experiences: (prev.honeymoon?.experiences || []).map(e =>
          e.id === id
            ? { ...e, ...updates, amount: updates.amount !== undefined ? Number(updates.amount) : e.amount }
            : e
        )
      }
    }));
  };

  const deleteHoneymoonExperience = (id) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        experiences: (prev.honeymoon?.experiences || []).filter(e => e.id !== id)
      }
    }));
  };

  const giftHoneymoonExperience = ({ experienceId, experienceTitle, guestName, amount, message }) => {
    const newGift = {
      id: `hg_${Date.now()}`,
      experienceId,
      experienceTitle,
      guestName: guestName?.trim() || 'Invitado Anónimo',
      amount: Number(amount) || 0,
      message: message?.trim() || '',
      createdAt: new Date().toISOString()
    };
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        experiences: (prev.honeymoon?.experiences || []).map(e =>
          e.id === experienceId ? { ...e, fundedCount: (e.fundedCount || 0) + 1 } : e
        ),
        giftsReceived: [newGift, ...(prev.honeymoon?.giftsReceived || [])]
      }
    }));
    return newGift;
  };

  const deleteHoneymoonGift = (giftId) => {
    setData(prev => ({
      ...prev,
      honeymoon: {
        ...prev.honeymoon,
        giftsReceived: (prev.honeymoon?.giftsReceived || []).filter(g => g.id !== giftId)
      }
    }));
  };

  // --- LISTA DE REGALOS FÍSICOS PARA EL HOGAR (ELECTRODOMÉSTICOS, VAJILLA, BLANQUERÍA) ---
  const addPhysicalGift = (gift) => {
    const newGift = {
      id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      name: (gift.name || '').trim(),
      category: gift.category || 'Electrodomésticos',
      description: (gift.description || '').trim(),
      estimatedPrice: gift.estimatedPrice !== undefined && gift.estimatedPrice !== '' ? Number(gift.estimatedPrice) || 0 : 0,
      storeUrl: (gift.storeUrl || '').trim(),
      icon: gift.icon || '🎁',
      status: gift.status || 'available',
      reservedBy: (gift.reservedBy || '').trim(),
      reservedMessage: (gift.reservedMessage || '').trim(),
      reservedAt: gift.status === 'reserved' || gift.status === 'received' ? new Date().toISOString() : '',
    };
    setData((prev) => ({
      ...prev,
      physicalGifts: [newGift, ...(prev.physicalGifts || [])],
    }));
    return newGift;
  };

  const updatePhysicalGift = (giftId, updates) => {
    setData((prev) => ({
      ...prev,
      physicalGifts: (prev.physicalGifts || []).map((item) =>
        item.id === giftId
          ? {
              ...item,
              ...updates,
              estimatedPrice:
                updates.estimatedPrice !== undefined
                  ? Number(updates.estimatedPrice) || 0
                  : item.estimatedPrice,
            }
          : item
      ),
    }));
  };

  const deletePhysicalGift = (giftId) => {
    setData((prev) => ({
      ...prev,
      physicalGifts: (prev.physicalGifts || []).filter((item) => item.id !== giftId),
    }));
  };

  const reservePhysicalGift = (giftId, guestName, message = '') => {
    setData((prev) => ({
      ...prev,
      physicalGifts: (prev.physicalGifts || []).map((item) =>
        item.id === giftId
          ? {
              ...item,
              status: 'reserved',
              reservedBy: (guestName || '').trim() || 'Invitado con cariño',
              reservedMessage: (message || '').trim(),
              reservedAt: new Date().toISOString(),
            }
          : item
      ),
    }));
  };

  const releasePhysicalGift = (giftId) => {
    setData((prev) => ({
      ...prev,
      physicalGifts: (prev.physicalGifts || []).map((item) =>
        item.id === giftId
          ? {
              ...item,
              status: 'available',
              reservedBy: '',
              reservedMessage: '',
              reservedAt: '',
            }
          : item
      ),
    }));
  };

  // --- NOTIFICACIONES DEL NAVEGADOR ---
  const [notificationPermission, setNotificationPermission] = useState('default');

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        new Notification('🔔 ¡Notificaciones activadas para Yanet & Julián!', {
          body: 'Recibirás recordatorios puntuales de pagos, RSVP y eventos.',
          icon: '/assets/couple.jpg'
        });
      }
      return perm;
    }
    return 'unsupported';
  };

  const sendTestNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/assets/couple.jpg'
      });
    } else {
      console.info(`[Push]: ${title} - ${body}`);
    }
  };

  return (
    <WeddingContext.Provider value={{
      data,
      isHydrating,
      addGuest,
      updateGuest,
      deleteGuest,
      assignGuestToTable,
      updateCouple,
      updateTablePosition,
      updateTable,
      deleteTable,
      addTable,
      emptyTable,
      autoArrangeTables,
      addSalonElement,
      updateSalonElement,
      deleteSalonElement,
      addSalonStroke,
      removeSalonStroke,
      undoSalonStroke,
      clearSalonStrokes,
      resetSalonLayout,
      updateSalonCanvasWidth,
      updateSalonCanvasHeight,
      updateCatering,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addTimelineEvent,
      updateTimelineEvent,
      deleteTimelineEvent,
      reorderTimelineEvents,
      toggleTask,
      addTask,
      updateTask,
      deleteTask,
      addBudgetItem,
      updateBudgetItem,
      deleteBudgetItem,
      addPayment,
      deletePayment,
      addVendor,
      updateVendor,
      deleteVendor,
      addPhoto,
      updatePhotoStatus,
      deletePhoto,
      togglePhotoLike,
      addWish,
      moderateWish,
      deleteWish,
      clearAllWishes,
      heartWish,
      addSong,
      deleteSong,
      voteSong,
      updateHoneymoon,
      addHoneymoonItem,
      updateHoneymoonItem,
      deleteHoneymoonItem,
      addHoneymoonExperience,
      updateHoneymoonExperience,
      deleteHoneymoonExperience,
      giftHoneymoonExperience,
      deleteHoneymoonGift,
      addPhysicalGift,
      updatePhysicalGift,
      deletePhysicalGift,
      reservePhysicalGift,
      releasePhysicalGift,
      notificationPermission,
      requestNotificationPermission,
      sendTestNotification,
      isCloudConnected,
      resetToZero,
      currentUser,
      switchUser,
      loginUser,
      updateUserPassword,
      syncAllData,
      usersList: [WEDDING_USERS.yanet, WEDDING_USERS.julian]
    }}>
      {children}
    </WeddingContext.Provider>
  );
};

export const useWedding = () => useContext(WeddingContext);
