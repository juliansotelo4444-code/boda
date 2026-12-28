import React, { useState } from 'react';
import {
  Bell,
  Eye,
  LayoutDashboard,
  Users,
  Image as ImageIcon,
  CheckSquare,
  DollarSign,
  Compass,
  Sparkles,
  Mail,
  RotateCcw,
  Utensils,
  Camera,
  ShieldCheck,
  Lock,
  Menu,
  X,
  Settings,
  RefreshCw,
  Cloud,
  HardDrive
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { ProfilePhotoModal } from './ProfilePhotoModal';
import { getWeddingMeta } from '../utils/weddingMeta';

export const Navbar = ({ activeTab, setActiveTab, viewMode, setViewMode }) => {
  const {
    data,
    requestNotificationPermission,
    notificationPermission,
    sendTestNotification,
    resetToZero,
    currentUser,
    switchUser,
    syncAllData,
    syncStatus,
    isCloudConnected
  } = useWedding();
  const { toast } = useToast();
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const pendingPhotosCount = (data.photos || []).filter((p) => p.status === 'pending').length;
  const pendingWishesCount = (data.guestbook || []).filter((w) => w.status === 'pending').length;
  const totalPendingMod = pendingPhotosCount + pendingWishesCount;

  const meta = getWeddingMeta(data);
  const bride = meta.bride;
  const groom = meta.groom;
  const monogram = meta.monogram;

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'guests', label: 'Invitados', icon: Users },
    { id: 'catering', label: 'Menú', icon: Utensils },
    { id: 'tasks', label: 'Itinerario', icon: CheckSquare },
    { id: 'finances', label: 'Presupuesto', icon: DollarSign },
    { id: 'album', label: 'Álbum', icon: ImageIcon },
    { id: 'moderation', label: 'Moderación', icon: ShieldCheck, badge: totalPendingMod },
    { id: 'invitations', label: 'Invitación & QR', icon: Mail },
    { id: 'honeymoon', label: 'Regalos & Miel', icon: Compass },
    { id: 'ai', label: 'Asistente IA', icon: Sparkles },
    { id: 'settings', label: 'Configuración', icon: Settings }
  ];

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  // MODO PÚBLICO: Cabecera minimalista marfil translúcida
  if (viewMode === 'public') {
    return (
      <header className="navbar-delicate navbar-public">
        <div className="navbar-inner">
          <a href="#hero-public" className="brand-delicate">
            <span className="monogram-circle">{monogram}</span>
            <div className="brand-copy">
              <span className="brand-kicker">{meta.summary.dualEventsLine.toUpperCase()}</span>
              <span className="brand-names font-display">
                <em>{bride} &amp; {groom}</em>
              </span>
            </div>
          </a>

          <nav className="public-desktop-links">
            <a href="#historia">Historia</a>
            <a href="#eventos">Civil &amp; Fiesta</a>
            <a href="#itinerario">Itinerario</a>
            <a href="#dresscode">Dress Code</a>
            <a href="#rsvp-section">RSVP</a>
            <a href="#bariloche">Bariloche</a>
            <a href="#galeria-viva">Fotos</a>
            <a href="#deseos">Deseos</a>
          </nav>

          <button
            type="button"
            className="btn-admin-switch"
            onClick={() => setViewMode('admin')}
            title="Volver al Panel de Organización de los Novios"
          >
            <Lock size={13} />
            <span>Acceso Novios</span>
          </button>
        </div>

        <style>{`
          .navbar-delicate {
            background: rgba(252, 251, 249, 0.92);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border-bottom: 1px solid rgba(196, 160, 98, 0.28);
            position: sticky;
            top: 0;
            z-index: 1000;
            box-shadow: 0 4px 20px rgba(110, 20, 40, 0.04);
          }
          .navbar-inner {
            max-width: 1380px;
            margin: 0 auto;
            padding: 0.72rem 1.25rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
          }
          .brand-delicate {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            text-decoration: none;
            color: var(--text-primary);
            min-width: 0;
          }
          .monogram-circle {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            border: 1px solid rgba(196, 160, 98, 0.55);
            background: linear-gradient(135deg, #FFFDF9 0%, #F8ECEF 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: var(--font-display);
            font-style: italic;
            font-weight: 700;
            font-size: 0.95rem;
            color: var(--burgundy-700);
            flex-shrink: 0;
          }
          .brand-copy {
            display: flex;
            flex-direction: column;
            min-width: 0;
          }
          .brand-kicker {
            font-size: 0.62rem;
            letter-spacing: 0.18em;
            color: var(--gold-600);
            font-weight: 600;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .brand-names {
            font-size: 1.28rem;
            line-height: 1.1;
            color: var(--burgundy-800);
          }
          .public-desktop-links {
            display: flex;
            align-items: center;
            gap: 1.1rem;
          }
          .public-desktop-links a {
            text-decoration: none;
            font-size: 0.82rem;
            font-weight: 500;
            color: var(--text-secondary);
            transition: color 0.2s ease;
            white-space: nowrap;
          }
          .public-desktop-links a:hover {
            color: var(--burgundy-700);
          }
          .btn-admin-switch {
            background: var(--burgundy-50);
            border: 1px solid rgba(110, 20, 40, 0.18);
            color: var(--burgundy-700);
            padding: 0.42rem 0.9rem;
            border-radius: 9999px;
            font-size: 0.76rem;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .btn-admin-switch:hover {
            background: var(--burgundy-100);
            border-color: var(--burgundy-700);
          }
          @media (max-width: 1024px) {
            .public-desktop-links {
              display: none;
            }
          }
          @media (max-width: 480px) {
            .brand-kicker {
              font-size: 0.56rem;
              letter-spacing: 0.12em;
            }
            .btn-admin-switch span {
              display: none;
            }
            .btn-admin-switch {
              padding: 0.48rem;
            }
          }
        `}</style>
      </header>
    );
  }

  // MODO ADMIN: Cabecera editorial luminosa + navegación adaptable móvil/desktop
  return (
    <header className="navbar-delicate">
      <div className="navbar-top-admin">
        <div
          className="brand-wrap-delicate"
          onClick={() => handleTabClick('dashboard')}
          style={{ cursor: 'pointer' }}
        >
          <div className="monogram-circle">{monogram}</div>
          <div>
            <span className="brand-kicker-admin">ORGANIZADOR DE BODA</span>
            <h1 className="brand-title-admin font-display">
              <em>{bride} &amp; {groom}</em>
              <span className="date-pill-mini">{meta.summary.dualShort}</span>
            </h1>
          </div>
        </div>

        {/* Selector de Perspectiva (Panel Novios vs Web Invitados) */}
        <div className="view-mode-toggle-delicate">
          <button
            type="button"
            className="toggle-pill-btn active"
            onClick={() => setViewMode('admin')}
          >
            Panel Novios
          </button>
          <button
            type="button"
            className="toggle-pill-btn"
            onClick={() => setViewMode('public')}
          >
            <Eye size={14} /> Ver Web Invitados
          </button>
        </div>

        {/* Acciones rápidas */}
        <div className="header-actions-delicate">
          <button
            type="button"
            className="action-chip-btn hide-mobile"
            title={
              isCloudConnected
                ? 'Conectado y sincronizado en la nube — clic para sincronizar ahora'
                : 'Guardado localmente en este dispositivo — clic para intentar sincronizar con la nube'
            }
            style={{
              borderColor: isCloudConnected ? 'rgba(21, 128, 61, 0.35)' : 'var(--border-gold-subtle)',
              color: isCloudConnected ? '#15803D' : 'var(--text-secondary)',
              background: isCloudConnected ? '#EDF7F0' : 'rgba(255,255,255,0.88)',
            }}
            onClick={async () => {
              const res = await syncAllData();
              if (res?.cloudSynced) {
                toast.success('¡Todo sincronizado en la nube y en tus dispositivos!');
              } else {
                toast.info('Datos guardados localmente (servidor en la nube no conectado ahora)');
              }
            }}
          >
            {syncStatus === 'syncing' ? (
              <RefreshCw size={13} className="animate-spin" />
            ) : isCloudConnected ? (
              <Cloud size={13} />
            ) : (
              <HardDrive size={13} />
            )}
            <span className="hide-tablet">
              {syncStatus === 'syncing' ? 'Sync...' : isCloudConnected ? 'Sincronizado' : 'Local'}
            </span>
          </button>

          <button
            type="button"
            className="action-chip-btn hide-mobile"
            title="Activar o probar notificaciones"
            onClick={async () => {
              if (notificationPermission !== 'granted') {
                const perm = await requestNotificationPermission();
                if (perm === 'granted') toast.success('Notificaciones activadas');
                else toast.info('Puedes activar las alertas desde la configuración del navegador');
              } else {
                sendTestNotification(
                  `Recordatorio para ${bride} & ${groom} 💍`,
                  `${meta.summary.dualEventsLine} — Todo sincronizado en tu panel.`
                );
                toast.success('Alerta de prueba enviada');
              }
            }}
          >
            <Bell size={14} />
            <span className="hide-tablet">
              {notificationPermission === 'granted' ? 'Alertas ON' : 'Alertas'}
            </span>
          </button>

          {/* WIDGET PERFIL DE USUARIO NOVIOS */}
          <div className="user-profile-widget" style={{ position: 'relative' }}>
            <button
              type="button"
              className="action-chip-btn user-chip-btn"
              onClick={() => setUserMenuOpen(prev => !prev)}
              title="Cambiar usuario activo (Julián o Yanet)"
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--burgundy-50)', borderColor: 'rgba(110, 20, 40, 0.2)' }}
            >
              <span>{currentUser?.key === 'yanet' ? '👰' : '🤵'}</span>
              <strong style={{ fontSize: '0.78rem', color: 'var(--burgundy-800)' }}>{currentUser?.shortName || 'Julián'}</strong>
            </button>

            {userMenuOpen && (
              <div className="user-dropdown-luxury animate-fade-in" style={{
                position: 'absolute',
                top: '110%',
                right: 0,
                background: '#FFFDF9',
                border: '1px solid rgba(196, 160, 98, 0.4)',
                boxShadow: '0 10px 28px rgba(110, 20, 40, 0.18)',
                borderRadius: '8px',
                padding: '0.8rem',
                width: '240px',
                zIndex: 1100
              }}>
                <div style={{ borderBottom: '1px solid rgba(196, 160, 98, 0.25)', paddingBottom: '0.6rem', marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                    Sesión Activa
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>{currentUser?.key === 'yanet' ? '👰' : '🤵'}</span>
                    <div>
                      <strong style={{ fontSize: '0.88rem', color: 'var(--burgundy-900)', display: 'block' }}>{currentUser?.name}</strong>
                      <small style={{ fontSize: '0.72rem', color: 'var(--gold-600)' }}>{currentUser?.email}</small>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="btn-outline-subtle"
                    style={{ width: '100%', justifyContent: 'flex-start', fontSize: '0.76rem', padding: '0.4rem 0.6rem', background: '#FFF' }}
                    onClick={() => {
                      const nextKey = currentUser?.key === 'yanet' ? 'julian' : 'yanet';
                      switchUser(nextKey);
                      setUserMenuOpen(false);
                      toast.success(`Cambiado a sesión de ${nextKey === 'yanet' ? 'Yanet' : 'Julián'}`);
                    }}
                  >
                    <span>{currentUser?.key === 'yanet' ? '🤵 Cambiar a Julián' : '👰 Cambiar a Yanet'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.76rem', padding: '0.4rem 0.6rem' }}
                    onClick={async () => {
                      setUserMenuOpen(false);
                      const res = await syncAllData();
                      if (res.success) toast.success('¡Sincronización total completada en vivo!');
                      else toast.error('Error al sincronizar');
                    }}
                  >
                    <span>🔄 Sincronizar Todo</span>
                  </button>

                  <button
                    type="button"
                    className="btn-outline-subtle"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.74rem', padding: '0.38rem 0.6rem', color: '#B91C1C', borderColor: 'rgba(185, 28, 28, 0.25)' }}
                    onClick={() => {
                      try {
                        localStorage.removeItem('boda_authenticated_user');
                        localStorage.setItem('wedding_view_mode', 'public');
                      } catch {
                        // ignore
                      }
                      setUserMenuOpen(false);
                      setViewMode('public');
                      toast.info('Sesión privada cerrada');
                    }}
                  >
                    <span>🔒 Cerrar Sesión Privada</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            className="avatar-trigger-delicate"
            onClick={() => setIsPhotoModalOpen(true)}
            title="Cambiar foto de perfil o portada"
          >
            {data.couple?.avatarUrl && data.couple.avatarUrl !== 'NONE' ? (
              <img
                src={data.couple.avatarUrl}
                alt={`${bride} & ${groom}`}
                className="couple-avatar-delicate"
              />
            ) : (
              <span className="monogram-circle" style={{ width: '36px', height: '36px', fontSize: '0.78rem' }}>
                {bride[0]}&amp;{groom[0]}
              </span>
            )}
            <span className="avatar-cam-dot">
              <Camera size={10} />
            </span>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Abrir menú de secciones"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {/* Barra de pestañas desktop + menú desplegable móvil */}
      <nav className={`nav-tabs-delicate ${mobileMenuOpen ? 'open-mobile' : ''}`}>
        <div className="nav-tabs-scroll-delicate">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabClick(item.id)}
                className={`nav-tab-delicate ${isActive ? 'active' : ''}`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="nav-badge-count">{item.badge}</span>
                )}
              </button>
            );
          })}

          {mobileMenuOpen && (
            <div className="mobile-extra-actions">
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => {
                  setViewMode('public');
                  setMobileMenuOpen(false);
                }}
              >
                <Eye size={14} /> Ver Web Pública
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  if (window.confirm('¿Deseas reiniciar todos los datos a cero?')) {
                    resetToZero();
                    toast.info('Datos restablecidos');
                    setMobileMenuOpen(false);
                  }
                }}
              >
                <RotateCcw size={14} /> Reiniciar datos
              </button>
            </div>
          )}
        </div>
      </nav>

      <ProfilePhotoModal
        isOpen={isPhotoModalOpen}
        onClose={() => setIsPhotoModalOpen(false)}
      />

      <style>{`
        .navbar-delicate {
          background: rgba(255, 253, 250, 0.94);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(184, 107, 88, 0.24);
          position: sticky;
          top: 0;
          z-index: 1000;
          box-shadow: 0 8px 28px -10px rgba(68, 12, 24, 0.1);
        }
        .navbar-top-admin {
          max-width: 1440px;
          margin: 0 auto;
          padding: 0.78rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        .brand-wrap-delicate {
          display: flex;
          align-items: center;
          gap: 0.82rem;
          min-width: 0;
        }
        .monogram-circle {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1.5px solid rgba(184, 107, 88, 0.52);
          background: linear-gradient(145deg, #FFFDF9 0%, #FAF0F2 100%);
          box-shadow:
            0 4px 12px rgba(91, 19, 34, 0.08),
            inset 0 0 0 3px rgba(255, 253, 250, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-style: italic;
          font-weight: 700;
          font-size: 0.98rem;
          color: var(--burgundy-700);
          flex-shrink: 0;
        }
        .brand-kicker-admin {
          display: block;
          font-size: 0.6rem;
          letter-spacing: 0.24em;
          color: var(--gold-600);
          font-weight: 700;
        }
        .brand-title-admin {
          font-size: 1.38rem;
          margin: 0;
          color: var(--burgundy-900);
          display: flex;
          align-items: center;
          gap: 0.55rem;
          line-height: 1.15;
          flex-wrap: wrap;
        }
        .date-pill-mini {
          font-family: var(--font-sans);
          font-size: 0.67rem;
          font-weight: 600;
          color: var(--burgundy-700);
          background: var(--burgundy-50);
          border: 1px solid rgba(91, 19, 34, 0.16);
          padding: 0.18rem 0.62rem;
          border-radius: 9999px;
          font-style: normal;
        }
        .view-mode-toggle-delicate {
          background: #F4ECE2;
          padding: 4px;
          border-radius: 9999px;
          border: 1px solid rgba(184, 107, 88, 0.28);
          display: flex;
          gap: 4px;
          box-shadow: inset 0 1px 3px rgba(68, 12, 24, 0.06);
        }
        .toggle-pill-btn {
          padding: 0.44rem 1.05rem;
          border-radius: 9999px;
          font-size: 0.79rem;
          font-weight: 600;
          color: var(--text-secondary);
          background: transparent;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          white-space: nowrap;
        }
        .toggle-pill-btn:hover:not(.active) {
          color: var(--burgundy-700);
        }
        .toggle-pill-btn.active {
          background: linear-gradient(145deg, #6E182B 0%, var(--burgundy-700) 100%);
          color: #FCFBF9;
          box-shadow: 0 4px 12px rgba(91, 19, 34, 0.24);
        }
        .header-actions-delicate {
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .action-chip-btn {
          background: #FFFFFF;
          border: 1px solid rgba(184, 107, 88, 0.28);
          color: var(--text-secondary);
          padding: 0.42rem 0.85rem;
          border-radius: 9999px;
          font-size: 0.78rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.36rem;
          box-shadow: 0 2px 6px rgba(68, 12, 24, 0.04);
        }
        .action-chip-btn:hover {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border-color: rgba(184, 107, 88, 0.55);
          transform: translateY(-1px);
        }
        .avatar-trigger-delicate {
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
        }
        .couple-avatar-delicate {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--gold-500);
          box-shadow: 0 4px 10px rgba(91, 19, 34, 0.14);
        }
        .avatar-cam-dot {
          position: absolute;
          bottom: -2px;
          right: -2px;
          width: 17px;
          height: 17px;
          border-radius: 50%;
          background: var(--burgundy-700);
          color: #FCFBF9;
          border: 1.5px solid #FCFBF9;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mobile-menu-toggle {
          display: none;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: var(--burgundy-50);
          border: 1px solid rgba(91, 19, 34, 0.2);
          color: var(--burgundy-700);
          align-items: center;
          justify-content: center;
        }
        .nav-tabs-delicate {
          border-top: 1px solid rgba(184, 107, 88, 0.16);
          background: linear-gradient(180deg, rgba(250, 246, 240, 0.85) 0%, rgba(255, 253, 250, 0.96) 100%);
        }
        .nav-tabs-scroll-delicate {
          max-width: 1440px;
          margin: 0 auto;
          padding: 0.45rem 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 0.28rem;
        }
        .nav-tab-delicate {
          background: transparent;
          color: var(--text-secondary);
          padding: 0.44rem 0.76rem;
          border-radius: 9999px;
          font-size: 0.77rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.36rem;
          white-space: nowrap;
          border: 1px solid transparent;
          position: relative;
        }
        .nav-tab-delicate:hover:not(.active) {
          color: var(--burgundy-700);
          background: rgba(91, 19, 34, 0.06);
          border-color: rgba(184, 107, 88, 0.22);
        }
        .nav-tab-delicate.active {
          color: #FAF6F0;
          font-weight: 600;
          background: linear-gradient(145deg, #6E182B 0%, var(--burgundy-700) 100%);
          border-color: rgba(68, 12, 24, 0.35);
          box-shadow: 0 4px 12px rgba(91, 19, 34, 0.22);
        }
        .nav-badge-count {
          background: #FAF6F0;
          color: var(--burgundy-700);
          font-size: 0.66rem;
          font-weight: 700;
          padding: 0.08rem 0.44rem;
          border-radius: 9999px;
          line-height: 1.25;
        }
        .nav-tab-delicate:not(.active) .nav-badge-count {
          background: var(--burgundy-700);
          color: #FAF6F0;
        }
        .mobile-extra-actions {
          display: none;
        }
        @media (max-width: 1024px) {
          .hide-tablet {
            display: none;
          }
        }
        @media (max-width: 768px) {
          .navbar-top-admin {
            padding: 0.65rem 1rem;
          }
          .view-mode-toggle-delicate,
          .hide-mobile,
          .date-pill-mini {
            display: none;
          }
          .mobile-menu-toggle {
            display: inline-flex;
          }
          .nav-tabs-delicate {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: rgba(252, 251, 249, 0.98);
            backdrop-filter: blur(18px);
            border-bottom: 1px solid rgba(196, 160, 98, 0.35);
            box-shadow: 0 20px 40px rgba(45, 35, 37, 0.14);
            max-height: 75vh;
            overflow-y: auto;
          }
          .nav-tabs-delicate.open-mobile {
            display: block;
          }
          .nav-tabs-scroll-delicate {
            flex-direction: column;
            align-items: stretch;
            padding: 0.75rem 1rem 1.25rem 1rem;
            gap: 0.25rem;
          }
          .nav-tab-delicate {
            padding: 0.78rem 1rem;
            border-bottom: none;
            border-radius: 12px;
          }
          .nav-tab-delicate.active {
            background: var(--burgundy-50);
            border: 1px solid rgba(110, 20, 40, 0.14);
          }
          .mobile-extra-actions {
            display: flex;
            gap: 0.6rem;
            margin-top: 0.75rem;
            padding-top: 0.75rem;
            border-top: 1px solid var(--border-gold-subtle);
            flex-wrap: wrap;
          }
        }
      `}</style>
    </header>
  );
};
