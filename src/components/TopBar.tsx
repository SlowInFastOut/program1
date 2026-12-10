import { useRef, type ReactNode } from 'react';
import type { Speed } from '../store/progress';

const SPEEDS: { id: Speed; label: string }[] = [
  { id: 'slow', label: 'ゆっくり' },
  { id: 'normal', label: 'ふつう' },
  { id: 'fast', label: 'はやい' },
];

/** がめんの うえの バー。おと・スピードは いつでも かえられる */
export function TopBar({
  onHome,
  onParent,
  sound,
  setSound,
  speed,
  setSpeed,
  children,
}: {
  onHome?: () => void;
  onParent: () => void;
  sound: boolean;
  setSound: (v: boolean) => void;
  speed: Speed;
  setSpeed: (s: Speed) => void;
  children?: ReactNode;
}) {
  // ホームボタンを 2びょう ながおし → ほごしゃメニュー
  const timer = useRef<number | null>(null);
  const long = useRef(false);
  const down = () => {
    long.current = false;
    timer.current = window.setTimeout(() => {
      long.current = true;
      onParent();
    }, 2000);
  };
  const up = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (!long.current) onHome?.();
  };
  const cancel = () => {
    if (timer.current) window.clearTimeout(timer.current);
  };

  return (
    <header className="flex items-center gap-2 border-b-4 border-grass-600 bg-grass-400 px-2 py-2 sm:px-3">
      <button
        className="btn-press flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-[3px] border-wood-300 bg-white text-2xl"
        onPointerDown={down}
        onPointerUp={up}
        onPointerLeave={cancel}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="ホーム（ながおしで ほごしゃメニュー）"
      >
        🏠
      </button>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <button
          className="btn-press flex h-12 items-center gap-1 rounded-xl border-[3px] border-grass-600 bg-cream px-3 text-base font-bold text-[#3B2A14]"
          onClick={() => setSound(!sound)}
          aria-pressed={sound}
        >
          <span aria-hidden="true">{sound ? '🔊' : '🔇'}</span>
          おと {sound ? 'ON' : 'OFF'}
        </button>
        <div className="flex h-12 items-center gap-1 rounded-xl border-[3px] border-grass-600 bg-cream px-1" role="group" aria-label="スピード">
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSpeed(s.id)}
              aria-pressed={speed === s.id}
              className={`h-9 rounded-lg px-2 text-sm font-bold ${speed === s.id ? 'bg-grass-400 text-white' : 'text-[#3B2A14]'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
