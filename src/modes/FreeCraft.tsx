import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { BLOCKS, unlockedBlocks, unlockedDinos, type DinoId } from '../data/blocks';
import { Block, BlockIcon } from '../components/Block';
import { DINO_SPRITES, PixelSprite, SpriteIcon } from '../components/sprites';
import { CRAFT_H, CRAFT_W, type Work } from '../store/progress';
import * as sfx from '../audio/sound';
import type { ModeShell } from './shell';

const S = 40;
const empty = () => Array<string | null>(CRAFT_W * CRAFT_H).fill(null);

function Canvas({ grid, size, onPaint }: { grid: (string | null)[]; size?: number; onPaint?: (i: number, first: boolean) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const down = useRef(false);
  const last = useRef(-1);
  const W = CRAFT_W * S;
  const H = CRAFT_H * S;

  const cellAt = (e: RPointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * CRAFT_W);
    const y = Math.floor(((e.clientY - r.top) / r.height) * CRAFT_H);
    if (x < 0 || y < 0 || x >= CRAFT_W || y >= CRAFT_H) return -1;
    return y * CRAFT_W + x;
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      width={size ?? '100%'}
      className="block touch-none"
      onPointerDown={
        onPaint &&
        ((e) => {
          down.current = true;
          (e.target as Element).releasePointerCapture?.(e.pointerId);
          const i = cellAt(e);
          last.current = i;
          if (i >= 0) onPaint(i, true);
        })
      }
      onPointerMove={
        onPaint &&
        ((e) => {
          if (!down.current) return;
          const i = cellAt(e);
          if (i >= 0 && i !== last.current) {
            // はやく うごかしても とちゅうの マスが ぬけないように あいだを うめる
            const from = last.current;
            if (from >= 0) {
              const fx = from % CRAFT_W, fy = Math.floor(from / CRAFT_W);
              const tx = i % CRAFT_W, ty = Math.floor(i / CRAFT_W);
              const n = Math.max(Math.abs(tx - fx), Math.abs(ty - fy));
              for (let k = 1; k < n; k++) {
                onPaint(Math.round(fy + ((ty - fy) * k) / n) * CRAFT_W + Math.round(fx + ((tx - fx) * k) / n), false);
              }
            }
            last.current = i;
            onPaint(i, false);
          }
        })
      }
      onPointerUp={() => (down.current = false)}
      onPointerLeave={() => (down.current = false)}
      role={onPaint ? 'application' : 'img'}
      aria-label="クラフトの キャンバス"
    >
      <rect width={W} height={H} fill="#DDF1FF" />
      {onPaint &&
        Array.from({ length: CRAFT_W * CRAFT_H }, (_, i) => (
          <rect key={`l${i}`} x={(i % CRAFT_W) * S} y={Math.floor(i / CRAFT_W) * S} width={S} height={S} fill="none" stroke="#FFFFFF" strokeWidth={1.2} />
        ))}
      {grid.map((id, i) =>
        id && !id.startsWith('dino:') ? <Block key={i} id={id} x={(i % CRAFT_W) * S} y={Math.floor(i / CRAFT_W) * S} s={S} /> : null,
      )}
      {grid.map((id, i) =>
        id && id.startsWith('dino:') ? (
          <PixelSprite key={`d${i}`} def={DINO_SPRITES[id.slice(5) as DinoId]} x={(i % CRAFT_W) * S - S * 0.25} y={(Math.floor(i / CRAFT_W) + 1) * S} size={S * 1.5} />
        ) : null,
      )}
    </svg>
  );
}

export function FreeCraft({ shell, clearCount }: { shell: ModeShell; clearCount: number }) {
  const { data, update } = shell;
  const grid = data.draft ?? empty();
  const blocks = unlockedBlocks(clearCount);
  const dinos = unlockedDinos(clearCount);
  const [tool, setTool] = useState<string>(blocks[blocks.length - 1]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmSlot, setConfirmSlot] = useState<number | null>(null);

  const setGrid = (g: (string | null)[]) => update((d) => ({ ...d, draft: g }));

  const paint = (i: number, first: boolean) => {
    const next = tool === 'erase' ? null : tool;
    if (first) {
      if (next) sfx.click();
      else sfx.tap();
    }
    // ドラッグで はやく かいても ぬけないように、いつも さいしんの え から かきかえる
    update((d) => {
      const g = [...(d.draft ?? empty())];
      if (g[i] === next) return d;
      g[i] = next;
      return { ...d, draft: g };
    });
  };

  const saveSlot = (k: number) => {
    if (data.works[k] && confirmSlot !== k) {
      setConfirmSlot(k);
      return;
    }
    const w: Work = { grid: [...grid], savedAt: Date.now() };
    update((d) => ({ ...d, works: d.works.map((x, j) => (j === k ? w : x)) }));
    setConfirmSlot(null);
    sfx.chestOpen();
  };

  const openSlot = (k: number) => {
    const w = data.works[k];
    if (!w) return;
    setGrid([...w.grid]);
    sfx.tap();
  };

  const toolBtn = (id: string, content: ReactNode, label: string) => (
    <button
      key={id}
      onClick={() => {
        setTool(id);
        sfx.tap();
      }}
      aria-pressed={tool === id}
      aria-label={label}
      className={`btn-press flex flex-col items-center gap-0.5 rounded-xl border-[3px] bg-white p-1 ${tool === id ? 'border-[#3E8EDE] ring-4 ring-[#B5D4F4]' : 'border-[#E5D3B3]'}`}
    >
      {content}
      <span className="text-xs font-bold text-[#5B3A1E]">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-full flex-col">
      {shell.topBar(<span className="rounded-lg bg-[#8E5BD0] px-3 py-2 text-lg font-bold text-white">じゆうクラフト</span>)}
      <div className="flex flex-1 flex-col gap-3 p-3 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="overflow-hidden rounded-2xl border-4 border-wood-700">
            <Canvas grid={grid} onPaint={paint} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#8A6A3A]">さくひんを ほぞん：</span>
            {[0, 1, 2].map((k) => {
              const w = data.works[k];
              return (
                <div key={k} className="flex items-center gap-1 rounded-xl border-[3px] border-wood-300 bg-white p-1">
                  <div className="h-[45px] w-[60px] overflow-hidden rounded-md border border-[#E5D3B3] bg-[#DDF1FF]">
                    {w ? <Canvas grid={w.grid} size={60} /> : <span className="flex h-full items-center justify-center text-xs text-[#A08660]">から</span>}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button className="btn-press rounded-lg bg-[#4CAF50] px-2 py-1 text-sm font-bold text-white" onClick={() => saveSlot(k)}>
                      {confirmSlot === k ? 'うわがき？' : `${k + 1}に ほぞん`}
                    </button>
                    <button className="btn-press rounded-lg border-2 border-wood-300 bg-cream px-2 py-1 text-sm font-bold text-[#6B4E2A] disabled:opacity-40" onClick={() => openSlot(k)} disabled={!w}>
                      ひらく
                    </button>
                  </div>
                </div>
              );
            })}
            <button
              className="btn-press ml-auto rounded-xl border-[3px] border-wood-300 bg-white px-3 py-2 text-sm font-bold text-[#6B4E2A]"
              onClick={() => {
                if (!confirmClear) return setConfirmClear(true);
                setGrid(empty());
                setConfirmClear(false);
              }}
              onBlur={() => setConfirmClear(false)}
            >
              {confirmClear ? 'ほんとうに けす？' : 'ぜんぶ けす'}
            </button>
          </div>
        </div>
        <div className="rounded-2xl border-4 border-wood-700 bg-wood-100 p-2 lg:w-[300px]">
          <div className="mb-1 text-sm font-bold text-[#8A6A3A]">ブロック（{blocks.length}しゅるい）</div>
          <div className="grid grid-cols-4 gap-1.5">
            {blocks.map((id) => toolBtn(id, <BlockIcon id={id} size={36} />, BLOCKS[id].name))}
            {toolBtn('erase', <span className="flex h-9 w-9 items-center justify-center text-2xl">🧽</span>, 'けしごむ')}
          </div>
          <div className="mb-1 mt-3 text-sm font-bold text-[#8A6A3A]">きょうりゅう</div>
          <div className="grid grid-cols-3 gap-1.5">
            {dinos.map((d) => toolBtn(`dino:${d.id}`, <SpriteIcon def={DINO_SPRITES[d.id]} size={44} />, d.name))}
          </div>
          <p className="mt-3 text-sm font-bold leading-relaxed text-[#8A6A3A]">ステージを クリアすると ブロックや きょうりゅうが ふえるよ！</p>
        </div>
      </div>
    </div>
  );
}
