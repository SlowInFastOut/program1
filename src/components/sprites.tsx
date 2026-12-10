import type { DinoId } from '../data/blocks';
import type { Hero } from '../store/progress';

/** ドットえ。1もじ = 1ドット。'.' は とうめい */
interface SpriteDef {
  rows: string[];
  pal: Record<string, string>;
}

const KID: SpriteDef = {
  rows: [
    '....OOOO....',
    '...OOOOOO...',
    '..OOOOOOOO..',
    '..oooooooo..',
    '...SSSSSS...',
    '...SkSSkS...',
    '...SSSSSS...',
    '...SSrrSS...',
    '..BBBBBBBB..',
    '.SBBBBBBBBS.',
    '.SBBBBBBBBS.',
    '..BBBBBBBB..',
    '...DD..DD...',
    '...DD..DD...',
  ],
  pal: { O: '#F28C28', o: '#D9701A', S: '#F6C9A0', k: '#3B2A14', r: '#D9534F', B: '#2E86DE', D: '#5B3A1E' },
};

const TREX: SpriteDef = {
  rows: [
    '.......GGGGGG.',
    '......GGGGGGGG',
    '......GGWkGGGG',
    '......GGGGGGGG',
    '......GGGGwGwG',
    '......GGGGGGG.',
    '..G..GGGGGG...',
    '.GG.GGGGGGGG..',
    'GGGGGYYYGG.G..',
    'GGGGGYYYYGG...',
    '.GGGGYYYYGG...',
    '...GGGGGGG....',
    '....GG..GG....',
    '...ggg.ggg....',
  ],
  pal: { G: '#5DBB4C', g: '#3E8A33', Y: '#D8F0A0', W: '#FFFFFF', k: '#1E2A14', w: '#FFFFFF' },
};

const TRICERA: SpriteDef = {
  rows: [
    '..........H.....',
    '......FFF.H.....',
    '.....FFFFFHH.H..',
    '.....FFPPPPPHH..',
    '....FFPPPWkPPPH.',
    'PP..FPPPPPPPPPP.',
    'PPPPPPPPPPPPPPP.',
    '.PPPPPPYYYYPPP..',
    '..PPPPPYYYYPP...',
    '..PP.PP..PP.PP..',
    '..pp.pp..pp.pp..',
  ],
  pal: { P: '#8E7CD8', p: '#5E4FA6', F: '#F28C28', H: '#FFF3C4', Y: '#D9D0F5', W: '#FFFFFF', k: '#231B47' },
};

const STEGO: SpriteDef = {
  rows: [
    '.....R.R.R......',
    '....RRRRRRR.....',
    '...RBBBBBBBR....',
    '..BBBBBBBBBBB...',
    '.BBBBBBBBBBBBBB.',
    'BB.BBBYYYYBBBWkB',
    'B...BBYYYYBBBBBB',
    '....BB..BB......',
    '....bb..bb......',
  ],
  pal: { B: '#F2A83B', b: '#B8741A', R: '#E0533D', Y: '#FBE3B0', W: '#FFFFFF', k: '#3B2A14' },
};

const PTERA: SpriteDef = {
  rows: [
    '..........CC....',
    '.........CCCC...',
    '......PPPPWkPPP.',
    'PPPPPPPPPPPPP...',
    '.PPPPPPPPPPPPP..',
    '...PPPPPPPPPPPP.',
    '......PP........',
  ],
  pal: { P: '#E57AA8', C: '#B04A7A', W: '#FFFFFF', k: '#3B1426' },
};

const BRACHIO: SpriteDef = {
  rows: [
    '..........TTT.',
    '.........TTWkT',
    '.........TTTTT',
    '.........TT...',
    '.........TT...',
    '.........TT...',
    '........TT....',
    '...TTTTTTT....',
    '.TTTTTTTTTT...',
    'TT.TTYYYYTT...',
    'T..TTYYYYTT...',
    '...TT..TT.....',
    '...tt..tt.....',
  ],
  pal: { T: '#45B5C4', t: '#2C7F8A', Y: '#C6ECF0', W: '#FFFFFF', k: '#123238' },
};

const ANKYLO: SpriteDef = {
  rows: [
    '....sssssss.....',
    '..sAsAsAsAsAs...',
    '.AAAAAAAAAAAAAA.',
    'kAAAAAAAAAAAAAWk',
    'kk.AAYYYYYYAAAAA',
    '...AA..AA..AA...',
    '...aa..aa..aa...',
  ],
  pal: { A: '#A88A5C', a: '#6E5634', s: '#D8C08E', Y: '#E8D7B0', W: '#FFFFFF', k: '#3B2A14' },
};

export const DINO_SPRITES: Record<DinoId, SpriteDef> = {
  trex: TREX,
  tricera: TRICERA,
  stego: STEGO,
  ptera: PTERA,
  brachio: BRACHIO,
  ankylo: ANKYLO,
};

export function heroSprite(h: Hero): SpriteDef {
  return h === 'trex' ? TREX : KID;
}

/** SVG の なかに ドットえを かく。x,y,size は SVG の ざひょう */
export function PixelSprite({
  def,
  x = 0,
  y = 0,
  size,
  flip = false,
}: {
  def: SpriteDef;
  x?: number;
  y?: number;
  size: number; // よこはば（ドットの かずで わって 1ドットの おおきさを きめる）
  flip?: boolean;
}) {
  const cols = Math.max(...def.rows.map((r) => r.length));
  const px = size / cols;
  const h = def.rows.length * px;
  const rects: JSX.Element[] = [];
  def.rows.forEach((row, ry) => {
    [...row].forEach((ch, rx) => {
      const fill = def.pal[ch];
      if (!fill) return;
      const cx = flip ? cols - 1 - rx : rx;
      rects.push(<rect key={`${rx}-${ry}`} x={cx * px} y={ry * px} width={px + 0.3} height={px + 0.3} fill={fill} />);
    });
  });
  return (
    <g transform={`translate(${x},${y - h})`} shapeRendering="crispEdges">
      {rects}
    </g>
  );
}

/** HTML の なかで つかう ちいさな スプライト */
export function SpriteIcon({ def, size = 48, flip = false }: { def: SpriteDef; size?: number; flip?: boolean }) {
  const cols = Math.max(...def.rows.map((r) => r.length));
  const h = (def.rows.length / cols) * size;
  return (
    <svg width={size} height={h} viewBox={`0 0 ${size} ${h}`} aria-hidden="true">
      <PixelSprite def={def} x={0} y={h} size={size} flip={flip} />
    </svg>
  );
}
