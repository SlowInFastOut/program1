import { useMemo, useState } from 'react';
import type { Cmd, HouseStage, Outcome } from '../engine/types';
import { parseBlueprint, simulateHouse, type Blueprint, type HouseState } from '../engine/houseSim';
import { useRunner } from '../components/useRunner';
import { ProgramEditor } from '../components/ProgramEditor';
import { Navigator, type NavMood } from '../components/Navigator';
import { RunControls } from '../components/RunControls';
import { CountGauge } from '../components/CountGauge';
import { Block } from '../components/Block';
import { DINO_SPRITES, PixelSprite, heroSprite } from '../components/sprites';
import type { Hero } from '../store/progress';
import * as sfx from '../audio/sound';
import type { ModeShell } from './shell';

const S = 48;

function Scene({ stage, bp, st, hero, moveMs }: { stage: HouseStage; bp: Blueprint; st: HouseState; hero: Hero; moveMs: number }) {
  const left = S * 1.6; // キャラの いる ところ
  const W = left + bp.gridW * S + S * 1.4;
  const top = S * 0.4;
  const gridBottom = top + bp.gridH * S;
  const H = gridBottom + S * 1.2;
  const cx = (x: number) => left + x * S;
  const cy = (y: number) => gridBottom - (y + 1) * S;
  const placedKeys = new Set(st.placed.map((p) => `${p.x},${p.y}`));
  const heroDef = heroSprite(hero);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="block max-h-full w-full lg:h-full" role="img" aria-label="けんちくの ばめん">
      <rect width={W} height={gridBottom} fill="#BFE6FF" />
      <rect x={W - S * 1.1} y={S * 0.3} width={S * 0.7} height={S * 0.7} fill="#FFD54A" />
      {Array.from({ length: Math.ceil(W / S) + 1 }, (_, i) => (
        <g key={`g${i}`}>
          <Block id="grass" x={i * S} y={gridBottom} s={S} />
        </g>
      ))}
      <PixelSprite def={DINO_SPRITES.stego} x={S * 0.05} y={gridBottom} size={S * 1.4} />

      {/* マスめ */}
      {Array.from({ length: bp.gridW * bp.gridH }, (_, i) => {
        const x = i % bp.gridW;
        const y = Math.floor(i / bp.gridW);
        return <rect key={`c${i}`} x={cx(x)} y={cy(y)} width={S} height={S} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1} />;
      })}

      {/* おてほん（ゴースト） */}
      {bp.cells.map((c) => (placedKeys.has(`${c.x},${c.y}`) ? null : <Block key={`t${c.x},${c.y}`} id={stage.block} x={cx(c.x)} y={cy(c.y)} s={S} ghost />))}

      {/* おいた ブロック */}
      {st.placed.map((p) => (
        <g key={`p${p.x},${p.y}`} className="animate-drop" style={{ transformOrigin: `${cx(p.x) + S / 2}px ${cy(p.y) + S}px` }}>
          <Block id={stage.block} x={cx(p.x)} y={cy(p.y)} s={S} label={p.n} />
        </g>
      ))}

      {/* おてほんに ない ところ（やさしく しめす） */}
      {st.wrong.map((p) => (
        <rect key={`w${p.x},${p.y}`} x={cx(p.x) + 3} y={cy(p.y) + 3} width={S - 6} height={S - 6} fill="none" stroke="#F2A83B" strokeWidth={4} strokeDasharray="8 5" rx={6} />
      ))}

      {/* だんごとの かず */}
      {bp.rowCounts.map((n, y) =>
        n > 0 ? (
          <g key={`rc${y}`}>
            <rect x={cx(bp.gridW) + S * 0.2} y={cy(y) + S * 0.18} width={S * 0.9} height={S * 0.64} rx={8} fill="#FFF8E7" stroke="#C9B28A" strokeWidth={2} />
            <text x={cx(bp.gridW) + S * 0.65} y={cy(y) + S * 0.64} textAnchor="middle" fontSize={S * 0.42} fontWeight={700} fill="#5B3A1E">
              {n}
            </text>
          </g>
        ) : null,
      )}

      {/* カーソル */}
      <g style={{ transform: `translate(${cx(st.cursor.x)}px, ${cy(st.cursor.y)}px)`, transition: `transform ${moveMs}ms ease-out` }}>
        <rect x={2} y={2} width={S - 4} height={S - 4} fill="none" stroke="#FFC531" strokeWidth={4} rx={6} />
        <polygon points={`${S * 0.35},${-S * 0.25} ${S * 0.65},${-S * 0.25} ${S * 0.5},${-S * 0.05}`} fill="#FFC531" />
        {st.bubble && (
          <g>
            <rect x={S * 0.7} y={-S * 0.75} width={S * 0.9} height={S * 0.55} rx={8} fill="#FFFFFF" stroke="#E9A23B" strokeWidth={3} />
            <text x={S * 1.15} y={-S * 0.36} textAnchor="middle" fontSize={S * 0.36} fontWeight={700} fill="#C9741A">
              {st.bubble}
            </text>
          </g>
        )}
      </g>
      {/* キャラは じめんで カーソルの したに ついていく */}
      <g style={{ transform: `translate(${cx(st.cursor.x) + S * 0.1}px, 0px)`, transition: `transform ${moveMs}ms ease-out` }}>
        <PixelSprite def={heroDef} x={0} y={gridBottom + S * 0.95} size={S * 0.75} />
      </g>
    </svg>
  );
}

export function HouseBuilder({ stage, shell }: { stage: HouseStage; shell: ModeShell }) {
  const { data, update, stepMs } = shell;
  const program = data.programs[stage.id] ?? [];
  const setProgram = (fn: (p: Cmd[]) => Cmd[]) =>
    update((d) => ({ ...d, programs: { ...d.programs, [stage.id]: fn(d.programs[stage.id] ?? []) } }));
  const runner = useRunner<HouseState>(stepMs);
  const bp = useMemo(() => parseBlueprint(stage), [stage]);
  const [nav, setNav] = useState<{ text: string; mood: NavMood }>({ text: stage.mission, mood: 'mission' });
  const st: HouseState = runner.frame?.state ?? { cursor: { x: 0, y: 0 }, placed: [], wrong: [] };
  const need = bp.cells.length;

  const finish = (o: Outcome) => {
    if (o.kind === 'clear') {
      sfx.fanfare();
      setNav({ text: `${o.message} ${stage.formula}`, mood: 'clear' });
      shell.onClear(stage.id, stage.formula);
    } else {
      sfx.softHint();
      setNav({ text: `${o.message}。めいれいを なおして もういちど やってみよう`, mood: 'hint' });
    }
  };

  const run = () => {
    if (program.length === 0) {
      setNav({ text: 'めいれいを ならべてから 「うごかす」を おしてね', mood: 'info' });
      return;
    }
    const { frames, outcome } = simulateHouse(stage, program);
    setNav({ text: stage.mission, mood: 'mission' });
    runner.start(frames, () => finish(outcome));
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      {shell.topBar(
        <div className="flex flex-wrap items-center gap-2">
          <CountGauge label="おいた" value={st.placed.length} cells={Math.min(20, Math.max(need, st.placed.length))} color="#E9A23B" color10="#F4C76A" numColor="#C9741A" />
          <CountGauge label="ひつよう" value={need} cells={need} color="#8FC3EE" color10="#B9DBF6" numColor="#2C7BC0" />
        </div>,
      )}
      <div className="flex shrink-0 items-center gap-2 px-3 pt-2">
        <span className="rounded-lg bg-[#E98A2E] px-3 py-1 text-base font-bold text-white">けんちく {stage.num}</span>
        <span className="text-lg font-bold text-[#5B3A1E]">{stage.title}</span>
      </div>
      <div className="shrink-0 px-3 pt-1">
        <Navigator text={nav.text} mood={nav.mood} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 sm:p-3 lg:flex-row">
        <div className="flex max-h-[36%] min-h-0 min-w-0 shrink-0 items-center lg:max-h-none lg:flex-1 lg:shrink justify-center overflow-hidden rounded-2xl border-4 border-wood-700 bg-[#BFE6FF]">
          <Scene stage={stage} bp={bp} st={st} hero={data.hero} moveMs={Math.min(380, stepMs * 0.7)} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border-4 border-wood-700 bg-wood-100 p-2 lg:w-[360px] lg:flex-none">
          <ProgramEditor
            program={program}
            onChange={setProgram}
            tools={stage.tools}
            activeId={runner.running ? runner.frame?.activeId : undefined}
            repeatId={runner.running ? runner.frame?.repeatId : undefined}
            repeatIter={runner.running ? runner.frame?.repeatIter : undefined}
            locked={runner.running}
          />
        </div>
      </div>
      <RunControls
        running={runner.running}
        onRun={run}
        onStop={runner.stop}
        onReset={() => {
          runner.reset();
          setNav({ text: stage.mission, mood: 'mission' });
        }}
        onHint={() => setNav({ text: stage.hint, mood: 'hint' })}
      />
    </div>
  );
}
