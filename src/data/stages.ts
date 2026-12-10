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
    hint: '「はしを おく」で まえに 1こ。「すすむ」で のる。これを 3かい やって、さいごに 「すすむ」で たからばこへ。',
    parentNote: '1〜5の数の導入。操作に慣れるウォームアップ。「はしをおく」は置くだけで進まない（建築の「ブロックをおく」と同じ）。正解例: (はしをおく → すすむ1)×3 → すすむ2',
  },
  {
    id: 'b2',
    num: 2,
    title: '10の まとまり',
    mission: 'かわは 10マス。いま 6こ もっているよ。あと なんこ ほれば いいかな？',
    formula: '10 − 6 = 4',
    startBlocks: 6,
    tiles: map(pile(9), river(10), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: 'ゲージの 10まで、あと なんマス あいているかな？',
    parentNote: '10の補数。正解例: ほる4 → くりかえす10〔はしをおく・すすむ1〕 → すすむ1。山には9個あるので掘りすぎも起こりうる（やさしく「おおいよ」と出ます）',
  },
  {
    id: 'b3',
    num: 3,
    title: 'ふたつの やま',
    mission: 'やまが 2つ あるよ。3こ と 4こ。ぜんぶ ほったら、なんマスの はしが できるかな？',
    formula: '3 + 4 = 7',
    startBlocks: 0,
    tiles: map(ground(1), pile(3), ground(1), pile(4), river(7), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: 'やまの うえで 「ほる」。ほった かずを あわせると かわの ながさに なるよ。',
    parentNote: '10までのたし算。正解例: すすむ1 → ほる3 → すすむ2 → ほる4 → くりかえす7〔はしをおく・すすむ1〕 → すすむ1',
  },
  {
    id: 'b4',
    num: 4,
    title: 'くりあがり その1',
    mission: 'いま 8こ もっているよ。かわは 13マス。あと 5こ ほったら わたれるかな？',
    formula: '8 + 5 = 13',
    startBlocks: 8,
    tiles: map(pile(10), river(13), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: '「くりかえす」は 10かいまで。10 と 3 に わけて ならべてみよう。',
    parentNote: 'くり上がりのたし算。回数の上限が10なので「くりかえす10＋くりかえす3」と分けて組む必要があり、10のまとまりを意識できる。正解例: ほる5 → くりかえす10〔はしをおく・すすむ1〕 → くりかえす3〔同〕 → すすむ1',
  },
  {
    id: 'b5',
    num: 5,
    title: 'くりあがり その2',
    mission: 'やまは 9こ と 7こ。ぜんぶ あつめて 16マスの ながい はしを かけよう！',
    formula: '9 + 7 = 16',
    startBlocks: 0,
    tiles: map(pile(9), ground(1), pile(7), river(16), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: '9 は あと 1で 10。7 から 1 もらうと…？ 「くりかえす」は 10 と 6 に わけよう。',
    parentNote: 'くり上がり（9+7=16）。正解例: ほる9 → すすむ2 → ほる7 → くりかえす10〔はしをおく・すすむ1〕 → くりかえす6〔同〕 → すすむ1',
  },
  {
    id: 'b6',
    num: 6,
    title: 'くりさがり その1',
    mission: 'かわは 15マス。もう 7マス はしが あるよ。あと なんこ ほれば わたれるかな？',
    formula: '15 − 7 = 8',
    startBlocks: 0,
    tiles: map(pile(10), river(15, 7), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: 'はしの うえは 「すすむ」で あるけるよ。8マス目から かぞえてみよう。',
    parentNote: 'くり下がりのひき算（数えたし）。正解例: ほる8 → すすむ7 → くりかえす8〔はしをおく・すすむ1〕 → すすむ1',
  },
  {
    id: 'b7',
    num: 7,
    title: 'くりさがり その2',
    mission: 'ブロックを 14こ もっているよ。6こ つかって はしを かけたら、のこりは なんこ？ のこりで つぎの はしも かけよう！',
    formula: '14 − 6 = 8',
    startBlocks: 14,
    tiles: map(ground(1), river(6), ground(1), river(8), chest()),
    tools: ['forward', 'bridge', 'repeat'],
    hint: 'さいしょの かわは 6マス。のこりの ブロックで 2つめの かわを わたろう。',
    parentNote: 'くり下がり（14−6=8）。正解例: くりかえす6〔はしをおく・すすむ1〕 → すすむ1 → くりかえす8〔同〕 → すすむ1',
  },
  {
    id: 'b8',
    num: 8,
    title: 'だいぼうけん',
    mission: '6こ もっているよ。かわは なんと 20マス！ やまで ブロックを あつめて、「くりかえす」で いっきに はしを かけよう！',
    formula: '6 + 9 + 5 = 20 ／ 10 + 10 = 20',
    startBlocks: 6,
    tiles: map(pile(9), ground(1), pile(10), river(20), chest()),
    tools: ['forward', 'dig', 'bridge', 'repeat'],
    hint: '6 と 9 で 15。20 まで あと 5。はしは 「くりかえす 10かい」を 2つ で 20マス！',
    parentNote: '総合（最大20）。正解例: ほる9 → すすむ2 → ほる5 → くりかえす10〔はしをおく・すすむ1〕 → くりかえす10〔同〕 → すすむ1',
  },
];

// ============================================================
// モード2：おうちけんちくビルダー（全8ステージ）
//   1〜2: 1つの むきだけ（よこ / たて） → 3: よこ と たて → 4: くりかえすの れんしゅう
//   → 5〜8: くりかえすを つかう おおきな たてもの
// ============================================================
// ※ id は クリア記録の ほぞんに つかうので、ならびを かえても id は かえない
export const houseStages: HouseStage[] = [
  {
    id: 'h-row',
    num: 1,
    title: 'よこに ならべよう',
    mission: 'ブロックを よこに 3こ ならべよう！ 「おく」と 「みぎ」を じゅんばんに つかってね。',
    formula: '1、2、3 で 3こ',
    blueprint: ['###'],
    block: 'brick',
    tools: ['right', 'place'],
    hint: 'おく → みぎ → おく → みぎ → おく。きいろい わくが いま おく ところだよ。',
    parentNote: '最初の一歩。「おく」は置くだけで動かないことに慣れる。正解例: おく → みぎ1 → おく → みぎ1 → おく',
  },
  {
    id: 'h-tower',
    num: 2,
    title: 'たてに つもう',
    mission: 'こんどは うえに つもう！ ブロックを たてに 4こ つんで タワーに しよう。',
    formula: '1、2、3、4 で 4こ',
    blueprint: ['#', '#', '#', '#'],
    block: 'stone',
    tools: ['up', 'place'],
    hint: 'おく → うえ → おく → うえ …。4こ つんだら できあがり！',
    parentNote: 'たて方向だけ。正解例: (おく → うえ1)×3 → おく',
  },
  {
    id: 'h1',
    num: 3,
    title: 'ちいさな かべ',
    mission: 'よこに 3こ、それを 2だん。おてほんと おなじ かべを つくろう！',
    formula: '3 + 3 = 6',
    blueprint: ['###', '###'],
    block: 'brick',
    tools: ['right', 'left', 'up', 'place'],
    hint: '1だんめを ならべたら 「うえ」に あがって、「ひだり」で はしっこに もどろう。',
    parentNote: 'よこ・たての組み合わせ。正解例: おく→みぎ→おく→みぎ→おく → うえ1 → ひだり2 → おく→みぎ→おく→みぎ→おく',
  },
  {
    id: 'h-road',
    num: 4,
    title: 'ながい みち',
    mission: 'ブロックを よこに 8こ！ 「くりかえす」を つかうと らくちんだよ。',
    formula: '5 + 3 = 8',
    blueprint: ['########'],
    block: 'sand',
    tools: ['right', 'place', 'repeat'],
    hint: '「くりかえす」を おして、その なかに 「おく」と 「みぎ」を いれてみよう。かいすうは 8！',
    parentNote: '「くりかえす」の練習。正解例: くりかえす8〔おく・みぎ1〕',
  },
  {
    id: 'h2',
    num: 5,
    title: 'かいだん',
    mission: 'したから 4こ、3こ、2こ、1こ。かいだんを つくろう！ ぜんぶで なんこ かな？',
    formula: '4 + 3 + 2 + 1 = 10',
    blueprint: ['...#', '..##', '.###', '####'],
    block: 'stone',
    tools: ['right', 'left', 'up', 'place', 'repeat'],
    hint: '1だん つくったら うえに あがって、1つ みぎから はじめよう。',
    parentNote: '合計10（10のまとまり）',
  },
  {
    id: 'h3',
    num: 6,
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
    num: 7,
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
    num: 8,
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
