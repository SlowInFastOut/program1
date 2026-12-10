import { useState } from 'react';
import { bridgeStages, houseStages } from '../data/stages';

/** 保護者メニュー（ホームボタン長押しで開く）。ここだけ漢字を使う。 */
export function ParentMenu({ onClose, onReset, clearedCount }: { onClose: () => void; onReset: () => void; clearedCount: number }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 text-[#333] shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">保護者メニュー</h2>
          <button className="rounded-lg border px-3 py-1" onClick={onClose}>
            閉じる
          </button>
        </div>
        <p className="mt-2 text-sm text-[#555]">
          クリア済み: {clearedCount} / {bridgeStages.length + houseStages.length} ステージ。進み具合・作品はこの端末のブラウザ（localStorage）に保存されています。
        </p>

        <h3 className="mt-4 font-bold">ステージと正解例</h3>
        <p className="text-sm text-[#555]">
          ステージの追加・難易度調整は <code className="rounded bg-[#f3f3f3] px-1">src/data/stages.ts</code> を編集してください。
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          {[...bridgeStages.map((s) => ({ ...s, mode: '橋' })), ...houseStages.map((s) => ({ ...s, mode: '建築' }))].map((s) => (
            <li key={s.id} className="rounded border border-[#eee] px-2 py-1">
              <span className="font-bold">
                {s.mode}{s.num}「{s.title}」 {s.formula}
              </span>
              {s.parentNote && <div className="text-[#666]">{s.parentNote}</div>}
            </li>
          ))}
        </ul>

        <h3 className="mt-4 font-bold">データの初期化</h3>
        {!confirm ? (
          <button className="mt-1 rounded-lg border border-[#d66] px-3 py-2 text-[#b33]" onClick={() => setConfirm(true)}>
            進み具合と作品をすべて消す…
          </button>
        ) : (
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm">クリア記録・アンロック・作品がすべて消えます。元に戻せません。</span>
            <button className="rounded-lg bg-[#c44] px-3 py-2 text-white" onClick={() => { onReset(); setConfirm(false); onClose(); }}>
              消す
            </button>
            <button className="rounded-lg border px-3 py-2" onClick={() => setConfirm(false)}>
              やめる
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
