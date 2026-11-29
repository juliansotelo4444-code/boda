import React, { useState } from 'react';
import { Share2, Copy, Check, Eye, QrCode } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { QrPassModal } from './QrPassModal';

export const InvitationsWebBuilder = ({ setViewMode }) => {
  const { data, updateCouple } = useWedding();
  const { toast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedText, setSavedText] = useState(false);
  const [invitationText, setInvitationText] = useState(
    data.couple?.invitationMessage ||
      'Nos llena de felicidad invitarte a compartir con nosotros estos dos días inolvidables: nuestro Civil el 8 de Octubre y la Gran Fiesta el 9 de Octubre.'
  );
  const [invitationStyle, setInvitationStyle] = useState('blush-editorial'); // 'blush-editorial' | 'burgundy-classic'
  const [customGuestName, setCustomGuestName] = useState('Familia Rossi');
  const [customSeats, setCustomSeats] = useState(2);
  const [showQrModal, setShowQrModal] = useState(false);

  const bride = data.couple?.bride || 'Yanet';
  const groom = data.couple?.groom || 'Julián';
  const monogram = `${bride.charAt(0).toUpperCase()} & ${groom.charAt(0).toUpperCase()}`;
  const shareUrl = `${window.location.origin}/?invitado=${encodeURIComponent(customGuestName)}&vista=publica`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    toast.success('Enlace personalizado copiado');
    setTimeout(() => setCopiedLink(false), 2400);
  };

  const previewPassGuest = {
    name: customGuestName || 'Invitado Especial',
    maxAllowedSeats: Number(customSeats) || 2,
    companions: Math.max(0, (Number(customSeats) || 1) - 1),
    attendingCivil: true,
    attendingParty: true,
    passCode: `JY-${(customGuestName || 'VIP').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'VIP'}7`
  };

  return (
    <div className="invitations-module-container animate-fade-in">
      <div className="module-top-bar">
        <div>
          <span className="module-kicker">DISEÑO EDITORIAL &amp; PASES DIGITALES</span>
          <h2 className="module-title font-serif">Invitación Digital &amp; Pases QR</h2>
          <p className="subtitle-text">
            Personaliza el mensaje oficial, genera pases QR por familia y comparte el enlace directo de Civil (8 Oct) y Fiesta (9 Oct).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-outline btn-sm" onClick={() => setShowQrModal(true)}>
            <QrCode size={15} /> Previsualizar Pase QR
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setViewMode('public')}>
            <Eye size={15} /> Ver Web Pública
          </button>
        </div>
      </div>

      <div className="invitation-editor-grid">
        <div className="editor-controls card-luxury">
          <h3 className="controls-title font-serif">Personalizar Tarjeta</h3>

          <div className="form-group">
            <label>Estilo de Tarjeta:</label>
            <div className="style-selector-pills">
              <button
                type="button"
                className={`style-pill ${invitationStyle === 'blush-editorial' ? 'active' : ''}`}
                onClick={() => setInvitationStyle('blush-editorial')}
              >
                🌸 Marfil &amp; Oro Seda
              </button>
              <button
                type="button"
                className={`style-pill ${invitationStyle === 'burgundy-classic' ? 'active' : ''}`}
                onClick={() => setInvitationStyle('burgundy-classic')}
              >
                🍷 Borgoña Terciopelo
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Nombre del Invitado / Familia:</label>
              <input
                type="text"
                className="input-luxury"
                value={customGuestName}
                onChange={(e) => setCustomGuestName(e.target.value)}
                placeholder="Ej. Familia Rodríguez"
              />
            </div>
            <div className="form-group">
              <label>Lugares en el Pase:</label>
              <input
                type="number"
                min="1"
                max="12"
                className="input-luxury"
                value={customSeats}
                onChange={(e) => setCustomSeats(Number(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label style={{ margin: 0 }}>Texto Principal de la Dedicatoria:</label>
              <button
                type="button"
                onClick={() => {
                  updateCouple({ invitationMessage: invitationText });
                  setSavedText(true);
                  toast.success('Dedicatoria guardada en la configuración global');
                  setTimeout(() => setSavedText(false), 2000);
                }}
                style={{
                  background: 'none',
                  color: 'var(--burgundy-700)',
                  fontSize: '0.76rem',
                  fontWeight: 700
                }}
              >
                {savedText ? '✓ Guardado' : '💾 Guardar predeterminado'}
              </button>
            </div>
            <textarea
              className="input-luxury"
              rows="4"
              value={invitationText}
              onChange={(e) => setInvitationText(e.target.value)}
            />
          </div>

          <div className="share-box-section">
            <span className="share-label">Enlace personalizado para compartir:</span>
            <div className="share-link-input-wrap">
              <input type="text" readOnly value={shareUrl} />
              <button type="button" className="btn-primary btn-sm" onClick={handleCopyLink}>
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                {copiedLink ? 'Copiado' : 'Copiar'}
              </button>
            </div>

            <div className="quick-share-buttons">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `¡Hola ${customGuestName}! ${bride} y ${groom} te invitan a celebrar su boda: Civil el 8 de Octubre y Gran Fiesta el 9 de Octubre de 2027 (${customSeats} lugares reservados). Mira los detalles y confirma aquí: ${shareUrl}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp"
              >
                <Share2 size={15} /> Compartir por WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* PREVIEW EN VIVO */}
        <div className="invitation-preview-container">
          <div className={`digital-card-envelope ${invitationStyle}`}>
            <div className="card-ornament top-ornament">✦ ✦ ✦</div>
            <span className="card-kicker">INVITACIÓN OFICIAL DE BODA</span>

            <h1 className="card-couple-names font-display">
              <em>{bride} &amp; {groom}</em>
            </h1>

            <div className="card-monogram">{monogram}</div>

            <div className="card-honored-guest">
              <span className="guest-prefix">Nos complace invitar especialmente a:</span>
              <strong className="guest-name-preview">{customGuestName || 'Estimado Invitado'}</strong>
              <span className="guest-seats-pill">{customSeats} {customSeats === 1 ? 'Lugar reservado' : 'Lugares reservados'}</span>
            </div>

            <p className="card-message-body font-display">
              "{invitationText}"
            </p>

            <div className="card-dual-dates">
              <div className="dual-date-pill">
                <span className="dd-kicker">CIVIL</span>
                <strong className="dd-day">08 OCT</strong>
                <span className="dd-loc">{data.couple?.civil?.venue || 'Registro Civil'}</span>
              </div>
              <div className="dual-date-divider">•</div>
              <div className="dual-date-pill">
                <span className="dd-kicker">LA FIESTA</span>
                <strong className="dd-day">09 OCT</strong>
                <span className="dd-loc">{data.couple?.party?.venue || data.couple?.venue}</span>
              </div>
            </div>

            <div className="card-footer-buttons">
              <button type="button" className="btn-primary" onClick={() => setViewMode('public')}>
                Confirmar Asistencia (RSVP)
              </button>
            </div>

            <div className="card-ornament bottom-ornament">✦ ✦ ✦</div>
          </div>
        </div>
      </div>

      <QrPassModal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        guest={previewPassGuest}
      />

      <style>{`
        .invitations-module-container {
          max-width: 1360px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .subtitle-text { color: var(--text-secondary); margin-top: 0.25rem; font-size: 0.92rem; }
        .invitation-editor-grid {
          display: grid;
          grid-template-columns: 450px 1fr;
          gap: 2rem;
          margin-top: 1.5rem;
          align-items: start;
        }
        .editor-controls { padding: 1.75rem; }
        .controls-title { font-size: 1.28rem; margin-bottom: 1.15rem; color: var(--burgundy-800); }
        .style-selector-pills { display: flex; gap: 0.5rem; }
        .style-pill {
          flex: 1;
          padding: 0.58rem 0.75rem;
          border-radius: 9999px;
          border: 1px solid var(--border-gold-subtle);
          background: var(--surface-card-subtle);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }
        .style-pill.active {
          background: var(--burgundy-700);
          color: #FCFBF9;
          border-color: var(--burgundy-700);
        }
        .share-box-section { margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-gold-subtle); }
        .share-label { font-size: 0.78rem; font-weight: 700; color: var(--burgundy-700); display: block; margin-bottom: 0.5rem; }
        .share-link-input-wrap { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; }
        .share-link-input-wrap input {
          flex: 1;
          padding: 0.5rem 0.75rem;
          border: 1px solid var(--border-gold-subtle);
          border-radius: 10px;
          font-size: 0.8rem;
          background: white;
        }
        .btn-whatsapp {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          background: #25D366;
          color: white;
          padding: 0.7rem;
          border-radius: 9999px;
          font-weight: 700;
          font-size: 0.88rem;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(37, 211, 102, 0.22);
        }
        .invitation-preview-container { display: flex; align-items: center; justify-content: center; }
        .digital-card-envelope {
          width: 100%;
          max-width: 520px;
          border-radius: 24px;
          padding: 2.8rem 2.2rem;
          text-align: center;
          position: relative;
          box-shadow: var(--shadow-lg);
          transition: all 0.3s ease;
        }
        .digital-card-envelope.blush-editorial {
          background: linear-gradient(155deg, #FFFFFF 0%, #FAF3EB 60%, #F8ECEF 100%);
          color: var(--text-primary);
          border: 1.5px solid rgba(196, 160, 98, 0.55);
        }
        .digital-card-envelope.burgundy-classic {
          background: linear-gradient(145deg, #4F1020 0%, #3A0A16 100%);
          color: #FCFBF9;
          border: 1.5px solid var(--gold-500);
        }
        .digital-card-envelope.burgundy-classic .card-couple-names,
        .digital-card-envelope.burgundy-classic .card-message-body,
        .digital-card-envelope.burgundy-classic .dd-day {
          color: #FFF9EE;
        }
        .digital-card-envelope.burgundy-classic .guest-name-preview { color: var(--champagne-200); }
        .card-ornament { color: var(--gold-500); letter-spacing: 0.45em; font-size: 0.85rem; }
        .top-ornament { margin-bottom: 1rem; }
        .bottom-ornament { margin-top: 1.4rem; }
        .card-kicker { font-size: 0.68rem; letter-spacing: 0.24em; font-weight: 700; color: var(--gold-600); display: block; margin-bottom: 0.45rem; }
        .card-couple-names { font-size: clamp(2.1rem, 4vw, 3rem); margin-bottom: 0.65rem; color: var(--burgundy-800); line-height: 1.05; }
        .card-monogram {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: 1px solid var(--gold-500);
          margin: 0 auto 1.2rem auto;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 1.15rem;
          color: var(--gold-600);
          font-style: italic;
        }
        .card-honored-guest {
          background: rgba(196, 160, 98, 0.1);
          padding: 0.85rem 1.1rem;
          border-radius: 14px;
          margin-bottom: 1.25rem;
          border: 1px dashed rgba(196, 160, 98, 0.45);
        }
        .guest-prefix { font-size: 0.72rem; display: block; opacity: 0.82; margin-bottom: 0.2rem; }
        .guest-name-preview { font-size: 1.22rem; font-family: var(--font-serif); display: block; color: var(--burgundy-800); }
        .guest-seats-pill {
          display: inline-block;
          margin-top: 0.35rem;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 0.15rem 0.6rem;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.75);
          color: var(--burgundy-700);
        }
        .card-message-body { font-size: 1.18rem; font-style: italic; line-height: 1.5; margin-bottom: 1.5rem; }
        .card-dual-dates {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          border-top: 1px solid var(--border-gold-subtle);
          border-bottom: 1px solid var(--border-gold-subtle);
          padding: 0.85rem 0.5rem;
          margin-bottom: 1.4rem;
        }
        .dual-date-pill { flex: 1; }
        .dd-kicker { display: block; font-size: 0.65rem; letter-spacing: 0.16em; color: var(--gold-600); font-weight: 700; }
        .dd-day { display: block; font-family: var(--font-serif); font-size: 1.25rem; color: var(--burgundy-800); margin: 0.15rem 0; }
        .dd-loc { display: block; font-size: 0.74rem; opacity: 0.85; }
        .dual-date-divider { color: var(--gold-500); font-size: 1.2rem; }

        @media (max-width: 920px) {
          .invitation-editor-grid { grid-template-columns: 1fr; }
          .digital-card-envelope { padding: 2rem 1.35rem; }
        }
      `}</style>
    </div>
  );
};
