/**
 * Web Audio API で つくる やさしい こうかおん。
 * 大きな音・ブザー音は つかわない。音量は ぜんたいに ひかえめ。
 */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

const MASTER = 0.18;

function tone(freq: number, start: number, dur: number, vol: number, type: OscillatorType = 'sine') {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol * MASTER, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/** 木琴（もっきん）の音。semitone は ド(C5)からの はんおん */
export function xylo(semitone = 0, start = 0) {
  const f = 523.25 * Math.pow(2, semitone / 12);
  tone(f, start, 0.5, 0.9, 'sine');
  tone(f * 4, start, 0.12, 0.25, 'sine'); // かたい あたりの 音
}

/** ブロックが はまる「カチッ」 */
export function click() {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime;
  const len = Math.floor(c.sampleRate * 0.03);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2400;
  const g = c.createGain();
  g.gain.value = 0.5 * MASTER * 3;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
  tone(1800, 0, 0.05, 0.3, 'triangle');
}

export function step() {
  tone(330, 0, 0.09, 0.35, 'triangle');
}

export function dig() {
  tone(196, 0, 0.12, 0.5, 'triangle');
  tone(392, 0.03, 0.1, 0.25, 'sine');
}

/** ボタンを おしたときの ちいさな 音 */
export function tap() {
  tone(880, 0, 0.06, 0.25, 'sine');
}

/** ヒントの音：やさしい 2音（さがりすぎない） */
export function softHint() {
  tone(659.25, 0, 0.35, 0.4, 'sine');
  tone(587.33, 0.18, 0.45, 0.4, 'sine');
}

export function bump() {
  tone(262, 0, 0.12, 0.3, 'sine');
}

/** クリア：ドミソド の 木琴 */
export function fanfare() {
  [0, 4, 7, 12, 16].forEach((s, i) => xylo(s, i * 0.13));
}

export function chestOpen() {
  [7, 12].forEach((s, i) => xylo(s, i * 0.1));
}
