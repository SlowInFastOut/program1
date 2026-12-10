import { BLOCKS, type DinoDef } from '../data/blocks';
import { BlockIcon } from './Block';
import { DINO_SPRITES, SpriteIcon } from './sprites';

/** クリアの おいわい。てんめつ なし、ゆっくり ポップ。 */
export function ClearModal({
  formula,
  newBlock,
  newDino,
  onNext,
  onRetry,
  onSelect,
}: {
  formula: string;
  newBlock?: string;
  newDino?: DinoDef;
  onNext?: () => void;
  onRetry: () => void;
  onSelect: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#3B2A14]/40 p-4">
      <div className="animate-pop w-full max-w-md rounded-3xl border-[5px] border-wood-700 bg-cream p-5 text-center shadow-xl">
        <div className="text-4xl font-bold text-[#E98A2E]">ぴったり！</div>
        <div className="mt-2 rounded-xl bg-white px-3 py-2 text-2xl font-bold tabular-nums text-[#3B2A14]">{formula}</div>
        {(newBlock || newDino) && (
          <div className="mt-4 rounded-2xl border-[3px] border-dashed border-[#E9A23B] bg-[#FFF6CF] p-3">
            <div className="text-base font-bold text-[#8A5A2B]">あたらしい なかまが ふえたよ！</div>
            <div className="mt-2 flex items-end justify-center gap-6">
              {newBlock && (
                <div className="flex flex-col items-center gap-1">
                  <BlockIcon id={newBlock} size={56} />
                  <span className="font-bold text-[#5B3A1E]">{BLOCKS[newBlock]?.name}</span>
                </div>
              )}
              {newDino && (
                <div className="flex flex-col items-center gap-1">
                  <SpriteIcon def={DINO_SPRITES[newDino.id]} size={72} />
                  <span className="font-bold text-[#5B3A1E]">{newDino.name}</span>
                </div>
              )}
            </div>
          </div>
        )}
        <div className="mt-5 flex flex-col gap-2">
          {onNext && (
            <button className="btn-press h-14 rounded-2xl bg-[#4CAF50] text-xl font-bold text-white" style={{ borderBottom: '6px solid #2E7D32' }} onClick={onNext}>
              ▶ つぎの ステージ
            </button>
          )}
          <div className="flex gap-2">
            <button className="btn-press h-12 flex-1 rounded-2xl border-[3px] border-wood-300 bg-white text-base font-bold text-[#6B4E2A]" onClick={onRetry}>
              もういちど
            </button>
            <button className="btn-press h-12 flex-1 rounded-2xl border-[3px] border-wood-300 bg-white text-base font-bold text-[#6B4E2A]" onClick={onSelect}>
              ステージを えらぶ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
