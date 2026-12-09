import { useCallback, useEffect, useRef, useState } from 'react';

export const RAMP_SECONDS = 3;

/** Load ramp 0 → 1 over RAMP_SECONDS; plays once on start. */
export function useRamp(autoPlay = true) {
  const [f, setF] = useState(autoPlay ? 0 : 1);
  const [playing, setPlaying] = useState(autoPlay);
  const last = useRef<number | null>(null);
  const fRef = useRef(f);
  fRef.current = f;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = (now: number) => {
      const dt = last.current === null ? 0 : (now - last.current) / 1000;
      last.current = now;
      const n = Math.min(1, fRef.current + dt / RAMP_SECONDS);
      fRef.current = n;
      setF(n);
      if (n >= 1) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      last.current = null;
    };
  }, [playing]);
  const toggle = useCallback(() => {
    setPlaying((p) => !p);
    if (fRef.current >= 1) {
      fRef.current = 0;
      setF(0);
    }
  }, []);
  const replay = useCallback(() => {
    setF(0);
    setPlaying(true);
  }, []);
  const seek = useCallback((v: number) => {
    setPlaying(false);
    setF(v);
  }, []);
  return { f, playing, toggle, replay, seek };
}

interface Props {
  f: number;
  playing: boolean;
  target: number;
  shear: boolean;
  onToggle: () => void;
  onReplay: () => void;
  onSeek: (v: number) => void;
}

export default function PlaybackBar({ f, playing, target, shear, onToggle, onReplay, onSeek }: Props) {
  return (
    <section className="card playback" aria-label="Load ramp playback">
      <button className="play-btn" onClick={onToggle} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
            <rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M4 2.5v11l9.5-5.5z" fill="currentColor" />
          </svg>
        )}
      </button>
      <button className="icon-btn" onClick={onReplay} aria-label="Replay from zero load">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M8 3a5 5 0 1 1-4.6 3H1.8A6.5 6.5 0 1 0 8 1.5V0L5 2.5 8 5z" fill="currentColor" />
        </svg>
      </button>
      <div className="scrubber">
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(f * 1000)}
          aria-label="Load ramp position"
          style={{ ['--fill' as string]: `${f * 100}%` }}
          onChange={(e) => onSeek(Number(e.target.value) / 1000)}
        />
        <div className="time-label">
          <span>
            {shear ? 'Shear γ' : 'Strain'} <b>{(f * target * 100).toFixed(2)}%</b> of {(target * 100).toFixed(1)}%
          </span>
          <span>{playing ? 'Ramping the load…' : f >= 1 ? 'Full load' : f <= 0 ? 'Unloaded' : 'Paused'}</span>
        </div>
      </div>
    </section>
  );
}
