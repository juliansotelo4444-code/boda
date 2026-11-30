import React from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import './FloatingMusicPlayer.css';

/**
 * FloatingMusicPlayer
 * Mini reproductor editorial fijo en la esquina superior derecha.
 * Paleta estricta: Champagne (#F6EFE6 / #EFE5D8), Bordó (#5B1322), Terracota (#B86B58).
 */
export const FloatingMusicPlayer = ({
  isPlaying = false,
  isMuted = false,
  trackTitle = 'Die With A Smile — Lady Gaga & Bruno Mars',
  onTogglePlay,
  onToggleMute
}) => {
  const isActivelySpinning = isPlaying && !isMuted;

  const statusText = isMuted
    ? 'Sonido Silenciado'
    : isPlaying
    ? 'Música Nupcial'
    : 'Música en Pausa';

  return (
    <aside
      className="floating-vinyl-player"
      aria-label="Reproductor musical de la boda"
    >
      {/* Disco de vinilo giratorio */}
      <div
        className={`vinyl-disc-wrapper ${isActivelySpinning ? 'is-spinning' : ''}`}
        aria-hidden="true"
      >
        <div className="vinyl-grooves" />
        <div className="vinyl-sheen" />
        <div className="vinyl-center-label">
          <div className="vinyl-spindle-hole" />
        </div>
      </div>

      {/* Título editorial */}
      <div className="vinyl-meta">
        <span className="vinyl-status">{statusText}</span>
        <span className="vinyl-track-title" title={trackTitle}>
          {trackTitle}
        </span>
      </div>

      {/* Controles Play/Pause y Silenciar efectos + música */}
      <div className="vinyl-controls">
        <button
          type="button"
          onClick={onTogglePlay}
          className="vinyl-ctrl-btn play-btn"
          title={isPlaying ? 'Pausar música' : 'Reproducir música'}
          aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
        >
          {isPlaying ? (
            <Pause size={14} strokeWidth={2.4} />
          ) : (
            <Play size={14} strokeWidth={2.4} className="play-offset" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="vinyl-ctrl-btn mute-btn"
          title={isMuted ? 'Activar música y efectos' : 'Silenciar música y efectos'}
          aria-label={isMuted ? 'Activar música y efectos' : 'Silenciar música y efectos'}
        >
          {isMuted ? (
            <VolumeX size={14} strokeWidth={2.2} />
          ) : (
            <Volume2 size={14} strokeWidth={2.2} />
          )}
        </button>
      </div>
    </aside>
  );
};
