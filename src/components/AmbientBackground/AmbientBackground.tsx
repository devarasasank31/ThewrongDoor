import { useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

/**
 * Deterministic pseudo-random so the constellation of motes is stable across
 * re-renders instead of reshuffling on every state change.
 */
function seeded(index: number, salt: number): number {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const MOTE_COUNT = 26;

interface Mote {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  tint: 'gold' | 'arcane';
}

/**
 * A quiet, purely decorative backdrop: slow-drifting dust motes plus a soft
 * vignette so the panels feel lit from within a dark corridor. It renders
 * nothing that carries meaning and is hidden from assistive technology.
 */
export function AmbientBackground() {
  const reduce = useReducedMotion();

  const motes = useMemo<Mote[]>(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, index) => ({
        left: seeded(index, 1) * 100,
        top: seeded(index, 2) * 100,
        size: 2 + seeded(index, 3) * 3,
        duration: 7 + seeded(index, 4) * 9,
        delay: -seeded(index, 5) * 12,
        tint: seeded(index, 6) > 0.72 ? 'arcane' : 'gold',
      })),
    [],
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {motes.map((mote, index) => (
        <span
          key={index}
          className={mote.tint === 'arcane' ? 'bg-arcane-300/70' : 'bg-gold-300/70'}
          style={{
            position: 'absolute',
            left: `${mote.left}%`,
            top: `${mote.top}%`,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            borderRadius: '9999px',
            opacity: reduce ? 0.35 : 0.5,
            filter: 'blur(0.4px)',
            boxShadow:
              mote.tint === 'arcane'
                ? '0 0 10px rgba(196, 165, 255, 0.8)'
                : '0 0 10px rgba(255, 230, 163, 0.8)',
            animation: reduce
              ? undefined
              : `drift ${mote.duration}s ease-in-out ${mote.delay}s infinite`,
          }}
        />
      ))}

      {/* Vignette: pulls the eye towards the centre of the corridor. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 45%, transparent 45%, rgba(7, 6, 13, 0.72) 100%)',
        }}
      />
    </div>
  );
}
