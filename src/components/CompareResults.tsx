import { COLOR } from '../data/presets';
import { averageC, moduli, perSpring, stressFor, type LoadId, type NetworkResult } from '../models/loading';

const f = (v: number, d = 3) => (Math.abs(v) < 5e-7 ? '0' : v.toFixed(d));
const ratio = (a: number, b: number) => (b < 1e-9 ? (a < 1e-9 ? '–' : '∞ (four-fold is floppy)') : `${(a / b).toFixed(2)}×`);

interface Props {
  six: NetworkResult;
  four: NetworkResult;
  load: LoadId;
  strainNow: number;
  angle: number;
  missing: number;
  perSpringView: boolean;
}

export default function CompareResults({ six, four, load, strainNow, angle, missing, perSpringView }: Props) {
  const n = (r: NetworkResult, v: number) => (perSpringView ? perSpring(v, r.density) : v);
  const u = perSpringView ? 'k / spring' : 'k';
  const rows: { label: string; a: number; b: number; unit: string; d?: number }[] = [
    { label: 'Springs per node', a: 6, b: 4, unit: '', d: 0 },
    { label: 'Springs per area (present)', a: six.density, b: four.density, unit: '1/a²', d: 2 },
    { label: 'Area modulus K_A', a: n(six, six.moduli.K), b: n(four, four.moduli.K), unit: u },
    { label: `Stretch modulus C₁₁ at ${angle}°`, a: n(six, six.moduli.C11), b: n(four, four.moduli.C11), unit: u },
    { label: `Shear modulus μ at ${angle}°`, a: n(six, six.moduli.mu), b: n(four, four.moduli.mu), unit: u },
    { label: 'Stress now', a: stressFor(six.moduli, load, strainNow), b: stressFor(four.moduli, load, strainNow), unit: 'k', d: 4 },
  ];
  return (
    <div className="compare-results">
      <section className="card compare-table-card">
        <h3 className="compare-h">Side-by-side numbers</h3>
        <table className="compare-table">
          <thead>
            <tr>
              <th>Output</th>
              <th style={{ color: COLOR.six }}>Six-fold</th>
              <th style={{ color: COLOR.four }}>Four-fold</th>
              <th>Six ÷ four</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td>
                  {r.label} {r.unit && <span className="u">({r.unit})</span>}
                </td>
                <td>{f(r.a, r.d ?? 3)}</td>
                <td>{f(r.b, r.d ?? 3)}</td>
                <td className="delta diff">{r.label === 'Stress now' && strainNow < 1e-9 ? '–' : ratio(Math.abs(r.a), Math.abs(r.b))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="control-hint" style={{ marginTop: 10 }}>
          Same springs (k = 1, a = 1) in both networks. Values derived by this model (D).{missing > 0 && ' Missing links: random pattern 1 of 5.'}
        </p>
      </section>
      <section className="card compare-explain">
        <h3 className="compare-h">Why they differ</h3>
        {explain(six, four, load, angle, missing).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </div>
  );
}

/** Plain-language explanation built from the current numbers. */
export function explain(six: NetworkResult, four: NetworkResult, load: LoadId, angle: number, missing: number): string[] {
  const out: string[] = [];
  if (load === 'shear') {
    if (four.moduli.mu < 1e-6 && missing === 0) {
      out.push(
        `With the shear running along the four-fold network's spring rows (${angle}°), its squares simply tilt into rhombi: the springs rotate about the nodes but none changes length, so the shear modulus is zero. The network is floppy in shear.`,
      );
    } else {
      out.push(
        `At ${angle}° the shear crosses the squares diagonally, so it stretches one set of springs and shortens the other. The four-fold shear modulus follows (k/2)·sin²2θ = ${f(four.moduli.mu)} k: zero along the rows, highest (0.5 k) at 45°.`,
      );
    }
    out.push(
      `A triangle cannot change shape unless at least one side changes length, so every triangle in the six-fold network resists shear. Its shear modulus is ${f(six.moduli.mu)} k${missing === 0 ? ' (√3k/4) at every angle' : ''}.`,
    );
  } else if (load === 'stretch') {
    out.push(
      `Stretching in x with the sides held: the six-fold network gives C₁₁ = ${f(six.moduli.C11)} k${missing === 0 ? ' at every angle' : ''}, the four-fold ${f(four.moduli.C11)} k. The four-fold value is k along its rows but falls to k/2 at 45°, because diagonal pulling partly folds the squares instead of stretching springs.`,
    );
  } else {
    out.push(
      `${load === 'area' ? 'Stretching' : 'Squeezing'} equally in all directions changes every spring's length by the same fraction in both networks, so neither can avoid loading its springs. The six-fold network has ${(six.density / Math.max(four.density, 1e-9)).toFixed(2)}× more springs per area, so its area modulus is ${ratio(six.moduli.K, four.moduli.K)} higher (${f(six.moduli.K)} k vs ${f(four.moduli.K)} k).`,
    );
    out.push('Per spring (turn on the per-spring view) both give exactly 0.25 k: for area loads the advantage is simply more springs.');
  }
  if (missing > 0) {
    const s0 = moduli(averageC('six', 0), angle).K;
    const f0 = moduli(averageC('four', 0), angle).K;
    const s = moduli(averageC('six', missing), angle).K;
    const fo = moduli(averageC('four', missing), angle).K;
    out.push(
      `With ${Math.round(missing * 100)}% of links missing (mean of 5 patterns), the six-fold network keeps ${Math.round((100 * s) / s0)}% of its area stiffness but the four-fold keeps only ${Math.round((100 * fo) / f0)}%: in a square network one break unloads a whole row of springs, while triangles reroute the load around the gap. (Four-fold numbers fall further on bigger patches.)`,
    );
  }
  out.push('So the six-fold network is stiffer in normal loading and, crucially, stable and equally stiff in every direction under shear.');
  return out;
}
