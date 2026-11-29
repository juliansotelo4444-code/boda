import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Music } from 'lucide-react';

/**
 * FloatingMusicPlayer
 * Mini reproductor de música editorial fijo en la esquina superior derecha.
 * Paleta estricta:
 * - Fondo: Papel champagne cálido (#F6EFE6)
 * - Bordes: Bordó profundo (#5B1322)
 * - Acentos: Terracota suave (#B86B58)
 * - Cero dorados/amarillos
 */
export const FloatingMusicPlayer = ({
  isPlaying = false,
  isMuted = false,
  trackTitle = 'Yanet & Julián — Vals Nupcial',
  onTogglePlay,
  onToggleMute
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside 
      className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-3 py-2 rounded-full border shadow-md transition-all duration-300"
      style={{
        backgroundColor: '#F6EFE6',
        borderColor: '#5B1322',
        color: '#5B1322',
        boxShadow: '0 8px 24px -4px rgba(91, 19, 34, 0.18)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Reproductor musical de la boda"
    >
      {/* Disco de vinilo giratorio con estética de micro-surcos */}
      <div 
        className="relative flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-transform"
        style={{
          background: 'radial-gradient(circle, #2A0910 0%, #150205 100%)',
          border: '1.5px solid #5B1322',
          boxShadow: '0 2px 6px rgba(0,0,0,0.25)'
        }}
      >
        {/* Micro-surcos de vinilo */}
        <div 
          className={`absolute inset-0.5 rounded-full border border-dashed border-[#B86B58]/40 ${
            isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
          }`}
          style={{ willChange: 'transform' }}
        />
        {/* Centro de la etiqueta del disco en terracota suave */}
        <div 
          className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
          style={{ backgroundColor: '#B86B58' }}
        >
          <div className="w-1 h-1 rounded-full bg-[#F6EFE6]" />
        </div>
      </div>

      {/* Info de la pista musical (expansible en hover o visible en desktop) */}
      <div className="flex flex-col text-left max-w-[130px] sm:max-w-[170px] overflow-hidden leading-tight">
        <span 
          className="text-[9px] uppercase tracking-wider font-semibold"
          style={{ color: '#B86B58' }}
        >
          {isPlaying ? 'Música de Fondo' : 'Música en Pausa'}
        </span>
        <span 
          className="text-xs font-serif italic truncate"
          style={{ color: '#5B1322' }}
          title={trackTitle}
        >
          {trackTitle}
        </span>
      </div>

      {/* Botones de control físico con efecto de presión */}
      <div className="flex items-center gap-1 pl-1 border-l border-[#B86B58]/30">
        {/* Botón Play / Pause */}
        <button
          type="button"
          onClick={onTogglePlay}
          className="p-1.5 rounded-full hover:bg-[#EFE5D8] active:scale-95 transition-all text-[#5B1322]"
          title={isPlaying ? "Pausar música" : "Reproducir música"}
          aria-label={isPlaying ? "Pausar música" : "Reproducir música"}
        >
          {isPlaying ? <Pause size={14} strokeWidth={2.4} /> : <Play size={14} strokeWidth={2.4} className="translate-x-0.5" />}
        </button>

        {/* Botón Mute / Unmute */}
        <button
          type="button"
          onClick={onToggleMute}
          className="p-1.5 rounded-full hover:bg-[#EFE5D8] active:scale-95 transition-all text-[#B86B58]"
          title={isMuted ? "Activar sonido" : "Silenciar música y efectos"}
          aria-label={isMuted ? "Activar sonido" : "Silenciar música y efectos"}
        >
          {isMuted ? <VolumeX size={14} strokeWidth={2.2} /> : <Volume2 size={14} strokeWidth={2.2} />}
        </button>
      </div>
    </aside>
  );
};
