import React, { useState, useEffect } from 'react';
import { WeddingProvider, useWedding } from './context/WeddingContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { GuestManagement } from './components/GuestManagement';
import { CateringManager } from './components/CateringManager';
import { CollaborativeAlbum } from './components/CollaborativeAlbum';
import { InvitationsWebBuilder } from './components/InvitationsWebBuilder';
import { TodoList } from './components/TodoList';
import { FinanceVendors } from './components/FinanceVendors';
import { HoneymoonPlanner } from './components/HoneymoonPlanner';
import { ModerationCenter } from './components/ModerationCenter';
import { AiAssistant } from './components/AiAssistant';
import { SettingsPage } from './components/SettingsPage';
import { PublicWeddingWeb } from './components/PublicWeddingWeb';

function AppContent() {
  const { data } = useWedding();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Detectar si el invitado abrió un enlace personalizado desde WhatsApp o QR
  const [urlContext] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get('invitado') || '';
    const passParam = params.get('pase') || '';
    const publicParam = params.get('vista') === 'publica';
    const hasPublicInvite = Boolean(guestParam || passParam || publicParam);
    return {
      initialViewMode: hasPublicInvite ? 'public' : 'admin',
      guestName: guestParam,
      passCode: passParam
    };
  });

  const [viewMode, setViewMode] = useState(urlContext.initialViewMode);

  // Actualizar título de pestaña dinámicamente según nombres de los novios
  useEffect(() => {
    const groom = data.couple?.groom || 'Julián';
    const bride = data.couple?.bride || 'Yanet';
    document.title = `${groom} & ${bride} — Civil 8 Oct & Fiesta 9 Oct 2027`;
  }, [data.couple?.groom, data.couple?.bride]);

  const groom = data.couple?.groom || 'Julián';
  const bride = data.couple?.bride || 'Yanet';

  return (
    <div className="app-layout">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <main className="main-content-area">
        {viewMode === 'public' ? (
          <PublicWeddingWeb
            initialGuestName={urlContext.guestName}
            initialPassCode={urlContext.passCode}
            onNavigateToAlbum={() => {
              const el = document.getElementById('galeria-viva');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                setActiveTab={setActiveTab}
                setViewMode={setViewMode}
              />
            )}
            {activeTab === 'guests' && <GuestManagement />}
            {activeTab === 'catering' && <CateringManager />}
            {activeTab === 'tasks' && <TodoList />}
            {activeTab === 'finances' && <FinanceVendors />}
            {activeTab === 'album' && <CollaborativeAlbum />}
            {activeTab === 'moderation' && <ModerationCenter />}
            {activeTab === 'invitations' && (
              <InvitationsWebBuilder setViewMode={setViewMode} />
            )}
            {activeTab === 'honeymoon' && <HoneymoonPlanner />}
            {activeTab === 'ai' && <AiAssistant />}
            {activeTab === 'settings' && (
              <SettingsPage onNavigateToPublic={() => setViewMode('public')} />
            )}
          </>
        )}
      </main>

      <footer className="app-footer-delicate">
        <div className="footer-inner">
          <div className="footer-ornament">✦ &nbsp; 💍 &nbsp; ✦</div>
          <p className="footer-love">
            <strong className="font-display"><em>{groom} &amp; {bride}</em></strong>
            <span className="footer-sep">•</span>
            <span>Civil 8 de Octubre &amp; Fiesta 9 de Octubre de 2027</span>
          </p>
          <span className="footer-sub">
            Diseñado con amor • Estética Marfil, Borgoña &amp; Oro Champagne
          </span>
        </div>
      </footer>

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
          border-top: 1px solid rgba(196, 160, 98, 0.25);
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
    <ToastProvider>
      <WeddingProvider>
        <AppContent />
      </WeddingProvider>
    </ToastProvider>
  );
}
