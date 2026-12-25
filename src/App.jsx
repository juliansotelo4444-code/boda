import React, { useState, useEffect, lazy, Suspense } from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicWeddingWeb } from './components/PublicWeddingWeb';

// Carga diferida (code-splitting) del Panel de Novios para que los invitados
// descarguen únicamente la invitación pública ultraliviana.
const Navbar = lazy(() => import('./components/Navbar').then((m) => ({ default: m.Navbar })));
const Dashboard = lazy(() => import('./components/Dashboard').then((m) => ({ default: m.Dashboard })));
const GuestManagement = lazy(() => import('./components/GuestManagement').then((m) => ({ default: m.GuestManagement })));
const CateringManager = lazy(() => import('./components/CateringManager').then((m) => ({ default: m.CateringManager })));
const CollaborativeAlbum = lazy(() => import('./components/CollaborativeAlbum').then((m) => ({ default: m.CollaborativeAlbum })));
const InvitationsWebBuilder = lazy(() => import('./components/InvitationsWebBuilder').then((m) => ({ default: m.InvitationsWebBuilder })));
const TodoList = lazy(() => import('./components/TodoList').then((m) => ({ default: m.TodoList })));
const FinanceVendors = lazy(() => import('./components/FinanceVendors').then((m) => ({ default: m.FinanceVendors })));
const HoneymoonPlanner = lazy(() => import('./components/HoneymoonPlanner').then((m) => ({ default: m.HoneymoonPlanner })));
const ModerationCenter = lazy(() => import('./components/ModerationCenter').then((m) => ({ default: m.ModerationCenter })));
const AiAssistant = lazy(() => import('./components/AiAssistant').then((m) => ({ default: m.AiAssistant })));
const SettingsPage = lazy(() => import('./components/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const PanelLoaderFallback = () => (
  <div style={{ maxWidth: '1280px', margin: '2rem auto', padding: '0 1.25rem' }}>
    <div className="skeleton-box" style={{ height: '120px', marginBottom: '1.25rem' }} />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
      <div className="skeleton-box" style={{ height: '210px' }} />
      <div className="skeleton-box" style={{ height: '210px' }} />
    </div>
  </div>
);

function AppContent() {
  const { data } = useWedding();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Detectar si el usuario entra como invitado o como los novios
  const [urlContext] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get('invitado') || '';
    const passParam = params.get('pase') || '';
    const seatsRaw = params.get('lugares');
    const seatsParam = seatsRaw && Number(seatsRaw) > 0 ? Number(seatsRaw) : null;
    const vistaParam = params.get('vista');
    let hasAuthSession = false;
    try {
      hasAuthSession = Boolean(localStorage.getItem('boda_authenticated_user'));
    } catch {
      hasAuthSession = false;
    }

    // Por defecto, los invitados ven la invitación pública.
    // Solo se entra en modo admin si hay sesión autenticada de Yanet o Julián.
    let initialMode = 'public';
    let shouldPromptLogin = false;
    if (vistaParam === 'admin' || vistaParam === 'novios') {
      if (hasAuthSession) {
        initialMode = 'admin';
      } else {
        initialMode = 'public';
        shouldPromptLogin = true;
      }
    } else if (vistaParam === 'publica' || vistaParam === 'invitados' || guestParam || passParam) {
      initialMode = 'public';
    } else if (hasAuthSession) {
      const savedMode = localStorage.getItem('wedding_view_mode');
      if (savedMode === 'admin' || savedMode === 'public') {
        initialMode = savedMode;
      }
    }

    return {
      initialViewMode: initialMode,
      guestName: guestParam,
      passCode: passParam,
      seats: seatsParam,
      shouldPromptLogin
    };
  });

  const [viewMode, setViewMode] = useState(urlContext.initialViewMode);

  const handleSetViewMode = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('wedding_view_mode', mode);
    } catch {
      // ignore
    }
  };

  // Actualizar título de pestaña dinámicamente según modo y nombres (Yanet & Julián)
  useEffect(() => {
    const bride = data.couple?.bride || 'Yanet';
    const groom = data.couple?.groom || 'Julián';
    if (viewMode === 'public') {
      document.title = urlContext.guestName?.trim()
        ? `Invitación para ${urlContext.guestName.trim()} — ${bride} & ${groom}`
        : `Nuestra Boda — ${bride} & ${groom} • 8 & 9 Octubre 2027`;
    } else {
      document.title = `Panel de Novios — ${bride} & ${groom} • 2027`;
    }
  }, [data.couple?.bride, data.couple?.groom, viewMode, urlContext.guestName]);

  const bride = data.couple?.bride || 'Yanet';
  const groom = data.couple?.groom || 'Julián';

  return (
    <div className={`app-layout ${viewMode === 'public' ? 'portal-invitados-view' : 'portal-novios-view'}`}>
      {/* EL NAVBAR Y CONTROLES DE ADMINISTRACIÓN SOLO SE RENDERIZAN PARA LOS NOVIOS */}
      {viewMode === 'admin' && (
        <Suspense fallback={<div style={{ height: '108px', background: '#FAF6F0' }} />}>
          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            viewMode={viewMode}
            setViewMode={handleSetViewMode}
          />
        </Suspense>
      )}

      <main className="main-content-area">
        {viewMode === 'public' ? (
          <PublicWeddingWeb
            initialGuestName={urlContext.guestName}
            initialPassCode={urlContext.passCode}
            initialSeats={urlContext.seats}
            autoOpenAdminLogin={urlContext.shouldPromptLogin}
            onAdminAccess={() => handleSetViewMode('admin')}
          />
        ) : (
          <Suspense fallback={<PanelLoaderFallback />}>
            {activeTab === 'dashboard' && (
              <Dashboard
                setActiveTab={setActiveTab}
                setViewMode={handleSetViewMode}
              />
            )}
            {activeTab === 'guests' && <GuestManagement />}
            {activeTab === 'catering' && <CateringManager />}
            {activeTab === 'tasks' && <TodoList />}
            {activeTab === 'finances' && <FinanceVendors />}
            {activeTab === 'album' && <CollaborativeAlbum />}
            {activeTab === 'moderation' && <ModerationCenter />}
            {activeTab === 'invitations' && (
              <InvitationsWebBuilder setViewMode={handleSetViewMode} />
            )}
            {activeTab === 'honeymoon' && <HoneymoonPlanner />}
            {activeTab === 'ai' && <AiAssistant />}
            {activeTab === 'settings' && (
              <SettingsPage onNavigateToPublic={() => handleSetViewMode('public')} />
            )}
          </Suspense>
        )}
      </main>

      {/* FOOTER DEL PANEL DE NOVIOS (SOLO EN MODO ADMIN; LA WEB DE INVITADOS TIENE SU PROPIO FOOTER DE BODA) */}
      {viewMode === 'admin' && (
        <footer className="app-footer-delicate">
          <div className="footer-inner">
            <div className="footer-ornament">✦ &nbsp; 💍 &nbsp; ✦</div>
            <p className="footer-love">
              <strong className="font-display"><em>{bride} &amp; {groom}</em></strong>
              <span className="footer-sep">•</span>
              <span>Civil 8 de Octubre &amp; Fiesta 9 de Octubre de 2027</span>
            </p>
            <span className="footer-sub">
              Panel Privado de Organización • {bride} &amp; {groom}
            </span>
          </div>
        </footer>
      )}

      <style>{`
        .app-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .main-content-area {
          flex: 1;
        }
        .app-footer-delicate {
          background: linear-gradient(180deg, rgba(250, 247, 244, 0.7) 0%, #F7EFE9 100%);
          color: var(--text-secondary);
          border-top: 1px solid rgba(184, 107, 88, 0.25);
          padding: 2.2rem 1.25rem;
          text-align: center;
          font-size: 0.86rem;
        }
        .footer-inner {
          max-width: 1200px;
          margin: 0 auto;
        }
        .footer-ornament {
          color: var(--gold-500);
          font-size: 0.9rem;
          margin-bottom: 0.45rem;
        }
        .footer-love {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .footer-love strong {
          color: var(--burgundy-700);
          font-size: 1.2rem;
        }
        .footer-sep {
          color: var(--gold-500);
        }
        .footer-sub {
          display: block;
          font-size: 0.72rem;
          color: var(--text-muted);
          margin-top: 0.45rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <WeddingProvider>
          <AppContent />
        </WeddingProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
