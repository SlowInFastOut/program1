/**
 * じゆうクラフトで つかう ブロックと きょうりゅう。
 * unlockOrder の じゅんばんに、ステージを 1つ クリアするごとに 1しゅるい ふえます。
 */
export type BlockPattern = 'plain' | 'grass' | 'wood' | 'brick' | 'glass' | 'door' | 'flower' | 'lamp' | 'water' | 'diamond' | 'gold' | 'rainbow' | 'stone' | 'sand' | 'snow' | 'leaf' | 'ore';

export interface BlockDef {
  id: string;
  name: string; // ひらがな・カタカナ
  base: string; // ベースの いろ
  light: string; // うえの ハイライト
  dark: string; // ふち
  pattern: BlockPattern;
}

export const BLOCKS: Record<string, BlockDef> = {
  dirt: { id: 'dirt', name: 'つち', base: '#9B6B43', light: '#B8875A', dark: '#6E4A2C', pattern: 'plain' },
  stone: { id: 'stone', name: 'いし', base: '#A3A7AD', light: '#C3C7CC', dark: '#6F7378', pattern: 'stone' },
  grass: { id: 'grass', name: 'くさ', base: '#9B6B43', light: '#7BC74D', dark: '#4E8A2C', pattern: 'grass' },
  leaf: { id: 'leaf', name: 'き', base: '#4FA83D', light: '#73C95A', dark: '#2F6E22', pattern: 'leaf' },
  wood: { id: 'wood', name: 'もくざい', base: '#D9A066', light: '#E8BC86', dark: '#8A5A2B', pattern: 'wood' },
  brick: { id: 'brick', name: 'レンガ', base: '#C8553D', light: '#DE7A5F', dark: '#8A3322', pattern: 'brick' },
  glass: { id: 'glass', name: 'ガラス', base: '#D6F1FF', light: '#FFFFFF', dark: '#8EC5E0', pattern: 'glass' },
  door: { id: 'door', name: 'ドア', base: '#A86B32', light: '#C98A4B', dark: '#6B4220', pattern: 'door' },
  flower: { id: 'flower', name: 'はな', base: '#7BC74D', light: '#9BDB70', dark: '#4E8A2C', pattern: 'flower' },
  lamp: { id: 'lamp', name: 'ランプ', base: '#FFE08A', light: '#FFF3C4', dark: '#C9971A', pattern: 'lamp' },
  water: { id: 'water', name: 'みず', base: '#4FA8E8', light: '#8FD0FF', dark: '#2C7BC0', pattern: 'water' },
  sand: { id: 'sand', name: 'すな', base: '#EED9A0', light: '#F8EBC4', dark: '#C9B070', pattern: 'sand' },
  snow: { id: 'snow', name: 'ゆき', base: '#F4F8FF', light: '#FFFFFF', dark: '#B9C7DD', pattern: 'snow' },
  cloud: { id: 'cloud', name: 'くも', base: '#FFFFFF', light: '#FFFFFF', dark: '#C9DDF0', pattern: 'snow' },
  sakura: { id: 'sakura', name: 'さくら', base: '#F7B6CC', light: '#FCD9E5', dark: '#D97A9C', pattern: 'leaf' },
  pumpkin: { id: 'pumpkin', name: 'かぼちゃ', base: '#F2922E', light: '#F8B565', dark: '#B8611A', pattern: 'wood' },
  diamond: { id: 'diamond', name: 'ダイヤ', base: '#7FE3E0', light: '#C9FFFD', dark: '#2FA6A2', pattern: 'diamond' },
  gold: { id: 'gold', name: 'きん', base: '#F5C431', light: '#FFE27A', dark: '#B8860B', pattern: 'gold' },
  rainbow: { id: 'rainbow', name: 'にじ', base: '#FF8FA3', light: '#FFFFFF', dark: '#9A6BD0', pattern: 'rainbow' },
  ore: { id: 'ore', name: 'こうせき', base: '#A3A7AD', light: '#C3C7CC', dark: '#6F7378', pattern: 'ore' },
  plank: { id: 'plank', name: 'はし', base: '#E9A23B', light: '#F4C76A', dark: '#8A5A2B', pattern: 'wood' },
};

/** さいしょから つかえる ブロック */
export const STARTER_BLOCKS = ['dirt', 'stone'];

/** クリアするごとに ふえる ブロック（16ステージぶん） */
export const UNLOCK_ORDER = ['grass', 'leaf', 'brick', 'glass', 'door', 'flower', 'lamp', 'water', 'sand', 'snow', 'cloud', 'sakura', 'pumpkin', 'diamond', 'gold', 'rainbow'];

// ---- きょうりゅう ----
export type DinoId = 'trex' | 'tricera' | 'stego' | 'ptera' | 'brachio' | 'ankylo';

export interface DinoDef {
  id: DinoId;
  name: string;
  unlockAt: number; // ぜんぶで なんステージ クリアしたら なかまに なるか（0 = さいしょから）
}

export const DINOS: DinoDef[] = [
  { id: 'trex', name: 'ちびティラノ', unlockAt: 0 },
  { id: 'tricera', name: 'トリケラ', unlockAt: 0 },
  { id: 'stego', name: 'ステゴ', unlockAt: 2 },
  { id: 'ptera', name: 'プテラ', unlockAt: 4 },
  { id: 'brachio', name: 'ブラキオ', unlockAt: 7 },
  { id: 'ankylo', name: 'アンキロ', unlockAt: 10 },
];

export function unlockedBlocks(clearCount: number): string[] {
  return [...STARTER_BLOCKS, ...UNLOCK_ORDER.slice(0, clearCount)];
}

export function unlockedDinos(clearCount: number): DinoDef[] {
  return DINOS.filter((d) => d.unlockAt <= clearCount);
}
