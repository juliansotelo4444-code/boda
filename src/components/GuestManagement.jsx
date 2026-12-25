import React, { useState, useRef, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Move,
  Trash2,
  Edit2,
  CheckCircle,
  Clock,
  XCircle,
  Utensils,
  Download,
  QrCode,
  Calendar,
  LayoutGrid,
  Sparkles,
  AlertCircle,
  UserCheck,
  UserX,
  HelpCircle,
  CornerDownRight,
  ArrowRightLeft,
  X,
  Compass,
  Link2,
  Share2
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { exportGuestsToCsv } from '../utils/exportCsv';
import { QrPassModal } from './QrPassModal';
import { getWeddingMeta } from '../utils/weddingMeta';

export const GuestManagement = () => {
  const {
    data,
    addGuest,
    updateGuest,
    deleteGuest,
    assignGuestToTable,
    updateTablePosition,
    updateTable,
    deleteTable,
    addTable,
    emptyTable,
    autoArrangeTables
  } = useWedding();
  const toast = useToast();

  // Subpestañas: 'cards' (Organizador de Mesas) | 'floor' (Plano del Salón) | 'list' (Lista RSVP)
  const [activeSubTab, setActiveSubTab] = useState('cards');

  // Filtros de búsqueda en lista
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [eventFilter, setEventFilter] = useState('todos'); // 'todos' | 'civil' | 'party'
  const [menuFilter, setMenuFilter] = useState('todos');
  const [tableFilter, setTableFilter] = useState('todos'); // 'todos' | 'unassigned' | 'assigned'

  // Estados de modales
  const [isAddGuestModalOpen, setIsAddGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [qrGuest, setQrGuest] = useState(null);
  
  // Modal de Crear / Editar Mesa
  const [tableModal, setTableModal] = useState({
    isOpen: false,
    mode: 'create', // 'create' | 'edit'
    data: {
      id: '',
      name: '',
      capacity: 10,
      shape: 'round',
      category: 'General',
      color: '#6E1428',
      notes: ''
    }
  });

  // Mesa seleccionada en Plano Floorplan
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [tableCapacityError, setTableCapacityError] = useState(null);

  // Arrastre con Pointer Events para soporte táctil y mouse fluido
  const [draggingTableId, setDraggingTableId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  // Formulario nuevo invitado
  const [newGuestForm, setNewGuestForm] = useState({
    name: '',
    phone: '',
    maxAllowedSeats: 2,
    companions: 0,
    familyMembers: [],
    attendingCivil: true,
    attendingParty: true,
    status: 'Pendiente',
    menu: 'Tradicional',
    notes: '',
    tableId: ''
  });
  const [newMemberInput, setNewMemberInput] = useState('');
  const [editMemberInput, setEditMemberInput] = useState('');

  const parseMemberNames = (raw) =>
    String(raw || '')
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const openEditGuestModal = (guest) => {
    const members = Array.isArray(guest.familyMembers)
      ? guest.familyMembers.filter(Boolean)
      : parseMemberNames(guest.companionNames);
    setEditMemberInput('');
    setEditingGuest({
      ...guest,
      familyMembers: members,
    });
  };

  const handleAddNewMember = () => {
    const parsed = parseMemberNames(newMemberInput);
    if (parsed.length === 0) return;
    setNewGuestForm((prev) => {
      const nextMembers = [...(prev.familyMembers || []), ...parsed];
      const nextCompanions = Math.max(0, nextMembers.length - 1);
      const nextSeats = Math.max(nextMembers.length, Number(prev.maxAllowedSeats) || 1);
      return {
        ...prev,
        familyMembers: nextMembers,
        companions: nextCompanions,
        maxAllowedSeats: nextSeats,
      };
    });
    setNewMemberInput('');
  };

  const handleRemoveNewMember = (indexToRemove) => {
    setNewGuestForm((prev) => {
      const nextMembers = (prev.familyMembers || []).filter((_, idx) => idx !== indexToRemove);
      const nextCompanions = nextMembers.length > 0 ? Math.max(0, nextMembers.length - 1) : 0;
      const nextSeats = nextMembers.length > 0 ? nextMembers.length : Math.max(1, Number(prev.maxAllowedSeats) || 1);
      return {
        ...prev,
        familyMembers: nextMembers,
        companions: nextCompanions,
        maxAllowedSeats: nextSeats,
      };
    });
  };

  const handleAddEditMember = () => {
    const parsed = parseMemberNames(editMemberInput);
    if (parsed.length === 0) return;
    setEditingGuest((prev) => {
      if (!prev) return prev;
      const nextMembers = [...(prev.familyMembers || []), ...parsed];
      const nextCompanions = Math.max(0, nextMembers.length - 1);
      const nextSeats = Math.max(nextMembers.length, Number(prev.maxAllowedSeats) || 1);
      return {
        ...prev,
        familyMembers: nextMembers,
        companions: nextCompanions,
        maxAllowedSeats: nextSeats,
      };
    });
    setEditMemberInput('');
  };

  const handleRemoveEditMember = (indexToRemove) => {
    setEditingGuest((prev) => {
      if (!prev) return prev;
      const nextMembers = (prev.familyMembers || []).filter((_, idx) => idx !== indexToRemove);
      const nextCompanions = nextMembers.length > 0 ? Math.max(0, nextMembers.length - 1) : 0;
      const nextSeats = nextMembers.length > 0 ? nextMembers.length : Math.max(1, Number(prev.maxAllowedSeats) || 1);
      return {
        ...prev,
        familyMembers: nextMembers,
        companions: nextCompanions,
        maxAllowedSeats: nextSeats,
      };
    });
  };

  // Cálculos y estadísticas generales
  const guestsList = data.guests || [];
  const tablesList = data.tables || [];
  const meta = getWeddingMeta(data);
  const brideName = meta.bride;
  const groomName = meta.groom;

  const buildPersonalInviteUrl = (guest) => {
    const seats = guest.maxAllowedSeats ?? (1 + (Number(guest.companions) || 0));
    const params = new URLSearchParams();
    if (guest.name) params.set('invitado', guest.name);
    if (seats > 0) params.set('lugares', String(seats));
    if (guest.passCode) params.set('pase', guest.passCode);
    params.set('vista', 'publica');
    return `${window.location.origin}/?${params.toString()}`;
  };

  const handleCopyPersonalInvite = (guest) => {
    const url = buildPersonalInviteUrl(guest);
    navigator.clipboard?.writeText(url).catch(() => {});
    toast.success(`Link personalizado copiado para ${guest.name}`);
  };

  const handleWhatsAppPersonalInvite = (guest) => {
    const url = buildPersonalInviteUrl(guest);
    const seats = guest.maxAllowedSeats ?? (1 + (Number(guest.companions) || 0));
    const seatsTxt = seats === 1 ? '1 lugar reservado' : `${seats} lugares reservados`;
    const text = `¡Hola ${guest.name}! 💍 ${brideName} y ${groomName} te invitamos especialmente a nuestra boda (${seatsTxt}). Abrí tu invitación personalizada acá: ${url}`;
    const cleanPhone = (guest.phone || '').replace(/[^\d]/g, '');
    const waUrl = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const totalInvitedPeople = guestsList.reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);
  const confirmedGuests = guestsList.filter((g) => g.status === 'Confirmado');
  const totalConfirmedPeople = confirmedGuests.reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);
  
  const totalCivilPeople = guestsList
    .filter((g) => g.status === 'Confirmado' && g.attendingCivil !== false)
    .reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);

  const totalPartyPeople = guestsList
    .filter((g) => g.status === 'Confirmado' && g.attendingParty !== false)
    .reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);

  const totalCapacitySalon = tablesList.reduce((acc, t) => acc + (Number(t.capacity) || 0), 0);
  
  // Cálculo de ocupación por mesa
  const tableOccupancyMap = useMemo(() => {
    const map = {};
    tablesList.forEach(t => {
      map[t.id] = {
        totalSeated: 0,
        guests: []
      };
    });

    guestsList.forEach(g => {
      if (g.tableId && map[g.tableId]) {
        const count = 1 + (Number(g.companions) || 0);
        map[g.tableId].totalSeated += count;
        map[g.tableId].guests.push(g);
      }
    });

    return map;
  }, [tablesList, guestsList]);

  // Invitados sin mesa asignada (consideramos prioritarios los Confirmados y Pendientes)
  const unassignedGuests = useMemo(() => {
    return guestsList.filter(g => !g.tableId || !tablesList.some(t => t.id === g.tableId));
  }, [guestsList, tablesList]);

  const totalUnassignedPeople = unassignedGuests.reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);
  const totalSeatedPeople = totalInvitedPeople - totalUnassignedPeople;

  // Filtrado de la tabla Lista RSVP
  const filteredGuests = useMemo(() => {
    return guestsList.filter((g) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        (g.name || '').toLowerCase().includes(q) ||
        (Array.isArray(g.familyMembers) && g.familyMembers.some((m) => m.toLowerCase().includes(q))) ||
        (g.phone && g.phone.toLowerCase().includes(q)) ||
        (g.notes && g.notes.toLowerCase().includes(q)) ||
        (g.passCode && g.passCode.toLowerCase().includes(q));

      const matchesStatus = statusFilter === 'todos' || g.status === statusFilter;
      const matchesEvent =
        eventFilter === 'todos' ||
        (eventFilter === 'civil' && g.attendingCivil !== false) ||
        (eventFilter === 'party' && g.attendingParty !== false);
      const matchesMenu = menuFilter === 'todos' || (g.menu || 'Tradicional') === menuFilter;

      const hasTable = Boolean(g.tableId && tablesList.some(t => t.id === g.tableId));
      const matchesTable = 
        tableFilter === 'todos' ||
        (tableFilter === 'unassigned' && !hasTable) ||
        (tableFilter === 'assigned' && hasTable);

      return matchesSearch && matchesStatus && matchesEvent && matchesMenu && matchesTable;
    });
  }, [guestsList, searchTerm, statusFilter, eventFilter, menuFilter, tableFilter, tablesList]);

  // Manejo de puntero para arrastre de mesas en Canvas
  const handlePointerDownTable = (e, table) => {
    e.stopPropagation();
    setSelectedTableId(table.id);
    setDraggingTableId(table.id);
    
    if (e.target.setPointerCapture) {
      e.target.setPointerCapture(e.pointerId);
    }

    const canvasRect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    setDragOffset({
      x: e.clientX - canvasRect.left - (table.x || 100),
      y: e.clientY - canvasRect.top - (table.y || 100)
    });
  };

  const handlePointerMoveCanvas = (e) => {
    if (!draggingTableId || !canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const rawX = e.clientX - canvasRect.left - dragOffset.x;
    const rawY = e.clientY - canvasRect.top - dragOffset.y;

    const newX = Math.max(20, Math.min(canvasRect.width - 130, rawX));
    const newY = Math.max(20, Math.min(canvasRect.height - 130, rawY));

    updateTablePosition(draggingTableId, Math.round(newX), Math.round(newY));
  };

  const handlePointerUpCanvas = (e) => {
    if (draggingTableId) {
      if (e?.target?.releasePointerCapture && e.pointerId) {
        try {
          e.target.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      setDraggingTableId(null);
    }
  };

  // Manejador de cambio de capacidad rápida
  const handleTableCapacityChange = (tableId, newCapacity) => {
    if (newCapacity < 1) return;
    const res = updateTable(tableId, { capacity: Number(newCapacity) });
    if (!res.success) {
      setTableCapacityError(res.error);
      toast.error('Capacidad menor a los comensales ya sentados');
    } else {
      setTableCapacityError(null);
      toast.success('Capacidad de mesa actualizada');
    }
  };

  // Asignar invitado a mesa con chequeo de capacidad
  const handleAssignGuest = (guestId, targetTableId) => {
    if (!targetTableId) {
      assignGuestToTable(guestId, null);
      toast.info('Invitado quitado de la mesa');
      return;
    }

    const guest = guestsList.find(g => g.id === guestId);
    const table = tablesList.find(t => t.id === targetTableId);
    if (!guest || !table) return;

    const guestPax = 1 + (Number(guest.companions) || 0);
    const occ = tableOccupancyMap[targetTableId]?.totalSeated || 0;
    const currentTablePax = guest.tableId === targetTableId ? guestPax : 0;
    const newTotal = (occ - currentTablePax) + guestPax;

    if (newTotal > table.capacity) {
      const excess = newTotal - table.capacity;
      if (window.confirm(`⚠️ Advertencia: ${guest.name} (${guestPax} pax) supera la capacidad máxima de "${table.name}" por ${excess} lugar(es).\n\n¿Deseas acomodarlo igualmente en esta mesa?`)) {
        assignGuestToTable(guestId, targetTableId);
        toast.info(`Invitado ubicado en "${table.name}" (aviso de sobrecupo)`);
      }
    } else {
      assignGuestToTable(guestId, targetTableId);
      toast.success(`Invitado asignado a "${table.name}"`);
    }
  };

  // Guardar mesa (crear o editar)
  const handleSaveTableModal = (e) => {
    e.preventDefault();
    const { mode, data: form } = tableModal;
    const capacityNum = Number(form.capacity) || 10;

    if (mode === 'create') {
      const nextNum = tablesList.length + 1;
      addTable({
        name: form.name.trim() || `Mesa ${nextNum}`,
        capacity: capacityNum,
        shape: form.shape || 'round',
        category: form.category || 'General',
        color: form.color || '#6E1428',
        notes: form.notes || '',
        x: 100 + ((nextNum * 35) % 450),
        y: 100 + ((nextNum * 40) % 320)
      });
      toast.success(`Mesa "${form.name || `Mesa ${nextNum}`}" creada exitosamente`);
    } else {
      const res = updateTable(form.id, {
        name: form.name.trim(),
        capacity: capacityNum,
        shape: form.shape,
        category: form.category,
        color: form.color,
        notes: form.notes
      });

      if (!res.success) {
        toast.error(res.error || 'No se pudo actualizar la mesa');
        return;
      }
      toast.success('Datos de la mesa actualizados');
    }

    setTableModal({ ...tableModal, isOpen: false });
  };

  // Abrir modal de edición de mesa
  const openEditTableModal = (table) => {
    setTableModal({
      isOpen: true,
      mode: 'edit',
      data: {
        id: table.id,
        name: table.name || '',
        capacity: table.capacity || 10,
        shape: table.shape || 'round',
        category: table.category || 'General',
        color: table.color || '#6E1428',
        notes: table.notes || ''
      }
    });
  };

  // Abrir modal de creación de mesa
  const openCreateTableModal = () => {
    const nextNum = tablesList.length + 1;
    setTableModal({
      isOpen: true,
      mode: 'create',
      data: {
        id: '',
        name: `Mesa ${nextNum}`,
        capacity: 10,
        shape: 'round',
        category: 'General',
        color: '#6E1428',
        notes: ''
      }
    });
  };

  // Crear invitado
  const handleCreateGuest = (e) => {
    e.preventDefault();
    if (!newGuestForm.name.trim()) return;
    const pendingMembers = parseMemberNames(newMemberInput);
    const finalMembers = [...(newGuestForm.familyMembers || []), ...pendingMembers];
    const finalCompanions = finalMembers.length > 0
      ? Math.max(Number(newGuestForm.companions) || 0, finalMembers.length - 1)
      : (Number(newGuestForm.companions) || 0);
    const finalMaxSeats = Math.max(
      Number(newGuestForm.maxAllowedSeats) || 1,
      1 + finalCompanions,
      finalMembers.length
    );

    addGuest({
      ...newGuestForm,
      familyMembers: finalMembers,
      companionNames: finalMembers.join(', '),
      companions: finalCompanions,
      maxAllowedSeats: finalMaxSeats,
    });
    toast.success(`Invitado "${newGuestForm.name}" agregado con Pase QR`);
    setNewMemberInput('');
    setNewGuestForm({
      name: '',
      phone: '',
      maxAllowedSeats: 2,
      companions: 0,
      familyMembers: [],
      attendingCivil: true,
      attendingParty: true,
      status: 'Pendiente',
      menu: 'Tradicional',
      notes: '',
      tableId: ''
    });
    setIsAddGuestModalOpen(false);
  };

  const handleExportCsv = () => {
    if (filteredGuests.length === 0) {
      toast.info('No hay invitados visibles para exportar');
      return;
    }
    exportGuestsToCsv(filteredGuests, tablesList);
    toast.success(`Exportados ${filteredGuests.length} registros a CSV / Excel`);
  };

  // Mesa seleccionada en Canvas
  const selectedTable = tablesList.find((t) => t.id === selectedTableId);
  const seatedGuestsSelected = selectedTable ? (tableOccupancyMap[selectedTable.id]?.guests || []) : [];

  return (
    <div className="guests-module-container animate-fade-in">
      {/* BARRA SUPERIOR & RESUMEN DE MÉTRICAS */}
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">GESTIÓN NUPCIAL DE ESPACIOS &amp; RSVP</span>
          <h2 className="module-title font-serif">Mesas &amp; Lista de Invitados</h2>
          <p className="module-sub-desc">
            Organiza los comensales, distribuye el salón y genera pases de acceso digitales para el {meta.summary.dualProse}.
          </p>
        </div>

        {/* SELECTOR DE VISTAS (3 PESTAÑAS) */}
        <div className="subtabs-pill">
          <button
            type="button"
            className={`subtab-btn ${activeSubTab === 'cards' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('cards')}
            title="Acomodar comensales en tarjetas de mesa"
          >
            <LayoutGrid size={15} /> Organizador de Mesas
          </button>
          <button
            type="button"
            className={`subtab-btn ${activeSubTab === 'floor' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('floor')}
            title="Ver y mover mesas en el plano interactivo del salón"
          >
            <Move size={15} /> Plano del Salón
          </button>
          <button
            type="button"
            className={`subtab-btn ${activeSubTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('list')}
            title="Lista general de confirmaciones y pases QR"
          >
            <Users size={15} /> Lista RSVP ({guestsList.length})
          </button>
        </div>

        {/* ACCIONES GLOBALES */}
        <div className="module-top-actions">
          <button type="button" className="btn-secondary btn-sm" onClick={openCreateTableModal}>
            <Plus size={14} /> Nueva Mesa
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={() => setIsAddGuestModalOpen(true)}>
            <Plus size={14} /> Agregar Invitado
          </button>
          <button type="button" className="btn-outline-subtle btn-sm" onClick={handleExportCsv} title="Descargar planilla para catering">
            <Download size={14} /> Excel / CSV
          </button>
        </div>
      </div>

      {/* METRIC PILLS BANNER */}
      <div className="metrics-cards-grid">
        <div className="metric-card card-luxury">
          <div className="metric-icon-box">
            <Users size={18} color="var(--burgundy-700)" />
          </div>
          <div>
            <span className="metric-label">TOTAL CONFIRMADOS</span>
            <strong className="metric-val">{totalConfirmedPeople} pax</strong>
            <small className="metric-sub">{guestsList.length} invitaciones emitidas</small>
          </div>
        </div>

        <div className="metric-card card-luxury">
          <div className="metric-icon-box">
            <LayoutGrid size={18} color="var(--burgundy-700)" />
          </div>
          <div>
            <span className="metric-label">OCUPACIÓN DE MESAS</span>
            <strong className="metric-val">{totalSeatedPeople} / {totalCapacitySalon} pax</strong>
            <small className="metric-sub">
              {tablesList.length} mesas • {totalCapacitySalon - totalSeatedPeople} lugares libres
            </small>
          </div>
        </div>

        <div className="metric-card card-luxury">
          <div className="metric-icon-box">
            <AlertCircle size={18} color={totalUnassignedPeople > 0 ? '#B91C1C' : '#15803D'} />
          </div>
          <div>
            <span className="metric-label">SIN MESA ASIGNADA</span>
            <strong className="metric-val" style={{ color: totalUnassignedPeople > 0 ? '#B91C1C' : 'var(--text-primary)' }}>
              {totalUnassignedPeople} comensales
            </strong>
            <small className="metric-sub">{unassignedGuests.length} grupos por ubicar</small>
          </div>
        </div>

        <div className="metric-card card-luxury">
          <div className="metric-icon-box">
            <Calendar size={18} color="var(--burgundy-700)" />
          </div>
          <div>
            <span className="metric-label">ASISTENCIA DUAL</span>
            <strong className="metric-val">Civil: {totalCivilPeople} • Fiesta: {totalPartyPeople}</strong>
            <small className="metric-sub">{meta.summary.dualProse}</small>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* VISTA 1: ORGANIZADOR DE MESAS (SEATING CARDS & UNASSIGNED TRAY) */}
      {/* ============================================================== */}
      {activeSubTab === 'cards' && (
        <div className="seating-organizer-view">
          
          {/* BANDEJA DE INVITADOS SIN MESA ASIGNADA */}
          <div className="unassigned-tray-card card-luxury">
            <div className="unassigned-tray-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="unassigned-badge">{unassignedGuests.length}</span>
                <div>
                  <h3 className="font-serif unassigned-title">Invitados Pendientes de Ubicar</h3>
                  <p className="unassigned-subtitle">
                    {totalUnassignedPeople > 0 
                      ? `Hay ${totalUnassignedPeople} comensales que aún no tienen mesa asignada. Asígnalos fácilmente desde aquí:`
                      : '¡Excelente! Todos los invitados tienen mesa asignada en el salón.'}
                  </p>
                </div>
              </div>

              {tablesList.length > 0 && (
                <button 
                  type="button" 
                  className="btn-outline-subtle btn-sm"
                  onClick={openCreateTableModal}
                >
                  <Plus size={13} /> Añadir otra mesa
                </button>
              )}
            </div>

            {unassignedGuests.length > 0 && (
              <div className="unassigned-guests-grid">
                {unassignedGuests.map((guest) => {
                  const guestPax = 1 + (Number(guest.companions) || 0);
                  const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                  return (
                    <div key={guest.id} className="unassigned-guest-pill">
                      <div className="unassigned-guest-top">
                        <div className="unassigned-guest-info">
                          <strong className="guest-pill-name" title={guest.name}>{guest.name}</strong>
                          <div className="guest-pill-meta">
                            <span className="guest-pax-count">👥 {guestPax} {guestPax === 1 ? 'persona' : 'personas'}</span>
                            {guest.menu && guest.menu !== 'Tradicional' && (
                              <span className="guest-diet-mini">🍴 {guest.menu}</span>
                            )}
                            <span className={`guest-status-dot ${(guest.status || 'Pendiente').toLowerCase()}`}>
                              {guest.status || 'Pendiente'}
                            </span>
                          </div>
                        </div>

                        <div className="unassigned-card-actions">
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            style={{ width: '30px', height: '30px' }}
                            title="Editar familia e integrantes"
                            onClick={() => openEditGuestModal(guest)}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            style={{ width: '30px', height: '30px' }}
                            title="Ver Pase QR"
                            onClick={() => setQrGuest(guest)}
                          >
                            <QrCode size={13} />
                          </button>
                        </div>
                      </div>

                      {members.length > 0 && (
                        <div className="family-members-chips-inline">
                          {members.map((memberName, mIdx) => (
                            <span key={`${guest.id}-m-${mIdx}`} className="family-member-chip">
                              {memberName}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* SELECTOR RÁPIDO PARA ASIGNAR A MESA */}
                      <div className="quick-assign-control">
                        <select
                          className="quick-table-select"
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              handleAssignGuest(guest.id, e.target.value);
                            }
                          }}
                        >
                          <option value="" disabled>Ubicar en mesa...</option>
                          {tablesList.map((t) => {
                            const occ = tableOccupancyMap[t.id]?.totalSeated || 0;
                            const free = t.capacity - occ;
                            return (
                              <option key={t.id} value={t.id}>
                                {t.name} ({occ}/{t.capacity} pax • {free > 0 ? `${free} libres` : 'Llena'})
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* GRID DE MESAS DEL SALÓN */}
          <div className="tables-header-row">
            <div>
              <h3 className="font-serif tables-section-title">Distribución de Mesas ({tablesList.length})</h3>
              <p className="tables-section-desc">Gestiona los comensales sentados, mueve invitados o edita las capacidades máximas.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button 
                type="button" 
                className="btn-outline-subtle btn-sm"
                onClick={() => {
                  autoArrangeTables();
                  toast.success('Mesas reorganizadas simétricamente en el salón');
                }}
                title="Alinear mesas automáticamente en el plano"
              >
                <Compass size={14} /> Auto-alinear Salón
              </button>
              <button 
                type="button" 
                className="btn-primary btn-sm"
                onClick={openCreateTableModal}
              >
                <Plus size={14} /> Añadir Mesa
              </button>
            </div>
          </div>

          {tablesList.length === 0 ? (
            <div className="card-luxury no-tables-state">
              <LayoutGrid size={44} color="var(--gold-500)" style={{ margin: '0 auto 1rem auto' }} />
              <h3 className="font-serif">No hay mesas configuradas</h3>
              <p>Comienza agregando las mesas del banquete para sentar a tus familiares y amigos.</p>
              <button type="button" className="btn-primary" onClick={openCreateTableModal}>
                <Plus size={16} /> Crear Primera Mesa
              </button>
            </div>
          ) : (
            <div className="tables-cards-grid">
              {tablesList.map((table) => {
                const occupancy = tableOccupancyMap[table.id] || { totalSeated: 0, guests: [] };
                const seatedCount = occupancy.totalSeated;
                const capacity = table.capacity || 10;
                const percent = Math.min(100, Math.round((seatedCount / capacity) * 100));
                const availableSeats = Math.max(0, capacity - seatedCount);
                const isOver = seatedCount > capacity;

                return (
                  <div 
                    key={table.id} 
                    className="table-card card-luxury"
                    style={{ borderTop: `4px solid ${table.color || 'var(--burgundy-700)'}` }}
                  >
                    {/* CABECERA DE LA MESA */}
                    <div className="table-card-head">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.25rem' }}>
                          <span className="table-shape-pill">
                            {table.shape === 'round' && '⭕ Redonda'}
                            {table.shape === 'rectangular' && '▭ Rectangular'}
                            {table.shape === 'presidential' && '👑 Presidencial'}
                            {table.shape === 'square' && '◻️ Cuadrada'}
                          </span>
                          {table.category && table.category !== 'General' && (
                            <span className="table-cat-pill">{table.category}</span>
                          )}
                        </div>
                        <h4 className="table-card-name font-serif">{table.name}</h4>
                        {table.notes && <p className="table-notes-hint">📍 {table.notes}</p>}
                      </div>

                      <div className="table-head-actions">
                        <button
                          type="button"
                          className="btn-icon-subtle"
                          title="Editar nombre, capacidad o forma"
                          onClick={() => openEditTableModal(table)}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon-subtle danger"
                          title="Eliminar mesa"
                          onClick={() => {
                            if (window.confirm(`¿Eliminar la mesa "${table.name}"? Los invitados asignados volverán a estar sin mesa.`)) {
                              deleteTable(table.id);
                              toast.info('Mesa eliminada');
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* BARRA DE PROGRESO DE CAPACIDAD */}
                    <div className="capacity-progress-wrap">
                      <div className="capacity-labels">
                        <span className="capacity-count">
                          <strong>{seatedCount}</strong> / {capacity} asientos
                        </span>
                        <span className={`capacity-status ${isOver ? 'over' : availableSeats === 0 ? 'full' : 'free'}`}>
                          {isOver ? `⚠️ +${seatedCount - capacity} excedido` : availableSeats === 0 ? 'Mesa Completa' : `${availableSeats} disponibles`}
                        </span>
                      </div>
                      <div className="progress-bar-track">
                        <div 
                          className={`progress-bar-fill ${isOver ? 'bar-over' : percent >= 80 ? 'bar-full' : 'bar-normal'}`} 
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* LISTA DE COMENSALES SENTADOS */}
                    <div className="seated-guests-container">
                      <span className="seated-title">Comensales en esta mesa:</span>
                      {occupancy.guests.length === 0 ? (
                        <p className="no-guests-seated">Mesa libre. Asigna invitados desde la bandeja o con el selector de abajo.</p>
                      ) : (
                        <div className="seated-list-scroll">
                          {occupancy.guests.map((guest) => {
                            const comp = Number(guest.companions) || 0;
                            const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                            return (
                              <div key={guest.id} className="seated-guest-item">
                                <div className="seated-guest-details">
                                  <strong className="seated-guest-name" title={guest.name}>{guest.name}</strong>
                                  {members.length > 0 && (
                                    <span className="seated-members-line" title={members.join(', ')}>
                                      {members.join(' · ')}
                                    </span>
                                  )}
                                  <div className="seated-guest-tags">
                                    {comp > 0 && <span className="comp-badge">+{comp} comp.</span>}
                                    {guest.menu && guest.menu !== 'Tradicional' && (
                                      <span className="diet-badge">🍴 {guest.menu}</span>
                                    )}
                                  </div>
                                </div>

                                <div className="seated-guest-actions">
                                  {/* SELECTOR PARA MOVER A OTRA MESA */}
                                  <select
                                    className="move-guest-select"
                                    title="Mover a otra mesa"
                                    onChange={(e) => {
                                      if (e.target.value) {
                                        handleAssignGuest(guest.id, e.target.value === 'unseat' ? null : e.target.value);
                                        e.target.value = '';
                                      }
                                    }}
                                    defaultValue=""
                                  >
                                    <option value="" disabled>Mover...</option>
                                    <option value="unseat">✕ Quitar a Sin Mesa</option>
                                    {tablesList
                                      .filter((t) => t.id !== table.id)
                                      .map((t) => (
                                        <option key={t.id} value={t.id}>
                                          → {t.name}
                                        </option>
                                      ))}
                                  </select>

                                  <button
                                    type="button"
                                    className="btn-icon-subtle"
                                    style={{ width: '28px', height: '28px' }}
                                    title="Editar invitado e integrantes"
                                    onClick={() => openEditGuestModal(guest)}
                                  >
                                    <Edit2 size={12} />
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-icon-subtle"
                                    style={{ width: '28px', height: '28px' }}
                                    title="Ver Pase QR"
                                    onClick={() => setQrGuest(guest)}
                                  >
                                    <QrCode size={12} />
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-icon-subtle danger"
                                    style={{ width: '28px', height: '28px' }}
                                    title="Quitar de esta mesa"
                                    onClick={() => {
                                      assignGuestToTable(guest.id, null);
                                      toast.info(`${guest.name} quitado de la mesa`);
                                    }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* SELECTOR PARA ASIGNAR UN INVITADO A ESTA MESA */}
                    <div className="table-card-footer">
                      <select
                        className="assign-dropdown-card"
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAssignGuest(e.target.value, table.id);
                            e.target.value = '';
                          }
                        }}
                        defaultValue=""
                      >
                        <option value="" disabled>+ Sentar a un invitado aquí...</option>
                        {guestsList
                          .filter((g) => g.tableId !== table.id)
                          .map((g) => {
                            const isElsewhere = Boolean(g.tableId);
                            const currentTableName = isElsewhere ? tablesList.find(t => t.id === g.tableId)?.name : 'Sin mesa';
                            return (
                              <option key={g.id} value={g.id}>
                                {g.name} ({1 + (Number(g.companions) || 0)} pax) • {isElsewhere ? `en ${currentTableName}` : 'Sin mesa'}
                              </option>
                            );
                          })}
                      </select>

                      {occupancy.guests.length > 0 && (
                        <button
                          type="button"
                          className="btn-empty-table"
                          title="Vaciar mesa y enviar todos a Sin Mesa"
                          onClick={() => {
                            if (window.confirm(`¿Vaciar la mesa "${table.name}"? Los ${occupancy.guests.length} invitados pasarán a no tener mesa asignada.`)) {
                              emptyTable(table.id);
                              toast.info(`Mesa "${table.name}" vaciada`);
                            }
                          }}
                        >
                          Vaciar mesa
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* VISTA 2: PLANO INTERACTIVO 2D (POINTER EVENTS & CANVAS MEJORADO) */}
      {/* ============================================================== */}
      {activeSubTab === 'floor' && (
        <div className="floorplan-layout">
          <div className="floorplan-main">
            <div className="floorplan-toolbar">
              <span className="floorplan-hint">
                💡 <strong>Salón {meta.party.parts.shortDate} ({meta.party.venue}):</strong> Arrastra cualquier mesa con mouse o pantalla táctil para diagramar los espacios o selecciónala para editarla.
              </span>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn-outline-subtle btn-sm"
                  onClick={() => {
                    autoArrangeTables();
                    toast.success('Mesas alineadas simétricamente en el salón');
                  }}
                >
                  <Compass size={13} /> Centrar Mesas
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={openCreateTableModal}
                >
                  <Plus size={13} /> Añadir Mesa
                </button>
              </div>
            </div>

            {/* CANVAS INTERACTIVO CON POINTER CAPTURE */}
            <div
              className="floor-canvas"
              ref={canvasRef}
              onPointerMove={handlePointerMoveCanvas}
              onPointerUp={handlePointerUpCanvas}
              onPointerCancel={handlePointerUpCanvas}
              style={{ touchAction: 'none' }}
            >
              {/* ESCENARIO / CABINA DJ */}
              <div className="dj-booth-marker">
                <span>🎧 ESCENARIO &amp; CABINA DJ</span>
              </div>

              {/* PISTA DE BAILE CENTRAL */}
              <div className="dance-floor-marker">
                <span className="dance-title">✨ PISTA DE BAILE ✨</span>
                <span className="dance-sub font-display">
                  <em>{data.couple?.bride || 'Yanet'} &amp; {data.couple?.groom || 'Julián'}</em>
                </span>
              </div>

              {/* MESAS RENDERIZADAS */}
              {tablesList.map((table) => {
                const isSelected = selectedTableId === table.id;
                const occ = tableOccupancyMap[table.id]?.totalSeated || 0;
                const isFull = occ >= table.capacity;

                return (
                  <div
                    key={table.id}
                    className={`table-visual-node ${table.shape || 'round'} ${isSelected ? 'selected' : ''} ${isFull ? 'full' : ''}`}
                    style={{
                      transform: `translate(${table.x || 100}px, ${table.y || 100}px)`,
                      borderColor: table.color || 'var(--burgundy-700)'
                    }}
                    onPointerDown={(e) => handlePointerDownTable(e, table)}
                  >
                    <div className="table-center-content">
                      <span className="table-visual-name">{table.name}</span>
                      <span className="table-visual-capacity">
                        {occ} / {table.capacity} pax
                      </span>
                    </div>

                    <div className="chairs-indicator">
                      {Array.from({ length: Math.min(table.capacity, 12) }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`chair-dot ${idx < occ ? 'occupied' : 'empty'}`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PANEL LATERAL DE MESA SELECCIONADA EN PLANO */}
          <div className="floorplan-sidebar card-luxury">
            {selectedTable ? (
              <div className="table-details-panel">
                <div className="panel-title-wrap">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <span className="badge-burgundy badge">
                      {selectedTable.shape?.toUpperCase() || 'REDONDA'}
                    </span>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn-icon-subtle"
                        title="Editar detalles completos"
                        onClick={() => openEditTableModal(selectedTable)}
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-subtle danger"
                        title="Eliminar mesa"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar la mesa "${selectedTable.name}"? Los comensales pasarán a estar sin mesa.`)) {
                            deleteTable(selectedTable.id);
                            setSelectedTableId(null);
                            toast.info('Mesa eliminada del salón');
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '0.8rem' }}>
                    <label className="field-micro-label">NOMBRE DE LA MESA:</label>
                    <input
                      type="text"
                      className="input-luxury"
                      value={selectedTable.name}
                      onChange={(e) => updateTable(selectedTable.id, { name: e.target.value })}
                      style={{ fontSize: '0.96rem', fontWeight: 700, padding: '0.45rem 0.65rem', color: 'var(--burgundy-800)' }}
                    />
                  </div>

                  {/* CONTROL DE CAPACIDAD (+ / -) */}
                  <div className="capacity-control-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span className="capacity-label-bold">CAPACIDAD MÁXIMA</span>
                        <span className="capacity-seated-hint">
                          Sentados: <strong>{tableOccupancyMap[selectedTable.id]?.totalSeated || 0} pax</strong>
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn-step-count"
                          onClick={() => handleTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) - 1)}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          className="input-step-count"
                          value={selectedTable.capacity || 10}
                          onChange={(e) => handleTableCapacityChange(selectedTable.id, Number(e.target.value))}
                          min="1"
                          max="35"
                        />
                        <button
                          type="button"
                          className="btn-step-count"
                          onClick={() => handleTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {tableCapacityError && (
                      <div className="capacity-error-callout">
                        ⚠️ {tableCapacityError}
                      </div>
                    )}
                  </div>
                </div>

                {/* LISTA DE COMENSALES EN LA MESA */}
                <div className="seated-guests-list">
                  <span className="section-label">Invitados sentados en esta mesa:</span>
                  {seatedGuestsSelected.length === 0 ? (
                    <p className="no-seated-notice">No hay comensales ubicados aún.</p>
                  ) : (
                    seatedGuestsSelected.map((guest) => {
                      const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                      return (
                        <div key={guest.id} className="seated-guest-row">
                          <div className="guest-row-info">
                            <strong>{guest.name}</strong>
                            {members.length > 0 && (
                              <div className="seated-members-line">{members.join(' · ')}</div>
                            )}
                            {guest.companions > 0 && <span className="comp-tag">+{guest.companions} </span>}
                            <span className="guest-menu-tag">🍴 {guest.menu}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              title="Ver Pase QR"
                              onClick={() => setQrGuest(guest)}
                            >
                              <QrCode size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              title="Editar invitado"
                              onClick={() => openEditGuestModal(guest)}
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle danger"
                              title="Quitar de esta mesa"
                              onClick={() => handleAssignGuest(guest.id, null)}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* ASIGNAR OTRO INVITADO A ESTA MESA */}
                <div className="assign-more-wrap">
                  <span className="section-label">Asignar otro invitado aquí:</span>
                  <select
                    className="select-custom"
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAssignGuest(e.target.value, selectedTable.id);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>Seleccionar invitado...</option>
                    {guestsList
                      .filter((g) => g.tableId !== selectedTable.id)
                      .map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({1 + (Number(g.companions) || 0)} pax) • {g.tableId ? `Mover de ${tablesList.find((t) => t.id === g.tableId)?.name || 'otra'}` : 'Sin mesa'}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="no-table-selected">
                <div className="select-table-icon">🪑</div>
                <h4>Ninguna mesa seleccionada</h4>
                <p>Haz clic en cualquiera de las mesas del plano para editar su capacidad, forma y comensales en vivo.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VISTA 3: LISTA GENERAL RSVP & PASES CON FILTROS AVANZADOS */}
      {/* ============================================================== */}
      {activeSubTab === 'list' && (
        <div className="guest-list-layout">
          <div className="filters-bar card-luxury">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar por familia, integrante, nota o código QR..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-search"
              />
            </div>

            <div className="status-filter-pills" style={{ flexWrap: 'wrap' }}>
              {['todos', 'Confirmado', 'Pendiente', 'Rechazado'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`pill-filter ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'todos' ? 'Todos' : st}
                </button>
              ))}
            </div>

            <div className="secondary-filters-row">
              <select
                className="table-mini-select"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                aria-label="Filtrar por evento"
              >
                <option value="todos">Todos los eventos</option>
                <option value="civil">Asiste Civil ({meta.civil.parts.shortDate})</option>
                <option value="party">Asiste Fiesta ({meta.party.parts.shortDate})</option>
              </select>

              <select
                className="table-mini-select"
                value={menuFilter}
                onChange={(e) => setMenuFilter(e.target.value)}
                aria-label="Filtrar por dieta"
              >
                <option value="todos">Todas las dietas</option>
                <option value="Tradicional">Tradicional</option>
                <option value="Vegetariano">Vegetariano</option>
                <option value="Vegano">Vegano</option>
                <option value="Celíaco">Celíaco / Sin TACC</option>
                <option value="Menú Infantil">Menú Infantil</option>
              </select>

              <select
                className="table-mini-select"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                aria-label="Filtrar por estado de mesa"
              >
                <option value="todos">Todas las mesas</option>
                <option value="unassigned">⚠️ Solo Sin Mesa Asignada</option>
                <option value="assigned">✓ Solo Con Mesa Asignada</option>
              </select>
            </div>
          </div>

          <div className="card-luxury table-wrapper">
            <table className="guests-table">
              <thead>
                <tr>
                  <th>Invitado / Familia</th>
                  <th>Eventos</th>
                  <th>Lugares</th>
                  <th>Estado RSVP</th>
                  <th>Menú / Dieta</th>
                  <th>Mesa Asignada</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-empty-row">
                      <Users size={38} color="var(--gold-500)" style={{ margin: '0 auto 0.8rem auto', display: 'block' }} />
                      <strong className="empty-title">No se encontraron invitados con estos filtros</strong>
                      <p className="empty-sub">Prueba modificando los filtros o agrega un nuevo invitado.</p>
                      <button type="button" className="btn-primary btn-sm" onClick={() => setIsAddGuestModalOpen(true)}>
                        <Plus size={14} /> Agregar Invitado
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest) => {
                    const maxSeats = guest.maxAllowedSeats ?? (1 + (Number(guest.companions) || 0));
                    return (
                      <tr key={guest.id}>
                        <td>
                          <div className="guest-name-cell">
                            <strong>{guest.name}</strong>
                            {Array.isArray(guest.familyMembers) && guest.familyMembers.length > 0 && (
                              <div className="family-members-chips-inline" style={{ marginTop: '0.3rem', marginBottom: '0.2rem' }}>
                                {guest.familyMembers.map((memberName, mIdx) => (
                                  <span key={`${guest.id}-tbl-m-${mIdx}`} className="family-member-chip">
                                    {memberName}
                                  </span>
                                ))}
                              </div>
                            )}
                            <span className="guest-pass-code">{guest.passCode || 'JY-PASS'}</span>
                            {guest.notes && <span className="guest-note-hint"> • 💬 {guest.notes}</span>}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                            {guest.attendingCivil !== false && (
                              <span className="badge badge-burgundy" style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                                Civil {meta.civil.parts.slashDate}
                              </span>
                            )}
                            {guest.attendingParty !== false && (
                              <span className="badge badge-gold" style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                                Fiesta {meta.party.parts.slashDate}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <strong>{1 + (Number(guest.companions) || 0)}</strong>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}> / {maxSeats} cupos</span>
                        </td>
                        <td>
                          <span className={`status-badge-pill ${(guest.status || 'Pendiente').toLowerCase()}`}>
                            {guest.status === 'Confirmado' && <CheckCircle size={12} />}
                            {guest.status === 'Pendiente' && <Clock size={12} />}
                            {guest.status === 'Rechazado' && <XCircle size={12} />}
                            {guest.status}
                          </span>
                        </td>
                        <td>
                          <span className="menu-choice-tag">
                            <Utensils size={13} /> {guest.menu}
                          </span>
                        </td>
                        <td>
                          <select
                            className="table-mini-select"
                            value={guest.tableId || ''}
                            onChange={(e) => handleAssignGuest(guest.id, e.target.value || null)}
                          >
                            <option value="">(Sin Asignar)</option>
                            {tablesList.map((t) => {
                              const occ = tableOccupancyMap[t.id]?.totalSeated || 0;
                              const free = t.capacity - occ;
                              return (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({free > 0 ? `${free} libres` : 'Llena'})
                                </option>
                              );
                            })}
                          </select>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              title={`Copiar link personalizado para ${guest.name}`}
                              onClick={() => handleCopyPersonalInvite(guest)}
                            >
                              <Link2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              style={{ color: '#15803D', borderColor: 'rgba(21, 128, 61, 0.28)' }}
                              title={`Enviar invitación personalizada por WhatsApp a ${guest.name}`}
                              onClick={() => handleWhatsAppPersonalInvite(guest)}
                            >
                              <Share2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              title="Ver Pase Digital QR"
                              onClick={() => setQrGuest(guest)}
                            >
                              <QrCode size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle"
                              title="Editar invitado e integrantes"
                              onClick={() => openEditGuestModal(guest)}
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle danger"
                              title="Eliminar invitado"
                              onClick={() => {
                                if (window.confirm(`¿Estás seguro de eliminar a "${guest.name}" de la lista?`)) {
                                  deleteGuest(guest.id);
                                  toast.info('Invitado eliminado');
                                }
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 1: CREAR O EDITAR MESA */}
      {/* ============================================================== */}
      {tableModal.isOpen && (
        <div className="modal-backdrop-luxury animate-fade-in" onClick={() => setTableModal({ ...tableModal, isOpen: false })}>
          <div className="modal-card-luxury table-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-luxury">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <LayoutGrid size={20} color="var(--burgundy-700)" />
                <h3 className="font-serif">
                  {tableModal.mode === 'create' ? 'Añadir Nueva Mesa al Salón' : 'Editar Datos de la Mesa'}
                </h3>
              </div>
              <button 
                type="button" 
                className="btn-close-modal" 
                onClick={() => setTableModal({ ...tableModal, isOpen: false })}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTableModal} className="modal-body-luxury">
              <div className="form-group">
                <label>Nombre de la Mesa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Mesa 1 - Familia Novio"
                  value={tableModal.data.name}
                  onChange={(e) => setTableModal({
                    ...tableModal,
                    data: { ...tableModal.data, name: e.target.value }
                  })}
                  autoFocus
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Capacidad Máxima (Pax) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="40"
                    value={tableModal.data.capacity}
                    onChange={(e) => setTableModal({
                      ...tableModal,
                      data: { ...tableModal.data, capacity: parseInt(e.target.value, 10) || 1 }
                    })}
                  />
                </div>

                <div className="form-group">
                  <label>Forma de la Mesa</label>
                  <select
                    value={tableModal.data.shape}
                    onChange={(e) => setTableModal({
                      ...tableModal,
                      data: { ...tableModal.data, shape: e.target.value }
                    })}
                  >
                    <option value="round">⭕ Redonda Clásica</option>
                    <option value="rectangular">▭ Rectangular / Imperial</option>
                    <option value="presidential">👑 Presidencial / Nupcial</option>
                    <option value="square">◻️ Cuadrada</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Categoría / Grupo</label>
                  <select
                    value={tableModal.data.category}
                    onChange={(e) => setTableModal({
                      ...tableModal,
                      data: { ...tableModal.data, category: e.target.value }
                    })}
                  >
                    <option value="General">General</option>
                    <option value="Familia Julián">Familia Julián</option>
                    <option value="Familia Yanet">Familia Yanet</option>
                    <option value="Amigos de la Vida">Amigos de la Vida</option>
                    <option value="Compañeros de Trabajo">Compañeros de Trabajo</option>
                    <option value="Testigos & Padrinos">Testigos &amp; Padrinos</option>
                    <option value="Mesa Nupcial">Mesa Nupcial</option>
                    <option value="Mesa de Niños">Mesa de Niños</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Color Distintivo</label>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem' }}>
                    {[
                      { hex: '#6E1428', label: 'Borgoña' },
                      { hex: '#C4A062', label: 'Oro' },
                      { hex: '#1E3A8A', label: 'Marino' },
                      { hex: '#065F46', label: 'Bosque' },
                      { hex: '#7C3AED', label: 'Lavanda' },
                      { hex: '#9A3412', label: 'Cobre' }
                    ].map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        onClick={() => setTableModal({
                          ...tableModal,
                          data: { ...tableModal.data, color: col.hex }
                        })}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: col.hex,
                          border: tableModal.data.color === col.hex ? '3px solid #FFF' : '1px solid rgba(0,0,0,0.1)',
                          boxShadow: tableModal.data.color === col.hex ? '0 0 0 2px var(--burgundy-700)' : 'none',
                          cursor: 'pointer'
                        }}
                        title={col.label}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Notas de Ubicación o Sonido</label>
                <input
                  type="text"
                  placeholder="Ej. Cerca de la pista, alejada de los bafles..."
                  value={tableModal.data.notes}
                  onChange={(e) => setTableModal({
                    ...tableModal,
                    data: { ...tableModal.data, notes: e.target.value }
                  })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn-outline-subtle"
                  onClick={() => setTableModal({ ...tableModal, isOpen: false })}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {tableModal.mode === 'create' ? 'Crear Mesa' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: AÑADIR NUEVO INVITADO */}
      {/* ============================================================== */}
      {isAddGuestModalOpen && (
        <div className="modal-backdrop-luxury animate-fade-in" onClick={() => setIsAddGuestModalOpen(false)}>
          <div className="modal-card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-luxury">
              <h3 className="font-serif">Añadir Nuevo Invitado</h3>
              <button type="button" className="btn-close-modal" onClick={() => setIsAddGuestModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateGuest} className="modal-body-luxury">
              <div className="form-group">
                <label>Nombre y Apellido / Familia *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Familia Rodríguez o Tío Roberto"
                  value={newGuestForm.name}
                  onChange={(e) => setNewGuestForm({ ...newGuestForm, name: e.target.value })}
                  autoFocus
                />
              </div>

              {/* INTEGRANTES DE LA FAMILIA / GRUPO */}
              <div className="family-members-builder">
                <div className="family-builder-head">
                  <label style={{ margin: 0 }}>Integrantes de la Familia / Grupo (opcional)</label>
                  <span className="family-count-pill">
                    {(newGuestForm.familyMembers || []).length} {(newGuestForm.familyMembers || []).length === 1 ? 'integrante' : 'integrantes'}
                  </span>
                </div>
                <p className="family-builder-hint">
                  Agregá el nombre de cada miembro (podés ingresar varios separados por coma). Los cupos se actualizan automáticamente.
                </p>
                <div className="family-member-input-row">
                  <input
                    type="text"
                    placeholder="Ej. Carlos Rossi, Laura Rossi, Mateo..."
                    value={newMemberInput}
                    onChange={(e) => setNewMemberInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddNewMember();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary btn-sm family-add-btn"
                    onClick={handleAddNewMember}
                  >
                    <Plus size={14} /> Agregar
                  </button>
                </div>

                {(newGuestForm.familyMembers || []).length > 0 && (
                  <div className="family-members-list">
                    {newGuestForm.familyMembers.map((memberName, idx) => (
                      <span key={`new-m-${idx}`} className="family-member-tag-editable">
                        <span className="member-index-num">{idx + 1}.</span>
                        <span>{memberName}</span>
                        <button
                          type="button"
                          className="member-remove-btn"
                          onClick={() => handleRemoveNewMember(idx)}
                          title={`Quitar a ${memberName}`}
                          aria-label={`Quitar a ${memberName}`}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Teléfono (WhatsApp)</label>
                  <input
                    type="text"
                    placeholder="+54 9 11 ..."
                    value={newGuestForm.phone}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Cupos Reservados</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={newGuestForm.maxAllowedSeats}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, maxAllowedSeats: parseInt(e.target.value, 10) || 1 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Acompañantes Confirmados</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newGuestForm.companions}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, companions: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Estado RSVP</label>
                  <select
                    value={newGuestForm.status}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, status: e.target.value })}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Confirmado">Confirmado</option>
                    <option value="Rechazado">Rechazado</option>
                  </select>
                </div>
              </div>

              {/* ASISTENCIA DUAL */}
              <div className="events-check-box">
                <label className="checkbox-custom-label">
                  <input
                    type="checkbox"
                    checked={newGuestForm.attendingCivil}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, attendingCivil: e.target.checked })}
                  />
                  <span>Civil ({meta.civil.parts.shortDate}, {meta.civil.time})</span>
                </label>
                <label className="checkbox-custom-label">
                  <input
                    type="checkbox"
                    checked={newGuestForm.attendingParty}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, attendingParty: e.target.checked })}
                  />
                  <span>Fiesta ({meta.party.parts.shortDate}, {meta.party.time})</span>
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Preferencia de Menú</label>
                  <select
                    value={newGuestForm.menu}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, menu: e.target.value })}
                  >
                    <option value="Tradicional">Tradicional</option>
                    <option value="Vegetariano">Vegetariano</option>
                    <option value="Vegano">Vegano</option>
                    <option value="Celíaco">Celíaco / Sin TACC</option>
                    <option value="Menú Infantil">Menú Infantil</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Mesa de Recepción</label>
                  <select
                    value={newGuestForm.tableId}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, tableId: e.target.value })}
                  >
                    <option value="">(Sin asignar por ahora)</option>
                    {tablesList.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Notas / Restricciones Alimentarias</label>
                <input
                  type="text"
                  placeholder="Alergia a mariscos, padrino, amigos facultad..."
                  value={newGuestForm.notes}
                  onChange={(e) => setNewGuestForm({ ...newGuestForm, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-outline-subtle" onClick={() => setIsAddGuestModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Guardar Invitado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 3: EDITAR INVITADO EXISTENTE */}
      {/* ============================================================== */}
      {editingGuest && (
        <div className="modal-backdrop-luxury animate-fade-in" onClick={() => setEditingGuest(null)}>
          <div className="modal-card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-luxury">
              <h3 className="font-serif">Editar Invitado</h3>
              <button type="button" className="btn-close-modal" onClick={() => setEditingGuest(null)}>
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const pendingMembers = parseMemberNames(editMemberInput);
                const finalMembers = [...(editingGuest.familyMembers || []), ...pendingMembers];
                const finalCompanions = finalMembers.length > 0
                  ? Math.max(parseInt(editingGuest.companions, 10) || 0, finalMembers.length - 1)
                  : (parseInt(editingGuest.companions, 10) || 0);
                const finalMaxSeats = Math.max(
                  parseInt(editingGuest.maxAllowedSeats, 10) || 1,
                  1 + finalCompanions,
                  finalMembers.length
                );

                updateGuest(editingGuest.id, {
                  name: editingGuest.name,
                  phone: editingGuest.phone,
                  familyMembers: finalMembers,
                  companionNames: finalMembers.join(', '),
                  maxAllowedSeats: finalMaxSeats,
                  companions: finalCompanions,
                  attendingCivil: editingGuest.attendingCivil !== false,
                  attendingParty: editingGuest.attendingParty !== false,
                  status: editingGuest.status,
                  menu: editingGuest.menu,
                  notes: editingGuest.notes,
                  tableId: editingGuest.tableId || null
                });
                setEditMemberInput('');
                toast.success('Datos del invitado actualizados');
                setEditingGuest(null);
              }}
              className="modal-body-luxury"
            >
              <div className="form-group">
                <label>Nombre y Apellido / Familia *</label>
                <input
                  type="text"
                  required
                  value={editingGuest.name}
                  onChange={(e) => setEditingGuest({ ...editingGuest, name: e.target.value })}
                />
              </div>

              {/* INTEGRANTES DE LA FAMILIA / GRUPO */}
              <div className="family-members-builder">
                <div className="family-builder-head">
                  <label style={{ margin: 0 }}>Integrantes de la Familia / Grupo</label>
                  <span className="family-count-pill">
                    {(editingGuest.familyMembers || []).length} {(editingGuest.familyMembers || []).length === 1 ? 'integrante' : 'integrantes'}
                  </span>
                </div>
                <p className="family-builder-hint">
                  Agregá o quitá el nombre de cada miembro de esta familia (podés escribir varios separados por coma).
                </p>
                <div className="family-member-input-row">
                  <input
                    type="text"
                    placeholder="Ej. Carlos Rossi, Laura Rossi..."
                    value={editMemberInput}
                    onChange={(e) => setEditMemberInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddEditMember();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary btn-sm family-add-btn"
                    onClick={handleAddEditMember}
                  >
                    <Plus size={14} /> Agregar
                  </button>
                </div>

                {(editingGuest.familyMembers || []).length > 0 && (
                  <div className="family-members-list">
                    {editingGuest.familyMembers.map((memberName, idx) => (
                      <span key={`edit-m-${idx}`} className="family-member-tag-editable">
                        <span className="member-index-num">{idx + 1}.</span>
                        <span>{memberName}</span>
                        <button
                          type="button"
                          className="member-remove-btn"
                          onClick={() => handleRemoveEditMember(idx)}
                          title={`Quitar a ${memberName}`}
                          aria-label={`Quitar a ${memberName}`}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Teléfono (WhatsApp)</label>
                  <input
                    type="text"
                    value={editingGuest.phone || ''}
                    onChange={(e) => setEditingGuest({ ...editingGuest, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Cupos Reservados</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={editingGuest.maxAllowedSeats ?? (1 + (Number(editingGuest.companions) || 0))}
                    onChange={(e) => setEditingGuest({ ...editingGuest, maxAllowedSeats: parseInt(e.target.value, 10) || 1 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Acompañantes adicionales</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={editingGuest.companions ?? 0}
                    onChange={(e) => setEditingGuest({ ...editingGuest, companions: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Estado RSVP</label>
                  <select
                    value={editingGuest.status}
                    onChange={(e) => setEditingGuest({ ...editingGuest, status: e.target.value })}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Confirmado">Confirmado</option>
                    <option value="Rechazado">Rechazado</option>
                  </select>
                </div>
              </div>

              <div className="events-check-box">
                <label className="checkbox-custom-label">
                  <input
                    type="checkbox"
                    checked={editingGuest.attendingCivil !== false}
                    onChange={(e) => setEditingGuest({ ...editingGuest, attendingCivil: e.target.checked })}
                  />
                  <span>Civil ({meta.civil.parts.shortDate})</span>
                </label>
                <label className="checkbox-custom-label">
                  <input
                    type="checkbox"
                    checked={editingGuest.attendingParty !== false}
                    onChange={(e) => setEditingGuest({ ...editingGuest, attendingParty: e.target.checked })}
                  />
                  <span>Fiesta ({meta.party.parts.shortDate})</span>
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Preferencia de Menú</label>
                  <select
                    value={editingGuest.menu || 'Tradicional'}
                    onChange={(e) => setEditingGuest({ ...editingGuest, menu: e.target.value })}
                  >
                    <option value="Tradicional">Tradicional</option>
                    <option value="Vegetariano">Vegetariano</option>
                    <option value="Vegano">Vegano</option>
                    <option value="Celíaco">Celíaco / Sin TACC</option>
                    <option value="Menú Infantil">Menú Infantil</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Mesa Asignada</label>
                  <select
                    value={editingGuest.tableId || ''}
                    onChange={(e) => setEditingGuest({ ...editingGuest, tableId: e.target.value || null })}
                  >
                    <option value="">(Sin asignar)</option>
                    {tablesList.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Notas / Restricciones</label>
                <input
                  type="text"
                  value={editingGuest.notes || ''}
                  onChange={(e) => setEditingGuest({ ...editingGuest, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-outline-subtle" onClick={() => setEditingGuest(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Actualizar Invitado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 4: PASE DIGITAL QR */}
      {/* ============================================================== */}
      {qrGuest && (
        <QrPassModal
          guest={qrGuest}
          onClose={() => setQrGuest(null)}
        />
      )}

      <style>{`
        .guests-module-container {
          max-width: 1380px;
          width: 100%;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
          box-sizing: border-box;
        }

        .module-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.25rem;
          margin-bottom: 1.6rem;
          flex-wrap: wrap;
        }

        .module-kicker {
          font-size: 0.72rem;
          letter-spacing: 0.18em;
          color: var(--burgundy-700);
          font-weight: 700;
          display: block;
          margin-bottom: 0.25rem;
        }

        .module-title {
          font-size: clamp(1.6rem, 3vw, 2rem);
          color: var(--burgundy-900);
          margin: 0;
          line-height: 1.2;
        }

        .module-sub-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.35rem;
        }

        .module-top-actions {
          display: flex;
          gap: 0.6rem;
          flex-wrap: wrap;
          align-items: center;
        }

        /* METRICS BANNER */
        .metrics-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          padding: 1.1rem 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.9rem;
          min-width: 0;
        }

        .metric-card > div:last-child {
          min-width: 0;
          flex: 1;
        }

        .metric-icon-box {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-md);
          background: var(--burgundy-50);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .metric-label {
          display: block;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .metric-val {
          display: block;
          font-size: 1.22rem;
          color: var(--burgundy-900);
          font-family: var(--font-serif);
          line-height: 1.2;
          margin: 0.15rem 0;
        }

        .metric-sub {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        /* VISTA 1: ORGANIZADOR DE MESAS */
        .seating-organizer-view {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        /* BANDEJA SIN MESA */
        .unassigned-tray-card {
          padding: 1.5rem 1.65rem;
          background: linear-gradient(180deg, #FFFFFF 0%, #FDFBF8 100%);
          border: 1px solid var(--border-gold-subtle);
        }

        .unassigned-tray-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.2rem;
          flex-wrap: wrap;
          gap: 0.8rem;
        }

        .unassigned-badge {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: var(--burgundy-700);
          color: #FFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(110, 20, 40, 0.2);
        }

        .unassigned-title {
          font-size: 1.35rem;
          color: var(--burgundy-900);
          margin: 0;
        }

        .unassigned-subtitle {
          font-size: 0.84rem;
          color: var(--text-secondary);
          margin-top: 0.2rem;
        }

        .unassigned-guests-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
          gap: 0.95rem;
        }

        .unassigned-guest-pill {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          padding: 0.95rem 1.05rem;
          background: #FFF;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          box-shadow: 0 3px 10px rgba(91, 19, 34, 0.04);
          gap: 0.65rem;
          min-width: 0;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .unassigned-guest-pill:hover {
          border-color: var(--border-gold-bright);
          box-shadow: 0 6px 18px rgba(91, 19, 34, 0.08);
        }

        .unassigned-guest-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.6rem;
        }

        .unassigned-guest-info {
          flex: 1;
          min-width: 0;
        }

        .unassigned-card-actions {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          flex-shrink: 0;
        }

        .guest-pill-name {
          display: block;
          font-size: 0.94rem;
          font-weight: 700;
          color: var(--burgundy-900);
          line-height: 1.3;
          word-break: break-word;
        }

        .guest-pill-meta {
          display: flex;
          align-items: center;
          gap: 0.42rem;
          margin-top: 0.3rem;
          font-size: 0.74rem;
          color: var(--text-muted);
          flex-wrap: wrap;
        }

        .guest-pax-count {
          font-weight: 600;
          color: var(--burgundy-800);
        }

        .guest-diet-mini {
          background: var(--champagne-100);
          color: var(--burgundy-900);
          padding: 0.12rem 0.42rem;
          border-radius: 999px;
          font-size: 0.69rem;
        }

        .guest-status-dot {
          font-size: 0.69rem;
          padding: 0.12rem 0.46rem;
          border-radius: 999px;
          font-weight: 600;
        }
        .guest-status-dot.confirmado { background: #ECFDF5; color: #047857; }
        .guest-status-dot.pendiente { background: #FFFBEB; color: #B45309; }
        .guest-status-dot.rechazado { background: #FEF2F2; color: #B91C1C; }

        /* CHIPS DE INTEGRANTES DE FAMILIA */
        .family-members-chips-inline {
          display: flex;
          flex-wrap: wrap;
          gap: 0.32rem;
        }

        .family-member-chip {
          display: inline-flex;
          align-items: center;
          font-size: 0.72rem;
          font-weight: 500;
          color: var(--burgundy-800);
          background: var(--champagne-100);
          border: 1px solid rgba(184, 107, 88, 0.28);
          padding: 0.14rem 0.52rem;
          border-radius: 999px;
          line-height: 1.35;
        }

        .seated-members-line {
          display: block;
          font-size: 0.72rem;
          color: var(--text-secondary);
          margin-top: 0.12rem;
          line-height: 1.35;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .guests-module-container .quick-table-select {
          width: 100%;
          font-size: 0.8rem;
          padding: 0.48rem 0.72rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-gold);
          background: var(--surface-card-subtle);
          color: var(--burgundy-900);
          font-weight: 600;
          cursor: pointer;
        }

        /* CONSTRUCTOR DE INTEGRANTES EN MODALES */
        .family-members-builder {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          padding: 0.85rem 0.95rem;
          margin-bottom: 1rem;
        }

        .family-builder-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.25rem;
        }

        .family-builder-head label {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--burgundy-800);
        }

        .family-count-pill {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--burgundy-700);
          background: var(--burgundy-100);
          padding: 0.14rem 0.55rem;
          border-radius: 999px;
        }

        .family-builder-hint {
          font-size: 0.74rem;
          color: var(--text-muted);
          margin: 0 0 0.65rem 0;
          line-height: 1.4;
        }

        .family-member-input-row {
          display: flex;
          gap: 0.5rem;
          align-items: stretch;
        }

        .family-member-input-row input {
          flex: 1;
          min-width: 0;
        }

        .family-add-btn {
          flex-shrink: 0;
          white-space: nowrap;
        }

        .family-members-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.42rem;
          margin-top: 0.75rem;
          padding-top: 0.65rem;
          border-top: 1px dashed rgba(184, 107, 88, 0.28);
        }

        .family-member-tag-editable {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: #FFFFFF;
          border: 1px solid rgba(184, 107, 88, 0.38);
          color: var(--burgundy-900);
          font-size: 0.78rem;
          font-weight: 600;
          padding: 0.24rem 0.35rem 0.24rem 0.62rem;
          border-radius: 999px;
          box-shadow: 0 1px 3px rgba(91, 19, 34, 0.05);
        }

        .member-index-num {
          color: var(--gold-600);
          font-size: 0.72rem;
          font-weight: 700;
        }

        .member-remove-btn {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          padding: 0;
        }

        .member-remove-btn:hover {
          background: #FEE2E2;
          color: #B91C1C;
        }

        /* GRID DE MESAS */
        .tables-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-top: 0.5rem;
          flex-wrap: wrap;
          gap: 0.8rem;
        }

        .tables-section-title {
          font-size: 1.55rem;
          color: var(--burgundy-900);
          margin: 0;
        }

        .tables-section-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        .tables-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 1.3rem;
        }

        .table-card {
          padding: 1.4rem;
          display: flex;
          flex-direction: column;
          background: #FFF;
          box-shadow: 0 4px 18px rgba(0,0,0,0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .table-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(110, 20, 40, 0.08);
        }

        .table-card-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.9rem;
        }

        .table-shape-pill {
          font-size: 0.68rem;
          font-weight: 700;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.15rem 0.5rem;
          border-radius: var(--radius-pill);
          color: var(--text-secondary);
        }

        .table-cat-pill {
          font-size: 0.68rem;
          font-weight: 600;
          background: var(--burgundy-50);
          color: var(--burgundy-800);
          padding: 0.15rem 0.5rem;
          border-radius: var(--radius-pill);
        }

        .table-card-name {
          font-size: 1.25rem;
          color: var(--burgundy-900);
          margin: 0;
          line-height: 1.3;
        }

        .table-notes-hint {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin: 0.2rem 0 0 0;
        }

        .table-head-actions {
          display: flex;
          gap: 0.3rem;
        }

        /* CAPACIDAD */
        .capacity-progress-wrap {
          margin-bottom: 1rem;
          background: var(--surface-card-subtle);
          padding: 0.65rem 0.8rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-gold-subtle);
        }

        .capacity-labels {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.78rem;
          margin-bottom: 0.4rem;
        }

        .capacity-count strong {
          color: var(--burgundy-900);
        }

        .capacity-status {
          font-weight: 600;
          font-size: 0.72rem;
        }
        .capacity-status.free { color: #047857; }
        .capacity-status.full { color: #B45309; }
        .capacity-status.over { color: #B91C1C; font-weight: 700; }

        .progress-bar-track {
          height: 6px;
          background: #E5E7EB;
          border-radius: 999px;
          overflow: hidden;
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.3s ease;
        }
        .bar-normal { background: linear-gradient(90deg, #10B981, #059669); }
        .bar-full { background: linear-gradient(90deg, #F59E0B, #D97706); }
        .bar-over { background: linear-gradient(90deg, #EF4444, #B91C1C); }

        /* LISTA COMENSALES EN TARJETA */
        .seated-guests-container {
          flex: 1;
          margin-bottom: 1.1rem;
        }

        .seated-title {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 0.5rem;
        }

        .no-guests-seated {
          font-size: 0.78rem;
          color: var(--text-muted);
          font-style: italic;
          padding: 0.8rem 0;
          margin: 0;
        }

        .seated-list-scroll {
          max-height: 180px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          padding-right: 0.3rem;
        }

        .seated-guest-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.45rem 0.65rem;
          background: var(--surface-cream);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
        }

        .seated-guest-details {
          flex: 1;
          min-width: 0;
        }

        .seated-guest-name {
          display: block;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .seated-guest-tags {
          display: flex;
          gap: 0.3rem;
          margin-top: 0.15rem;
        }

        .comp-badge {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--burgundy-800);
          background: var(--champagne-200);
          padding: 0.05rem 0.3rem;
          border-radius: 3px;
        }

        .diet-badge {
          font-size: 0.65rem;
          color: #1E3A8A;
          background: #DBEAFE;
          padding: 0.05rem 0.3rem;
          border-radius: 3px;
        }

        .seated-guest-actions {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          flex-shrink: 0;
        }

        .guests-module-container .move-guest-select {
          width: auto;
          max-width: 112px;
          font-size: 0.72rem;
          padding: 0.26rem 0.45rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-gold-subtle);
          background: #FFF;
          color: var(--burgundy-900);
          cursor: pointer;
        }

        .table-card-footer {
          display: flex;
          gap: 0.5rem;
          align-items: center;
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 0.9rem;
          margin-top: auto;
        }

        .guests-module-container .assign-dropdown-card {
          flex: 1;
          min-width: 0;
          width: 100%;
          font-size: 0.8rem;
          padding: 0.48rem 0.65rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-gold);
          background: var(--surface-card-subtle);
          color: var(--burgundy-900);
          font-weight: 500;
          cursor: pointer;
        }

        .btn-empty-table {
          background: none;
          border: none;
          color: #B91C1C;
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          padding: 0.2rem 0.4rem;
        }
        .btn-empty-table:hover {
          text-decoration: underline;
        }

        .no-tables-state {
          text-align: center;
          padding: 4rem 1.5rem;
        }
        .no-tables-state h3 {
          font-size: 1.6rem;
          color: var(--burgundy-900);
          margin-bottom: 0.5rem;
        }
        .no-tables-state p {
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        /* VISTA 2: FLOORPLAN 2D */
        .floorplan-layout {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 1.5rem;
          align-items: start;
        }

        .floorplan-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.8rem 1.2rem;
          background: #FFF;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md) var(--radius-md) 0 0;
          flex-wrap: wrap;
          gap: 0.8rem;
        }

        .floorplan-hint {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .floor-canvas {
          position: relative;
          height: 600px;
          background: #FAF8F5;
          background-image: 
            radial-gradient(#E5D5C8 1px, transparent 1px),
            radial-gradient(#E5D5C8 1px, #FAF8F5 1px);
          background-size: 24px 24px;
          background-position: 0 0, 12px 12px;
          border: 1px solid var(--border-gold-subtle);
          border-top: none;
          border-radius: 0 0 var(--radius-md) var(--radius-md);
          overflow: hidden;
          cursor: crosshair;
        }

        .dj-booth-marker {
          position: absolute;
          top: 15px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(38, 7, 14, 0.85);
          color: var(--champagne-200);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          padding: 0.35rem 1.2rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--gold-500);
          pointer-events: none;
        }

        .dance-floor-marker {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 220px;
          height: 180px;
          background: rgba(255, 255, 255, 0.85);
          border: 2px dashed var(--gold-500);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          box-shadow: 0 8px 30px rgba(0,0,0,0.04);
        }

        .dance-title {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--burgundy-800);
        }

        .dance-sub {
          font-size: 1.15rem;
          color: var(--gold-700);
          margin-top: 0.2rem;
        }

        /* NODO VISUAL DE MESA EN PLANO */
        .table-visual-node {
          position: absolute;
          cursor: grab;
          user-select: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          box-shadow: 0 6px 18px rgba(0,0,0,0.08);
          background: #FFF;
          transition: box-shadow 0.15s ease, border-color 0.15s ease;
        }
        .table-visual-node:active {
          cursor: grabbing;
        }

        .table-visual-node.round {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.rectangular {
          width: 140px;
          height: 85px;
          border-radius: var(--radius-md);
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.square {
          width: 95px;
          height: 95px;
          border-radius: var(--radius-md);
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.presidential {
          width: 170px;
          height: 80px;
          border-radius: var(--radius-pill);
          border: 3px solid var(--gold-500);
          background: linear-gradient(180deg, #FFFFFF 0%, #FFFDF7 100%);
        }

        .table-visual-node.selected {
          box-shadow: 0 0 0 4px rgba(110, 20, 40, 0.25), 0 8px 24px rgba(0,0,0,0.15);
          border-color: var(--burgundy-700);
          z-index: 50;
        }

        .table-visual-node.full {
          background: #FFF9FA;
        }

        .table-center-content {
          padding: 0.2rem;
        }

        .table-visual-name {
          display: block;
          font-weight: 700;
          font-size: 0.78rem;
          color: var(--burgundy-900);
          line-height: 1.1;
        }

        .table-visual-capacity {
          display: block;
          font-size: 0.68rem;
          color: var(--text-muted);
          margin-top: 0.15rem;
        }

        .chairs-indicator {
          position: absolute;
          inset: -8px;
          pointer-events: none;
        }

        .chair-dot {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .chair-dot.occupied { background: var(--burgundy-700); }
        .chair-dot.empty { background: #CBD5E1; }

        /* SIDEBAR PLANO */
        .floorplan-sidebar {
          padding: 1.4rem;
        }

        .table-details-panel {
          display: flex;
          flex-direction: column;
        }

        .panel-title-wrap {
          border-bottom: 1px solid var(--border-gold-subtle);
          padding-bottom: 1rem;
          margin-bottom: 1rem;
        }

        .field-micro-label {
          display: block;
          font-size: 0.68rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.08em;
          margin-bottom: 0.25rem;
        }

        .capacity-control-box {
          background: var(--surface-card-subtle);
          padding: 0.8rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-gold-subtle);
        }

        .capacity-label-bold {
          display: block;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--burgundy-900);
        }

        .capacity-seated-hint {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .btn-step-count {
          width: 28px;
          height: 28px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-gold-subtle);
          background: #FFF;
          font-weight: 700;
          cursor: pointer;
        }

        .guests-module-container .input-step-count {
          width: 48px;
          text-align: center;
          font-weight: 700;
          font-size: 0.92rem;
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-sm);
          padding: 0.25rem;
        }

        .capacity-error-callout {
          margin-top: 0.6rem;
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          background: #FEF2F2;
          border: 1px solid #FCA5A5;
          color: #991B1B;
          font-size: 0.72rem;
          line-height: 1.3;
        }

        .seated-guests-list {
          margin-bottom: 1.2rem;
        }

        .section-label {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 0.4rem;
        }

        .no-seated-notice {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .seated-guest-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0.6rem;
          background: var(--surface-cream);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-sm);
          margin-bottom: 0.4rem;
        }

        .guest-row-info {
          flex: 1;
        }
        .guest-row-info strong {
          font-size: 0.82rem;
          display: block;
          color: var(--text-primary);
        }
        .comp-tag {
          font-size: 0.68rem;
          color: var(--burgundy-700);
          font-weight: 700;
        }
        .guest-menu-tag {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .assign-more-wrap {
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 1rem;
        }

        .no-table-selected {
          text-align: center;
          padding: 3rem 1rem;
          color: var(--text-muted);
        }
        .select-table-icon {
          font-size: 2.2rem;
          margin-bottom: 0.6rem;
        }
        .no-table-selected h4 {
          font-size: 1.15rem;
          color: var(--burgundy-900);
          margin-bottom: 0.4rem;
        }
        .no-table-selected p {
          font-size: 0.8rem;
          line-height: 1.4;
        }

        /* VISTA 3: LISTA RSVP */
        .guest-list-layout {
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
        }

        .filters-bar {
          padding: 1.2rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .search-input-wrap {
          position: relative;
          flex: 1;
          min-width: 240px;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .guests-module-container .input-search {
          width: 100%;
          padding: 0.62rem 0.9rem 0.62rem 2.45rem;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-pill);
          font-size: 0.85rem;
          background: #FFF;
        }

        .status-filter-pills {
          display: flex;
          gap: 0.4rem;
        }

        .pill-filter {
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.35rem 0.8rem;
          border-radius: var(--radius-pill);
          font-size: 0.78rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .pill-filter.active {
          background: var(--burgundy-700);
          color: #FFF;
          font-weight: 600;
          border-color: var(--burgundy-700);
        }

        .secondary-filters-row {
          display: flex;
          gap: 0.6rem;
          flex-wrap: wrap;
        }

        .guests-module-container .table-mini-select {
          width: auto;
          min-width: 165px;
          padding: 0.44rem 0.72rem;
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          background: #FFF;
          color: var(--text-primary);
        }

        .guests-module-container .guests-table .table-mini-select {
          width: 100%;
          min-width: 160px;
          max-width: 220px;
        }

        .table-wrapper {
          overflow-x: auto;
          padding: 0;
        }

        .guests-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.85rem;
          text-align: left;
        }

        .guests-table th {
          background: var(--surface-card-subtle);
          padding: 0.85rem 1rem;
          font-weight: 700;
          font-size: 0.75rem;
          color: var(--burgundy-900);
          letter-spacing: 0.05em;
          text-transform: uppercase;
          border-bottom: 1px solid var(--border-gold-subtle);
        }

        .guests-table td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid var(--border-gold-subtle);
          vertical-align: middle;
        }

        .guest-name-cell strong {
          display: block;
          color: var(--text-primary);
          font-size: 0.9rem;
        }

        .guest-pass-code {
          font-size: 0.72rem;
          color: var(--gold-700);
          font-family: monospace;
          letter-spacing: 0.05em;
        }

        .guest-note-hint {
          font-size: 0.74rem;
          color: var(--text-muted);
        }

        .status-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.72rem;
          padding: 0.2rem 0.6rem;
          border-radius: var(--radius-pill);
          font-weight: 600;
        }
        .status-badge-pill.confirmado { background: #ECFDF5; color: #047857; }
        .status-badge-pill.pendiente { background: #FFFBEB; color: #B45309; }
        .status-badge-pill.rechazado { background: #FEF2F2; color: #B91C1C; }

        .menu-choice-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.78rem;
          color: var(--text-secondary);
        }

        .action-buttons {
          display: flex;
          gap: 0.35rem;
          justify-content: center;
        }

        .table-empty-row {
          text-align: center;
          padding: 4rem 1rem;
        }
        .empty-title {
          display: block;
          font-size: 1.05rem;
          color: var(--burgundy-900);
          margin-bottom: 0.3rem;
        }
        .empty-sub {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 1.2rem;
        }

        /* MODALES */
        .table-modal-box {
          max-width: 520px;
        }

        .events-check-box {
          display: flex;
          gap: 1.2rem;
          padding: 0.75rem 1rem;
          background: var(--burgundy-50);
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
        }

        .checkbox-custom-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--burgundy-900);
          cursor: pointer;
        }

        @media (max-width: 900px) {
          .floorplan-layout { grid-template-columns: 1fr; }
          .floor-canvas { height: 440px; }
          .module-top-bar { flex-direction: column; align-items: stretch; }
          .subtabs-pill { width: 100%; justify-content: space-between; overflow-x: auto; }
        }
      `}</style>
    </div>
  );
};