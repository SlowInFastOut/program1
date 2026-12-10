import { useEffect, useRef, useState } from 'react';
import type { Cmd, CmdKind } from '../engine/types';
import { CMD_META, MAX_BODY, MAX_COUNT, MAX_TOP_LEVEL, newCmd } from '../engine/commands';
import * as sfx from '../audio/sound';

interface Props {
  program: Cmd[];
  onChange: (fn: (p: Cmd[]) => Cmd[]) => void; // いつも さいしんの プログラムから つくりなおす
  tools: CmdKind[];
  activeId?: string;
  repeatId?: string;
  repeatIter?: number;
  locked: boolean; // うごいている あいだは へんしゅう できない
}

type Loc = { top: number; inner?: number };

/** つぎの めいれいが はいる ばしょ */
type Ins = { repeatId: string; index: number } | { repeatId?: undefined; index: number };

function insertionPoint(program: Cmd[], selected: string | null, afterId: string | null): Ins {
  const l = locate(program, selected);
  if (l) {
    const top = program[l.top];
    if (l.inner !== undefined) return { repeatId: top.id, index: l.inner + 1 };
    if (top.kind === 'repeat') return { repeatId: top.id, index: (top.body ?? []).length };
    return { index: l.top + 1 };
  }
  const a = afterId ? program.findIndex((c) => c.id === afterId) : -1;
  return { index: a >= 0 ? a + 1 : program.length };
}

function locate(program: Cmd[], id: string | null): Loc | null {
  if (!id) return null;
  for (let i = 0; i < program.length; i++) {
    if (program[i].id === id) return { top: i };
    const b = program[i].body;
    if (b) {
      const j = b.findIndex((c) => c.id === id);
      if (j >= 0) return { top: i, inner: j };
    }
  }
  return null;
}

/**
 * めいれいを くみたてる ところ。
 * ドラッグ なしで、タップ だけで ついか・かいすう・いれかえ・けす が できる。
 */
export function ProgramEditor({ program, onChange, tools, activeId, repeatId, repeatIter, locked }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  // なにも えらんで いないとき、この めいれいの うしろに いれる（null なら いちばん さいご）
  const [afterId, setAfterId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // プログラムの わくの なかだけ スクロールして、いま うごいている めいれい／ついかした めいれい を みせる
  const focusId = activeId ?? lastAdded;
  useEffect(() => {
    const box = listRef.current;
    if (!box || !focusId) return;
    const el = box.querySelector<HTMLElement>(`[data-cmd="${focusId}"]`);
    if (!el) return;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < b.top + 4) box.scrollBy({ top: r.top - b.top - 8, behavior: 'smooth' });
    else if (r.bottom > b.bottom - 4) box.scrollBy({ top: r.bottom - b.bottom + 8, behavior: 'smooth' });
  }, [focusId, program]);
  const loc = locate(program, selected);
  const ins = insertionPoint(program, selected, afterId);
  const insideRepeat = ins.repeatId ? program.find((c) => c.id === ins.repeatId) ?? null : null;

  const clone = (prog: Cmd[]): Cmd[] => prog.map((x) => ({ ...x, body: x.body ? [...x.body] : undefined }));

  /** くりかえしの そとへ でる：つぎは その くりかえしの すぐ うしろに はいる */
  const exitRepeat = (repeatId: string) => {
    if (locked) return;
    sfx.tap();
    setSelected(null);
    setAfterId(repeatId);
  };

  const add = (kind: CmdKind) => {
    if (locked) return;
    const c = newCmd(kind);
    // くりかえしの なかに くりかえしは いれられないので、そとの すぐ うしろに おく
    const intoRepeat = !!insideRepeat && kind !== 'repeat';
    if (intoRepeat ? (insideRepeat!.body ?? []).length >= MAX_BODY : program.length >= MAX_TOP_LEVEL) return;
    onChange((prev) => {
      const p = clone(prev);
      const at = insertionPoint(p, selected, afterId);
      if (at.repeatId) {
        const ri = p.findIndex((x) => x.id === at.repeatId);
        if (intoRepeat) {
          const body = p[ri].body;
          if (!body || body.length >= MAX_BODY) return prev;
          body.splice(at.index, 0, c);
        } else {
          if (p.length >= MAX_TOP_LEVEL) return prev;
          p.splice(ri + 1, 0, c);
        }
      } else {
        if (p.length >= MAX_TOP_LEVEL) return prev;
        p.splice(at.index, 0, c);
      }
      return p;
    });
    sfx.click();
    setLastAdded(c.id);
    if (kind === 'repeat' || intoRepeat) {
      setSelected(c.id); // あたらしい くりかえし／その なかの めいれい → つぎも なかに はいる
    } else {
      setSelected(null);
      setAfterId(c.id);
    }
  };

  const setCount = (id: string, delta: number) => {
    if (locked) return;
    const upd = (c: Cmd): Cmd =>
      c.id === id ? { ...c, count: Math.min(MAX_COUNT, Math.max(1, c.count + delta)) } : c.body ? { ...c, body: c.body.map(upd) } : c;
    sfx.tap();
    onChange((prev) => prev.map(upd));
  };

  const move = (dir: -1 | 1) => {
    if (locked || !loc) return;
    sfx.tap();
    onChange((prev) => {
      const p = clone(prev);
      const l = locate(p, selected);
      if (!l) return prev;
      const arr = l.inner === undefined ? p : p[l.top].body!;
      const i = l.inner === undefined ? l.top : l.inner;
      const j = i + dir;
      if (j < 0 || j >= arr.length) return prev;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return p;
    });
  };

  const remove = () => {
    if (locked || !loc) return;
    sfx.tap();
    onChange((prev) => {
      const p = clone(prev);
      const l = locate(p, selected);
      if (!l) return prev;
      if (l.inner === undefined) p.splice(l.top, 1);
      else p[l.top].body!.splice(l.inner, 1);
      return p;
    });
    setSelected(null);
  };

  // ぜんぶ けす：まちがって けさないように 2かい タップで けす（3びょうで もとに もどる）
  const [confirmAll, setConfirmAll] = useState(false);
  useEffect(() => {
    if (!confirmAll) return;
    const t = window.setTimeout(() => setConfirmAll(false), 3000);
    return () => window.clearTimeout(t);
  }, [confirmAll]);
  const clearAll = () => {
    if (locked || program.length === 0) return;
    if (!confirmAll) {
      sfx.tap();
      setConfirmAll(true);
      return;
    }
    sfx.tap();
    onChange(() => []);
    setSelected(null);
    setConfirmAll(false);
  };

  const toggle = (id: string) => {
    if (locked) return;
    sfx.tap();
    if (selected === id) {
      const l = locate(program, id);
      setSelected(null);
      if (l) setAfterId(program[l.top].id);
    } else {
      setSelected(id);
    }
  };

  const row = (c: Cmd, inner: boolean) => {
    const m = CMD_META[c.kind];
    const isActive = c.id === activeId || (c.kind === 'repeat' && c.id === repeatId);
    const isSel = c.id === selected;
    return (
      <div
        key={c.id}
        data-cmd={c.id}
        className={`flex items-center gap-1 rounded-xl border-[3px] bg-white px-1 py-0.5 transition-colors ${
          isActive ? 'border-[#FFC531] bg-[#FFF6CF] ring-4 ring-[#FFE58A]' : isSel ? 'border-[#3E8EDE] ring-4 ring-[#B5D4F4]' : 'border-[#E5D3B3]'
        } ${inner ? 'ml-5' : ''}`}
      >
        <button
          className="flex min-h-[40px] min-w-0 flex-1 items-center gap-1.5 rounded-lg px-1 text-left"
          onClick={() => toggle(c.id)}
          aria-pressed={isSel}
        >
          <span className="w-4 text-center text-sm text-[#E98A2E]" aria-hidden="true">
            {isActive ? '▶' : ''}
          </span>
          <span className="h-7 w-2 shrink-0 rounded" style={{ background: m.color }} aria-hidden="true" />
          <span className="text-lg" aria-hidden="true">
            {m.icon}
          </span>
          <span className="truncate text-base font-bold text-[#3B2A14]">{m.label}</span>
          {c.kind === 'repeat' && c.id === repeatId && repeatIter ? (
            <span className="rounded-md bg-[#8E5BD0] px-2 text-sm font-bold text-white">{repeatIter}かいめ</span>
          ) : null}
        </button>
        {m.countable && (
          <div className="flex items-center gap-1">
            <button className="btn-press h-10 w-10 rounded-lg border-2 border-wood-300 bg-cream text-xl font-bold text-[#6B4E2A]" onClick={() => setCount(c.id, -1)} aria-label="へらす" disabled={locked}>
              −
            </button>
            <span className="w-7 text-center text-xl font-bold tabular-nums text-[#3B2A14]">{c.count}</span>
            <button className="btn-press h-10 w-10 rounded-lg border-2 border-wood-300 bg-cream text-xl font-bold text-[#6B4E2A]" onClick={() => setCount(c.id, 1)} aria-label="ふやす" disabled={locked}>
              ＋
            </button>
          </div>
        )}
      </div>
    );
  };

  // つぎの めいれいが はいる ばしょの しるし
  const marker = locked ? null : (
    <div className={`flex shrink-0 items-center gap-1 rounded-lg border-2 border-dashed border-[#F2A83B] bg-[#FFF6CF] px-2 py-1 text-sm font-bold text-[#B8661A] ${ins.repeatId ? 'ml-5' : ''}`}>
      ⬇ つぎは ここに はいるよ
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 text-xs font-bold text-[#8A6A3A]">めいれい（タップで ついか）</div>
      <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none lg:grid-flow-row lg:grid-cols-3">
        {tools.map((k) => {
          const m = CMD_META[k];
          return (
            <button
              key={k}
              onClick={() => add(k)}
              disabled={locked}
              className="btn-press flex min-h-[50px] flex-col items-center justify-center rounded-xl px-1 py-1 text-[13px] font-bold leading-tight text-white disabled:opacity-50"
              style={{ background: m.color, borderBottom: `4px solid ${m.shade}` }}
            >
              <span className="text-lg leading-none" aria-hidden="true">{m.icon}</span>
              <span className="whitespace-nowrap">{m.label}</span>
            </button>
          );
        })}
      </div>
      {insideRepeat && !locked && (
        <div className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-[#C7B3EA] bg-[#EFE6FB] px-2 py-0.5">
          <span className="flex-1 text-sm font-bold leading-snug text-[#6A3FA6]">🔁 いまは くりかえすの なかに いれているよ</span>
          <button
            className="btn-press flex h-10 shrink-0 items-center gap-1 rounded-xl bg-[#8E5BD0] px-3 text-sm font-bold text-white"
            style={{ borderBottom: '4px solid #6A3FA6' }}
            onClick={() => exitRepeat(insideRepeat.id)}
          >
            ⤴ そとに でる
          </button>
        </div>
      )}

      <div className="flex min-h-9 shrink-0 items-center justify-between gap-2">
        <span className="text-sm font-bold text-[#8A6A3A]">プログラム</span>
        {program.length > 0 && !locked && (
          <button
            className={`btn-press flex h-9 items-center gap-1 rounded-xl border-2 px-3 text-sm font-bold ${
              confirmAll ? 'border-[#F2A83B] bg-[#FFF3DC] text-[#B8661A]' : 'border-wood-300 bg-cream text-[#6B4E2A]'
            }`}
            onClick={clearAll}
          >
            🧹 {confirmAll ? 'ほんとうに ぜんぶ けす？' : 'ぜんぶ けす'}
          </button>
        )}
      </div>
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain rounded-xl bg-white/40 p-1">
        {program.length === 0 && (
          <div className="rounded-xl border-[3px] border-dashed border-wood-300 p-4 text-center text-base font-bold text-[#A08660]">
            うえの めいれいを タップしてね
          </div>
        )}
        {program.map((c, i) => (
          <div key={c.id} className="flex shrink-0 flex-col gap-1">
            {!ins.repeatId && ins.index === i && marker}
            {row(c, false)}
            {c.kind === 'repeat' && (
              <div className="ml-3 flex flex-col gap-1 rounded-bl-xl border-b-[5px] border-l-[5px] border-[#8E5BD0] pb-1 pl-1">
                {(c.body ?? []).map((b, k) => (
                  <div key={b.id} className="flex flex-col gap-1">
                    {ins.repeatId === c.id && ins.index === k && marker}
                    {row(b, true)}
                  </div>
                ))}
                {ins.repeatId === c.id && ins.index === (c.body ?? []).length && marker}
                {(c.body ?? []).length === 0 && ins.repeatId !== c.id && (
                  <div className="ml-5 rounded-lg border-2 border-dashed border-[#C7B3EA] px-2 py-1 text-sm font-bold text-[#8E5BD0]">
                    からっぽ（「くりかえす」を タップすると いれられるよ）
                  </div>
                )}
                <button
                  className="btn-press ml-5 flex min-h-[34px] items-center gap-1 rounded-lg bg-[#EFE6FB] px-2 text-left text-sm font-bold text-[#6A3FA6]"
                  onClick={() => exitRepeat(c.id)}
                  disabled={locked}
                >
                  🔁 ここまで {c.count}かい くりかえす
                  {ins.repeatId === c.id && !locked && <span className="ml-auto shrink-0 text-xs">そとへ ⤵</span>}
                </button>
              </div>
            )}
          </div>
        ))}
        {!ins.repeatId && ins.index >= program.length && program.length > 0 && marker}
      </div>

      <div className={`flex shrink-0 gap-2 ${loc && !locked ? '' : 'pointer-events-none opacity-40'}`}>
        <button className="btn-press flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border-2 border-wood-300 bg-cream text-sm font-bold text-[#6B4E2A]" onClick={() => move(-1)}>
          ⬆️ うえへ
        </button>
        <button className="btn-press flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border-2 border-wood-300 bg-cream text-sm font-bold text-[#6B4E2A]" onClick={() => move(1)}>
          ⬇️ したへ
        </button>
        <button className="btn-press flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border-2 border-wood-300 bg-cream text-sm font-bold text-[#6B4E2A]" onClick={remove}>
          🗑️ けす
        </button>
      </div>
    </div>
  );
}
