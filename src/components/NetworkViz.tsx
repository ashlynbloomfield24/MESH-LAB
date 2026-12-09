import { memo } from 'react';
import { gradient, VIEW_RADIUS, type Frame, type LoadId } from '../models/loading';
import type { Vec } from '../models/network';

const PX = 48; // pixels per spring length a
const SIZE = 640;
const C0 = SIZE / 2;
const toPx = (p: Vec): Vec => [C0 + PX * p[0], C0 - PX * p[1]];

/** Single-hue blue scale for |spring force| (0 → max). */
function heat(t: number) {
  const a = [238, 245, 255];
  const b = [8, 48, 107];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, Math.max(0, t))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

interface Props {
  frame: Frame;
  load: LoadId;
  strainNow: number;
  angle: number;
  visualScale: number;
  color: string;
  showHeat: boolean;
  heatMax: number;
  label?: string;
}

function NetworkViz({ frame, load, strainNow, angle, visualScale, color, showHeat, heatMax, label }: Props) {
  const H = gradient(load, strainNow * visualScale);
  const def = (p: Vec): Vec => [p[0] + H[0][0] * p[0] + H[0][1] * p[1], p[1] + H[1][0] * p[0] + H[1][1] * p[1]];
  const R = VIEW_RADIUS + 0.35;
  const ring = Array.from({ length: 73 }, (_, i) => {
    const t = (i / 72) * 2 * Math.PI;
    return [R * Math.cos(t), R * Math.sin(t)] as Vec;
  });
  const outline = ring.map((p) => toPx(def(p)).join(',')).join(' ');
  const refOutline = ring.map((p) => toPx(p).join(',')).join(' ');

  // Load arrows (traction on the patch edge), drawn in the fixed load frame.
  const arrows: { at: Vec; dir: Vec }[] = [];
  const rim = R + 0.35;
  if (load === 'stretch') {
    arrows.push({ at: [rim, 0], dir: [1, 0] }, { at: [-rim, 0], dir: [-1, 0] });
  } else if (load === 'area' || load === 'squeeze') {
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      const d: Vec = [Math.cos(t), Math.sin(t)];
      arrows.push({ at: [rim * d[0], rim * d[1]], dir: load === 'area' ? d : [-d[0], -d[1]] });
    }
  } else {
    arrows.push(
      { at: [-0.9, rim], dir: [1, 0] },
      { at: [0.9, -rim], dir: [-1, 0] },
      { at: [rim, -0.9], dir: [0, 1] },
      { at: [-rim, 0.9], dir: [0, -1] },
    );
  }
  const L = 1.15;
  const active = strainNow > 1e-6;

  return (
    <svg className="viz-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${label ?? 'Network'} under ${load} loading`}>
      <defs>
        <marker id={`arrow-${color.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#3a3a3c" />
        </marker>
        <clipPath id={`clip-${color.slice(1)}`}>
          <rect x="6" y="6" width={SIZE - 12} height={SIZE - 12} rx="18" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${color.slice(1)})`}>
        <polygon points={refOutline} fill="none" stroke="#c7c7cc" strokeWidth="1.5" strokeDasharray="6 6" />
        <polygon points={outline} fill={color} fillOpacity="0.05" stroke={color} strokeOpacity="0.35" strokeWidth="1.5" />
        {frame.bonds.map((b, k) => {
          const p = toPx(frame.nodes[b.i].pos);
          const q = toPx(frame.nodes[b.j].pos);
          if (!b.active)
            return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#e5484d" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 4" />;
          const t = heatMax > 1e-12 ? Math.abs(b.force) / heatMax : 0;
          return (
            <line
              key={k}
              x1={p[0]}
              y1={p[1]}
              x2={q[0]}
              y2={q[1]}
              stroke={showHeat ? heat(0.15 + 0.85 * t) : '#a1a1a6'}
              strokeWidth={showHeat ? 2 + 3 * t : 2.2}
              strokeLinecap="round"
            />
          );
        })}
        {frame.nodes.map((n, k) => {
          const p = toPx(n.pos);
          return <circle key={k} cx={p[0]} cy={p[1]} r={5.2} fill={color} stroke="#fff" strokeWidth="1.5" />;
        })}
        {active &&
          arrows.map((a, k) => {
            const s = toPx(def(a.at));
            const e = toPx([def(a.at)[0] + L * a.dir[0], def(a.at)[1] + L * a.dir[1]]);
            return (
              <line key={k} x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke="#3a3a3c" strokeWidth="3" strokeLinecap="round" markerEnd={`url(#arrow-${color.slice(1)})`} />
            );
          })}
      </g>
      {label && (
        <text x="22" y="38" className="viz-cond-label" fill={color}>
          {label}
        </text>
      )}
      <g transform={`translate(${SIZE - 70}, ${SIZE - 70})`} aria-hidden>
        <circle r="34" fill="#fff" stroke="#e8e8ed" />
        <line x1="-26" y1="0" x2="26" y2="0" stroke="#c7c7cc" strokeWidth="2" strokeDasharray="3 3" />
        {/* network rows sit at −θ to the load's x axis (SVG y points down, so +sin) */}
        <line
          x1={-26 * Math.cos((angle * Math.PI) / 180)}
          y1={-26 * Math.sin((angle * Math.PI) / 180)}
          x2={26 * Math.cos((angle * Math.PI) / 180)}
          y2={26 * Math.sin((angle * Math.PI) / 180)}
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <text y="-44" textAnchor="middle" className="viz-mini">
          rows at {angle}°
        </text>
      </g>
      <text x="22" y={SIZE - 22} className="viz-mini">
        {visualScale > 1 ? 'Drawn 2×' : 'True scale'} · dashed = unloaded
      </text>
    </svg>
  );
}

export default memo(NetworkViz);
