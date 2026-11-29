import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useInvitationAudio
 * Sistema de audio unificado para la experiencia nupcial de Yanet & Julián.
 * - Desbloqueo seguro de AudioContext según políticas de autoplay en navegadores móviles y desktop.
 * - Efectos Foley realistas (quiebre de lacre y deslizamiento de papel) con síntesis Web Audio de respaldo
 *   en caso de ausencia o fallo de archivos MP3.
 * - Música ambiental con fade-in suave de 2 segundos hasta 0.35 de volumen en bucle.
 * - Mini reproductor flotante sincronizado (play/pause, mute, giro de vinilo).
 */
export const useInvitationAudio = ({
  songUrl = '/sounds/wedding-song.mp3',
  trackTitle = 'Yanet & Julián — Vals Nupcial en Ituzaingó',
  crackUrl = '/sounds/wax-crack.mp3',
  slideUrl = '/sounds/paper-slide.mp3',
  autoPlayThreshold = 0.85
} = {}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const audioCtxRef = useRef(null);
  const musicAudioRef = useRef(null);
  const crackAudioRef = useRef(null);
  const slideAudioRef = useRef(null);
  const synthPadGainRef = useRef(null);
  const synthIntervalRef = useRef(null);

  // Guards para que el foley se dispare exactamente 1 vez durante el scroll
  const hasPlayedCrackRef = useRef(false);
  const hasPlayedSlideRef = useRef(false);
  const hasStartedMusicRef = useRef(false);
  const fadeInTimerRef = useRef(null);

  // Inicializar o reanudar el AudioContext nativo
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  // Desbloqueo de audio en el primer gesto de usuario
  const unlockAudio = useCallback(() => {
    if (isUnlocked) return;
    try {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume();
      }
      setIsUnlocked(true);
    } catch {
      // Ignorar restricciones si el navegador aún no permite interacción
    }
  }, [getAudioContext, isUnlocked]);

  // SÍNTESIS WEB AUDIO: Quiebre de lacre orgánico (Snap & Crack de cera dura)
  const synthWaxCrack = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime;

      // 1. Ruido blanco filtrado de ruptura súbita
      const bufferSize = ctx.sampleRate * 0.12; // 120ms
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(2200, t);
      bandpass.Q.setValueAtTime(3.5, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isMuted ? 0 : 0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);

      // 2. Pop tonal resonante de la cera quebrándose
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.08);

      oscGain.gain.setValueAtTime(isMuted ? 0 : 0.22, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {
      // Fallback silencioso sin advertencias
    }
  }, [getAudioContext, isMuted]);

  // SÍNTESIS WEB AUDIO: Fricción y deslizamiento de papel de algodón (Paper Slide)
  const synthPaperSlide = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const duration = 0.35; // 350ms de deslizamiento sedoso
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Ruido rosa/suave con envolvente sedosa
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.95 * b1 + white * 0.1;
        b2 = 0.85 * b2 + white * 0.2;
        data[i] = (b0 + b1 + b2) * 0.4;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);
      filter.frequency.linearRampToValueAtTime(900, t + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.22, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
    } catch (e) {
      // Fallback silencioso
    }
  }, [getAudioContext, isMuted]);

  // SÍNTESIS WEB AUDIO: Música ambiental romántica (Pad etéreo de cuerdas) en caso de no contar con archivo MP3
  const startSynthAmbient = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      if (synthIntervalRef.current) return;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.18, ctx.currentTime + 2.0);
      masterGain.connect(ctx.destination);
      synthPadGainRef.current = masterGain;

      // Acordes cálidos en F Mayor / D menor (F3, A3, C4, E4)
      const chordNotes = [
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [146.83, 220.00, 261.63, 349.23], // Dm7
        [130.81, 196.00, 246.94, 329.63], // Cmaj / G
        [174.61, 261.63, 329.63, 392.00]  // Fmaj9
      ];
      let chordIndex = 0;

      const playChord = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
        const currentChord = chordNotes[chordIndex % chordNotes.length];
        chordIndex++;
        const now = audioCtxRef.current.currentTime;

        currentChord.forEach((freq, idx) => {
          const osc = audioCtxRef.current.createOscillator();
          const noteGain = audioCtxRef.current.createGain();
          const filter = audioCtxRef.current.createBiquadFilter();

          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);

          // Filtro cálido de terciopelo
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(650, now);

          noteGain.gain.setValueAtTime(0.001, now);
          noteGain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + 1.2);
          noteGain.gain.exponentialRampToValueAtTime(0.001, now + 4.8);

          osc.connect(filter);
          filter.connect(noteGain);
          noteGain.connect(masterGain);

          osc.start(now);
          osc.stop(now + 5.0);
        });
      };

      playChord();
      synthIntervalRef.current = setInterval(playChord, 4200);
    } catch {
      // ignore
    }
  }, [getAudioContext, isMuted]);

  const stopSynthAmbient = useCallback(() => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (synthPadGainRef.current && audioCtxRef.current) {
      try {
        const t = audioCtxRef.current.currentTime;
        synthPadGainRef.current.gain.linearRampToValueAtTime(0.001, t + 0.8);
      } catch {
        // ignore
      }
    }
  }, []);

  // DISPARADORES FOLEY ÚNICOS (Ref-guarded)
  const playCrackSound = useCallback(() => {
    if (hasPlayedCrackRef.current || isMuted) return;
    hasPlayedCrackRef.current = true;
    unlockAudio();

    if (crackAudioRef.current) {
      crackAudioRef.current.currentTime = 0;
      crackAudioRef.current.volume = 0.25;
      crackAudioRef.current.play().catch(() => synthWaxCrack());
    } else {
      synthWaxCrack();
    }
  }, [isMuted, synthWaxCrack, unlockAudio]);

  const playSlideSound = useCallback(() => {
    if (hasPlayedSlideRef.current || isMuted) return;
    hasPlayedSlideRef.current = true;
    unlockAudio();

    if (slideAudioRef.current) {
      slideAudioRef.current.currentTime = 0;
      slideAudioRef.current.volume = 0.22;
      slideAudioRef.current.play().catch(() => synthPaperSlide());
    } else {
      synthPaperSlide();
    }
  }, [isMuted, synthPaperSlide, unlockAudio]);

  // INICIO DE MÚSICA AMBIENTAL CON FADE-IN DE 2 SEGUNDOS
  const startMusic = useCallback(() => {
    if (hasStartedMusicRef.current) return;
    hasStartedMusicRef.current = true;
    unlockAudio();

    const music = musicAudioRef.current;
    if (music) {
      music.loop = true;
      music.volume = 0;
      const playPromise = music.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            // Fade-in suave de 2 segundos hasta 0.35 de volumen
            let vol = 0;
            const targetVol = isMuted ? 0 : 0.35;
            const step = targetVol / 20; // 20 pasos de 100ms = 2000ms
            if (fadeInTimerRef.current) clearInterval(fadeInTimerRef.current);
            fadeInTimerRef.current = setInterval(() => {
              vol += step;
              if (vol >= targetVol) {
                music.volume = targetVol;
                clearInterval(fadeInTimerRef.current);
              } else {
                music.volume = vol;
              }
            }, 100);
          })
          .catch(() => {
            // Si el archivo mp3 no existe o es bloqueado, activar el ambient sintetizado
            setIsPlaying(true);
            startSynthAmbient();
          });
      }
    } else {
      setIsPlaying(true);
      startSynthAmbient();
    }
  }, [isMuted, startSynthAmbient, unlockAudio]);

  const stopMusic = useCallback(() => {
    setIsPlaying(false);
    if (fadeInTimerRef.current) clearInterval(fadeInTimerRef.current);
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }
    stopSynthAmbient();
  }, [stopSynthAmbient]);

  const togglePlay = useCallback(() => {
    unlockAudio();
    if (isPlaying) {
      stopMusic();
    } else {
      hasStartedMusicRef.current = false;
      startMusic();
    }
  }, [isPlaying, startMusic, stopMusic, unlockAudio]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (musicAudioRef.current) {
        musicAudioRef.current.volume = next ? 0 : 0.35;
      }
      if (synthPadGainRef.current && audioCtxRef.current) {
        try {
          synthPadGainRef.current.gain.setValueAtTime(next ? 0 : 0.18, audioCtxRef.current.currentTime);
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  // Monitor de scroll para disparar foley y música
  const handleScrollProgress = useCallback((progress) => {
    // Al 15% del scroll: ruptura de lacre
    if (progress >= 0.15 && !hasPlayedCrackRef.current) {
      playCrackSound();
    }
    // Al 55% del scroll: deslizamiento de papel
    if (progress >= 0.55 && !hasPlayedSlideRef.current) {
      playSlideSound();
    }
    // Al 85% del scroll: música de bodas
    if (progress >= autoPlayThreshold && !hasStartedMusicRef.current) {
      startMusic();
    }
  }, [autoPlayThreshold, playCrackSound, playSlideSound, startMusic]);

  // Instanciar elementos de audio HTML de fondo
  useEffect(() => {
    try {
      const music = new Audio(songUrl);
      music.loop = true;
      music.preload = 'auto';
      musicAudioRef.current = music;

      const crack = new Audio(crackUrl);
      crack.preload = 'auto';
      crackAudioRef.current = crack;

      const slide = new Audio(slideUrl);
      slide.preload = 'auto';
      slideAudioRef.current = slide;
    } catch {
      // Entornos sin soporte de Audio nativo
    }

    // Escuchar el primer gesto global para desbloquear audio
    const handleFirstGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      if (fadeInTimerRef.current) clearInterval(fadeInTimerRef.current);
      if (synthIntervalRef.current) clearInterval(synthIntervalRef.current);
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        musicAudioRef.current = null;
      }
    };
  }, [crackUrl, slideUrl, songUrl, unlockAudio]);

  return {
    isPlaying,
    isMuted,
    isUnlocked,
    currentTrackTitle: trackTitle,
    togglePlay,
    toggleMute,
    playCrackSound,
    playSlideSound,
    startMusic,
    stopMusic,
    unlockAudio,
    handleScrollProgress
  };
};
