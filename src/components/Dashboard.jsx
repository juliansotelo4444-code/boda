import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  ArrowRight,
  Camera,
  Edit2,
  Trash2,
  Calendar,
  MessageCircleHeart,
  Compass,
  Eye,
  Mail,
  Settings,
  Users,
  DollarSign,
  CheckSquare
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { ProfilePhotoModal } from './ProfilePhotoModal';
import { EditWeddingModal } from './EditWeddingModal';
import { getWeddingMeta, getGuestHeadcount, isUndecidedGuest, isDeclinedGuest, isActiveGuest } from '../utils/weddingMeta';

const calcCountdown = (targetStr) => {
  const target = new Date(targetStr);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60)
  };
};

export const Dashboard = ({ setActiveTab, setViewMode }) => {
  const { data, isHydrating, toggleTask, deleteTask } = useWedding();
  const { toast } = useToast();
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isEditWeddingModalOpen, setIsEditWeddingModalOpen] = useState(false);
  const [countdownTarget, setCountdownTarget] = useState('party'); // 'civil' | 'party'
  const [confirmDeleteTaskId, setConfirmDeleteTaskId] = useState(null);

  const meta = getWeddingMeta(data);
  const bride = meta.bride;
  const groom = meta.groom;
  const civilDateStr = meta.civil.date;
  const partyDateStr = meta.party.date;
  const customHeroImage =
    data.couple?.heroImageUrl && data.couple.heroImageUrl !== 'NONE'
      ? data.couple.heroImageUrl
      : '/assets/couple.jpg';

  const [civilLeft, setCivilLeft] = useState(() => calcCountdown(civilDateStr));
  const [partyLeft, setPartyLeft] = useState(() => calcCountdown(partyDateStr));

  useEffect(() => {
    const tick = () => {
      setCivilLeft(calcCountdown(civilDateStr));
      setPartyLeft(calcCountdown(partyDateStr));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [civilDateStr, partyDateStr]);

  const activeTime = countdownTarget === 'civil' ? civilLeft : partyLeft;

  // Cálculos de presupuesto
  const totalBudget = data.couple?.totalBudget ?? 25000000;
  const totalAgreed = (data.budgetItems || []).reduce((acc, curr) => acc + (curr.agreed || curr.estimated || 0), 0);
  const totalPaid = (data.budgetItems || []).reduce((acc, curr) => acc + (curr.paid || 0), 0);
  const totalPending = Math.max(0, totalAgreed - totalPaid);
  const totalFree = Math.max(0, totalBudget - totalAgreed);
  const paidPercentage = totalBudget > 0 ? Math.min(100, Math.round((totalPaid / totalBudget) * 100)) : 0;
  const committedPercentage = totalBudget > 0 ? Math.min(100, Math.round((totalAgreed / totalBudget) * 100)) : 0;

  // Cálculos de Invitados Civil y Fiesta (solo activos para asistencia esperada; excluye Por Decidir y Rechazados)
  const allGuests = data.guests || [];
  const guests = allGuests.filter((g) => isActiveGuest(g));
  const declinedGuests = allGuests.filter((g) => isDeclinedGuest(g));
  const declinedPeople = declinedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const undecidedGuests = allGuests.filter((g) => isUndecidedGuest(g));
  const undecidedPeople = undecidedGuests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalGuests = guests.reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const totalChildren = guests.reduce((acc, g) => acc + getGuestHeadcount(g).children, 0);
  const totalAdults = Math.max(0, totalGuests - totalChildren);
  const confirmedGuests = guests.filter((g) => g.status === 'Confirmado').reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const confirmedChildren = guests.filter((g) => g.status === 'Confirmado').reduce((acc, g) => acc + getGuestHeadcount(g).children, 0);
  const confirmedCivil = guests.filter((g) => g.status === 'Confirmado' && g.attendingCivil !== false).reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const confirmedParty = guests.filter((g) => g.status === 'Confirmado' && g.attendingParty !== false).reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const pendingGuests = guests.filter((g) => g.status === 'Pendiente').reduce((acc, g) => acc + getGuestHeadcount(g).total, 0);
  const confirmedPercent = totalGuests > 0 ? Math.round((confirmedGuests / totalGuests) * 100) : 0;

  const urgentTasks = (data.tasks || []).filter((t) => !t.completed).slice(0, 4);
  const wishesCount = (data.guestbook || []).length;
  const pendingWishes = (data.guestbook || []).filter((w) => w.status === 'pending').length;
  const honeymoonGifts = data.honeymoon?.giftsReceived || [];
  const totalGiftedHoneymoon = honeymoonGifts.reduce((acc, g) => acc + (Number(g.amount) || 0), 0);
  const physicalGifts = data.physicalGifts || [];
  const reservedPhysicalGifts = physicalGifts.filter((g) => g.status === 'reserved' || g.status === 'received').length;

  if (isHydrating) {
    return (
      <div className="dashboard-container">
        <div className="skeleton-box" style={{ height: '320px', marginBottom: '2rem', borderRadius: '24px' }} />
        <div className="widgets-grid">
          <div className="skeleton-box" style={{ height: '230px' }} />
          <div className="skeleton-box" style={{ height: '230px' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container animate-fade-in">
      {/* HERO BANNER EDITORIAL DELICADO */}
      <section
        className="hero-wedding-card"
        style={
          customHeroImage
            ? {
                backgroundImage: `url(${customHeroImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }
            : {
                background: 'linear-gradient(145deg, #440C18 0%, #5B1322 52%, #3B0914 100%)'
              }
        }
      >
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-top-badge">
            <span>✦ BODA {bride.toUpperCase()} &amp; {groom.toUpperCase()} ✦</span>
          </div>

          <h2 className="hero-headline font-serif">
            El camino hacia <span className="highlight-script">Nuestro Gran Día</span>
          </h2>
          <p className="hero-subtext">
            {meta.civilEnabled && `${meta.civil.title} ${meta.civil.parts.fullDate} (${meta.civil.venue})`}
            {meta.civilEnabled && meta.partyEnabled && ' • '}
            {meta.partyEnabled && `${meta.party.title} ${meta.party.parts.fullDate} (${meta.party.venue})`}
          </p>

          {/* CONMUTADOR DE CUENTA REGRESIVA DUAL */}
          <div className="countdown-switcher">
            {meta.civilEnabled && (
              <button
                type="button"
                className={`cd-switch-btn ${countdownTarget === 'civil' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('civil')}
              >
                <Calendar size={13} /> Civil • {meta.civil.parts.shortDate}
              </button>
            )}
            {meta.partyEnabled && (
              <button
                type="button"
                className={`cd-switch-btn ${countdownTarget === 'party' ? 'active' : ''}`}
                onClick={() => setCountdownTarget('party')}
              >
                <Calendar size={13} /> Fiesta • {meta.party.parts.shortDate}
              </button>
            )}
          </div>

          {/* CUENTA REGRESIVA */}
          <div className="countdown-grid">
            <div className="countdown-box">
              <span className="countdown-number">{activeTime.days}</span>
              <span className="countdown-label">DÍAS</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-number">{String(activeTime.hours).padStart(2, '0')}</span>
              <span className="countdown-label">HORAS</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-number">{String(activeTime.minutes).padStart(2, '0')}</span>
              <span className="countdown-label">MINUTOS</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-number">{String(activeTime.seconds).padStart(2, '0')}</span>
              <span className="countdown-label">SEGUNDOS</span>
            </div>
          </div>

          <div className="hero-quick-actions">
            <button type="button" className="btn-secondary" onClick={() => setViewMode('public')}>
              <Eye size={15} /> Ver Web Pública
            </button>
            <button type="button" className="btn-outline-champagne" onClick={() => setActiveTab('invitations')}>
              <Mail size={15} /> Invitación &amp; Pases QR
            </button>
            <button type="button" className="btn-secondary" onClick={() => setActiveTab('settings')}>
              <Settings size={15} /> Configuración Integral
            </button>
            <button type="button" className="btn-secondary" onClick={() => setIsPhotoModalOpen(true)}>
              <Camera size={15} /> Cambiar Fotos
            </button>
          </div>
        </div>
      </section>

      <ProfilePhotoModal isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} />
      <EditWeddingModal isOpen={isEditWeddingModalOpen} onClose={() => setIsEditWeddingModalOpen(false)} />

      {/* FRANJA EJECUTIVA DE 4 KPIs RÁPIDOS */}
      <div className="dashboard-kpi-strip">
        <button type="button" className="card-luxury kpi-tile" onClick={() => setActiveTab('guests')}>
          <div className="kpi-icon-circle"><Users size={18} /></div>
          <div className="kpi-copy">
            <span className="kpi-label">Invitados Confirmados</span>
            <strong className="kpi-value">{confirmedGuests} <small>/ {totalGuests} pax</small></strong>
          </div>
          <ArrowRight size={15} className="kpi-arrow" />
        </button>

        <button type="button" className="card-luxury kpi-tile" onClick={() => setActiveTab('finances')}>
          <div className="kpi-icon-circle"><DollarSign size={18} /></div>
          <div className="kpi-copy">
            <span className="kpi-label">Presupuesto Pagado</span>
            <strong className="kpi-value">{paidPercentage}% <small>(${totalPaid.toLocaleString('es-AR')})</small></strong>
          </div>
          <ArrowRight size={15} className="kpi-arrow" />
        </button>

        <button type="button" className="card-luxury kpi-tile" onClick={() => setActiveTab('tasks')}>
          <div className="kpi-icon-circle"><CheckSquare size={18} /></div>
          <div className="kpi-copy">
            <span className="kpi-label">Preparativos Pendientes</span>
            <strong className="kpi-value">{(data.tasks || []).filter((t) => !t.completed).length} <small>tareas</small></strong>
          </div>
          <ArrowRight size={15} className="kpi-arrow" />
        </button>

        <button type="button" className="card-luxury kpi-tile" onClick={() => setActiveTab('moderation')}>
          <div className="kpi-icon-circle"><MessageCircleHeart size={18} /></div>
          <div className="kpi-copy">
            <span className="kpi-label">Deseos &amp; Bariloche</span>
            <strong className="kpi-value">{wishesCount} <small>deseos · {honeymoonGifts.length} regalos</small></strong>
          </div>
          <ArrowRight size={15} className="kpi-arrow" />
        </button>
      </div>

      {/* GRILLA DE WIDGETS */}
      <div className="widgets-grid">
        {/* WIDGET 1: PRESUPUESTO */}
        <div className="card-luxury widget-card">
          <div className="widget-header">
            <div>
              <span className="widget-kicker">CONTROL FINANCIERO</span>
              <h3 className="widget-title">Presupuesto vs. Pagado</h3>
            </div>
            <button type="button" className="btn-text-link" onClick={() => setActiveTab('finances')}>
              Ver Detalle <ArrowRight size={14} />
            </button>
          </div>

          <div className="budget-visual-wrap">
            <div className="donut-chart-container">
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path
                  className="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle-stroke-free"
                  strokeDasharray={`${committedPercentage}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle-stroke-paid"
                  strokeDasharray={`${paidPercentage}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="donut-center-text">
                <span className="donut-percentage">{paidPercentage}%</span>
                <span className="donut-label">Pagado</span>
              </div>
            </div>

            <div className="budget-metrics-list">
              <div className="metric-row">
                <span className="metric-dot dot-burgundy"></span>
                <span className="metric-name">Pagado hasta hoy:</span>
                <strong className="metric-value">${totalPaid.toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</strong>
              </div>
              <div className="metric-row">
                <span className="metric-dot dot-champagne"></span>
                <span className="metric-name">Saldo comprometido:</span>
                <strong className="metric-value">${totalPending.toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</strong>
              </div>
              <div className="metric-row">
                <span className="metric-dot dot-free"></span>
                <span className="metric-name">Disponible libre:</span>
                <strong className="metric-value font-success">${totalFree.toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</strong>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-row total-row">
                <span>Presupuesto Meta:</span>
                <span className="total-badge">${totalBudget.toLocaleString('es-AR')} {data.couple?.currency || 'ARS'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* WIDGET 2: INVITADOS CIVIL & FIESTA */}
        <div className="card-luxury widget-card">
          <div className="widget-header">
            <div>
              <span className="widget-kicker">ASISTENCIA EN TIEMPO REAL</span>
              <h3 className="widget-title">
                Invitados: Civil ({meta.civil.parts.slashDate}) &amp; Fiesta ({meta.party.parts.slashDate})
              </h3>
            </div>
            <button type="button" className="btn-text-link" onClick={() => setActiveTab('guests')}>
              Gestionar <ArrowRight size={14} />
            </button>
          </div>

          <div className="rsvp-progress-wrapper">
            <div className="rsvp-big-stat">
              <span className="stat-number">{confirmedGuests}</span>
              <span className="stat-sub">de {totalGuests} personas confirmadas ({confirmedPercent}%)</span>
            </div>

            <div className="progress-bar-stacked">
              <div className="bar-confirmed" style={{ width: `${confirmedPercent}%` }}></div>
              <div className="bar-pending" style={{ width: `${totalGuests > 0 ? Math.round((pendingGuests / totalGuests) * 100) : 0}%` }}></div>
            </div>

            <div className="rsvp-chips">
              {meta.civilEnabled && (
                <span className="chip confirmed">Civil {meta.civil.parts.shortDate}: {confirmedCivil} pax</span>
              )}
              {meta.partyEnabled && (
                <span className="chip confirmed">Fiesta {meta.party.parts.shortDate}: {confirmedParty} pax</span>
              )}
              <span className="chip pending">👤 {totalAdults} Adultos • 🧒 {totalChildren} {totalChildren === 1 ? 'Niño' : 'Niños'} ({confirmedChildren} conf.)</span>
              <span className="chip pending">⏳ {pendingGuests} Pendientes</span>
              {declinedPeople > 0 && (
                <span className="chip pending">❌ {declinedPeople} No asisten</span>
              )}
              {undecidedPeople > 0 && (
                <span className="chip pending">🤔 {undecidedPeople} Por decidir ({undecidedGuests.length})</span>
              )}
              <span className="chip tables-stat">🪑 {(data.tables || []).length} Mesas</span>
            </div>
          </div>
        </div>

        {/* WIDGET 3: PRÓXIMAS TAREAS URGENTES */}
        <div className="card-luxury widget-card">
          <div className="widget-header">
            <div>
              <span className="widget-kicker">ITINERARIO Y PREPARATIVOS</span>
              <h3 className="widget-title">Próximas Tareas</h3>
            </div>
            <button type="button" className="btn-text-link" onClick={() => setActiveTab('tasks')}>
              Ver Cronograma <ArrowRight size={14} />
            </button>
          </div>

          <div className="tasks-compact-list">
            {urgentTasks.length === 0 ? (
              <div className="empty-tasks-state">
                <CheckCircle size={30} color="var(--burgundy-700)" />
                <p>¡Todo al día! El itinerario del Civil y Fiesta está listo para tus invitados.</p>
              </div>
            ) : (
              urgentTasks.map((task) => (
                <div key={task.id} className="task-item-compact">
                  <button
                    type="button"
                    className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.completed && <CheckCircle size={14} color="#fff" />}
                  </button>
                  <div className="task-info">
                    <span className="task-name">{task.title}</span>
                    <div className="task-meta">
                      <span className={`badge-priority ${(task.priority || 'Media').toLowerCase()}`}>{task.priority || 'Media'}</span>
                      <span>👤 {task.assignedTo}</span>
                      <span>📅 {task.dueDate}</span>
                    </div>
                  </div>
                  {confirmDeleteTaskId === task.id ? (
                    <div style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        style={{ background: '#DC2626', borderColor: '#DC2626', padding: '0.22rem 0.55rem', fontSize: '0.7rem' }}
                        onClick={() => {
                          deleteTask(task.id);
                          setConfirmDeleteTaskId(null);
                          toast.info('Tarea eliminada');
                        }}
                      >
                        Borrar
                      </button>
                      <button
                        type="button"
                        className="btn-outline-subtle btn-sm"
                        style={{ padding: '0.22rem 0.48rem', fontSize: '0.7rem' }}
                        onClick={() => setConfirmDeleteTaskId(null)}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      onClick={() => setConfirmDeleteTaskId(task.id)}
                      title="Eliminar tarea"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* WIDGET 4: LUNA DE MIEL BARILOCHE & MODERACIÓN */}
        <div className="card-luxury widget-card ai-shortcut-card">
          <div className="widget-header">
            <div>
              <span className="widget-kicker font-gold">COMUNIDAD &amp; BARILOCHE</span>
              <h3 className="widget-title">Muro de Deseos &amp; Luna de Miel</h3>
            </div>
            <span className="sparkle-ai-badge">✨ En Vivo</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1rem' }}>
            <div style={{ background: '#FFFFFF', padding: '0.9rem', borderRadius: '14px', border: '1px solid var(--border-gold-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--burgundy-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                <MessageCircleHeart size={15} /> Buenos Deseos
              </div>
              <strong style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', color: 'var(--burgundy-900)', display: 'block', marginTop: '0.2rem' }}>
                {wishesCount}
              </strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {pendingWishes > 0 ? `${pendingWishes} pendientes de moderación` : 'Todos aprobados'}
              </span>
            </div>

            <div style={{ background: '#FFFFFF', padding: '0.9rem', borderRadius: '14px', border: '1px solid var(--border-gold-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--gold-700)', fontSize: '0.78rem', fontWeight: 600 }}>
                <Compass size={15} /> Regalos &amp; Bariloche
              </div>
              <strong style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', color: 'var(--burgundy-900)', display: 'block', marginTop: '0.2rem' }}>
                ${totalGiftedHoneymoon.toLocaleString('es-AR')}
              </strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {honeymoonGifts.length} Bariloche • {reservedPhysicalGifts}/{physicalGifts.length} físicos
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn-outline btn-sm" onClick={() => setActiveTab('moderation')}>
              Moderar Fotos &amp; Deseos
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setActiveTab('honeymoon')}>
              Regalos Físicos &amp; Miel
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-container {
          max-width: 1380px;
          margin: 0 auto;
          padding: 2rem 1.25rem 4rem 1.25rem;
        }
        .hero-wedding-card {
          position: relative;
          border-radius: 26px;
          padding: 3.1rem 1.85rem;
          margin-bottom: 1.5rem;
          color: #FCFBF9;
          overflow: hidden;
          box-shadow:
            0 24px 56px -14px rgba(58, 10, 22, 0.34),
            0 8px 20px -6px rgba(58, 10, 22, 0.2);
          border: 1px solid rgba(239, 229, 216, 0.3);
        }
        .hero-wedding-card::after {
          content: '';
          position: absolute;
          inset: 12px;
          border-radius: 18px;
          border: 1px solid rgba(246, 239, 230, 0.18);
          pointer-events: none;
          z-index: 1;
        }
        .hero-overlay {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(154, 42, 66, 0.34) 0%, transparent 62%),
            linear-gradient(155deg, rgba(58, 10, 22, 0.84) 0%, rgba(91, 19, 34, 0.72) 55%, rgba(36, 7, 14, 0.86) 100%);
          backdrop-filter: blur(2px);
        }
        .dashboard-kpi-strip {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 1.6rem;
        }
        .kpi-tile {
          padding: 1.05rem 1.2rem;
          display: flex;
          align-items: center;
          gap: 0.9rem;
          text-align: left;
          width: 100%;
          cursor: pointer;
        }
        .kpi-tile:hover {
          transform: translateY(-2px);
        }
        .kpi-icon-circle {
          width: 42px;
          height: 42px;
          border-radius: 14px;
          background: linear-gradient(145deg, var(--burgundy-50) 0%, #F4E6E9 100%);
          border: 1px solid rgba(91, 19, 34, 0.14);
          color: var(--burgundy-700);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .kpi-copy {
          flex: 1;
          min-width: 0;
        }
        .kpi-label {
          display: block;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 0.15rem;
        }
        .kpi-value {
          display: block;
          font-family: var(--font-serif);
          font-size: 1.28rem;
          color: var(--burgundy-900);
          line-height: 1.15;
          font-variant-numeric: tabular-nums;
        }
        .kpi-value small {
          font-family: var(--font-sans);
          font-size: 0.74rem;
          font-weight: 500;
          color: var(--text-secondary);
        }
        .kpi-arrow {
          color: var(--gold-500);
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .kpi-tile:hover .kpi-arrow {
          transform: translateX(3px);
          color: var(--burgundy-700);
        }
        .hero-content {
          position: relative;
          z-index: 2;
          text-align: center;
          max-width: 880px;
          margin: 0 auto;
        }
        .hero-top-badge {
          display: inline-flex;
          align-items: center;
          background: rgba(252, 251, 249, 0.14);
          border: 1px solid rgba(228, 207, 168, 0.55);
          color: var(--champagne-200);
          padding: 0.35rem 1.15rem;
          border-radius: 9999px;
          font-size: 0.74rem;
          letter-spacing: 0.2em;
          font-weight: 600;
          margin-bottom: 1rem;
        }
        .hero-headline {
          font-size: clamp(1.85rem, 4.2vw, 3rem);
          font-weight: 600;
          color: #FFFDF9;
          margin-bottom: 0.45rem;
        }
        .highlight-script {
          font-family: 'Great Vibes', var(--font-display), Georgia, serif;
          font-style: normal;
          font-size: 1.28em;
          color: #F6E6D4;
          font-weight: 400;
          margin-left: 0.15rem;
        }
        .hero-subtext {
          font-size: clamp(0.86rem, 2vw, 1.02rem);
          color: rgba(252, 251, 249, 0.88);
          margin-bottom: 1.4rem;
        }
        .countdown-switcher {
          display: inline-flex;
          background: rgba(30, 10, 16, 0.55);
          padding: 4px;
          border-radius: 9999px;
          border: 1px solid rgba(228, 207, 168, 0.3);
          gap: 4px;
          margin-bottom: 1.15rem;
        }
        .cd-switch-btn {
          background: transparent;
          color: rgba(252, 251, 249, 0.8);
          padding: 0.36rem 0.95rem;
          border-radius: 9999px;
          font-size: 0.76rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .cd-switch-btn.active {
          background: #FCFBF9;
          color: var(--burgundy-800);
        }
        .countdown-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.9rem;
          max-width: 580px;
          margin: 0 auto 2rem auto;
        }
        .countdown-box {
          background: rgba(252, 251, 249, 0.12);
          border: 1px solid rgba(228, 207, 168, 0.35);
          padding: 1rem 0.5rem;
          border-radius: 16px;
          backdrop-filter: blur(8px);
        }
        .countdown-number {
          display: block;
          font-family: var(--font-serif);
          font-size: clamp(1.6rem, 3.5vw, 2.3rem);
          font-weight: 700;
          color: #FFFDF9;
          line-height: 1;
          margin-bottom: 0.25rem;
        }
        .countdown-label {
          font-size: 0.65rem;
          letter-spacing: 0.18em;
          color: var(--champagne-200);
          font-weight: 600;
        }
        .hero-quick-actions {
          display: flex;
          justify-content: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .btn-outline-champagne {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(239, 226, 204, 0.6);
          color: #FFFDF9;
          padding: 0.72rem 1.3rem;
          border-radius: 9999px;
          font-weight: 600;
          font-size: 0.86rem;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
        }
        .btn-outline-champagne:hover {
          background: rgba(255, 255, 255, 0.22);
        }
        .widgets-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }
        .widget-card { padding: 1.6rem; }
        .widget-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.25rem;
          gap: 0.5rem;
        }
        .widget-kicker {
          font-size: 0.68rem;
          letter-spacing: 0.16em;
          color: var(--gold-600);
          font-weight: 700;
          text-transform: uppercase;
          display: block;
          margin-bottom: 0.2rem;
        }
        .widget-title { font-size: 1.18rem; margin: 0; color: var(--burgundy-900); }
        .btn-text-link {
          background: none;
          color: var(--burgundy-700);
          font-size: 0.82rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.28rem;
          white-space: nowrap;
        }
        .budget-visual-wrap { display: flex; align-items: center; gap: 1.6rem; }
        .donut-chart-container { position: relative; width: 132px; height: 132px; flex-shrink: 0; }
        .circular-chart { width: 100%; height: 100%; transform: rotate(-90deg); }
        .circle-bg { fill: none; stroke: #F3ECE5; stroke-width: 3.8; }
        .circle-stroke-free { fill: none; stroke: var(--gold-500); stroke-width: 3.8; stroke-linecap: round; }
        .circle-stroke-paid { fill: none; stroke: var(--burgundy-700); stroke-width: 4.2; stroke-linecap: round; }
        .donut-center-text {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .donut-percentage { font-size: 1.5rem; font-weight: 700; color: var(--burgundy-700); font-family: var(--font-serif); line-height: 1; }
        .donut-label { font-size: 0.65rem; color: var(--text-muted); margin-top: 0.2rem; }
        .budget-metrics-list { flex: 1; display: flex; flex-direction: column; gap: 0.55rem; width: 100%; }
        .metric-row { display: flex; align-items: center; font-size: 0.85rem; color: var(--text-secondary); }
        .metric-dot { width: 9px; height: 9px; border-radius: 50%; margin-right: 0.55rem; flex-shrink: 0; }
        .dot-burgundy { background: var(--burgundy-700); }
        .dot-champagne { background: var(--gold-500); }
        .dot-free { background: #1B5E38; }
        .metric-name { flex: 1; }
        .metric-value { color: var(--text-primary); }
        .font-success { color: #1B5E38; }
        .metric-divider { height: 1px; background: var(--border-gold-subtle); margin: 0.2rem 0; }
        .total-row { font-weight: 700; color: var(--burgundy-900); }
        .total-badge {
          background: var(--champagne-100);
          padding: 0.18rem 0.6rem;
          border-radius: 9999px;
          border: 1px solid var(--border-gold-subtle);
          font-size: 0.86rem;
        }
        .tasks-compact-list { display: flex; flex-direction: column; gap: 0.65rem; }
        .empty-tasks-state { text-align: center; padding: 1.6rem 1rem; color: var(--text-secondary); font-size: 0.88rem; }
        .empty-tasks-state p { margin-top: 0.5rem; }
        .task-item-compact {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.65rem 0.8rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 12px;
        }
        .task-checkbox {
          width: 21px;
          height: 21px;
          border-radius: 50%;
          border: 2px solid var(--burgundy-500);
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
          flex-shrink: 0;
        }
        .task-checkbox.checked { background: var(--burgundy-700); border-color: var(--burgundy-700); }
        .task-info { flex: 1; }
        .task-name { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); display: block; margin-bottom: 0.25rem; }
        .task-meta { display: flex; gap: 0.6rem; font-size: 0.74rem; color: var(--text-muted); align-items: center; flex-wrap: wrap; }
        .badge-priority { font-size: 0.68rem; font-weight: 700; padding: 0.1rem 0.45rem; border-radius: 9999px; }
        .badge-priority.urgente { background: #FEF2F2; color: #C62828; }
        .badge-priority.alta { background: #FFF7E8; color: #9A5B13; }
        .badge-priority.media { background: #EDF7F0; color: #1B5E38; }
        .rsvp-progress-wrapper { display: flex; flex-direction: column; gap: 1rem; }
        .rsvp-big-stat { display: flex; align-items: baseline; gap: 0.55rem; flex-wrap: wrap; }
        .stat-number { font-size: 2.1rem; font-family: var(--font-serif); font-weight: 700; color: var(--burgundy-700); }
        .stat-sub { color: var(--text-secondary); font-size: 0.88rem; }
        .progress-bar-stacked { height: 11px; background: #EEE7DE; border-radius: 9999px; overflow: hidden; display: flex; }
        .bar-confirmed { background: linear-gradient(90deg, var(--burgundy-700) 0%, var(--burgundy-500) 100%); }
        .bar-pending { background: var(--gold-500); }
        .rsvp-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .chip { font-size: 0.76rem; padding: 0.28rem 0.72rem; border-radius: 9999px; font-weight: 600; }
        .chip.confirmed { background: var(--burgundy-50); color: var(--burgundy-700); border: 1px solid var(--border-burgundy-subtle); }
        .chip.pending { background: #FFF7E8; color: #9A5B13; }
        .chip.tables-stat { background: white; border: 1px solid var(--border-gold-subtle); color: var(--text-secondary); }
        .ai-shortcut-card { background: linear-gradient(135deg, #FFFFFF 0%, #FAF4EE 100%); }
        .sparkle-ai-badge {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border: 1px solid var(--border-gold-subtle);
          font-size: 0.74rem;
          font-weight: 700;
          padding: 0.22rem 0.65rem;
          border-radius: 9999px;
        }

        @media (max-width: 1080px) {
          .dashboard-kpi-strip { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .widgets-grid { grid-template-columns: 1fr; }
          .countdown-grid { grid-template-columns: repeat(2, 1fr); }
          .budget-visual-wrap { flex-direction: column; text-align: center; }
        }
        @media (max-width: 560px) {
          .dashboard-kpi-strip { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
