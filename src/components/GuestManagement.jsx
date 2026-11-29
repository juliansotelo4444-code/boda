import React, { useState, useRef } from 'react';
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
  Calendar
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { exportGuestsToCsv } from '../utils/exportCsv';
import { QrPassModal } from './QrPassModal';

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
    addTable
  } = useWedding();
  const { toast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState('floor'); // 'floor' | 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [eventFilter, setEventFilter] = useState('todos'); // 'todos' | 'civil' | 'party'
  const [menuFilter, setMenuFilter] = useState('todos');

  const [selectedTableId, setSelectedTableId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [qrGuest, setQrGuest] = useState(null);
  const [tableCapacityError, setTableCapacityError] = useState(null);

  const handleTableCapacityChange = (tableId, newCapacity) => {
    if (newCapacity < 1) return;
    const res = updateTable(tableId, { capacity: Number(newCapacity) });
    if (!res.success) {
      setTableCapacityError(res.error);
      toast.error('Capacidad menor a los comensales ya sentados');
    } else {
      setTableCapacityError(null);
    }
  };

  // Formulario nuevo invitado
  const [newGuestForm, setNewGuestForm] = useState({
    name: '',
    phone: '',
    maxAllowedSeats: 2,
    companions: 0,
    attendingCivil: true,
    attendingParty: true,
    status: 'Pendiente',
    menu: 'Tradicional',
    notes: '',
    tableId: ''
  });

  // Arrastre de mesas en Canvas
  const [draggingTable, setDraggingTable] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  const handleMouseDownTable = (e, table) => {
    e.stopPropagation();
    setSelectedTableId(table.id);
    const canvasRect = canvasRef.current.getBoundingClientRect();
    setDraggingTable(table.id);
    setDragOffset({
      x: e.clientX - canvasRect.left - table.x,
      y: e.clientY - canvasRect.top - table.y
    });
  };

  const handleMouseMoveCanvas = (e) => {
    if (!draggingTable) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(20, Math.min(canvasRect.width - 120, e.clientX - canvasRect.left - dragOffset.x));
    const newY = Math.max(20, Math.min(canvasRect.height - 120, e.clientY - canvasRect.top - dragOffset.y));
    updateTablePosition(draggingTable, Math.round(newX), Math.round(newY));
  };

  const handleMouseUpCanvas = () => {
    setDraggingTable(null);
  };

  // Filtrado combinado de invitados
  const filteredGuests = (data.guests || []).filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (g.notes && g.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (g.passCode && g.passCode.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'todos' || g.status === statusFilter;
    const matchesEvent =
      eventFilter === 'todos' ||
      (eventFilter === 'civil' && g.attendingCivil !== false) ||
      (eventFilter === 'party' && g.attendingParty !== false);
    const matchesMenu = menuFilter === 'todos' || (g.menu || 'Tradicional') === menuFilter;

    return matchesSearch && matchesStatus && matchesEvent && matchesMenu;
  });

  const selectedTable = data.tables.find((t) => t.id === selectedTableId);
  const seatedGuests = selectedTable ? data.guests.filter((g) => g.tableId === selectedTable.id) : [];

  const handleCreateGuest = (e) => {
    e.preventDefault();
    if (!newGuestForm.name.trim()) return;
    addGuest({
      ...newGuestForm,
      maxAllowedSeats: Number(newGuestForm.maxAllowedSeats) || 1 + (Number(newGuestForm.companions) || 0)
    });
    toast.success(`Invitado "${newGuestForm.name}" agregado con Pase QR`);
    setNewGuestForm({
      name: '',
      phone: '',
      maxAllowedSeats: 2,
      companions: 0,
      attendingCivil: true,
      attendingParty: true,
      status: 'Pendiente',
      menu: 'Tradicional',
      notes: '',
      tableId: ''
    });
    setIsAddModalOpen(false);
  };

  const handleExportCsv = () => {
    if (filteredGuests.length === 0) {
      toast.info('No hay invitados visibles para exportar');
      return;
    }
    exportGuestsToCsv(filteredGuests, data.tables);
    toast.success(`Exportados ${filteredGuests.length} registros a CSV / Excel`);
  };

  const totalConfirmedPeople = (data.guests || [])
    .filter((g) => g.status === 'Confirmado')
    .reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);
  const totalCivilPeople = (data.guests || [])
    .filter((g) => g.status === 'Confirmado' && g.attendingCivil !== false)
    .reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);
  const totalPartyPeople = (data.guests || [])
    .filter((g) => g.status === 'Confirmado' && g.attendingParty !== false)
    .reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0);

  return (
    <div className="guests-module-container animate-fade-in">
      {/* HEADER Y SELECTOR DE VISTA */}
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">ORGANIZACIÓN DE ESPACIOS, RSVP &amp; PASES QR</span>
          <h2 className="module-title font-serif">Gestión de Invitados y Mesas</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Confirmados: <strong>{totalConfirmedPeople}</strong> pax • Civil (8/10): <strong>{totalCivilPeople}</strong> • Fiesta (9/10): <strong>{totalPartyPeople}</strong>
          </p>
        </div>

        <div className="subtabs-pill">
          <button
            type="button"
            className={`subtab-btn ${activeSubTab === 'floor' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('floor')}
          >
            <Move size={15} /> Mapa del Salón
          </button>
          <button
            type="button"
            className={`subtab-btn ${activeSubTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('list')}
          >
            <Users size={15} /> Lista RSVP ({data.guests.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary btn-sm" onClick={handleExportCsv}>
            <Download size={15} /> Exportar CSV / Excel
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={15} /> Agregar Invitado
          </button>
        </div>
      </div>

      {/* SUBPESTAÑA 1: MAPA DINÁMICO DEL SALÓN (DRAG AND DROP) */}
      {activeSubTab === 'floor' && (
        <div className="floorplan-layout">
          <div className="floorplan-main">
            <div className="floorplan-toolbar">
              <span className="floorplan-hint">
                💡 <strong>Salón 9 Oct:</strong> Arrastra cualquier mesa para distribuir el espacio o haz clic para gestionar comensales.
              </span>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  const num = data.tables.length;
                  addTable({
                    name: `Mesa ${num}`,
                    capacity: 8,
                    shape: 'round',
                    x: 100 + ((num * 30) % 400),
                    y: 100 + ((num * 40) % 300)
                  });
                  toast.success(`Mesa ${num} añadida al salón`);
                }}
              >
                <Plus size={14} /> Añadir Mesa
              </button>
            </div>

            {/* CANVAS INTERACTIVO */}
            <div
              className="floor-canvas"
              ref={canvasRef}
              onMouseMove={handleMouseMoveCanvas}
              onMouseUp={handleMouseUpCanvas}
              onMouseLeave={handleMouseUpCanvas}
            >
              {/* PISTA DE BAILE CENTRAL */}
              <div className="dance-floor-marker">
                <span className="dance-title">✨ PISTA DE BAILE &amp; DJ ✨</span>
                <span className="dance-sub font-display">
                  <em>{data.couple?.groom || 'Julián'} &amp; {data.couple?.bride || 'Yanet'}</em>
                </span>
              </div>

              {/* MESAS RENDERIZADAS */}
              {data.tables.map((table) => {
                const isSelected = selectedTableId === table.id;
                const occupants = data.guests.filter((g) => g.tableId === table.id);
                const totalPeople = occupants.reduce((acc, g) => acc + 1 + (g.companions || 0), 0);
                const isFull = totalPeople >= table.capacity;

                return (
                  <div
                    key={table.id}
                    className={`table-visual-node ${table.shape} ${isSelected ? 'selected' : ''} ${isFull ? 'full' : ''}`}
                    style={{
                      transform: `translate(${table.x}px, ${table.y}px)`,
                      borderColor: table.color || 'var(--burgundy-700)'
                    }}
                    onMouseDown={(e) => handleMouseDownTable(e, table)}
                  >
                    <div className="table-center-content">
                      <span className="table-visual-name">{table.name}</span>
                      <span className="table-visual-capacity">
                        {totalPeople} / {table.capacity} pax
                      </span>
                    </div>

                    <div className="chairs-indicator">
                      {Array.from({ length: Math.min(table.capacity, 10) }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`chair-dot ${idx < totalPeople ? 'occupied' : 'empty'}`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PANEL LATERAL DE MESA SELECCIONADA */}
          <div className="floorplan-sidebar card-luxury">
            {selectedTable ? (
              <div className="table-details-panel">
                <div className="panel-title-wrap" style={{ borderBottom: '1px solid var(--border-gold-subtle)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <span className="badge-burgundy badge">{selectedTable.shape.toUpperCase()}</span>
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      title="Eliminar mesa del salón"
                      onClick={() => {
                        if (window.confirm(`¿Estás seguro de eliminar la mesa "${selectedTable.name}"? Los invitados asignados volverán a estar sin mesa.`)) {
                          deleteTable(selectedTable.id);
                          setSelectedTableId(null);
                          toast.info('Mesa eliminada del salón');
                        }
                      }}
                      style={{ width: 'auto', padding: '0.25rem 0.6rem', borderRadius: '9999px', fontSize: '0.75rem' }}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>

                  <div style={{ marginBottom: '0.8rem' }}>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      NOMBRE DE LA MESA:
                    </label>
                    <input
                      type="text"
                      className="input-luxury"
                      value={selectedTable.name}
                      onChange={(e) => updateTable(selectedTable.id, { name: e.target.value })}
                      style={{ fontSize: '0.96rem', fontWeight: 700, padding: '0.45rem 0.65rem', color: 'var(--burgundy-800)' }}
                    />
                  </div>

                  <div style={{ marginBottom: '0.8rem' }}>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                      FORMA DE LA MESA:
                    </label>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      {[
                        { id: 'round', label: '⭕ Redonda' },
                        { id: 'rectangular', label: '▭ Rect.' },
                        { id: 'presidential', label: '👑 Nupcial' }
                      ].map((shape) => (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => updateTable(selectedTable.id, { shape: shape.id })}
                          style={{
                            flex: 1,
                            padding: '0.35rem',
                            fontSize: '0.73rem',
                            fontWeight: selectedTable.shape === shape.id ? 700 : 500,
                            borderRadius: '8px',
                            border: selectedTable.shape === shape.id ? '2px solid var(--burgundy-700)' : '1px solid var(--border-gold-subtle)',
                            background: selectedTable.shape === shape.id ? 'var(--burgundy-50)' : '#FFF',
                            color: selectedTable.shape === shape.id ? 'var(--burgundy-800)' : 'var(--text-secondary)',
                          }}
                        >
                          {shape.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CONTROL DE CAPACIDAD MÁXIMA (+ / -) */}
                  <div style={{ background: 'var(--surface-card-subtle)', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--border-gold-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--burgundy-800)' }}>
                          CAPACIDAD MÁXIMA
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Sentados: <strong>{seatedGuests.reduce((acc, g) => acc + 1 + (Number(g.companions) || 0), 0)} pax</strong>
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={() => handleTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) - 1)}
                          style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border-gold-subtle)', background: '#FFF', fontWeight: 700 }}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={selectedTable.capacity || 10}
                          onChange={(e) => handleTableCapacityChange(selectedTable.id, Number(e.target.value))}
                          min="1"
                          max="30"
                          style={{ width: '44px', textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', border: '1px solid var(--border-gold)', borderRadius: '8px', padding: '0.2rem' }}
                        />
                        <button
                          type="button"
                          onClick={() => handleTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) + 1)}
                          style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid var(--border-gold-subtle)', background: '#FFF', fontWeight: 700 }}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {tableCapacityError && (
                      <div style={{ marginTop: '0.6rem', padding: '0.5rem', borderRadius: '8px', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', fontSize: '0.74rem', lineHeight: 1.3 }}>
                        ⚠️ {tableCapacityError}
                      </div>
                    )}
                  </div>
                </div>

                <div className="seated-guests-list">
                  <span className="section-label">Invitados sentados en esta mesa:</span>
                  {seatedGuests.length === 0 ? (
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>No hay invitados asignados aún a esta mesa.</p>
                  ) : (
                    seatedGuests.map((guest) => (
                      <div key={guest.id} className="seated-guest-row">
                        <div className="guest-row-info">
                          <strong>{guest.name}</strong>
                          {guest.companions > 0 && <span className="comp-tag">+{guest.companions}</span>}
                          <div className="guest-menu-tag">🍴 {guest.menu}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            title="Ver Pase QR"
                            onClick={() => setQrGuest(guest)}
                            style={{ width: '26px', height: '26px' }}
                          >
                            <QrCode size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            title="Editar invitado"
                            onClick={() => setEditingGuest({ ...guest })}
                            style={{ width: '26px', height: '26px' }}
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            title="Quitar de esta mesa"
                            onClick={() => assignGuestToTable(guest.id, null)}
                            style={{ width: '26px', height: '26px' }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="assign-more-wrap">
                  <span className="section-label">Asignar otro invitado aquí:</span>
                  <select
                    className="select-custom"
                    onChange={(e) => {
                      if (e.target.value) {
                        assignGuestToTable(e.target.value, selectedTable.id);
                        e.target.value = '';
                        toast.success('Invitado ubicado en la mesa');
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>Seleccionar invitado...</option>
                    {data.guests
                      .filter((g) => g.tableId !== selectedTable.id)
                      .map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} {g.tableId ? `(Mover de ${data.tables.find((t) => t.id === g.tableId)?.name || 'otra'})` : '(Sin mesa)'}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="no-table-selected">
                <div className="select-table-icon">🪑</div>
                <h4>Ninguna mesa seleccionada</h4>
                <p>Haz clic en cualquiera de las mesas del plano para gestionar su capacidad máxima y comensales.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBPESTAÑA 2: LISTA GENERAL & FILTROS AVANZADOS */}
      {activeSubTab === 'list' && (
        <div className="guest-list-layout">
          <div className="filters-bar card-luxury">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                placeholder="Buscar por nombre, nota o código QR..."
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

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <select
                className="table-mini-select"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                aria-label="Filtrar por evento"
              >
                <option value="todos">Todos los eventos</option>
                <option value="civil">Asiste Civil (8 Oct)</option>
                <option value="party">Asiste Fiesta (9 Oct)</option>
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
                  <th>Mesa</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
                      <Users size={38} color="var(--gold-500)" style={{ margin: '0 auto 0.8rem auto', display: 'block' }} />
                      <strong style={{ display: 'block', fontSize: '1.05rem', color: 'var(--burgundy-800)' }}>
                        No se encontraron invitados con estos filtros
                      </strong>
                      <p style={{ fontSize: '0.85rem', margin: '0.4rem 0 1.2rem 0' }}>
                        Agrega invitados manualmente o comparte el enlace RSVP para que confirmen en línea.
                      </p>
                      <button type="button" className="btn-primary btn-sm" onClick={() => setIsAddModalOpen(true)}>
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
                            <span style={{ fontSize: '0.72rem', color: 'var(--gold-700)', fontFamily: 'monospace' }}>
                              {guest.passCode || 'JY-PASS'}
                            </span>
                            {guest.notes && <span className="guest-note-hint"> • 💬 {guest.notes}</span>}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                            {guest.attendingCivil !== false && (
                              <span className="badge badge-burgundy" style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                                Civil 8/10
                              </span>
                            )}
                            {guest.attendingParty !== false && (
                              <span className="badge badge-gold" style={{ fontSize: '0.68rem', padding: '0.15rem 0.5rem' }}>
                                Fiesta 9/10
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <strong>{1 + (Number(guest.companions) || 0)}</strong>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}> / {maxSeats} cupos</span>
                        </td>
                        <td>
                          <span className={`status-badge-pill ${guest.status.toLowerCase()}`}>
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
                            onChange={(e) => assignGuestToTable(guest.id, e.target.value || null)}
                          >
                            <option value="">Sin Asignar</option>
                            {data.tables.map((t) => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <div className="action-buttons" style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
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
                              title="Editar invitado"
                              onClick={() => setEditingGuest({ ...guest })}
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon-subtle danger"
                              title="Eliminar invitado"
                              onClick={() => {
                                if (window.confirm(`¿Estás seguro de eliminar a "${guest.name}" de la lista de invitados?`)) {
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

      {/* MODAL CREAR INVITADO */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-dialog card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-serif">Añadir Nuevo Invitado</h3>
              <button type="button" className="btn-close" onClick={() => setIsAddModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateGuest} className="modal-form">
              <div className="form-group">
                <label>Nombre y Apellido / Familia *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Familia Rodríguez o Tío Roberto"
                  value={newGuestForm.name}
                  onChange={(e) => setNewGuestForm({ ...newGuestForm, name: e.target.value })}
                />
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
                  <label>Lugares asignados por invitación</label>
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
                  <label>Acompañantes confirmados</label>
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

              <div style={{ display: 'flex', gap: '1rem', padding: '0.65rem 0.9rem', background: 'var(--burgundy-50)', borderRadius: '10px', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newGuestForm.attendingCivil}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, attendingCivil: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  <Calendar size={13} /> Invitado al Civil (8 Oct)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newGuestForm.attendingParty}
                    onChange={(e) => setNewGuestForm({ ...newGuestForm, attendingParty: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  <Calendar size={13} /> Invitado a Fiesta (9 Oct)
                </label>
              </div>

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
                <label>Notas Privadas / Alergias</label>
                <input
                  type="text"
                  placeholder="Padrino, alergia al maní, amigos facultad..."
                  value={newGuestForm.notes}
                  onChange={(e) => setNewGuestForm({ ...newGuestForm, notes: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setIsAddModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Invitado</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR INVITADO EXISTENTE */}
      {editingGuest && (
        <div className="modal-backdrop" onClick={() => setEditingGuest(null)}>
          <div className="modal-dialog card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-serif">Editar Invitado</h3>
              <button type="button" className="btn-close" onClick={() => setEditingGuest(null)}>✕</button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateGuest(editingGuest.id, {
                  name: editingGuest.name,
                  phone: editingGuest.phone,
                  maxAllowedSeats: parseInt(editingGuest.maxAllowedSeats, 10) || 1,
                  companions: parseInt(editingGuest.companions, 10) || 0,
                  attendingCivil: editingGuest.attendingCivil !== false,
                  attendingParty: editingGuest.attendingParty !== false,
                  status: editingGuest.status,
                  menu: editingGuest.menu,
                  notes: editingGuest.notes,
                  tableId: editingGuest.tableId || null
                });
                toast.success('Datos del invitado actualizados');
                setEditingGuest(null);
              }}
              className="modal-form"
            >
              <div className="form-group">
                <label>Nombre y Apellido *</label>
                <input
                  type="text"
                  required
                  value={editingGuest.name}
                  onChange={(e) => setEditingGuest({ ...editingGuest, name: e.target.value })}
                />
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
                  <label>Lugares asignados</label>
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

              <div style={{ display: 'flex', gap: '1rem', padding: '0.65rem 0.9rem', background: 'var(--burgundy-50)', borderRadius: '10px', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editingGuest.attendingCivil !== false}
                    onChange={(e) => setEditingGuest({ ...editingGuest, attendingCivil: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Asiste Civil (8 Oct)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editingGuest.attendingParty !== false}
                    onChange={(e) => setEditingGuest({ ...editingGuest, attendingParty: e.target.checked })}
                    style={{ width: 'auto' }}
                  />
                  Asiste Fiesta (9 Oct)
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Preferencia de Menú</label>
                  <select
                    value={editingGuest.menu}
                    onChange={(e) => setEditingGuest({ ...editingGuest, menu: e.target.value })}
                  >
                    <option value="Tradicional">Tradicional</option>
                    <option value="Vegetariano">Vegetariano</option>
                    <option value="Vegano">Vegano</option>
                    <option value="Celíaco">Celíaco / Gluten-Free</option>
                    <option value="Menú Infantil">Menú Infantil</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Mesa Asignada</label>
                  <select
                    value={editingGuest.tableId || ''}
                    onChange={(e) => setEditingGuest({ ...editingGuest, tableId: e.target.value || null })}
                  >
                    <option value="">Sin Asignar</option>
                    {data.tables.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Notas Privadas / Alergias</label>
                <input
                  type="text"
                  value={editingGuest.notes || ''}
                  onChange={(e) => setEditingGuest({ ...editingGuest, notes: e.target.value })}
                />
              </div>

              <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    if (window.confirm(`¿Estás seguro de eliminar a "${editingGuest.name}"?`)) {
                      deleteGuest(editingGuest.id);
                      toast.info('Invitado eliminado');
                      setEditingGuest(null);
                    }
                  }}
                  style={{ color: '#DC2626', borderColor: '#FCA5A5' }}
                >
                  Eliminar
                </button>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn-outline" onClick={() => setEditingGuest(null)}>Cancelar</button>
                  <button type="submit" className="btn-primary">Guardar Cambios</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PASE DIGITAL QR */}
      <QrPassModal
        isOpen={Boolean(qrGuest)}
        onClose={() => setQrGuest(null)}
        guest={qrGuest}
      />

      <style>{`
        .guests-module-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .subtabs-pill {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid var(--border-gold-subtle);
          padding: 4px;
          border-radius: var(--radius-pill);
          display: flex;
          gap: 4px;
        }
        .subtab-btn {
          padding: 0.48rem 1.05rem;
          border-radius: var(--radius-pill);
          font-size: 0.82rem;
          font-weight: 600;
          background: transparent;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 0.45rem;
        }
        .subtab-btn.active {
          background: var(--burgundy-700);
          color: #FCFBF9;
          box-shadow: 0 3px 10px rgba(110, 20, 40, 0.22);
        }
        .floorplan-layout {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 1.5rem;
        }
        .floorplan-main {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .floorplan-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--surface-card);
          padding: 0.8rem 1.2rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-gold-subtle);
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .floorplan-hint {
          font-size: 0.84rem;
          color: var(--text-secondary);
        }
        .floor-canvas {
          background-color: #FAF4EB;
          background-image:
            radial-gradient(rgba(196, 160, 98, 0.3) 1px, transparent 1px),
            linear-gradient(to right, rgba(196, 160, 98, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
          height: 600px;
          border-radius: var(--radius-lg);
          border: 1.5px dashed var(--gold-500);
          position: relative;
          overflow: hidden;
          user-select: none;
        }
        .dance-floor-marker {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 210px;
          height: 150px;
          background: rgba(255, 255, 255, 0.78);
          border: 1.5px solid var(--border-gold-bright);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          pointer-events: none;
        }
        .dance-title {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: var(--burgundy-700);
        }
        .dance-sub {
          font-size: 1.2rem;
          color: var(--gold-600);
        }
        .table-visual-node {
          position: absolute;
          top: 0;
          left: 0;
          cursor: grab;
          background: white;
          border: 2.5px solid var(--burgundy-700);
          box-shadow: var(--shadow-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .table-visual-node:active { cursor: grabbing; }
        .table-visual-node.round { width: 118px; height: 118px; border-radius: 50%; }
        .table-visual-node.rectangular { width: 148px; height: 88px; border-radius: 14px; }
        .table-visual-node.presidential {
          width: 170px;
          height: 68px;
          border-radius: 14px;
          background: linear-gradient(135deg, #FFFDF9 0%, #F9F1E4 100%);
        }
        .table-visual-node.selected {
          box-shadow: 0 0 0 4px var(--gold-400), 0 8px 24px rgba(110, 20, 40, 0.25);
        }
        .table-center-content { text-align: center; pointer-events: none; padding: 0 0.4rem; }
        .table-visual-name { display: block; font-size: 0.76rem; font-weight: 700; color: var(--burgundy-900); }
        .table-visual-capacity { font-size: 0.68rem; color: var(--text-muted); font-weight: 600; }
        .chairs-indicator {
          position: absolute;
          inset: -11px;
          pointer-events: none;
          display: flex;
          justify-content: space-around;
          align-items: center;
        }
        .chair-dot { width: 7px; height: 7px; border-radius: 50%; border: 1px solid var(--border-gold-subtle); }
        .chair-dot.occupied { background: var(--burgundy-700); }
        .chair-dot.empty { background: #E7E0D3; }
        .floorplan-sidebar { padding: 1.5rem; height: 650px; overflow-y: auto; }
        .no-table-selected { text-align: center; padding: 4rem 1rem; color: var(--text-muted); }
        .select-table-icon { font-size: 2.8rem; margin-bottom: 0.8rem; }
        .section-label {
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-weight: 700;
          color: var(--burgundy-700);
          display: block;
          margin-bottom: 0.55rem;
        }
        .seated-guest-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.55rem 0.75rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-sm);
          margin-bottom: 0.45rem;
        }
        .guest-row-info strong { font-size: 0.86rem; color: var(--text-primary); }
        .comp-tag {
          font-size: 0.68rem;
          background: var(--champagne-200);
          color: var(--burgundy-900);
          padding: 0.1rem 0.38rem;
          border-radius: 6px;
          margin-left: 0.35rem;
          font-weight: 700;
        }
        .guest-menu-tag { font-size: 0.72rem; color: var(--text-muted); }
        .assign-more-wrap {
          margin-top: 1.5rem;
          padding-top: 1.1rem;
          border-top: 1px solid var(--border-gold-subtle);
        }
        .filters-bar {
          padding: 1rem 1.25rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
          gap: 0.9rem;
          flex-wrap: wrap;
        }
        .search-input-wrap {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          background: var(--surface-cream);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-pill);
          padding: 0.42rem 0.95rem;
          flex: 1;
          min-width: 220px;
          max-width: 340px;
        }
        .search-icon { color: var(--gold-600); }
        .input-search { border: none; background: transparent; outline: none; width: 100%; font-size: 0.86rem; }
        .status-filter-pills { display: flex; gap: 0.4rem; }
        .pill-filter {
          background: var(--surface-cream);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.38rem 0.85rem;
          border-radius: var(--radius-pill);
          font-size: 0.78rem;
          color: var(--text-secondary);
          font-weight: 500;
        }
        .pill-filter.active {
          background: var(--burgundy-700);
          color: #FCFBF9;
          border-color: var(--burgundy-700);
        }
        .table-wrapper { overflow-x: auto; }
        .guests-table { width: 100%; border-collapse: collapse; text-align: left; min-width: 720px; }
        .guests-table th {
          padding: 0.9rem 1rem;
          background: var(--champagne-100);
          font-size: 0.73rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--burgundy-800);
          border-bottom: 1px solid var(--border-gold-subtle);
        }
        .guests-table td {
          padding: 0.9rem 1rem;
          border-bottom: 1px solid rgba(196, 160, 98, 0.14);
          font-size: 0.86rem;
        }
        .guest-name-cell strong { display: block; color: var(--burgundy-900); }
        .guest-note-hint { font-size: 0.74rem; color: var(--text-muted); }
        .status-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.22rem 0.65rem;
          border-radius: var(--radius-pill);
          font-size: 0.73rem;
          font-weight: 600;
        }
        .status-badge-pill.confirmado { background: #EDF7F0; color: #1B5E38; }
        .status-badge-pill.pendiente { background: #FFF7E8; color: #9A5B13; }
        .status-badge-pill.rechazado { background: #FEF2F2; color: #DC2626; }
        .menu-choice-tag { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.8rem; color: var(--text-secondary); }
        .table-mini-select {
          padding: 0.38rem 0.65rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-gold-subtle);
          font-size: 0.8rem;
          background: white;
          color: var(--text-primary);
        }
        @media (max-width: 960px) {
          .floorplan-layout { grid-template-columns: 1fr; }
          .floor-canvas { height: 460px; }
          .floorplan-sidebar { height: auto; }
        }
      `}</style>
    </div>
  );
};
