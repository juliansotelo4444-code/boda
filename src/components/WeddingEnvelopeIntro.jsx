import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ChevronDown, Heart, Mail, Check, Lock, ArrowDown } from 'lucide-react';

export const WeddingEnvelopeIntro = ({ 
  guestName = '', 
  groom = 'Julián', 
  bride = 'Yanet',
  onEnvelopeOpened
}) => {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isFullyOpened, setIsFullyOpened] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  // Escuchar el scroll dentro del track del sobre
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || manualOpen) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // La animación ocurre mientras el contenedor de 220vh recorre la pantalla
      const totalScrollable = rect.height - windowHeight;
      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top;
      const progress = Math.min(1, Math.max(0, currentScroll / totalScrollable));
      setScrollProgress(progress);

      if (progress >= 0.95 && !isFullyOpened) {
        setIsFullyOpened(true);
        if (onEnvelopeOpened) onEnvelopeOpened();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [manualOpen, isFullyOpened, onEnvelopeOpened]);

  // Abrir manualmente con botón
  const handleOpenManually = () => {
    setManualOpen(true);
    let p = scrollProgress;
    const interval = setInterval(() => {
      p += 0.05;
      if (p >= 1) {
        p = 1;
        clearInterval(interval);
        setScrollProgress(1);
        setIsFullyOpened(true);
        if (onEnvelopeOpened) onEnvelopeOpened();
        // Desplazar suavemente hacia el contenido
        setTimeout(() => {
          const nextSec = document.getElementById('invitacion-contenido');
          if (nextSec) {
            nextSec.scrollIntoView({ behavior: 'smooth' });
          }
        }, 400);
      } else {
        setScrollProgress(p);
      }
    }, 25);
  };

  // Cálculos matemáticos de la animación según scrollProgress (0 a 1)
  // 1. Ruptura de lacre: 0.0 a 0.25
  const sealOpacity = Math.max(0, 1 - (scrollProgress / 0.25));
  const sealScale = 1 + (scrollProgress * 0.4);

  // 2. Apertura de solapa (flap): 0.20 a 0.55 -> rota de 0deg a 180deg
  const flapProgress = Math.min(1, Math.max(0, (scrollProgress - 0.20) / 0.35));
  const flapAngle = flapProgress * 180;

  // 3. Extracción de la carta: 0.45 a 0.90 -> sube y escala
  const letterProgress = Math.min(1, Math.max(0, (scrollProgress - 0.45) / 0.45));
  const letterTranslateY = -letterProgress * 230; // sube 230px
  const letterScale = 0.92 + (letterProgress * 0.16); // crece sutilmente

  // Destinatario personalizado
  const recipientText = guestName ? `Para: ${guestName}` : 'Para nuestra querida familia y amigos';

  return (
    <div 
      className="envelope-scroll-track" 
      ref={containerRef}
      id="sobre-nupcial"
    >
      <div className="envelope-sticky-stage">
        {/* FONDO DECORATIVO CON DESTELLOS Y MONOGRAMA */}
        <div className="envelope-ambient-bg">
          <div className="ambient-particles">
            <span className="particle p1">✦</span>
            <span className="particle p2">✨</span>
            <span className="particle p3">✦</span>
            <span className="particle p4">💍</span>
            <span className="particle p5">✦</span>
          </div>
        </div>

        {/* CONTENEDOR 3D DEL SOBRE */}
        <div className="envelope-3d-scene">
          <div className="envelope-assembly">
            
            {/* SOLAPA TRASERA ABIERTA (SE VE CUANDO LA DELANTERA GIRA 180°) */}
            <div 
              className="envelope-flap-back"
              style={{
                transform: `rotateX(${flapAngle - 180}deg)`,
                opacity: flapProgress > 0.5 ? 1 : 0
              }}
            >
              <div className="flap-back-pattern"></div>
            </div>

            {/* CARTA / INVITACIÓN FORMAL INTERIOR */}
            <div 
              className="invitation-letter-card"
              style={{
                transform: `translateY(${letterTranslateY}px) scale(${letterScale})`,
                zIndex: letterProgress > 0.4 ? 15 : 2
              }}
            >
              <div className="letter-inner-border">
                <div className="letter-header">
                  <span className="letter-monogram font-serif">{groom[0]} &amp; {bride[0]}</span>
                  <span className="letter-kicker">NUESTRA BODA</span>
                </div>

                <div className="letter-body">
                  <h2 className="letter-names font-serif">{groom} &amp; {bride}</h2>
                  <div className="letter-divider">✦ &nbsp; 💍 &nbsp; ✦</div>
                  <p className="letter-quote font-display">
                    "Hay momentos que sueñas toda la vida, y compartirlos con vos los hace inolvidables."
                  </p>

                  <div className="letter-dates-badge">
                    <div className="date-block">
                      <strong>Civil</strong>
                      <span>Viernes 8 de Octubre, 2027</span>
                      <small>11:30 hs</small>
                    </div>
                    <div className="date-sep">•</div>
                    <div className="date-block">
                      <strong>Gran Fiesta</strong>
                      <span>Sábado 9 de Octubre, 2027</span>
                      <small>18:00 hs</small>
                    </div>
                  </div>

                  <p className="letter-venue">Palacio San Souci • Buenos Aires</p>
                </div>

                <div className="letter-footer">
                  <span className="letter-tagline font-display">Los esperamos para celebrar el amor</span>
                </div>
              </div>
            </div>

            {/* CUERPO DEL SOBRE (BOLSILLO FRONTAL) */}
            <div className="envelope-pocket-front">
              <div className="pocket-left-fold"></div>
              <div className="pocket-right-fold"></div>
              <div className="pocket-bottom-fold"></div>
              
              {/* SELLO POSTAL & MATASELLOS NUPCIAL */}
              <div className="postage-stamp-box">
                <div className="stamp-frame">
                  <span className="stamp-icon">🕊️</span>
                  <span className="stamp-text">CORREO NUPCIAL</span>
                  <span className="stamp-year">2027</span>
                </div>
                <div className="postmark-circle">
                  <span>8 &amp; 9 OCT</span>
                  <span>BUENOS AIRES</span>
                </div>
              </div>

              {/* RÓTULO DEL DESTINATARIO */}
              <div className="envelope-recipient-tag">
                <span className="recipient-label font-display">{recipientText}</span>
              </div>
            </div>

            {/* SOLAPA SUPERIOR (FLAP) CON GIRO 3D */}
            <div 
              className="envelope-flap-top"
              style={{
                transform: `rotateX(${flapAngle}deg)`,
                zIndex: flapProgress > 0.5 ? 1 : 12
              }}
            >
              <div className="flap-triangle"></div>
              
              {/* SELLO DE LACRE CON RELIEVE Y MONOGRAMA */}
              <div 
                className="wax-seal-wax"
                style={{
                  opacity: sealOpacity,
                  transform: `scale(${sealScale})`,
                  pointerEvents: sealOpacity < 0.1 ? 'none' : 'auto'
                }}
                onClick={handleOpenManually}
                title="Hacer clic para romper el lacre y abrir el sobre"
              >
                <div className="seal-relief">
                  <span className="seal-initials font-serif">{groom[0]} &amp; {bride[0]}</span>
                  <span className="seal-rings">💍</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* INDICADOR INFERIOR DE SCROLL / BOTÓN RÁPIDO */}
        <div className="envelope-scroll-hint">
          {scrollProgress < 0.85 ? (
            <div className="hint-scroll-wrapper animate-bounce">
              <span className="hint-text">
                {scrollProgress < 0.25 
                  ? '✦ Desliza hacia abajo para abrir la invitación ✦' 
                  : 'Sigue deslizando para extraer la carta ✦'}
              </span>
              <div className="mouse-scroll-icon">
                <div className="mouse-wheel"></div>
              </div>
              <button 
                type="button" 
                className="btn-open-envelope-fast"
                onClick={handleOpenManually}
              >
                <Mail size={14} /> Abrir con un Clic
              </button>
            </div>
          ) : (
            <div className="hint-continue-wrapper animate-fade-in">
              <span className="hint-welcome-text">¡Bienvenidos a nuestra celebración!</span>
              <a href="#invitacion-contenido" className="btn-continue-invitation">
                Ingresar a la Web de la Boda <ChevronDown size={16} />
              </a>
            </div>
          )}
        </div>
      </div>

      <style>{`
        /* TRACK DE SCROLL EXTENDIDO (230vh PARA QUE EL USUARIO DISFRUTE DEL RECORRIDO) */
        .envelope-scroll-track {
          position: relative;
          height: 230vh;
          background: #FAF7F2;
        }

        .envelope-sticky-stage {
          position: sticky;
          top: 0;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at center, #FFFFFF 0%, #FAF6F0 60%, #EFE7DC 100%);
        }

        /* AMBIENTE Y DESTELLOS */
        .envelope-ambient-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
        }

        .ambient-particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          color: var(--gold-500);
          opacity: 0.35;
          animation: floatSparkle 6s infinite ease-in-out;
        }
        .p1 { top: 15%; left: 18%; font-size: 1.4rem; animation-delay: 0s; }
        .p2 { top: 25%; right: 20%; font-size: 1.6rem; animation-delay: 1.5s; }
        .p3 { bottom: 20%; left: 15%; font-size: 1.2rem; animation-delay: 3s; }
        .p4 { bottom: 25%; right: 18%; font-size: 1.5rem; animation-delay: 2s; }
        .p5 { top: 60%; left: 10%; font-size: 1.3rem; animation-delay: 4s; }

        @keyframes floatSparkle {
          0%, 100% { transform: translateY(0) scale(0.9); opacity: 0.2; }
          50% { transform: translateY(-15px) scale(1.15); opacity: 0.6; }
        }

        /* ESCENA 3D */
        .envelope-3d-scene {
          perspective: 1400px;
          position: relative;
          z-index: 10;
          margin-top: -2rem;
        }

        .envelope-assembly {
          position: relative;
          width: 440px;
          height: 300px;
          background: #FAF6ED;
          box-shadow: 0 20px 50px rgba(103, 0, 26, 0.12), 0 8px 20px rgba(0,0,0,0.06);
          border-radius: 6px;
        }

        /* SOLAPA SUPERIOR (FLAP) */
        .envelope-flap-top {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 150px;
          transform-origin: top center;
          transform-style: preserve-3d;
          transition: transform 0.05s linear;
        }

        .flap-triangle {
          width: 100%;
          height: 100%;
          background: #F4EEDF;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          box-shadow: 0 4px 10px rgba(0,0,0,0.08);
          border-top: 1px solid rgba(196, 160, 98, 0.4);
        }

        /* SOLAPA TRASERA EXPUESTA */
        .envelope-flap-back {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 150px;
          transform-origin: top center;
          transform-style: preserve-3d;
          z-index: 1;
        }

        .flap-back-pattern {
          width: 100%;
          height: 100%;
          background: #ECE3D2;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          border-bottom: 2px solid var(--border-gold-subtle);
        }

        /* SELLO DE LACRE BORGOÑA REALISTA */
        .wax-seal-wax {
          position: absolute;
          top: 130px;
          left: 50%;
          transform: translateX(-50%);
          width: 66px;
          height: 66px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #8A1F38 0%, #6E1428 55%, #4A0817 100%);
          box-shadow: 0 6px 18px rgba(74, 8, 23, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 2px solid rgba(212, 175, 55, 0.4);
          transition: transform 0.2s ease, opacity 0.2s ease;
        }
        .wax-seal-wax:hover {
          transform: translateX(-50%) scale(1.06);
        }

        .seal-relief {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 1.5px dashed rgba(255, 230, 180, 0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #FFF3D6;
          text-shadow: 0 1px 2px rgba(0,0,0,0.6);
        }

        .seal-initials {
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          line-height: 1;
        }

        .seal-rings {
          font-size: 0.75rem;
          margin-top: 1px;
        }

        /* BOLSILLO DELANTERO */
        .envelope-pocket-front {
          position: absolute;
          inset: 0;
          z-index: 10;
          background: #FAF6ED;
          clip-path: polygon(0 0, 50% 50%, 100% 0, 100% 100%, 0 100%);
          box-shadow: inset 0 -4px 15px rgba(0,0,0,0.04);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 1.5rem;
          pointer-events: none;
        }

        .postage-stamp-box {
          position: absolute;
          top: 18px;
          right: 20px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .stamp-frame {
          width: 50px;
          height: 60px;
          border: 2px dashed var(--gold-500);
          background: #FFFDF9;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.06);
        }
        .stamp-icon { font-size: 1rem; }
        .stamp-text { font-size: 0.45rem; font-weight: 700; color: var(--burgundy-800); letter-spacing: 0.05em; }
        .stamp-year { font-size: 0.55rem; font-weight: 700; color: var(--gold-700); }

        .postmark-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid rgba(110, 20, 40, 0.4);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: rgba(110, 20, 40, 0.65);
          font-size: 0.42rem;
          font-weight: 700;
          transform: rotate(-15deg);
        }

        .envelope-recipient-tag {
          position: absolute;
          bottom: 22px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(255, 255, 255, 0.92);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.4rem 1.4rem;
          border-radius: 4px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          white-space: nowrap;
        }

        .recipient-label {
          font-size: 1.15rem;
          color: var(--burgundy-900);
          font-style: italic;
        }

        /* CARTA / INVITACIÓN FORMAL */
        .invitation-letter-card {
          position: absolute;
          top: 15px;
          left: 20px;
          right: 20px;
          height: 380px;
          background: #FFFDF9;
          border: 2px solid var(--border-gold-bright);
          border-radius: 6px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          padding: 1.2rem;
          display: flex;
          flex-direction: column;
          transition: transform 0.08s ease-out;
        }

        .letter-inner-border {
          border: 1px solid var(--border-gold-subtle);
          height: 100%;
          padding: 1.2rem;
          display: flex;
          flex-direction: column;
          text-align: center;
          justify-content: space-between;
        }

        .letter-header {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .letter-monogram {
          font-size: 1.5rem;
          color: var(--gold-600);
          line-height: 1;
        }

        .letter-kicker {
          font-size: 0.65rem;
          letter-spacing: 0.25em;
          color: var(--burgundy-700);
          font-weight: 700;
          margin-top: 0.2rem;
        }

        .letter-names {
          font-size: 1.9rem;
          color: var(--burgundy-900);
          margin: 0.2rem 0;
          line-height: 1.2;
        }

        .letter-divider {
          color: var(--gold-500);
          font-size: 0.8rem;
          margin: 0.3rem 0;
        }

        .letter-quote {
          font-size: 0.95rem;
          color: var(--text-secondary);
          font-style: italic;
          line-height: 1.4;
          margin: 0.2rem 0 0.6rem 0;
        }

        .letter-dates-badge {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.8rem;
          background: var(--burgundy-50);
          border: 1px solid var(--border-gold-subtle);
          padding: 0.45rem 0.8rem;
          border-radius: 6px;
          margin: 0.3rem 0;
        }

        .date-block strong {
          display: block;
          font-size: 0.72rem;
          color: var(--burgundy-900);
          text-transform: uppercase;
        }
        .date-block span {
          display: block;
          font-size: 0.78rem;
          color: var(--text-primary);
          font-weight: 600;
        }
        .date-block small {
          font-size: 0.68rem;
          color: var(--burgundy-700);
        }
        .date-sep {
          color: var(--gold-500);
          font-size: 1rem;
        }

        .letter-venue {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 0.3rem;
        }

        .letter-tagline {
          font-size: 0.88rem;
          color: var(--burgundy-800);
          font-style: italic;
        }

        /* INDICADOR INFERIOR DE SCROLL */
        .envelope-scroll-hint {
          position: absolute;
          bottom: 25px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 40;
          text-align: center;
          width: 100%;
          max-width: 420px;
          padding: 0 1rem;
        }

        .hint-scroll-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }

        .hint-text {
          font-size: 0.82rem;
          letter-spacing: 0.1em;
          color: var(--burgundy-800);
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
        }

        .mouse-scroll-icon {
          width: 22px;
          height: 34px;
          border: 2px solid var(--burgundy-700);
          border-radius: 12px;
          position: relative;
        }

        .mouse-wheel {
          width: 4px;
          height: 6px;
          background: var(--burgundy-700);
          border-radius: 2px;
          position: absolute;
          top: 6px;
          left: 50%;
          transform: translateX(-50%);
          animation: wheelDrop 1.8s infinite ease-in-out;
        }

        @keyframes wheelDrop {
          0% { top: 6px; opacity: 1; }
          60% { top: 16px; opacity: 0; }
          100% { top: 6px; opacity: 0; }
        }

        .btn-open-envelope-fast {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid var(--border-gold);
          color: var(--burgundy-800);
          padding: 0.4rem 1rem;
          border-radius: var(--radius-pill);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
          transition: all 0.2s ease;
        }
        .btn-open-envelope-fast:hover {
          background: var(--burgundy-700);
          color: #FFF;
          transform: translateY(-1px);
        }

        .hint-continue-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }

        .hint-welcome-text {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--burgundy-900);
        }

        .btn-continue-invitation {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--burgundy-700);
          color: #FFF;
          padding: 0.65rem 1.6rem;
          border-radius: var(--radius-pill);
          font-size: 0.88rem;
          font-weight: 600;
          text-decoration: none;
          box-shadow: 0 6px 18px rgba(110, 20, 40, 0.25);
          transition: transform 0.2s ease;
        }
        .btn-continue-invitation:hover {
          transform: translateY(-2px);
          background: var(--burgundy-800);
        }

        /* RESPONSIVE MOBILE */
        @media (max-width: 520px) {
          .envelope-assembly {
            width: 320px;
            height: 230px;
          }
          .envelope-flap-top, .envelope-flap-back {
            height: 115px;
          }
          .invitation-letter-card {
            height: 300px;
            padding: 0.8rem;
          }
          .letter-names { font-size: 1.45rem; }
          .letter-quote { font-size: 0.8rem; }
          .letter-dates-badge { flex-direction: column; gap: 0.2rem; }
          .date-sep { display: none; }
          .wax-seal-wax { top: 95px; width: 54px; height: 54px; }
          .seal-relief { width: 38px; height: 38px; }
          .recipient-label { font-size: 0.92rem; }
          .postage-stamp-box { transform: scale(0.85); top: 10px; right: 10px; }
        }
      `}</style>
    </div>
  );
};