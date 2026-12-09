import { useMemo, useState, type ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { COLOR, LABEL } from '../data/presets';
import { averageC, loadModulus, moduli, perSpring, stressFor, type LoadId, type NetworkResult } from '../models/loading';
import { getSolved, springsPerArea, type NetworkType } from '../models/network';
import InfoTip from './InfoTip';

interface Props {
  results: NetworkResult[];
  load: LoadId;
  strain: number;
  strainNow: number;
  angle: number;
  missing: number;
  perSpringView: boolean;
}

const fmt = (v: number, d = 3) => (Math.abs(v) < 5e-7 ? '0' : v.toFixed(d));
const AXIS = { fontSize: 11, fill: '#86868b' };

export default function ResultsGraphs({ results, load, strain, strainNow, angle, missing, perSpringView }: Props) {
  const [big, setBig] = useState<number | null>(null);
  const types = results.map((r) => r.type);
  const norm = (_t: NetworkType, v: number, density: number) => (perSpringView ? perSpring(v, density) : v);
  const unit = perSpringView ? 'k per spring' : 'k';
  const kindName = load === 'shear' ? 'Shear modulus μ' : load === 'stretch' ? 'Stretch modulus C₁₁' : 'Area modulus K_A';

  // 1. stress vs strain (a straight line: the model is linear)
  const ss = useMemo(
    () =>
      Array.from({ length: 21 }, (_, i) => {
        const s = (strain * i) / 20;
        const row: Record<string, number> = { s: s * 100 };
        results.forEach((r) => (row[r.type] = stressFor(r.moduli, load, s)));
        return row;
      }),
    [results, load, strain],
  );

  // 2. stiffness vs load angle (drawn pattern)
  const byAngle = useMemo(
    () =>
      Array.from({ length: 19 }, (_, i) => {
        const th = i * 5;
        const row: Record<string, number> = { th };
        results.forEach((r) => (row[r.type] = norm(r.type, loadModulus(moduli(r.solved.C, th), load), r.density)));
        return row;
      }),
    [results, load, perSpringView], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // 3. stiffness vs missing links (mean of 5 random patterns)
  const byMissing = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const p = i * 0.05;
        const row: Record<string, number> = { p: p * 100 };
        types.forEach((t) => {
          const v = loadModulus(moduli(averageC(t, p), angle), load);
          const dens = springsPerArea(t, getSolved(t, 0)) * (1 - p);
          row[t] = norm(t, v, dens);
        });
        return row;
      }),
    [types.join(), load, angle, perSpringView], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // 4. normal vs shear bars at the current angle
  const bars = [
    { name: 'Area K_A', key: 'K' as const },
    { name: 'Stretch C₁₁', key: 'C11' as const },
    { name: 'Shear μ', key: 'mu' as const },
  ].map((b) => {
    const row: Record<string, number | string> = { name: b.name };
    results.forEach((r) => (row[r.type] = norm(r.type, r.moduli[b.key], r.density)));
    return row;
  });

  const missingNow = byMissing[Math.min(12, Math.round(missing / 0.05))];
  const lines = (_x?: string) =>
    types.map((t) => <Line key={t} type="monotone" dataKey={t} name={LABEL[t]} stroke={COLOR[t]} strokeWidth={2.5} dot={false} isAnimationActive={false} />);
  const legend = results.length > 1 ? <Legend wrapperStyle={{ fontSize: 12 }} /> : null;

  const cards: { title: string; info: string; value: ReactNode; chart: ReactNode }[] = [
    {
      title: 'Stress vs strain',
      info: 'stress',
      value: (
        <Values
          items={results.map((r) => ({ t: r.type, v: fmt(stressFor(r.moduli, load, strainNow), 4) }))}
          unit="k"
          sub={`at ${(strainNow * 100).toFixed(1)}% · slope = stiffness`}
        />
      ),
      chart: (
        <LineChart data={ss} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
          <CartesianGrid stroke="#f0f0f3" />
          <XAxis dataKey="s" type="number" domain={[0, strain * 100]} tick={AXIS} tickFormatter={(v) => `${Number(v).toFixed(1)}%`} />
          <YAxis tick={AXIS} tickFormatter={(v) => Number(v).toFixed(3)} width={56} />
          <Tooltip formatter={(v: number) => fmt(v, 4)} labelFormatter={(v) => `strain ${Number(v).toFixed(2)}%`} />
          {lines('s')}
          {results.map((r) => (
            <ReferenceDot key={r.type} x={strainNow * 100} y={stressFor(r.moduli, load, strainNow)} r={5} fill={COLOR[r.type]} stroke="#fff" />
          ))}
          {legend}
        </LineChart>
      ),
    },
    {
      title: `${kindName} vs load angle`,
      info: 'angle',
      value: <Values items={results.map((r) => ({ t: r.type, v: fmt(norm(r.type, r.stiffness, r.density)) }))} unit={unit} sub={`at ${angle}°`} />,
      chart: (
        <LineChart data={byAngle} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
          <CartesianGrid stroke="#f0f0f3" />
          <XAxis dataKey="th" type="number" domain={[0, 90]} ticks={[0, 15, 30, 45, 60, 75, 90]} tick={AXIS} tickFormatter={(v) => `${v}°`} />
          <YAxis tick={AXIS} domain={[0, 'auto']} width={56} tickFormatter={(v) => Number(v).toFixed(2)} />
          <Tooltip formatter={(v: number) => fmt(v)} labelFormatter={(v) => `angle ${v}°`} />
          <ReferenceLine x={angle} stroke="#1d1d1f" strokeDasharray="4 4" />
          {lines('th')}
          {legend}
        </LineChart>
      ),
    },
    {
      title: `${kindName} vs missing links`,
      info: 'missing',
      value: (
        <Values items={types.map((t) => ({ t, v: fmt(missingNow?.[t] ?? 0) }))} unit={unit} sub={`at ${Math.round(missing * 100)}% · mean of 5 patterns`} />
      ),
      chart: (
        <LineChart data={byMissing} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
          <CartesianGrid stroke="#f0f0f3" />
          <XAxis dataKey="p" type="number" domain={[0, 60]} ticks={[0, 10, 20, 30, 40, 50, 60]} tick={AXIS} tickFormatter={(v) => `${v}%`} />
          <YAxis tick={AXIS} domain={[0, 'auto']} width={56} tickFormatter={(v) => Number(v).toFixed(2)} />
          <Tooltip formatter={(v: number) => fmt(v)} labelFormatter={(v) => `${v}% links missing`} />
          <ReferenceLine x={Math.round(missing * 100)} stroke="#1d1d1f" strokeDasharray="4 4" />
          {lines('p')}
          {legend}
        </LineChart>
      ),
    },
    {
      title: 'Normal vs shear stiffness',
      info: 'mu',
      value: (
        <Values
          items={results.map((r) => ({ t: r.type, v: r.moduli.K > 1e-9 ? fmt(r.moduli.mu / r.moduli.K, 2) : '–' }))}
          unit="μ ÷ K_A"
          sub={`at ${angle}°${missing > 0 ? ` · pattern 1, ${Math.round(missing * 100)}% missing` : ''}`}
        />
      ),
      chart: (
        <BarChart data={bars} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
          <CartesianGrid stroke="#f0f0f3" vertical={false} />
          <XAxis dataKey="name" tick={AXIS} />
          <YAxis tick={AXIS} domain={[0, 'auto']} width={56} tickFormatter={(v) => Number(v).toFixed(2)} />
          <Tooltip formatter={(v: number) => fmt(v)} />
          {types.map((t) => (
            <Bar key={t} dataKey={t} name={LABEL[t]} fill={COLOR[t]} radius={[6, 6, 0, 0]} isAnimationActive={false} />
          ))}
          {legend}
        </BarChart>
      ),
    },
  ];

  return (
    <div className="graphs">
      {cards.map((c, i) => (
        <section
          key={c.title}
          className={`card graph-card ${big === i ? 'expanded' : ''}`}
          onClick={() => setBig(big === i ? null : i)}
          role="button"
          tabIndex={0}
          aria-expanded={big === i}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setBig(big === i ? null : i))}
        >
          <div className="graph-head">
            <div>
              <div className="graph-title">
                {c.title} <InfoTip id={c.info} />
              </div>
              {c.value}
            </div>
          </div>
          <div style={{ height: big === i ? 340 : 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              {c.chart as React.ReactElement}
            </ResponsiveContainer>
          </div>
        </section>
      ))}
    </div>
  );
}

function Values({ items, unit, sub }: { items: { t: NetworkType; v: string }[]; unit: string; sub: string }) {
  return (
    <div>
      <div className="graph-values">
        {items.map((x) => (
          <span key={x.t} className="graph-value" style={{ color: items.length > 1 ? COLOR[x.t] : undefined }}>
            {x.v}
            <small>{unit}</small>
          </span>
        ))}
      </div>
      <div className="graph-delta" style={{ textAlign: 'left' }}>{sub}</div>
    </div>
  );
}
