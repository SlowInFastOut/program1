import type { BridgeStage, Cmd, Frame, Outcome } from './types';
import { flatten, noteFor } from './interpreter';

export interface BridgeState {
  pos: number;
  blocks: number;
  built: boolean[];
  piles: number[];
  bubble?: string; // キャラの うえの かず
  chestOpen: boolean;
  ghost: number[]; // うすく みせる マス（たりない ぶん）
  extra: number; // おおい ぶん
  facing: 'right' | 'dig';
}

export function initialBridgeState(stage: BridgeStage): BridgeState {
  return {
    pos: 0,
    blocks: stage.startBlocks,
    built: stage.tiles.map((t) => t.type === 'river' && !!t.built),
    piles: stage.tiles.map((t) => (t.type === 'pile' ? t.amount : 0)),
    chestOpen: false,
    ghost: [],
    extra: 0,
    facing: 'right',
  };
}

/** そのマスが 川のなかで なんマスめか（1から）。川でなければ 0 */
export function riverIndex(stage: BridgeStage, i: number): number {
  if (stage.tiles[i]?.type !== 'river') return 0;
  let k = 0;
  for (let j = i; j >= 0 && stage.tiles[j].type === 'river'; j--) k++;
  return k;
}

/** stage 全体で ひつような ブロック数（さいしょから ある はしを のぞく） */
export function totalNeed(stage: BridgeStage): number {
  return stage.tiles.filter((t) => t.type === 'river' && !t.built).length + (stage.leftover ?? 0);
}

function unbuiltAhead(stage: BridgeStage, s: BridgeState): number[] {
  const res: number[] = [];
  for (let i = s.pos + 1; i < stage.tiles.length; i++) {
    if (stage.tiles[i].type === 'river' && !s.built[i]) res.push(i);
  }
  return res;
}

export function simulateBridge(stage: BridgeStage, program: Cmd[]): { frames: Frame<BridgeState>[]; outcome: Outcome } {
  let s = initialBridgeState(stage);
  const frames: Frame<BridgeState>[] = [{ state: s }];
  const clone = (): BridgeState => ({ ...s, built: [...s.built], piles: [...s.piles], ghost: [...s.ghost] });
  const leftover = stage.leftover ?? 0;
  let outcome: Outcome | null = null;

  const lackHint = (): Outcome => {
    const ahead = unbuiltAhead(stage, s);
    const lack = ahead.length + leftover - s.blocks;
    s = clone();
    s.ghost = ahead;
    s.bubble = undefined;
    frames.push({ state: s });
    if (lack > 0) return { kind: 'hint', message: `あと ${lack}こ たりないよ`, diff: lack };
    return { kind: 'hint', message: 'ブロックは たりているよ。はしを おいてみよう' };
  };

  for (const a of flatten(program)) {
    const meta = { activeId: a.cmdId, repeatId: a.repeatId, repeatIter: a.repeatIter };
    const next = s.pos + 1;
    if (a.kind === 'forward') {
      if (next >= stage.tiles.length) {
        outcome = { kind: 'hint', message: 'もう さきには すすめないよ' };
        break;
      }
      const t = stage.tiles[next];
      if (t.type === 'river' && !s.built[next]) {
        outcome = lackHint();
        if (outcome.diff === undefined) outcome = { kind: 'hint', message: 'まえは かわだよ。「はしを おく」を つかおう' };
        break;
      }
      s = clone();
      s.pos = next;
      s.facing = 'right';
      // はしの うえでは 「なんマスめの はしか」、じめんでは 「なんぽ すすんだか」
      s.bubble = String(t.type === 'river' ? riverIndex(stage, next) : a.step);
      frames.push({ state: s, ...meta, sound: 'step' });
      if (t.type === 'chest') {
        const d = s.blocks - leftover;
        if (d === 0) {
          s = clone();
          s.chestOpen = true;
          s.bubble = undefined;
          frames.push({ state: s, ...meta, sound: 'open' });
          outcome = { kind: 'clear', message: 'ぴったり！' };
        } else if (d > 0) {
          s = clone();
          s.extra = d;
          s.bubble = undefined;
          frames.push({ state: s, ...meta });
          outcome = { kind: 'hint', message: `${d}こ おおいよ`, diff: -d };
        } else {
          outcome = { kind: 'hint', message: `ブロックを あと ${-d}こ のこしてね`, diff: -d };
        }
        break;
      }
    } else if (a.kind === 'dig') {
      if (stage.tiles[s.pos].type !== 'pile' || s.piles[s.pos] <= 0) {
        outcome = {
          kind: 'hint',
          message: stage.tiles[s.pos].type === 'pile' ? 'この やまは もう からっぽだよ' : 'ここには ほれる やまが ないよ',
        };
        break;
      }
      s = clone();
      s.piles[s.pos] -= 1;
      s.blocks += 1;
      s.facing = 'dig';
      s.bubble = String(a.step);
      frames.push({ state: s, ...meta, sound: 'dig', note: noteFor(a.step) });
    } else if (a.kind === 'bridge') {
      // はしは めのまえの かわに 1こ おくだけ。のるには 「すすむ」を つかう（けんちくの「おく」と おなじ）
      if (next < stage.tiles.length && stage.tiles[next].type === 'river' && s.built[next]) {
        outcome = { kind: 'hint', message: 'まえには もう はしが あるよ。「すすむ」で のってみよう' };
        break;
      }
      if (next >= stage.tiles.length || stage.tiles[next].type !== 'river') {
        outcome = { kind: 'hint', message: 'まえは かわじゃ ないよ。「すすむ」を つかおう' };
        break;
      }
      if (s.blocks <= 0) {
        outcome = lackHint();
        break;
      }
      s = clone();
      s.blocks -= 1;
      s.built[next] = true;
      s.facing = 'right';
      s.bubble = String(riverIndex(stage, next));
      frames.push({ state: s, ...meta, sound: 'place', note: noteFor(riverIndex(stage, next)) });
    }
  }

  if (!outcome) {
    const ahead = unbuiltAhead(stage, s);
    if (ahead.length > 0 && ahead.length + leftover > s.blocks) {
      outcome = lackHint();
    } else {
      outcome = { kind: 'hint', message: 'たからばこまで すすもう！' };
    }
  }
  return { frames, outcome };
}
