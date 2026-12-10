import type { Cmd, CmdKind } from './types';

export interface CmdMeta {
  label: string;
  icon: string;
  color: string; // ボタンの いろ
  shade: string; // したの ふち
  countable: boolean; // −／＋ で かいすうを かえられるか
  unit: string; // かいすうの たんい
}

export const CMD_META: Record<CmdKind, CmdMeta> = {
  forward: { label: 'すすむ', icon: '➡️', color: '#3E8EDE', shade: '#2A6BAE', countable: true, unit: 'マス' },
  dig: { label: 'ほる', icon: '⛏️', color: '#A86B32', shade: '#7A4C20', countable: true, unit: 'こ' },
  bridge: { label: 'はしを おく', icon: '🧱', color: '#E98A2E', shade: '#B8661A', countable: false, unit: 'こ' },
  right: { label: 'みぎ', icon: '➡️', color: '#3E8EDE', shade: '#2A6BAE', countable: true, unit: 'マス' },
  left: { label: 'ひだり', icon: '⬅️', color: '#2FA6A2', shade: '#1F7A77', countable: true, unit: 'マス' },
  up: { label: 'うえ', icon: '⬆️', color: '#4CAF50', shade: '#2E7D32', countable: true, unit: 'マス' },
  down: { label: 'した', icon: '⬇️', color: '#7A8A99', shade: '#56636F', countable: true, unit: 'マス' },
  place: { label: 'ブロックを おく', icon: '🧱', color: '#E98A2E', shade: '#B8661A', countable: false, unit: 'こ' },
  repeat: { label: 'くりかえす', icon: '🔁', color: '#8E5BD0', shade: '#6A3FA6', countable: true, unit: 'かい' },
};

export const MAX_COUNT = 10;
export const MAX_TOP_LEVEL = 30; // けんちくの おてほんを くりかえす なしでも くめる ながさ
export const MAX_BODY = 10;

let seq = 0;
export function newCmd(kind: CmdKind): Cmd {
  seq += 1;
  return {
    id: `c${Date.now().toString(36)}${seq}`,
    kind,
    count: 1,
    ...(kind === 'repeat' ? { body: [] } : {}),
  };
}
