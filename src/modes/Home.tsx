import type { ReactNode } from 'react';
import { DINOS, STARTER_BLOCKS, UNLOCK_ORDER } from '../data/blocks';
import { bridgeStages, houseStages } from '../data/stages';
import { DINO_SPRITES, SpriteIcon, heroSprite } from '../components/sprites';
import type { Hero } from '../store/progress';
import * as sfx from '../audio/sound';

export type ModeId = 'bridge' | 'house' | 'craft';

function Stars({ total, done }: { total: number; done: number }) {
  return (
    <div className="mt-1 text-base tracking-wider" aria-label={`${done} / ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ color: i < done ? '#FFE27A' : 'rgba(255,255,255,.45)' }}>
          ★
        </span>
      ))}
    </div>
  );
}

export function Home({
  cleared,
  hero,
  setHero,
  onMode,
}: {
  cleared: string[];
  hero: Hero;
  setHero: (h: Hero) => void;
  onMode: (m: ModeId) => void;
}) {
  const bDone = bridgeStages.filter((s) => cleared.includes(s.id)).length;
  const hDone = houseStages.filter((s) => cleared.includes(s.id)).length;
  const n = cleared.length;

  const mode = (id: ModeId, bg: string, shade: string, title: string, sub: ReactNode, pic: ReactNode) => (
    <button
      className="btn-press flex flex-col items-center rounded-3xl p-4 text-white"
      style={{ background: bg, borderBottom: `8px solid ${shade}` }}
      onClick={() => {
        sfx.tap();
        onMode(id);
      }}
    >
      {pic}
      <span className="mt-2 text-2xl font-bold">{title}</span>
      {sub}
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4">
      <h1 className="text-center text-3xl font-bold text-[#5B3A1E] sm:text-4xl">ブロック さんすう クラフト</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {mode(
          'bridge',
          '#3E8EDE',
          '#2A6BAE',
          'はしづくり',
          <Stars total={bridgeStages.length} done={bDone} />,
          <svg viewBox="0 0 60 36" width="120" height="72" aria-hidden="true">
            <rect x="0" y="22" width="12" height="14" fill="#6CC24A" />
            <rect x="48" y="22" width="12" height="14" fill="#6CC24A" />
            <rect x="12" y="26" width="36" height="10" fill="#7FC0F0" />
            <g fill="#E9A23B" stroke="#8A5A2B">
              <rect x="12" y="20" width="9" height="6" />
              <rect x="21" y="20" width="9" height="6" />
              <rect x="30" y="20" width="9" height="6" />
              <rect x="39" y="20" width="9" height="6" />
            </g>
            <rect x="50" y="12" width="9" height="8" fill="#FFD54A" />
          </svg>,
        )}
        {mode(
          'house',
          '#E98A2E',
          '#B8661A',
          'おうちけんちく',
          <Stars total={houseStages.length} done={hDone} />,
          <svg viewBox="0 0 60 36" width="120" height="72" aria-hidden="true">
            <g fill="#C0392B" stroke="#7A2318">
              <rect x="24" y="2" width="12" height="7" />
              <rect x="18" y="9" width="24" height="7" />
            </g>
            <g fill="#F3E6CC" stroke="#8A5A2B">
              <rect x="14" y="16" width="8" height="8" />
              <rect x="22" y="16" width="8" height="8" />
              <rect x="30" y="16" width="8" height="8" />
              <rect x="38" y="16" width="8" height="8" />
              <rect x="14" y="24" width="8" height="8" />
              <rect x="38" y="24" width="8" height="8" />
            </g>
            <rect x="22" y="24" width="16" height="8" fill="#8A5A2B" />
          </svg>,
        )}
        {mode(
          'craft',
          '#8E5BD0',
          '#6A3FA6',
          'じゆうクラフト',
          <div className="mt-1 text-base">ブロック {STARTER_BLOCKS.length + Math.min(n, UNLOCK_ORDER.length)}しゅるい</div>,
          <svg viewBox="0 0 60 36" width="120" height="72" aria-hidden="true">
            <rect x="6" y="24" width="8" height="8" fill="#6CC24A" />
            <rect x="14" y="24" width="8" height="8" fill="#9B6B43" />
            <rect x="22" y="16" width="8" height="8" fill="#7FDBFF" />
            <rect x="30" y="8" width="8" height="8" fill="#FFD54A" />
            <rect x="38" y="16" width="8" height="8" fill="#FF7EB6" />
            <rect x="46" y="24" width="8" height="8" fill="#B8B8B8" />
          </svg>,
        )}
      </div>

      <div className="rounded-3xl border-4 border-wood-700 bg-white p-4">
        <div className="text-lg font-bold text-[#5B3A1E]">だれで あそぶ？</div>
        <div className="mt-2 flex gap-3">
          {(['kid', 'trex'] as Hero[]).map((h) => (
            <button
              key={h}
              onClick={() => {
                sfx.tap();
                setHero(h);
              }}
              aria-pressed={hero === h}
              className={`btn-press flex flex-1 flex-col items-center gap-1 rounded-2xl border-4 p-3 ${hero === h ? 'border-[#4CAF50] bg-[#F1FAEA]' : 'border-[#E5D3B3] bg-cream'}`}
            >
              <SpriteIcon def={heroSprite(h)} size={56} />
              <span className="text-lg font-bold text-[#5B3A1E]">{h === 'kid' ? 'ぼうけんキッズ' : 'ちびティラノ'}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-4 border-wood-700 bg-[#F1FAEA] p-4">
        <div className="text-lg font-bold text-[#2E6B1A]">きょうりゅうの なかま</div>
        <div className="mt-2 flex flex-wrap items-end gap-4">
          {DINOS.map((d) => {
            const got = d.unlockAt <= n;
            return (
              <div key={d.id} className="flex flex-col items-center" style={{ filter: got ? undefined : 'brightness(0) opacity(0.25)' }}>
                <SpriteIcon def={DINO_SPRITES[d.id]} size={64} />
                <span className="text-sm font-bold text-[#2E6B1A]" style={{ filter: 'none' }}>
                  {got ? d.name : '？'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-center text-xs text-[#A08660]">ほごしゃの かたへ：🏠 ボタンを 2びょう ながおしすると せってい がめんが ひらきます</p>
    </div>
  );
}
