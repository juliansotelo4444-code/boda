import React, { useState, useMemo } from 'react';
import { X, Printer, Copy, Check, QrCode, Users, MapPin, Calendar } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { getWeddingMeta, getGuestHeadcount } from '../utils/weddingMeta';

/**
 * Genera una matriz visual determinística de respaldo si no hay conexión a internet
 * para renderizar la imagen del QR desde el servicio externo.
 */
const FallbackQrSvg = ({ code = 'JY-PASS', size = 160 }) => {
  const cells = 15;
  const bits = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < code.length; i++) {
      seed = (seed * 31 + code.charCodeAt(i)) % 999983;
    }
    const matrix = [];
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        // Esquinas fijas estilo buscador QR
        const isTopLeft = r < 4 && c < 4;
        const isTopRight = r < 4 && c >= cells - 4;
        const isBottomLeft = r >= cells - 4 && c < 4;

        let filled = false;
        if (isTopLeft || isTopRight || isBottomLeft) {
          const lr = isBottomLeft ? r - (cells - 4) : r;
          const lc = isTopRight ? c - (cells - 4) : c;
          filled = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2);
        } else {
          seed = (seed * 1664525 + 1013904223) % 4294967296;
          filled = (seed % 7) < 3;
        }
        matrix.push({ r, c, filled });
      }
    }
    return matrix;
  }, [code]);

  const cellSize = size / cells;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ background: '#FCFBF9', padding: '8px', borderRadius: '10px', border: '1px solid var(--border-gold-subtle)' }}>
      {bits.map((b, idx) =>
        b.filled ? (
          <rect
            key={idx}
            x={b.c * cellSize}
            y={b.r * cellSize}
            width={cellSize - 0.5}
            height={cellSize - 0.5}
            rx={1.5}
            fill="#6E1428"
          />
        ) : null
      )}
    </svg>
  );
};

export const QrPassModal = ({ isOpen = true, onClose, guest }) => {
  const { data } = useWedding();
  const { toast } = useToast();
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !guest) return null;

  const meta = getWeddingMeta(data);
  const bride = meta.bride;
  const groom = meta.groom;
  const passCode = guest.passCode || `YJ-${String(guest.name || 'INV').slice(0, 3).toUpperCase()}7`;
  const hc = getGuestHeadcount(guest);
  const seats = guest.maxAllowedSeats ?? hc.total;
  const assignedTable = (data.tables || []).find((t) => t.id === guest.tableId);
  const childMembersSet = new Set((guest.childMembers || []).map((c) => String(c).toLowerCase()));
  const familyMembers = Array.isArray(guest.familyMembers)
    ? guest.familyMembers.filter(Boolean)
    : typeof guest.companionNames === 'string' && guest.companionNames.trim()
      ? guest.companionNames.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)
      : [];

  const passUrl = `${window.location.origin}/?pase=${encodeURIComponent(passCode)}&invitado=${encodeURIComponent(guest.name || '')}&lugares=${seats}&vista=publica`;
  const qrPayload = JSON.stringify({
    boda: `${bride} & ${groom}`,
    codigo: passCode,
    invitado: guest.name,
    integrantes: familyMembers,
    lugares: seats,
    civil: guest.attendingCivil !== false,
    fiesta: guest.attendingParty !== false,
  });
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=6E1428&bgcolor=FCFBF9&data=${encodeURIComponent(qrPayload)}`;

  const handleCopyPassLink = () => {
    navigator.clipboard.writeText(passUrl);
    setCopied(true);
    toast.success('Enlace del Pase QR copiado');
    setTimeout(() => setCopied(false), 2200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="modal-luxury card-luxury qr-printable-area"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '430px',
          width: '94%',
          padding: '1.6rem',
          background: 'linear-gradient(180deg, #FFFDFB 0%, #FAF3EC 100%)',
          border: '2px solid rgba(196, 160, 98, 0.55)',
          textAlign: 'center',
        }}
      >
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span className="editorial-kicker">PASE DIGITAL DE ACCESO</span>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        {/* Marco Interior del Pase */}
        <div
          style={{
            border: '1px solid rgba(196, 160, 98, 0.45)',
            borderRadius: '16px',
            padding: '1.35rem 1.1rem',
            background: '#FFFFFF',
            boxShadow: '0 8px 24px rgba(110, 20, 40, 0.05)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.7rem', color: 'var(--burgundy-700)', fontWeight: 700, lineHeight: 1.1 }}>
            {bride} &amp; {groom}
          </div>
          <span style={{ display: 'block', fontSize: '0.68rem', letterSpacing: '0.2em', color: 'var(--gold-600)', marginTop: '0.25rem', fontWeight: 600 }}>
            INVITACIÓN PERSONALIZADA
          </span>

          <div className="ornament-divider" style={{ margin: '0.85rem auto' }}>
            <QrCode size={14} />
          </div>

          <h3 className="font-serif" style={{ fontSize: '1.35rem', color: 'var(--text-primary)', margin: '0 0 0.4rem 0' }}>
            {guest.name}
          </h3>

          {familyMembers.length > 0 && (
            <div
              style={{
                background: '#FAF5EE',
                border: '1px solid rgba(184, 107, 88, 0.28)',
                borderRadius: '10px',
                padding: '0.55rem 0.75rem',
                marginBottom: '0.75rem',
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: '0.64rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-600)',
                  marginBottom: '0.3rem',
                }}
              >
                Integrantes incluidos ({familyMembers.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.3rem' }}>
                {familyMembers.map((memberName, idx) => {
                  const isChildMem = childMembersSet.has(String(memberName).toLowerCase());
                  return (
                    <span
                      key={`qr-m-${idx}`}
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        color: isChildMem ? '#7C440D' : 'var(--burgundy-800)',
                        background: isChildMem ? '#FFF7E8' : '#FFFFFF',
                        border: `1px solid ${isChildMem ? 'rgba(154, 91, 19, 0.35)' : 'rgba(184, 107, 88, 0.25)'}`,
                        padding: '0.12rem 0.5rem',
                        borderRadius: '999px',
                      }}
                    >
                      {isChildMem ? '🧒 ' : ''}{memberName}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Badges de eventos incluidos */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {meta.civilEnabled && guest.attendingCivil !== false && (
              <span className="badge badge-burgundy">
                <Calendar size={12} /> Civil {meta.civil.parts.shortDate} · {meta.civil.time}
              </span>
            )}
            {meta.partyEnabled && guest.attendingParty !== false && (
              <span className="badge badge-gold">
                <Calendar size={12} /> Fiesta {meta.party.parts.shortDate} · {meta.party.time}
              </span>
            )}
            <span className="badge badge-success">
              <Users size={12} /> {seats} {seats === 1 ? 'Lugar' : 'Lugares'}
            </span>
            {hc.children > 0 && (
              <span className="badge badge-warning">
                🧒 {hc.children} {hc.children === 1 ? 'Niño' : 'Niños'}
              </span>
            )}
          </div>

          {/* Código QR */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            {!imgError ? (
              <img
                src={qrImageUrl}
                alt={`QR Pase ${passCode}`}
                width={165}
                height={165}
                onError={() => setImgError(true)}
                style={{
                  borderRadius: '12px',
                  border: '1px solid var(--border-gold-subtle)',
                  padding: '6px',
                  background: '#FCFBF9',
                }}
              />
            ) : (
              <FallbackQrSvg code={passCode} size={165} />
            )}
          </div>

          <div
            style={{
              display: 'inline-block',
              fontFamily: 'monospace',
              fontSize: '0.88rem',
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: 'var(--burgundy-800)',
              background: 'var(--burgundy-50)',
              padding: '0.32rem 0.9rem',
              borderRadius: '9999px',
              border: '1px solid var(--border-burgundy-subtle)',
              marginBottom: '0.8rem',
            }}
          >
            {passCode}
          </div>

          {assignedTable && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
              <MapPin size={14} color="var(--gold-600)" />
              Mesa asignada: <strong>{assignedTable.name}</strong>
            </div>
          )}

          <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.65rem', lineHeight: 1.4 }}>
            Presenta este pase digital en la recepción para agilizar tu ingreso.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', marginTop: '1.15rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-outline btn-sm" onClick={handleCopyPassLink}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copiado' : 'Copiar Enlace'}
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={handlePrint}>
            <Printer size={14} /> Imprimir / Guardar PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default QrPassModal;
