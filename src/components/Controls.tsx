import { PRESETS, STRAIN_WARN, type SimState } from '../data/presets';
import InfoTip from './InfoTip';

interface Props {
  state: SimState;
  onChange: (s: Partial<SimState>) => void;
  visualScale: number;
  onVisualScale: (v: number) => void;
  showHeat: boolean;
  onShowHeat: (v: boolean) => void;
  perSpringView: boolean;
  onPerSpring: (v: boolean) => void;
  onReset: () => void;
}

function Slider(props: {
  id: string;
  label: string;
  info: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  hint?: string;
  onChange: (v: number) => void;
}) {
  const fill = ((props.value - props.min) / (props.max - props.min)) * 100;
  return (
    <div className="control">
      <div className="control-head">
        <label className="control-label" htmlFor={props.id}>
          {props.label} <InfoTip id={props.info} align="right" />
        </label>
        <span className="control-value">{props.display}</span>
      </div>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        style={{ ['--fill' as string]: `${fill}%` }}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      {props.hint && <div className="control-hint">{props.hint}</div>}
    </div>
  );
}

export default function Controls(p: Props) {
  const { state } = p;
  return (
    <aside className="card panel" aria-label="Controls">
      <div className="panel-section">
        <div className="section-title">
          Load presets <InfoTip id="preset" align="right" />
        </div>
        <div className="preset-grid">
          {PRESETS.map((x) => (
            <button key={x.id} className={`preset ${state.load === x.id ? 'active' : ''}`} onClick={() => p.onChange({ load: x.id })} aria-pressed={state.load === x.id}>
              <span className="p-icon" aria-hidden>
                {x.icon}
              </span>
              <span className="p-label">{x.label}</span>
              <span className="p-sum">{x.summary}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="section-title">Advanced</div>
        <Slider
          id="strain"
          label={state.load === 'shear' ? 'Shear strain γ' : 'Strain ε'}
          info="strain"
          value={Math.round(state.strain * 1000) / 10}
          min={0}
          max={20}
          step={0.5}
          display={`${(state.strain * 100).toFixed(1)} %`}
          hint={state.strain > STRAIN_WARN ? 'Beyond the 10% small-strain limit' : '0–20 %. Small-strain model valid to about 10 %.'}
          onChange={(v) => p.onChange({ strain: v / 100 })}
        />
        <Slider
          id="angle"
          label="Load angle θ"
          info="angle"
          value={state.angle}
          min={0}
          max={90}
          step={5}
          display={`${state.angle}°`}
          hint="Angle between the load and the network's spring rows"
          onChange={(v) => p.onChange({ angle: v })}
        />
      </div>

      <div className="panel-section">
        <div className="section-title">Display</div>
        <div className="control">
          <div className="control-head">
            <span className="control-label">
              Deformation <InfoTip id="scale" align="right" />
            </span>
          </div>
          <div className="segmented full" role="group" aria-label="Deformation scale">
            <button className={p.visualScale === 2 ? 'active' : ''} onClick={() => p.onVisualScale(2)}>
              2× magnified
            </button>
            <button className={p.visualScale === 1 ? 'active' : ''} onClick={() => p.onVisualScale(1)}>
              True scale
            </button>
          </div>
        </div>
        <div className="switch-row">
          <label className="switch">
            <input type="checkbox" checked={p.showHeat} onChange={(e) => p.onShowHeat(e.target.checked)} />
            <span className="track" />
            Spring force heat map
          </label>
          <InfoTip id="heatmap" align="right" />
        </div>
        <div className="switch-row">
          <label className="switch">
            <input type="checkbox" checked={p.perSpringView} onChange={(e) => p.onPerSpring(e.target.checked)} />
            <span className="track" />
            Per-spring view
          </label>
          <InfoTip id="perSpring" align="right" />
        </div>
      </div>

      <button className="btn btn-secondary" onClick={p.onReset}>
        Reset to default
      </button>
    </aside>
  );
}
