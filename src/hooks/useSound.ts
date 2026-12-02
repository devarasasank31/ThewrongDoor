import { useCallback, useEffect, useRef, useState } from 'react';

export type SoundName =
  | 'click'
  | 'doorOpen'
  | 'success'
  | 'failure'
  | 'achievement'
  | 'lifeLost'
  | 'lifeRestore'
  | 'gameOver';

type AudioContextCtor = new () => AudioContext;

let sharedContext: AudioContext | null = null;

function createAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  const Ctor = scope.AudioContext ?? scope.webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!sharedContext) sharedContext = new Ctor();
    if (sharedContext.state === 'suspended') void sharedContext.resume();
    return sharedContext;
  } catch {
    return null;
  }
}

interface ToneOptions {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  endFrequency?: number;
}

function playTone(ctx: AudioContext, options: ToneOptions): void {
  const { frequency, duration, type = 'sine', gain = 0.12, delay = 0, endFrequency } = options;
  const start = ctx.currentTime + delay;

  const oscillator = ctx.createOscillator();
  const amp = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFrequency, 1), start + duration);
  }

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.02, duration / 4));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(amp);
  amp.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

const RECIPES: Record<SoundName, (ctx: AudioContext) => void> = {
  click: (ctx) => playTone(ctx, { frequency: 680, duration: 0.07, type: 'square', gain: 0.05 }),
  doorOpen: (ctx) => {
    playTone(ctx, {
      frequency: 200,
      duration: 0.4,
      type: 'sawtooth',
      gain: 0.06,
      endFrequency: 90,
    });
    playTone(ctx, { frequency: 70, duration: 0.35, type: 'triangle', gain: 0.07, delay: 0.05 });
  },
  success: (ctx) => {
    playTone(ctx, { frequency: 523, duration: 0.14, type: 'triangle', gain: 0.1 });
    playTone(ctx, { frequency: 659, duration: 0.14, type: 'triangle', gain: 0.1, delay: 0.1 });
    playTone(ctx, { frequency: 784, duration: 0.24, type: 'triangle', gain: 0.1, delay: 0.2 });
  },
  failure: (ctx) => {
    playTone(ctx, {
      frequency: 320,
      duration: 0.22,
      type: 'sawtooth',
      gain: 0.09,
      endFrequency: 140,
    });
    playTone(ctx, {
      frequency: 180,
      duration: 0.3,
      type: 'square',
      gain: 0.05,
      delay: 0.14,
      endFrequency: 70,
    });
  },
  achievement: (ctx) => {
    playTone(ctx, { frequency: 880, duration: 0.12, type: 'sine', gain: 0.1 });
    playTone(ctx, { frequency: 1174, duration: 0.12, type: 'sine', gain: 0.1, delay: 0.1 });
    playTone(ctx, { frequency: 1318, duration: 0.3, type: 'sine', gain: 0.1, delay: 0.2 });
  },
  lifeLost: (ctx) =>
    playTone(ctx, {
      frequency: 420,
      duration: 0.35,
      type: 'sawtooth',
      gain: 0.09,
      endFrequency: 90,
    }),
  lifeRestore: (ctx) =>
    playTone(ctx, { frequency: 560, duration: 0.3, type: 'sine', gain: 0.1, endFrequency: 960 }),
  gameOver: (ctx) => {
    playTone(ctx, {
      frequency: 240,
      duration: 0.5,
      type: 'triangle',
      gain: 0.1,
      endFrequency: 110,
    });
    playTone(ctx, {
      frequency: 160,
      duration: 0.7,
      type: 'sawtooth',
      gain: 0.07,
      delay: 0.3,
      endFrequency: 60,
    });
  },
};

export function playSound(name: SoundName): void {
  const ctx = createAudioContext();
  if (!ctx) return;
  try {
    RECIPES[name](ctx);
  } catch {
    /* audio is a nicety, never a blocker */
  }
}

/**
 * Muted-by-default sound controller. `enabled` is owned by the caller so the
 * preference can be persisted alongside the rest of the player's stats.
 */
export function useSound(enabled: boolean): (name: SoundName) => void {
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (!enabled || unlocked) return;
    const unlock = () => {
      createAudioContext();
      setUnlocked(true);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled, unlocked]);

  return useCallback((name: SoundName) => {
    if (!enabledRef.current) return;
    playSound(name);
  }, []);
}
