export function RunControls({
  running,
  onRun,
  onStop,
  onReset,
  onHint,
}: {
  running: boolean;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  onHint: () => void;
}) {
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-center gap-3 border-t-4 border-wood-700 bg-wood-200 px-3 py-3">
      {!running ? (
        <button className="btn-press flex h-16 items-center gap-2 rounded-2xl bg-[#4CAF50] px-10 text-2xl font-bold text-white" style={{ borderBottom: '7px solid #2E7D32' }} onClick={onRun}>
          ▶ うごかす
        </button>
      ) : (
        <button className="btn-press flex h-16 items-center gap-2 rounded-2xl bg-[#F2A83B] px-10 text-2xl font-bold text-white" style={{ borderBottom: '7px solid #B8741A' }} onClick={onStop}>
          ⏸ とめる
        </button>
      )}
      <button className="btn-press flex h-14 items-center gap-1 rounded-2xl border-[3px] border-wood-300 bg-white px-5 text-lg font-bold text-[#6B4E2A]" onClick={onReset}>
        ↺ はじめから
      </button>
      <button className="btn-press flex h-14 items-center gap-1 rounded-2xl border-[3px] border-[#8FB8DE] bg-white px-5 text-lg font-bold text-[#2C5F8A]" onClick={onHint}>
        💡 ヒント
      </button>
    </div>
  );
}
