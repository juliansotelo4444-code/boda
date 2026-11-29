import React, { useState } from 'react';
import {
  Utensils,
  Compass,
  Ship,
  Heart,
  Sparkles,
  Home,
  Wine,
  Gift,
  Copy,
  Check,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';

const ICON_MAP = {
  Utensils,
  Compass,
  Ship,
  Heart,
  Sparkles,
  Home,
  Wine,
  Gift
};

export const PublicHoneymoonBariloche = () => {
  const { data, giftHoneymoonExperience } = useWedding();
  const { toast } = useToast();

  const [selectedExp, setSelectedExp] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [copiedField, setCopiedField] = useState(null);
  const [giftDone, setGiftDone] = useState(false);

  const honeymoon = data.honeymoon || {};
  const experiences = honeymoon.experiences || [];
  const gifts = data.couple?.gifts || {};
  const alias = gifts.alias || data.couple?.giftAlias || 'BODA.JULIAN.YANET';
  const cbu = gifts.cbu || data.couple?.giftCbu || '0000003100012345678901';
  const bank = gifts.bank || data.couple?.giftBank || 'Banco Santander';
  const holder = gifts.holder || data.couple?.giftAccountHolder || 'Julián Sotelo & Yanet';

  const copyValue = (text, fieldKey, label) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    toast.success(`${label} copiado al portapapeles`);
    setTimeout(() => setCopiedField(null), 2200);
  };

  const handleConfirmGift = (e) => {
    e.preventDefault();
    if (!selectedExp) return;
    giftHoneymoonExperience({
      experienceId: selectedExp.id,
      experienceTitle: selectedExp.title,
      guestName: guestName.trim() || 'Con mucho cariño',
      amount: selectedExp.amount,
      message
    });
    setGiftDone(true);
    toast.success('¡Gracias por regalarnos este recuerdo en Bariloche!');
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#6E1428', '#C4A062', '#F8ECEF', '#EFE2CC']
      });
    } catch {
      // Confetti opcional
    }
  };

  const openModal = (exp) => {
    setSelectedExp(exp);
    setGiftDone(false);
    setMessage('');
  };

  return (
    <section id="bariloche" className="pub-section card-luxury animate-fade-in">
      <div className="pub-section-head">
        <span className="editorial-kicker">LUNA DE MIEL EN LA PATAGONIA</span>
        <h2 className="pub-section-title font-serif">{honeymoon.destination || 'San Carlos de Bariloche'}</h2>
        <p className="pub-section-sub">
          {honeymoon.description}
        </p>
      </div>

      {/* Catálogo de Experiencias Simbólicas */}
      <div className="bariloche-grid">
        {experiences.map((exp) => {
          const Icon = ICON_MAP[exp.icon] || Sparkles;
          return (
            <div key={exp.id} className="exp-card">
              <div className="exp-card-top">
                <div className="exp-icon-circle">
                  <Icon size={18} />
                </div>
                <span className="badge badge-gold">${Number(exp.amount).toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</span>
              </div>

              <h3 className="exp-title font-serif">{exp.title}</h3>
              <p className="exp-desc">{exp.description}</p>

              <div className="exp-footer">
                {exp.fundedCount > 0 && (
                  <span style={{ fontSize: '0.73rem', color: '#1B5E38', fontWeight: 600 }}>
                    ✓ {exp.fundedCount} {exp.fundedCount === 1 ? 'regalo recibido' : 'regalos recibidos'}
                  </span>
                )}
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  style={{ width: '100%', marginTop: '0.35rem' }}
                  onClick={() => openModal(exp)}
                >
                  <Gift size={14} /> Regalar esta Experiencia
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Datos Bancarios Directos */}
      <div className="bank-box-delicate">
        <div className="bank-box-text">
          <span className="editorial-kicker">TRANSFERENCIA DIRECTA &amp; LLUVIA DE SOBRES</span>
          <h3 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--burgundy-800)', margin: '0.25rem 0' }}>
            Datos Bancarios para Regalos
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
            {gifts.intro || 'Tu presencia es nuestro mayor regalo. Si deseas colaborar con nuestra luna de miel en Bariloche:'}
          </p>
        </div>

        <div className="bank-details-card">
          <div className="bank-row">
            <span className="bank-lbl">Alias:</span>
            <div className="bank-val-wrap">
              <strong>{alias}</strong>
              <button
                type="button"
                className="copy-mini-btn"
                onClick={() => copyValue(alias, 'alias', 'Alias')}
              >
                {copiedField === 'alias' ? <Check size={13} /> : <Copy size={13} />}
                {copiedField === 'alias' ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>

          <div className="bank-row">
            <span className="bank-lbl">CBU / CVU:</span>
            <div className="bank-val-wrap">
              <code>{cbu}</code>
              <button
                type="button"
                className="copy-mini-btn"
                onClick={() => copyValue(cbu, 'cbu', 'CBU')}
              >
                {copiedField === 'cbu' ? <Check size={13} /> : <Copy size={13} />}
                {copiedField === 'cbu' ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>

          <div className="bank-meta-line">
            <span>Titular: <strong>{holder}</strong></span>
            <span>{bank}</span>
          </div>
        </div>
      </div>

      {/* Modal Regalar Experiencia */}
      {selectedExp && (
        <div className="modal-overlay animate-fade-in" onClick={() => setSelectedExp(null)}>
          <div className="modal-luxury card-luxury" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '470px' }}>
            <div className="modal-header">
              <div>
                <span className="editorial-kicker">REGALO BARILOCHE</span>
                <h3 className="font-serif">{selectedExp.title}</h3>
              </div>
              <button type="button" className="btn-close" onClick={() => setSelectedExp(null)}>
                <X size={16} />
              </button>
            </div>

            {giftDone ? (
              <div style={{ textAlign: 'center', padding: '1.25rem 0.5rem' }}>
                <div style={{ fontSize: '2.6rem', marginBottom: '0.5rem' }}>🏔️💛</div>
                <h4 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--burgundy-800)' }}>
                  ¡Muchísimas Gracias, {guestName || 'Querido Invitado'}!
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0.5rem 0 1.25rem 0' }}>
                  Guardamos tu dedicatoria y tu aporte simbólico de <strong>${Number(selectedExp.amount).toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</strong> para disfrutarlo frente al Nahuel Huapi.
                </p>
                <button type="button" className="btn-primary" onClick={() => setSelectedExp(null)}>
                  Volver a la Invitación
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmGift} className="modal-form">
                <div style={{ background: 'var(--champagne-100)', padding: '0.95rem', borderRadius: '14px', border: '1px solid var(--border-gold-subtle)', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem', fontSize: '0.84rem' }}>
                    <span>Valor sugerido:</span>
                    <strong style={{ color: 'var(--burgundy-800)', fontSize: '1rem' }}>${Number(selectedExp.amount).toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', marginBottom: '0.35rem' }}>
                    <span>Alias: <strong>{alias}</strong></span>
                    <button type="button" className="copy-mini-btn" onClick={() => copyValue(alias, 'modal_alias', 'Alias')}>
                      {copiedField === 'modal_alias' ? <Check size={12} /> : <Copy size={12} />} Copiar
                    </button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                    <span>CBU: <code style={{ fontSize: '0.78rem' }}>{cbu}</code></span>
                    <button type="button" className="copy-mini-btn" onClick={() => copyValue(cbu, 'modal_cbu', 'CBU')}>
                      {copiedField === 'modal_cbu' ? <Check size={12} /> : <Copy size={12} />} Copiar
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>Tu Nombre o Familia *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Primos Gómez"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Mensaje cariñoso para {data.couple?.bride || 'Yanet'} &amp; {data.couple?.groom || 'Julián'}</label>
                  <textarea
                    rows="2"
                    placeholder="¡Disfruten mucho Bariloche!"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn-outline" onClick={() => setSelectedExp(null)}>Cancelar</button>
                  <button type="submit" className="btn-primary">
                    <Heart size={14} /> Confirmar Regalo
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <style>{`
        .bariloche-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
          gap: 1.15rem;
          margin-bottom: 2rem;
        }
        .exp-card {
          background: linear-gradient(180deg, #FFFFFF 0%, #FAF7F4 100%);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 18px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .exp-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--shadow-md);
          border-color: var(--border-gold-bright);
        }
        .exp-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .exp-icon-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .exp-title {
          font-size: 1.04rem;
          color: var(--burgundy-900);
          margin: 0;
        }
        .exp-desc {
          font-size: 0.82rem;
          color: var(--text-secondary);
          line-height: 1.45;
          margin: 0;
        }
        .exp-footer {
          margin-top: auto;
          padding-top: 0.45rem;
        }
        .bank-box-delicate {
          background: linear-gradient(135deg, #FAF3EB 0%, #FDF6F8 100%);
          border: 1px solid rgba(196, 160, 98, 0.35);
          border-radius: 18px;
          padding: 1.5rem;
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 1.5rem;
          align-items: center;
        }
        .bank-details-card {
          background: #FFFFFF;
          padding: 1.1rem 1.25rem;
          border-radius: 14px;
          border: 1px solid var(--border-gold-subtle);
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .bank-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.86rem;
          flex-wrap: wrap;
        }
        .bank-lbl { color: var(--text-secondary); }
        .bank-val-wrap {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
        }
        .bank-val-wrap code {
          background: var(--champagne-100);
          padding: 0.18rem 0.5rem;
          border-radius: 8px;
          font-size: 0.78rem;
          color: var(--burgundy-800);
        }
        .copy-mini-btn {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-burgundy-subtle);
          padding: 0.22rem 0.6rem;
          border-radius: 9999px;
          font-size: 0.72rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }
        .copy-mini-btn:hover {
          background: var(--burgundy-100);
        }
        .bank-meta-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: var(--text-muted);
          padding-top: 0.45rem;
          border-top: 1px solid rgba(196, 160, 98, 0.2);
          flex-wrap: wrap;
          gap: 0.35rem;
        }
        @media (max-width: 820px) {
          .bank-box-delicate {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
};
