import { DINO_SPRITES, SpriteIcon } from './sprites';

export type NavMood = 'mission' | 'hint' | 'clear' | 'info';

const STYLE: Record<NavMood, { border: string; bg: string; text: string }> = {
  mission: { border: '#E9A23B', bg: '#FFFFFF', text: '#5B3A1E' },
  hint: { border: '#8FB8DE', bg: '#F2F8FF', text: '#2C5F8A' },
  clear: { border: '#7BC74D', bg: '#F1FAEA', text: '#2E6B1A' },
  info: { border: '#C9B28A', bg: '#FFFFFF', text: '#5B3A1E' },
};

function speak(text: string) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    u.pitch = 1.1;
    synth.speak(u);
  } catch {
    /* よみあげ できない ブラウザでは なにもしない */
  }
}

/** ナビやくの トリケラが ふきだしで しゃべる */
export function Navigator({ text, mood }: { text: string; mood: NavMood }) {
  const st = STYLE[mood];
  return (
    <div className="flex items-end gap-2">
      <div className={mood === 'clear' ? 'animate-hop' : ''}>
        <SpriteIcon def={DINO_SPRITES.tricera} size={52} />
      </div>
      <div
        className="relative flex flex-1 items-center gap-2 rounded-2xl border-[3px] px-3 py-1.5 animate-pop"
        style={{ borderColor: st.border, background: st.bg, borderStyle: mood === 'hint' ? 'dashed' : 'solid' }}
        key={text}
      >
        <p className="flex-1 text-base font-bold leading-relaxed sm:text-lg" style={{ color: st.text }}>
          {text}
        </p>
        <button
          className="btn-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-wood-300 bg-cream text-lg"
          onClick={() => speak(text)}
          aria-label="よみあげる"
        >
          🔈
        </button>
      </div>
    </div>
  );
}
