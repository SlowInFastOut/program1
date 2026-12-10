import { BLOCKS } from '../data/blocks';

/** SVG の なかに ボクセルふうの ブロックを 1こ かく */
export function Block({
  id,
  x,
  y,
  s,
  ghost = false,
  label,
}: {
  id: string;
  x: number;
  y: number;
  s: number;
  ghost?: boolean;
  label?: string | number;
}) {
  const b = BLOCKS[id] ?? BLOCKS.dirt;
  const bw = Math.max(1.5, s * 0.07);
  if (ghost) {
    return (
      <g>
        <rect x={x + bw} y={y + bw} width={s - bw * 2} height={s - bw * 2} fill="#FFFFFF" fillOpacity={0.45} stroke="#FFFFFF" strokeWidth={bw} strokeDasharray={`${s * 0.15} ${s * 0.1}`} rx={s * 0.08} />
        {label !== undefined && (
          <text x={x + s / 2} y={y + s * 0.68} textAnchor="middle" fontSize={s * 0.45} fill="#2C5F8A" fontWeight={700} opacity={0.7}>
            {label}
          </text>
        )}
      </g>
    );
  }
  const p = s / 8;
  const deco: JSX.Element[] = [];
  switch (b.pattern) {
    case 'grass':
      deco.push(<rect key="g" x={x} y={y} width={s} height={s * 0.32} fill={b.light} />);
      deco.push(<rect key="g2" x={x + p} y={y + s * 0.32} width={p} height={p} fill={b.light} />, <rect key="g3" x={x + p * 5} y={y + s * 0.32} width={p} height={p * 1.5} fill={b.light} />);
      break;
    case 'wood':
      deco.push(<rect key="w1" x={x} y={y + s * 0.33} width={s} height={bw} fill={b.dark} opacity={0.5} />, <rect key="w2" x={x} y={y + s * 0.66} width={s} height={bw} fill={b.dark} opacity={0.5} />);
      break;
    case 'brick':
      deco.push(
        <rect key="b1" x={x} y={y + s * 0.5} width={s} height={bw} fill="#F3E6CC" opacity={0.8} />,
        <rect key="b2" x={x + s * 0.5} y={y} width={bw} height={s * 0.5} fill="#F3E6CC" opacity={0.8} />,
        <rect key="b3" x={x + s * 0.25} y={y + s * 0.5} width={bw} height={s * 0.5} fill="#F3E6CC" opacity={0.8} />,
      );
      break;
    case 'stone':
    case 'ore':
      deco.push(<rect key="s1" x={x + p * 2} y={y + p * 2} width={p * 2} height={p} fill={b.dark} opacity={0.4} />, <rect key="s2" x={x + p * 5} y={y + p * 5} width={p * 2} height={p} fill={b.dark} opacity={0.4} />);
      if (b.pattern === 'ore') deco.push(<rect key="o" x={x + p * 4} y={y + p * 3} width={p * 1.5} height={p * 1.5} fill="#E9A23B" />);
      break;
    case 'glass':
      deco.push(<rect key="gl" x={x + p * 2} y={y + p * 2} width={p} height={p * 3} fill="#FFFFFF" />, <rect key="gl2" x={x + p * 3} y={y + p * 2} width={p} height={p} fill="#FFFFFF" />);
      break;
    case 'door':
      deco.push(<rect key="d1" x={x + p * 1.5} y={y + p * 1.5} width={p * 5} height={p * 2} fill={b.dark} opacity={0.5} />, <rect key="d2" x={x + p * 5.5} y={y + p * 4.5} width={p} height={p} fill="#FFD54A" />);
      break;
    case 'flower':
      deco.push(
        <rect key="f1" x={x + p * 3} y={y + p * 1} width={p * 2} height={p * 2} fill="#FF7EB6" />,
        <rect key="f2" x={x + p * 3.5} y={y + p * 1.5} width={p} height={p} fill="#FFE27A" />,
        <rect key="f3" x={x + p * 3.6} y={y + p * 3} width={p * 0.8} height={p * 3} fill={b.dark} />,
      );
      break;
    case 'lamp':
      deco.push(<rect key="l" x={x + p * 2.5} y={y + p * 2.5} width={p * 3} height={p * 3} fill="#FFFFFF" opacity={0.85} />);
      break;
    case 'water':
      deco.push(<rect key="w" x={x + p} y={y + p * 3} width={p * 3} height={p * 0.8} fill={b.light} />, <rect key="w2" x={x + p * 4} y={y + p * 5.5} width={p * 3} height={p * 0.8} fill={b.light} />);
      break;
    case 'sand':
      deco.push(<rect key="s" x={x + p * 2} y={y + p * 3} width={p * 0.8} height={p * 0.8} fill={b.dark} />, <rect key="s2" x={x + p * 5} y={y + p * 5} width={p * 0.8} height={p * 0.8} fill={b.dark} />);
      break;
    case 'snow':
      deco.push(<rect key="sn" x={x + p * 3} y={y + p * 3} width={p * 2} height={p * 2} fill="#DDE8F8" />);
      break;
    case 'diamond':
      deco.push(<rect key="di" x={x + p * 3} y={y + p * 2} width={p * 2} height={p * 4} fill="#FFFFFF" opacity={0.8} />, <rect key="di2" x={x + p * 2} y={y + p * 3} width={p * 4} height={p * 2} fill="#FFFFFF" opacity={0.6} />);
      break;
    case 'gold':
      deco.push(<rect key="go" x={x + p * 1.5} y={y + p * 1.5} width={p * 2} height={p} fill="#FFF3C4" />);
      break;
    case 'rainbow': {
      const cs = ['#FF8FA3', '#FFC36B', '#FFF07A', '#8EE08A', '#7FC8FF', '#B79CFF'];
      cs.forEach((c, i) => deco.push(<rect key={`r${i}`} x={x} y={y + (s / 6) * i} width={s} height={s / 6 + 0.3} fill={c} />));
      break;
    }
    case 'leaf':
      deco.push(<rect key="lf" x={x + p * 2} y={y + p * 4} width={p * 2} height={p * 2} fill={b.dark} opacity={0.5} />, <rect key="lf2" x={x + p * 5} y={y + p * 2} width={p * 1.5} height={p * 1.5} fill={b.light} />);
      break;
    default:
      break;
  }
  return (
    <g shapeRendering="crispEdges">
      <rect x={x} y={y} width={s} height={s} fill={b.base} />
      {deco}
      <rect x={x} y={y} width={s} height={s * 0.12} fill={b.light} opacity={0.55} />
      <rect x={x + bw / 2} y={y + bw / 2} width={s - bw} height={s - bw} fill="none" stroke={b.dark} strokeWidth={bw} />
      {label !== undefined && (
        <text x={x + s / 2} y={y + s * 0.7} textAnchor="middle" fontSize={s * 0.48} fill="#3B2A14" fontWeight={700} shapeRendering="auto" opacity={0.85}>
          {label}
        </text>
      )}
    </g>
  );
}

/** HTML の なかで ブロックの えを ちいさく みせる */
export function BlockIcon({ id, size = 36 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <Block id={id} x={0} y={0} s={size} />
    </svg>
  );
}
