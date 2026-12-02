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
 * Matasellos circular con textura sutil de tinta estampada real ("8 & 9 OCT · 2027").
 */
const PostmarkSVG = () => {
  const uid = useId();
  const topArcId = `${uid}-top-arc`;
  const botArcId = `${uid}-bot-arc`;
  const inkId = `${uid}-ink-rough`;
  return (
    <svg viewBox="0 0 90 90" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <defs>
        <path id={topArcId} d="M 14,45 A 31,31 0 1,1 76,45" />
        <path id={botArcId} d="M 13,47 A 32,32 0 0,0 77,47" />
        <filter id={inkId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="inkNoise" />
          <feDisplacementMap in="SourceGraphic" in2="inkNoise" scale="0.7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter={`url(#${inkId})`} opacity="0.88">
        <circle cx="45" cy="45" r="39" fill="rgba(246, 239, 230, 0.05)" stroke="#EFE5D8" strokeWidth="1.15" strokeDasharray="68 2 45 1.5 90 2" />
        <circle cx="45" cy="45" r="24" fill="none" stroke="#EFE5D8" strokeWidth="0.8" strokeDasharray="2.2 1.8" opacity="0.8" />

        <text fill="#EFE5D8" fontSize="6.9" fontWeight="700" letterSpacing="1.25" fontFamily="Plus Jakarta Sans, sans-serif">
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            8 &amp; 9 OCT · 2027
          </textPath>
        </text>
        <text fill="#EFE5D8" fontSize="5.9" fontWeight="600" letterSpacing="1.05" fontFamily="Plus Jakarta Sans, sans-serif" opacity="0.88">
          <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
            BUENOS AIRES
          </textPath>
        </text>

        <path d="M 27 42 Q 36 39 45 42 T 63 42" stroke="#EFE5D8" strokeWidth="0.85" fill="none" opacity="0.8" />
        <path d="M 27 48 Q 36 45 45 48 T 63 48" stroke="#B86B58" strokeWidth="0.85" fill="none" opacity="0.92" />
      </g>
    </svg>
  );
};

/**
 * Sello de lacre hiperrealista de cera fundida:
 * labio exterior grueso y abultado con brillo especular húmedo/satinado,
 * efecto subsurface scattering rubí en el pozo interior hundido, micro-textura orgánica de cera
 * y monograma "Y & J" + anillo en champagne #EFE5D8 fundidos a presión.
 */
const WaxSealHalfSVG = ({ side, brideInitial, groomInitial }) => {
  const uid = useId();
  const clipLeftId = `${uid}-clip-left`;
  const clipRightId = `${uid}-clip-right`;
  const waxGradId = `${uid}-wax-grad`;
  const wellGradId = `${uid}-well-grad`;
  const rimLightId = `${uid}-rim-light`;
  const rimShadeId = `${uid}-rim-shade`;
  const glossId = `${uid}-gloss`;
  const wellShadowId = `${uid}-well-shadow`;

  const isLeft = side === 'left';

  return (
    <svg viewBox="0 0 116 116" className="wax-seal-svg" aria-hidden="true">
      <defs>
        {/* Base de cera con luz de estudio desde arriba a la izquierda y sombra profunda abajo a la derecha */}
        <radialGradient id={waxGradId} cx="30%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#9A263E" />
          <stop offset="36%" stopColor="#6D1629" />
          <stop offset="72%" stopColor="#4F0E1C" />
          <stop offset="100%" stopColor="#2B040D" />
        </radialGradient>

        {/* Subsurface scattering rubí cálido en el centro hundido del sello */}
        <radialGradient id={wellGradId} cx="62%" cy="64%" r="72%">
          <stop offset="0%" stopColor="#861E34" />
          <stop offset="52%" stopColor="#5D1222" />
          <stop offset="86%" stopColor="#3C0813" />
          <stop offset="100%" stopColor="#27030B" />
        </radialGradient>

        {/* Relieve iluminado del labio abultado de cera */}
        <linearGradient id={rimLightId} x1="12%" y1="8%" x2="86%" y2="88%">
          <stop offset="0%" stopColor="rgba(255, 232, 234, 0.62)" />
          <stop offset="28%" stopColor="rgba(244, 184, 192, 0.24)" />
          <stop offset="56%" stopColor="rgba(91, 19, 34, 0.04)" />
          <stop offset="100%" stopColor="rgba(20, 2, 6, 0.72)" />
        </linearGradient>

        {/* Sombra de contacto interior alrededor del reborde */}
        <linearGradient id={rimShadeId} x1="85%" y1="88%" x2="15%" y2="12%">
          <stop offset="0%" stopColor="rgba(22, 2, 6, 0.68)" />
          <stop offset="50%" stopColor="rgba(22, 2, 6, 0.08)" />
          <stop offset="100%" stopColor="rgba(255, 240, 240, 0.28)" />
        </linearGradient>

        {/* Reflejo especular húmedo/satinado de cera real */}
        <linearGradient id={glossId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 244, 245, 0.78)" />
          <stop offset="55%" stopColor="rgba(255, 224, 228, 0.26)" />
          <stop offset="100%" stopColor="rgba(255, 224, 228, 0)" />
        </linearGradient>

        <filter id={wellShadowId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="1.8" stdDeviation="1.6" floodColor="#190106" floodOpacity="0.72" />
        </filter>

        <clipPath id={clipLeftId}>
          <path d="M 0,0 L 59,0 L 55,23 L 62,46 L 54,69 L 61,92 L 57,116 L 0,116 Z" />
        </clipPath>
        <clipPath id={clipRightId}>
          <path d="M 59,0 L 116,0 L 116,116 L 57,116 L 61,92 L 54,69 L 62,46 L 55,23 Z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${isLeft ? clipLeftId : clipRightId})`}>
        {/* Contorno orgánico abultado de cera real derramada (con lobulaciones asimétricas naturales) */}
        <path
          d="M 58,6 C 67,4 76,10 85,12 C 94,14 102,22 105,33 C 107,41 112,49 109,60 C 107,69 107,79 100,88 C 93,97 84,103 73,106 C 64,108 55,112 44,108 C 34,104 22,102 16,92 C 9,82 4,73 6,60 C 7,50 4,39 10,29 C 16,19 26,11 37,9 C 45,7 51,7 58,6 Z"
          fill={`url(#${waxGradId})`}
          stroke="#27030B"
          strokeWidth="1.2"
        />

        {/* Labio exterior grueso modelado por la presión del cuño */}
        <path
          d="M 58,12.5 C 66,11 74,16 82,18.5 C 90,21 96,28 99,37 C 101,44 104,51 102,60 C 100,68 99,76 93,84 C 87,91 79,96 70,99 C 62,101 54,103 45,100 C 36,97 27,95 21.5,86.5 C 16,78 12,70 13,60 C 14,50 12,41 17.5,32.5 C 23,23.5 31,18 40.5,15.5 C 47,13.5 52,13.5 58,12.5 Z"
          fill="none"
          stroke={`url(#${rimLightId})`}
          strokeWidth="6.2"
        />

        {/* Sombra sutil del pliegue externo de cera */}
        <path
          d="M 58,10.5 C 67,9 75,14 83,16.5 C 92,19 98,26 101,36 C 103,43 106,51 104,60 C 102,69 101,77 95,86 C 89,93 80,99 71,101 C 62,103 54,106 44,102 C 35,99 25,97 19.5,88 C 14,79 10,70 11,60 C 12,50 10,40 15.5,31 C 21,22 29,16 39.5,13.5 C 46,11.5 51,11.5 58,10.5 Z"
          fill="none"
          stroke={`url(#${rimShadeId})`}
          strokeWidth="1.8"
        />

        {/* Pozo interior hundido con borde cortado por el cuño de bronce */}
        <circle
          cx="58"
          cy="58"
          r="34"
          fill={`url(#${wellGradId})`}
          stroke="rgba(22, 2, 6, 0.84)"
          strokeWidth="2.4"
          filter={`url(#${wellShadowId})`}
        />

        {/* Bisel inferior derecho iluminado dentro del pozo */}
        <path
          d="M 35,82 A 34,34 0 0,0 84,36"
          fill="none"
          stroke="rgba(255, 224, 228, 0.3)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />

        {/* Doble anillo fino grabado en champagne mate */}
        <circle
          cx="58"
          cy="58"
          r="30.2"
          fill="none"
          stroke="rgba(239, 229, 216, 0.62)"
          strokeWidth="0.95"
        />
        <circle
          cx="58"
          cy="58"
          r="27.6"
          fill="none"
          stroke="rgba(239, 229, 216, 0.22)"
          strokeWidth="0.55"
        />

        {/* Brillos especulares húmedos realistas sobre los abultamientos de la cera */}
        <path
          d="M 19,43 C 23,23 41,13 64,14"
          fill="none"
          stroke={`url(#${glossId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 26,28 C 33,20 44,16 56,16"
          fill="none"
          stroke="rgba(255, 248, 248, 0.68)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M 76,99 C 89,93 98,81 100,66"
          fill="none"
          stroke="rgba(255, 232, 235, 0.28)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <ellipse cx="24" cy="36" rx="2.4" ry="1.4" transform="rotate(-38 24 36)" fill="rgba(255, 248, 248, 0.56)" />
        <ellipse cx="97" cy="40" rx="1.6" ry="3.2" transform="rotate(-14 97 40)" fill="rgba(255, 234, 238, 0.34)" />

        {/* Monograma serif "Y & J" fundido en champagne satinado #EFE5D8 */}
        <text
          x="58"
          y="57.5"
          textAnchor="middle"
          fill="rgba(20, 1, 5, 0.84)"
          fontSize="19"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.7"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>
        <text
          x="58"
          y="56.3"
          textAnchor="middle"
          fill="#EFE5D8"
          fontSize="19"
          fontWeight="700"
          fontStyle="italic"
          fontFamily="Playfair Display, Georgia, serif"
          letterSpacing="0.7"
        >
          {`${brideInitial} & ${groomInitial}`}
        </text>

        {/* Pequeño ícono de anillo nupcial grabado en champagne debajo */}
        <g transform="translate(58, 74)">
          <circle cx="0" cy="2.4" r="4.9" fill="none" stroke="rgba(20, 1, 5, 0.78)" strokeWidth="1.5" />
          <circle cx="0" cy="1.8" r="4.9" fill="none" stroke="#EFE5D8" strokeWidth="1.3" />
          <polygon points="0,-5.5 3.2,-3.0 0,-1.4 -3.2,-3.0" fill="#EFE5D8" />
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
              {/* Cuerpo del sobre y solapas plegadas con textura real de cartulina mate y doble relieve de corte */}
              <div className="pocket-cardstock-shell">
                <div className="pocket-v-body cardstock-burgundy" />
                <div className="pocket-wing-left envelope-flap-burgundy" />
                <div className="pocket-wing-right envelope-flap-burgundy" />
                <div className="pocket-bottom-fold envelope-flap-burgundy" />
                <svg viewBox="0 0 500 325" preserveAspectRatio="none" className="pocket-creases-svg" aria-hidden="true">
                  {/* Sombra del pliegue solapado + canto fino de papel recibiendo luz lateral */}
                  <line x1="0" y1="325" x2="250" y2="184" stroke="rgba(16, 2, 5, 0.62)" strokeWidth="1.5" />
                  <line x1="1.2" y1="325.4" x2="250" y2="185.2" stroke="rgba(246, 239, 230, 0.14)" strokeWidth="0.7" />
                  <line x1="500" y1="325" x2="250" y2="184" stroke="rgba(16, 2, 5, 0.62)" strokeWidth="1.5" />
                  <line x1="498.8" y1="325.4" x2="250" y2="185.2" stroke="rgba(246, 239, 230, 0.12)" strokeWidth="0.7" />
                  {/* Borde superior cortado en V con luz de guillotina y sombra de oclusión */}
                  <path
                    d="M 0,1.5 L 250,185.5 L 500,1.5"
                    fill="none"
                    stroke="rgba(18, 2, 6, 0.5)"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M 1,0.7 L 250,184 L 499,0.7"
                    fill="none"
                    stroke="rgba(246, 239, 230, 0.24)"
                    strokeWidth="0.95"
                  />
                </svg>
              </div>

              {/* Hilos cruzados de lino/seda ultra finos (1.5px) con luz longitudinal y micro-sombra de contacto */}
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
                      <linearGradient id={`${uid}-tl-terra`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8E4E3E" />
                        <stop offset="45%" stopColor="#C47864" />
                        <stop offset="100%" stopColor="#B86B58" />
                      </linearGradient>
                      <linearGradient id={`${uid}-tl-champ`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#C7B9A5" />
                        <stop offset="50%" stopColor="#F5ECE0" />
                        <stop offset="100%" stopColor="#E6DAC9" />
                      </linearGradient>
                    </defs>
                    {/* Micro-sombra de contacto del cordel sobre el papel */}
                    <line x1="-2" y1="25.5" x2="250" y2="47.5" stroke="rgba(18, 2, 6, 0.36)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    <line x1="-2" y1="69.5" x2="250" y2="47.5" stroke="rgba(18, 2, 6, 0.36)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    {/* Hilos principales con luz natural */}
                    <line x1="-2" y1="24" x2="250" y2="46" stroke={`url(#${uid}-tl-terra)`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <line x1="-2" y1="68" x2="250" y2="46" stroke={`url(#${uid}-tl-champ)`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    {/* Brillo sutil superior de fibra de lino */}
                    <line x1="-2" y1="23.4" x2="250" y2="45.4" stroke="rgba(255, 245, 238, 0.32)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    <line x1="-2" y1="67.4" x2="250" y2="45.4" stroke="rgba(255, 255, 255, 0.52)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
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
                      <linearGradient id={`${uid}-tr-terra`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#B86B58" />
                        <stop offset="55%" stopColor="#C47864" />
                        <stop offset="100%" stopColor="#8A4B3B" />
                      </linearGradient>
                      <linearGradient id={`${uid}-tr-champ`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E6DAC9" />
                        <stop offset="50%" stopColor="#F5ECE0" />
                        <stop offset="100%" stopColor="#C2B39F" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="47.5" x2="252" y2="25.5" stroke="rgba(18, 2, 6, 0.36)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="47.5" x2="252" y2="69.5" stroke="rgba(18, 2, 6, 0.36)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="46" x2="252" y2="24" stroke={`url(#${uid}-tr-terra)`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="46" x2="252" y2="68" stroke={`url(#${uid}-tr-champ)`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="45.4" x2="252" y2="23.4" stroke="rgba(255, 245, 238, 0.32)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                    <line x1="0" y1="45.4" x2="252" y2="67.4" stroke="rgba(255, 255, 255, 0.52)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                </motion.div>
              </motion.div>

              {/* Etiqueta rectangular en papel algodón texturado real adherida al sobre */}
              <div className="envelope-recipient-plate card-cotton-elevated">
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
