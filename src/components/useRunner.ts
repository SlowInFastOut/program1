import { useCallback, useEffect, useRef, useState } from 'react';
import type { Frame } from '../engine/types';
import * as sfx from '../audio/sound';

function playFrame<S>(f: Frame<S>) {
  switch (f.sound) {
    case 'step':
      sfx.step();
      break;
    case 'dig':
      sfx.dig();
      sfx.xylo(f.note ?? 0, 0.05);
      break;
    case 'place':
      sfx.click();
      sfx.xylo(f.note ?? 0, 0.03);
      break;
    case 'bump':
      sfx.bump();
      break;
    case 'open':
      sfx.chestOpen();
      break;
    default:
      break;
  }
}

/** フレームを 1こずつ じゅんばんに すすめる */
export function useRunner<S>(stepMs: number) {
  const [frames, setFrames] = useState<Frame<S>[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const done = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!running || !frames) return;
    if (idx >= frames.length - 1) {
      setRunning(false);
      const cb = done.current;
      done.current = null;
      // running が false に なると この effect は かたづけられるので、タイマーは けさない
      window.setTimeout(() => cb?.(), Math.min(400, stepMs));
      return;
    }
    const t = window.setTimeout(() => {
      setIdx((i) => i + 1);
      playFrame(frames[idx + 1]);
    }, stepMs);
    return () => window.clearTimeout(t);
  }, [running, idx, frames, stepMs]);

  const start = useCallback((f: Frame<S>[], onDone: () => void) => {
    done.current = onDone;
    setFrames(f);
    setIdx(0);
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    done.current = null;
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    done.current = null;
    setRunning(false);
    setFrames(null);
    setIdx(0);
  }, []);

  const frame = frames ? frames[Math.min(idx, frames.length - 1)] : null;
  return { frame, running, start, stop, reset };
}
