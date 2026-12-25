import React, { useState, useMemo } from 'react';
import { Gift, CheckCircle, ExternalLink, X, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';

export const PublicPhysicalGifts = ({ defaultGuestName = '' }) => {
  const { data, reservePhysicalGift } = useWedding();
  const toast = useToast();

  const physicalGifts = useMemo(() => data.physicalGifts || [], [data.physicalGifts]);
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [selectedGift, setSelectedGift] = useState(null);
  const [guestName, setGuestName] = useState(defaultGuestName || '');
  const [message, setMessage] = useState('');
  const [reserveDone, setReserveDone] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(physicalGifts.map((item) => item.category || 'Otros'));
    return ['Todos', ...Array.from(set)];
  }, [physicalGifts]);

  const filteredGifts = useMemo(() => {
    if (activeCategory === 'Todos') return physicalGifts;
    return physicalGifts.filter((item) => (item.category || 'Otros') === activeCategory);
  }, [physicalGifts, activeCategory]);

  const availableCount = physicalGifts.filter((g) => (g.status || 'available') === 'available').length;
  const bride = data.couple?.bride || 'Yanet';
  const groom = data.couple?.groom || 'Julián';
  const currency = data.couple?.currency || 'ARS';

  const openReserveModal = (item) => {
    setSelectedGift(item);
    setGuestName((prev) => prev || defaultGuestName || '');
    setMessage('');
    setReserveDone(false);
  };

  const handleConfirmReserve = (e) => {
    e.preventDefault();
    if (!selectedGift) return;
    if (!guestName.trim()) {
      toast.error('Por favor indicá tu nombre o familia');
      return;
    }
    reservePhysicalGift(selectedGift.id, guestName.trim(), message.trim());
    setReserveDone(true);
    toast.success(`¡Gracias ${guestName.trim()}! Reservaste "${selectedGift.name}".`);
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#5B1322', '#B86B58', '#F6EFE6', '#EFE5D8'],
      });
    } catch {
      // Confetti opcional
    }
  };

  return (
    <section id="regalos-hogar" className="pub-section card-luxury animate-fade-in">
      <div className="pub-section-head">
        <span className="editorial-kicker">LISTA PARA NUESTRO HOGAR</span>
        <h2 className="pub-section-title font-serif">Regalos Físicos</h2>
        <p className="pub-section-sub">
          Si preferís acompañarnos con un regalo para nuestra nueva casa (electrodomésticos, vajilla, sábanas y más), podés elegirlo y reservarlo acá para evitar regalos repetidos.
        </p>
        <div className="phys-summary-pills">
          <span className="badge badge-success">{availableCount} disponibles</span>
          <span className="badge badge-gold">{physicalGifts.length} ideas en total</span>
        </div>
      </div>

      {/* FILTRO POR CATEGORÍAS */}
      {categories.length > 2 && (
        <div className="phys-category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`phys-cat-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* CATÁLOGO DE REGALOS FÍSICOS */}
      {filteredGifts.length === 0 ? (
        <div className="phys-empty-box">
          <Gift size={32} color="var(--gold-500)" />
          <p>Todavía no hay regalos cargados en esta categoría.</p>
        </div>
      ) : (
        <div className="phys-gifts-grid">
          {filteredGifts.map((item) => {
            const isAvailable = (item.status || 'available') === 'available';
            const isReceived = item.status === 'received';
            return (
              <div
                key={item.id}
                className={`phys-gift-card ${!isAvailable ? 'is-reserved' : ''}`}
              >
                <div className="phys-card-top">
                  <span className="phys-icon-badge" aria-hidden="true">{item.icon || '🎁'}</span>
                  <div className="phys-card-badges">
                    <span className="phys-cat-tag">{item.category || 'Hogar'}</span>
                    <span className={`phys-status-tag ${isAvailable ? 'avail' : 'taken'}`}>
                      {isAvailable ? 'Disponible' : isReceived ? 'Recibido ✓' : 'Reservado ✓'}
                    </span>
                  </div>
                </div>

                <h3 className="phys-card-title font-serif">{item.name}</h3>
                {item.description && (
                  <p className="phys-card-desc">{item.description}</p>
                )}

                <div className="phys-card-footer">
                  <div className="phys-meta-row">
                    {Number(item.estimatedPrice) > 0 && (
                      <span className="phys-price-ref">
                        Ref. ${Number(item.estimatedPrice).toLocaleString('es-AR')} {currency}
                      </span>
                    )}
                    {item.storeUrl && (
                      <a
                        href={item.storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="phys-store-link"
                      >
                        Ver referencia <ExternalLink size={12} />
                      </a>
                    )}
                  </div>

                  {isAvailable ? (
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      style={{ width: '100%' }}
                      onClick={() => openReserveModal(item)}
                    >
                      <Gift size={14} /> Elegir y reservar regalo
                    </button>
                  ) : (
                    <div className="phys-reserved-banner">
                      <CheckCircle size={14} />
                      <span>Ya elegido con cariño</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE RESERVA DE REGALO FÍSICO */}
      {selectedGift && (
        <div className="modal-overlay animate-fade-in" onClick={() => setSelectedGift(null)}>
          <div className="modal-luxury" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-serif" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span>{selectedGift.icon || '🎁'}</span>
                <span>Reservar Regalo</span>
              </h3>
              <button type="button" className="btn-close" onClick={() => setSelectedGift(null)}>
                <X size={16} />
              </button>
            </div>

            {reserveDone ? (
              <div style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                <Heart size={42} color="var(--burgundy-700)" style={{ marginBottom: '0.75rem' }} />
                <h4 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--burgundy-800)', marginBottom: '0.45rem' }}>
                  ¡Muchísimas gracias, {guestName}!
                </h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                  Marcamos <strong>{selectedGift.name}</strong> como reservado para que nadie más lo repita. {bride} &amp; {groom} valoran muchísimo tu cariño.
                </p>
                <button type="button" className="btn-primary btn-sm" onClick={() => setSelectedGift(null)}>
                  Volver a la lista
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmReserve} className="modal-form">
                <div className="phys-selected-summary">
                  <strong>{selectedGift.name}</strong>
                  <span>{selectedGift.category}</span>
                  {selectedGift.description && <p>{selectedGift.description}</p>}
                </div>

                <div className="form-group">
                  <label>Tu Nombre y Apellido / Familia *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Familia Gómez / Tía Marta"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label>Mensaje para {bride} &amp; {groom} (opcional)</label>
                  <textarea
                    rows={2}
                    placeholder="Ej. ¡Que lo disfruten mucho en su nuevo hogar!"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn-outline-subtle btn-sm" onClick={() => setSelectedGift(null)}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn-primary btn-sm">
                    <CheckCircle size={14} /> Confirmar Reserva
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .phys-summary-pills {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-top: 0.85rem;
        }

        .phys-category-pills {
          display: flex;
          justify-content: center;
          gap: 0.45rem;
          flex-wrap: wrap;
          margin-bottom: 1.35rem;
        }

        .phys-cat-pill {
          padding: 0.42rem 0.9rem;
          border-radius: 999px;
          border: 1px solid var(--border-gold-subtle);
          background: #FFFFFF;
          color: var(--text-secondary);
          font-size: 0.78rem;
          font-weight: 600;
        }

        .phys-cat-pill:hover {
          border-color: var(--burgundy-600);
          color: var(--burgundy-700);
          background: var(--burgundy-50);
        }

        .phys-cat-pill.active {
          background: var(--burgundy-700);
          color: #FFFFFF;
          border-color: var(--burgundy-700);
          box-shadow: 0 4px 12px rgba(91, 19, 34, 0.2);
        }

        .phys-empty-box {
          text-align: center;
          padding: 2.5rem 1rem;
          color: var(--text-muted);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }

        .phys-gifts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 245px), 1fr));
          gap: 1rem;
        }

        .phys-gift-card {
          background: #FFFFFF;
          border: 1px solid var(--border-gold-subtle);
          border-radius: 16px;
          padding: 1.15rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          box-shadow: 0 4px 16px rgba(91, 19, 34, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .phys-gift-card:hover:not(.is-reserved) {
          transform: translateY(-2px);
          border-color: var(--border-gold-bright);
          box-shadow: 0 10px 24px rgba(91, 19, 34, 0.08);
        }

        .phys-gift-card.is-reserved {
          background: #FAF7F4;
          opacity: 0.78;
        }

        .phys-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .phys-icon-badge {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: var(--champagne-100);
          border: 1px solid rgba(184, 107, 88, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .phys-card-badges {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
        }

        .phys-cat-tag {
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--gold-700);
          background: var(--champagne-100);
          padding: 0.14rem 0.5rem;
          border-radius: 999px;
        }

        .phys-status-tag {
          font-size: 0.67rem;
          font-weight: 700;
          padding: 0.12rem 0.5rem;
          border-radius: 999px;
        }

        .phys-status-tag.avail {
          background: #EDF7F0;
          color: #1B5E38;
        }

        .phys-status-tag.taken {
          background: var(--burgundy-100);
          color: var(--burgundy-700);
        }

        .phys-card-title {
          font-size: 1.04rem;
          color: var(--burgundy-900);
          margin: 0.15rem 0 0 0;
          line-height: 1.28;
        }

        .phys-card-desc {
          font-size: 0.81rem;
          color: var(--text-secondary);
          line-height: 1.48;
          margin: 0;
          flex: 1;
        }

        .phys-card-footer {
          margin-top: auto;
          padding-top: 0.65rem;
          border-top: 1px dashed rgba(184, 107, 88, 0.25);
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .phys-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.4rem;
          flex-wrap: wrap;
        }

        .phys-price-ref {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .phys-store-link {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--burgundy-700);
          text-decoration: none;
        }

        .phys-store-link:hover {
          text-decoration: underline;
        }

        .phys-reserved-banner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 0.48rem 0.75rem;
          border-radius: 999px;
          background: var(--burgundy-50);
          color: var(--burgundy-800);
          font-size: 0.78rem;
          font-weight: 600;
        }

        .phys-selected-summary {
          background: var(--champagne-100);
          border: 1px solid rgba(184, 107, 88, 0.3);
          border-radius: 12px;
          padding: 0.8rem 0.95rem;
          margin-bottom: 1rem;
        }

        .phys-selected-summary strong {
          display: block;
          color: var(--burgundy-900);
          font-size: 0.95rem;
        }

        .phys-selected-summary span {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--gold-700);
          text-transform: uppercase;
          margin-top: 0.15rem;
        }

        .phys-selected-summary p {
          margin: 0.35rem 0 0 0;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
      `}</style>
    </section>
  );
};

export default PublicPhysicalGifts;
