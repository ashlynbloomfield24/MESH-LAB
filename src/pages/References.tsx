import { useState } from 'react';

const CITATION =
  'Lawrence Technological University. BME 6303 Cellular Mechanobiology, Take Home Exam 2, Question 6: six-fold vs four-fold connected membrane protein networks. December 2026.';

export default function References() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CITATION);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <main className="page refs-page">
      <div className="sim-header">
        <div>
          <h1>References</h1>
          <p>Where every part of MESH LAB comes from.</p>
        </div>
      </div>
      <div className="refs-layout">
        <div className="refs-list">
          <section className="card ref-card">
            <div className="ref-num">1</div>
            <div className="ref-body">
              <div className="ref-kind">Only reference · course exam</div>
              <h3>BME 6303 Take Home Exam 2, Question 6</h3>
              <p className="ref-full">{CITATION}</p>
              <p className="ref-summary">
                Asks for a simple computational model comparing the structural properties of cell-membrane-bound protein networks with
                six-fold versus four-fold connectivity, and a description of their relative stiffness under 2-D normal or shear loading.
                Its figure draws each network as protein nodes joined by springs.
              </p>
              <div className="ref-used">
                <b>Used in MESH LAB for</b>
                <ul>
                  <li>The two network geometries (six and four springs per node) and the node-and-spring picture (tag R).</li>
                  <li>The question the site answers: relative stiffness under normal and shear loading (Learn, lesson 6).</li>
                </ul>
              </div>
              <div className="ref-actions">
                <button className="btn btn-secondary" onClick={copy}>
                  {copied ? 'Copied ✓' : 'Copy citation'}
                </button>
              </div>
            </div>
          </section>

          <section className="card refs-secondary">
            <h3>Everything else is derived, not looked up</h3>
            <p className="ref-summary">
              No outside papers were used. Spring stiffness k and length a are set to 1 (tag P), and every stiffness on the site is
              calculated by the model itself (tag D) from the spring energy. The exact six-fold values (√3k/2, √3k/4, 3√3k/4) are used only
              as a check that the solver is correct. Full equations, assumptions and limitations are in the model specification in the
              project repository (docs/MESH-LAB_Computational_Model.md).
            </p>
            <p className="ref-summary" style={{ marginBottom: 0 }}>
              The model was developed in collaboration with an AI assistant (Claude, by Anthropic), as the exam question asks, with every
              design and modelling decision approved by the author.
            </p>
          </section>
        </div>

        <aside className="card author-card" aria-label="About this project">
          <h3>About this project</h3>
          <dl>
            <dt>Name</dt>
            <dd>Ashlyn Bloomfield</dd>
            <dt>Email</dt>
            <dd>
              <a href="mailto:ashlynbloomfield24@gmail.com">ashlynbloomfield24@gmail.com</a>
            </dd>
            <dt>Course</dt>
            <dd>BME 6303 Cellular Mechanobiology, Lawrence Technological University</dd>
            <dt>Project</dt>
            <dd>Take Home Exam 2, Question 6</dd>
            <dt>Source code</dt>
            <dd>
              <a href="https://github.com/ashlynbloomfield24/MESH-LAB" target="_blank" rel="noreferrer">
                github.com/ashlynbloomfield24/MESH-LAB
              </a>
            </dd>
          </dl>
        </aside>
      </div>
    </main>
  );
}
