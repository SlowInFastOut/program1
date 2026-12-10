import type { Cmd, Frame, HouseStage, Outcome } from './types';
import { flatten, noteFor } from './interpreter';

export interface Cell { x: number; y: number }
export interface PlacedCell extends Cell { n: number }

export interface HouseState {
  cursor: Cell;
  placed: PlacedCell[];
  bubble?: string;
  wrong: Cell[]; // おてほんに ない ところ（クリア判定のあとで うすく しめす）
}

export interface Blueprint {
  w: number;
  h: number;
  cells: Cell[];
  rowCounts: number[]; // した(y=0)から じゅんに、その だんの かず
  gridW: number;
  gridH: number;
}

export function parseBlueprint(stage: HouseStage): Blueprint {
  const rows = stage.blueprint;
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const cells: Cell[] = [];
  const rowCounts: number[] = Array(h).fill(0);
  rows.forEach((row, ri) => {
    const y = h - 1 - ri;
    [...row].forEach((ch, x) => {
      if (ch === '#') {
        cells.push({ x, y });
        rowCounts[y] += 1;
      }
    });
  });
  return { w, h, cells, rowCounts, gridW: w + 1, gridH: h + 1 };
}

const key = (c: Cell) => `${c.x},${c.y}`;

export function simulateHouse(stage: HouseStage, program: Cmd[]): { frames: Frame<HouseState>[]; outcome: Outcome } {
  const bp = parseBlueprint(stage);
  let s: HouseState = { cursor: { x: 0, y: 0 }, placed: [], wrong: [] };
  const frames: Frame<HouseState>[] = [{ state: s }];
  let outcome: Outcome | null = null;

  for (const a of flatten(program)) {
    const meta = { activeId: a.cmdId, repeatId: a.repeatId, repeatIter: a.repeatIter };
    if (a.kind === 'place') {
      if (s.placed.some((p) => p.x === s.cursor.x && p.y === s.cursor.y)) {
        s = { ...s, bubble: 'もう あるよ' };
        frames.push({ state: s, ...meta, sound: 'bump' });
        continue;
      }
      const n = s.placed.length + 1;
      s = { ...s, placed: [...s.placed, { ...s.cursor, n }], bubble: String(n) };
      frames.push({ state: s, ...meta, sound: 'place', note: noteFor(n) });
      continue;
    }
    const d = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] }[a.kind as 'right' | 'left' | 'up' | 'down'];
    if (!d) continue;
    const nx = s.cursor.x + d[0];
    const ny = s.cursor.y + d[1];
    if (nx < 0 || ny < 0 || nx >= bp.gridW || ny >= bp.gridH) {
      outcome = { kind: 'hint', message: 'そっちには もう いけないよ' };
      break;
    }
    s = { ...s, cursor: { x: nx, y: ny }, bubble: String(a.step) };
    frames.push({ state: s, ...meta, sound: 'step' });
  }

  const target = new Set(bp.cells.map(key));
  const have = new Set(s.placed.map(key));
  const missing = bp.cells.filter((c) => !have.has(key(c))).length;
  const wrong = s.placed.filter((p) => !target.has(key(p)));

  if (!outcome || outcome.kind === 'hint') {
    const prefix = outcome ? `${outcome.message}。` : '';
    if (missing === 0 && wrong.length === 0) {
      outcome = { kind: 'clear', message: 'おてほんと ぴったり！' };
    } else if (wrong.length > 0 && missing > 0) {
      outcome = { kind: 'hint', message: `${prefix}あと ${missing}こ たりないよ。ちがう ところに ${wrong.length}こ あるよ`, diff: missing };
    } else if (wrong.length > 0) {
      outcome = { kind: 'hint', message: `${prefix}${wrong.length}こ おおいよ`, diff: -wrong.length };
    } else {
      outcome = { kind: 'hint', message: `${prefix}あと ${missing}こ たりないよ`, diff: missing };
    }
  }
  s = { ...s, wrong, bubble: undefined };
  frames.push({ state: s });
  return { frames, outcome };
}
