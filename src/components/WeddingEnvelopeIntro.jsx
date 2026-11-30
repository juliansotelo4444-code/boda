import React, { useRef, useEffect, useState, useId } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { Mail, ChevronDown } from 'lucide-react';
import './WeddingEnvelopeIntro.css';

/**
 * Ramas botánicas orgánicas de olivo y eucalipto con múltiples hojas alargadas
 * y nervaduras centrales finas (strokeWidth="1.1"), dibujadas con curvas Bézier suaves.
 */
const OliveEucalyptusBranch = ({
  className = '',
  strokeColor = '#5B1322',
  flipX = false,
  flipY = false
}) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={
      flipX || flipY
        ? { transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` }
        : undefined
    }
    aria-hidden="true"
  >
    {/* Tallo principal botánico largo arqueado */}
    <path
      d="M 10,128 C 24,104 42,70 78,42 C 98,26 118,18 132,12"
      stroke={strokeColor}
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    
    {/* Ramas secundarias delicadas */}
    <path
      d="M 36,92 C 34,74 44,56 58,40"
      stroke={strokeColor}
      strokeWidth="0.95"
      strokeLinecap="round"
    />
    <path
      d="M 72,52 C 78,38 90,28 104,20"
      stroke={strokeColor}
      strokeWidth="0.95"
      strokeLinecap="round"
    />

    {/* Hoja 1: Baja exterior */}
    <path
      d="M 22,108 C 14,94 16,80 28,76 C 36,86 32,100 22,108 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 22,108 C 22,96 24,86 28,76" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 2: Baja interior */}
    <path
      d="M 32,96 C 42,88 56,92 58,104 C 48,110 38,104 32,96 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 32,96 C 40,97 48,100 58,104" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 3: Rama secundaria izquierda */}
    <path
      d="M 36,80 C 26,68 30,52 42,50 C 48,60 44,72 36,80 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 36,80 C 37,68 38,58 42,50" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 4: Secundaria superior */}
    <path
      d="M 50,48 C 44,34 52,22 64,24 C 68,36 60,46 50,48 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 50,48 C 53,38 58,30 64,24" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 5: Tallo principal media derecha */}
    <path
      d="M 56,66 C 70,58 84,62 86,74 C 74,78 64,74 56,66 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 56,66 C 66,68 76,71 86,74" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 6: Tallo principal media izquierda */}
    <path
      d="M 68,54 C 62,38 72,26 84,30 C 86,42 78,52 68,54 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 68,54 C 72,44 78,36 84,30" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 7: Avanzada hacia la derecha */}
    <path
      d="M 86,40 C 100,34 112,40 114,50 C 102,54 94,48 86,40 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 86,40 C 96,42 104,46 114,50" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 8: Avanzada hacia arriba */}
    <path
      d="M 94,32 C 92,18 104,10 114,14 C 114,26 106,32 94,32 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 94,32 C 100,24 106,18 114,14" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />

    {/* Hoja 9: Punta final de la rama */}
    <path
      d="M 116,20 C 122,8 134,8 136,16 C 132,24 124,24 116,20 Z"
      stroke={strokeColor}
      strokeWidth="1.1"
      strokeLinejoin="round"
      fill="#F6EFE6"
      fillOpacity="0.75"
    />
    <path d="M 116,20 C 124,16 130,13 136,16" stroke={strokeColor} strokeWidth="0.8" opacity="0.9" />
  </svg>
);

/**
 * Estampilla postal SVG con borde dentado real, alianzas grabadas y detalle editorial.
 */
const PostageStampSVG = () => {
  const maskId = useId();
  return (
    <svg viewBox="0 0 80 96" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="80" height="96" fill="white" />
          {[8, 20, 32, 44, 56, 68].map((cx) => (
            <React.Fragment key={`h-${cx}`}>
              <circle cx={cx} cy="0" r="2.6" fill="black" />
              <circle cx={cx} cy="96" r="2.6" fill="black" />
            </React.Fragment>
          ))}
          {[10, 23, 36, 49, 62, 75, 88].map((cy) => (
            <React.Fragment key={`v-${cy}`}>
              <circle cx="0" cy={cy} r="2.6" fill="black" />
              <circle cx="80" cy={cy} r="2.6" fill="black" />
            </React.Fragment>
          ))}
        </mask>
      </defs>

      <rect x="0" y="0" width="80" height="96" rx="1" fill="#F6EFE6" mask={`url(#${maskId})`} />
      <rect x="6" y="6" width="68" height="84" fill="none" stroke="#5B1322" strokeWidth="1" />
      <rect x="9" y="9" width="62" height="78" fill="none" stroke="#B86B58" strokeWidth="0.65" />

      <circle cx="34.5" cy="40" r="8" fill="none" stroke="#B86B58" strokeWidth="1.5" />
      <circle cx="45.5" cy="40" r="8" fill="none" stroke="#5B1322" strokeWidth="1.5" />
      <path d="M25 52 Q 40 59 55 52" fill="none" stroke="#B86B58" strokeWidth="0.9" />

      <text
        x="40"
        y="22"
        textAnchor="middle"
        fill="#5B1322"
        fontSize="5.4"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        CORREO NUPCIAL
      </text>
      <text
        x="40"
        y="76"
        textAnchor="middle"
        fill="#B86B58"
        fontSize="11.5"
        fontWeight="700"
        fontStyle="italic"
        fontFamily="Playfair Display, Georgia, serif"
      >
        2027
      </text>
    </svg>
  );
};

/**
 * Timbre circular de correo postal ("8 & 9 OCT · 2027 / BUENOS AIRES").
 */
const PostmarkSVG = () => {
  const topArcId = useId();
  const botArcId = useId();
  return (
    <svg viewBox="0 0 90 90" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <path id={topArcId} d="M 14,45 A 31,31 0 1,1 76,45" />
        <path id={botArcId} d="M 12,48 A 33,33 0 0,0 78,48" />
      </defs>
      <circle cx="45" cy="45" r="39" fill="rgba(246, 239, 230, 0.14)" stroke="#EFE5D8" strokeWidth="1.15" />
      <circle cx="45" cy="45" r="24" fill="none" stroke="#B86B58" strokeWidth="0.85" strokeDasharray="2 1.5" />

      <text fill="#EFE5D8" fontSize="6.7" fontWeight="700" letterSpacing="1.35" fontFamily="Plus Jakarta Sans, sans-serif">
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          8 &amp; 9 OCT · 2027
        </textPath>
      </text>
      <text fill="#EFE5D8" fontSize="6.2" fontWeight="600" letterSpacing="1.1" fontFamily="Plus Jakarta Sans, sans-serif">
        <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
          BUENOS AIRES
        </textPath>
      </text>

      <path d="M 27 42 Q 36 39 45 42 T 63 42" stroke="#EFE5D8" strokeWidth="0.9" fill="none" opacity="0.85" />
      <path d="M 27 48 Q 36 45 45 48 T 63 48" stroke="#B86B58" strokeWidth="0.9" fill="none" opacity="0.95" />
    </svg>
  );
};

/**
 * Sello de lacre bordó escultural realista con brillo especular 3D, filete circular y
 * bajo relieve en champagne ("Y & J") + ícono de anillo debajo, dividido en 2 mitades dentadas.
 */
const WaxSealHalfSVG = ({ side, brideInitial, groomInitial }) => {
  const uid = useId();
  const clipLeftId = `${uid}-clip-left`;
  const clipRightId = `${uid}-clip-right`;
  const waxGradId = `${uid}-wax-grad`;
  const wellGradId = `${uid}-well-grad`;
  const rimGradId = `${uid}-rim-grad`;

  const isLeft = side === 'left';

  return (
    <svg viewBox="0 0 100 100" className="wax-seal-svg" aria-hidden="true">
      <defs>
        <radialGradient id={waxGradId} cx="32%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#94243D" />
          <stop offset="45%" stopColor="#5B1322" />
          <stop offset="100%" stopColor="#320610" />
        </radialGradient>
        <linearGradient id={rimGradId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="rgba(255, 240, 234, 0.36)" />
          <stop offset="48%" stopColor="rgba(255, 240, 234, 0.04)" />
          <stop offset="100%" stopColor="rgba(20, 2, 7, 0.45)" />
        </linearGradient>
        <radialGradient id={wellGradId} cx="62%" cy="64%" r="72%">
          <stop offset="0%" stopColor="#721B2E" />
          <stop offset="68%" stopColor="#52101E" />
          <stop offset="100%" stopColor="#360711" />
        </radialGradient>
        <clipPath id={clipLeftId}>
          <path d="M 0,0 L 51,0 L 47,20 L 54,40 L 46,60 L 53,80 L 49,100 L 0,100 Z" />
        </clipPath>
        <clipPath id={clipRightId}>
          <path d="M 51,0 L 100,0 L 100,100 L 49,100 L 53,80 L 46,60 L 54,40 L 47,20 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${isLeft ? clipLeftId : clipRightId})`}>
        {/* Contorno ondulado orgánico de lacre fundido real */}
        <path
          d="M 50,5 C 60,4 69,9 77,13 C 86,18 92,26 94,37 C 96,47 96,57 91,67 C 87,77 80,86 70,91 C 60,96 48,96 38,93 C 28,91 18,86 12,77 C 6,68 4,56 6,44 C 7,33 13,22 21,15 C 30,8 40,6 50,5 Z"
          fill={`url(#${waxGradId})`}
          stroke="#2E050E"
          strokeWidth="1.2"
        />

        {/* Bisel 3D del reborde exterior de cera */}
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="4.2"
        />

        {/* Pozo estampado interior */}
        <circle
          cx="50"
          cy="50"
          r="29.5"
          fill={`url(#${wellGradId})`}
          stroke="rgba(25, 2, 8, 0.65)"
          strokeWidth="1.8"
        />

        {/* Filete interior fino en champagne */}
        <circle
          cx="50"
          cy="50"
          r="26"
          fill="none"
          stroke="rgba(239, 229, 216, 0.52)"
          strokeWidth="0.9"
        />

        {/* Brillos especulares de cera pulida */}
        <path
          d="M 19,35 C 24,18 39,11 58,12"
          fill="none"
          stroke="rgba(255, 245, 240, 0.42)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 65,86 C 77,81 84,71 86,58"
          fill="none"
          stroke="rgba(255, 240, 234, 0.2)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="27" cy="23" r="2.2" fill="rgba(255, 248, 244, 0.35)" />

        {/* Iniciales en bajo relieve champagne ("Y & J") */}
        <text
          x="50"
          y="49.5"
          textAnchor="middle"
          fill="rgba(22, 2, 6, 0.72)"
          fontSize="16.5"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.6"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>
        <text
          x="50"
          y="48.5"
          textAnchor="middle"
          fill="#EFE5D8"
          fontSize="16.5"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.6"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>

        {/* Pequeño ícono de anillo en bajo relieve champagne debajo */}
        <g transform="translate(50, 64)">
          <circle cx="0" cy="2" r="4.5" fill="none" stroke="#EFE5D8" strokeWidth="1.25" />
          <polygon points="0,-4.8 2.8,-2.6 0,-1.2 -2.8,-2.6" fill="#EFE5D8" />
        </g>
      </g>
    </svg>
  );
};

/**
 * Formateador seguro en calendario local para evitar desplazamientos por UTC.
 */
const formatCardEventDate = (dateStr, fallbackText) => {
  if (!dateStr || typeof dateStr !== 'string') return { dateText: fallbackText, timeText: '' };
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!match) return { dateText: fallbackText, timeText: '' };

  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dateObj = new Date(year, monthIdx, day);
  if (Number.isNaN(dateObj.getTime())) return { dateText: fallbackText, timeText: '' };

  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  return {
    dateText: `${days[dateObj.getDay()]} ${day} de ${months[monthIdx]}, ${year}`,
    timeText: match[4] && match[5] ? `${match[4]}:${match[5]} hs` : ''
  };
};

/**
 * WeddingEnvelopeIntro
 * Experiencia física de apertura de sobre nupcial con estética editorial de papelería fina.
 */
export const WeddingEnvelopeIntro = ({
  guestName = '',
  bride = 'Yanet',
  groom = 'Julián',
  civilInfo,
  partyInfo,
  audio,
  onEnvelopeOpened
}) => {
  const containerRef = useRef(null);
  const autoAnimRafRef = useRef(null);

  const [progressValue, setProgressValue] = useState(0);
  const [isOpenedTriggered, setIsOpenedTriggered] = useState(false);
  const [viewportMode, setViewportMode] = useState(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth <= 640) return 'mobile';
    if (window.innerHeight <= 740) return 'compact';
    return 'desktop';
  });

  useEffect(() => {
    const updateViewportMode = () => {
      if (window.innerWidth <= 640) setViewportMode('mobile');
      else if (window.innerHeight <= 740) setViewportMode('compact');
      else setViewportMode('desktop');
    };
    window.addEventListener('resize', updateViewportMode, { passive: true });
    return () => {
      window.removeEventListener('resize', updateViewportMode);
      if (autoAnimRafRef.current) cancelAnimationFrame(autoAnimRafRef.current);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setProgressValue(latest);
    if (audio?.handleScrollProgress) {
      audio.handleScrollProgress(latest);
    }
    if (latest >= 0.85 && !isOpenedTriggered) {
      setIsOpenedTriggered(true);
      if (onEnvelopeOpened) onEnvelopeOpened();
    }
  });

  // Parámetros responsivos para extracción sin pop de z-index y respiro limpio
  const metrics =
    viewportMode === 'mobile'
      ? {
          cardClosedScale: 0.48,
          cardEmergeY: -155,
          cardEmergeScale: 0.76,
          cardFinalY: -130,
          cardFinalScale: 0.90,
          envEmergeY: 68,
          envFinalY: 62
        }
      : viewportMode === 'compact'
      ? {
          cardClosedScale: 0.54,
          cardEmergeY: -175,
          cardEmergeScale: 0.82,
          cardFinalY: -148,
          cardFinalScale: 0.92,
          envEmergeY: 78,
          envFinalY: 70
        }
      : {
          cardClosedScale: 0.6,
          cardEmergeY: -195,
          cardEmergeScale: 0.86,
          cardFinalY: -164,
          cardFinalScale: 0.96,
          envEmergeY: 88,
          envFinalY: 78
        };

  // FASE 1 (0% a 25%): Tensión en los hilos cruzados y separación visible del sello Y & J
  const sealScale = useTransform(scrollYProgress, [0, 0.08], [1, 1.03]);

  const sealLeftX = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, -26, -26]);
  const sealLeftY = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, 8, 8]);
  const sealLeftRotate = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, -7, -7]);
  const sealHalfOpacity = useTransform(scrollYProgress, [0, 0.16, 0.25, 1], [1, 1, 0.98, 0.98]);

  const sealRightX = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, 26, 26]);
  const sealRightY = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, 9, 9]);
  const sealRightRotate = useTransform(scrollYProgress, [0, 0.08, 0.25, 1], [0, 0, 7, 7]);

  const threadTensionX = useTransform(scrollYProgress, [0, 0.09], [1, 1.025]);
  const threadLeftY = useTransform(scrollYProgress, [0, 0.09, 0.25, 1], [0, 0, 8, 8]);
  const threadLeftRotate = useTransform(scrollYProgress, [0, 0.09, 0.25, 1], [0, 0, 3, 3]);
  const threadRightY = useTransform(scrollYProgress, [0, 0.09, 0.25, 1], [0, 0, 8, 8]);
  const threadRightRotate = useTransform(scrollYProgress, [0, 0.09, 0.25, 1], [0, 0, -3, -3]);
  const threadOpacity = useTransform(scrollYProgress, [0, 0.16, 0.25, 1], [1, 1, 0.94, 0.94]);

  // El título superior se disuelve con suavidad ANTES de que la solapa abierta llegue a su altura
  const headerOpacity = useTransform(scrollYProgress, [0, 0.22, 0.36], [1, 1, 0]);
  const headerY = useTransform(scrollYProgress, [0.22, 0.36], [0, -24]);

  // FASE 2 (25% a 55%): Rotación 3D hacia atrás de la solapa baronial (180deg)
  const flapRotateX = useTransform(scrollYProgress, [0.24, 0.55], [0, 180]);
  const flapShadowOpacity = useTransform(scrollYProgress, [0.22, 0.42, 0.56], [0.44, 0.16, 0]);

  // FASE 3 (55% a 85%): Extracción elegante por el escote en V -> centrado nítido final
  const cardY = useTransform(
    scrollYProgress,
    [0, 0.52, 0.76, 0.88, 1],
    [4, 4, metrics.cardEmergeY, metrics.cardFinalY, metrics.cardFinalY]
  );
  const cardScale = useTransform(
    scrollYProgress,
    [0, 0.52, 0.76, 0.88, 1],
    [metrics.cardClosedScale, metrics.cardClosedScale, metrics.cardEmergeScale, metrics.cardFinalScale, metrics.cardFinalScale]
  );
  const cardOpacity = useTransform(scrollYProgress, [0, 0.25, 0.35, 1], [0, 0, 1, 1]);

  const envelopeY = useTransform(
    scrollYProgress,
    [0, 0.52, 0.76, 0.88, 1],
    [0, 0, metrics.envEmergeY, metrics.envFinalY, metrics.envFinalY]
  );
  const envelopeScale = useTransform(
    scrollYProgress,
    [0, 0.54, 0.88, 1],
    [1, 1, 0.92, 0.92]
  );
  const envelopeOpacity = useTransform(
    scrollYProgress,
    [0, 0.56, 0.88, 1],
    [1, 1, 0.98, 0.98]
  );
  const envelopeFilter = useTransform(scrollYProgress, (v) => {
    if (v <= 0.56) return 'none';
    const px = Math.min(1.0, ((v - 0.56) / 0.32) * 1.0);
    return `blur(${px.toFixed(2)}px)`;
  });

  // FASE 4 (85% a 100%): Desvanecer prompt antes del descenso del sobre y mostrar CTA final
  const promptOpacity = useTransform(scrollYProgress, [0, 0.46, 0.58], [1, 1, 0]);
  const continueOpacity = useTransform(scrollYProgress, [0.84, 0.96], [0, 1]);

  const handleOpenWithClick = () => {
    if (audio?.unlockAudio) audio.unlockAudio();

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const startY = window.scrollY || window.pageYOffset;
    const scrollableDist = Math.max(0, rect.height - window.innerHeight);
    const targetY = Math.round(startY + rect.top + scrollableDist * 0.94);

    if (targetY <= startY + 4) {
      if (audio?.playCrackSound) audio.playCrackSound();
      if (audio?.playSlideSound) audio.playSlideSound();
      if (audio?.startMusic) audio.startMusic();
      return;
    }

    if (autoAnimRafRef.current) cancelAnimationFrame(autoAnimRafRef.current);

    const duration = 2400;
    const startTime = performance.now();
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = easeInOutCubic(t);
      window.scrollTo({
        top: startY + (targetY - startY) * eased,
        behavior: 'instant'
      });
      if (t < 1) {
        autoAnimRafRef.current = requestAnimationFrame(step);
      } else {
        autoAnimRafRef.current = null;
      }
    };

    autoAnimRafRef.current = requestAnimationFrame(step);
  };

  // Textos sincronizados con panel admin y URL
  const brideInitial = (bride || 'Y').trim().charAt(0).toUpperCase();
  const groomInitial = (groom || 'J').trim().charAt(0).toUpperCase();
  const recipientText = guestName?.trim()
    ? `Para: ${guestName.trim()}`
    : 'Para: Familia Rouse';

  const civilParsed = formatCardEventDate(civilInfo?.date, 'Viernes 8 de Octubre, 2027');
  const partyParsed = formatCardEventDate(partyInfo?.date, 'Sábado 9 de Octubre, 2027');
  const civilLabel = civilInfo?.title || 'Ceremonia Civil';
  const partyLabel = `Fiesta (${partyParsed.timeText || partyInfo?.time || '21:00 hs'})`;
  const venueLabel = partyInfo?.venue && !partyInfo.venue.includes('Palacio San Souci')
    ? partyInfo.venue
    : 'Ituzaingó · Buenos Aires';

  const flapZIndex = progressValue >= 0.39 ? 3 : 18;
  const cardZIndex = progressValue >= 0.76 ? 30 : 6;
  const isSealBroken = progressValue >= 0.24;

  const uid = useId();

  return (
    <section
      ref={containerRef}
      id="sobre-nupcial"
      className="envelope-scroll-track"
      aria-label="Apertura interactiva de invitación de boda"
    >
      <div className="envelope-sticky-stage">
        <div className="cotton-fiber-overlay" aria-hidden="true" />

        {/* ENCABEZADO SUPERIOR */}
        <motion.header
          className="envelope-top-header"
          style={{ opacity: headerOpacity, y: headerY }}
        >
          <span className="envelope-kicker">CORREO NUPCIAL PRIVADO · CIVIL &amp; FIESTA 2027</span>
          <h1 className="envelope-couple-title">
            {bride} &amp; {groom}
          </h1>
        </motion.header>

        {/* ESCENARIO CENTRAL: 5 PLANOS HERMANOS INDEPENDIENTES */}
        <div className="envelope-3d-stage">
          <motion.div
            className="envelope-drop-settle"
            initial={{ opacity: 0, y: -26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* PLANO 1: PARED TRASERA BORDÓ PROFUNDO + SOMBRA DE MESA */}
            <motion.div
              className="envelope-sync-layer envelope-layer-back"
              style={{
                y: envelopeY,
                scale: envelopeScale,
                opacity: envelopeOpacity,
                filter: envelopeFilter
              }}
            >
              <div className="envelope-cast-shadow" />
              <div className="envelope-back-wall">
                <div className="envelope-inner-lining-wall" />
                <div className="cardstock-tooth" />
              </div>
            </motion.div>

            {/* PLANO 2: SOLAPA SUPERIOR 3D PUNTIAGUDA BARONIAL + ESTAMPILLA */}
            <motion.div
              className="envelope-sync-layer envelope-layer-flap"
              style={{
                y: envelopeY,
                scale: envelopeScale,
                opacity: envelopeOpacity,
                filter: envelopeFilter,
                zIndex: flapZIndex
              }}
            >
              <motion.div
                className="flap-cast-shadow-on-pocket"
                style={{ opacity: flapShadowOpacity }}
              />

              <motion.div
                className="flap-pivot-3d"
                style={{ rotateX: flapRotateX }}
              >
                {/* Cara delantera de la solapa */}
                <div className="flap-face flap-front-face">
                  <svg viewBox="0 0 500 196" preserveAspectRatio="none" className="flap-svg" aria-hidden="true">
                    <defs>
                      <linearGradient id={`${uid}-flap-front`} x1="0%" y1="0%" x2="10%" y2="100%">
                        <stop offset="0%" stopColor="#691728" />
                        <stop offset="55%" stopColor="#5B1322" />
                        <stop offset="100%" stopColor="#460C18" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0,0 L 500,0 L 500,18 L 266,180 Q 250,194 234,180 L 0,18 Z"
                      fill={`url(#${uid}-flap-front)`}
                    />
                    <path
                      d="M 1,18 L 234,179 Q 250,193 266,179 L 499,18"
                      fill="none"
                      stroke="rgba(239, 229, 216, 0.22)"
                      strokeWidth="1.2"
                    />
                  </svg>
                  <div className="cardstock-tooth" />

                  <div className="flap-postage-cluster">
                    <div className="postmark-ink-wrap">
                      <PostmarkSVG />
                    </div>
                    <div className="stamp-perforated-svg-wrap">
                      <PostageStampSVG />
                    </div>
                  </div>
                </div>

                {/* Cara interior de la solapa (solapa abierta en bordó profundo con relieve fino y textura) */}
                <div className="flap-face flap-back-face">
                  <svg viewBox="0 0 500 196" preserveAspectRatio="none" className="flap-svg" aria-hidden="true">
                    <defs>
                      <linearGradient id={`${uid}-flap-back-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#460C18" />
                        <stop offset="45%" stopColor="#5B1322" />
                        <stop offset="100%" stopColor="#691728" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0,0 L 500,0 L 500,18 L 266,180 Q 250,194 234,180 L 0,18 Z"
                      fill={`url(#${uid}-flap-back-grad)`}
                    />
                    <path
                      d="M 6,14 L 234,177 Q 250,190 266,177 L 494,14"
                      fill="none"
                      stroke="rgba(239, 229, 216, 0.22)"
                      strokeWidth="1.1"
                    />
                  </svg>
                  <div className="cardstock-tooth" />
                </div>
              </motion.div>
            </motion.div>

            {/* PLANO 3: TARJETA VERTICAL INTERNA (ALGODÓN CHAMPAGNE + RAMAS EN LAS 4 ESQUINAS) */}
            <motion.div
              className={`invitation-card-layer ${progressValue >= 0.76 ? 'is-front' : ''}`}
              style={{
                y: cardY,
                scale: cardScale,
                opacity: cardOpacity,
                zIndex: cardZIndex
              }}
            >
              <div className="invitation-paper-sheet">
                <div className="card-cotton-grain" />
                <div className="card-outer-border">
                  <div className="card-inner-border">
                    {/* Ramas botánicas minimalistas en las 4 esquinas (bordó & terracota alternados) */}
                    <OliveEucalyptusBranch className="card-botanical top-left" strokeColor="#5B1322" />
                    <OliveEucalyptusBranch className="card-botanical top-right" strokeColor="#B86B58" flipX />
                    <OliveEucalyptusBranch className="card-botanical bottom-left" strokeColor="#B86B58" flipY />
                    <OliveEucalyptusBranch className="card-botanical bottom-right" strokeColor="#5B1322" flipX flipY />

                    <div className="card-editorial-body">
                      <span className="card-letterpress-kicker">NOS CASAMOS</span>

                      <h2 className="card-letterpress-names">
                        {bride} &amp; {groom}
                      </h2>

                      <p className="card-letterpress-motto">Love never fails</p>

                      <div className="card-terracotta-rule" />

                      <div className="card-events-block">
                        <p className="card-event-line">
                          {civilParsed.dateText} — {civilLabel}
                        </p>
                        <p className="card-event-line">
                          {partyParsed.dateText} — {partyLabel}
                        </p>
                        <p className="card-location-line">{venueLabel}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* PLANO 4: BOLSILLO EN ESCOTE V + HILOS CRUZADOS + ETIQUETA */}
            <motion.div
              className="envelope-sync-layer envelope-layer-pocket"
              style={{
                y: envelopeY,
                scale: envelopeScale,
                opacity: envelopeOpacity,
                filter: envelopeFilter
              }}
            >
              <svg viewBox="0 0 500 325" preserveAspectRatio="none" className="pocket-svg" aria-hidden="true">
                <defs>
                  <linearGradient id={`${uid}-pocket-base`} x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#651627" />
                    <stop offset="55%" stopColor="#5B1322" />
                    <stop offset="100%" stopColor="#460B18" />
                  </linearGradient>
                  <linearGradient id={`${uid}-wing-shade-l`} x1="0%" y1="0%" x2="100%" y2="40%">
                    <stop offset="0%" stopColor="#681829" />
                    <stop offset="100%" stopColor="#51101E" />
                  </linearGradient>
                  <linearGradient id={`${uid}-wing-shade-r`} x1="100%" y1="0%" x2="0%" y2="40%">
                    <stop offset="0%" stopColor="#681829" />
                    <stop offset="100%" stopColor="#51101E" />
                  </linearGradient>
                  <filter id={`${uid}-v-shadow`} x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="-2" stdDeviation="4" floodColor="#1E0207" floodOpacity="0.42" />
                  </filter>
                </defs>

                {/* Cuerpo frontal completo con escote en V profunda */}
                <path
                  d="M 0,0 L 250,184 L 500,0 L 500,325 L 0,325 Z"
                  fill={`url(#${uid}-pocket-base)`}
                  filter={`url(#${uid}-v-shadow)`}
                />

                {/* Pliegues laterales sutiles desde los vértices inferiores hacia el centro V */}
                <polygon
                  points="0,0 250,184 0,325"
                  fill={`url(#${uid}-wing-shade-l)`}
                  opacity="0.72"
                />
                <polygon
                  points="500,0 250,184 500,325"
                  fill={`url(#${uid}-wing-shade-r)`}
                  opacity="0.72"
                />

                {/* Costura diagonal tenue en las líneas del pliegue inferior */}
                <line x1="0" y1="325" x2="250" y2="184" stroke="rgba(26, 2, 7, 0.42)" strokeWidth="1.2" />
                <line x1="500" y1="325" x2="250" y2="184" stroke="rgba(26, 2, 7, 0.42)" strokeWidth="1.2" />

                {/* Filete sutil de relieve superior a lo largo del escote en V */}
                <path
                  d="M 1,1 L 250,184 L 499,1"
                  fill="none"
                  stroke="rgba(239, 229, 216, 0.22)"
                  strokeWidth="1.15"
                />

                {/* Hojas botánicas orgánicas asomando con sutileza detrás del corte del sobre */}
                <g opacity="0.85">
                  <path d="M 68,142 C 48,126 38,98 28,82 C 42,86 56,102 68,120" stroke="#B86B58" strokeWidth="1.1" fill="#F6EFE6" fillOpacity="0.65" />
                  <path d="M 54,130 C 64,116 80,108 94,112 C 86,122 74,128 54,130" stroke="#5B1322" strokeWidth="1.1" fill="#F6EFE6" fillOpacity="0.65" />
                  <path d="M 432,142 C 452,126 462,98 472,82 C 458,86 444,102 432,120" stroke="#5B1322" strokeWidth="1.1" fill="#F6EFE6" fillOpacity="0.65" />
                  <path d="M 446,130 C 436,116 420,108 406,112 C 414,122 426,128 446,130" stroke="#B86B58" strokeWidth="1.1" fill="#F6EFE6" fillOpacity="0.65" />
                </g>
              </svg>
              <div className="cardstock-tooth" />

              {/* Hilos finos cruzándose en suave X detrás del sello de lacre */}
              <motion.div
                className="envelope-threads-row"
                style={{ scaleX: threadTensionX }}
              >
                <motion.div
                  className="thread-half left"
                  style={{
                    y: threadLeftY,
                    rotate: threadLeftRotate,
                    opacity: threadOpacity
                  }}
                >
                  <svg viewBox="0 0 250 92" preserveAspectRatio="none" className="thread-half-svg" aria-hidden="true">
                    <defs>
                      <filter id={`${uid}-tl-sh`} x="-10%" y="-30%" width="120%" height="160%">
                        <feDropShadow dx="0" dy="1.8" stdDeviation="1.2" floodColor="#1E0207" floodOpacity="0.55" />
                      </filter>
                    </defs>
                    <line
                      x1="-4" y1="22" x2="250" y2="46"
                      stroke="#B86B58" strokeWidth="2.1"
                      filter={`url(#${uid}-tl-sh)`}
                    />
                    <line
                      x1="-4" y1="70" x2="250" y2="46"
                      stroke="#EFE5D8" strokeWidth="2.1"
                      filter={`url(#${uid}-tl-sh)`}
                    />
                  </svg>
                </motion.div>

                <motion.div
                  className="thread-half right"
                  style={{
                    y: threadRightY,
                    rotate: threadRightRotate,
                    opacity: threadOpacity
                  }}
                >
                  <svg viewBox="0 0 250 92" preserveAspectRatio="none" className="thread-half-svg" aria-hidden="true">
                    <defs>
                      <filter id={`${uid}-tr-sh`} x="-10%" y="-30%" width="120%" height="160%">
                        <feDropShadow dx="0" dy="1.8" stdDeviation="1.2" floodColor="#1E0207" floodOpacity="0.55" />
                      </filter>
                    </defs>
                    <line
                      x1="0" y1="46" x2="254" y2="22"
                      stroke="#B86B58" strokeWidth="2.1"
                      filter={`url(#${uid}-tr-sh)`}
                    />
                    <line
                      x1="0" y1="46" x2="254" y2="70"
                      stroke="#EFE5D8" strokeWidth="2.1"
                      filter={`url(#${uid}-tr-sh)`}
                    />
                  </svg>
                </motion.div>
              </motion.div>

              {/* Etiqueta rectangular en papel champagne con doble borde fino */}
              <div className="envelope-recipient-plate">
                <div className="recipient-plate-inner">
                  <span className="recipient-plate-text">{recipientText}</span>
                </div>
              </div>
            </motion.div>

            {/* PLANO 5: SELLO DE LACRE BORDÓ EN 2 MITADES DENTADAS */}
            <motion.div
              className={`wax-seal-anchor ${isSealBroken ? 'is-broken' : ''}`}
              style={{
                y: envelopeY,
                scale: sealScale
              }}
              onClick={handleOpenWithClick}
              role="button"
              tabIndex={isSealBroken ? -1 : 0}
              aria-label="Romper sello de lacre y abrir el sobre nupcial"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenWithClick();
                }
              }}
            >
              <motion.div
                className="wax-seal-half"
                style={{
                  x: sealLeftX,
                  y: sealLeftY,
                  rotate: sealLeftRotate,
                  opacity: sealHalfOpacity
                }}
              >
                <WaxSealHalfSVG side="left" brideInitial={brideInitial} groomInitial={groomInitial} />
              </motion.div>

              <motion.div
                className="wax-seal-half"
                style={{
                  x: sealRightX,
                  y: sealRightY,
                  rotate: sealRightRotate,
                  opacity: sealHalfOpacity
                }}
              >
                <WaxSealHalfSVG side="right" brideInitial={brideInitial} groomInitial={groomInitial} />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* CONTROLES INFERIORES */}
        <footer className="envelope-bottom-controls">
          {progressValue < 0.84 ? (
            <motion.div
              className="envelope-prompt-group"
              style={{
                opacity: promptOpacity,
                pointerEvents: progressValue >= 0.56 ? 'none' : 'auto'
              }}
            >
              <div className="envelope-scroll-hint">
                <span className="scroll-dot-pulse" aria-hidden="true" />
                <span>
                  {progressValue < 0.22
                    ? 'Desliza hacia abajo para abrir el sobre nupcial'
                    : 'Abriendo el sobre nupcial...'}
                </span>
              </div>

              <button
                type="button"
                className="btn-envelope-open"
                onClick={handleOpenWithClick}
              >
                <Mail size={15} />
                <span>Abrir con un Clic</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              className="envelope-ready-cta"
              style={{ opacity: continueOpacity }}
            >
              <a href="#nuestra-historia" className="btn-continue-story">
                <span>Continuar a Nuestra Historia</span>
                <ChevronDown size={16} />
              </a>
            </motion.div>
          )}
        </footer>
      </div>
    </section>
  );
};
