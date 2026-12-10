import { useMemo, useState } from 'react';
import type { BridgeStage, Cmd, Outcome } from '../engine/types';
import { initialBridgeState, riverIndex, simulateBridge, totalNeed, type BridgeState } from '../engine/bridgeSim';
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

const S = 40; // 1マスの おおきさ（SVG の たんい）

function Scene({ stage, st, hero, moveMs }: { stage: BridgeStage; st: BridgeState; hero: Hero; moveMs: number }) {
  const T = stage.tiles.length;
  const W = T * S;
  const groundY = S * 4;
  const H = S * 6.2;
  const heroDef = heroSprite(hero);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="block max-h-full w-full lg:h-full" role="img" aria-label="はしづくりの ばめん">
      <rect width={W} height={groundY + S * 0.2} fill="#BFE6FF" />
      <g fill="#FFFFFF" opacity={0.9}>
        <rect x={S * 1.2} y={S * 0.6} width={S * 1.6} height={S * 0.4} />
        <rect x={S * 1.5} y={S * 0.35} width={S * 0.9} height={S * 0.3} />
        <rect x={W * 0.55} y={S * 0.9} width={S * 2} height={S * 0.4} />
        <rect x={W * 0.55 + S * 0.4} y={S * 0.65} width={S * 1} height={S * 0.3} />
      </g>
      <rect x={W - S * 1.4} y={S * 0.3} width={S * 0.9} height={S * 0.9} fill="#FFD54A" />
      <PixelSprite def={DINO_SPRITES.ptera} x={W * 0.35} y={S * 1.6} size={S * 1.3} />

      {/* ちめん と かわ */}
      {stage.tiles.map((t, i) => {
        const x = i * S;
        if (t.type === 'river') {
          return (
            <g key={`b${i}`}>
              <rect x={x} y={groundY + S * 0.35} width={S + 0.5} height={H - groundY} fill="#3F93D6" />
              <rect x={x + S * 0.15} y={groundY + S * (i % 2 ? 1.1 : 1.6)} width={S * 0.5} height={S * 0.08} fill="#7FC0F0" />
            </g>
          );
        }
        return (
          <g key={`b${i}`}>
            <Block id="grass" x={x} y={groundY} s={S} />
            <Block id="dirt" x={x} y={groundY + S} s={S} />
            <Block id="dirt" x={x} y={groundY + S * 2} s={S} />
          </g>
        );
      })}

      {/* はし・ゴースト・5と10の くぎり */}
      {stage.tiles.map((t, i) => {
        if (t.type !== 'river') return null;
        const x = i * S;
        const k = riverIndex(stage, i);
        const group = Math.floor((k - 1) / 5);
        const isGhost = st.ghost.includes(i);
        return (
          <g key={`r${i}`}>
            {st.built[i] ? (
              <g>
                <Block id="plank" x={x} y={groundY} s={S} label={k} />
                {group % 2 === 1 && <rect x={x} y={groundY} width={S} height={S} fill="#FFFFFF" opacity={0.22} pointerEvents="none" />}
              </g>
            ) : isGhost ? (
              <Block id="plank" x={x} y={groundY} s={S} ghost label={k} />
            ) : (
              <rect x={x + 2} y={groundY + 2} width={S - 4} height={S - 4} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} rx={4} />
            )}
            {k % 5 === 0 && (
              <g>
                <line x1={x + S} y1={groundY - S * 0.3} x2={x + S} y2={groundY + S * 1.4} stroke={k % 10 === 0 ? '#C0392B' : '#5B3A1E'} strokeWidth={k % 10 === 0 ? 3 : 2} strokeDasharray="5 3" opacity={0.55} />
                <text x={x + S - 4} y={groundY + S * 1.75} textAnchor="end" fontSize={S * 0.38} fontWeight={700} fill="#FFFFFF">
                  {k}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* ブロックの やま */}
      {stage.tiles.map((t, i) => {
        if (t.type !== 'pile') return null;
        const n = st.piles[i];
        const m = S * 0.3;
        return (
          <g key={`p${i}`}>
            {Array.from({ length: n }, (_, j) => (
              <Block key={j} id="ore" x={i * S + (j % 3) * m + S * 0.05} y={groundY - m * (Math.floor(j / 3) + 1)} s={m} />
            ))}
            <text x={i * S + S * 0.5} y={groundY - m * (Math.ceil(n / 3) || 0) - 6} textAnchor="middle" fontSize={S * 0.4} fontWeight={700} fill="#5B3A1E">
              {n}
            </text>
          </g>
        );
      })}

      {/* たからばこ */}
      {stage.tiles.map((t, i) => {
        if (t.type !== 'chest') return null;
        const x = i * S + S * 0.12;
        const y = groundY - S * 0.62;
        return (
          <g key={`c${i}`} shapeRendering="crispEdges">
            <rect x={x} y={y} width={S * 0.76} height={S * 0.62} fill="#B5651D" stroke="#6E3A10" strokeWidth={2} />
            {st.chestOpen ? (
              <>
                <rect x={x} y={y - S * 0.35} width={S * 0.76} height={S * 0.3} fill="#D98A3A" stroke="#6E3A10" strokeWidth={2} />
                <rect x={x + S * 0.1} y={y + 2} width={S * 0.56} height={S * 0.16} fill="#FFE27A" />
                <rect x={x + S * 0.3} y={y - S * 0.15} width={S * 0.14} height={S * 0.14} fill="#7FE3E0" />
              </>
            ) : (
              <>
                <rect x={x} y={y} width={S * 0.76} height={S * 0.22} fill="#D98A3A" stroke="#6E3A10" strokeWidth={2} />
                <rect x={x + S * 0.3} y={y + S * 0.18} width={S * 0.16} height={S * 0.18} fill="#FFD54A" />
              </>
            )}
          </g>
        );
      })}

      {/* キャラ */}
      <g style={{ transform: `translate(${st.pos * S + S * 0.08}px, 0px)`, transition: `transform ${moveMs}ms ease-out` }}>
        <PixelSprite def={heroDef} x={0} y={groundY} size={S * 0.84} />
        {Array.from({ length: Math.min(st.extra, 10) }, (_, j) => (
          <Block key={`e${j}`} id="plank" x={(j % 5) * S * 0.34 - S * 0.3} y={groundY - S * 1.8 - Math.floor(j / 5) * S * 0.36} s={S * 0.32} ghost />
        ))}
        {st.bubble && (
          <g>
            <rect x={-S * 0.05} y={groundY - S * 1.85} width={S * 0.95} height={S * 0.6} rx={8} fill="#FFFFFF" stroke="#E9A23B" strokeWidth={3} />
            <text x={S * 0.42} y={groundY - S * 1.42} textAnchor="middle" fontSize={S * 0.42} fontWeight={700} fill="#C9741A">
              {st.bubble}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

export function BridgeQuest({ stage, shell }: { stage: BridgeStage; shell: ModeShell }) {
  const { data, update, stepMs } = shell;
  const program = data.programs[stage.id] ?? [];
  const setProgram = (fn: (p: Cmd[]) => Cmd[]) =>
    update((d) => ({ ...d, programs: { ...d.programs, [stage.id]: fn(d.programs[stage.id] ?? []) } }));
  const runner = useRunner<BridgeState>(stepMs);
  const [nav, setNav] = useState<{ text: string; mood: NavMood }>({ text: stage.mission, mood: 'mission' });
  const init = useMemo(() => initialBridgeState(stage), [stage]);
  const st = runner.frame?.state ?? init;
  const need = totalNeed(stage);

  const run = () => {
    if (program.length === 0) {
      setNav({ text: 'めいれいを ならべてから 「うごかす」を おしてね', mood: 'info' });
      return;
    }
    const { frames, outcome } = simulateBridge(stage, program);
    setNav({ text: stage.mission, mood: 'mission' });
    runner.start(frames, () => finish(outcome));
  };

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

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      {shell.topBar(
        <div className="flex flex-wrap items-center gap-2">
          <CountGauge label="もっている" value={st.blocks} cells={Math.min(20, Math.max(need, st.blocks))} color="#E9A23B" color10="#F4C76A" numColor="#C9741A" />
          <CountGauge label="ひつよう" value={need} cells={need} color="#8FC3EE" color10="#B9DBF6" numColor="#2C7BC0" />
        </div>,
      )}
      <div className="flex shrink-0 items-center gap-2 px-3 pt-2">
        <span className="rounded-lg bg-[#3E8EDE] px-3 py-1 text-base font-bold text-white">はしづくり {stage.num}</span>
        <span className="text-lg font-bold text-[#5B3A1E]">{stage.title}</span>
      </div>
      <div className="shrink-0 px-3 pt-1">
        <Navigator text={nav.text} mood={nav.mood} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 sm:p-3 lg:flex-row">
        <div className="flex max-h-[36%] min-h-0 min-w-0 shrink-0 items-center lg:max-h-none lg:flex-1 lg:shrink overflow-hidden rounded-2xl border-4 border-wood-700 bg-[#BFE6FF]">
          <Scene stage={stage} st={st} hero={data.hero} moveMs={Math.min(380, stepMs * 0.7)} />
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
