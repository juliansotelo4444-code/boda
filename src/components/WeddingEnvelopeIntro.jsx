import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { Mail, ChevronDown } from 'lucide-react';

/**
 * Botanical Olive & Eucalyptus Corner Branch (Minimalist Fine Line Art)
 * Con trazo lineal fino en bordó (#5B1322) y terracota (#B86B58).
 */
const BotanicalBranch = ({ className = '', flip = false }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} ${flip ? 'scale-x-[-1] scale-y-[-1]' : ''}`}
    aria-hidden="true"
  >
    {/* Tallo principal */}
    <path
      d="M10 90 C 25 72, 45 42, 88 14"
      stroke="#5B1322"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Hojas de olivo / eucalipto alternadas */}
    <path
      d="M26 74 C 18 66, 21 54, 31 63 C 35 67, 31 73, 26 74 Z"
      stroke="#B86B58"
      strokeWidth="1"
      fill="#F6EFE6"
    />
    <path
      d="M39 60 C 43 48, 54 50, 50 61 C 46 65, 41 64, 39 60 Z"
      stroke="#5B1322"
      strokeWidth="1"
      fill="#F6EFE6"
    />
    <path
      d="M52 46 C 46 36, 51 28, 60 36 C 64 40, 59 45, 52 46 Z"
      stroke="#B86B58"
      strokeWidth="1"
      fill="#F6EFE6"
    />
    <path
      d="M66 33 C 71 21, 82 25, 77 35 C 73 39, 68 37, 66 33 Z"
      stroke="#5B1322"
      strokeWidth="1"
      fill="#F6EFE6"
    />
    <path
      d="M78 21 C 77 11, 87 9, 91 17 C 89 23, 83 23, 78 21 Z"
      stroke="#B86B58"
      strokeWidth="1"
      fill="#F6EFE6"
    />
    {/* Frutos / bayas sutiles */}
    <circle cx="34" cy="56" r="1.5" fill="#B86B58" />
    <circle cx="61" cy="30" r="1.5" fill="#5B1322" />
  </svg>
);

/**
 * WeddingEnvelopeIntro
 * Experiencia cinematográfica de papelería fina, materiales tangibles y apertura física.
 * - Paleta estricta: Bordó profundo (#5B1322), Champagne cálido (#F6EFE6 / #EFE5D8), Terracota suave (#B86B58).
 * - Cero colores dorados ni amarillos metálicos.
 * - Coreografía Framer Motion en 300vh (0-25% lacre/hilos, 25-55% solapa 3D, 55-85% extracción tarjeta, 85-100% transición).
 */
export const WeddingEnvelopeIntro = ({
  guestName = '',
  groom = 'Julián',
  bride = 'Yanet',
  civilInfo,
  partyInfo,
  audio,
  onEnvelopeOpened
}) => {
  const containerRef = useRef(null);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [isOpenedTriggered, setIsOpenedTriggered] = useState(false);

  // useScroll de Framer Motion sobre el contenedor de 300vh
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Trackear el progreso y vincular con el hook de audio unificado
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setCurrentProgress(latest);
    if (audio?.handleScrollProgress) {
      audio.handleScrollProgress(latest);
    }
    if (latest >= 0.88 && !isOpenedTriggered) {
      setIsOpenedTriggered(true);
      if (onEnvelopeOpened) onEnvelopeOpened();
    }
  });

  // ==========================================
  // TRANSFORMACIONES MATEMÁTICAS / COREOGRAFÍA
  // ==========================================

  // 1. Ruptura del lacre (0% a 25%)
  const sealLeftX = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, -42]);
  const sealLeftY = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, 14]);
  const sealLeftRotate = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, -22]);
  const sealLeftOpacity = useTransform(scrollYProgress, [0, 0.18, 0.25], [1, 0.95, 0]);

  const sealRightX = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, 42]);
  const sealRightY = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, 16]);
  const sealRightRotate = useTransform(scrollYProgress, [0, 0.08, 0.24], [0, 0, 22]);
  const sealRightOpacity = useTransform(scrollYProgress, [0, 0.18, 0.25], [1, 0.95, 0]);

  // Hilos horizontales champagne y terracota que se tensan y caen por gravedad
  const threadsTension = useTransform(scrollYProgress, [0, 0.08], [1, 1.03]);
  const threadLeftY = useTransform(scrollYProgress, [0, 0.09, 0.24], [0, 0, 50]);
  const threadLeftRotate = useTransform(scrollYProgress, [0, 0.09, 0.24], [0, 0, 18]);
  const threadLeftOpacity = useTransform(scrollYProgress, [0, 0.16, 0.25], [1, 0.8, 0]);

  const threadRightY = useTransform(scrollYProgress, [0, 0.09, 0.24], [0, 0, 54]);
  const threadRightRotate = useTransform(scrollYProgress, [0, 0.09, 0.24], [0, 0, -18]);
  const threadRightOpacity = useTransform(scrollYProgress, [0, 0.16, 0.25], [1, 0.8, 0]);

  // 2. Apertura 3D de la solapa (25% a 55%) -> rotateX 0deg a 180deg
  const flapRotateX = useTransform(scrollYProgress, [0.22, 0.55], [0, 180]);
  const flapShadowOpacity = useTransform(scrollYProgress, [0.22, 0.40, 0.55], [0.35, 0.15, 0]);

  // 3. Extracción de la tarjeta interna (55% a 85%)
  const cardTranslateY = useTransform(scrollYProgress, [0.52, 0.85], [0, -290]);
  const cardScale = useTransform(scrollYProgress, [0.52, 0.85], [0.96, 1.04]);
  const cardZIndex = useTransform(scrollYProgress, (v) => (v > 0.68 ? 25 : 4));

  // Sobre bordó deslizándose hacia abajo con sutil desenfoque cinematográfico
  const envelopeY = useTransform(scrollYProgress, [0.55, 0.85], [0, 48]);
  const envelopeBlur = useTransform(scrollYProgress, [0.55, 0.85], [0, 3]);
  const envelopeFilter = useTransform(envelopeBlur, (v) => `blur(${v}px)`);

  // 4. Transición (85% a 100%)
  const continuePromptOpacity = useTransform(scrollYProgress, [0.82, 0.95], [0, 1]);

  // Ejecutar apertura automática fluida al hacer clic en "Abrir con un Clic"
  const handleOpenWithClick = () => {
    if (audio?.unlockAudio) audio.unlockAudio();
    if (audio?.playCrackSound) audio.playCrackSound();

    if (!containerRef.current) return;
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const scrollTop = window.scrollY || window.pageYOffset;
    const totalDistance = rect.height - window.innerHeight;
    const targetY = scrollTop + rect.top + totalDistance * 0.92;

    // Disparar sonidos en tiempos sincronizados
    setTimeout(() => {
      if (audio?.playSlideSound) audio.playSlideSound();
    }, 450);

    setTimeout(() => {
      if (audio?.startMusic) audio.startMusic();
    }, 900);

    window.scrollTo({
      top: targetY,
      behavior: 'smooth'
    });
  };

  const recipientLabel = guestName ? `Para: ${guestName}` : 'Para nuestra querida familia y amigos';

  return (
    <div
      ref={containerRef}
      id="sobre-nupcial"
      className="relative w-full"
      style={{
        height: '300vh',
        backgroundColor: '#F6EFE6',
        backgroundImage: `
          radial-gradient(#B86B58 0.5px, transparent 0.5px),
          radial-gradient(#5B1322 0.35px, #F6EFE6 0.35px)
        `,
        backgroundSize: '24px 24px',
        backgroundPosition: '0 0, 12px 12px'
      }}
    >
      {/* CONTENEDOR STICKY DE PANTALLA COMPLETA */}
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden px-4">
        
        {/* ENCABEZADO SUPERIOR: Micro-texto en versalitas + Título serif cursiva con letterpress */}
        <header className="relative z-20 text-center mb-3 sm:mb-5 select-none">
          <p 
            className="text-[10px] sm:text-xs font-semibold tracking-[0.25em] uppercase mb-1"
            style={{ color: '#B86B58' }}
          >
            CORREO NUPCIAL PRIVADO · CIVIL &amp; FIESTA 2027
          </p>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-serif italic tracking-wide"
            style={{
              color: '#5B1322',
              textShadow: '0 1px 1px rgba(91, 19, 34, 0.15)'
            }}
          >
            {bride} &amp; {groom}
          </h1>
        </header>

        {/* ESCENARIO 3D DEL SOBRE NUPCIAL */}
        <div
          className="relative flex items-center justify-center"
          style={{ perspective: '1600px' }}
        >
          {/* CUERPO CENTRAL DEL SOBRE (BORDÓ PROFUNDO #5B1322 CON SOMBRA REALISTA DE ASENTAMIENTO) */}
          <motion.div
            style={{
              y: envelopeY,
              filter: envelopeFilter
            }}
            initial={{ opacity: 0, y: -25, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-[340px] h-[230px] sm:w-[500px] sm:h-[330px] rounded-lg select-none"
          >
            {/* Sombra de caída y asentamiento realista */}
            <div
              className="absolute -inset-2 rounded-xl pointer-events-none transition-all"
              style={{
                boxShadow: '0 28px 50px -10px rgba(91, 19, 34, 0.32), 0 12px 24px -6px rgba(0, 0, 0, 0.18)'
              }}
            />

            {/* 1. PARED TRASERA DEL SOBRE: Bordó profundo + Forro interior en champagne suave (#EFE5D8) */}
            <div
              className="absolute inset-0 rounded-lg overflow-hidden border border-[#5B1322]"
              style={{
                backgroundColor: '#5B1322',
                backgroundImage: 'linear-gradient(145deg, #6B1729 0%, #5B1322 55%, #440C18 100%)',
                zIndex: 1
              }}
            >
              {/* Forro interior en papel champagne */}
              <div
                className="absolute top-0 left-0 right-0 h-[65%] flex items-center justify-center opacity-85"
                style={{
                  backgroundColor: '#EFE5D8',
                  clipPath: 'polygon(0 0, 100% 0, 50% 88%)',
                  boxShadow: 'inset 0 -4px 12px rgba(91, 19, 34, 0.18)'
                }}
              >
                <span
                  className="font-serif italic text-sm sm:text-base font-bold tracking-widest pb-8"
                  style={{ color: '#B86B58' }}
                >
                  Y &amp; J · 2027
                </span>
              </div>
            </div>

            {/* 2. TARJETA VERTICAL DE INVITACIÓN (PAPEL ALGODÓN CHAMPAGNE #F6EFE6 CON EFECTO LETTERPRESS) */}
            <motion.div
              style={{
                y: cardTranslateY,
                scale: cardScale,
                zIndex: cardZIndex
              }}
              className="absolute left-3 right-3 sm:left-6 sm:right-6 top-3 h-[210px] sm:h-[310px] rounded-md shadow-lg flex flex-col justify-between overflow-hidden"
            >
              {/* Textura de papel de algodón cálido */}
              <div
                className="absolute inset-0 pointer-events-none rounded-md"
                style={{
                  backgroundColor: '#F6EFE6',
                  boxShadow: '0 10px 25px rgba(91, 19, 34, 0.18), inset 0 0 15px rgba(184, 107, 88, 0.08)'
                }}
              />

              {/* Doble filete fino: exterior bordó (#5B1322), interior terracota (#B86B58) */}
              <div
                className="relative z-10 m-2 sm:m-3 p-3 sm:p-5 h-full rounded border flex flex-col justify-between text-center"
                style={{
                  borderColor: '#5B1322',
                  borderWidth: '1px'
                }}
              >
                {/* Filete interior terracota */}
                <div
                  className="absolute inset-1 rounded pointer-events-none"
                  style={{
                    borderColor: '#B86B58',
                    borderWidth: '0.8px',
                    borderStyle: 'solid',
                    opacity: 0.75
                  }}
                />

                {/* Ramas botánicas minimalistas de olivo/eucalipto en esquinas opuestas */}
                <BotanicalBranch className="absolute -top-1 -left-1 w-12 h-12 sm:w-16 sm:h-16 pointer-events-none opacity-85" />
                <BotanicalBranch className="absolute -bottom-1 -right-1 w-12 h-12 sm:w-16 sm:h-16 pointer-events-none opacity-85" flip />

                {/* Contenido Editorial con Efecto Letterpress */}
                <div className="relative z-10 flex flex-col items-center justify-between h-full pt-1 pb-1">
                  
                  {/* Encabezado: "NOS CASAMOS" */}
                  <div className="flex flex-col items-center">
                    <span
                      className="text-[9px] sm:text-[11px] font-semibold tracking-[0.28em] uppercase"
                      style={{
                        color: '#5B1322',
                        textShadow: '0 1px 0 rgba(246, 239, 230, 0.8)'
                      }}
                    >
                      NOS CASAMOS
                    </span>
                  </div>

                  {/* Nombres Protagonistas: "Yanet & Julián" + "Love never fails" */}
                  <div className="my-0.5 sm:my-1 text-center">
                    <h2
                      className="text-xl sm:text-3xl md:text-4xl font-serif italic tracking-wide"
                      style={{
                        color: '#5B1322',
                        textShadow: '0 1px 1px rgba(91, 19, 34, 0.18)'
                      }}
                    >
                      {bride} &amp; {groom}
                    </h2>
                    <p
                      className="text-xs sm:text-sm font-serif italic mt-0.5"
                      style={{ color: '#B86B58' }}
                    >
                      Love never fails
                    </p>
                  </div>

                  {/* Línea divisoria horizontal fina en terracota */}
                  <div
                    className="w-16 sm:w-28 my-1 sm:my-1.5"
                    style={{
                      height: '1px',
                      backgroundColor: '#B86B58',
                      opacity: 0.65
                    }}
                  />

                  {/* Información de Ceremonia Civil & Fiesta */}
                  <div className="space-y-0.5 sm:space-y-1 text-center">
                    <p
                      className="text-[10px] sm:text-xs font-semibold tracking-wide"
                      style={{ color: '#5B1322' }}
                    >
                      Viernes 8 de Octubre, 2027 — Ceremonia Civil
                    </p>
                    <p
                      className="text-[10px] sm:text-xs font-semibold tracking-wide"
                      style={{ color: '#5B1322' }}
                    >
                      Sábado 9 de Octubre, 2027 — Fiesta (21:00 hs)
                    </p>
                    <p
                      className="text-[9px] sm:text-[11px] font-serif italic mt-0.5 tracking-wider"
                      style={{ color: '#B86B58' }}
                    >
                      Ituzaingó · Buenos Aires
                    </p>
                  </div>

                </div>
              </div>
            </motion.div>

            {/* 3. BOLSILLO DELANTERO DEL SOBRE (BORDÓ MATE DE ALTO GRAMAJE CON PLIEGUES 3D) */}
            <div
              className="absolute inset-0 rounded-lg pointer-events-none"
              style={{ zIndex: 10 }}
            >
              {/* Pliegue lateral izquierdo */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(135deg, #6B1729 0%, #520F1E 100%)',
                  clipPath: 'polygon(0 0, 50% 52%, 0 100%)',
                  boxShadow: 'inset 2px 0 6px rgba(0,0,0,0.25)'
                }}
              />
              {/* Pliegue lateral derecho */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(225deg, #6B1729 0%, #520F1E 100%)',
                  clipPath: 'polygon(100% 0, 50% 52%, 100% 100%)',
                  boxShadow: 'inset -2px 0 6px rgba(0,0,0,0.25)'
                }}
              />
              {/* Pliegue inferior central */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, #74192D 0%, #5B1322 50%, #440C18 100%)',
                  clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                  boxShadow: '0 -4px 12px rgba(0,0,0,0.28)'
                }}
              />

              {/* HILOS FINOS CRUZANDO HORIZONTALMENTE (CHAMPAGNE #EFE5D8 Y TERRACOTA #B86B58) */}
              <motion.div
                style={{
                  scaleX: threadsTension
                }}
                className="absolute left-0 right-0 top-[49%] flex flex-col items-center pointer-events-none z-12"
              >
                {/* Mitad izquierda de los hilos */}
                <motion.div
                  style={{
                    y: threadLeftY,
                    rotate: threadLeftRotate,
                    opacity: threadLeftOpacity
                  }}
                  className="absolute left-0 w-1/2 flex flex-col gap-0.5 origin-left"
                >
                  <div className="h-[1.2px] w-full bg-[#EFE5D8] shadow-sm" />
                  <div className="h-[1px] w-full bg-[#B86B58] opacity-90 shadow-sm" />
                </motion.div>

                {/* Mitad derecha de los hilos */}
                <motion.div
                  style={{
                    y: threadRightY,
                    rotate: threadRightRotate,
                    opacity: threadRightOpacity
                  }}
                  className="absolute right-0 w-1/2 flex flex-col gap-0.5 origin-right"
                >
                  <div className="h-[1.2px] w-full bg-[#EFE5D8] shadow-sm" />
                  <div className="h-[1px] w-full bg-[#B86B58] opacity-90 shadow-sm" />
                </motion.div>
              </motion.div>

              {/* ESTAMPILLA POSTAL EN LA ESQUINA SUPERIOR DERECHA */}
              <div className="absolute top-3 right-3 sm:top-5 sm:right-5 flex items-center gap-1.5 sm:gap-2.5 z-14">
                {/* Estampilla con bordes dentados en papel champagne cálido */}
                <div
                  className="w-10 h-12 sm:w-14 sm:h-16 rounded-sm p-1 flex flex-col items-center justify-between text-center shadow-md rotate-2"
                  style={{
                    backgroundColor: '#F6EFE6',
                    border: '1.5px dashed #B86B58',
                    boxShadow: '0 3px 8px rgba(0,0,0,0.2)'
                  }}
                >
                  <span className="text-[9px] sm:text-[11px]" role="img" aria-label="paloma">🕊️</span>
                  <span
                    className="text-[5px] sm:text-[6.5px] font-bold uppercase tracking-wider leading-none"
                    style={{ color: '#5B1322' }}
                  >
                    CORREO NUPCIAL
                  </span>
                  <span
                    className="text-[7px] sm:text-[8px] font-bold font-serif"
                    style={{ color: '#B86B58' }}
                  >
                    2027
                  </span>
                </div>

                {/* Timbre circular postal: "8 & 9 OCT · BUENOS AIRES · 2027" */}
                <div
                  className="w-10 h-10 sm:w-13 sm:h-13 rounded-full border flex flex-col items-center justify-center -rotate-12 text-center"
                  style={{
                    borderColor: 'rgba(184, 107, 88, 0.7)',
                    borderWidth: '1.2px',
                    color: '#B86B58',
                    backgroundColor: 'rgba(246, 239, 230, 0.15)'
                  }}
                >
                  <span className="text-[5px] sm:text-[6.5px] font-bold tracking-tight">8 &amp; 9 OCT</span>
                  <span className="text-[4px] sm:text-[5.5px] uppercase tracking-wider font-semibold">BS. AS.</span>
                  <span className="text-[5px] sm:text-[6.5px] font-bold">2027</span>
                </div>
              </div>

              {/* ETIQUETA CENTRAL RECTANGULAR CON EL DESTINATARIO */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-15 whitespace-nowrap">
                <div
                  className="px-3 py-1 sm:px-5 sm:py-1.5 rounded shadow-md border flex items-center justify-center"
                  style={{
                    backgroundColor: '#F6EFE6',
                    borderColor: '#5B1322',
                    boxShadow: '0 3px 10px rgba(91, 19, 34, 0.2)'
                  }}
                >
                  {/* Borde fino interior en terracota */}
                  <div
                    className="px-2 py-0.5 rounded-sm border"
                    style={{ borderColor: '#B86B58' }}
                  >
                    <span
                      className="text-xs sm:text-sm font-serif italic font-medium tracking-wide"
                      style={{ color: '#5B1322' }}
                    >
                      {recipientLabel}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* 4. SOLAPA SUPERIOR TRIANGULAR (APERTURA 3D ROTATEX 180° EN PERSPECTIVA) */}
            <motion.div
              style={{
                rotateX: flapRotateX,
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: currentProgress > 0.45 ? 2 : 18
              }}
              className="absolute inset-x-0 top-0 h-[115px] sm:h-[165px]"
            >
              {/* Cara delantera de la solapa (Bordó profundo con relieve en bordes) */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(180deg, #6B1729 0%, #5B1322 70%, #4D0E1C 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                  backfaceVisibility: 'hidden'
                }}
              >
                {/* Filete en relieve suave en el borde de la solapa */}
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    borderBottom: '1px solid rgba(184, 107, 88, 0.35)'
                  }}
                />
              </div>

              {/* Cara trasera de la solapa (Papel Champagne cálido visible al abrirse > 90°) */}
              <div
                className="absolute inset-0 flex items-start justify-center pt-2 sm:pt-4"
                style={{
                  backgroundColor: '#EFE5D8',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  transform: 'rotateX(180deg)',
                  backfaceVisibility: 'hidden',
                  boxShadow: 'inset 0 4px 12px rgba(91, 19, 34, 0.15)'
                }}
              >
                <span
                  className="text-[9px] sm:text-xs font-serif italic tracking-widest"
                  style={{ color: '#B86B58' }}
                >
                  ✦ &nbsp; {bride[0]} &amp; {groom[0]} &nbsp; ✦
                </span>
              </div>
            </motion.div>

            {/* 5. SELLO DE LACRE BORDÓ REALISTA QUE SE PARTE EN DOS MITADES (0% A 25%) */}
            <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-22 pointer-events-none">
              
              {/* Mitad izquierda del lacre */}
              <motion.div
                style={{
                  x: sealLeftX,
                  y: sealLeftY,
                  rotate: sealLeftRotate,
                  opacity: sealLeftOpacity
                }}
                className="absolute -top-6 -left-6 w-6 h-12 overflow-hidden origin-right"
              >
                <div
                  className="w-12 h-12 rounded-full relative"
                  style={{
                    backgroundColor: '#5B1322',
                    boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.22), inset -2px -2px 6px rgba(0,0,0,0.5), 0 4px 10px rgba(0,0,0,0.4)',
                    border: '1.5px solid #6E172B'
                  }}
                >
                  {/* Monograma en bajo relieve champagne */}
                  <div className="absolute inset-0 flex items-center justify-center pr-2">
                    <span
                      className="text-xs sm:text-sm font-serif font-bold"
                      style={{
                        color: '#EFE5D8',
                        textShadow: '0 -1px 1px rgba(0,0,0,0.6)'
                      }}
                    >
                      Y &amp;
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Mitad derecha del lacre */}
              <motion.div
                style={{
                  x: sealRightX,
                  y: sealRightY,
                  rotate: sealRightRotate,
                  opacity: sealRightOpacity
                }}
                className="absolute -top-6 left-0 w-6 h-12 overflow-hidden origin-left"
              >
                <div
                  className="w-12 h-12 rounded-full relative -left-6"
                  style={{
                    backgroundColor: '#5B1322',
                    boxShadow: 'inset 2px 2px 4px rgba(255,255,255,0.22), inset -2px -2px 6px rgba(0,0,0,0.5), 0 4px 10px rgba(0,0,0,0.4)',
                    border: '1.5px solid #6E172B'
                  }}
                >
                  {/* Monograma & Anillo en bajo relieve champagne */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pl-2 pt-0.5">
                    <span
                      className="text-xs sm:text-sm font-serif font-bold"
                      style={{
                        color: '#EFE5D8',
                        textShadow: '0 -1px 1px rgba(0,0,0,0.6)'
                      }}
                    >
                      J
                    </span>
                    <span className="text-[8px] -mt-0.5" style={{ color: '#EFE5D8' }}>💍</span>
                  </div>
                </div>
              </motion.div>

            </div>

          </motion.div>
        </div>

        {/* CONTROLES INFERIORES: Indicador de scroll + Botón "Abrir con un Clic" */}
        <footer className="relative z-20 mt-4 sm:mt-6 flex flex-col items-center gap-2 select-none">
          {currentProgress < 0.85 ? (
            <div className="flex flex-col items-center gap-2 text-center animate-fade-in">
              <span
                className="text-xs sm:text-sm font-serif italic tracking-wide"
                style={{ color: '#5B1322' }}
              >
                {currentProgress < 0.22
                  ? 'Desliza hacia abajo para abrir el sobre nupcial'
                  : currentProgress < 0.55
                  ? 'Abriendo el sobre nupcial...'
                  : 'Extrayendo la invitación formal...'}
              </span>

              {/* Botón físico de presión "Abrir con un Clic" */}
              <button
                type="button"
                onClick={handleOpenWithClick}
                className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full border shadow-sm hover:shadow active:scale-95 transition-all text-xs sm:text-sm font-medium tracking-wide"
                style={{
                  backgroundColor: '#F6EFE6',
                  borderColor: '#5B1322',
                  color: '#5B1322',
                  boxShadow: '0 4px 12px rgba(91, 19, 34, 0.12)'
                }}
              >
                <Mail size={15} style={{ color: '#B86B58' }} />
                <span>Abrir con un Clic</span>
              </button>
            </div>
          ) : (
            <motion.div
              style={{ opacity: continuePromptOpacity }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span
                className="text-sm sm:text-base font-serif italic"
                style={{ color: '#5B1322' }}
              >
                ¡Nos llena de alegría celebrar juntos!
              </span>
              <a
                href="#nuestra-historia"
                className="flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase transition-all shadow-md active:scale-95"
                style={{
                  backgroundColor: '#5B1322',
                  color: '#F6EFE6',
                  boxShadow: '0 6px 18px rgba(91, 19, 34, 0.25)'
                }}
              >
                <span>Continuar leyendo</span>
                <ChevronDown size={16} />
              </a>
            </motion.div>
          )}
        </footer>

      </div>
    </div>
  );
};
