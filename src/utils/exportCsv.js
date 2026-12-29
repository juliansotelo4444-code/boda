import { getGuestHeadcount } from './weddingMeta';

// Utilidad para exportar lista de invitados RSVP a archivo CSV compatible con Excel (UTF-8 con BOM)

const escapeCsvCell = (value) => {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (str.includes('"') || str.includes(',') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Genera y descarga un archivo CSV con los datos filtrados de invitados
 * @param {Array} guests
 * @param {Array} tables
 * @param {string} filename
 */
export const exportGuestsToCsv = (guests = [], tables = [], filename = 'invitados-boda-julian-yanet.csv') => {
  const headers = [
    'Nombre / Familia',
    'Integrantes de la Familia',
    'Teléfono',
    'Estado RSVP',
    'Prioridad',
    'Vínculo / Grupo',
    'Asiste Civil',
    'Asiste Fiesta',
    'Lugares Asignados',
    'Adultos',
    'Niños',
    'Acompañantes Confirmados',
    'Preferencia Menú / Dieta',
    'Notas / Alergias',
    'Mesa Asignada',
    'Código Pase QR',
  ];

  const rows = guests.map((g) => {
    const table = tables.find((t) => t.id === g.tableId);
    const hc = getGuestHeadcount(g);
    const maxSeats = g.maxAllowedSeats ?? hc.total;
    const attendingCivil = g.attendingCivil === false ? 'No' : 'Sí';
    const attendingParty = g.attendingParty === false ? 'No' : 'Sí';
    const membersList = Array.isArray(g.familyMembers) && g.familyMembers.length > 0
      ? g.familyMembers.join(' / ')
      : (g.companionNames || '');
    return [
      g.name || '',
      membersList,
      g.phone || '',
      g.status || 'Pendiente',
      g.priority || 'Media',
      g.relationGroup || 'General',
      attendingCivil,
      attendingParty,
      maxSeats,
      hc.adults,
      hc.children,
      Number(g.companions) || 0,
      g.menu || 'Tradicional',
      g.notes || '',
      table ? table.name : 'Sin Asignar',
      g.passCode || '',
    ].map(escapeCsvCell).join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
