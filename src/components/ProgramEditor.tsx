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
  const insideRepeat =
    loc && (loc.inner !== undefined || program[loc.top]?.kind === 'repeat') ? program[loc.top] : null;

  const clone = (prog: Cmd[]): Cmd[] => prog.map((x) => ({ ...x, body: x.body ? [...x.body] : undefined }));

  const add = (kind: CmdKind) => {
    if (locked) return;
    const c = newCmd(kind);
    const intoRepeat = !!insideRepeat && kind !== 'repeat';
    if (intoRepeat ? (insideRepeat!.body ?? []).length >= MAX_BODY : program.length >= MAX_TOP_LEVEL) return;
    onChange((prev) => {
      const p = clone(prev);
      const l = locate(p, selected);
      if (intoRepeat && l) {
        const body = p[l.top].body;
        if (!body || body.length >= MAX_BODY) return prev;
        body.splice(l.inner === undefined ? body.length : l.inner + 1, 0, c);
      } else {
        if (p.length >= MAX_TOP_LEVEL) return prev;
        p.splice(l ? l.top + 1 : p.length, 0, c);
      }
      return p;
    });
    sfx.click();
    setLastAdded(c.id);
    setSelected(kind === 'repeat' || intoRepeat ? c.id : null);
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
    setSelected((s) => (s === id ? null : id));
  };

  const row = (c: Cmd, inner: boolean) => {
    const m = CMD_META[c.kind];
    const isActive = c.id === activeId || (c.kind === 'repeat' && c.id === repeatId);
    const isSel = c.id === selected;
    return (
      <div
        key={c.id}
        data-cmd={c.id}
        className={`flex items-center gap-1 rounded-xl border-[3px] bg-white px-1 py-1 transition-colors ${
          isActive ? 'border-[#FFC531] bg-[#FFF6CF] ring-4 ring-[#FFE58A]' : isSel ? 'border-[#3E8EDE] ring-4 ring-[#B5D4F4]' : 'border-[#E5D3B3]'
        } ${inner ? 'ml-5' : ''}`}
      >
        <button
          className="flex min-h-[44px] flex-1 items-center gap-2 rounded-lg px-1 text-left"
          onClick={() => toggle(c.id)}
          aria-pressed={isSel}
        >
          <span className="w-4 text-center text-sm text-[#E98A2E]" aria-hidden="true">
            {isActive ? '▶' : ''}
          </span>
          <span className="h-8 w-2 rounded" style={{ background: m.color }} aria-hidden="true" />
          <span className="text-lg" aria-hidden="true">
            {m.icon}
          </span>
          <span className="text-base font-bold text-[#3B2A14]">{m.label}</span>
          {c.kind === 'repeat' && c.id === repeatId && repeatIter ? (
            <span className="rounded-md bg-[#8E5BD0] px-2 text-sm font-bold text-white">{repeatIter}かいめ</span>
          ) : null}
        </button>
        {m.countable && (
          <div className="flex items-center gap-1">
            <button className="btn-press h-11 w-11 rounded-lg border-2 border-wood-300 bg-cream text-2xl font-bold text-[#6B4E2A]" onClick={() => setCount(c.id, -1)} aria-label="へらす" disabled={locked}>
              −
            </button>
            <span className="w-8 text-center text-2xl font-bold tabular-nums text-[#3B2A14]">{c.count}</span>
            <button className="btn-press h-11 w-11 rounded-lg border-2 border-wood-300 bg-cream text-2xl font-bold text-[#6B4E2A]" onClick={() => setCount(c.id, 1)} aria-label="ふやす" disabled={locked}>
              ＋
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 text-sm font-bold text-[#8A6A3A]">めいれい（タップで ついか）</div>
      <div className="grid shrink-0 grid-cols-2 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none lg:grid-flow-row lg:grid-cols-2">
        {tools.map((k) => {
          const m = CMD_META[k];
          return (
            <button
              key={k}
              onClick={() => add(k)}
              disabled={locked}
              className="btn-press flex min-h-[52px] items-center justify-center gap-1 rounded-xl px-2 text-base font-bold text-white disabled:opacity-50"
              style={{ background: m.color, borderBottom: `5px solid ${m.shade}` }}
            >
              <span aria-hidden="true">{m.icon}</span>
              {m.label}
            </button>
          );
        })}
      </div>
      {insideRepeat && !locked && (
        <div className="shrink-0 rounded-lg bg-[#EFE6FB] px-2 py-1 text-sm font-bold text-[#6A3FA6]">
          🔁 くりかえすの なかに はいるよ（もういちど タップで そとへ）
        </div>
      )}

      <div className="mt-1 flex min-h-10 shrink-0 items-center justify-between gap-2">
        <span className="text-sm font-bold text-[#8A6A3A]">プログラム</span>
        {program.length > 0 && !locked && (
          <button
            className={`btn-press flex h-10 items-center gap-1 rounded-xl border-[3px] px-3 text-sm font-bold ${
              confirmAll ? 'border-[#F2A83B] bg-[#FFF3DC] text-[#B8661A]' : 'border-wood-300 bg-cream text-[#6B4E2A]'
            }`}
            onClick={clearAll}
          >
            🧹 {confirmAll ? 'ほんとうに ぜんぶ けす？' : 'ぜんぶ けす'}
          </button>
        )}
      </div>
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain rounded-xl bg-white/40 p-1">
        {program.length === 0 && (
          <div className="rounded-xl border-[3px] border-dashed border-wood-300 p-4 text-center text-base font-bold text-[#A08660]">
            うえの めいれいを タップしてね
          </div>
        )}
        {program.map((c) => (
          <div key={c.id} className="flex shrink-0 flex-col gap-1">
            {row(c, false)}
            {c.kind === 'repeat' && (
              <div className="ml-3 flex flex-col gap-1 border-l-[5px] border-[#8E5BD0] pl-1">
                {(c.body ?? []).map((b) => row(b, true))}
                {(c.body ?? []).length === 0 && (
                  <div className="ml-5 rounded-lg border-2 border-dashed border-[#C7B3EA] px-2 py-2 text-sm font-bold text-[#8E5BD0]">
                    ここに いれる めいれいを タップ
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className={`flex shrink-0 gap-2 ${loc && !locked ? '' : 'pointer-events-none opacity-40'}`}>
        <button className="btn-press flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border-[3px] border-wood-300 bg-cream text-base font-bold text-[#6B4E2A]" onClick={() => move(-1)}>
          ⬆️ うえへ
        </button>
        <button className="btn-press flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border-[3px] border-wood-300 bg-cream text-base font-bold text-[#6B4E2A]" onClick={() => move(1)}>
          ⬇️ したへ
        </button>
        <button className="btn-press flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border-[3px] border-wood-300 bg-cream text-base font-bold text-[#6B4E2A]" onClick={remove}>
          🗑️ けす
        </button>
      </div>
    </div>
  );
}
