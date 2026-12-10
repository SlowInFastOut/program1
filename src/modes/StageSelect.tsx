import * as sfx from '../audio/sound';

export function StageSelect({
  title,
  color,
  shade,
  stages,
  cleared,
  onPick,
}: {
  title: string;
  color: string;
  shade: string;
  stages: { id: string; num: number; title: string }[];
  cleared: string[];
  onPick: (index: number) => void;
}) {
  const nextIdx = stages.findIndex((s) => !cleared.includes(s.id));
  return (
    <div className="mx-auto w-full max-w-4xl p-4">
      <h2 className="mb-4 text-center text-3xl font-bold text-[#5B3A1E]">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stages.map((s, i) => {
          const done = cleared.includes(s.id);
          const isNext = i === nextIdx;
          return (
            <button
              key={s.id}
              onClick={() => {
                sfx.tap();
                onPick(i);
              }}
              className={`btn-press relative flex flex-col items-center gap-1 rounded-3xl p-4 text-white ${isNext ? 'ring-8 ring-[#FFE58A]' : ''}`}
              style={{ background: color, borderBottom: `7px solid ${shade}` }}
            >
              {isNext && <span className="absolute -top-3 rounded-full bg-[#FFC531] px-3 py-0.5 text-sm font-bold text-[#5B3A1E]">つぎは これ！</span>}
              <span className="text-5xl font-bold">{s.num}</span>
              <span className="text-base font-bold">{s.title}</span>
              <span className="text-2xl" style={{ color: done ? '#FFE27A' : 'rgba(255,255,255,.4)' }}>
                ★
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
