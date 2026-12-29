import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'boda_yanet_julian_secret_2027';

interface SyncEnvelope {
  __syncVersion: number;
  _savedAt: number;
  state: Record<string, any>;
}

const parseSyncEnvelope = (rawText?: string | null): SyncEnvelope | null => {
  if (!rawText || typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && parsed.__syncVersion >= 2 && parsed.state && typeof parsed.state === 'object') {
      return {
        __syncVersion: parsed.__syncVersion,
        _savedAt: Number(parsed._savedAt) || Number(parsed.state._savedAt) || 0,
        state: parsed.state,
      };
    }
  } catch {
    // ignore invalid JSON
  }
  return null;
};

const isAdminAuthorized = (req: Request, currentState?: Record<string, any> | null): boolean => {
  // 1. Verificar JWT si fue enviado
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      jwt.verify(token, JWT_SECRET);
      return true;
    } catch {
      // Continuar a verificación por PIN de los novios
    }
  }

  // 2. Verificar PIN / clave de Yanet o Julián (enviado en X-Wedding-Pin)
  const pinHeader = String(req.headers['x-wedding-pin'] || '').trim();
  if (!pinHeader) return false;

  const validPins = new Set<string>([
    '2027',
    process.env.WEDDING_ADMIN_PIN || '2027',
  ]);
  const storedPasswords = currentState?.couple?.userPasswords;
  if (storedPasswords?.yanet) validPins.add(String(storedPasswords.yanet).trim());
  if (storedPasswords?.julian) validPins.add(String(storedPasswords.julian).trim());

  return validPins.has(pinHeader);
};

const parseArgentinaDate = (raw?: string | null, fallback = '2027-10-09T21:00:00-03:00') => {
  if (!raw || typeof raw !== 'string') return new Date(fallback);
  const trimmed = raw.trim();
  const hasTz = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed);
  const d = new Date(hasTz ? trimmed : `${trimmed}-03:00`);
  return Number.isNaN(d.getTime()) ? new Date(fallback) : d;
};

const ensureOct89Dates = (state: Record<string, any>) => {
  if (!state || typeof state !== 'object' || state._datesSyncedOct89) return state;
  const couple = { ...(state.couple || {}) };
  const rawCivil = String(couple.civil?.date || '2027-10-08T11:30:00');
  const rawParty = String(couple.party?.date || couple.date || '2027-10-09T21:00:00');
  const civilTime = rawCivil.match(/T(\d{2}:\d{2}(?::\d{2})?)/)?.[1] || '11:30:00';
  const partyTime = rawParty.match(/T(\d{2}:\d{2}(?::\d{2})?)/)?.[1] || '21:00:00';
  const fixedCivil = `2027-10-08T${civilTime.length === 5 ? `${civilTime}:00` : civilTime}`;
  const fixedParty = `2027-10-09T${partyTime.length === 5 ? `${partyTime}:00` : partyTime}`;
  return {
    ...state,
    _datesSyncedOct89: true,
    couple: {
      ...couple,
      date: fixedParty,
      civil: { ...(couple.civil || {}), date: fixedCivil },
      party: { ...(couple.party || {}), date: fixedParty },
    },
  };
};

const saveEnvelopeToDb = async (state: Record<string, any>, savedAt: number) => {
  const stampedState: Record<string, any> = {
    ...ensureOct89Dates(state),
    _savedAt: savedAt,
  };
  const envelope: SyncEnvelope = {
    __syncVersion: 2,
    _savedAt: savedAt,
    state: stampedState,
  };

  const couple = stampedState.couple || {};
  const party = couple.party || {};
  const honeymoon = stampedState.honeymoon || {};
  const validDate = parseArgentinaDate(party.date || couple.date, '2027-10-09T21:00:00-03:00');

  await prisma.weddingSettings.upsert({
    where: { id: 'singleton' },
    update: {
      brideName: couple.bride || 'Yanet',
      groomName: couple.groom || 'Julián',
      weddingDate: validDate,
      venueName: party.venue || couple.venue || 'Ituzaingó · Buenos Aires',
      venueAddress: party.address || couple.address || 'Ituzaingó, Buenos Aires',
      totalBudget: Number(couple.totalBudget) >= 0 ? Number(couple.totalBudget) : 25000000,
      currency: couple.currency || 'ARS',
      heroImageUrl: couple.heroImageUrl || '/assets/couple.jpg',
      avatarUrl: couple.avatarUrl || '/assets/couple.jpg',
      storyHeadline: couple.storyHeadline || 'Nuestra Historia',
      storyNarrative: couple.storyNarrative || '',
      honeymoonDestination: honeymoon.destination || 'San Carlos de Bariloche, Patagonia Argentina',
      honeymoonDates: honeymoon.dates || '12 al 21 de Octubre de 2027',
      honeymoonDescription: honeymoon.description || '',
      honeymoonBudget: Number(honeymoon.budget) >= 0 ? Number(honeymoon.budget) : 6500000,
      welcomeText: JSON.stringify(envelope),
    },
    create: {
      id: 'singleton',
      brideName: couple.bride || 'Yanet',
      groomName: couple.groom || 'Julián',
      weddingDate: validDate,
      venueName: party.venue || couple.venue || 'Ituzaingó · Buenos Aires',
      venueAddress: party.address || couple.address || 'Ituzaingó, Buenos Aires',
      totalBudget: Number(couple.totalBudget) >= 0 ? Number(couple.totalBudget) : 25000000,
      currency: couple.currency || 'ARS',
      heroImageUrl: couple.heroImageUrl || '/assets/couple.jpg',
      avatarUrl: couple.avatarUrl || '/assets/couple.jpg',
      storyHeadline: couple.storyHeadline || 'Nuestra Historia',
      storyNarrative: couple.storyNarrative || '',
      honeymoonDestination: honeymoon.destination || 'San Carlos de Bariloche, Patagonia Argentina',
      honeymoonDates: honeymoon.dates || '12 al 21 de Octubre de 2027',
      honeymoonDescription: honeymoon.description || '',
      honeymoonBudget: Number(honeymoon.budget) >= 0 ? Number(honeymoon.budget) : 6500000,
      welcomeText: JSON.stringify(envelope),
    },
  });

  return envelope;
};

// GET /api/sync — Obtiene el estado completo más reciente de la boda
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const settings = await prisma.weddingSettings.findUnique({
      where: { id: 'singleton' },
    });

    const envelope = parseSyncEnvelope(settings?.welcomeText);
    if (envelope) {
      res.json({
        synced: true,
        _savedAt: envelope._savedAt,
        state: ensureOct89Dates(envelope.state),
      });
      return;
    }

    res.json({
      synced: false,
      _savedAt: 0,
      state: null,
    });
  } catch (error) {
    console.error('Error en GET /api/sync:', error);
    res.status(500).json({ error: 'Error al consultar estado sincronizado' });
  }
});

// PUT /api/sync — Guarda el estado completo desde el Panel de Novios (requiere JWT o PIN válido)
router.put('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const existingSettings = await prisma.weddingSettings.findUnique({
      where: { id: 'singleton' },
    });
    const existingEnvelope = parseSyncEnvelope(existingSettings?.welcomeText);

    if (!isAdminAuthorized(req, existingEnvelope?.state)) {
      res.status(401).json({ error: 'No autorizado para guardar cambios de administración' });
      return;
    }

    const incomingState = req.body?.state;
    if (!incomingState || typeof incomingState !== 'object' || !incomingState.couple) {
      res.status(400).json({ error: 'Payload de sincronización inválido' });
      return;
    }

    const incomingTs = Number(req.body?._savedAt) || Number(incomingState._savedAt) || Date.now();
    const force = Boolean(req.body?.force);

    // Protección contra sobrescritura accidental por un dispositivo desactualizado
    if (!force && existingEnvelope && existingEnvelope._savedAt > incomingTs) {
      res.json({
        conflict: true,
        _savedAt: existingEnvelope._savedAt,
        state: existingEnvelope.state,
      });
      return;
    }

    const saved = await saveEnvelopeToDb(incomingState, incomingTs);
    res.json({
      ok: true,
      _savedAt: saved._savedAt,
    });
  } catch (error) {
    console.error('Error en PUT /api/sync:', error);
    res.status(500).json({ error: 'Error al guardar estado sincronizado' });
  }
});

// POST /api/sync/public-action — Permite a los invitados confirmar RSVP, reservar regalos físicos, subir fotos, deseos y canciones
router.post('/public-action', async (req: Request, res: Response): Promise<void> => {
  try {
    const { action, payload } = req.body || {};
    if (!action || !payload) {
      res.status(400).json({ error: 'Acción pública inválida' });
      return;
    }

    const existingSettings = await prisma.weddingSettings.findUnique({
      where: { id: 'singleton' },
    });
    const existingEnvelope = parseSyncEnvelope(existingSettings?.welcomeText);
    if (!existingEnvelope?.state) {
      res.status(404).json({ error: 'Estado inicial aún no sincronizado en la nube' });
      return;
    }

    const state = { ...existingEnvelope.state };
    const now = Date.now();

    switch (action) {
      case 'rsvp': {
        const guests = Array.isArray(state.guests) ? [...state.guests] : [];
        const normalizedRsvp = {
          ...payload,
          isUndecided: false,
          ...(payload.status === 'Rechazado' ? { tableId: null } : {}),
        };
        const matchIdx = normalizedRsvp.id
          ? guests.findIndex((g: any) => g.id === normalizedRsvp.id)
          : -1;
        if (matchIdx >= 0) {
          guests[matchIdx] = { ...guests[matchIdx], ...normalizedRsvp };
        } else {
          guests.unshift(normalizedRsvp);
        }
        state.guests = guests;
        break;
      }
      case 'reserve_physical_gift': {
        const gifts = Array.isArray(state.physicalGifts) ? [...state.physicalGifts] : [];
        state.physicalGifts = gifts.map((item: any) =>
          item.id === payload.giftId
            ? {
                ...item,
                status: 'reserved',
                reservedBy: String(payload.guestName || 'Invitado con cariño').trim(),
                reservedMessage: String(payload.message || '').trim(),
                reservedAt: new Date().toISOString(),
              }
            : item
        );
        break;
      }
      case 'honeymoon_gift': {
        const honeymoon = { ...(state.honeymoon || {}) };
        const experiences = Array.isArray(honeymoon.experiences) ? [...honeymoon.experiences] : [];
        const giftsReceived = Array.isArray(honeymoon.giftsReceived) ? [...honeymoon.giftsReceived] : [];
        honeymoon.experiences = experiences.map((e: any) =>
          e.id === payload.experienceId ? { ...e, fundedCount: (Number(e.fundedCount) || 0) + 1 } : e
        );
        honeymoon.giftsReceived = [payload.giftRecord, ...giftsReceived];
        state.honeymoon = honeymoon;
        break;
      }
      case 'add_wish': {
        const wishes = Array.isArray(state.guestbook) ? [...state.guestbook] : [];
        state.guestbook = [payload, ...wishes];
        break;
      }
      case 'heart_wish': {
        const wishes = Array.isArray(state.guestbook) ? [...state.guestbook] : [];
        state.guestbook = wishes.map((w: any) =>
          w.id === payload.wishId ? { ...w, hearts: (Number(w.hearts) || 0) + 1 } : w
        );
        break;
      }
      case 'add_photo': {
        const photos = Array.isArray(state.photos) ? [...state.photos] : [];
        state.photos = [payload, ...photos];
        break;
      }
      case 'like_photo': {
        const photos = Array.isArray(state.photos) ? [...state.photos] : [];
        state.photos = photos.map((p: any) =>
          p.id === payload.photoId ? { ...p, likes: (Number(p.likes) || 0) + 1 } : p
        );
        break;
      }
      case 'add_song': {
        const songs = Array.isArray(state.songs) ? [...state.songs] : [];
        state.songs = [payload, ...songs];
        break;
      }
      case 'vote_song': {
        const songs = Array.isArray(state.songs) ? [...state.songs] : [];
        state.songs = songs.map((s: any) =>
          s.id === payload.songId ? { ...s, votes: (Number(s.votes) || 0) + 1 } : s
        );
        break;
      }
      default:
        res.status(400).json({ error: `Acción no soportada: ${action}` });
        return;
    }

    const saved = await saveEnvelopeToDb(state, now);
    res.json({
      ok: true,
      _savedAt: saved._savedAt,
    });
  } catch (error) {
    console.error('Error en POST /api/sync/public-action:', error);
    res.status(500).json({ error: 'Error al sincronizar acción del invitado' });
  }
});

export default router;
