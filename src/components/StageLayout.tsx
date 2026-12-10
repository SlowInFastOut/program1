import type { ReactNode } from 'react';

/**
 * ステージ がめんの レイアウト（はしづくり・けんちく きょうつう）。
 * ・よこむき（lg〜）：ひだり＝ミッション・ばめん・うごかすボタン、みぎ＝めいれいと プログラム（うえから したまで ぜんぶ）
 * ・たてむき：うえ＝ミッション・ばめん、まんなか＝めいれいと プログラム、した＝うごかすボタン
 * がめん ぜんたいは 1がめんに おさめ、スクロールするのは プログラムの わくの なか だけ。
 */
export function StageLayout({
  topBar,
  badge,
  badgeColor,
  title,
  navigator,
  scene,
  editor,
  controls,
}: {
  topBar: ReactNode;
  badge: string;
  badgeColor: string;
  title: string;
  navigator: ReactNode;
  scene: ReactNode;
  editor: ReactNode;
  controls: ReactNode;
}) {
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      {topBar}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-w-0 shrink-0 flex-col lg:min-h-0 lg:flex-1 lg:shrink">
          <div className="flex shrink-0 items-center gap-2 px-3 pt-2">
            <span className="rounded-lg px-3 py-1 text-base font-bold text-white" style={{ background: badgeColor }}>
              {badge}
            </span>
            <span className="text-lg font-bold text-[#5B3A1E]">{title}</span>
          </div>
          <div className="shrink-0 px-3 pt-1">{navigator}</div>
          <div className="flex max-h-[32dvh] min-h-0 min-w-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-wood-700 bg-[#BFE6FF] mx-2 mt-2 sm:mx-3 lg:max-h-none lg:flex-1">
            {scene}
          </div>
          <div className="hidden shrink-0 pt-2 lg:block">{controls}</div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border-4 border-wood-700 bg-wood-100 p-2 m-2 sm:m-3 lg:my-2 lg:ml-0 lg:w-[380px] lg:flex-none">
          {editor}
        </div>
        <div className="shrink-0 lg:hidden">{controls}</div>
      </div>
    </div>
  );
}
