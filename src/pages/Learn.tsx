import NetworkViz from '../components/NetworkViz';
import { COLOR } from '../data/presets';
import { LESSONS } from '../data/learnContent';
import { evaluate, frame } from '../models/loading';

export default function Learn({ lessonId, onOpen }: { lessonId: string | null; onOpen: (id: string | null) => void }) {
  const idx = LESSONS.findIndex((l) => l.id === lessonId);
  if (idx < 0) {
    return (
      <main className="page learn-page">
        <div className="sim-header">
          <div>
            <h1>Learn</h1>
            <p>Six short lessons on why connectivity decides how a membrane protein network resists normal and shear loading.</p>
          </div>
        </div>
        <div className="lesson-grid">
          {LESSONS.map((l, i) => (
            <button key={l.id} className="card lesson-card" onClick={() => onOpen(l.id)}>
              <span className="lesson-num">{i + 1}</span>
              <span className="lesson-icon" aria-hidden>
                {l.icon}
              </span>
              <h2>{l.title}</h2>
              <p>{l.lead}</p>
              <span className="lesson-go">Read lesson →</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  const l = LESSONS[idx];
  const d = l.diagram;
  const r = evaluate(d.network, d.missing, d.load, d.angle);
  const fr = frame(d.network, r.solved, d.load, d.strain, d.angle, 2);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  return (
    <main className="page learn-page">
      <button className="collapse-btn" onClick={() => onOpen(null)}>
        ← All lessons
      </button>
      <article className="card lesson">
        <div className="lesson-kicker">
          Lesson {idx + 1} of {LESSONS.length}
        </div>
        <h1>
          <span aria-hidden>{l.icon}</span> {l.title}
        </h1>
        <p className="lesson-lead">{l.lead}</p>
        <figure className="lesson-figure">
          <NetworkViz
            frame={fr}
            load={d.load}
            strainNow={d.strain}
            angle={d.angle}
            visualScale={2}
            color={COLOR[d.network]}
            showHeat={false}
            heatMax={1}
          />
          <figcaption>{d.caption}</figcaption>
        </figure>
        {l.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <div className="callout">
          <b>{l.callout.title}</b>
          <span>{l.callout.text}</span>
        </div>
        <h3>Key takeaways</h3>
        <ul className="takeaways">
          {l.takeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <a className="btn btn-primary try-btn" href={`#/simulation?${l.tryIt}`}>
          Try it in the Simulation →
        </a>
        <p className="lesson-src">Source: {l.source}</p>
      </article>
      <nav className="lesson-nav" aria-label="Lesson navigation">
        {prev ? (
          <button className="btn btn-secondary" onClick={() => onOpen(prev.id)}>
            ← {prev.title}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button className="btn btn-secondary" onClick={() => onOpen(next.id)}>
            {next.title} →
          </button>
        )}
      </nav>
    </main>
  );
}
