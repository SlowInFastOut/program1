/**
 * ステージデータ（保護者の方が編集する場所）
 * ------------------------------------------------------------
 * ・こどもに見える文字（title / mission / hint）は ひらがな・カタカナ で書いてください。
 * ・parentNote は保護者向けメモです（画面には出ません）。
 * ・ステージを増やすときは、配列にオブジェクトを1つ足すだけで画面に出ます。
 *   id は他とかぶらない文字にしてください（クリア記録の保存に使います）。
 *
 * 【はしづくり のマップの書き方】 map( ... ) の中に左から順に並べます。
 *   ground(n)        … 地面を n マス（キャラは いちばん左の マスから スタート）
 *   pile(n)          … ブロックを n こ ほれる 山（1マス）
 *   river(n)         … 川を n マス
 *   river(n, k)      … 川を n マス。左から k マスは さいしょから 橋がある
 *   chest()          … たからばこ（ゴール）
 *   ※ 1ステージは 合計 25マス くらいまでが 見やすいです。
 *
 * 【けんちく のおてほんの書き方】 blueprint に 上の段から順に文字列を書きます。
 *   '#' = ブロック、'.' = なし。いちばん下の段の 左はしが スタート位置です。
 */
import type { BridgeStage, BridgeTile, HouseStage } from '../engine/types';

const ground = (n = 1): BridgeTile[] => Array.from({ length: n }, () => ({ type: 'ground' as const }));
const pile = (amount: number): BridgeTile[] => [{ type: 'pile', amount }];
const river = (n: number, built = 0): BridgeTile[] =>
  Array.from({ length: n }, (_, i) => ({ type: 'river' as const, built: i < built }));
const chest = (): BridgeTile[] => [{ type: 'chest' }];
const map = (...parts: BridgeTile[][]): BridgeTile[] => parts.flat();

// ============================================================
// モード1：はしづくりクエスト（全8ステージ）
// ============================================================
export const bridgeStages: BridgeStage[] = [
  {
    id: 'b1',
    num: 1,
    title: 'はじめての はし',
    mission: 'かわは 3マス。ブロックを 3こ もっているよ。はしを かけて たからばこへ いこう！',
    formula: '3こ で 3マス',
    startBlocks: 3,
    tiles: map(ground(1), river(3), ground(1), chest()),
    tools: ['forward', 'bridge'],
    hint: '「はしを おく」を 3かいに して、さいごに 「すすむ」で たからばこへ。',
    parentNote: '1〜5の数の導入。操作に慣れるウォームアップ。正解例: はしをおく3 → すすむ2',
  },
  {
    id: 'b2',
    num: 2,
    title: '10の まとまり',
    mission: 'かわは 10マス。いま 6こ もっているよ。あと なんこ ほれば いいかな？',
    formula: '10 − 6 = 4',
    startBlocks: 6,
    tiles: map(pile(9), river(10), chest()),
    tools: ['forward', 'dig', 'bridge'],
    hint: 'ゲージの 10まで、あと なんマス あいているかな？',
    parentNote: '10の補数。正解例: ほる4 → はしをおく10 → すすむ1。山には9個あるので掘りすぎも起こりうる（やさしく「おおいよ」と出ます）',
  },
  {
    id: 'b3',
    num: 3,
    title: 'ふたつの やま',
    mission: 'やまが 2つ あるよ。3こ と 4こ。ぜんぶ ほったら、なんマスの はしが できるかな？',
    formula: '3 + 4 = 7',
    startBlocks: 0,
    tiles: map(ground(1), pile(3), ground(1), pile(4), river(7), chest()),
    tools: ['forward', 'dig', 'bridge'],
    hint: 'やまの うえで 「ほる」。ほった かずを あわせると かわの ながさに なるよ。',
    parentNote: '10までのたし算。正解例: すすむ1 → ほる3 → すすむ2 → ほる4 → はしをおく7 → すすむ1',
  },
  {
    id: 'b4',
    num: 4,
    title: 'くりあがり その1',
    mission: 'いま 8こ もっているよ。かわは 13マス。あと 5こ ほったら わたれるかな？',
    formula: '8 + 5 = 13',
    startBlocks: 8,
    tiles: map(pile(10), river(13), chest()),
    tools: ['forward', 'dig', 'bridge'],
    hint: '「はしを おく」は 10まで。10 と 3 に わけて ならべてみよう。',
    parentNote: 'くり上がりのたし算。回数の上限が10なので「10＋3」と分けて組む必要があり、10のまとまりを意識できる',
  },
  {
    id: 'b5',
    num: 5,
    title: 'くりあがり その2',
    mission: 'やまは 9こ と 7こ。ぜんぶ あつめて 16マスの ながい はしを かけよう！',
    formula: '9 + 7 = 16',
    startBlocks: 0,
    tiles: map(pile(9), ground(1), pile(7), river(16), chest()),
    tools: ['forward', 'dig', 'bridge'],
    hint: '9 は あと 1で 10。7 から 1 もらうと…？ はしは 10 と 6 に わけよう。',
    parentNote: 'くり上がり（9+7=16）。正解例: ほる9 → すすむ2 → ほる7 → はしをおく10 → はしをおく6 → すすむ1',
  },
  {
    id: 'b6',
    num: 6,
    title: 'くりさがり その1',
    mission: 'かわは 15マス。もう 7マス はしが あるよ。あと なんこ ほれば わたれるかな？',
    formula: '15 − 7 = 8',
    startBlocks: 0,
    tiles: map(pile(10), river(15, 7), chest()),
    tools: ['forward', 'dig', 'bridge'],
    hint: 'はしの うえは 「すすむ」で あるけるよ。8マス目から かぞえてみよう。',
    parentNote: 'くり下がりのひき算（数えたし）。正解例: ほる8 → すすむ7 → はしをおく8 → すすむ1',
  },
  {
    id: 'b7',
    num: 7,
    title: 'くりさがり その2',
    mission: 'ブロックを 14こ もっているよ。6こ つかって はしを かけたら、のこりは なんこ？ のこりで つぎの はしも かけよう！',
    formula: '14 − 6 = 8',
    startBlocks: 14,
    tiles: map(ground(1), river(6), ground(1), river(8), chest()),
    tools: ['forward', 'bridge'],
    hint: 'さいしょの かわは 6マス。のこりの ブロックで 2つめの かわを わたろう。',
    parentNote: 'くり下がり（14−6=8）。正解例: はしをおく6 → すすむ1 → はしをおく8 → すすむ1',
  },
  {
    id: 'b8',
    num: 8,
    title: 'だいぼうけん',
    mission: '6こ もっているよ。かわは なんと 20マス！ やまで ブロックを あつめて、「くりかえす」で いっきに はしを かけよう！',
    formula: '6 + 9 + 5 = 20 ／ 5 × 4 = 20',
    startBlocks: 6,
    tiles: map(pile(9), ground(1), pile(10), river(20), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: '6 と 9 で 15。20 まで あと 5。「くりかえす 4かい」の なかに 「はしを おく 5」を いれてみよう。',
    parentNote: '総合（最大20）。正解例: ほる9 → すすむ2 → ほる5 → くりかえす4〔はしをおく5〕 → すすむ1',
  },
];

// ============================================================
// モード2：おうちけんちくビルダー（全5ステージ）
// ============================================================
export const houseStages: HouseStage[] = [
  {
    id: 'h1',
    num: 1,
    title: 'かべ',
    mission: 'よこに 3こ、それを 2だん。おてほんと おなじ かべを つくろう！',
    formula: '3こ が 2だん で 6こ',
    blueprint: ['###', '###'],
    block: 'brick',
    tools: ['right', 'left', 'up', 'place'],
    hint: 'おく → みぎ → おく → みぎ → おく。そのあと うえに あがって、ひだりに もどろう。',
    parentNote: 'たて・よこを数える。上の段は「ひだり」に戻ってから同じ並べ方でもOK',
  },
  {
    id: 'h2',
    num: 2,
    title: 'かいだん',
    mission: 'したから 4こ、3こ、2こ、1こ。かいだんを つくろう！ ぜんぶで なんこ かな？',
    formula: '4 + 3 + 2 + 1 = 10',
    blueprint: ['...#', '..##', '.###', '####'],
    block: 'stone',
    tools: ['right', 'left', 'up', 'place'],
    hint: 'みぎから じゅんばんに つむと かんたんだよ。',
    parentNote: '合計10（10のまとまり）',
  },
  {
    id: 'h3',
    num: 3,
    title: 'ツインタワー',
    mission: 'おなじ たかさの タワーを 2ほん！ ひだりと みぎで おなじ かたちに なるかな？',
    formula: '5 + 5 = 10',
    blueprint: ['#...#', '#...#', '#...#', '#...#', '#...#'],
    block: 'stone',
    tools: ['right', 'left', 'up', 'place', 'repeat'],
    hint: '「くりかえす 5かい」の なかに おく → みぎ4 → おく → うえ → ひだり4 を いれてみよう。',
    parentNote: '左右対称。1段分の手順を「くりかえす」でまとめる体験',
  },
  {
    id: 'h4',
    num: 4,
    title: 'さんかくやねの おうち',
    mission: 'かべは 5こずつ 2だん。やねは 3こ と 1こ。ぜんぶで なんこの おうちかな？',
    formula: '5 + 5 + 3 + 1 = 14',
    blueprint: ['..#..', '.###.', '#####', '#####'],
    block: 'wood',
    tools: ['right', 'left', 'up', 'place', 'repeat'],
    hint: 'まんなかで おりかえすと ひだりと みぎが おなじ。やねは 1つ みぎに ずらして はじめよう。',
    parentNote: '左右対称と合計（10+4=14）',
  },
  {
    id: 'h5',
    num: 5,
    title: 'おおきな おしろ',
    mission: '4こずつ 4だんで おしろを つくって、うえの はしっこに 1こずつ のせよう！',
    formula: '4 × 4 = 16、16 + 2 = 18',
    blueprint: ['#..#', '####', '####', '####', '####'],
    block: 'stone',
    tools: ['right', 'left', 'up', 'place', 'repeat'],
    hint: '1だん つくったら うえに あがって ひだりに もどる。それを 「くりかえす」で 4かい！',
    parentNote: 'まとまり（4こずつ4だん=16）＋2=18。くりかえしの総合',
  },
];
