import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  AlertCircle,
  X,
  Compass,
  Link2,
  Share2,
  Baby,
  HelpCircle,
  UserPlus,
  UserCheck
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { exportGuestsToCsv } from '../utils/exportCsv';
import { QrPassModal } from './QrPassModal';
import { SalonFloorplanEditor } from './SalonFloorplanEditor';
import {
  getWeddingMeta,
  getGuestHeadcount,
  isUndecidedGuest,
  isDeclinedGuest,
  isActiveGuest,
  UNDECIDED_GUEST_STATUS,
  DECLINED_GUEST_STATUS
} from '../utils/weddingMeta';

export const GuestManagement = () => {
  const {
    data,
    addGuest,
    updateGuest,
    deleteGuest,
    assignGuestToTable,
    updateTable,
    deleteTable,
    addTable,
    emptyTable,
    autoArrangeTables
  } = useWedding();
  const toast = useToast();

  // Subpestañas: 'cards' (Organizador de Mesas) | 'floor' (Plano del Salón) | 'list' (Lista RSVP) | 'undecided' (Por Decidir)
  const [activeSubTab, setActiveSubTab] = useState('cards');

  // Filtros de búsqueda en lista
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [eventFilter, setEventFilter] = useState('todos'); // 'todos' | 'civil' | 'party'
  const [menuFilter, setMenuFilter] = useState('todos');
  const [tableFilter, setTableFilter] = useState('todos'); // 'todos' | 'unassigned' | 'assigned'
  const [childFilter, setChildFilter] = useState('todos'); // 'todos' | 'with_children' | 'adults_only'

  // Filtros de la pestaña "Por Decidir" (Lista B)
  const [undecidedSearch, setUndecidedSearch] = useState('');
  const [undecidedPriorityFilter, setUndecidedPriorityFilter] = useState('todas');
  const [undecidedRelationFilter, setUndecidedRelationFilter] = useState('todos');
  const [undecidedChildFilter, setUndecidedChildFilter] = useState('todos');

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

  // Mesa seleccionada al abrir el Plano del Salón
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [tableCapacityError, setTableCapacityError] = useState(null);

  const getTableNodeDimensions = (shape) => {
    if (shape === 'presidential') return { w: 176, h: 82 };
    if (shape === 'rectangular') return { w: 146, h: 86 };
    if (shape === 'square') return { w: 102, h: 102 };
    return { w: 108, h: 108 };
  };

  const getSafeTableCoords = (table, idx, boundsW = 780, boundsH = 620) => {
    const { w, h } = getTableNodeDimensions(table.shape);
    const defaultX = table.shape === 'presidential'
      ? Math.round((boundsW - w) / 2)
      : 48 + ((idx % 3) * Math.max(130, Math.round((boundsW - w - 96) / 2)));
    const defaultY = table.shape === 'presidential'
      ? 68
      : 165 + Math.floor(idx / 3) * 145;
    const rawX = Number.isFinite(Number(table.x)) ? Number(table.x) : defaultX;
    const rawY = Number.isFinite(Number(table.y)) ? Number(table.y) : defaultY;
    return {
      x: Math.max(16, Math.min(Math.max(16, boundsW - w - 16), rawX)),
      y: Math.max(16, Math.min(Math.max(16, boundsH - h - 16), rawY)),
    };
  };

  // Formulario nuevo invitado
  const [newGuestForm, setNewGuestForm] = useState({
    name: '',
    phone: '',
    maxAllowedSeats: 2,
    companions: 0,
    familyMembers: [],
    childMembers: [],
    isChild: false,
    childrenCount: 0,
    attendingCivil: true,
    attendingParty: true,
    status: 'Pendiente',
    priority: 'Media',
    relationGroup: 'General',
    menu: 'Tradicional',
    notes: '',
    tableId: ''
  });

  const openAddGuestModal = (defaultStatus = 'Pendiente') => {
    setNewMemberInput('');
    setNewGuestForm({
      name: '',
      phone: '',
      maxAllowedSeats: 2,
      companions: 0,
      familyMembers: [],
      childMembers: [],
      isChild: false,
      childrenCount: 0,
      attendingCivil: true,
      attendingParty: true,
      status: defaultStatus,
      priority: 'Media',
      relationGroup: 'General',
      menu: 'Tradicional',
      notes: '',
      tableId: ''
    });
    setIsAddGuestModalOpen(true);
  };
  const [newMemberInput, setNewMemberInput] = useState('');
  const [editMemberInput, setEditMemberInput] = useState('');

  const parseMemberNames = (raw) =>
    String(raw || '')
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const isMemberChild = (childList, memberName) =>
    Array.isArray(childList) &&
    childList.some((c) => String(c).toLowerCase() === String(memberName).toLowerCase());

  const openEditGuestModal = (guest) => {
    const members = Array.isArray(guest.familyMembers)
      ? guest.familyMembers.filter(Boolean)
      : parseMemberNames(guest.companionNames);
    const hc = getGuestHeadcount(guest);
    setEditMemberInput('');
    setEditingGuest({
      ...guest,
      familyMembers: members,
      childMembers: Array.isArray(guest.childMembers) ? guest.childMembers.filter(Boolean) : [],
      isChild: Boolean(guest.isChild),
      childrenCount: hc.children,
      priority: guest.priority || 'Media',
      relationGroup: guest.relationGroup || 'General',
    });
  };

  const handleToggleNewMemberChild = (memberName) => {
    setNewGuestForm((prev) => {
      const current = prev.childMembers || [];
      const exists = isMemberChild(current, memberName);
      const nextChildMembers = exists
        ? current.filter((c) => c.toLowerCase() !== memberName.toLowerCase())
        : [...current, memberName];
      return {
        ...prev,
        childMembers: nextChildMembers,
        childrenCount: nextChildMembers.length,
        isChild: nextChildMembers.length > 0 && (prev.familyMembers || []).length <= 1 ? true : prev.isChild,
      };
    });
  };

  const handleToggleEditMemberChild = (memberName) => {
    setEditingGuest((prev) => {
      if (!prev) return prev;
      const current = prev.childMembers || [];
      const exists = isMemberChild(current, memberName);
      const nextChildMembers = exists
        ? current.filter((c) => c.toLowerCase() !== memberName.toLowerCase())
        : [...current, memberName];
      return {
        ...prev,
        childMembers: nextChildMembers,
        childrenCount: nextChildMembers.length,
        isChild: nextChildMembers.length > 0 && (prev.familyMembers || []).length <= 1 ? true : prev.isChild,
      };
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
      const removedName = (prev.familyMembers || [])[indexToRemove];
      const nextMembers = (prev.familyMembers || []).filter((_, idx) => idx !== indexToRemove);
      const nextChildMembers = removedName
        ? (prev.childMembers || []).filter((c) => c.toLowerCase() !== removedName.toLowerCase())
        : (prev.childMembers || []);
      const nextCompanions = nextMembers.length > 0 ? Math.max(0, nextMembers.length - 1) : 0;
      const nextSeats = nextMembers.length > 0 ? nextMembers.length : Math.max(1, Number(prev.maxAllowedSeats) || 1);
      const nextTotalPax = 1 + nextCompanions;
      return {
        ...prev,
        familyMembers: nextMembers,
        childMembers: nextChildMembers,
        childrenCount: Math.min(nextTotalPax, Math.max(nextChildMembers.length, Math.min(Number(prev.childrenCount) || 0, nextTotalPax))),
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
      const removedName = (prev.familyMembers || [])[indexToRemove];
      const nextMembers = (prev.familyMembers || []).filter((_, idx) => idx !== indexToRemove);
      const nextChildMembers = removedName
        ? (prev.childMembers || []).filter((c) => c.toLowerCase() !== removedName.toLowerCase())
        : (prev.childMembers || []);
      const nextCompanions = nextMembers.length > 0 ? Math.max(0, nextMembers.length - 1) : 0;
      const nextSeats = nextMembers.length > 0 ? nextMembers.length : Math.max(1, Number(prev.maxAllowedSeats) || 1);
      const nextTotalPax = 1 + nextCompanions;
      return {
        ...prev,
        familyMembers: nextMembers,
        childMembers: nextChildMembers,
        childrenCount: Math.min(nextTotalPax, Math.max(nextChildMembers.length, Math.min(Number(prev.childrenCount) || 0, nextTotalPax))),
        companions: nextCompanions,
        maxAllowedSeats: nextSeats,
      };
    });
  };

  // Cálculos y estadísticas generales (separando invitados definitivos de "Por Decidir")
  const allGuests = data.guests || [];
  const guestsList = useMemo(
    () => allGuests.filter((g) => !isUndecidedGuest(g)),
    [allGuests]
  );
  const undecidedGuests = useMemo(
    () => allGuests.filter((g) => isUndecidedGuest(g)),
    [allGuests]
  );
  const tablesList = data.tables || [];

  const totalUndecidedPeople = undecidedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalUndecidedChildren = undecidedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).children, 0);
  const totalUndecidedAdults = Math.max(0, totalUndecidedPeople - totalUndecidedChildren);
  const undecidedHighCount = undecidedGuests.filter((g) => (g.priority || 'Media') === 'Alta').length;
  const undecidedMedCount = undecidedGuests.filter((g) => (g.priority || 'Media') === 'Media').length;
  const undecidedLowCount = undecidedGuests.filter((g) => (g.priority || 'Media') === 'Baja').length;

  const filteredUndecidedGuests = useMemo(() => {
    const priorityOrder = { Alta: 0, Media: 1, Baja: 2 };
    return undecidedGuests
      .filter((g) => {
        const q = undecidedSearch.trim().toLowerCase();
        const matchesSearch =
          !q ||
          (g.name || '').toLowerCase().includes(q) ||
          (Array.isArray(g.familyMembers) && g.familyMembers.some((m) => m.toLowerCase().includes(q))) ||
          (g.notes || '').toLowerCase().includes(q) ||
          (g.relationGroup || '').toLowerCase().includes(q);
        const matchesPriority =
          undecidedPriorityFilter === 'todas' || (g.priority || 'Media') === undecidedPriorityFilter;
        const matchesRelation =
          undecidedRelationFilter === 'todos' || (g.relationGroup || 'General') === undecidedRelationFilter;
        const childCount = getGuestHeadcount(g).children;
        const matchesChild =
          undecidedChildFilter === 'todos' ||
          (undecidedChildFilter === 'with_children' && childCount > 0) ||
          (undecidedChildFilter === 'adults_only' && childCount === 0);
        return matchesSearch && matchesPriority && matchesRelation && matchesChild;
      })
      .sort((a, b) => (priorityOrder[a.priority || 'Media'] ?? 1) - (priorityOrder[b.priority || 'Media'] ?? 1));
  }, [undecidedGuests, undecidedSearch, undecidedPriorityFilter, undecidedRelationFilter, undecidedChildFilter]);

  const handlePromoteUndecidedGuest = (guest) => {
    updateGuest(guest.id, {
      status: 'Pendiente',
      isUndecided: false,
    });
    toast.success(`"${guest.name}" pasó a la lista definitiva de invitados`);
  };

  const handleMoveGuestToUndecided = (guest) => {
    updateGuest(guest.id, {
      status: UNDECIDED_GUEST_STATUS,
      isUndecided: true,
      tableId: null,
    });
    toast.info(`"${guest.name}" se movió a Por Decidir (Lista B)`);
  };

  const handleExportUndecidedCsv = () => {
    if (filteredUndecidedGuests.length === 0) {
      toast.info('No hay invitados en Por Decidir para exportar');
      return;
    }
    exportGuestsToCsv(filteredUndecidedGuests, tablesList, 'invitados-por-decidir-boda.csv');
    toast.success(`Exportados ${filteredUndecidedGuests.length} candidatos a CSV / Excel`);
  };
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

  const activeGuests = useMemo(
    () => guestsList.filter((g) => isActiveGuest(g)),
    [guestsList]
  );
  const declinedGuests = useMemo(
    () => guestsList.filter((g) => isDeclinedGuest(g)),
    [guestsList]
  );
  const totalDeclinedPeople = declinedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);

  const totalInvitedPeople = activeGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalInvitedChildren = activeGuests.reduce((acc, g) => acc + getGuestHeadcount(g).children, 0);
  const totalInvitedAdults = Math.max(0, totalInvitedPeople - totalInvitedChildren);

  const confirmedGuests = activeGuests.filter((g) => g.status === 'Confirmado');
  const totalConfirmedPeople = confirmedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalConfirmedChildren = confirmedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).children, 0);
  const totalConfirmedAdults = Math.max(0, totalConfirmedPeople - totalConfirmedChildren);
  
  const totalCivilPeople = activeGuests
    .filter((g) => g.status === 'Confirmado' && g.attendingCivil !== false)
    .reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);

  const totalPartyPeople = activeGuests
    .filter((g) => g.status === 'Confirmado' && g.attendingParty !== false)
    .reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);

  const totalCapacitySalon = tablesList.reduce((acc, t) => acc + (Number(t.capacity) || 0), 0);
  
  // Cálculo de ocupación por mesa (solo invitados activos: Confirmados y Pendientes)
  const tableOccupancyMap = useMemo(() => {
    const map = {};
    tablesList.forEach(t => {
      map[t.id] = {
        totalSeated: 0,
        totalChildren: 0,
        guests: []
      };
    });

    activeGuests.forEach(g => {
      if (g.tableId && map[g.tableId]) {
        const hc = getGuestHeadcount(g);
        map[g.tableId].totalSeated += hc.total;
        map[g.tableId].totalChildren += hc.children;
        map[g.tableId].guests.push(g);
      }
    });

    return map;
  }, [tablesList, activeGuests]);

  // Invitados activos sin mesa asignada (excluye Rechazados y Por Decidir)
  const unassignedGuests = useMemo(() => {
    return activeGuests.filter(g => !g.tableId || !tablesList.some(t => t.id === g.tableId));
  }, [activeGuests, tablesList]);

  const totalUnassignedPeople = unassignedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalSeatedPeople = Object.values(tableOccupancyMap).reduce((sum, occ) => sum + occ.totalSeated, 0);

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

      const childCount = getGuestHeadcount(g).children;
      const matchesChild =
        childFilter === 'todos' ||
        (childFilter === 'with_children' && childCount > 0) ||
        (childFilter === 'adults_only' && childCount === 0);

      return matchesSearch && matchesStatus && matchesEvent && matchesMenu && matchesTable && matchesChild;
    });
  }, [guestsList, searchTerm, statusFilter, eventFilter, menuFilter, tableFilter, childFilter, tablesList]);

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

    const guest = activeGuests.find(g => g.id === guestId);
    const table = tablesList.find(t => t.id === targetTableId);
    if (!guest || !table) {
      toast.info('Solo se pueden ubicar en mesa invitados activos (Confirmados o Pendientes)');
      return;
    }

    const guestPax = getGuestHeadcount(guest).total;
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

    const finalTotalPax = 1 + finalCompanions;
    const finalChildMembers = Array.isArray(newGuestForm.childMembers) ? newGuestForm.childMembers : [];
    const finalChildrenCount = Math.min(
      finalTotalPax,
      Math.max(
        Number(newGuestForm.childrenCount) || 0,
        finalChildMembers.length,
        newGuestForm.isChild ? 1 : 0
      )
    );

    const isUndecided = newGuestForm.status === UNDECIDED_GUEST_STATUS;
    addGuest({
      ...newGuestForm,
      isUndecided,
      tableId: isUndecided ? '' : newGuestForm.tableId,
      priority: newGuestForm.priority || 'Media',
      relationGroup: newGuestForm.relationGroup || 'General',
      familyMembers: finalMembers,
      companionNames: finalMembers.join(', '),
      childMembers: finalChildMembers,
      isChild: Boolean(newGuestForm.isChild),
      childrenCount: finalChildrenCount,
      companions: finalCompanions,
      maxAllowedSeats: finalMaxSeats,
    });
    toast.success(
      isUndecided
        ? `"${newGuestForm.name}" guardado en Por Decidir (Lista B)`
        : `Invitado "${newGuestForm.name}" agregado con Pase QR`
    );
    setNewMemberInput('');
    setNewGuestForm({
      name: '',
      phone: '',
      maxAllowedSeats: 2,
      companions: 0,
      familyMembers: [],
      childMembers: [],
      isChild: false,
      childrenCount: 0,
      attendingCivil: true,
      attendingParty: true,
      status: 'Pendiente',
      priority: 'Media',
      relationGroup: 'General',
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

  const salonElements = data.salonLayout?.elements || [];
  const salonStrokes = data.salonLayout?.strokes || [];
  const salonWidth = Number(data.salonLayout?.canvasWidth) >= 750
    ? Number(data.salonLayout.canvasWidth)
    : 1300;
  const salonHeight = Number(data.salonLayout?.canvasHeight) >= 650
    ? Number(data.salonLayout.canvasHeight)
    : 1050;

  const miniMapOuterRef = useRef(null);
  const [miniMapWidth, setMiniMapWidth] = useState(1100);

  useEffect(() => {
    const el = miniMapOuterRef.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setMiniMapWidth(Math.round(w));
    };
    measure();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    } else {
      window.addEventListener('resize', measure);
    }
    return () => {
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', measure);
    };
  }, [activeSubTab]);

  const previewScale = Math.min(1, miniMapWidth / salonWidth);
  const previewScaledHeight = Math.max(260, Math.round(salonHeight * previewScale));

  return (
    <div className={`guests-module-container ${activeSubTab === 'floor' ? 'is-floor-wide' : ''} animate-fade-in`}>
      {/* BARRA SUPERIOR & RESUMEN DE MÉTRICAS */}
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">GESTIÓN NUPCIAL DE ESPACIOS &amp; RSVP</span>
          <h2 className="module-title font-serif">Mesas &amp; Lista de Invitados</h2>
          <p className="module-sub-desc">
            Organiza los comensales, distribuye el salón y genera pases de acceso digitales para el {meta.summary.dualProse}.
          </p>
        </div>

        {/* SELECTOR DE VISTAS (4 PESTAÑAS) */}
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
          <button
            type="button"
            className={`subtab-btn subtab-undecided ${activeSubTab === 'undecided' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('undecided')}
            title="Espacio separado para invitados que todavía estás evaluando invitar"
          >
            <HelpCircle size={15} /> Por Decidir ({undecidedGuests.length})
          </button>
        </div>

        {/* ACCIONES GLOBALES */}
        <div className="module-top-actions">
          <button type="button" className="btn-secondary btn-sm" onClick={openCreateTableModal}>
            <Plus size={14} /> Nueva Mesa
          </button>
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => openAddGuestModal(activeSubTab === 'undecided' ? UNDECIDED_GUEST_STATUS : 'Pendiente')}
          >
            <Plus size={14} /> {activeSubTab === 'undecided' ? 'Sumar a Por Decidir' : 'Agregar Invitado'}
          </button>
          <button
            type="button"
            className="btn-outline-subtle btn-sm"
            onClick={activeSubTab === 'undecided' ? handleExportUndecidedCsv : handleExportCsv}
            title="Descargar planilla para catering"
          >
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
            <small className="metric-sub">
              {totalConfirmedAdults} adultos • {totalConfirmedChildren} {totalConfirmedChildren === 1 ? 'niño' : 'niños'}
            </small>
          </div>
        </div>

        <div className="metric-card card-luxury">
          <div className="metric-icon-box" style={{ background: '#FFF7E8' }}>
            <Baby size={18} color="#9A5B13" />
          </div>
          <div>
            <span className="metric-label">ADULTOS &amp; NIÑOS (TOTAL)</span>
            <strong className="metric-val">
              {totalInvitedAdults} ad. • {totalInvitedChildren} {totalInvitedChildren === 1 ? 'niño' : 'niños'}
            </strong>
            <small className="metric-sub">
              {totalInvitedPeople} activos ({activeGuests.length} inv.){totalDeclinedPeople > 0 ? ` • ${totalDeclinedPeople} no asisten` : ''}
            </small>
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
                  const hc = getGuestHeadcount(guest);
                  const guestPax = hc.total;
                  const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                  return (
                    <div key={guest.id} className="unassigned-guest-pill">
                      <div className="unassigned-guest-top">
                        <div className="unassigned-guest-info">
                          <strong className="guest-pill-name" title={guest.name}>
                            {guest.isChild && guestPax === 1 ? '🧒 ' : ''}{guest.name}
                          </strong>
                          <div className="guest-pill-meta">
                            <span className="guest-pax-count">👥 {guestPax} {guestPax === 1 ? 'persona' : 'personas'}</span>
                            {hc.children > 0 && (
                              <span className="child-pill-badge">
                                🧒 {guest.isChild && guestPax === 1 ? 'Niño' : `${hc.children} ${hc.children === 1 ? 'niño' : 'niños'}`}
                              </span>
                            )}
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
                          {members.map((memberName, mIdx) => {
                            const memberIsChild = isMemberChild(guest.childMembers, memberName);
                            return (
                              <span
                                key={`${guest.id}-m-${mIdx}`}
                                className={`family-member-chip ${memberIsChild ? 'is-child-chip' : ''}`}
                              >
                                {memberIsChild ? '🧒 ' : ''}{memberName}
                              </span>
                            );
                          })}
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

          {/* VISTA RÁPIDA INTERACTIVA DEL SALÓN */}
          <div className="salon-preview-card card-luxury">
            <div className="salon-preview-head">
              <div>
                <span className="module-kicker" style={{ marginBottom: '0.15rem' }}>MAPA DEL SALÓN EN VIVO</span>
                <h3 className="font-serif unassigned-title">Salón &amp; Ubicación de Mesas ({tablesList.length})</h3>
                <p className="unassigned-subtitle">
                  Tocá cualquier mesa para ver sus comensales o abrí el Plano 2D para arrastrar y acomodar cada mesa en el salón.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-outline-subtle btn-sm"
                  onClick={() => {
                    autoArrangeTables(salonWidth, salonHeight);
                    toast.success('Mesas organizadas simétricamente en el salón');
                  }}
                >
                  <Compass size={14} /> Auto-alinear
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => setActiveSubTab('floor')}
                >
                  <Move size={14} /> Abrir Plano del Salón 2D
                </button>
              </div>
            </div>

            {tablesList.length === 0 ? (
              <div className="salon-preview-empty">
                <span>Aún no hay mesas en el salón.</span>
                <button type="button" className="btn-secondary btn-sm" onClick={openCreateTableModal}>
                  <Plus size={14} /> Crear Primera Mesa
                </button>
              </div>
            ) : (
              <div
                ref={miniMapOuterRef}
                className="salon-mini-map-outer"
                style={{ height: `${previewScaledHeight}px` }}
                role="region"
                aria-label="Vista previa proporcional del salón"
              >
                <div
                  className="salon-mini-stage-scaled"
                  style={{
                    width: `${salonWidth}px`,
                    height: `${salonHeight}px`,
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  {/* TRAZOS DIBUJADOS EN EL SALÓN (ESCALA 1:1 EXACTA) */}
                  {salonStrokes.length > 0 && (
                    <svg
                      width={salonWidth}
                      height={salonHeight}
                      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}
                    >
                      {salonStrokes.map((st) => {
                        if (st.tool === 'pen') {
                          const pts = (st.points || []).map((p) => `${p.x},${p.y}`).join(' ');
                          return <polyline key={st.id} points={pts} fill="none" stroke={st.color || '#5B1322'} strokeWidth={st.width || 4} strokeLinecap="round" strokeLinejoin="round" />;
                        }
                        if (st.tool === 'line') {
                          return <line key={st.id} x1={st.x1} y1={st.y1} x2={st.x2} y2={st.y2} stroke={st.color || '#5B1322'} strokeWidth={st.width || 4} strokeLinecap="round" />;
                        }
                        if (st.tool === 'rect') {
                          return (
                            <rect
                              key={st.id}
                              x={Math.min(st.x1, st.x2)}
                              y={Math.min(st.y1, st.y2)}
                              width={Math.abs(st.x2 - st.x1)}
                              height={Math.abs(st.y2 - st.y1)}
                              rx={8}
                              fill={st.color || '#5B1322'}
                              fillOpacity={0.08}
                              stroke={st.color || '#5B1322'}
                              strokeWidth={st.width || 4}
                            />
                          );
                        }
                        if (st.tool === 'circle') {
                          return (
                            <ellipse
                              key={st.id}
                              cx={(st.x1 + st.x2) / 2}
                              cy={(st.y1 + st.y2) / 2}
                              rx={Math.abs(st.x2 - st.x1) / 2}
                              ry={Math.abs(st.y2 - st.y1) / 2}
                              fill={st.color || '#5B1322'}
                              fillOpacity={0.08}
                              stroke={st.color || '#5B1322'}
                              strokeWidth={st.width || 4}
                            />
                          );
                        }
                        return null;
                      })}
                    </svg>
                  )}

                  {/* SECCIONES DEL SALÓN EN POSICIÓN Y TAMAÑO 1:1 EXACTOS */}
                  {salonElements.map((el) => {
                    const w = Math.max(70, Number(el.width) || 160);
                    const h = Math.max(32, Number(el.height) || 48);
                    const x = Math.max(8, Math.min(Math.max(8, salonWidth - w - 8), Number(el.x) || 20));
                    const y = Math.max(8, Math.min(Math.max(8, salonHeight - h - 8), Number(el.y) || 20));
                    return (
                      <div
                        key={`mini-el-${el.id}`}
                        className={`salon-mini-element-exact ${el.type || 'custom'}`}
                        style={{
                          width: `${w}px`,
                          height: `${h}px`,
                          transform: `translate(${x}px, ${y}px) rotate(${Number(el.rotation) || 0}deg)`,
                          backgroundColor: el.color || '#FAF5EE',
                          borderColor: el.borderColor || '#B86B58',
                          borderStyle: el.dashed ? 'dashed' : 'solid',
                          color: el.textColor || '#5B1322',
                        }}
                      >
                        <div className="salon-mini-el-inner">
                          <span className="salon-mini-el-title">{el.icon} {el.label}</span>
                          {el.sublabel && <span className="salon-mini-el-sub font-display">{el.sublabel}</span>}
                        </div>
                      </div>
                    );
                  })}

                  {/* MESAS EN POSICIÓN Y TAMAÑO 1:1 EXACTOS (CERO SUPERPOSICIÓN) */}
                  {tablesList.map((table, idx) => {
                    const occ = tableOccupancyMap[table.id]?.totalSeated || 0;
                    const cap = table.capacity || 10;
                    const safePos = getSafeTableCoords(table, idx, salonWidth, salonHeight);
                    const isFull = occ >= cap;
                    return (
                      <button
                        key={`mini-${table.id}`}
                        type="button"
                        className={`table-visual-node salon-mini-table-exact ${table.shape || 'round'} ${isFull ? 'full' : ''}`}
                        style={{
                          transform: `translate(${safePos.x}px, ${safePos.y}px)`,
                          borderColor: table.color || 'var(--burgundy-700)',
                        }}
                        title={`${table.name} (${occ}/${cap} pax) — Clic para editar en Plano 2D`}
                        onClick={() => {
                          setSelectedTableId(table.id);
                          setActiveSubTab('floor');
                        }}
                      >
                        <div className="table-center-content">
                          <span className="table-visual-name">{table.name}</span>
                          <span className="table-visual-capacity">{occ} / {cap} pax</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* GRID DE MESAS DEL SALÓN */}
          <div className="tables-header-row">
            <div>
              <h3 className="font-serif tables-section-title">Distribución de Mesas ({tablesList.length})</h3>
              <p className="tables-section-desc">Gestiona los comensales sentados, mueve invitados o edita las capacidades máximas.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setActiveSubTab('floor')}
              >
                <Move size={14} /> Ver Plano del Salón
              </button>
              <button 
                type="button" 
                className="btn-outline-subtle btn-sm"
                onClick={() => {
                  autoArrangeTables(salonWidth, salonHeight);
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
                          {(occupancy.totalChildren || 0) > 0 && (
                            <span className="child-pill-badge" style={{ marginLeft: '0.45rem' }}>
                              🧒 {occupancy.totalChildren} {occupancy.totalChildren === 1 ? 'niño' : 'niños'}
                            </span>
                          )}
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
                            const hc = getGuestHeadcount(guest);
                            const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                            return (
                              <div key={guest.id} className="seated-guest-item">
                                <div className="seated-guest-details">
                                  <strong className="seated-guest-name" title={guest.name}>
                                    {guest.isChild && hc.total === 1 ? '🧒 ' : ''}{guest.name}
                                  </strong>
                                  {members.length > 0 && (
                                    <span className="seated-members-line" title={members.join(', ')}>
                                      {members.map((m) => (isMemberChild(guest.childMembers, m) ? `🧒 ${m}` : m)).join(' · ')}
                                    </span>
                                  )}
                                  <div className="seated-guest-tags">
                                    {comp > 0 && <span className="comp-badge">+{comp} comp.</span>}
                                    {hc.children > 0 && (
                                      <span className="child-pill-badge">
                                        🧒 {guest.isChild && hc.total === 1 ? 'Niño' : `${hc.children} ${hc.children === 1 ? 'niño' : 'niños'}`}
                                      </span>
                                    )}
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
                        {activeGuests
                          .filter((g) => g.tableId !== table.id)
                          .map((g) => {
                            const isElsewhere = Boolean(g.tableId);
                            const currentTableName = isElsewhere ? tablesList.find(t => t.id === g.tableId)?.name : 'Sin mesa';
                            const pax = getGuestHeadcount(g).total;
                            return (
                              <option key={g.id} value={g.id}>
                                {g.name} ({pax} pax) • {isElsewhere ? `en ${currentTableName}` : 'Sin mesa'}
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
      {/* VISTA 2: DISEÑADOR DE SALÓN 2D ESTILO PAINT (TODO MOVIBLE) */}
      {/* ============================================================== */}
      {activeSubTab === 'floor' && (
        <SalonFloorplanEditor
          tablesList={tablesList}
          guestsList={activeGuests}
          unassignedGuests={unassignedGuests}
          tableOccupancyMap={tableOccupancyMap}
          totalSeatedPeople={totalSeatedPeople}
          totalCapacitySalon={totalCapacitySalon}
          initialSelectedTableId={selectedTableId}
          venueLabel={`${meta.party.parts.shortDate} · ${meta.party.venue}`}
          brideName={brideName}
          groomName={groomName}
          onAssignGuest={handleAssignGuest}
          onOpenCreateTableModal={openCreateTableModal}
          onOpenEditTableModal={openEditTableModal}
          onOpenEditGuestModal={openEditGuestModal}
          onOpenQrGuest={setQrGuest}
          onTableCapacityChange={handleTableCapacityChange}
          tableCapacityError={tableCapacityError}
        />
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

              <select
                className="table-mini-select"
                value={childFilter}
                onChange={(e) => setChildFilter(e.target.value)}
                aria-label="Filtrar por niños"
              >
                <option value="todos">Adultos y niños</option>
                <option value="with_children">🧒 Solo con niños</option>
                <option value="adults_only">Solo adultos</option>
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
                      <button type="button" className="btn-primary btn-sm" onClick={() => openAddGuestModal('Pendiente')}>
                        <Plus size={14} /> Agregar Invitado
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest) => {
                    const hc = getGuestHeadcount(guest);
                    const maxSeats = guest.maxAllowedSeats ?? hc.total;
                    return (
                      <tr key={guest.id}>
                        <td>
                          <div className="guest-name-cell">
                            <strong>
                              {guest.isChild && hc.total === 1 ? '🧒 ' : ''}{guest.name}
                            </strong>
                            {Array.isArray(guest.familyMembers) && guest.familyMembers.length > 0 && (
                              <div className="family-members-chips-inline" style={{ marginTop: '0.3rem', marginBottom: '0.2rem' }}>
                                {guest.familyMembers.map((memberName, mIdx) => {
                                  const memberIsChild = isMemberChild(guest.childMembers, memberName);
                                  return (
                                    <span
                                      key={`${guest.id}-tbl-m-${mIdx}`}
                                      className={`family-member-chip ${memberIsChild ? 'is-child-chip' : ''}`}
                                    >
                                      {memberIsChild ? '🧒 ' : ''}{memberName}
                                    </span>
                                  );
                                })}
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
                          <div>
                            <strong>{hc.total}</strong>
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}> / {maxSeats} cupos</span>
                          </div>
                          {hc.children > 0 && (
                            <span className="child-pill-badge" style={{ marginTop: '0.25rem' }}>
                              🧒 {guest.isChild && hc.total === 1 ? 'Niño' : `${hc.children} ${hc.children === 1 ? 'niño' : 'niños'}`}
                            </span>
                          )}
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
                          {isDeclinedGuest(guest) ? (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                              No asiste
                            </span>
                          ) : (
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
                          )}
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
                              title="Mover a Por Decidir (Lista B)"
                              style={{ color: '#9A5B13', borderColor: 'rgba(154, 91, 19, 0.25)' }}
                              onClick={() => handleMoveGuestToUndecided(guest)}
                            >
                              <HelpCircle size={15} />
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
      {/* VISTA 4: INVITADOS POR DECIDIR (LISTA B / CANDIDATOS)          */}
      {/* ============================================================== */}
      {activeSubTab === 'undecided' && (
        <div className="undecided-view animate-fade-in">
          {/* CABECERA INFORMATIVA Y SIMULADOR DE IMPACTO */}
          <div className="undecided-hero-card card-luxury">
            <div className="undecided-hero-top">
              <div>
                <span className="module-kicker" style={{ color: '#9A5B13', marginBottom: '0.2rem' }}>
                  LISTA B • EVALUACIÓN DE INVITADOS
                </span>
                <h3 className="font-serif undecided-hero-title">Invitados Por Decidir</h3>
                <p className="unassigned-subtitle" style={{ maxWidth: '680px' }}>
                  Guardá acá a las personas o familias que todavía estás pensando si invitar. No se suman a los totales oficiales, ni al catering ni a las mesas hasta que toques <strong>Invitar</strong>.
                </p>
              </div>
              <div className="undecided-hero-actions">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => openAddGuestModal(UNDECIDED_GUEST_STATUS)}
                >
                  <UserPlus size={15} /> Sumar a Por Decidir
                </button>
                <button
                  type="button"
                  className="btn-outline-subtle btn-sm"
                  onClick={handleExportUndecidedCsv}
                >
                  <Download size={14} /> Exportar Lista B
                </button>
              </div>
            </div>

            <div className="undecided-stats-row">
              <div className="undecided-stat-box">
                <span className="undecided-stat-label">EN EVALUACIÓN</span>
                <strong className="undecided-stat-val">
                  {totalUndecidedPeople} {totalUndecidedPeople === 1 ? 'persona' : 'personas'}
                </strong>
                <small className="undecided-stat-sub">
                  {undecidedGuests.length} {undecidedGuests.length === 1 ? 'grupo' : 'grupos'} • {totalUndecidedAdults} ad. • {totalUndecidedChildren} {totalUndecidedChildren === 1 ? 'niño' : 'niños'}
                </small>
              </div>

              <div className="undecided-stat-box">
                <span className="undecided-stat-label">SI LOS INVITARAN A TODOS</span>
                <strong className="undecided-stat-val">
                  {totalInvitedPeople + totalUndecidedPeople} pax totales
                </strong>
                <small className="undecided-stat-sub">
                  {totalCapacitySalon > 0
                    ? (totalInvitedPeople + totalUndecidedPeople <= totalCapacitySalon
                        ? `Entran en el salón (${totalCapacitySalon - (totalInvitedPeople + totalUndecidedPeople)} lugares libres)`
                        : `Superaría la capacidad actual del salón por ${(totalInvitedPeople + totalUndecidedPeople) - totalCapacitySalon} lugares`)
                    : `${totalInvitedPeople} oficiales + ${totalUndecidedPeople} por decidir`}
                </small>
              </div>

              <div className="undecided-stat-box">
                <span className="undecided-stat-label">POR PRIORIDAD</span>
                <div className="undecided-priority-summary">
                  <span className="priority-pill alta">Alta: {undecidedHighCount}</span>
                  <span className="priority-pill media">Media: {undecidedMedCount}</span>
                  <span className="priority-pill baja">Baja: {undecidedLowCount}</span>
                </div>
                <small className="undecided-stat-sub">Ordenados de mayor a menor prioridad</small>
              </div>
            </div>
          </div>

          {/* FILTROS DE POR DECIDIR */}
          <div className="filters-bar card-luxury">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar por nombre, integrante, vínculo o motivo..."
                value={undecidedSearch}
                onChange={(e) => setUndecidedSearch(e.target.value)}
                className="input-search"
              />
            </div>

            <div className="status-filter-pills" style={{ flexWrap: 'wrap' }}>
              {['todas', 'Alta', 'Media', 'Baja'].map((pr) => (
                <button
                  key={pr}
                  type="button"
                  className={`pill-filter ${undecidedPriorityFilter === pr ? 'active' : ''}`}
                  onClick={() => setUndecidedPriorityFilter(pr)}
                >
                  {pr === 'todas' ? 'Todas las prioridades' : `Prioridad ${pr}`}
                </button>
              ))}
            </div>

            <div className="secondary-filters-row">
              <select
                className="table-mini-select"
                value={undecidedRelationFilter}
                onChange={(e) => setUndecidedRelationFilter(e.target.value)}
                aria-label="Filtrar por vínculo"
              >
                <option value="todos">Todos los vínculos</option>
                <option value="General">General</option>
                <option value="Familia Yanet">Familia Yanet</option>
                <option value="Familia Julián">Familia Julián</option>
                <option value="Amigos">Amigos</option>
                <option value="Trabajo">Trabajo / Facultad</option>
                <option value="Otros">Otros</option>
              </select>

              <select
                className="table-mini-select"
                value={undecidedChildFilter}
                onChange={(e) => setUndecidedChildFilter(e.target.value)}
                aria-label="Filtrar por niños en Por Decidir"
              >
                <option value="todos">Adultos y niños</option>
                <option value="with_children">🧒 Solo con niños</option>
                <option value="adults_only">Solo adultos</option>
              </select>
            </div>
          </div>

          {/* GRILLA DE CANDIDATOS POR DECIDIR */}
          {filteredUndecidedGuests.length === 0 ? (
            <div className="card-luxury undecided-empty-card">
              <HelpCircle size={40} color="#B86B58" style={{ margin: '0 auto 0.75rem auto', display: 'block' }} />
              <strong className="empty-title">
                {undecidedGuests.length === 0
                  ? 'Todavía no tenés invitados en "Por Decidir"'
                  : 'No hay candidatos que coincidan con estos filtros'}
              </strong>
              <p className="empty-sub">
                {undecidedGuests.length === 0
                  ? 'Sumá personas o familias que estés dudando en invitar para tenerlos ordenados sin mezclarlos con la lista oficial.'
                  : 'Probá limpiando los filtros o agregá un nuevo candidato.'}
              </p>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => openAddGuestModal(UNDECIDED_GUEST_STATUS)}
              >
                <UserPlus size={15} /> Agregar a Por Decidir
              </button>
            </div>
          ) : (
            <div className="undecided-cards-grid">
              {filteredUndecidedGuests.map((guest) => {
                const hc = getGuestHeadcount(guest);
                const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                const priority = guest.priority || 'Media';
                const relation = guest.relationGroup || 'General';
                return (
                  <div key={guest.id} className="undecided-guest-card card-luxury">
                    <div className="undecided-card-head">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="undecided-card-badges">
                          <span className={`priority-pill ${priority.toLowerCase()}`}>
                            Prioridad {priority}
                          </span>
                          {relation && relation !== 'General' && (
                            <span className="relation-pill">{relation}</span>
                          )}
                        </div>
                        <h4 className="undecided-card-name">
                          {guest.isChild && hc.total === 1 ? '🧒 ' : ''}{guest.name}
                        </h4>
                        <div className="guest-pill-meta" style={{ marginTop: '0.25rem' }}>
                          <span className="guest-pax-count">
                            👥 {hc.total} {hc.total === 1 ? 'persona' : 'personas'}
                          </span>
                          {hc.children > 0 && (
                            <span className="child-pill-badge">
                              🧒 {guest.isChild && hc.total === 1 ? 'Niño' : `${hc.children} ${hc.children === 1 ? 'niño' : 'niños'}`}
                            </span>
                          )}
                          {guest.attendingCivil !== false && (
                            <span className="badge badge-burgundy" style={{ fontSize: '0.66rem', padding: '0.12rem 0.45rem' }}>
                              Civil
                            </span>
                          )}
                          {guest.attendingParty !== false && (
                            <span className="badge badge-gold" style={{ fontSize: '0.66rem', padding: '0.12rem 0.45rem' }}>
                              Fiesta
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {members.length > 0 && (
                      <div className="family-members-chips-inline">
                        {members.map((memberName, mIdx) => {
                          const memberIsChild = isMemberChild(guest.childMembers, memberName);
                          return (
                            <span
                              key={`${guest.id}-und-m-${mIdx}`}
                              className={`family-member-chip ${memberIsChild ? 'is-child-chip' : ''}`}
                            >
                              {memberIsChild ? '🧒 ' : ''}{memberName}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {guest.notes && (
                      <p className="undecided-card-note">
                        💬 {guest.notes}
                      </p>
                    )}

                    <div className="undecided-card-footer">
                      <button
                        type="button"
                        className="btn-primary btn-sm undecided-promote-btn"
                        onClick={() => handlePromoteUndecidedGuest(guest)}
                        title="Pasar a la lista definitiva de invitados"
                      >
                        <UserCheck size={14} /> Invitar (Pasar a Lista)
                      </button>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn-icon-subtle"
                          title="Editar candidato"
                          onClick={() => openEditGuestModal(guest)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon-subtle danger"
                          title="Descartar / eliminar"
                          onClick={() => {
                            if (window.confirm(`¿Descartar a "${guest.name}" de Por Decidir?`)) {
                              deleteGuest(guest.id);
                              toast.info('Candidato descartado');
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              <h3 className="font-serif">
                {newGuestForm.status === UNDECIDED_GUEST_STATUS
                  ? 'Sumar a Por Decidir (Lista B)'
                  : 'Añadir Nuevo Invitado'}
              </h3>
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
                    {newGuestForm.familyMembers.map((memberName, idx) => {
                      const memberIsChild = isMemberChild(newGuestForm.childMembers, memberName);
                      return (
                        <span
                          key={`new-m-${idx}`}
                          className={`family-member-tag-editable ${memberIsChild ? 'is-child-chip' : ''}`}
                        >
                          <span className="member-index-num">{idx + 1}.</span>
                          <span>{memberName}</span>
                          <button
                            type="button"
                            className={`member-child-toggle ${memberIsChild ? 'active' : ''}`}
                            onClick={() => handleToggleNewMemberChild(memberName)}
                            title={memberIsChild ? `${memberName} marcado como niño (clic para cambiar a adulto)` : `Marcar a ${memberName} como niño`}
                          >
                            🧒
                          </button>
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
                      );
                    })}
                  </div>
                )}
              </div>

              {/* MARCADOR DE NIÑOS (INVITADO INDIVIDUAL O GRUPO FAMILIAR) */}
              <div className="child-config-box">
                <div className="child-config-row">
                  <label className="checkbox-custom-label" style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(newGuestForm.isChild)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setNewGuestForm((prev) => ({
                          ...prev,
                          isChild: checked,
                          childrenCount: checked
                            ? Math.max(1, Number(prev.childrenCount) || 0)
                            : Math.max(0, (prev.childMembers || []).length),
                        }));
                      }}
                    />
                    <span>🧒 Este invitado es niño</span>
                  </label>

                  <div className="child-count-control">
                    <label htmlFor="new-children-count">Niños en el grupo:</label>
                    <input
                      id="new-children-count"
                      type="number"
                      min="0"
                      max={1 + (Number(newGuestForm.companions) || 0)}
                      value={newGuestForm.childrenCount ?? 0}
                      onChange={(e) => {
                        const maxPax = 1 + (Number(newGuestForm.companions) || 0);
                        const val = Math.max(0, Math.min(maxPax, parseInt(e.target.value, 10) || 0));
                        setNewGuestForm((prev) => ({
                          ...prev,
                          childrenCount: val,
                          isChild: val === 0 ? false : prev.isChild,
                        }));
                      }}
                    />
                  </div>
                </div>
                <span className="child-config-summary">
                  {(() => {
                    const hc = getGuestHeadcount(newGuestForm);
                    return `Total grupo: ${hc.total} pax (${hc.adults} ${hc.adults === 1 ? 'adulto' : 'adultos'} • ${hc.children} ${hc.children === 1 ? 'niño' : 'niños'})`;
                  })()}
                </span>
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
                    onChange={(e) => {
                      const nextComp = Math.max(0, parseInt(e.target.value, 10) || 0);
                      const maxPax = 1 + nextComp;
                      setNewGuestForm((prev) => ({
                        ...prev,
                        companions: nextComp,
                        maxAllowedSeats: Math.max(Number(prev.maxAllowedSeats) || 1, maxPax),
                        childrenCount: Math.min(Number(prev.childrenCount) || 0, maxPax),
                      }));
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>Estado / Lista</label>
                  <select
                    value={newGuestForm.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      const cannotSeat = nextStatus === UNDECIDED_GUEST_STATUS || nextStatus === DECLINED_GUEST_STATUS;
                      setNewGuestForm({
                        ...newGuestForm,
                        status: nextStatus,
                        tableId: cannotSeat ? '' : newGuestForm.tableId
                      });
                    }}
                  >
                    <option value="Pendiente">Pendiente (Lista oficial)</option>
                    <option value="Confirmado">Confirmado (Lista oficial)</option>
                    <option value="Rechazado">Rechazado</option>
                    <option value={UNDECIDED_GUEST_STATUS}>⏳ Por Decidir (Lista B)</option>
                  </select>
                </div>
              </div>

              {newGuestForm.status === UNDECIDED_GUEST_STATUS && (
                <div className="form-row undecided-meta-box">
                  <div className="form-group">
                    <label>Prioridad para invitar</label>
                    <select
                      value={newGuestForm.priority || 'Media'}
                      onChange={(e) => setNewGuestForm({ ...newGuestForm, priority: e.target.value })}
                    >
                      <option value="Alta">🔥 Alta (primera opción si hay lugar)</option>
                      <option value="Media">⭐ Media (a evaluar)</option>
                      <option value="Baja">💬 Baja (opcional)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Vínculo / Grupo</label>
                    <select
                      value={newGuestForm.relationGroup || 'General'}
                      onChange={(e) => setNewGuestForm({ ...newGuestForm, relationGroup: e.target.value })}
                    >
                      <option value="General">General</option>
                      <option value="Familia Yanet">Familia Yanet</option>
                      <option value="Familia Julián">Familia Julián</option>
                      <option value="Amigos">Amigos</option>
                      <option value="Trabajo">Trabajo / Facultad</option>
                      <option value="Otros">Otros</option>
                    </select>
                  </div>
                </div>
              )}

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

                {newGuestForm.status !== UNDECIDED_GUEST_STATUS && newGuestForm.status !== DECLINED_GUEST_STATUS && (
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
                )}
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

                const finalTotalPax = 1 + finalCompanions;
                const finalChildMembers = Array.isArray(editingGuest.childMembers) ? editingGuest.childMembers : [];
                const finalChildrenCount = Math.min(
                  finalTotalPax,
                  Math.max(
                    parseInt(editingGuest.childrenCount, 10) || 0,
                    finalChildMembers.length,
                    editingGuest.isChild ? 1 : 0
                  )
                );

                const isUndecided = editingGuest.status === UNDECIDED_GUEST_STATUS;
                updateGuest(editingGuest.id, {
                  name: editingGuest.name,
                  phone: editingGuest.phone,
                  familyMembers: finalMembers,
                  companionNames: finalMembers.join(', '),
                  childMembers: finalChildMembers,
                  isChild: Boolean(editingGuest.isChild),
                  childrenCount: finalChildrenCount,
                  maxAllowedSeats: finalMaxSeats,
                  companions: finalCompanions,
                  attendingCivil: editingGuest.attendingCivil !== false,
                  attendingParty: editingGuest.attendingParty !== false,
                  status: editingGuest.status,
                  isUndecided,
                  priority: editingGuest.priority || 'Media',
                  relationGroup: editingGuest.relationGroup || 'General',
                  menu: editingGuest.menu,
                  notes: editingGuest.notes,
                  tableId: isUndecided ? null : (editingGuest.tableId || null)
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
                    {editingGuest.familyMembers.map((memberName, idx) => {
                      const memberIsChild = isMemberChild(editingGuest.childMembers, memberName);
                      return (
                        <span
                          key={`edit-m-${idx}`}
                          className={`family-member-tag-editable ${memberIsChild ? 'is-child-chip' : ''}`}
                        >
                          <span className="member-index-num">{idx + 1}.</span>
                          <span>{memberName}</span>
                          <button
                            type="button"
                            className={`member-child-toggle ${memberIsChild ? 'active' : ''}`}
                            onClick={() => handleToggleEditMemberChild(memberName)}
                            title={memberIsChild ? `${memberName} marcado como niño (clic para cambiar a adulto)` : `Marcar a ${memberName} como niño`}
                          >
                            🧒
                          </button>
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
                      );
                    })}
                  </div>
                )}
              </div>

              {/* MARCADOR DE NIÑOS (INVITADO INDIVIDUAL O GRUPO FAMILIAR) */}
              <div className="child-config-box">
                <div className="child-config-row">
                  <label className="checkbox-custom-label" style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editingGuest.isChild)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditingGuest((prev) => ({
                          ...prev,
                          isChild: checked,
                          childrenCount: checked
                            ? Math.max(1, Number(prev.childrenCount) || 0)
                            : Math.max(0, (prev.childMembers || []).length),
                        }));
                      }}
                    />
                    <span>🧒 Este invitado es niño</span>
                  </label>

                  <div className="child-count-control">
                    <label htmlFor="edit-children-count">Niños en el grupo:</label>
                    <input
                      id="edit-children-count"
                      type="number"
                      min="0"
                      max={1 + (Number(editingGuest.companions) || 0)}
                      value={editingGuest.childrenCount ?? 0}
                      onChange={(e) => {
                        const maxPax = 1 + (Number(editingGuest.companions) || 0);
                        const val = Math.max(0, Math.min(maxPax, parseInt(e.target.value, 10) || 0));
                        setEditingGuest((prev) => ({
                          ...prev,
                          childrenCount: val,
                          isChild: val === 0 ? false : prev.isChild,
                        }));
                      }}
                    />
                  </div>
                </div>
                <span className="child-config-summary">
                  {(() => {
                    const hc = getGuestHeadcount(editingGuest);
                    return `Total grupo: ${hc.total} pax (${hc.adults} ${hc.adults === 1 ? 'adulto' : 'adultos'} • ${hc.children} ${hc.children === 1 ? 'niño' : 'niños'})`;
                  })()}
                </span>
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
                    onChange={(e) => {
                      const nextComp = Math.max(0, parseInt(e.target.value, 10) || 0);
                      const maxPax = 1 + nextComp;
                      setEditingGuest((prev) => ({
                        ...prev,
                        companions: nextComp,
                        maxAllowedSeats: Math.max(Number(prev.maxAllowedSeats) || 1, maxPax),
                        childrenCount: Math.min(Number(prev.childrenCount) || 0, maxPax),
                      }));
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>Estado / Lista</label>
                  <select
                    value={editingGuest.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value;
                      const cannotSeat = nextStatus === UNDECIDED_GUEST_STATUS || nextStatus === DECLINED_GUEST_STATUS;
                      setEditingGuest({
                        ...editingGuest,
                        status: nextStatus,
                        tableId: cannotSeat ? null : editingGuest.tableId
                      });
                    }}
                  >
                    <option value="Pendiente">Pendiente (Lista oficial)</option>
                    <option value="Confirmado">Confirmado (Lista oficial)</option>
                    <option value="Rechazado">Rechazado</option>
                    <option value={UNDECIDED_GUEST_STATUS}>⏳ Por Decidir (Lista B)</option>
                  </select>
                </div>
              </div>

              {editingGuest.status === UNDECIDED_GUEST_STATUS && (
                <div className="form-row undecided-meta-box">
                  <div className="form-group">
                    <label>Prioridad para invitar</label>
                    <select
                      value={editingGuest.priority || 'Media'}
                      onChange={(e) => setEditingGuest({ ...editingGuest, priority: e.target.value })}
                    >
                      <option value="Alta">🔥 Alta (primera opción si hay lugar)</option>
                      <option value="Media">⭐ Media (a evaluar)</option>
                      <option value="Baja">💬 Baja (opcional)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Vínculo / Grupo</label>
                    <select
                      value={editingGuest.relationGroup || 'General'}
                      onChange={(e) => setEditingGuest({ ...editingGuest, relationGroup: e.target.value })}
                    >
                      <option value="General">General</option>
                      <option value="Familia Yanet">Familia Yanet</option>
                      <option value="Familia Julián">Familia Julián</option>
                      <option value="Amigos">Amigos</option>
                      <option value="Trabajo">Trabajo / Facultad</option>
                      <option value="Otros">Otros</option>
                    </select>
                  </div>
                </div>
              )}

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

                {editingGuest.status !== UNDECIDED_GUEST_STATUS && editingGuest.status !== DECLINED_GUEST_STATUS && (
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
                )}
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

        .guests-module-container.is-floor-wide {
          max-width: 1840px;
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
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 210px), 1fr));
          gap: 0.9rem;
          margin-bottom: 2rem;
        }

        .child-pill-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.22rem;
          font-size: 0.68rem;
          font-weight: 700;
          color: #9A5B13;
          background: #FFF7E8;
          border: 1px solid rgba(154, 91, 19, 0.25);
          padding: 0.1rem 0.46rem;
          border-radius: 999px;
          white-space: nowrap;
        }

        .family-member-chip.is-child-chip,
        .family-member-tag-editable.is-child-chip {
          background: #FFF7E8;
          border-color: rgba(154, 91, 19, 0.35);
          color: #7C440D;
        }

        .member-child-toggle {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.72rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          opacity: 0.55;
          padding: 0;
        }

        .member-child-toggle:hover,
        .member-child-toggle.active {
          opacity: 1;
          background: #FFF7E8;
          border-color: #D97706;
        }

        .child-config-box {
          background: #FFFBF3;
          border: 1px solid rgba(184, 107, 88, 0.28);
          border-radius: var(--radius-md);
          padding: 0.75rem 0.95rem;
          margin-bottom: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .child-config-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .child-count-control {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
        }

        .child-count-control label {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin: 0;
          white-space: nowrap;
        }

        .guests-module-container .child-count-control input[type="number"] {
          width: 68px;
          padding: 0.35rem 0.5rem;
          text-align: center;
          font-weight: 700;
        }

        .child-config-summary {
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--burgundy-800);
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

        /* VISTA RÁPIDA INTERACTIVA DEL SALÓN (EN ORGANIZADOR DE MESAS) */
        .salon-preview-card {
          padding: 1.45rem 1.65rem;
          background: linear-gradient(180deg, #FFFFFF 0%, #FAF5EE 100%);
          border: 1px solid var(--border-gold-subtle);
        }

        .salon-preview-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 1.15rem;
        }

        .salon-preview-empty {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.85rem;
          padding: 2rem 1rem;
          background: #FAF8F5;
          border: 1px dashed var(--border-gold);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-size: 0.88rem;
          flex-wrap: wrap;
        }

        .salon-mini-map-outer {
          position: relative;
          width: 100%;
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-md);
          overflow: hidden;
          background: #FAF7F2;
        }

        .salon-mini-stage-scaled {
          position: relative;
          background: #FAF7F2;
          background-image:
            radial-gradient(rgba(184, 107, 88, 0.25) 1px, transparent 1px);
          background-size: 24px 24px;
        }

        .salon-mini-element-exact {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 6;
          border-width: 2px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0.35rem 0.6rem;
          pointer-events: none;
          box-shadow: 0 4px 12px rgba(45, 16, 22, 0.06);
        }

        .salon-mini-element-exact.dj,
        .salon-mini-element-exact.entrance {
          border-radius: 999px;
        }

        .salon-mini-el-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          max-width: 100%;
          overflow: hidden;
        }

        .salon-mini-el-title {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          line-height: 1.2;
        }

        .salon-mini-el-sub {
          font-size: 1rem;
          font-style: italic;
          opacity: 0.85;
          margin-top: 0.1rem;
        }

        .salon-mini-table-exact {
          cursor: pointer;
        }

        .salon-mini-table-exact:hover {
          box-shadow: 0 0 0 4px rgba(91, 19, 34, 0.24), 0 10px 24px rgba(91, 19, 34, 0.18);
          z-index: 25;
        }

        .salon-mini-stage {
          position: absolute;
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--burgundy-900);
          color: var(--champagne-100);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          padding: 0.25rem 0.9rem;
          border-radius: 999px;
          border: 1px solid var(--gold-500);
          z-index: 2;
          white-space: nowrap;
        }

        .salon-mini-zone {
          position: absolute;
          top: 10px;
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--burgundy-800);
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.2rem 0.55rem;
          border-radius: 999px;
          z-index: 2;
        }
        .salon-mini-zone.left { left: 12px; }
        .salon-mini-zone.right { right: 12px; }

        .salon-mini-dancefloor {
          position: absolute;
          top: 52%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 170px;
          height: 92px;
          background: rgba(255, 255, 255, 0.72);
          border: 1.5px dashed var(--gold-500);
          border-radius: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 1;
        }

        .salon-mini-dancefloor span {
          font-size: 0.63rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: var(--burgundy-800);
        }

        .salon-mini-dancefloor small {
          font-family: var(--font-display);
          font-style: italic;
          font-size: 0.95rem;
          color: var(--gold-700);
        }

        .salon-mini-entrance {
          position: absolute;
          bottom: 8px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: var(--text-muted);
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.16rem 0.7rem;
          border-radius: 999px;
          z-index: 2;
          white-space: nowrap;
        }

        .salon-mini-table {
          position: absolute;
          transform: translate(-50%, -50%);
          background: #FFFFFF;
          border: 2.5px solid var(--burgundy-700);
          box-shadow: 0 4px 12px rgba(91, 19, 34, 0.12);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0.3rem 0.5rem;
          z-index: 10;
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .salon-mini-table:hover {
          transform: translate(-50%, -50%) scale(1.06);
          box-shadow: 0 8px 20px rgba(91, 19, 34, 0.22);
          z-index: 20;
        }

        .salon-mini-table.round {
          width: 78px;
          height: 78px;
          border-radius: 50%;
        }

        .salon-mini-table.square {
          width: 76px;
          height: 76px;
          border-radius: 12px;
        }

        .salon-mini-table.rectangular {
          min-width: 108px;
          height: 58px;
          border-radius: 12px;
        }

        .salon-mini-table.presidential {
          min-width: 145px;
          height: 52px;
          border-radius: 999px;
          background: linear-gradient(180deg, #FFFFFF 0%, #FFF9F2 100%);
        }

        .salon-mini-table.full {
          background: var(--burgundy-50);
        }

        .salon-mini-table-name {
          font-size: 0.67rem;
          font-weight: 700;
          color: var(--burgundy-900);
          line-height: 1.15;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .salon-mini-table-pax {
          font-size: 0.62rem;
          font-weight: 600;
          color: var(--gold-700);
          margin-top: 0.1rem;
        }

        .salon-mini-element {
          position: absolute;
          border-width: 1.5px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0.15rem 0.35rem;
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          pointer-events: none;
          z-index: 4;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* VISTA 2: FLOORPLAN 2D */
        .floorplan-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 310px;
          gap: 1.2rem;
          align-items: start;
        }

        .floorplan-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.85rem 1.2rem;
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
          width: 100%;
          min-height: 750px;
          height: 1050px;
          background: #FAF7F2;
          background-image:
            radial-gradient(rgba(184, 107, 88, 0.25) 1px, transparent 1px);
          background-size: 24px 24px;
          border: 1px solid var(--border-gold-subtle);
          border-top: none;
          overflow: hidden;
          cursor: default;
        }

        .salon-corner-marker {
          position: absolute;
          top: 14px;
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--burgundy-800);
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.28rem 0.72rem;
          border-radius: var(--radius-pill);
          pointer-events: none;
          z-index: 2;
        }
        .salon-corner-marker.left { left: 16px; }
        .salon-corner-marker.right { right: 16px; }

        .dj-booth-marker {
          position: absolute;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(68, 12, 24, 0.92);
          color: var(--champagne-100);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          padding: 0.34rem 1.15rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--gold-500);
          pointer-events: none;
          z-index: 2;
          white-space: nowrap;
        }

        .dance-floor-marker {
          position: absolute;
          top: 52%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 220px;
          height: 165px;
          background: rgba(255, 255, 255, 0.8);
          border: 2px dashed var(--gold-500);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 1;
          box-shadow: 0 8px 30px rgba(91, 19, 34, 0.04);
        }

        .salon-entrance-marker {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(255, 255, 255, 0.92);
          color: var(--text-secondary);
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          padding: 0.26rem 0.95rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--border-gold-subtle);
          pointer-events: none;
          z-index: 2;
          white-space: nowrap;
        }

        .dance-title {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--burgundy-800);
        }

        .dance-sub {
          font-size: 1.18rem;
          color: var(--gold-700);
          margin-top: 0.2rem;
        }

        .floor-empty-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.8rem;
          background: rgba(250, 247, 242, 0.75);
          z-index: 25;
          text-align: center;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .floorplan-legend-bar {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          padding: 0.65rem 1rem;
          background: #FFF;
          border: 1px solid var(--border-gold-subtle);
          border-top: none;
          border-radius: 0 0 var(--radius-md) var(--radius-md);
          font-size: 0.74rem;
          color: var(--text-secondary);
        }

        .floorplan-legend-bar span {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }
        .legend-dot.occupied { background: var(--burgundy-700); }
        .legend-dot.empty { background: #D6C7B8; border: 1px solid rgba(91, 19, 34, 0.2); }
        .legend-dot.selected { background: #FFF; border: 2.5px solid var(--burgundy-700); }

        /* NODO VISUAL DE MESA EN PLANO */
        .table-visual-node {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 10;
          cursor: grab;
          user-select: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          box-shadow: 0 8px 22px rgba(91, 19, 34, 0.11);
          background: #FFF;
          transition: box-shadow 0.15s ease, border-color 0.15s ease;
        }
        .table-visual-node:active {
          cursor: grabbing;
          z-index: 60;
        }

        .table-visual-node.round {
          width: 108px;
          height: 108px;
          border-radius: 50%;
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.rectangular {
          width: 146px;
          height: 86px;
          border-radius: var(--radius-md);
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.square {
          width: 102px;
          height: 102px;
          border-radius: var(--radius-md);
          border: 3px solid var(--burgundy-700);
        }

        .table-visual-node.presidential {
          width: 176px;
          height: 82px;
          border-radius: var(--radius-pill);
          border: 3px solid var(--gold-500);
          background: linear-gradient(180deg, #FFFFFF 0%, #FFF9F2 100%);
        }

        .table-visual-node.selected {
          box-shadow: 0 0 0 4px rgba(91, 19, 34, 0.24), 0 10px 26px rgba(91, 19, 34, 0.18);
          z-index: 40;
        }

        .table-visual-node.full {
          background: #FFF7F8;
        }

        .table-center-content {
          padding: 0.3rem 0.45rem;
          max-width: 100%;
          overflow: hidden;
        }

        .table-visual-name {
          display: block;
          font-weight: 700;
          font-size: 0.76rem;
          color: var(--burgundy-900);
          line-height: 1.15;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .table-visual-capacity {
          display: block;
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--gold-700);
          margin-top: 0.15rem;
        }

        .table-visual-groups {
          display: inline-block;
          font-size: 0.62rem;
          font-weight: 600;
          color: var(--burgundy-700);
          background: var(--burgundy-50);
          padding: 0.05rem 0.4rem;
          border-radius: 999px;
          margin-top: 0.18rem;
        }

        .chairs-indicator {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .chair-dot {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          border: 1.5px solid #FFFFFF;
          box-shadow: 0 1px 3px rgba(45, 16, 22, 0.2);
        }
        .chair-dot.occupied { background: var(--burgundy-700); }
        .chair-dot.empty { background: #D6C7B8; }

        .floor-unassigned-quick {
          margin-top: 0.4rem;
        }

        .floor-unassigned-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          margin-top: 0.4rem;
        }

        .floor-quick-seat-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--burgundy-800);
          background: var(--champagne-100);
          border: 1px solid rgba(184, 107, 88, 0.35);
          padding: 0.26rem 0.58rem;
          border-radius: 999px;
          cursor: pointer;
        }

        .floor-quick-seat-btn:hover {
          background: var(--burgundy-700);
          color: #FFFFFF;
          border-color: var(--burgundy-700);
        }

        .floor-quick-seat-btn small {
          opacity: 0.8;
          font-weight: 600;
        }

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

        /* ========================================= */
        /* VISTA 4: INVITADOS POR DECIDIR (LISTA B)  */
        /* ========================================= */
        .subtab-undecided:not(.active) {
          color: #9A5B13;
        }

        .undecided-view {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .undecided-hero-card {
          padding: 1.4rem 1.6rem;
          border: 1px solid rgba(184, 107, 88, 0.35);
          background: linear-gradient(135deg, #FFFDF9 0%, #FDF6EE 100%);
        }

        .undecided-hero-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 1.1rem;
        }

        .undecided-hero-title {
          font-size: 1.38rem;
          color: var(--burgundy-900);
          margin: 0 0 0.25rem 0;
        }

        .undecided-hero-actions {
          display: flex;
          gap: 0.55rem;
          flex-wrap: wrap;
        }

        .undecided-stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.9rem;
        }

        .undecided-stat-box {
          background: #FFFFFF;
          border: 1px solid rgba(184, 107, 88, 0.22);
          border-radius: var(--radius-md);
          padding: 0.9rem 1.05rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .undecided-stat-label {
          font-size: 0.67rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #8A5A44;
          text-transform: uppercase;
        }

        .undecided-stat-val {
          font-size: 1.1rem;
          color: var(--burgundy-900);
          font-weight: 700;
        }

        .undecided-stat-sub {
          font-size: 0.76rem;
          color: var(--text-muted);
          line-height: 1.35;
        }

        .undecided-priority-summary {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
          margin: 0.2rem 0;
        }

        .priority-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.16rem 0.55rem;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
        }
        .priority-pill.alta {
          background: #FEE2E2;
          color: #991B1B;
          border: 1px solid rgba(153, 27, 27, 0.2);
        }
        .priority-pill.media {
          background: #FEF3C7;
          color: #92400E;
          border: 1px solid rgba(146, 64, 14, 0.22);
        }
        .priority-pill.baja {
          background: #F3F4F6;
          color: #4B5563;
          border: 1px solid rgba(75, 85, 99, 0.2);
        }

        .relation-pill {
          display: inline-flex;
          align-items: center;
          padding: 0.16rem 0.55rem;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 600;
          background: #F8EFE8;
          color: var(--burgundy-800);
          border: 1px solid rgba(110, 20, 40, 0.14);
        }

        .undecided-empty-card {
          text-align: center;
          padding: 3.2rem 1.5rem;
        }

        .undecided-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
        }

        .undecided-guest-card {
          padding: 1.1rem 1.2rem;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
          border: 1px solid rgba(184, 107, 88, 0.25);
          background: #FFFFFF;
        }

        .undecided-card-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.6rem;
        }

        .undecided-card-badges {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
          margin-bottom: 0.35rem;
        }

        .undecided-card-name {
          margin: 0;
          font-size: 1.02rem;
          font-weight: 700;
          color: var(--burgundy-900);
          line-height: 1.25;
        }

        .undecided-card-note {
          margin: 0;
          font-size: 0.8rem;
          color: var(--text-secondary);
          background: #FAF7F2;
          padding: 0.55rem 0.7rem;
          border-radius: 8px;
          border-left: 3px solid #B86B58;
          line-height: 1.4;
        }

        .undecided-card-footer {
          margin-top: auto;
          padding-top: 0.65rem;
          border-top: 1px dashed rgba(184, 107, 88, 0.28);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
        }

        .undecided-promote-btn {
          flex: 1;
          justify-content: center;
        }

        .undecided-meta-box {
          padding: 0.75rem 0.9rem;
          background: #FDF6EE;
          border: 1px solid rgba(184, 107, 88, 0.28);
          border-radius: var(--radius-md);
          margin-bottom: 1rem;
        }

        .undecided-meta-box .form-group {
          margin-bottom: 0;
        }

        @media (max-width: 900px) {
          .floorplan-layout { grid-template-columns: 1fr; }
          .module-top-bar { flex-direction: column; align-items: stretch; }
          .subtabs-pill { width: 100%; justify-content: space-between; overflow-x: auto; }
        }
      `}</style>
    </div>
  );
};