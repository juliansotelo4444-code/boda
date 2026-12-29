const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0');

export const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export const MONTHS_SHORT_ES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
];

export const UNDECIDED_GUEST_STATUS = 'Por Decidir';
export const DECLINED_GUEST_STATUS = 'Rechazado';

export const isUndecidedGuest = (guest = {}) =>
  Boolean(guest && (guest.status === UNDECIDED_GUEST_STATUS || guest.isUndecided === true));

export const isDeclinedGuest = (guest = {}) =>
  Boolean(guest && guest.status === DECLINED_GUEST_STATUS);

/**
 * Un invitado activo es quien forma parte de la lista oficial y no declinó la invitación
 * (Confirmado o Pendiente). Solo los invitados activos ocupan mesa y cuentan para catering/asistencia esperada.
 */
export const isActiveGuest = (guest = {}) =>
  Boolean(guest && !isUndecidedGuest(guest) && !isDeclinedGuest(guest));

/**
 * Calcula de forma unificada total de personas, adultos y niños de un invitado o grupo familiar.
 */
export const getGuestHeadcount = (guest = {}) => {
  const total = 1 + (Number(guest.companions ?? guest.plusOnesConfirmed) || 0);
  const childMembersCount = Array.isArray(guest.childMembers)
    ? guest.childMembers.filter(Boolean).length
    : 0;
  const rawChildren = Number(guest.childrenCount);
  let children = Number.isFinite(rawChildren) && rawChildren > 0 ? rawChildren : 0;
  if (childMembersCount > children) {
    children = childMembersCount;
  }
  if (guest.isChild && children < 1) {
    children = 1;
  }
  if (children === 0 && (guest.menu || '').toLowerCase().includes('infantil')) {
    children = total;
  }
  children = Math.max(0, Math.min(total, Math.round(children)));
  const adults = Math.max(0, total - children);
  return { total, adults, children };
};

export const WEEKDAYS_ES = [
  'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

export const WEEKDAYS_SHORT_ES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

export const toLocalIsoString = (dateStr, fallbackIso = '2027-10-09T21:00:00') => {
  const raw = typeof dateStr === 'string' && dateStr.trim() ? dateStr.trim() : fallbackIso;
  const hasTimezone = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(raw);
  if (!hasTimezone) {
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (match) {
      const [, y, mo, day, h = '00', mi = '00', s = '00'] = match;
      return `${y}-${mo}-${day}T${h}:${mi}:${s}`;
    }
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return fallbackIso;
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
};

export const parseLocalDateParts = (dateStr, fallbackIso = '2027-10-09T21:00:00') => {
  const normalized = toLocalIsoString(dateStr, fallbackIso);
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
  let d;
  let hh = '00';
  let mm = '00';
  if (match) {
    const [, y, mo, day, h, mi] = match;
    hh = h || '00';
    mm = mi || '00';
    d = new Date(Number(y), Number(mo) - 1, Number(day), Number(hh), Number(mm));
  } else {
    d = new Date(2027, 9, 9, 21, 0);
    hh = '21';
    mm = '00';
  }
  const monthIdx = d.getMonth();
  const dayNum = d.getDate();
  const weekdayIdx = d.getDay();
  return {
    dateObj: d,
    year: d.getFullYear(),
    monthNum: monthIdx + 1,
    monthPad: pad2(monthIdx + 1),
    monthTitle: MONTHS_ES[monthIdx],
    monthUpper: MONTHS_ES[monthIdx].toUpperCase(),
    monthShort: MONTHS_SHORT_ES[monthIdx],
    dayNum,
    dayPad: pad2(dayNum),
    weekdayFull: WEEKDAYS_ES[weekdayIdx],
    weekdayShort: WEEKDAYS_SHORT_ES[weekdayIdx],
    timeText: `${hh}:${mm} hs`,
    shortDate: `${dayNum} ${MONTHS_SHORT_ES[monthIdx]}`,
    slashDate: `${dayNum}/${monthIdx + 1}`,
    fullDate: `${WEEKDAYS_ES[weekdayIdx]} ${dayNum} de ${MONTHS_ES[monthIdx]}`,
    fullDateYear: `${WEEKDAYS_ES[weekdayIdx]} ${dayNum} de ${MONTHS_ES[monthIdx]} de ${d.getFullYear()}`
  };
};

/**
 * Fuente única de verdad derivada de la Invitación Pública (`data.couple` + `data.honeymoon`).
 * Todos los módulos del Panel de Novios y Pases QR consumen estos datos para mantenerse 100% sincronizados.
 */
export const getWeddingMeta = (data = {}) => {
  const couple = data?.couple || {};
  const honeymoonRaw = data?.honeymoon || {};

  const bride = couple.bride || 'Yanet';
  const groom = couple.groom || 'Julián';

  const civilRaw = couple.civil || {};
  const partyRaw = couple.party || {};

  const civilEnabled = civilRaw.enabled !== false;
  const partyEnabled = partyRaw.enabled !== false;

  const civilDate = civilRaw.date || '2027-10-08T11:30:00';
  const partyDate = partyRaw.date || couple.date || '2027-10-09T21:00:00';

  const civilParts = parseLocalDateParts(civilDate, '2027-10-08T11:30:00');
  const partyParts = parseLocalDateParts(partyDate, '2027-10-09T21:00:00');

  const partyVenue =
    partyRaw.venue && !partyRaw.venue.includes('Palacio San Souci')
      ? partyRaw.venue
      : couple.venue && !couple.venue.includes('Palacio San Souci')
        ? couple.venue
        : 'Ituzaingó · Buenos Aires';

  const partyAddress =
    partyRaw.address && !partyRaw.address.includes('San Fernando')
      ? partyRaw.address
      : couple.address && !couple.address.includes('San Fernando')
        ? couple.address
        : 'Ituzaingó, Buenos Aires';

  const civilVenue =
    civilRaw.venue && !civilRaw.venue.includes('Registro Civil Central')
      ? civilRaw.venue
      : 'Registro Civil de Ituzaingó';

  const civilAddress =
    civilRaw.address && !civilRaw.address.includes('San Fernando')
      ? civilRaw.address
      : 'Ituzaingó, Buenos Aires';

  const sameMonthAndYear =
    civilParts.monthNum === partyParts.monthNum && civilParts.year === partyParts.year;

  let dualShort = '';
  let dualProse = '';
  let dualEventsLine = '';
  let coverDate = '';
  let primaryYear = String(partyEnabled ? partyParts.year : civilParts.year);

  if (civilEnabled && partyEnabled) {
    dualShort = sameMonthAndYear
      ? `${civilParts.dayNum} & ${partyParts.dayNum} ${partyParts.monthShort} ${partyParts.year}`
      : `${civilParts.shortDate} & ${partyParts.shortDate} ${partyParts.year}`;
    dualProse = sameMonthAndYear
      ? `${civilParts.dayNum} & ${partyParts.dayNum} de ${partyParts.monthTitle} de ${partyParts.year}`
      : `${civilParts.dayNum} de ${civilParts.monthTitle} & ${partyParts.dayNum} de ${partyParts.monthTitle} de ${partyParts.year}`;
    dualEventsLine = `Civil ${civilParts.shortDate} • Fiesta ${partyParts.shortDate} ${partyParts.year}`;
    coverDate = sameMonthAndYear
      ? `${civilParts.dayPad} & ${partyParts.dayPad} · ${partyParts.monthPad} · ${partyParts.year}`
      : `${civilParts.dayPad}.${civilParts.monthPad} & ${partyParts.dayPad}.${partyParts.monthPad} · ${partyParts.year}`;
  } else {
    const active = partyEnabled ? partyParts : civilParts;
    const label = partyEnabled ? (partyRaw.title || 'Fiesta') : (civilRaw.title || 'Civil');
    dualShort = `${active.shortDate} ${active.year}`;
    dualProse = `${active.dayNum} de ${active.monthTitle} de ${active.year}`;
    dualEventsLine = `${label} ${active.shortDate} ${active.year}`;
    coverDate = `${active.dayPad} · ${active.monthPad} · ${active.year}`;
    primaryYear = String(active.year);
  }

  const honeymoonDest = honeymoonRaw.destination || 'San Carlos de Bariloche, Patagonia Argentina';
  const honeymoonShort = honeymoonDest.split(',')[0].replace(/^San Carlos de\s+/i, '').trim() || 'Bariloche';

  return {
    bride,
    groom,
    coupleTitle: `${bride} & ${groom}`,
    monogram: `${bride.charAt(0).toUpperCase()} & ${groom.charAt(0).toUpperCase()}`,
    civilEnabled,
    partyEnabled,
    civil: {
      ...civilRaw,
      enabled: civilEnabled,
      title: civilRaw.title || 'Ceremonia Civil',
      date: civilDate,
      venue: civilVenue,
      address: civilAddress,
      time: civilRaw.time || civilParts.timeText,
      mapsUrl: civilRaw.mapsUrl || civilRaw.mapUrl || 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
      wazeUrl: civilRaw.wazeUrl || 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
      parts: civilParts
    },
    party: {
      ...partyRaw,
      enabled: partyEnabled,
      title: partyRaw.title || 'Recepción & Fiesta',
      date: partyDate,
      venue: partyVenue,
      address: partyAddress,
      time: partyRaw.time || partyParts.timeText,
      mapsUrl: partyRaw.mapsUrl || partyRaw.mapUrl || 'https://maps.google.com/?q=Ituzaingo+Buenos+Aires',
      wazeUrl: partyRaw.wazeUrl || 'https://waze.com/ul?q=Ituzaingo+Buenos+Aires',
      parts: partyParts
    },
    summary: {
      sameMonthAndYear,
      coverDate,
      dualShort,
      dualProse,
      dualEventsLine,
      year: primaryYear,
      city: partyEnabled ? partyAddress : civilAddress
    },
    honeymoon: {
      destination: honeymoonDest,
      shortDest: honeymoonShort,
      dates: honeymoonRaw.dates || '12 al 21 de Octubre de 2027',
      budget: honeymoonRaw.budget ?? 6500000,
      description: honeymoonRaw.description || ''
    }
  };
};
