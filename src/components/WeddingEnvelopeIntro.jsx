import React, { useRef, useEffect, useState, useId } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useMotionValue,
  useSpring
} from 'framer-motion';
import { Mail, ChevronDown } from 'lucide-react';
import './WeddingEnvelopeIntro.css';

/**
 * Ramas botánicas delicadas de olivo en trazo fino (strokeWidth="1")
 * con tallo curvo fino y hojas lanceoladas delgadas con nervadura central.
 * Uso exclusivo dentro de la tarjeta interna (esquina superior izquierda en #5B1322
 * y esquina inferior derecha en #B86B58).
 */
const OliveEucalyptusBranch = ({
  className = '',
  strokeColor = '#5B1322',
  flipX = false,
  flipY = false
}) => (
  <svg
    viewBox="0 0 130 130"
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
    {/* Tallo principal fino curvado */}
    <path
      d="M 6,96 C 24,62 56,30 112,10"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinecap="round"
    />
    {/* Ramificación secundaria fina */}
    <path
      d="M 30,62 C 32,42 44,26 60,14"
      stroke={strokeColor}
      strokeWidth="0.85"
      strokeLinecap="round"
    />

    {/* Hojas lanceoladas delgadas con nervadura central */}
    <path
      d="M 14,82 C 8,70 9,58 16,52 C 19,61 18,72 14,82 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 14,81 Q 14,67 16,54" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 22,74 C 31,66 42,61 50,62 C 42,69 32,74 22,74 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 23,73 Q 36,68 48,63" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 32,52 C 26,41 28,29 35,23 C 38,32 36,43 32,52 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 32,51 Q 32,37 35,25" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 44,31 C 46,20 54,12 64,9 C 59,19 52,27 44,31 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 45,30 Q 53,20 62,11" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 49,44 C 49,32 55,22 65,17 C 63,27 57,37 49,44 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 50,43 Q 56,31 64,19" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 52,44 C 63,39 74,38 83,42 C 73,46 62,47 52,44 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 53,44 Q 67,42 81,42" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 76,27 C 80,16 89,9 99,7 C 94,16 86,23 76,27 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 77,26 Q 87,17 97,9" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 78,27 C 89,23 101,23 110,27 C 99,31 88,31 78,27 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 79,27 Q 94,26 108,27" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />

    <path
      d="M 99,16 C 107,9 117,6 125,7 C 118,13 109,17 99,16 Z"
      stroke={strokeColor}
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path d="M 100,16 Q 112,11 123,8" stroke={strokeColor} strokeWidth="0.6" opacity="0.72" />
  </svg>
);

/**
 * Estampilla postal blanca dentada con alianzas grabadas y detalle editorial.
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
              <circle cx={cx} cy="0" r="2.7" fill="black" />
              <circle cx={cx} cy="96" r="2.7" fill="black" />
            </React.Fragment>
          ))}
          {[10, 23, 36, 49, 62, 75, 88].map((cy) => (
            <React.Fragment key={`v-${cy}`}>
              <circle cx="0" cy={cy} r="2.7" fill="black" />
              <circle cx="80" cy={cy} r="2.7" fill="black" />
            </React.Fragment>
          ))}
        </mask>
      </defs>

      <rect x="0" y="0" width="80" height="96" rx="1" fill="#FCFBF9" mask={`url(#${maskId})`} />
      <rect x="6" y="6" width="68" height="84" fill="none" stroke="#5B1322" strokeWidth="0.95" />
      <rect x="9" y="9" width="62" height="78" fill="none" stroke="#B86B58" strokeWidth="0.65" />

      <circle cx="34.5" cy="42" r="7.6" fill="none" stroke="#B86B58" strokeWidth="1.4" />
      <circle cx="45.5" cy="42" r="7.6" fill="none" stroke="#5B1322" strokeWidth="1.4" />
      <path d="M 26,54 Q 40,60 54,54" fill="none" stroke="#B86B58" strokeWidth="0.85" />

      <text
        x="40"
        y="22"
        textAnchor="middle"
        fill="#5B1322"
        fontSize="5.2"
        fontWeight="700"
        letterSpacing="1.15"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        CORREO NUPCIAL
      </text>
      <text
        x="40"
        y="76"
        textAnchor="middle"
        fill="#B86B58"
        fontSize="11"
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
 * Matasellos circular superpuesto al borde izquierdo de la estampilla ("8 & 9 OCT · 2027").
 */
const PostmarkSVG = () => {
  const topArcId = useId();
  const botArcId = useId();
  return (
    <svg viewBox="0 0 90 90" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <path id={topArcId} d="M 14,45 A 31,31 0 1,1 76,45" />
        <path id={botArcId} d="M 13,47 A 32,32 0 0,0 77,47" />
      </defs>
      <circle cx="45" cy="45" r="39" fill="rgba(246, 239, 230, 0.08)" stroke="#EFE5D8" strokeWidth="1.15" opacity="0.92" />
      <circle cx="45" cy="45" r="24" fill="none" stroke="#EFE5D8" strokeWidth="0.8" strokeDasharray="2 1.8" opacity="0.82" />

      <text fill="#EFE5D8" fontSize="6.9" fontWeight="700" letterSpacing="1.25" fontFamily="Plus Jakarta Sans, sans-serif">
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          8 &amp; 9 OCT · 2027
        </textPath>
      </text>
      <text fill="#EFE5D8" fontSize="5.9" fontWeight="600" letterSpacing="1.05" fontFamily="Plus Jakarta Sans, sans-serif" opacity="0.9">
        <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
          BUENOS AIRES
        </textPath>
      </text>

      <path d="M 27 42 Q 36 39 45 42 T 63 42" stroke="#EFE5D8" strokeWidth="0.85" fill="none" opacity="0.82" />
      <path d="M 27 48 Q 36 45 45 48 T 63 48" stroke="#B86B58" strokeWidth="0.85" fill="none" opacity="0.95" />
    </svg>
  );
};

/**
 * Sello de lacre orgánico realista derramado en 3D:
 * contorno irregular ondulado, reborde grueso con sombra interna y brillo especular
 * (radialGradient #8A2237 -> #420B17), anillo interior hundido y monograma serif "Y & J"
 * más ícono de anillo en champagne #EFE5D8 nítido y legible.
 */
const WaxSealHalfSVG = ({ side, brideInitial, groomInitial }) => {
  const uid = useId();
  const clipLeftId = `${uid}-clip-left`;
  const clipRightId = `${uid}-clip-right`;
  const waxGradId = `${uid}-wax-grad`;
  const wellGradId = `${uid}-well-grad`;
  const rimBevelId = `${uid}-rim-bevel`;
  const innerShadowId = `${uid}-inner-shadow`;

  const isLeft = side === 'left';

  return (
    <svg viewBox="0 0 112 112" className="wax-seal-svg" aria-hidden="true">
      <defs>
        <radialGradient id={waxGradId} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#8A2237" />
          <stop offset="48%" stopColor="#5B1322" />
          <stop offset="100%" stopColor="#420B17" />
        </radialGradient>
        <linearGradient id={rimBevelId} x1="12%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="rgba(255, 244, 238, 0.44)" />
          <stop offset="45%" stopColor="rgba(255, 240, 234, 0.05)" />
          <stop offset="100%" stopColor="rgba(24, 3, 8, 0.62)" />
        </linearGradient>
        <radialGradient id={wellGradId} cx="64%" cy="66%" r="74%">
          <stop offset="0%" stopColor="#771C30" />
          <stop offset="65%" stopColor="#53101F" />
          <stop offset="100%" stopColor="#380813" />
        </radialGradient>
        <filter id={innerShadowId} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.4" floodColor="#1E0207" floodOpacity="0.65" />
        </filter>
        <clipPath id={clipLeftId}>
          <path d="M 0,0 L 57,0 L 53,22 L 60,44 L 52,66 L 59,88 L 55,112 L 0,112 Z" />
        </clipPath>
        <clipPath id={clipRightId}>
          <path d="M 57,0 L 112,0 L 112,112 L 55,112 L 59,88 L 52,66 L 60,44 L 53,22 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${isLeft ? clipLeftId : clipRightId})`}>
        {/* Contorno orgánico irregular de cera derramada (no circular plano) */}
        <path
          d="M 56,6 C 65,4 74,9 82,12 C 91,15 99,22 102,32 C 105,40 109,48 106,58 C 104,67 104,76 97,85 C 90,93 82,99 71,102 C 62,105 53,108 43,104 C 33,101 22,99 16,89 C 10,80 5,71 7,59 C 8,49 4,39 10,29 C 16,19 25,12 36,9 C 43,7 49,7 56,6 Z"
          fill={`url(#${waxGradId})`}
          stroke="#310610"
          strokeWidth="1.4"
        />

        {/* Borde exterior grueso de cera acumulada con relieve y sombra interna */}
        <path
          d="M 56,12 C 64,11 72,15 79,18 C 87,21 93,27 96,36 C 98,43 101,50 99,58 C 97,66 96,74 90,81 C 84,88 77,93 68,96 C 60,98 52,100 44,97 C 35,95 26,92 21,84 C 16,76 12,68 13,58 C 14,49 12,41 17,32 C 22,23 29,18 39,15 C 45,13 50,13 56,12 Z"
          fill="none"
          stroke={`url(#${rimBevelId})`}
          strokeWidth="5.2"
        />

        {/* Anillo interior hundido por el cuño */}
        <circle
          cx="56"
          cy="56"
          r="33.5"
          fill={`url(#${wellGradId})`}
          stroke="rgba(26, 3, 8, 0.78)"
          strokeWidth="2.2"
          filter={`url(#${innerShadowId})`}
        />

        {/* Luz rasante inferior en el borde del pozo hundido */}
        <path
          d="M 33,79 A 33.5,33.5 0 0,0 81,34"
          fill="none"
          stroke="rgba(246, 239, 230, 0.24)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Filete interior fino grabado en champagne */}
        <circle
          cx="56"
          cy="56"
          r="29.5"
          fill="none"
          stroke="rgba(239, 229, 216, 0.58)"
          strokeWidth="0.9"
        />

        {/* Brillos especulares orgánicos de cera */}
        <path
          d="M 21,39 C 26,22 42,14 62,15"
          fill="none"
          stroke="rgba(255, 246, 240, 0.42)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 73,95 C 85,90 94,79 96,65"
          fill="none"
          stroke="rgba(255, 242, 236, 0.2)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="30" cy="25" r="2" fill="rgba(255, 248, 244, 0.34)" />

        {/* Monograma serif "Y & J" en champagne #EFE5D8 con micro-sombra de bajorrelieve */}
        <text
          x="56"
          y="55.4"
          textAnchor="middle"
          fill="rgba(24, 2, 7, 0.78)"
          fontSize="18.5"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.7"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>
        <text
          x="56"
          y="54.2"
          textAnchor="middle"
          fill="#EFE5D8"
          fontSize="18.5"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.7"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>

        {/* Pequeño ícono de anillo nupcial nítido en champagne debajo */}
        <g transform="translate(56, 71.5)">
          <circle cx="0" cy="2.3" r="4.8" fill="none" stroke="rgba(24, 2, 7, 0.72)" strokeWidth="1.4" />
          <circle cx="0" cy="1.8" r="4.8" fill="none" stroke="#EFE5D8" strokeWidth="1.3" />
          <polygon points="0,-5.4 3.1,-3.0 0,-1.4 -3.1,-3.0" fill="#EFE5D8" />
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
  const idle3dRafRef = useRef(null);
  const isPointerActiveRef = useRef(false);
  const progressRef = useRef(0);

  const [progressValue, setProgressValue] = useState(0);
  const [isOpenedTriggered, setIsOpenedTriggered] = useState(false);

  // Motor 3D interactivo (tilt espacial con física de resorte + luz direccional + sombra dinámica)
  const rawCardRotX = useMotionValue(4);
  const rawCardRotY = useMotionValue(-5);
  const rawSheenX = useMotionValue(34);
  const rawSheenY = useMotionValue(24);

  const springConfig = { stiffness: 130, damping: 20, mass: 0.75 };
  const smoothCardRotX = useSpring(rawCardRotX, springConfig);
  const smoothCardRotY = useSpring(rawCardRotY, springConfig);
  const smoothSheenX = useSpring(rawSheenX, { stiffness: 110, damping: 24 });
  const smoothSheenY = useSpring(rawSheenY, { stiffness: 110, damping: 24 });

  // Sombra proyectada dinámica que se desplaza en sentido opuesto a la inclinación 3D
  const cardShadowX = useTransform(smoothCardRotY, [-14, 14], [22, -22]);
  const cardShadowY = useTransform(smoothCardRotX, [-12, 12], [-14, 24]);

  // Reflejo de luz cálida deslizándose sobre la textura del papel algodón
  const cardSheenBg = useTransform(
    [smoothSheenX, smoothSheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(255, 255, 255, 0.56) 0%, rgba(255, 250, 243, 0.18) 38%, transparent 72%)`
  );

  // Inclinación 3D sutil coherente en el sobre para sensación táctil unificada
  const envTiltX = useTransform(smoothCardRotX, (v) => v * 0.42);
  const envTiltY = useTransform(smoothCardRotY, (v) => v * 0.42);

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

    // Respiración 3D orgánica cuando el usuario no mueve el cursor (evidencia la profundidad y espesor 3D)
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      const startTs = performance.now();
      const tickIdle3D = (now) => {
        if (!isPointerActiveRef.current) {
          const t = (now - startTs) * 0.0011;
          const isOpen = progressRef.current >= 0.72;
          const ampY = isOpen ? 6.2 : 3.2;
          const ampX = isOpen ? 3.8 : 2.0;
          const baseTiltX = isOpen ? 3.4 : 2.2;

          const ry = Math.sin(t) * ampY;
          const rx = baseTiltX + Math.cos(t * 0.85) * ampX;
          rawCardRotY.set(ry);
          rawCardRotX.set(rx);
          rawSheenX.set(50 + Math.sin(t) * 28);
          rawSheenY.set(34 + Math.cos(t * 0.85) * 18);
        }
        idle3dRafRef.current = requestAnimationFrame(tickIdle3D);
      };
      idle3dRafRef.current = requestAnimationFrame(tickIdle3D);
    }

    return () => {
      window.removeEventListener('resize', updateViewportMode);
      if (autoAnimRafRef.current) cancelAnimationFrame(autoAnimRafRef.current);
      if (idle3dRafRef.current) cancelAnimationFrame(idle3dRafRef.current);
    };
  }, [rawCardRotX, rawCardRotY, rawSheenX, rawSheenY]);

  const handleStagePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    isPointerActiveRef.current = true;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 a 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 a 1
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));

    rawCardRotY.set(clampedX * 13);
    rawCardRotX.set(-clampedY * 11);
    rawSheenX.set(50 + clampedX * 38);
    rawSheenY.set(50 + clampedY * 38);
  };

  const handleStagePointerLeave = () => {
    isPointerActiveRef.current = false;
  };

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    progressRef.current = latest;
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

  // FASE 3 (55% a 85%): Extracción elegante por el escote en V -> centrado nítido final en 3D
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
  const cardScrollRotateX = useTransform(scrollYProgress, [0, 0.52, 0.74, 0.88, 1], [0, 0, -9, 0, 0]);
  const cardExtraTiltX = useTransform([smoothCardRotX, scrollYProgress], ([rx, p]) => {
    if (p <= 0.68) return 0;
    const blend = Math.min(1, (p - 0.68) / 0.16);
    return rx * 0.62 * blend;
  });
  const cardExtraTiltY = useTransform([smoothCardRotY, scrollYProgress], ([ry, p]) => {
    if (p <= 0.68) return 0;
    const blend = Math.min(1, (p - 0.68) / 0.16);
    return ry * 0.62 * blend;
  });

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
  const flapClipId = `${uid}-baronial-flap-clip`;

  return (
    <section
      ref={containerRef}
      id="sobre-nupcial"
      className="envelope-scroll-track paper-cotton-champagne"
      aria-label="Apertura interactiva de invitación de boda"
    >
      {/* Definición SVG oculta de clipPath proporcional para la solapa baronial */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <clipPath id={flapClipId} clipPathUnits="objectBoundingBox">
            <path d="M 0,0 L 1,0 L 1,0.092 L 0.532,0.918 Q 0.5,0.99 0.468,0.918 L 0,0.092 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        className="envelope-sticky-stage paper-cotton-champagne"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
      >
        {/* ENCABEZADO SUPERIOR */}
        <motion.header
          className="envelope-top-header"
          style={{ opacity: headerOpacity, y: headerY }}
        >
          <span className="envelope-kicker">CORREO NUPCIAL PRIVADO · CIVIL &amp; FIESTA 2027</span>
          <h1 className="envelope-couple-title letterpress-burgundy">
            {bride} &amp; {groom}
          </h1>
        </motion.header>

        {/* ESCENARIO CENTRAL: 5 PLANOS HERMANOS INDEPENDIENTES EN ESPACIO 3D */}
        <div className="envelope-3d-stage">
          <motion.div
            className="envelope-drop-settle"
            initial={{ opacity: 0, y: -26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            style={{
              rotateX: envTiltX,
              rotateY: envTiltY
            }}
          >
            {/* PLANO 1: PARED TRASERA CARTULINA BORDÓ MATE + SOMBRA DE MESA */}
            <motion.div
              className="envelope-sync-layer envelope-layer-back"
              style={{
                y: envelopeY,
                scale: envelopeScale,
                opacity: envelopeOpacity,
                filter: envelopeFilter
              }}
            >
              <div className="envelope-back-wall cardstock-burgundy">
                <div className="envelope-inner-lining-wall" />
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
                {/* Cara delantera limpia de la solapa en cartulina bordó mate */}
                <div className="flap-face flap-front-face">
                  <div
                    className="flap-textured-surface envelope-flap-burgundy"
                    style={{
                      clipPath: `url(#${flapClipId})`,
                      WebkitClipPath: `url(#${flapClipId})`
                    }}
                  />
                  <svg viewBox="0 0 500 196" preserveAspectRatio="none" className="flap-edge-svg" aria-hidden="true">
                    <path
                      d="M 1,18 L 234,179 Q 250,193 266,179 L 499,18"
                      fill="none"
                      stroke="rgba(246, 239, 230, 0.18)"
                      strokeWidth="1.1"
                    />
                  </svg>

                  <div className="flap-postage-cluster">
                    <div className="postmark-ink-wrap">
                      <PostmarkSVG />
                    </div>
                    <div className="stamp-perforated-svg-wrap">
                      <PostageStampSVG />
                    </div>
                  </div>
                </div>

                {/* Cara interior de la solapa abierta (textura bordó mate limpia) */}
                <div className="flap-face flap-back-face">
                  <div
                    className="flap-textured-surface envelope-flap-burgundy"
                    style={{
                      clipPath: `url(#${flapClipId})`,
                      WebkitClipPath: `url(#${flapClipId})`
                    }}
                  />
                  <svg viewBox="0 0 500 196" preserveAspectRatio="none" className="flap-edge-svg" aria-hidden="true">
                    <path
                      d="M 6,16 L 234,178 Q 250,191 266,178 L 494,16"
                      fill="none"
                      stroke="rgba(246, 239, 230, 0.16)"
                      strokeWidth="1"
                    />
                  </svg>
                </div>
              </motion.div>
            </motion.div>

            {/* PLANO 3: TARJETA VERTICAL INTERNA 3D EN PAPEL ALGODÓN 600G CON CAPAS DE PROFUNDIDAD */}
            <motion.div
              className={`invitation-card-layer ${progressValue >= 0.76 ? 'is-front' : ''}`}
              style={{
                y: cardY,
                scale: cardScale,
                opacity: cardOpacity,
                rotateX: cardScrollRotateX,
                zIndex: cardZIndex
              }}
            >
              <motion.div
                className="card-3d-tilt-rig"
                style={{
                  rotateX: cardExtraTiltX,
                  rotateY: cardExtraTiltY
                }}
              >
                {/* Sombra ambiental 3D dinámica que se desplaza en sentido opuesto a la inclinación */}
                <motion.div
                  className="card-3d-floating-shadow"
                  style={{ x: cardShadowX, y: cardShadowY, z: -26 }}
                  aria-hidden="true"
                />

                {/* Espesor físico 3D del papel algodón de alto gramaje (cantos apilados) */}
                <div className="card-3d-slab card-3d-slab-4" aria-hidden="true" />
                <div className="card-3d-slab card-3d-slab-3" aria-hidden="true" />
                <div className="card-3d-slab card-3d-slab-2" aria-hidden="true" />
                <div className="card-3d-slab card-3d-slab-1" aria-hidden="true" />

                {/* Cara frontal principal de papel algodón con brillo de luz 3D direccional */}
                <div className="invitation-paper-sheet card-cotton-elevated">
                  <motion.div
                    className="card-3d-light-sheen"
                    style={{ backgroundImage: cardSheenBg }}
                    aria-hidden="true"
                  />

                  <div className="card-outer-border">
                    <div className="card-inner-border">
                      {/* Ilustraciones botánicas finas elevadas en 3D con sombra proyectada sobre el papel */}
                      <div className="card-botanical-3d top-left" aria-hidden="true">
                        <OliveEucalyptusBranch className="card-botanical-svg" strokeColor="#5B1322" />
                      </div>
                      <div className="card-botanical-3d bottom-right" aria-hidden="true">
                        <OliveEucalyptusBranch className="card-botanical-svg" strokeColor="#B86B58" flipX flipY />
                      </div>

                      <div className="card-editorial-body">
                        <span className="card-letterpress-kicker">NOS CASAMOS</span>

                        <h2 className="card-letterpress-names letterpress-burgundy">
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
            </motion.div>

            {/* PLANO 4: BOLSILLO EN ESCOTE V LIMPIO EN CARTULINA BORDÓ + HILOS ULTRA FINOS + ETIQUETA */}
            <motion.div
              className="envelope-sync-layer envelope-layer-pocket"
              style={{
                y: envelopeY,
                scale: envelopeScale,
                opacity: envelopeOpacity,
                filter: envelopeFilter
              }}
            >
              {/* Cuerpo del sobre y solapas plegadas con textura real de cartulina mate (sin vectores flotantes) */}
              <div className="pocket-cardstock-shell">
                <div className="pocket-v-body cardstock-burgundy" />
                <div className="pocket-wing-left envelope-flap-burgundy" />
                <div className="pocket-wing-right envelope-flap-burgundy" />
                <div className="pocket-bottom-fold envelope-flap-burgundy" />
                <svg viewBox="0 0 500 325" preserveAspectRatio="none" className="pocket-creases-svg" aria-hidden="true">
                  {/* Líneas de pliegue reales y filete de luz en el borde en V */}
                  <line x1="0" y1="325" x2="250" y2="184" stroke="rgba(22, 3, 7, 0.45)" strokeWidth="1.1" />
                  <line x1="500" y1="325" x2="250" y2="184" stroke="rgba(22, 3, 7, 0.45)" strokeWidth="1.1" />
                  <path
                    d="M 1,1 L 250,184 L 499,1"
                    fill="none"
                    stroke="rgba(246, 239, 230, 0.16)"
                    strokeWidth="1.05"
                  />
                </svg>
              </div>

              {/* Hilos cruzados ultra finos (1.5px, sin sombras negras pesadas): champagne #E8DCCB y terracota #B86B58 */}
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
                    <line
                      x1="-2" y1="24" x2="250" y2="46"
                      stroke="#B86B58"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1="-2" y1="68" x2="250" y2="46"
                      stroke="#E8DCCB"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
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
                    <line
                      x1="0" y1="46" x2="252" y2="24"
                      stroke="#B86B58"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1="0" y1="46" x2="252" y2="68"
                      stroke="#E8DCCB"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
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
