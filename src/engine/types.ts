// ---- めいれいブロック ----
export type CmdKind =
  | 'forward' // まえに すすむ（はしづくり）
  | 'dig' // ほる
  | 'bridge' // はしを おく
  | 'right' // みぎに すすむ（けんちく）
  | 'left' // ひだりに すすむ
  | 'up' // うえに あがる
  | 'down' // したに さがる（予備。今のステージでは未使用）
  | 'place' // ブロックを おく
  | 'repeat'; // 〇かい くりかえす

export interface Cmd {
  id: string;
  kind: CmdKind;
  count: number; // 1〜10
  body?: Cmd[]; // repeat のときだけ（入れ子は1段まで）
}

// ---- はしづくりクエスト ----
export type BridgeTile =
  | { type: 'ground' }
  | { type: 'pile'; amount: number } // ほれる ブロックの山
  | { type: 'river'; built?: boolean } // 川（built=true なら最初から橋がある）
  | { type: 'chest' }; // たからばこ（ゴール）

export interface BridgeStage {
  id: string;
  num: number;
  title: string; // こども向け（ひらがな）
  mission: string; // ナビ恐竜がしゃべる ミッション文（ひらがな）
  formula: string; // クリア時に見せる しき（例: "8 + 5 = 13"）
  startBlocks: number; // さいしょに もっている ブロック
  tiles: BridgeTile[];
  leftover?: number; // たからばこに着いたとき のこっているべき数（ふつう 0）
  tools: CmdKind[]; // つかえる めいれい
  hint: string; // 「ヒント」ボタンで出る ことば
  parentNote?: string; // 保護者むけメモ（漢字OK・こどもには表示しない）
}

// ---- おうちけんちくビルダー ----
export interface HouseStage {
  id: string;
  num: number;
  title: string;
  mission: string;
  formula: string;
  // おてほん。上の行が上の段。'#' = ブロック, '.' = なし。左下が スタート位置(0,0)
  blueprint: string[];
  block: string; // つかう ブロックの種類（blocks.ts の id）
  tools: CmdKind[];
  hint: string;
  parentNote?: string;
}

// ---- 実行フレーム ----
export type SoundKind = 'step' | 'dig' | 'place' | 'bump' | 'open';

export interface Frame<S> {
  state: S;
  activeId?: string; // いま うごいている めいれい
  repeatId?: string; // くりかえしの そと がわ
  repeatIter?: number; // くりかえしの なんかいめ
  sound?: SoundKind;
  note?: number; // 木琴の音の高さ（数に合わせて上がる）
}

export interface Outcome {
  kind: 'clear' | 'hint';
  message: string;
  diff?: number; // たりない(+)/おおい(-) の数
}
