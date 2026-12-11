import { useCallback, useEffect, useState } from 'react';
import type { Cmd } from '../engine/types';

export type Speed = 'slow' | 'normal' | 'fast';
export type Hero = 'kid' | 'trex';

export interface Work {
  grid: (string | null)[]; // 16x12 の マス。ブロックid か 'dino:xxx' か null
  savedAt: number;
}

export interface SaveData {
  version: 1;
  cleared: string[];
  sound: boolean;
  speed: Speed;
  hero: Hero;
  programs: Record<string, Cmd[]>; // ステージごとの くみかけプログラム
  works: (Work | null)[]; // 3わく
  draft: (string | null)[] | null; // じゆうクラフトの さくせいちゅう
}

const KEY = 'blockcraft-sansu-v1';

export const CRAFT_W = 16;
export const CRAFT_H = 12;

const DEFAULT: SaveData = {
  version: 1,
  cleared: [],
  sound: true,
  speed: 'normal',
  hero: 'kid',
  programs: {},
  works: [null, null, null],
  draft: null,
};

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const d = JSON.parse(raw) as Partial<SaveData>;
    return { ...DEFAULT, ...d, works: d.works && d.works.length === 3 ? d.works : DEFAULT.works };
  } catch {
    return DEFAULT;
  }
}

export function useSave() {
  const [data, setData] = useState<SaveData>(load);

  // ブラウザに「この アプリの ほぞんデータは けさないで」と たのむ（たいおう している ブラウザだけ）
  useEffect(() => {
    try {
      void navigator.storage?.persist?.();
    } catch {
      /* たいおう していなくても あそびは つづける */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* ほぞんできなくても あそびは つづける */
    }
  }, [data]);

  const update = useCallback((fn: (d: SaveData) => SaveData) => setData((d) => fn(d)), []);

  const markCleared = useCallback(
    (id: string) => update((d) => (d.cleared.includes(id) ? d : { ...d, cleared: [...d.cleared, id] })),
    [update],
  );

  const reset = useCallback(() => setData(DEFAULT), []);

  return { data, update, markCleared, reset };
}

export const SPEED_MS: Record<Speed, number> = { slow: 900, normal: 520, fast: 260 };
