import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Bell,
  Calendar,
  User,
  CheckCircle,
  Clock,
  Trash2,
  Edit2,
  X,
  Save,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  MapPin
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { getWeddingMeta } from '../utils/weddingMeta';

export const TodoList = () => {
  const {
    data,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
    addTimelineEvent,
    updateTimelineEvent,
    deleteTimelineEvent,
    reorderTimelineEvents,
    sendTestNotification,
    notificationPermission,
    requestNotificationPermission
  } = useWedding();
  const { toast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState('timeline'); // 'timeline' | 'tasks'

  // --- ESTADOS ITINERARIO (CIVIL 8 OCT & FIESTA 9 OCT) ---
  const [selectedDay, setSelectedDay] = useState('party'); // 'civil' | 'party'
  const [draggedId, setDraggedId] = useState(null);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [newEventForm, setNewEventForm] = useState({
    day: 'party',
    startTime: '19:30',
    endTime: '20:30',
    title: '',
    location: '',
    description: '',
    icon: 'Clock',
    isPublic: true
  });

  const dayEvents = (data.timeline || [])
    .filter((ev) => (ev.day || 'party') === selectedDay)
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

  const moveEvent = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= dayEvents.length) return;
    const ids = dayEvents.map((e) => e.id);
    const [removed] = ids.splice(index, 1);
    ids.splice(targetIndex, 0, removed);
    reorderTimelineEvents(selectedDay, ids);
    toast.success('Orden del itinerario actualizado');
  };

  const handleDropEvent = (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    const ids = dayEvents.map((e) => e.id);
    const fromIdx = ids.indexOf(draggedId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [removed] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, removed);
    reorderTimelineEvents(selectedDay, ids);
    setDraggedId(null);
    toast.success('Itinerario reordenado');
  };

  // --- ESTADOS LISTA DE TAREAS ---
  const [filterAssigned, setFilterAssigned] = useState('todos');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    dueDate: '2027-08-15',
    assignedTo: 'Ambos',
    priority: 'Alta',
    category: 'General'
  });

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    addTask(newTaskForm);
    toast.success('Tarea agregada a los preparativos');
    setNewTaskForm({
      title: '',
      dueDate: '2027-08-15',
      assignedTo: 'Ambos',
      priority: 'Alta',
      category: 'General'
    });
    setShowAddForm(false);
  };

  const filteredTasks = (data.tasks || []).filter((t) => {
    if (filterAssigned === 'todos') return true;
    return t.assignedTo === filterAssigned || t.assignedTo === 'Ambos';
  });

  const completedCount = (data.tasks || []).filter((t) => t.completed).length;
  const progressPercent = data.tasks?.length ? Math.round((completedCount / data.tasks.length) * 100) : 0;

  const meta = getWeddingMeta(data);

  return (
    <div className="todo-module-container animate-fade-in">
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">CRONOGRAMA EN VIVO &amp; PREPARATIVOS</span>
          <h2 className="module-title font-serif">Itinerario del Evento &amp; Tareas</h2>
          <p className="module-desc">
            Organiza minuto a minuto el Civil ({meta.civil.parts.shortDate}) y la Fiesta ({meta.party.parts.shortDate}), más las tareas pendientes de {meta.bride} &amp; {meta.groom}.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', background: '#F6F1EA', padding: '4px', borderRadius: '9999px', border: '1px solid var(--border-gold-subtle)' }}>
          <button
            type="button"
            onClick={() => setActiveSubTab('timeline')}
            style={{
              padding: '0.48rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              background: activeSubTab === 'timeline' ? 'var(--burgundy-700)' : 'transparent',
              color: activeSubTab === 'timeline' ? '#FCFBF9' : 'var(--text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Clock size={14} /> Itinerario ({meta.summary.dualShort})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('tasks')}
            style={{
              padding: '0.48rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              background: activeSubTab === 'tasks' ? 'var(--burgundy-700)' : 'transparent',
              color: activeSubTab === 'tasks' ? '#FCFBF9' : 'var(--text-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <CheckSquare size={14} /> Tareas ({data.tasks.length})
          </button>
        </div>
      </div>

      {/* SUBPESTAÑA 1: ITINERARIO INTERACTIVO DUAL (DRAG & DROP) */}
      {activeSubTab === 'timeline' && (
        <div>
          <div className="card-luxury" style={{ padding: '1.15rem 1.4rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={selectedDay === 'civil' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
                onClick={() => setSelectedDay('civil')}
              >
                <Calendar size={14} /> Civil — {meta.civil.parts.weekdayFull} {meta.civil.parts.shortDate}
              </button>
              <button
                type="button"
                className={selectedDay === 'party' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
                onClick={() => setSelectedDay('party')}
              >
                <Calendar size={14} /> Fiesta — {meta.party.parts.weekdayFull} {meta.party.parts.shortDate}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Arrastra las tarjetas para reordenar
              </span>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => {
                  setNewEventForm({
                    day: selectedDay,
                    startTime: selectedDay === 'civil' ? '12:30' : '21:00',
                    endTime: '',
                    title: '',
                    location: '',
                    description: '',
                    icon: 'Clock',
                    isPublic: true
                  });
                  setShowAddEventModal(true);
                }}
              >
                <Plus size={14} /> Añadir Momento
              </button>
            </div>
          </div>

          {dayEvents.length === 0 ? (
            <div className="card-luxury" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
              <Clock size={38} color="var(--gold-500)" style={{ margin: '0 auto 0.75rem auto' }} />
              <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--burgundy-800)' }}>
                Sin momentos cargados para este día
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '0.35rem 0 1.2rem 0' }}>
                Añade horarios clave para que los invitados puedan consultar el cronograma en la web pública.
              </p>
              <button type="button" className="btn-primary btn-sm" onClick={() => setShowAddEventModal(true)}>
                <Plus size={14} /> Agregar Primer Momento
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {dayEvents.map((ev, idx) => (
                <div
                  key={ev.id}
                  draggable
                  onDragStart={() => setDraggedId(ev.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropEvent(ev.id)}
                  className="card-luxury"
                  style={{
                    padding: '1.15rem 1.35rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    cursor: 'grab',
                    borderLeft: `4px solid ${ev.isPublic !== false ? 'var(--burgundy-700)' : 'var(--text-muted)'}`,
                    opacity: draggedId === ev.id ? 0.55 : 1,
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }} title="Arrastrar para reordenar">
                    <GripVertical size={18} />
                  </div>

                  <div
                    style={{
                      minWidth: '92px',
                      background: 'var(--burgundy-50)',
                      color: 'var(--burgundy-800)',
                      padding: '0.45rem 0.75rem',
                      borderRadius: '12px',
                      textAlign: 'center',
                      border: '1px solid var(--border-burgundy-subtle)',
                      fontWeight: 700,
                      fontSize: '0.84rem'
                    }}
                  >
                    {ev.startTime} {ev.endTime ? `- ${ev.endTime}` : 'hs'}
                  </div>

                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <h4 className="font-serif" style={{ fontSize: '1.08rem', color: 'var(--burgundy-900)', margin: 0 }}>
                        {ev.title}
                      </h4>
                      {ev.location && (
                        <span className="badge badge-gold" style={{ fontSize: '0.7rem' }}>
                          <MapPin size={11} /> {ev.location}
                        </span>
                      )}
                      {ev.isPublic === false && (
                        <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>Solo Novios</span>
                      )}
                    </div>
                    {ev.description && (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title={ev.isPublic !== false ? 'Visible en Web Pública' : 'Oculto de Web Pública'}
                      onClick={() => updateTimelineEvent(ev.id, { isPublic: ev.isPublic === false })}
                    >
                      {ev.isPublic !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Subir"
                      disabled={idx === 0}
                      onClick={() => moveEvent(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Bajar"
                      disabled={idx === dayEvents.length - 1}
                      onClick={() => moveEvent(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Editar momento"
                      onClick={() => setEditingEvent({ ...ev })}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      title="Eliminar"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar "${ev.title}" del itinerario?`)) {
                          deleteTimelineEvent(ev.id);
                          toast.info('Momento eliminado del itinerario');
                        }
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBPESTAÑA 2: LISTA DE TAREAS (PREPARATIVOS) */}
      {activeSubTab === 'tasks' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={async () => {
                if (notificationPermission !== 'granted') {
                  await requestNotificationPermission();
                } else {
                  sendTestNotification(
                    'Recordatorio de Boda 💰',
                    'Revisa tus pagos y preparativos próximos.'
                  );
                  toast.success('Notificación de prueba enviada');
                }
              }}
            >
              <Bell size={15} /> Probar Alerta Push
            </button>
            <button type="button" className="btn-primary btn-sm" onClick={() => setShowAddForm(!showAddForm)}>
              <Plus size={15} /> Nueva Tarea
            </button>
          </div>

          <div className="progress-banner-card card-luxury">
            <div className="progress-info-row">
              <div>
                <strong>Progreso de Preparativos:</strong> {completedCount} de {data.tasks.length} tareas completadas
              </div>
              <span className="percent-badge">{progressPercent}%</span>
            </div>
            <div className="progress-track-todo">
              <div className="progress-fill-todo" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleCreateTask} className="task-add-card card-luxury animate-fade-in">
              <h3 className="font-serif" style={{ marginBottom: '1rem' }}>Planificar Nueva Tarea</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Descripción de la Tarea *</label>
                  <input
                    type="text"
                    className="input-luxury"
                    placeholder="Ej. Comprar souvenir y kit de medianoche"
                    required
                    value={newTaskForm.title}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Fecha Límite</label>
                  <input
                    type="date"
                    className="input-luxury"
                    value={newTaskForm.dueDate}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Asignado a:</label>
                  <select
                    className="select-custom"
                    value={newTaskForm.assignedTo}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, assignedTo: e.target.value })}
                  >
                    <option value="Ambos">Ambos Novios</option>
                    <option value="Julián">Julián</option>
                    <option value="Yanet">Yanet</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Prioridad:</label>
                  <select
                    className="select-custom"
                    value={newTaskForm.priority}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, priority: e.target.value })}
                  >
                    <option value="Urgente">Urgente</option>
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Categoría:</label>
                  <input
                    type="text"
                    className="input-luxury"
                    value={newTaskForm.category}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-outline" onClick={() => setShowAddForm(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Tarea</button>
              </div>
            </form>
          )}

          <div className="tasks-filter-bar">
            <span className="filter-title">Responsable:</span>
            <div className="filter-pills">
              {['todos', 'Julián', 'Yanet', 'Ambos'].map((resp) => (
                <button
                  key={resp}
                  type="button"
                  className={`filter-btn ${filterAssigned === resp ? 'active' : ''}`}
                  onClick={() => setFilterAssigned(resp)}
                >
                  {resp === 'todos' ? 'Todas' : resp}
                </button>
              ))}
            </div>
          </div>

          <div className="timeline-tasks-list">
            {filteredTasks.length === 0 ? (
              <div className="card-luxury" style={{ textAlign: 'center', padding: '3.2rem 1.5rem', color: 'var(--text-muted)' }}>
                <CheckSquare size={38} color="var(--gold-500)" style={{ margin: '0 auto 0.8rem auto', display: 'block' }} />
                <h4 className="font-serif" style={{ fontSize: '1.25rem', color: 'var(--burgundy-800)' }}>
                  Sin tareas registradas
                </h4>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: '0.35rem 0 1.2rem 0' }}>
                  Crea tu primera tarea haciendo clic en "Nueva Tarea".
                </p>
                <button type="button" className="btn-primary btn-sm" onClick={() => setShowAddForm(true)}>
                  <Plus size={14} /> Crear Primera Tarea
                </button>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div key={task.id} className={`task-timeline-card card-luxury ${task.completed ? 'is-done' : ''}`}>
                  <button
                    type="button"
                    className={`checkbox-circle ${task.completed ? 'checked' : ''}`}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.completed && <CheckCircle size={17} color="#fff" />}
                  </button>

                  <div className="task-content-main" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                    <div style={{ flex: 1 }}>
                      <div className="task-title-row">
                        <h4 className="task-heading">{task.title}</h4>
                        <span className={`priority-tag ${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </div>

                      <div className="task-meta-details">
                        <span className="meta-item"><Calendar size={14} /> {task.dueDate}</span>
                        <span className="meta-item"><User size={14} /> {task.assignedTo}</span>
                        <span className="meta-item category-badge">🏷️ {task.category}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.35rem', marginLeft: '0.75rem' }}>
                      <button
                        type="button"
                        className="btn-icon-subtle"
                        title="Editar tarea"
                        onClick={() => setEditingTask(task)}
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-subtle danger"
                        title="Eliminar tarea"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar la tarea "${task.title}"?`)) {
                            deleteTask(task.id);
                            toast.info('Tarea eliminada');
                          }
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL AGREGAR / EDITAR EVENTO DEL ITINERARIO */}
      {(showAddEventModal || editingEvent) && (
        <div
          className="modal-overlay animate-fade-in"
          onClick={() => {
            setShowAddEventModal(false);
            setEditingEvent(null);
          }}
        >
          <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 className="font-serif">
                {editingEvent ? 'Editar Momento del Itinerario' : 'Añadir Momento al Itinerario'}
              </h3>
              <button
                type="button"
                className="btn-close"
                onClick={() => {
                  setShowAddEventModal(false);
                  setEditingEvent(null);
                }}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingEvent) {
                  updateTimelineEvent(editingEvent.id, editingEvent);
                  toast.success('Momento actualizado');
                  setEditingEvent(null);
                } else {
                  addTimelineEvent(newEventForm);
                  toast.success('Momento agregado al itinerario');
                  setShowAddEventModal(false);
                }
              }}
              className="modal-form"
            >
              {(() => {
                const current = editingEvent || newEventForm;
                const setCurrent = editingEvent
                  ? (patch) => setEditingEvent({ ...editingEvent, ...patch })
                  : (patch) => setNewEventForm({ ...newEventForm, ...patch });

                return (
                  <>
                    <div className="form-group">
                      <label>Día del Evento</label>
                      <select
                        value={current.day || 'party'}
                        onChange={(e) => setCurrent({ day: e.target.value })}
                      >
                        <option value="civil">Civil — {meta.civil.parts.fullDateYear}</option>
                        <option value="party">Fiesta — {meta.party.parts.fullDateYear}</option>
                      </select>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Hora Inicio *</label>
                        <input
                          type="text"
                          required
                          placeholder="21:00"
                          value={current.startTime}
                          onChange={(e) => setCurrent({ startTime: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Hora Fin (Opcional)</label>
                        <input
                          type="text"
                          placeholder="19:15"
                          value={current.endTime || ''}
                          onChange={(e) => setCurrent({ endTime: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Título del Momento *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Recepción & Cóctel en Jardines"
                        value={current.title}
                        onChange={(e) => setCurrent({ title: e.target.value })}
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Espacio / Sector</label>
                        <input
                          type="text"
                          placeholder="Jardines, Salón Principal..."
                          value={current.location || ''}
                          onChange={(e) => setCurrent({ location: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Icono</label>
                        <select
                          value={current.icon || 'Clock'}
                          onChange={(e) => setCurrent({ icon: e.target.value })}
                        >
                          <option value="Clock">Reloj</option>
                          <option value="Heart">Corazón / Ceremonia</option>
                          <option value="Wine">Brindis / Recepción</option>
                          <option value="Utensils">Cena / Catering</option>
                          <option value="Music">Música / Fiesta</option>
                          <option value="Camera">Fotos</option>
                          <option value="Sparkles">Vals / Sorpresa</option>
                          <option value="Users">Encuentro</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Descripción</label>
                      <textarea
                        rows="2"
                        value={current.description || ''}
                        onChange={(e) => setCurrent({ description: e.target.value })}
                      />
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={current.isPublic !== false}
                        onChange={(e) => setCurrent({ isPublic: e.target.checked })}
                        style={{ width: 'auto' }}
                      />
                      Mostrar en la Web Pública de Invitados
                    </label>
                  </>
                );
              })()}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setShowAddEventModal(false);
                    setEditingEvent(null);
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={15} /> Guardar Momento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA EDITAR TAREA EXISTENTE */}
      {editingTask && (
        <div className="modal-overlay animate-fade-in" onClick={() => setEditingTask(null)}>
          <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="font-serif">Editar Tarea</h3>
              <button type="button" className="btn-close" onClick={() => setEditingTask(null)}>
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateTask(editingTask.id, editingTask);
                toast.success('Tarea actualizada');
                setEditingTask(null);
              }}
              className="modal-form"
            >
              <div className="form-group">
                <label>Descripción de la Tarea:</label>
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha Límite:</label>
                  <input
                    type="date"
                    value={editingTask.dueDate}
                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Responsable:</label>
                  <select
                    value={editingTask.assignedTo}
                    onChange={(e) => setEditingTask({ ...editingTask, assignedTo: e.target.value })}
                  >
                    <option value="Ambos">Ambos</option>
                    <option value="Julián">Julián</option>
                    <option value="Yanet">Yanet</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Prioridad:</label>
                  <select
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })}
                  >
                    <option value="Urgente">Urgente</option>
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Categoría:</label>
                  <input
                    type="text"
                    value={editingTask.category}
                    onChange={(e) => setEditingTask({ ...editingTask, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setEditingTask(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">
                  <Save size={15} /> Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .todo-module-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .module-desc { color: var(--text-secondary); margin-top: 0.25rem; font-size: 0.92rem; }
        .progress-banner-card {
          padding: 1.35rem 1.75rem;
          margin-bottom: 1.5rem;
          background: linear-gradient(135deg, #FFFFFF 0%, #FAF4EA 100%);
        }
        .progress-info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.7rem;
          font-size: 0.92rem;
        }
        .percent-badge {
          font-family: var(--font-serif);
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--burgundy-700);
        }
        .progress-track-todo {
          height: 9px;
          background: #EAE2D6;
          border-radius: var(--radius-pill);
          overflow: hidden;
        }
        .progress-fill-todo {
          height: 100%;
          background: linear-gradient(90deg, var(--gold-500) 0%, var(--burgundy-700) 100%);
          transition: width 0.4s ease;
        }
        .task-add-card { padding: 1.6rem; margin-bottom: 1.5rem; }
        .form-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }
        .tasks-filter-bar { display: flex; align-items: center; gap: 0.85rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
        .filter-title { font-size: 0.78rem; font-weight: 700; color: var(--burgundy-700); text-transform: uppercase; letter-spacing: 0.08em; }
        .filter-pills { display: flex; gap: 0.45rem; flex-wrap: wrap; }
        .filter-btn {
          background: white;
          border: 1px solid var(--border-gold-subtle);
          padding: 0.38rem 0.9rem;
          border-radius: var(--radius-pill);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .filter-btn.active {
          background: var(--burgundy-700);
          color: #FCFBF9;
          border-color: var(--burgundy-700);
        }
        .timeline-tasks-list { display: flex; flex-direction: column; gap: 0.9rem; }
        .task-timeline-card {
          padding: 1.25rem 1.4rem;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }
        .task-timeline-card.is-done { background: #FAF9F7; opacity: 0.75; }
        .task-timeline-card.is-done .task-heading { text-decoration: line-through; color: var(--text-muted); }
        .checkbox-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 2px solid var(--burgundy-500);
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
          flex-shrink: 0;
        }
        .checkbox-circle.checked { background: var(--burgundy-700); border-color: var(--burgundy-700); }
        .task-content-main { flex: 1; }
        .task-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; gap: 0.5rem; flex-wrap: wrap; }
        .task-heading { font-size: 1.04rem; margin: 0; color: var(--burgundy-900); }
        .priority-tag { font-size: 0.7rem; font-weight: 700; padding: 0.18rem 0.55rem; border-radius: 9999px; }
        .priority-tag.urgente { background: #FEF2F2; color: #C62828; }
        .priority-tag.alta { background: #FFF7E8; color: #9A5B13; }
        .priority-tag.media { background: #EDF7F0; color: #1B5E38; }
        .priority-tag.baja { background: #F3F4F6; color: #4B5563; }
        .task-meta-details { display: flex; gap: 1rem; font-size: 0.8rem; color: var(--text-secondary); flex-wrap: wrap; }
        .meta-item { display: flex; align-items: center; gap: 0.3rem; }
        .category-badge { background: var(--champagne-100); padding: 0.1rem 0.55rem; border-radius: 9999px; color: var(--gold-700); }
      `}</style>
    </div>
  );
};
