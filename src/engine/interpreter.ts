import type { Cmd, CmdKind } from './types';

/** プログラムを 1こずつの うごき（アトム）に ひらく */
export interface Atom {
  kind: CmdKind;
  cmdId: string;
  step: number; // そのめいれいの なんかいめ（1から）
  repeatId?: string;
  repeatIter?: number;
}

export const MAX_ATOMS = 400;

export function flatten(program: Cmd[]): Atom[] {
  const out: Atom[] = [];
  const pushCmd = (c: Cmd, repeatId?: string, repeatIter?: number) => {
    // 「おく」めいれいは 1かいに 1こ。かずを ふやすときは 「くりかえす」を つかう
    const n = c.kind === 'place' || c.kind === 'bridge' ? 1 : c.count;
    for (let i = 1; i <= n && out.length < MAX_ATOMS; i++) {
      out.push({ kind: c.kind, cmdId: c.id, step: i, repeatId, repeatIter });
    }
  };
  for (const c of program) {
    if (c.kind === 'repeat') {
      for (let it = 1; it <= c.count; it++) {
        for (const b of c.body ?? []) {
          if (b.kind === 'repeat') continue; // いれこは 1だんまで
          pushCmd(b, c.id, it);
        }
      }
    } else {
      pushCmd(c);
    }
    if (out.length >= MAX_ATOMS) break;
  }
  return out;
}

/** ドの ペンタトニック。数が ふえるほど 高くなる 木琴の音 */
export function noteFor(n: number): number {
  const scale = [0, 2, 4, 7, 9];
  const i = Math.max(0, n - 1);
  return scale[i % 5] + 12 * Math.floor(i / 5);
}
