import { useEffect, useState, type ReactNode } from 'react';
import { useSave, SPEED_MS } from './store/progress';
import { setSoundEnabled } from './audio/sound';
import { bridgeStages, houseStages } from './data/stages';
import { DINOS, UNLOCK_ORDER, type DinoDef } from './data/blocks';
import { TopBar } from './components/TopBar';
import { ClearModal } from './components/ClearModal';
import { ParentMenu } from './components/ParentMenu';
import { Home, type ModeId } from './modes/Home';
import { StageSelect } from './modes/StageSelect';
import { BridgeQuest } from './modes/BridgeQuest';
import { HouseBuilder } from './modes/HouseBuilder';
import { FreeCraft } from './modes/FreeCraft';
import type { ModeShell } from './modes/shell';

type Screen = { kind: 'home' } | { kind: 'select'; mode: 'bridge' | 'house' } | { kind: 'stage'; mode: 'bridge' | 'house'; index: number } | { kind: 'craft' };

interface ClearInfo {
  formula: string;
  newBlock?: string;
  newDino?: DinoDef;
}

export default function App() {
  const { data, update, markCleared, reset } = useSave();
  const [screen, setScreen] = useState<Screen>({ kind: 'home' });
  const [parent, setParent] = useState(false);
  const [clear, setClear] = useState<ClearInfo | null>(null);

  useEffect(() => setSoundEnabled(data.sound), [data.sound]);

  const goHome = () => {
    setClear(null);
    setScreen({ kind: 'home' });
  };

  const topBar = (children?: ReactNode) => (
    <TopBar
      onHome={screen.kind === 'home' ? undefined : goHome}
      onParent={() => setParent(true)}
      sound={data.sound}
      setSound={(v) => update((d) => ({ ...d, sound: v }))}
      speed={data.speed}
      setSpeed={(s) => update((d) => ({ ...d, speed: s }))}
    >
      {children}
    </TopBar>
  );

  const onClear = (stageId: string, formula: string) => {
    const before = data.cleared.length;
    const first = !data.cleared.includes(stageId);
    markCleared(stageId);
    const info: ClearInfo = { formula };
    if (first) {
      info.newBlock = UNLOCK_ORDER[before];
      info.newDino = DINOS.find((d) => d.unlockAt === before + 1);
    }
    window.setTimeout(() => setClear(info), 900);
  };

  const shell: ModeShell = { data, update, stepMs: SPEED_MS[data.speed], topBar, onClear };

  let body: ReactNode;
  if (screen.kind === 'home') {
    body = (
      <>
        {topBar()}
        <Home
          cleared={data.cleared}
          hero={data.hero}
          setHero={(h) => update((d) => ({ ...d, hero: h }))}
          onMode={(m: ModeId) => setScreen(m === 'craft' ? { kind: 'craft' } : { kind: 'select', mode: m })}
        />
      </>
    );
  } else if (screen.kind === 'select') {
    const isB = screen.mode === 'bridge';
    body = (
      <>
        {topBar()}
        <StageSelect
          title={isB ? 'はしづくり クエスト' : 'おうちけんちく ビルダー'}
          color={isB ? '#3E8EDE' : '#E98A2E'}
          shade={isB ? '#2A6BAE' : '#B8661A'}
          stages={isB ? bridgeStages : houseStages}
          cleared={data.cleared}
          onPick={(i) => setScreen({ kind: 'stage', mode: screen.mode, index: i })}
        />
      </>
    );
  } else if (screen.kind === 'stage') {
    body =
      screen.mode === 'bridge' ? (
        <BridgeQuest key={`b${screen.index}`} stage={bridgeStages[screen.index]} shell={shell} />
      ) : (
        <HouseBuilder key={`h${screen.index}`} stage={houseStages[screen.index]} shell={shell} />
      );
  } else {
    body = <FreeCraft shell={shell} clearCount={data.cleared.length} />;
  }

  const list = screen.kind === 'stage' ? (screen.mode === 'bridge' ? bridgeStages : houseStages) : [];
  const hasNext = screen.kind === 'stage' && screen.index + 1 < list.length;

  return (
    <div className="flex min-h-screen flex-col bg-cream font-maru text-[#3B2A14]">
      {body}
      {clear && screen.kind === 'stage' && (
        <ClearModal
          formula={clear.formula}
          newBlock={clear.newBlock}
          newDino={clear.newDino}
          onNext={hasNext ? () => { setClear(null); setScreen({ ...screen, index: screen.index + 1 }); } : undefined}
          onRetry={() => {
            setClear(null);
            setScreen({ kind: 'select', mode: screen.mode });
            window.setTimeout(() => setScreen(screen), 0);
          }}
          onSelect={() => {
            setClear(null);
            setScreen({ kind: 'select', mode: screen.mode });
          }}
        />
      )}
      {parent && <ParentMenu onClose={() => setParent(false)} onReset={reset} clearedCount={data.cleared.length} />}
    </div>
  );
}
