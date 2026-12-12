import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useInvitationAudio
 * Sistema de audio unificado para la experiencia nupcial de Yanet & Julián.
 * - Cumple políticas de autoplay: se desbloquea en el primer pointerdown/touchstart/keydown
 *   o al pulsar "Abrir con un Clic", sin errores en consola.
 * - Efectos Foley de disparo único por scroll (useRef):
 *   * 15%: quiebre de lacre (/sounds/wax-crack.mp3, vol 0.25) + fallback Web Audio.
 *   * 55%: deslizamiento de papel (/sounds/paper-slide.mp3, vol 0.22) + fallback Web Audio.
 * - Música ambiental (85% del scroll o fin de clic): fade-in de 2s hasta 0.35 en bucle.
 */
export const useInvitationAudio = ({
  enabled = true,
  songUrl = '/sounds/wedding-song.mp3',
  trackTitle = 'Die With A Smile — Lady Gaga & Bruno Mars',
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

  // Refs estables para evitar re-ejecutar efectos y romper reproducción al desbloquear
  const isMutedRef = useRef(false);
  const isUnlockedRef = useRef(false);
  const pendingMusicOnUnlockRef = useRef(false);
  const hasPlayedCrackRef = useRef(false);
  const hasPlayedSlideRef = useRef(false);
  const hasStartedMusicRef = useRef(false);
  const fadeInTimerRef = useRef(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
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

  // Síntesis Web Audio de respaldo: quiebre orgánico de lacre
  const synthWaxCrack = useCallback(() => {
    if (isMutedRef.current) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || ctx.state === 'suspended') return;
      const t = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(2100, t);
      bandpass.Q.setValueAtTime(3.2, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);

      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.08);
      oscGain.gain.setValueAtTime(0.18, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch {
      // Fallback silencioso
    }
  }, [getAudioContext]);

  // Síntesis Web Audio de respaldo: deslizamiento de papel
  const synthPaperSlide = useCallback(() => {
    if (isMutedRef.current) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || ctx.state === 'suspended') return;
      const t = ctx.currentTime;
      const duration = 0.38;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.95 * b1 + white * 0.1;
        b2 = 0.85 * b2 + white * 0.2;
        data[i] = (b0 + b1 + b2) * 0.36;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1350, t);
      filter.frequency.linearRampToValueAtTime(850, t + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
    } catch {
      // Fallback silencioso
    }
  }, [getAudioContext]);

  const stopSynthAmbient = useCallback(() => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (synthPadGainRef.current && audioCtxRef.current) {
      try {
        const t = audioCtxRef.current.currentTime;
        synthPadGainRef.current.gain.cancelScheduledValues(t);
        synthPadGainRef.current.gain.linearRampToValueAtTime(0.0001, t + 0.45);
      } catch {
        // ignore
      }
    }
  }, []);

  // Arpegio cálido Web Audio de respaldo por si el archivo remoto falla
  const startSynthAmbient = useCallback(() => {
    try {
      const ctx = getAudioContext();
      if (!ctx || synthIntervalRef.current) return;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(isMutedRef.current ? 0 : 0.16, ctx.currentTime + 2.0);
      masterGain.connect(ctx.destination);
      synthPadGainRef.current = masterGain;

      const chords = [
        [174.61, 261.63, 329.63, 440.0],
        [146.83, 220.0, 329.63, 349.23],
        [233.08, 349.23, 440.0, 587.33],
        [130.81, 196.0, 293.66, 392.0]
      ];
      let stepIdx = 0;

      const playArpeggio = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
        const chord = chords[stepIdx % chords.length];
        stepIdx++;
        const now = audioCtxRef.current.currentTime;

        chord.forEach((freq, idx) => {
          const start = now + idx * 0.48;
          const osc = audioCtxRef.current.createOscillator();
          const noteGain = audioCtxRef.current.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);

          noteGain.gain.setValueAtTime(0.0001, start);
          noteGain.gain.linearRampToValueAtTime(0.09, start + 0.04);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);

          osc.connect(noteGain);
          noteGain.connect(masterGain);
          osc.start(start);
          osc.stop(start + 2.9);
        });
      };

      playArpeggio();
      synthIntervalRef.current = setInterval(playArpeggio, 3600);
    } catch {
      // ignore
    }
  }, [getAudioContext]);

  const startMusic = useCallback(() => {
    if (hasStartedMusicRef.current) return;
    hasStartedMusicRef.current = true;
    pendingMusicOnUnlockRef.current = false;

    const music = musicAudioRef.current;
    if (music) {
      music.loop = true;
      music.volume = 0;
      const playPromise = music.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            if (fadeInTimerRef.current) clearInterval(fadeInTimerRef.current);

            const targetMax = 0.35;
            const steps = 20; // 20 x 100ms = 2 segundos de fade-in
            let stepCount = 0;

            fadeInTimerRef.current = setInterval(() => {
              stepCount += 1;
              if (!musicAudioRef.current || musicAudioRef.current.paused) {
                clearInterval(fadeInTimerRef.current);
                fadeInTimerRef.current = null;
                return;
              }
              const nextVol = isMutedRef.current
                ? 0
                : Math.min(targetMax, (targetMax * stepCount) / steps);
              musicAudioRef.current.volume = nextVol;

              if (stepCount >= steps) {
                clearInterval(fadeInTimerRef.current);
                fadeInTimerRef.current = null;
              }
            }, 100);
          })
          .catch((err) => {
            if (err && err.name === 'NotAllowedError') {
              // Autoplay bloqueado antes de interacción: programar para el primer gesto sin error en consola
              hasStartedMusicRef.current = false;
              pendingMusicOnUnlockRef.current = true;
              return;
            }
            // Error de carga de archivo: fallback suave a síntesis Web Audio si ya está desbloqueado
            if (isUnlockedRef.current) {
              setIsPlaying(true);
              startSynthAmbient();
            } else {
              hasStartedMusicRef.current = false;
              pendingMusicOnUnlockRef.current = true;
            }
          });
      }
    } else if (isUnlockedRef.current) {
      setIsPlaying(true);
      startSynthAmbient();
    } else {
      hasStartedMusicRef.current = false;
      pendingMusicOnUnlockRef.current = true;
    }
  }, [startSynthAmbient]);

  const unlockAudio = useCallback(() => {
    if (!isUnlockedRef.current) {
      try {
        getAudioContext();
        isUnlockedRef.current = true;
        setIsUnlocked(true);
      } catch {
        // ignore
      }
    }
    if (pendingMusicOnUnlockRef.current && !hasStartedMusicRef.current) {
      pendingMusicOnUnlockRef.current = false;
      startMusic();
    }
  }, [getAudioContext, startMusic]);

  // Efecto Foley 1: Ruptura de lacre (15% del scroll, disparo único)
  const playCrackSound = useCallback(() => {
    if (hasPlayedCrackRef.current || isMutedRef.current) return;
    hasPlayedCrackRef.current = true;

    const crack = crackAudioRef.current;
    if (crack) {
      crack.currentTime = 0;
      crack.volume = 0.25;
      crack.play().catch(() => {
        synthWaxCrack();
      });
    } else {
      synthWaxCrack();
    }
  }, [synthWaxCrack]);

  // Efecto Foley 2: Deslizamiento de papel (55% del scroll, disparo único)
  const playSlideSound = useCallback(() => {
    if (hasPlayedSlideRef.current || isMutedRef.current) return;
    hasPlayedSlideRef.current = true;

    const slide = slideAudioRef.current;
    if (slide) {
      slide.currentTime = 0;
      slide.volume = 0.22;
      slide.play().catch(() => {
        synthPaperSlide();
      });
    } else {
      synthPaperSlide();
    }
  }, [synthPaperSlide]);

  const stopMusic = useCallback(() => {
    setIsPlaying(false);
    pendingMusicOnUnlockRef.current = false;
    if (fadeInTimerRef.current) {
      clearInterval(fadeInTimerRef.current);
      fadeInTimerRef.current = null;
    }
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
      isMutedRef.current = next;
      if (musicAudioRef.current) {
        musicAudioRef.current.volume = next ? 0 : 0.35;
      }
      if (synthPadGainRef.current && audioCtxRef.current) {
        try {
          synthPadGainRef.current.gain.setTargetAtTime(
            next ? 0 : 0.16,
            audioCtxRef.current.currentTime,
            0.05
          );
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  const handleScrollProgress = useCallback(
    (progress) => {
      if (progress >= 0.15 && !hasPlayedCrackRef.current) {
        playCrackSound();
      }
      if (progress >= 0.55 && !hasPlayedSlideRef.current) {
        playSlideSound();
      }
      if (progress >= autoPlayThreshold && !hasStartedMusicRef.current) {
        startMusic();
      }
    },
    [autoPlayThreshold, playCrackSound, playSlideSound, startMusic]
  );

  // Instanciar los elementos HTMLAudio solo cuando está habilitado y cambian las URLs
  useEffect(() => {
    hasStartedMusicRef.current = false;
    if (!enabled) {
      stopSynthAmbient();
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        musicAudioRef.current = null;
      }
      crackAudioRef.current = null;
      slideAudioRef.current = null;
      return undefined;
    }

    try {
      const music = new Audio(songUrl);
      music.loop = true;
      music.preload = 'metadata';
      musicAudioRef.current = music;

      const crack = new Audio(crackUrl);
      crack.preload = 'none';
      crackAudioRef.current = crack;

      const slide = new Audio(slideUrl);
      slide.preload = 'none';
      slideAudioRef.current = slide;
    } catch {
      // Navegador sin soporte Audio nativo
    }

    return () => {
      if (fadeInTimerRef.current) {
        clearInterval(fadeInTimerRef.current);
        fadeInTimerRef.current = null;
      }
      stopSynthAmbient();
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        musicAudioRef.current.removeAttribute('src');
        musicAudioRef.current = null;
      }
      crackAudioRef.current = null;
      slideAudioRef.current = null;
    };
  }, [enabled, crackUrl, slideUrl, songUrl, stopSynthAmbient]);

  // Listeners globales de primer gesto para desbloqueo de audio
  useEffect(() => {
    if (!enabled) return undefined;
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
    };
  }, [enabled, unlockAudio]);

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
