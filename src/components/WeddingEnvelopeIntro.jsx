import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ChevronDown, Mail, ArrowDown } from 'lucide-react';

export const WeddingEnvelopeIntro = ({ 
  guestName = '', 
  groom = 'Julián', 
  bride = 'Yanet',
  civilInfo,
  partyInfo,
  quote,
  onEnvelopeOpened
}) => {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isFullyOpened, setIsFullyOpened] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  // Formateador dinámico y elegante de fechas según los datos editables reales
  const formatEventDate = (dateStr, fallback) => {
    if (!dateStr) return fallback;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return fallback;
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      return `${days[d.getDay()]} ${d.getDate()} de ${months[d.getMonth()]}`;
    } catch {
      return fallback;
    }
  };

  const civilDayFormatted = formatEventDate(civilInfo?.date, 'Viernes 8 de Octubre');
  const civilHour = civilInfo?.time || '11:30 hs';
  const partyDayFormatted = formatEventDate(partyInfo?.date, 'Sábado 9 de Octubre');
  const partyHour = partyInfo?.time || '18:00 hs';
  const venueLocation = partyInfo?.venue 
    ? `${partyInfo.venue}${partyInfo.address ? ` • ${partyInfo.address}` : ''}`
    : 'Palacio San Souci • Victoria, Buenos Aires';
  const romanticQuote = quote || "Hay momentos que soñamos toda la vida, y compartirlos con vos los hace inolvidables.";

  // Escuchar el scroll dentro del track del sobre
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || manualOpen) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      const totalScrollable = rect.height - windowHeight;
      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top;
      const progress = Math.min(1, Math.max(0, currentScroll / totalScrollable));
      setScrollProgress(progress);

      if (progress >= 0.92 && !isFullyOpened) {
        setIsFullyOpened(true);
        if (onEnvelopeOpened) onEnvelopeOpened();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [manualOpen, isFullyOpened, onEnvelopeOpened]);

  // Apertura animada automática con 1 clic
  const handleOpenManually = () => {
    setManualOpen(true);
    let p = scrollProgress;
    const interval = setInterval(() => {
      p += 0.04;
      if (p >= 1) {
        p = 1;
        clearInterval(interval);
        setScrollProgress(1);
        setIsFullyOpened(true);
        if (onEnvelopeOpened) onEnvelopeOpened();
        setTimeout(() => {
          const nextSec = document.getElementById('invitacion-contenido');
          if (nextSec) {
            nextSec.scrollIntoView({ behavior: 'smooth' });
          }
        }, 500);
      } else {
        setScrollProgress(p);
      }
    }, 24);
  };

  // FÍSICA Y CINEMÁTICA SEGÚN SCROLL (0.00 a 1.00)
  // 1. Quiebre de lacre: 0.00 a 0.28
  const sealOpacity = Math.max(0, 1 - (scrollProgress / 0.25));
  const sealScale = 1 + (scrollProgress * 0.45);
  const sealCrack = scrollProgress > 0.08;

  // 2. Rotación de solapa (flap): 0.20 a 0.65 -> gira de 0deg a 180deg
  const flapProgress = Math.min(1, Math.max(0, (scrollProgress - 0.20) / 0.42));
  const flapAngle = flapProgress * 180; // 0deg (cerrado) a 180deg (totalmente abierto hacia arriba)

  // 3. Extracción de la carta: 0.45 a 0.90 -> asciende suavemente saliendo del bolsillo
  const letterProgress = Math.min(1, Math.max(0, (scrollProgress - 0.45) / 0.45));
  // IMPORTANTE: letterTranslateY es estrictamente <= 0 (sube de 0px a -220px, JAMÁS baja ni asoma por abajo)
  const letterTranslateY = -letterProgress * 215; 
  const letterScale = 0.96 + (letterProgress * 0.08);
  const isCardElevated = letterProgress > 0.65;

  const recipientText = guestName ? `Para: ${guestName}` : 'Para nuestra querida familia y amigos';

  return (
    <div 
      className="envelope-scroll-track" 
      ref={containerRef}
      id="sobre-nupcial"
    >
      <div className="envelope-sticky-stage">
        
        {/* ATMÓSFERA Y PARTÍCULAS DORADAS CHAMPAGNE */}
        <div className="envelope-ambient-bg">
          <div className="stage-glow-champagne"></div>
          <div className="ambient-particles">
            <span className="particle p1">✦</span>
            <span className="particle p2">✨</span>
            <span className="particle p3">✦</span>
            <span className="particle p4">💍</span>
            <span className="particle p5">✦</span>
            <span className="particle p6">✨</span>
          </div>
        </div>

        {/* ENCABEZADO SUPERIOR DEL ESCENARIO */}
        <div className="envelope-top-header animate-fade-in">
          <span className="envelope-kicker font-display">CORREO NUPCIAL PRIVADO • CIVIL &amp; FIESTA 2027</span>
          <h2 className="envelope-couple-names font-serif">
            <em>{groom} &amp; {bride}</em>
          </h2>
        </div>

        {/* ESCENA 3D DEL SOBRE HIPERREALISTA */}
        <div className="envelope-3d-scene">
          <div className={`envelope-assembly ${scrollProgress > 0.2 ? 'opening' : ''}`}>
            
            {/* 1. PARED TRASERA DEL SOBRE (BORDO PROFUNDO CON FORRO INTERIOR DE SEDA CHAMPAGNE) */}
            <div className="envelope-back-wall">
              <div className="envelope-inner-lining">
                <div className="lining-damask-pattern"></div>
                <div className="lining-gold-monogram">{groom[0]} &amp; {bride[0]}</div>
              </div>
            </div>

            {/* 2. SOLAPA SUPERIOR ABIERTA (SE OBSERVA EL INTERIOR CHAMPAGNE CUANDO GIRA > 90°) */}
            <div 
              className="envelope-flap-back-face"
              style={{
                transform: `rotateX(${flapAngle - 180}deg)`,
                opacity: flapProgress > 0.48 ? 1 : 0,
                pointerEvents: flapProgress > 0.48 ? 'auto' : 'none'
              }}
            >
              <div className="flap-back-champagne-silk">
                <div className="flap-damask-crest">✦ &nbsp; 💍 &nbsp; ✦</div>
              </div>
            </div>

            {/* 3. CARTA DE INVITACIÓN FORMAL (PAPEL ALGODÓN CHAMPAGNE & TIPOGRAFÍA BORDÓ EN RELIEVE) */}
            <div 
              className={`invitation-letter-card ${isCardElevated ? 'elevated' : ''}`}
              style={{
                transform: `translate3d(0, ${letterTranslateY}px, 0) scale(${letterScale})`,
                zIndex: isCardElevated ? 16 : 3
              }}
            >
              <div className="letter-cotton-texture"></div>
              
              <div className="letter-inner-frame">
                {/* Filete de Oro Champagne */}
                <div className="letter-gold-rim"></div>

                <div className="letter-header">
                  <div className="letter-monogram-badge">
                    <span className="monogram-text font-serif">{groom[0]} &amp; {bride[0]}</span>
                  </div>
                  <span className="letter-kicker-small">NUESTRA BODA</span>
                </div>

                <div className="letter-body">
                  <h3 className="letter-names font-serif">{groom} &amp; {bride}</h3>
                  <div className="letter-ornament">✦ &nbsp; 💍 &nbsp; ✦</div>
                  <p className="letter-quote font-display">
                    "{romanticQuote}"
                  </p>

                  <div className="letter-dual-dates-card">
                    <div className="date-item">
                      <span className="date-type">CIVIL</span>
                      <strong className="date-day">{civilDayFormatted}</strong>
                      <span className="date-hour">{civilHour}</span>
                    </div>
                    <div className="date-divider-dot">💍</div>
                    <div className="date-item">
                      <span className="date-type">GRAN FIESTA</span>
                      <strong className="date-day">{partyDayFormatted}</strong>
                      <span className="date-hour">{partyHour}</span>
                    </div>
                  </div>

                  <p className="letter-venue-location font-serif">
                    {venueLocation}
                  </p>
                </div>

                <div className="letter-footer">
                  <span className="letter-tagline font-display">
                    Te esperamos para celebrar el comienzo de nuestra nueva historia
                  </span>
                </div>
              </div>
            </div>

            {/* 4. BOLSILLO DELANTERO DEL SOBRE (BORDO TERCIOPELO CON DOBLEZ TRIDIMENSIONAL) */}
            <div className="envelope-pocket-front">
              {/* Pliegues realistas triangulares con sombras de solapa */}
              <div className="pocket-left-wing"></div>
              <div className="pocket-right-wing"></div>
              <div className="pocket-bottom-lip"></div>
              <div className="pocket-gold-piping"></div>

              {/* TIMBRE POSTAL & MATASELLOS CHAMPAGNE DORADO */}
              <div className="envelope-postage-stamp">
                <div className="stamp-perforated-border">
                  <span className="stamp-symbol">🕊️</span>
                  <span className="stamp-title">CORREO NUPCIAL</span>
                  <span className="stamp-value">2027</span>
                </div>
                <div className="postmark-ink-stamp">
                  <span>8 &amp; 9 OCT</span>
                  <span>BUENOS AIRES</span>
                </div>
              </div>

              {/* RÓTULO DEL DESTINATARIO (CALIGRAFÍA BORDÓ EN PERGAMINO CHAMPAGNE) */}
              <div className="envelope-recipient-label">
                <div className="label-border-gold">
                  <span className="label-text font-display">{recipientText}</span>
                </div>
              </div>
            </div>

            {/* 5. SOLAPA DELANTERA (FLAP BORDÓ QUE GIRA 180° EN PERSPECTIVA 3D) */}
            <div 
              className="envelope-flap-front-face"
              style={{
                transform: `rotateX(${flapAngle}deg)`,
                zIndex: flapProgress > 0.5 ? 1 : 12,
                pointerEvents: flapProgress > 0.5 ? 'none' : 'auto'
              }}
            >
              <div className="flap-triangle-bordo">
                <div className="flap-gold-accent-edge"></div>
              </div>

              {/* SELLO DE LACRE BORDÓ REALISTA CON RELIEVE DE ORO CHAMPAGNE */}
              <div 
                className={`wax-seal-bordo ${sealCrack ? 'cracked' : ''}`}
                style={{
                  opacity: sealOpacity,
                  transform: `translateX(-50%) scale(${sealScale})`,
                  pointerEvents: sealOpacity < 0.1 ? 'none' : 'auto'
                }}
                onClick={handleOpenManually}
                title="Tocar o scrollear para romper el lacre y abrir la carta"
              >
                <div className="wax-outer-ring">
                  <div className="wax-inner-stamp">
                    <span className="wax-monogram font-serif">{groom[0]} &amp; {bride[0]}</span>
                    <span className="wax-rings">💍</span>
                  </div>
                </div>
                <div className="wax-sheen-glare"></div>
              </div>
            </div>

          </div>
        </div>

        {/* BARRA INFERIOR DE ACCIÓN / INDICADOR DE SCROLL */}
        <div className="envelope-scroll-action-bar">
          {scrollProgress < 0.88 ? (
            <div className="action-scroll-prompt animate-fade-in">
              <span className="prompt-text font-display">
                {scrollProgress < 0.22 
                  ? '✦ Desliza hacia abajo para abrir el sobre nupcial ✦' 
                  : scrollProgress < 0.65
                  ? '✦ El sobre se está abriendo... continúa deslizando ✦'
                  : '✦ La invitación formal ha sido extraída ✦'}
              </span>

              <div className="scroll-progress-line-track">
                <div 
                  className="scroll-progress-line-fill" 
                  style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                ></div>
              </div>

              <button 
                type="button" 
                className="btn-champagne-fast-open"
                onClick={handleOpenManually}
              >
                <Mail size={15} /> Abrir con un Clic
              </button>
            </div>
          ) : (
            <div className="action-ready-prompt animate-fade-in">
              <span className="ready-tagline font-serif">¡Será un honor contar con tu presencia!</span>
              <a href="#invitacion-contenido" className="btn-enter-celebration">
                <span>Ingresar a la Web de la Boda</span>
                <ChevronDown size={18} />
              </a>
            </div>
          )}
        </div>

      </div>

      <style>{`
        /* ========================================================
           TRACK DE SCROLL Y CONTENEDOR PRINCIPAL
           ======================================================== */
        .envelope-scroll-track {
          position: relative;
          height: 240vh;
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
          background: radial-gradient(ellipse at 50% 35%, #FFFDF9 0%, #FAF3EA 45%, #EFE1D1 80%, #DFCEBC 100%);
        }

        /* ATMÓSFERA Y DESTELLOS CHAMPAGNE */
        .envelope-ambient-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
        }
        .stage-glow-champagne {
          position: absolute;
          width: 600px;
          height: 600px;
          top: 40%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, rgba(230, 200, 130, 0.22) 0%, rgba(110, 20, 40, 0.04) 50%, transparent 75%);
          filter: blur(50px);
        }
        .ambient-particles {
          position: absolute;
          inset: 0;
        }
        .particle {
          position: absolute;
          color: #C4A062;
          opacity: 0.4;
          animation: floatSparkle 5s infinite ease-in-out;
        }
        .p1 { top: 12%; left: 16%; font-size: 1.4rem; animation-delay: 0s; }
        .p2 { top: 22%; right: 18%; font-size: 1.6rem; animation-delay: 1.2s; }
        .p3 { bottom: 18%; left: 14%; font-size: 1.2rem; animation-delay: 2.4s; }
        .p4 { bottom: 22%; right: 15%; font-size: 1.5rem; animation-delay: 1.8s; }
        .p5 { top: 55%; left: 8%; font-size: 1.3rem; animation-delay: 3.2s; }
        .p6 { top: 62%; right: 10%; font-size: 1.3rem; animation-delay: 2.1s; }

        @keyframes floatSparkle {
          0%, 100% { transform: translateY(0) scale(0.9); opacity: 0.25; }
          50% { transform: translateY(-16px) scale(1.15); opacity: 0.7; }
        }

        /* ENCABEZADO SUPERIOR DEL ESCENARIO */
        .envelope-top-header {
          position: relative;
          z-index: 5;
          text-align: center;
          margin-bottom: 1.2rem;
          margin-top: -1rem;
        }
        .envelope-kicker {
          display: block;
          font-size: 0.72rem;
          letter-spacing: 0.28em;
          color: #C4A062;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 0.25rem;
        }
        .envelope-couple-names {
          font-size: 1.9rem;
          color: #5E0F20; /* BORDÓ PROFUNDO */
          margin: 0;
          line-height: 1.15;
          letter-spacing: 0.02em;
          text-shadow: 0 1px 2px rgba(94, 15, 32, 0.08);
        }

        /* ========================================================
           ESCENA 3D DEL SOBRE HIPERREALISTA
           ======================================================== */
        .envelope-3d-scene {
          perspective: 1500px;
          position: relative;
          z-index: 10;
        }

        .envelope-assembly {
          position: relative;
          width: 480px;
          height: 310px;
          border-radius: 8px;
          /* Sombra hiperrealista de objeto físico sobre la mesa */
          box-shadow: 
            0 30px 60px -12px rgba(60, 6, 18, 0.38),
            0 12px 25px -4px rgba(0, 0, 0, 0.2),
            0 0 0 1px rgba(196, 160, 98, 0.25);
          transition: transform 0.3s ease;
        }

        /* 1. PARED TRASERA DEL SOBRE (BORDO TERCIOPELO + FORRO SEDA CHAMPAGNE) */
        .envelope-back-wall {
          position: absolute;
          inset: 0;
          border-radius: 8px;
          background: linear-gradient(145deg, #580D1D 0%, #440815 60%, #350510 100%);
          z-index: 1;
          overflow: hidden;
          box-shadow: inset 0 2px 8px rgba(0,0,0,0.4);
        }

        .envelope-inner-lining {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 180px;
          background: linear-gradient(135deg, #FAF2E0 0%, #E8D1A0 50%, #D4AF67 100%);
          clip-path: polygon(0 0, 100% 0, 50% 85%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: inset 0 -3px 10px rgba(0,0,0,0.15);
        }

        .lining-damask-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.15;
          background-image: radial-gradient(#C4A062 1px, transparent 1px);
          background-size: 8px 8px;
        }

        .lining-gold-monogram {
          font-family: var(--font-serif, serif);
          font-size: 1.8rem;
          font-weight: 700;
          color: rgba(140, 100, 30, 0.45);
          letter-spacing: 0.1em;
          margin-bottom: 2rem;
        }

        /* 2. SOLAPA SUPERIOR VISTA TRASERA (Seda Champagne al rotar > 90°) */
        .envelope-flap-back-face {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 160px;
          transform-origin: top center;
          transform-style: preserve-3d;
          z-index: 2;
        }

        .flap-back-champagne-silk {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #FCF5E5 0%, #EED7A6 45%, #D4B06A 100%);
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding-top: 1.2rem;
          box-shadow: 0 -4px 15px rgba(0,0,0,0.12);
          border-bottom: 1.5px solid rgba(196, 160, 98, 0.6);
        }

        .flap-damask-crest {
          color: #9E7A32;
          font-size: 0.85rem;
          letter-spacing: 0.2em;
        }

        /* 3. CARTA DE INVITACIÓN FORMAL (ALGODÓN CHAMPAGNE & BORDÓ EN RELIEVE) */
        .invitation-letter-card {
          position: absolute;
          top: 20px;
          left: 18px;
          right: 18px;
          height: 270px; /* ENCAJA PERFECTAMENTE DENTRO DE LOS 310px; NUNCA ASOMA POR DEBAJO */
          background: #FFFDF9;
          border-radius: 6px;
          box-shadow: 0 12px 32px rgba(30, 3, 8, 0.22);
          padding: 0.85rem;
          display: flex;
          flex-direction: column;
          transition: transform 0.08s ease-out;
          will-change: transform;
        }

        .invitation-letter-card.elevated {
          box-shadow: 0 25px 50px rgba(45, 5, 12, 0.35);
        }

        .letter-cotton-texture {
          position: absolute;
          inset: 0;
          border-radius: 6px;
          background: 
            linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(250, 246, 238, 0.95) 100%),
            radial-gradient(circle at 50% 50%, rgba(196, 160, 98, 0.04) 0%, transparent 80%);
          pointer-events: none;
        }

        .letter-inner-frame {
          position: relative;
          z-index: 2;
          height: 100%;
          border: 1px solid rgba(196, 160, 98, 0.45);
          border-radius: 4px;
          padding: 0.8rem 1rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: center;
        }

        /* Filete de Oro Champagne */
        .letter-gold-rim {
          position: absolute;
          inset: 3px;
          border: 1px dashed rgba(212, 175, 55, 0.35);
          pointer-events: none;
        }

        .letter-header {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .letter-monogram-badge {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1.5px solid #C4A062;
          background: linear-gradient(135deg, #FFFDF8 0%, #FAF1DF 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(196, 160, 98, 0.2);
        }

        .monogram-text {
          font-size: 0.95rem;
          font-weight: 700;
          color: #5E0F20; /* BORDÓ */
        }

        .letter-kicker-small {
          font-size: 0.58rem;
          letter-spacing: 0.25em;
          color: #8C6A28; /* ORO CHAMPAGNE OSCURO */
          font-weight: 700;
          margin-top: 0.25rem;
        }

        .letter-names {
          font-size: 1.65rem;
          color: #5E0F20; /* BORDÓ EN RELIEVE */
          margin: 0.15rem 0 0.1rem 0;
          line-height: 1.15;
          letter-spacing: 0.02em;
        }

        .letter-ornament {
          color: #C4A062;
          font-size: 0.72rem;
          margin: 0.15rem 0;
        }

        .letter-quote {
          font-size: 0.84rem;
          color: #554447;
          font-style: italic;
          line-height: 1.35;
          margin: 0.15rem auto 0.45rem auto;
          max-width: 380px;
        }

        /* TARJETA DUAL CIVIL Y FIESTA */
        .letter-dual-dates-card {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.8rem;
          background: #FAF2E6; /* CHAMPAGNE CÁLIDO */
          border: 1px solid rgba(196, 160, 98, 0.35);
          padding: 0.35rem 0.8rem;
          border-radius: 6px;
          margin: 0.2rem auto;
          max-width: 390px;
        }

        .date-item {
          display: flex;
          flex-direction: column;
        }
        .date-type {
          font-size: 0.58rem;
          font-weight: 800;
          color: #5E0F20; /* BORDÓ */
          letter-spacing: 0.15em;
        }
        .date-day {
          font-size: 0.78rem;
          color: #2D1A1F;
          font-weight: 700;
        }
        .date-hour {
          font-size: 0.68rem;
          color: #8C6A28;
          font-weight: 600;
        }
        .date-divider-dot {
          color: #C4A062;
          font-size: 0.85rem;
        }

        .letter-venue-location {
          font-size: 0.76rem;
          color: #5E0F20;
          font-weight: 600;
          margin-top: 0.25rem;
          letter-spacing: 0.04em;
        }

        .letter-tagline {
          font-size: 0.78rem;
          color: #8C6A28;
          font-style: italic;
        }

        /* 4. BOLSILLO DELANTERO DEL SOBRE (BORDO TERCIOPELO 3D) */
        .envelope-pocket-front {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          border-radius: 8px;
          overflow: hidden;
        }

        /* Pliegue izquierdo */
        .pocket-left-wing {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #641023 0%, #4D0917 100%);
          clip-path: polygon(0 0, 50% 55%, 0 100%);
          filter: drop-shadow(4px 0 8px rgba(0,0,0,0.35));
        }

        /* Pliegue derecho */
        .pocket-right-wing {
          position: absolute;
          inset: 0;
          background: linear-gradient(225deg, #641023 0%, #4D0917 100%);
          clip-path: polygon(100% 0, 50% 55%, 100% 100%);
          filter: drop-shadow(-4px 0 8px rgba(0,0,0,0.35));
        }

        /* Pliegue inferior central */
        .pocket-bottom-lip {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, #6F1328 0%, #520B19 60%, #3D0511 100%);
          clip-path: polygon(0 100%, 50% 48%, 100% 100%);
          box-shadow: 0 -4px 14px rgba(0,0,0,0.4);
        }

        /* Borde dorado de alta costura a lo largo de las costuras */
        .pocket-gold-piping {
          position: absolute;
          inset: 0;
          clip-path: polygon(0 100%, 50% 48%, 100% 100%);
          border-bottom: 1.5px solid rgba(212, 175, 55, 0.45);
        }

        /* TIMBRE POSTAL & MATASELLOS CHAMPAGNE DORADO */
        .envelope-postage-stamp {
          position: absolute;
          top: 18px;
          right: 20px;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          z-index: 8;
        }

        .stamp-perforated-border {
          width: 48px;
          height: 58px;
          background: #FAF3E5; /* CHAMPAGNE CÁLIDO */
          border: 1.5px dashed #C4A062;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(0,0,0,0.25);
          transform: rotate(2deg);
        }
        .stamp-symbol { font-size: 1.05rem; }
        .stamp-title { 
          font-size: 0.44rem; 
          font-weight: 800; 
          color: #5E0F20; /* BORDÓ */
          letter-spacing: 0.08em; 
        }
        .stamp-value { 
          font-size: 0.58rem; 
          font-weight: 800; 
          color: #8C6A28; /* ORO */
        }

        .postmark-ink-stamp {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1.5px solid rgba(212, 175, 55, 0.6);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: rgba(235, 205, 145, 0.85);
          font-size: 0.42rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          transform: rotate(-12deg);
          text-shadow: 0 0 2px rgba(0,0,0,0.3);
        }

        /* RÓTULO DEL DESTINATARIO (PERGAMINO CHAMPAGNE & BORDÓ) */
        .envelope-recipient-label {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9;
          white-space: nowrap;
        }

        .label-border-gold {
          background: linear-gradient(135deg, #FFFDF8 0%, #F8EFE2 100%);
          border: 1.5px solid #C4A062;
          padding: 0.45rem 1.6rem;
          border-radius: 4px;
          box-shadow: 0 6px 16px rgba(0,0,0,0.28);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .label-text {
          font-size: 1.15rem;
          color: #5E0F20; /* BORDÓ */
          font-style: italic;
          letter-spacing: 0.02em;
        }

        /* 5. SOLAPA DELANTERA (FLAP BORDÓ IMPERIAL 3D) */
        .envelope-flap-front-face {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 160px;
          transform-origin: top center;
          transform-style: preserve-3d;
          transition: transform 0.05s linear;
        }

        .flap-triangle-bordo {
          position: relative;
          width: 100%;
          height: 100%;
          background: linear-gradient(180deg, #6E1428 0%, #580D1D 70%, #450815 100%);
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          box-shadow: 0 8px 24px rgba(30, 3, 8, 0.4);
        }

        .flap-gold-accent-edge {
          position: absolute;
          inset: 0;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          border-top: 1.5px solid rgba(212, 175, 55, 0.5);
        }

        /* ========================================================
           SELLO DE LACRE BORDÓ REALISTA CON ORO CHAMPAGNE
           ======================================================== */
        .wax-seal-bordo {
          position: absolute;
          top: 138px;
          left: 50%;
          transform: translateX(-50%);
          width: 72px;
          height: 72px;
          border-radius: 48% 52% 49% 51% / 52% 48% 52% 48%; /* Borde orgánico de cera fundida */
          background: radial-gradient(circle at 35% 30%, #9B203C 0%, #75142B 45%, #4C0817 85%, #35040E 100%);
          box-shadow: 
            0 10px 25px rgba(35, 4, 10, 0.65), 
            inset 0 3px 5px rgba(255, 215, 150, 0.4),
            inset 0 -4px 8px rgba(20, 2, 6, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 1.5px solid rgba(212, 175, 55, 0.45);
          transition: transform 0.2s ease, opacity 0.25s ease;
          z-index: 25;
        }

        .wax-seal-bordo:hover {
          transform: translateX(-50%) scale(1.08);
          box-shadow: 0 12px 30px rgba(35, 4, 10, 0.8), inset 0 3px 6px rgba(255, 215, 150, 0.55);
        }

        .wax-outer-ring {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 1.5px dashed rgba(245, 220, 160, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 40% 40%, rgba(135, 20, 45, 0.7) 0%, rgba(65, 8, 20, 0.9) 100%);
          box-shadow: inset 0 2px 6px rgba(0,0,0,0.5);
        }

        .wax-inner-stamp {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #FFF2D1; /* CHAMPAGNE DORADO EN RELIEVE */
          text-shadow: 0 1px 3px rgba(0,0,0,0.7), 0 0 4px rgba(212, 175, 55, 0.4);
        }

        .wax-monogram {
          font-size: 1.05rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          line-height: 1;
        }

        .wax-rings {
          font-size: 0.75rem;
          margin-top: 1px;
        }

        .wax-sheen-glare {
          position: absolute;
          top: 6px;
          left: 12px;
          width: 22px;
          height: 12px;
          background: rgba(255, 255, 255, 0.28);
          border-radius: 50%;
          transform: rotate(-30deg);
          filter: blur(1px);
          pointer-events: none;
        }

        /* ========================================================
           BARRA INFERIOR DE ACCIÓN / INDICADOR DE SCROLL
           ======================================================== */
        .envelope-scroll-action-bar {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 40;
          text-align: center;
          width: 100%;
          max-width: 460px;
          padding: 0 1rem;
        }

        .action-scroll-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }

        .prompt-text {
          font-size: 0.92rem;
          color: #5E0F20; /* BORDÓ */
          font-weight: 700;
          letter-spacing: 0.04em;
        }

        .scroll-progress-line-track {
          width: 180px;
          height: 4px;
          background: rgba(196, 160, 98, 0.25);
          border-radius: 999px;
          overflow: hidden;
        }

        .scroll-progress-line-fill {
          height: 100%;
          background: linear-gradient(90deg, #C4A062 0%, #6E1428 100%);
          border-radius: 999px;
          transition: width 0.1s linear;
        }

        /* BOTÓN DE APERTURA RÁPIDA BORDÓ & CHAMPAGNE */
        .btn-champagne-fast-open {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: linear-gradient(135deg, #FFFDF8 0%, #F5ECDD 100%);
          border: 1.5px solid #C4A062;
          color: #5E0F20; /* BORDÓ */
          padding: 0.5rem 1.3rem;
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(94, 15, 32, 0.12);
          transition: all 0.25s ease;
        }
        .btn-champagne-fast-open:hover {
          background: #5E0F20;
          color: #FFF2D1;
          border-color: #5E0F20;
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(94, 15, 32, 0.28);
        }

        /* BOTÓN DE INGRESO A LA WEB UNA VEZ ABIERTO */
        .action-ready-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
        }

        .ready-tagline {
          font-size: 1.05rem;
          font-weight: 700;
          color: #5E0F20;
        }

        .btn-enter-celebration {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          background: linear-gradient(135deg, #6E1428 0%, #520B19 100%);
          color: #FFF2D1; /* CHAMPAGNE DORADO */
          border: 1.5px solid #C4A062;
          padding: 0.75rem 2rem;
          border-radius: 999px;
          font-size: 0.95rem;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 10px 25px rgba(94, 15, 32, 0.35);
          transition: all 0.25s ease;
        }
        .btn-enter-celebration:hover {
          transform: translateY(-2px) scale(1.02);
          background: linear-gradient(135deg, #851933 0%, #5E0F20 100%);
          box-shadow: 0 14px 32px rgba(94, 15, 32, 0.45);
        }

        /* ========================================================
           RESPONSIVE MOBILE
           ======================================================== */
        @media (max-width: 520px) {
          .envelope-assembly {
            width: 330px;
            height: 235px;
          }
          .envelope-top-header {
            margin-bottom: 0.8rem;
          }
          .envelope-couple-names {
            font-size: 1.55rem;
          }
          .envelope-inner-lining {
            height: 135px;
          }
          .envelope-flap-front-face, .envelope-flap-back-face {
            height: 120px;
          }
          .invitation-letter-card {
            top: 14px;
            left: 12px;
            right: 12px;
            height: 205px;
            padding: 0.5rem;
          }
          .letter-inner-frame {
            padding: 0.5rem 0.6rem;
          }
          .letter-monogram-badge {
            width: 26px;
            height: 26px;
          }
          .monogram-text { font-size: 0.78rem; }
          .letter-names { font-size: 1.25rem; }
          .letter-quote { font-size: 0.72rem; max-width: 280px; }
          .letter-dual-dates-card {
            padding: 0.25rem 0.5rem;
            gap: 0.4rem;
          }
          .date-day { font-size: 0.68rem; }
          .date-hour { font-size: 0.6rem; }
          .letter-venue-location { font-size: 0.68rem; }
          .letter-tagline { display: none; }
          .wax-seal-bordo {
            top: 100px;
            width: 58px;
            height: 58px;
          }
          .wax-outer-ring {
            width: 44px;
            height: 44px;
          }
          .wax-monogram { font-size: 0.88rem; }
          .envelope-recipient-label {
            bottom: 16px;
          }
          .label-border-gold {
            padding: 0.35rem 1rem;
          }
          .label-text { font-size: 0.95rem; }
          .envelope-postage-stamp {
            transform: scale(0.82);
            top: 10px;
            right: 10px;
          }
        }
      `}</style>
    </div>
  );
};
