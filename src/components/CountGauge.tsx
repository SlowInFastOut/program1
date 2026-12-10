/**
 * 「もっている」「ひつよう」の かずを しめす ゲージ。
 * 5こごとに すきま、10こごとに いろを すこし かえて、10の まとまりが ひとめで わかるようにする。
 */
export function CountGauge({
  label,
  value,
  cells,
  color,
  color10,
  numColor,
}: {
  label: string;
  value: number;
  cells: number; // マスの かず
  color: string;
  color10: string; // 11こめ いこうの いろ
  numColor: string;
}) {
  const n = Math.max(cells, value);
  return (
    <div className="flex items-center gap-2 rounded-xl border-[3px] border-grass-600 bg-cream px-2 py-1 font-bold text-[#3B2A14]">
      <span className="whitespace-nowrap text-sm">{label}</span>
      <div className="flex flex-wrap items-center" style={{ maxWidth: 280 }} aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className="inline-block rounded-[3px] transition-colors duration-200"
            style={{
              width: 11,
              height: 16,
              marginLeft: i === 0 ? 0 : i % 10 === 0 ? 8 : i % 5 === 0 ? 5 : 1.5,
              background: i < value ? (i >= 10 ? color10 : color) : '#FFFFFF',
              border: `1.5px solid ${i < value ? '#8A5A2B' : '#C9B28A'}`,
            }}
          />
        ))}
      </div>
      <span className="min-w-[2ch] text-right text-2xl leading-none tabular-nums" style={{ color: numColor }} aria-label={`${label} ${value}`}>
        {value}
      </span>
    </div>
  );
}
