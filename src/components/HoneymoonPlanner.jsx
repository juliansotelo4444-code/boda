import React, { useState } from 'react';
import {
  Compass,
  Plane,
  Car,
  Home,
  Sun,
  Calendar,
  Edit2,
  Save,
  X,
  Trash2,
  Plus,
  Gift,
  Heart,
  Utensils,
  Wine,
  Sparkles,
  Ship
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';

const EXP_ICON_MAP = {
  Utensils,
  Compass,
  Ship,
  Heart,
  Sparkles,
  Home,
  Wine,
  Gift
};

export const HoneymoonPlanner = () => {
  const {
    data,
    updateHoneymoon,
    addHoneymoonItem,
    updateHoneymoonItem,
    deleteHoneymoonItem,
    addHoneymoonExperience,
    updateHoneymoonExperience,
    deleteHoneymoonExperience,
    deleteHoneymoonGift
  } = useWedding();
  const { toast } = useToast();

  const [activeSubTab, setActiveSubTab] = useState('experiences'); // 'experiences' | 'itinerary' | 'gifts'
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditDestinationModal, setShowEditDestinationModal] = useState(false);
  const [editingHoneymoonItem, setEditingHoneymoonItem] = useState(null);

  const [showExpModal, setShowExpModal] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [expForm, setExpForm] = useState({
    title: '',
    description: '',
    amount: 100,
    icon: 'Sparkles'
  });

  const [destForm, setDestForm] = useState({
    destination: data.honeymoon?.destination || 'San Carlos de Bariloche, Patagonia Argentina',
    dates: data.honeymoon?.dates || '12 al 21 de Octubre de 2027',
    budget: data.honeymoon?.budget || 5000,
    description: data.honeymoon?.description || ''
  });

  const [newItem, setNewItem] = useState({
    type: 'Hotel',
    title: '',
    ref: '',
    dates: '',
    cost: 500,
    status: 'Planificado'
  });

  const honeymoon = data.honeymoon || {};
  const items = honeymoon.items || [];
  const experiences = honeymoon.experiences || [];
  const giftsReceived = honeymoon.giftsReceived || [];

  const totalCost = items.reduce((acc, curr) => acc + (Number(curr.cost) || 0), 0);
  const totalGifted = giftsReceived.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const handleSaveDestination = (e) => {
    e.preventDefault();
    updateHoneymoon(destForm);
    toast.success('Información de Luna de Miel actualizada');
    setShowEditDestinationModal(false);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    addHoneymoonItem(newItem);
    toast.success('Reserva añadida al itinerario');
    setNewItem({ type: 'Hotel', title: '', ref: '', dates: '', cost: 500, status: 'Planificado' });
    setShowAddModal(false);
  };

  const handleSaveExperience = (e) => {
    e.preventDefault();
    if (!expForm.title.trim()) return;
    if (editingExp) {
      updateHoneymoonExperience(editingExp.id, expForm);
      toast.success('Experiencia actualizada en la web pública');
    } else {
      addHoneymoonExperience(expForm);
      toast.success('Nueva experiencia agregada al catálogo de Bariloche');
    }
    setEditingExp(null);
    setShowExpModal(false);
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'Vuelo':
        return Plane;
      case 'Alquiler Auto':
        return Car;
      case 'Hotel':
        return Home;
      default:
        return Sun;
    }
  };

  return (
    <div className="honeymoon-container animate-fade-in">
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">VIAJE NUPCIAL &amp; LISTA DE EXPERIENCIAS</span>
          <h2 className="module-title font-serif">Luna de Miel: {honeymoon.destination || 'Bariloche'}</h2>
          <p className="honeymoon-dates">
            📅 {honeymoon.dates || 'Octubre 2027'} • Presupuesto: ${(honeymoon.budget || 6500000).toLocaleString('es-AR')} ARS • Recibido de invitados: <strong>${totalGifted.toLocaleString('es-AR')} ARS</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              setDestForm({
                destination: honeymoon.destination || 'San Carlos de Bariloche, Patagonia Argentina',
                dates: honeymoon.dates || '12 al 21 de Octubre de 2027',
                budget: honeymoon.budget || 5000,
                description: honeymoon.description || ''
              });
              setShowEditDestinationModal(true);
            }}
          >
            <Edit2 size={15} /> Editar Destino
          </button>
          {activeSubTab === 'experiences' ? (
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => {
                setEditingExp(null);
                setExpForm({ title: '', description: '', amount: 100, icon: 'Sparkles' });
                setShowExpModal(true);
              }}
            >
              <Plus size={15} /> Nueva Experiencia
            </button>
          ) : (
            <button type="button" className="btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
              <Plus size={15} /> Añadir Reserva
            </button>
          )}
        </div>
      </div>

      {/* BANNER DESTINO DELICADO */}
      <div className="destination-banner-delicate card-luxury">
        <div className="destination-content">
          <span className="editorial-kicker">PRIMER VIAJE COMO ESPOSOS</span>
          <h3 className="dest-title-delicate font-serif">{honeymoon.destination || 'San Carlos de Bariloche, Patagonia'}</h3>
          <p className="dest-sub-delicate font-display">
            <em>{honeymoon.description}</em>
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
            <span className="badge badge-burgundy">
              Itinerario estimado: ${totalCost.toLocaleString('es-AR')} ARS
            </span>
            <span className="badge badge-gold">
              Experiencias regalables: {experiences.length}
            </span>
            <span className="badge badge-success">
              Regalos recibidos: {giftsReceived.length} (${totalGifted.toLocaleString('es-AR')} ARS)
            </span>
          </div>
        </div>
      </div>

      {/* SUBPESTAÑAS */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={activeSubTab === 'experiences' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
          onClick={() => setActiveSubTab('experiences')}
        >
          <Gift size={14} /> Experiencias Web ({experiences.length})
        </button>
        <button
          type="button"
          className={activeSubTab === 'itinerary' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
          onClick={() => setActiveSubTab('itinerary')}
        >
          <Plane size={14} /> Reservas e Itinerario ({items.length})
        </button>
        <button
          type="button"
          className={activeSubTab === 'gifts' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
          onClick={() => setActiveSubTab('gifts')}
        >
          <Heart size={14} /> Regalos Recibidos ({giftsReceived.length})
        </button>
      </div>

      {/* SUBTAB 1: EXPERIENCIAS SIMBÓLICAS PARA REGALAR EN BARILOCHE */}
      {activeSubTab === 'experiences' && (
        <div className="honeymoon-items-grid">
          {experiences.map((exp) => {
            const Icon = EXP_ICON_MAP[exp.icon] || Sparkles;
            return (
              <div key={exp.id} className="honeymoon-card card-luxury">
                <div className="card-top-type">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flex: 1 }}>
                    <div className="type-icon-circle">
                      <Icon size={17} />
                    </div>
                    <span className="badge badge-gold">${Number(exp.amount).toLocaleString('es-AR')} ARS</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Editar experiencia"
                      onClick={() => {
                        setEditingExp(exp);
                        setExpForm({
                          title: exp.title,
                          description: exp.description || '',
                          amount: exp.amount,
                          icon: exp.icon || 'Sparkles'
                        });
                        setShowExpModal(true);
                      }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      title="Eliminar"
                      onClick={() => {
                        if (window.confirm(`¿Eliminar la experiencia "${exp.title}"?`)) {
                          deleteHoneymoonExperience(exp.id);
                          toast.info('Experiencia eliminada');
                        }
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h4 className="honeymoon-title font-serif">{exp.title}</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{exp.description}</p>

                <div className="honeymoon-footer">
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Regalado {exp.fundedCount || 0} {exp.fundedCount === 1 ? 'vez' : 'veces'}
                  </span>
                  <span className="badge badge-success">Visible en Web</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: RESERVAS E ITINERARIO */}
      {activeSubTab === 'itinerary' && (
        items.length === 0 ? (
          <div className="card-luxury" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <Compass size={40} color="var(--gold-500)" style={{ margin: '0 auto 0.85rem auto', display: 'block' }} />
            <h4 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--burgundy-800)' }}>
              Sin reservas cargadas aún
            </h4>
            <p style={{ maxWidth: '460px', margin: '0.35rem auto 1.25rem auto', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Guarda pasajes, reservas de hotel en Bariloche y códigos de confirmación.
            </p>
            <button type="button" className="btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
              <Plus size={15} /> Añadir Primera Reserva
            </button>
          </div>
        ) : (
          <div className="honeymoon-items-grid">
            {items.map((item) => {
              const Icon = getIconForType(item.type);
              return (
                <div key={item.id} className="honeymoon-card card-luxury">
                  <div className="card-top-type">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                      <div className="type-icon-circle">
                        <Icon size={17} />
                      </div>
                      <span className="type-name">{item.type}</span>
                      <span className="badge badge-success" style={{ fontSize: '0.68rem' }}>{item.status}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        type="button"
                        className="btn-icon-subtle"
                        title="Editar reserva"
                        onClick={() => setEditingHoneymoonItem(item)}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-subtle danger"
                        title="Eliminar reserva"
                        onClick={() => {
                          if (window.confirm(`¿Deseas eliminar la reserva "${item.title}"?`)) {
                            deleteHoneymoonItem(item.id);
                            toast.info('Reserva eliminada');
                          }
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <h4 className="honeymoon-title font-serif">{item.title}</h4>

                  <div className="honeymoon-meta">
                    <div className="meta-line">
                      <Calendar size={13} /> <span>{item.dates}</span>
                    </div>
                    {item.ref && (
                      <div className="meta-line">
                        <strong>Ref:</strong> <code>{item.ref}</code>
                      </div>
                    )}
                  </div>

                  <div className="honeymoon-footer">
                    <span className="item-cost font-serif">${Number(item.cost).toLocaleString('es-AR')} ARS</span>
                    <span className="badge badge-gold">Reserva</span>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* SUBTAB 3: REGALOS RECIBIDOS DE INVITADOS */}
      {activeSubTab === 'gifts' && (
        giftsReceived.length === 0 ? (
          <div className="card-luxury" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <Gift size={40} color="var(--gold-500)" style={{ margin: '0 auto 0.85rem auto', display: 'block' }} />
            <h4 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--burgundy-800)' }}>
              Aún no se registraron regalos de experiencias
            </h4>
            <p style={{ maxWidth: '480px', margin: '0.35rem auto 0 auto', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Cuando un invitado elija regalarte una cena, chocolates o navegación en Bariloche desde la web pública, aparecerá aquí con su mensaje.
            </p>
          </div>
        ) : (
          <div className="honeymoon-items-grid">
            {giftsReceived.map((gift) => (
              <div key={gift.id} className="honeymoon-card card-luxury">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-burgundy">{gift.guestName}</span>
                  <button
                    type="button"
                    className="btn-icon-subtle danger"
                    onClick={() => {
                      if (window.confirm('¿Eliminar este registro de regalo?')) {
                        deleteHoneymoonGift(gift.id);
                        toast.info('Registro eliminado');
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <h4 className="honeymoon-title font-serif">{gift.experienceTitle}</h4>
                {gift.message && (
                  <p className="font-display" style={{ fontStyle: 'italic', fontSize: '1rem', color: 'var(--text-secondary)', margin: 0 }}>
                    "{gift.message}"
                  </p>
                )}
                <div className="honeymoon-footer">
                  <span className="item-cost font-serif">${Number(gift.amount).toLocaleString('es-AR')} ARS</span>
                  <span className="badge badge-success">Regalo Confirmado</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* MODAL EDITAR DESTINO */}
      {showEditDestinationModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowEditDestinationModal(false)}>
          <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="font-serif">Editar Información de Luna de Miel</h3>
              <button type="button" className="btn-close" onClick={() => setShowEditDestinationModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveDestination} className="modal-form">
              <div className="form-group">
                <label>Destino / Región:</label>
                <input
                  type="text"
                  value={destForm.destination}
                  onChange={(e) => setDestForm({ ...destForm, destination: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fechas estimadas:</label>
                  <input
                    type="text"
                    value={destForm.dates}
                    onChange={(e) => setDestForm({ ...destForm, dates: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Presupuesto (ARS):</label>
                  <input
                    type="number"
                    value={destForm.budget}
                    onChange={(e) => setDestForm({ ...destForm, budget: Number(e.target.value) })}
                    min="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Descripción del Viaje:</label>
                <textarea
                  rows={3}
                  value={destForm.description}
                  onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowEditDestinationModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={15} /> Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL AGREGAR / EDITAR EXPERIENCIA REGALABLE */}
      {showExpModal && (
        <div className="modal-overlay animate-fade-in" onClick={() => setShowExpModal(false)}>
          <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="font-serif">
                {editingExp ? 'Editar Experiencia' : 'Nueva Experiencia para Bariloche'}
              </h3>
              <button type="button" className="btn-close" onClick={() => setShowExpModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveExperience} className="modal-form">
              <div className="form-group">
                <label>Título de la Experiencia *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Navegación por Lago Nahuel Huapi"
                  value={expForm.title}
                  onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Descripción breve para invitados</label>
                <textarea
                  rows="2"
                  value={expForm.description}
                  onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Valor Sugerido (ARS)</label>
                  <input
                    type="number"
                    min="10"
                    step="5"
                    required
                    value={expForm.amount}
                    onChange={(e) => setExpForm({ ...expForm, amount: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Icono</label>
                  <select
                    value={expForm.icon}
                    onChange={(e) => setExpForm({ ...expForm, icon: e.target.value })}
                  >
                    <option value="Utensils">Cena / Gastronomía</option>
                    <option value="Compass">Excursión / Circuito</option>
                    <option value="Ship">Navegación / Lago</option>
                    <option value="Heart">Chocolates / Romántico</option>
                    <option value="Sparkles">Spa / Relax</option>
                    <option value="Home">Hotel Boutique</option>
                    <option value="Wine">Brindis / Cervecería</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowExpModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Experiencia</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR RESERVA */}
      {editingHoneymoonItem && (
        <div className="modal-backdrop" onClick={() => setEditingHoneymoonItem(null)}>
          <div className="modal-dialog card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-serif">Editar Reserva</h3>
              <button type="button" className="btn-close" onClick={() => setEditingHoneymoonItem(null)}>✕</button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateHoneymoonItem(editingHoneymoonItem.id, editingHoneymoonItem);
                toast.success('Reserva actualizada');
                setEditingHoneymoonItem(null);
              }}
              className="modal-form"
            >
              <div className="form-group">
                <label>Categoría</label>
                <select
                  value={editingHoneymoonItem.type}
                  onChange={(e) => setEditingHoneymoonItem({ ...editingHoneymoonItem, type: e.target.value })}
                >
                  <option value="Hotel">Hotel / Alojamiento</option>
                  <option value="Vuelo">Vuelo / Traslado</option>
                  <option value="Alquiler Auto">Alquiler de Auto</option>
                  <option value="Actividad">Excursión / Actividad</option>
                </select>
              </div>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  required
                  value={editingHoneymoonItem.title}
                  onChange={(e) => setEditingHoneymoonItem({ ...editingHoneymoonItem, title: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fechas</label>
                  <input
                    type="text"
                    value={editingHoneymoonItem.dates || ''}
                    onChange={(e) => setEditingHoneymoonItem({ ...editingHoneymoonItem, dates: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Costo Estimado (ARS)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingHoneymoonItem.cost}
                    onChange={(e) => setEditingHoneymoonItem({ ...editingHoneymoonItem, cost: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Referencia / Voucher</label>
                <input
                  type="text"
                  value={editingHoneymoonItem.ref || ''}
                  onChange={(e) => setEditingHoneymoonItem({ ...editingHoneymoonItem, ref: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setEditingHoneymoonItem(null)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NUEVA RESERVA */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-dialog card-luxury" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-serif">Añadir Reserva</h3>
              <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddItem} className="modal-form">
              <div className="form-group">
                <label>Categoría</label>
                <select
                  value={newItem.type}
                  onChange={(e) => setNewItem({ ...newItem, type: e.target.value })}
                >
                  <option value="Vuelo">Vuelo / Pasaje</option>
                  <option value="Hotel">Hotel / Alojamiento</option>
                  <option value="Alquiler Auto">Alquiler de Auto</option>
                  <option value="Actividad">Excursión / Tour</option>
                </select>
              </div>
              <div className="form-group">
                <label>Título / Descripción</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Hotel Boutique Nahuel Huapi"
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fechas / Días</label>
                  <input
                    type="text"
                    placeholder="12 al 21 de Octubre"
                    value={newItem.dates}
                    onChange={(e) => setNewItem({ ...newItem, dates: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Costo Estimado (ARS)</label>
                  <input
                    type="number"
                    value={newItem.cost}
                    onChange={(e) => setNewItem({ ...newItem, cost: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Referencia</label>
                <input
                  type="text"
                  value={newItem.ref}
                  onChange={(e) => setNewItem({ ...newItem, ref: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowAddModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar en Itinerario</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .honeymoon-container {
          max-width: 1360px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .honeymoon-dates {
          color: var(--text-secondary);
          margin-top: 0.25rem;
          font-size: 0.9rem;
        }
        .destination-banner-delicate {
          padding: 2.2rem 2rem;
          margin-bottom: 1.5rem;
          background: linear-gradient(135deg, #FFFDFB 0%, #FAF0E9 55%, #F8ECEF 100%);
          border: 1px solid rgba(196, 160, 98, 0.38);
        }
        .dest-title-delicate {
          font-size: clamp(1.5rem, 3vw, 2.2rem);
          color: var(--burgundy-800);
          margin: 0.3rem 0;
        }
        .dest-sub-delicate {
          font-size: 1.15rem;
          color: var(--text-secondary);
          max-width: 780px;
        }
        .honeymoon-items-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.4rem;
        }
        .honeymoon-card {
          padding: 1.45rem;
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }
        .card-top-type {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .type-icon-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--burgundy-50);
          border: 1px solid var(--border-burgundy-subtle);
          color: var(--burgundy-700);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .type-name {
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--burgundy-700);
          text-transform: uppercase;
        }
        .honeymoon-title {
          font-size: 1.1rem;
          color: var(--burgundy-900);
          margin: 0;
        }
        .honeymoon-meta {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          font-size: 0.82rem;
          color: var(--text-secondary);
        }
        .meta-line { display: flex; align-items: center; gap: 0.4rem; }
        .meta-line code {
          background: var(--champagne-100);
          padding: 0.1rem 0.4rem;
          border-radius: 6px;
          font-family: monospace;
          color: var(--burgundy-700);
        }
        .honeymoon-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--border-gold-subtle);
          padding-top: 0.75rem;
          margin-top: auto;
        }
        .item-cost {
          font-size: 1.2rem;
          color: var(--burgundy-700);
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};
