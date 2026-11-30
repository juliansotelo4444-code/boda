import React, { createContext, useContext, useState, useEffect } from 'react';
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
    password: 'Yanet2027!',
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
    password: 'Julian2027!',
    color: '#6E1428',
    badge: '🤵 El Novio'
  }
};

const generatePassCode = () =>
  `YJ-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

/**
 * Normaliza y migra cualquier snapshot guardado en localStorage/IndexedDB
 * para incorporar civil, party, dressCode, gifts, timeline, guestbook y experiencias de Bariloche
 * sin sobrescribir fotos, invitados, mesas, gastos ni cambios previos del usuario.
 */
const normalizeWeddingData = (raw) => {
  if (!raw || typeof raw !== 'object') return initialWeddingData;

  const rawCouple = raw.couple || {};
  const baseCouple = initialWeddingData.couple;

  const rawGifts = rawCouple.gifts || {};
  const mergedGifts = {
    ...baseCouple.gifts,
    ...rawGifts,
    alias: rawGifts.alias || rawCouple.giftAlias || baseCouple.gifts.alias,
    cbu: rawGifts.cbu || rawCouple.giftCbu || baseCouple.gifts.cbu,
    bank: rawGifts.bank || rawCouple.giftBank || baseCouple.gifts.bank,
    holder: rawGifts.holder || rawCouple.giftAccountHolder || baseCouple.gifts.holder,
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
    !rawCouple.party?.venue ||
    rawCouple.party.venue === 'Palacio San Souci / Jardines de la Reina' ||
    rawCouple.party.venue === 'Palacio San Souci';

  const isLegacyPartyDate =
    !rawCouple.party?.date ||
    rawCouple.party.date === '2027-10-09T18:00:00';

  const isLegacyCivilVenue =
    !rawCouple.civil?.venue ||
    rawCouple.civil.venue === 'Registro Civil Central';

  const mergedParty = {
    ...baseCouple.party,
    ...(rawCouple.party || {}),
    title:
      !rawCouple.party?.title || rawCouple.party.title === 'La Gran Fiesta'
        ? baseCouple.party.title
        : rawCouple.party.title,
    date: isLegacyPartyDate
      ? baseCouple.party.date
      : (rawCouple.party?.date || rawCouple.date || baseCouple.party.date),
    venue: isLegacyPartyVenue
      ? baseCouple.party.venue
      : (rawCouple.party?.venue || rawCouple.venue || baseCouple.party.venue),
    address: isLegacyPartyVenue
      ? baseCouple.party.address
      : (rawCouple.party?.address || rawCouple.address || baseCouple.party.address),
  };

  const mergedCivil = {
    ...baseCouple.civil,
    ...(rawCouple.civil || {}),
    venue: isLegacyCivilVenue
      ? baseCouple.civil.venue
      : rawCouple.civil.venue,
    address: isLegacyCivilVenue
      ? baseCouple.civil.address
      : (rawCouple.civil?.address || baseCouple.civil.address),
  };

  // Migrar luna de miel previa (si era Neuquén por defecto sin editar experiencias) a Bariloche cuando no haya experiencias
  const rawHoneymoon = raw.honeymoon || {};
  const isLegacyDefaultDest =
    !rawHoneymoon.destination ||
    rawHoneymoon.destination === 'Neuquén, Patagonia Argentina';

  const mergedHoneymoon = {
    ...initialWeddingData.honeymoon,
    ...rawHoneymoon,
    destination: isLegacyDefaultDest
      ? initialWeddingData.honeymoon.destination
      : rawHoneymoon.destination,
    dates:
      isLegacyDefaultDest && (!rawHoneymoon.dates || rawHoneymoon.dates === 'Octubre 2027')
        ? initialWeddingData.honeymoon.dates
        : rawHoneymoon.dates || initialWeddingData.honeymoon.dates,
    description:
      isLegacyDefaultDest && (!rawHoneymoon.description || rawHoneymoon.description.includes('Ruta de los Siete Lagos'))
        ? initialWeddingData.honeymoon.description
        : rawHoneymoon.description || initialWeddingData.honeymoon.description,
    items:
      Array.isArray(rawHoneymoon.items) && !isLegacyDefaultDest
        ? rawHoneymoon.items
        : isLegacyDefaultDest &&
          Array.isArray(rawHoneymoon.items) &&
          rawHoneymoon.items.length === 5 &&
          rawHoneymoon.items[0]?.id === 'h1' &&
          rawHoneymoon.items[0]?.title?.includes('San Martín de los Andes')
        ? initialWeddingData.honeymoon.items
        : rawHoneymoon.items || initialWeddingData.honeymoon.items,
    experiences:
      Array.isArray(rawHoneymoon.experiences) && rawHoneymoon.experiences.length > 0
        ? rawHoneymoon.experiences.map(e => ({
            ...e,
            amount: Number(e.amount) < 1000 ? Number(e.amount) * 1000 : Number(e.amount)
          }))
        : initialWeddingData.honeymoon.experiences,
    items:
      Array.isArray(rawHoneymoon.items) && !isLegacyDefaultDest
        ? rawHoneymoon.items.map(i => ({
            ...i,
            cost: Number(i.cost) < 10000 ? Number(i.cost) * 1000 : Number(i.cost)
          }))
        : initialWeddingData.honeymoon.items,
    budget: Number(rawHoneymoon.budget) < 100000 ? 6500000 : (Number(rawHoneymoon.budget) || 6500000),
    giftsReceived: Array.isArray(rawHoneymoon.giftsReceived)
      ? rawHoneymoon.giftsReceived
      : [],
  };

  const normalizedGuests = (raw.guests || []).map((g) => ({
    ...g,
    passCode: g.passCode || generatePassCode(),
    maxAllowedSeats: g.maxAllowedSeats ?? (1 + (Number(g.companions) || 0)),
    attendingCivil: g.attendingCivil ?? true,
    attendingParty: g.attendingParty ?? true,
  }));

  const normalizedPhotos = (raw.photos || []).map((ph) => ({
    ...ph,
    status: ph.status || 'approved',
    mediaType: ph.mediaType || 'image',
  }));

  const normalizedGuestbook =
    Array.isArray(raw.guestbook) && raw.guestbook.length > 0
      ? raw.guestbook.map((w) => ({
          ...w,
          status: w.status || 'approved',
          hearts: Number(w.hearts) || 0,
        }))
      : initialWeddingData.guestbook;

  const normalizedTimeline =
    Array.isArray(raw.timeline) && raw.timeline.length > 0
      ? raw.timeline.map((ev, idx) => ({
          ...ev,
          day: ev.day || 'party',
          isPublic: ev.isPublic ?? true,
          orderIndex: ev.orderIndex ?? idx,
        }))
      : initialWeddingData.timeline;

  // Garantizar orden Yanet (Novia) & Julián (Novio) aunque venga invertido o sin tilde en caché previa
  let resolvedBride = rawCouple.bride || baseCouple.bride;
  let resolvedGroom = rawCouple.groom || baseCouple.groom;
  if (/^juli[aá]n/i.test(resolvedBride) && /^yanet/i.test(resolvedGroom)) {
    const tmp = resolvedBride;
    resolvedBride = resolvedGroom;
    resolvedGroom = tmp;
  }
  if (/^julian$/i.test(resolvedGroom)) {
    resolvedGroom = 'Julián';
  }

  return {
    ...initialWeddingData,
    ...raw,
    couple: {
      ...baseCouple,
      ...rawCouple,
      bride: resolvedBride,
      groom: resolvedGroom,
      currency: 'ARS',
      totalBudget: (rawCouple.totalBudget && Number(rawCouple.totalBudget) > 100000)
        ? Number(rawCouple.totalBudget)
        : 25000000,
      storyHeadline: rawCouple.storyHeadline || baseCouple.storyHeadline,
      storyNarrative: rawCouple.storyNarrative && !rawCouple.storyNarrative.includes('Lo que comenzó')
        ? rawCouple.storyNarrative
        : baseCouple.storyNarrative,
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

  // --- GESTIÓN DE SESIÓN Y USUARIOS (JULIÁN & YANET) ---
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedKey = localStorage.getItem('boda_current_user_key');
      if (savedKey && WEDDING_USERS[savedKey]) {
        return WEDDING_USERS[savedKey];
      }
    } catch {
      // ignore
    }
    return WEDDING_USERS.julian;
  });

  const switchUser = (userKey) => {
    const target = WEDDING_USERS[userKey] || WEDDING_USERS.julian;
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
    } else if (secClean === 'Yanet2027!') {
      matchedUser = WEDDING_USERS.yanet;
    } else {
      matchedUser = currentUser || WEDDING_USERS.julian;
    }

    if (secClean === '2027' || secClean === matchedUser.password || secClean === 'admin123') {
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

    return { success: false, error: 'PIN o contraseña incorrecta' };
  };

  // --- SINCRONIZACIÓN EN TIEMPO REAL MULTI-PESTAÑA (BROADCAST CHANNEL) ---
  useEffect(() => {
    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('boda_realtime_sync_channel');
        bc.onmessage = (event) => {
          if (event.data?.type === 'SYNC_DATA_CHANGE' && event.data?.payload) {
            setData((prev) => {
              if (JSON.stringify(prev.couple) === JSON.stringify(event.data.payload.couple)) {
                return prev;
              }
              return normalizeWeddingData({
                ...prev,
                ...event.data.payload,
              });
            });
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel no soportado:', e);
    }

    return () => {
      if (bc) bc.close();
    };
  }, []);

  // 1. Cargar desde IndexedDB (almacenamiento ilimitado para fotos, videos y configuración)
  useEffect(() => {
    let isMounted = true;
    loadWeddingData(initialWeddingData)
      .then((persisted) => {
        if (isMounted && persisted && persisted.couple) {
          setData((prev) => normalizeWeddingData({
            ...prev,
            ...persisted,
            couple: {
              ...prev.couple,
              ...persisted.couple,
            },
            photos: persisted.photos && persisted.photos.length > 0 ? persisted.photos : prev.photos,
            guests: persisted.guests && persisted.guests.length > 0 ? persisted.guests : prev.guests,
            tables: persisted.tables && persisted.tables.length > 0 ? persisted.tables : prev.tables,
            tasks: persisted.tasks && persisted.tasks.length > 0 ? persisted.tasks : prev.tasks,
            timeline: persisted.timeline && persisted.timeline.length > 0 ? persisted.timeline : prev.timeline,
            guestbook: persisted.guestbook && persisted.guestbook.length > 0 ? persisted.guestbook : prev.guestbook,
            budgetItems: persisted.budgetItems && persisted.budgetItems.length > 0 ? persisted.budgetItems : prev.budgetItems,
            vendors: persisted.vendors && persisted.vendors.length > 0 ? persisted.vendors : prev.vendors,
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
              totalBudget: prev.couple.totalBudget || Number(info.settings.totalBudget),
              currency: prev.couple.currency || info.settings.currency,
              avatarUrl: prev.couple.avatarUrl || info.settings.avatarUrl || '/assets/couple.jpg',
              heroImageUrl: prev.couple.heroImageUrl || info.settings.heroImageUrl || '/assets/hero-bg.jpg',
              civil: prev.couple.civil || extendedFromCloud.civil,
              party: prev.couple.party || extendedFromCloud.party,
              dressCode: prev.couple.dressCode || extendedFromCloud.dressCode,
              gifts: prev.couple.gifts || extendedFromCloud.gifts,
              storyHeadline: prev.couple.storyHeadline || info.settings.storyHeadline || extendedFromCloud.storyHeadline,
              storyNarrative: prev.couple.storyNarrative || info.settings.storyNarrative || extendedFromCloud.storyNarrative,
              invitationMessage: prev.couple.invitationMessage || extendedFromCloud.invitationMessage,
              rsvpDeadline: prev.couple.rsvpDeadline || extendedFromCloud.rsvpDeadline,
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

  // 3. Guardar automáticamente en IndexedDB y LocalStorage ante cualquier cambio y emitir sincronización
  useEffect(() => {
    saveWeddingData(data);
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('boda_realtime_sync_channel');
        bc.postMessage({ type: 'SYNC_DATA_CHANGE', payload: data });
        bc.close();
      }
    } catch {
      // ignore
    }
  }, [data]);

  // Función explícita para forzar sincronización total instantánea en la nube y local
  const syncAllData = async () => {
    try {
      await saveWeddingData(data);
      const couple = data.couple || {};
      const extendedPayload = {
        civil: couple.civil,
        party: couple.party,
        dressCode: couple.dressCode,
        gifts: couple.gifts,
        invitationMessage: couple.invitationMessage,
        rsvpDeadline: couple.rsvpDeadline,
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
        bc.postMessage({ type: 'SYNC_DATA_CHANGE', payload: data });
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
    const companionsCount = Number(guest.companions) || 0;
    const newGuest = {
      ...guest,
      id: `g_${Date.now()}`,
      status: guest.status || 'Pendiente',
      companions: companionsCount,
      maxAllowedSeats: Number(guest.maxAllowedSeats ?? (1 + companionsCount)),
      attendingCivil: guest.attendingCivil ?? true,
      attendingParty: guest.attendingParty ?? true,
      passCode: guest.passCode || generatePassCode(),
      createdAt: new Date().toISOString(),
    };
    setData(prev => ({ ...prev, guests: [newGuest, ...prev.guests] }));
    return newGuest;
  };

  const updateGuest = (id, updates) => {
    setData(prev => ({
      ...prev,
      guests: prev.guests.map(g => g.id === id ? { ...g, ...updates } : g)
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

  // --- GESTOR CENTRALIZADO DE LA PAREJA, EVENTOS, LOGÍSTICA, DRESS CODE Y REGALOS ---
  const updateCouple = (updates) => {
    let nextCoupleSnapshot = null;

    setData(prev => {
      const prevCouple = prev.couple || {};
      const nextCivil = updates.civil
        ? { ...(prevCouple.civil || {}), ...updates.civil }
        : prevCouple.civil;

      const nextParty = updates.party
        ? { ...(prevCouple.party || {}), ...updates.party }
        : {
            ...(prevCouple.party || {}),
            ...(updates.date ? { date: updates.date } : {}),
            ...(updates.venue ? { venue: updates.venue } : {}),
            ...(updates.address ? { address: updates.address } : {}),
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

      nextCoupleSnapshot = {
        ...prevCouple,
        ...updates,
        civil: nextCivil,
        party: nextParty,
        date: nextParty?.date || updates.date || prevCouple.date,
        venue: nextParty?.venue || updates.venue || prevCouple.venue,
        address: nextParty?.address || updates.address || prevCouple.address,
        dressCode: nextDressCode,
        gifts: nextGifts,
        giftAlias: nextGifts?.alias || prevCouple.giftAlias,
        giftCbu: nextGifts?.cbu || prevCouple.giftCbu,
        giftBank: nextGifts?.bank || prevCouple.giftBank,
        giftAccountHolder: nextGifts?.holder || prevCouple.giftAccountHolder,
      };

      const updated = {
        ...prev,
        couple: nextCoupleSnapshot,
      };
      saveWeddingData(updated);
      return updated;
    });

    if (nextCoupleSnapshot) {
      const extendedPayload = {
        civil: nextCoupleSnapshot.civil,
        party: nextCoupleSnapshot.party,
        dressCode: nextCoupleSnapshot.dressCode,
        gifts: nextCoupleSnapshot.gifts,
        invitationMessage: nextCoupleSnapshot.invitationMessage,
        rsvpDeadline: nextCoupleSnapshot.rsvpDeadline,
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
    }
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

  const autoArrangeTables = () => {
    setData(prev => {
      const tables = prev.tables || [];
      if (tables.length === 0) return prev;

      const centerX = 380;
      const centerY = 240;
      const radius = 190;

      const updated = tables.map((t, idx) => {
        if (t.shape === 'presidential' || t.id.includes('novios')) {
          return { ...t, x: 340, y: 40 };
        }
        const nonPresidentials = tables.filter(item => item.shape !== 'presidential' && !item.id.includes('novios'));
        const pIndex = nonPresidentials.findIndex(item => item.id === t.id);
        const totalP = Math.max(1, nonPresidentials.length);
        const angle = (pIndex / totalP) * 2 * Math.PI - Math.PI / 2;
        const x = Math.round(centerX + radius * Math.cos(angle) - 50);
        const y = Math.round(centerY + (radius * 0.65) * Math.sin(angle) - 20);
        return {
          ...t,
          x: Math.max(30, Math.min(680, x)),
          y: Math.max(30, Math.min(420, y))
        };
      });

      return { ...prev, tables: updated };
    });
  };

  const addTable = (table) => {
    const newTable = {
      ...table,
      id: `t_${Date.now()}`,
      x: table.x || 300,
      y: table.y || 200,
      shape: table.shape || 'round',
      capacity: Number(table.capacity) || 10,
      color: '#8A1F38'
    };
    setData(prev => ({ ...prev, tables: [...prev.tables, newTable] }));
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

  const reorderTimelineEvents = (day, orderedIds) => {
    setData(prev => {
      const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
      const updated = (prev.timeline || []).map(ev => {
        if (ev.day === day && orderMap.has(ev.id)) {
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
    setData(prev => ({
      ...prev,
      photos: (prev.photos || []).map(ph => ph.id === photoId ? { ...ph, status } : ph)
    }));
  };

  const deletePhoto = (photoId) => {
    setData(prev => ({
      ...prev,
      photos: (prev.photos || []).filter(ph => ph.id !== photoId)
    }));
  };

  const togglePhotoLike = (photoId) => {
    setData(prev => ({
      ...prev,
      photos: (prev.photos || []).map(ph => ph.id === photoId ? { ...ph, likes: (ph.likes || 0) + 1 } : ph)
    }));
  };

  // --- MURO DE BUENOS DESEOS (GUESTBOOK CON MODERACIÓN) ---
  const addWish = (wish) => {
    let createdWish = null;
    setData(prev => {
      const requireMod = Boolean(prev.couple?.moderateWishesBeforePublish);
      createdWish = {
        id: `gb_${Date.now()}`,
        author: wish.author?.trim() || 'Invitado Especial',
        relation: wish.relation?.trim() || 'Con mucho cariño',
        message: wish.message?.trim() || '',
        status: wish.status || (requireMod ? 'pending' : 'approved'),
        hearts: 1,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, guestbook: [createdWish, ...(prev.guestbook || [])] };
    });
    return createdWish;
  };

  const moderateWish = (id, status) => {
    setData(prev => ({
      ...prev,
      guestbook: (prev.guestbook || []).map(w => w.id === id ? { ...w, status } : w)
    }));
  };

  const deleteWish = (id) => {
    setData(prev => ({
      ...prev,
      guestbook: (prev.guestbook || []).filter(w => w.id !== id)
    }));
  };

  const heartWish = (id) => {
    setData(prev => ({
      ...prev,
      guestbook: (prev.guestbook || []).map(w => w.id === id ? { ...w, hearts: (w.hearts || 0) + 1 } : w)
    }));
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
      notificationPermission,
      requestNotificationPermission,
      sendTestNotification,
      isCloudConnected,
      resetToZero,
      currentUser,
      switchUser,
      loginUser,
      syncAllData,
      usersList: [WEDDING_USERS.yanet, WEDDING_USERS.julian]
    }}>
      {children}
    </WeddingContext.Provider>
  );
};

export const useWedding = () => useContext(WeddingContext);
