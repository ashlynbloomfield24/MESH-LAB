import { useMemo, useState } from 'react';
import CompareResults from '../components/CompareResults';
import Controls from '../components/Controls';
import InfoTip from '../components/InfoTip';
import NetworkViz from '../components/NetworkViz';
import PlaybackBar, { useRamp } from '../components/PlaybackBar';
import ResultsGraphs from '../components/ResultsGraphs';
import { COLOR, DEFAULT_STATE, LABEL, NETWORKS, PRESETS, STRAIN_WARN, type SimState } from '../data/presets';
import { evaluate, frame, perSpring, stressFor, type LoadId, type NetworkResult } from '../models/loading';
import { A_SPACING, K_SPRING, PATCH_N, SEEDS, type NetworkType } from '../models/network';

/** Deep link: #/simulation?network=four&preset=shear&strain=5&angle=45&missing=20&compare=1 */
function parseLaunch(query: string): SimState {
  const q = new URLSearchParams(query);
  const num = (k: string, lo: number, hi: number, d: number) => {
    const v = Number(q.get(k));
    return q.has(k) && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  };
  const preset = q.get('preset') as LoadId | null;
  return {
    network: q.get('network') === 'four' ? 'four' : 'six',
    load: PRESETS.some((p) => p.id === preset) ? (preset as LoadId) : DEFAULT_STATE.load,
    strain: num('strain', 0, 20, DEFAULT_STATE.strain * 100) / 100,
    angle: Math.round(num('angle', 0, 90, DEFAULT_STATE.angle) / 5) * 5,
    missing: Math.round(num('missing', 0, 60, 0) / 5) * 0.05,
    compare: q.get('compare') === '1',
  };
}

export default function Simulation({ launchQuery = '' }: { launchQuery?: string }) {
  const [state, setState] = useState<SimState>(() => parseLaunch(launchQuery));
  const [visualScale, setVisualScale] = useState(2);
  const [showHeat, setShowHeat] = useState(false);
  const [perSpringView, setPerSpringView] = useState(false);
  const [paramsOpen, setParamsOpen] = useState(false);
  const ramp = useRamp(true);

  const types: NetworkType[] = state.compare ? ['six', 'four'] : [state.network];
  const results: NetworkResult[] = useMemo(
    () => types.map((t) => evaluate(t, state.missing, state.load, state.angle)),
    [types.join(), state.missing, state.load, state.angle], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const strainNow = ramp.f * state.strain;
  const frames = results.map((r) => frame(r.type, r.solved, state.load, strainNow, state.angle, visualScale));
  // Heat-map scale: the largest spring force at full load, shared by both panes so colours compare fairly.
  const heatMax = Math.max(
    1e-12,
    ...results.map((r) => frame(r.type, r.solved, state.load, state.strain, state.angle, 1).maxForce),
  );

  const update = (s: Partial<SimState>) => {
    setState((prev) => ({ ...prev, ...s }));
    if (s.load !== undefined || s.network !== undefined || s.compare !== undefined) ramp.replay();
  };
  const reset = () => {
    setState(DEFAULT_STATE);
    setVisualScale(2);
    setShowHeat(false);
    setPerSpringView(false);
    ramp.replay();
  };

  const preset = PRESETS.find((p) => p.id === state.load)!;
  const lostRigidity = results.filter((r) => state.missing > 0 && r.moduli.K < 0.01);
  const unit = perSpringView ? 'k/spring' : 'k';
  const shown = (r: NetworkResult, v: number) => (perSpringView ? perSpring(v, r.density) : v);
  const fmt = (v: number, d = 3) => (Math.abs(v) < 5e-7 ? '0' : v.toFixed(d));

  return (
    <main className="page">
      <div className="sim-header">
        <div>
          <h1>Simulation</h1>
          <p>
            {state.compare
              ? 'The same load on a six-fold and a four-fold network, side by side.'
              : 'Load a membrane protein network and see how its connectivity sets its stiffness.'}
          </p>
        </div>
        <div className="condition-bar">
          <div className="condition-buttons">
            {state.compare ? (
              <div className="compare-legend" aria-label="Networks being compared">
                <span>
                  <i style={{ background: COLOR.six }} /> Six-fold
                </span>
                <span className="vs">vs</span>
                <span>
                  <i style={{ background: COLOR.four }} /> Four-fold
                </span>
              </div>
            ) : (
              <div className="condition-buttons" role="radiogroup" aria-label="Network connectivity">
                {NETWORKS.map((c) => (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={state.network === c.id}
                    className={`cond-btn ${state.network === c.id ? 'active' : ''}`}
                    onClick={() => update({ network: c.id })}
                  >
                    <span className="cond-dot" style={{ background: c.dot }} /> {c.label}
                  </button>
                ))}
                <InfoTip id="network" align="right" />
              </div>
            )}
            <label className="switch compare-switch">
              <input type="checkbox" checked={state.compare} onChange={(e) => update({ compare: e.target.checked })} aria-label="Compare six-fold and four-fold" />
              <span className="track" />
              <span style={{ fontWeight: 600 }}>Compare</span>
            </label>
            <InfoTip id="compare" align="right" />
          </div>
          <div className="inline-slider">
            <label htmlFor="missing">
              Missing links <InfoTip id="missing" align="right" />
            </label>
            <input
              id="missing"
              type="range"
              min={0}
              max={60}
              step={5}
              value={Math.round(state.missing * 100)}
              className="inline-range"
              style={{ ['--fill' as string]: `${(state.missing / 0.6) * 100}%` }}
              onChange={(e) => update({ missing: Number(e.target.value) / 100 })}
            />
            <span className="value">{Math.round(state.missing * 100)}%</span>
          </div>
        </div>
      </div>

      <div className="sim-grid">
        <section className="card viz-card">
          <div className="viz-toolbar">
            <span className="viz-title">
              {state.compare ? 'Six-fold vs four-fold · identical loading' : `${LABEL[state.network]} network`} · {preset.icon} {preset.label}
              {state.missing > 0 && ` · ${Math.round(state.missing * 100)}% links missing`}
            </span>
            <button className="collapse-btn" onClick={() => setParamsOpen((o) => !o)} aria-expanded={paramsOpen}>
              {paramsOpen ? 'Hide model parameters' : 'Model parameters'}
            </button>
          </div>
          {paramsOpen && <ParamsPanel />}

          {state.compare ? (
            <div className="compare-viz">
              {results.map((r, i) => (
                <div key={r.type} className="compare-pane" style={{ borderColor: COLOR[r.type] }}>
                  <NetworkViz
                    frame={frames[i]}
                    load={state.load}
                    strainNow={strainNow}
                    angle={state.angle}
                    visualScale={visualScale}
                    color={COLOR[r.type]}
                    showHeat={showHeat}
                    heatMax={heatMax}
                    label={LABEL[r.type]}
                  />
                </div>
              ))}
            </div>
          ) : (
            <NetworkViz
              frame={frames[0]}
              load={state.load}
              strainNow={strainNow}
              angle={state.angle}
              visualScale={visualScale}
              color={COLOR[state.network]}
              showHeat={showHeat}
              heatMax={heatMax}
            />
          )}

          {showHeat && (
            <div className="heat-legend">
              <span>Spring force</span>
              <span className="heat-bar" />
              <span>0 → {fmt(heatMax, 3)} k·a at full load</span>
            </div>
          )}
          {state.strain > STRAIN_WARN && (
            <div className="banner">
              <span aria-hidden>⚠︎</span>
              <span>
                <b>Beyond the small-strain model.</b> Above about 10% strain, real springs would rotate and stiffen noticeably; this
                linear model keeps the same stiffness.
              </span>
            </div>
          )}
          {lostRigidity.length > 0 && (
            <div className="banner info">
              <span aria-hidden>ⓘ</span>
              <span>
                The {lostRigidity.map((r) => LABEL[r.type].toLowerCase()).join(' and ')} network has lost rigidity at this many missing
                links: loose pieces have no unique position, so their drawn positions are just one of many possibilities.
              </span>
            </div>
          )}
        </section>

        <Controls
          state={state}
          onChange={update}
          visualScale={visualScale}
          onVisualScale={setVisualScale}
          showHeat={showHeat}
          onShowHeat={setShowHeat}
          perSpringView={perSpringView}
          onPerSpring={setPerSpringView}
          onReset={reset}
        />
      </div>

      <PlaybackBar
        f={ramp.f}
        playing={ramp.playing}
        target={state.strain}
        shear={state.load === 'shear'}
        onToggle={ramp.toggle}
        onReplay={ramp.replay}
        onSeek={ramp.seek}
      />

      {state.compare ? (
        <CompareResults
          six={results[0]}
          four={results[1]}
          load={state.load}
          strainNow={strainNow}
          angle={state.angle}
          missing={state.missing}
          perSpringView={perSpringView}
        />
      ) : (
        <div className="readouts">
          {[
            { label: 'Stress now', info: 'stress', v: fmt(stressFor(results[0].moduli, state.load, strainNow), 4), u: 'k', sub: `at ${(strainNow * 100).toFixed(2)}% strain` },
            { label: 'Area modulus K_A', info: 'K', v: fmt(shown(results[0], results[0].moduli.K)), u: unit, sub: 'normal, all directions' },
            { label: 'Stretch modulus C₁₁', info: 'C11', v: fmt(shown(results[0], results[0].moduli.C11)), u: unit, sub: `normal, at ${state.angle}°` },
            { label: 'Shear modulus μ', info: 'mu', v: fmt(shown(results[0], results[0].moduli.mu)), u: unit, sub: `at ${state.angle}°` },
            { label: 'Largest spring force', info: 'force', v: fmt(frames[0].maxForce, 4), u: 'k·a', sub: 'any drawn spring, now' },
          ].map((r) => (
            <div key={r.label} className="readout">
              <div className="r-label">
                {r.label} <InfoTip id={r.info} />
              </div>
              <div className="r-value">
                {r.v}
                <span className="r-unit">{r.u}</span>
              </div>
              <div className="r-sub">{r.sub}</div>
            </div>
          ))}
        </div>
      )}

      <ResultsGraphs
        results={results}
        load={state.load}
        strain={state.strain}
        strainNow={strainNow}
        angle={state.angle}
        missing={state.missing}
        perSpringView={perSpringView}
      />

      <section className="card explain">
        <div>
          <h3>What you are seeing</h3>
          <p>
            Protein nodes (dots) joined by identical springs (lines). The arrows show the load on the patch edge. Springs that stretch or
            shorten store energy; that stored energy is what makes the network stiff.
          </p>
        </div>
        <div>
          <h3>Why connectivity matters</h3>
          <p>
            Triangles cannot change shape without changing a side length, so the six-fold network resists every deformation equally in
            every direction. Squares can fold into rhombi with no spring stretched, so the four-fold network is floppy in shear along
            its rows.
          </p>
        </div>
        <div>
          <h3>How it is calculated</h3>
          <p>
            Linear springs on a {PATCH_N} × {PATCH_N} periodic patch. The nodes settle where the spring energy is lowest, and each
            stiffness is read from that energy. Every number, graph and drawn shape comes from the same solution. A simplified
            educational model, not a measurement.
          </p>
        </div>
      </section>
    </main>
  );
}

function ParamsPanel() {
  const rows: { label: string; value: string; tag: 'P' | 'D' | 'R'; source: string }[] = [
    { label: 'Network drawings (nodes + springs, 6 or 4 per node)', value: 'six / four', tag: 'R', source: 'BME 6303 Take Home Exam 2, Q6' },
    { label: 'Spring stiffness k (same in both networks)', value: `${K_SPRING} k`, tag: 'P', source: 'Simplification; results reported in units of k' },
    { label: 'Spring rest length a', value: `${A_SPACING} a`, tag: 'P', source: 'Simplification; 2-D stiffness of linear springs does not depend on a' },
    { label: 'Springs per area, six-fold', value: (2 * Math.sqrt(3)).toFixed(3) + ' /a²', tag: 'D', source: 'Triangular lattice geometry' },
    { label: 'Springs per area, four-fold', value: '2.000 /a²', tag: 'D', source: 'Square lattice geometry' },
    { label: 'Patch size (periodic)', value: `${PATCH_N} × ${PATCH_N}`, tag: 'P', source: 'Big enough for stable averages; runs in real time' },
    { label: 'Random missing-link patterns averaged', value: String(SEEDS), tag: 'P', source: 'Pattern 1 is drawn; graph 3 uses the mean' },
    { label: 'Small-strain warning above', value: '10 %', tag: 'P', source: 'Edge of the linear spring approximation' },
  ];
  return (
    <div className="card" style={{ padding: 14, marginBottom: 10, background: 'var(--bg)', boxShadow: 'none' }}>
      <table className="param-table">
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>
                {r.label}
                <span className={`tagchip ${r.tag}`}>{r.tag}</span>
                <div className="src">{r.source}</div>
              </td>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="control-hint" style={{ marginTop: 8 }}>
        R = from the reference (exam question) · P = simplification for this educational model · D = derived by the model.
      </p>
    </div>
  );
}
