// Periodic central-force spring network, linear (small-strain) model.
// Moduli in units of k (2-D, N/m when k is in N/m). a = 1.
function lattice(type, N) {
  const nodes = [], bonds = [];
  const id = (i, j) => ((i + N) % N) * N + ((j + N) % N);
  const s3 = Math.sqrt(3) / 2;
  const a1 = [1, 0], a2 = type === 'tri' ? [0.5, s3] : [0, 1];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) nodes.push([i * a1[0] + j * a2[0], i * a1[1] + j * a2[1]]);
  const nbrs = type === 'tri' ? [[1, 0], [0, 1], [-1, 1]] : [[1, 0], [0, 1]];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [di, dj] of nbrs) {
    const r = [di * a1[0] + dj * a2[0], di * a1[1] + dj * a2[1]];
    bonds.push({ a: id(i, j), b: id(i + di, j + dj), r });
  }
  const area = N * N * (type === 'tri' ? s3 : 1);
  return { nodes, bonds, area };
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Energy after relaxing non-affine displacements w (CG on normal equations).
function energy(net, eps, k = 1) {
  const { bonds, nodes } = net, n = nodes.length;
  const B = bonds.map(b => { const L = Math.hypot(...b.r); return { ...b, n: [b.r[0] / L, b.r[1] / L], L }; });
  const aff = B.map(b => (b.n[0] * (eps[0][0] * b.r[0] + eps[0][1] * b.r[1]) + b.n[1] * (eps[1][0] * b.r[0] + eps[1][1] * b.r[1])));
  // A w = -f, where stretch d_b = aff_b + n_b.(w_b - w_a)
  const applyA = (w) => { const out = new Float64Array(2 * n); for (const b of B) { const d = b.n[0] * (w[2 * b.b] - w[2 * b.a]) + b.n[1] * (w[2 * b.b + 1] - w[2 * b.a + 1]); for (let c = 0; c < 2; c++) { out[2 * b.b + c] += k * d * b.n[c]; out[2 * b.a + c] -= k * d * b.n[c]; } } return out; };
  const rhs = new Float64Array(2 * n); B.forEach((b, i) => { for (let c = 0; c < 2; c++) { rhs[2 * b.b + c] -= k * aff[i] * b.n[c]; rhs[2 * b.a + c] += k * aff[i] * b.n[c]; } });
  let w = new Float64Array(2 * n), r = rhs.slice(), p = r.slice(), rr = r.reduce((s, x) => s + x * x, 0);
  for (let it = 0; it < 4000 && rr > 1e-24; it++) { const Ap = applyA(p); const pAp = p.reduce((s, x, i) => s + x * Ap[i], 0); if (pAp <= 1e-30) break; const al = rr / pAp; for (let i = 0; i < w.length; i++) { w[i] += al * p[i]; r[i] -= al * Ap[i]; } const rn = r.reduce((s, x) => s + x * x, 0); for (let i = 0; i < p.length; i++) p[i] = r[i] + (rn / rr) * p[i]; rr = rn; }
  let E = 0; B.forEach((b, i) => { const d = aff[i] + b.n[0] * (w[2 * b.b] - w[2 * b.a]) + b.n[1] * (w[2 * b.b + 1] - w[2 * b.a + 1]); E += 0.5 * k * d * d; });
  return E / net.area;
}
const rot = (e, th) => { const c = Math.cos(th), s = Math.sin(th); const R = [[c, -s], [s, c]]; const m = (A, Bm) => A.map((r, i) => [0, 1].map(j => r[0] * Bm[0][j] + r[1] * Bm[1][j])); return m(m(R, e), [[c, s], [-s, c]]); };
const moduli = (net, th = 0) => {
  const e = 0.01;
  const K = energy(net, [[e, 0], [0, e]]) / (2 * e * e);           // area (2-D bulk) modulus
  const simple = energy(net, rot([[0, e / 2], [e / 2, 0]], th)) * 2 / (e * e); // shear modulus, simple shear
  const C11 = energy(net, rot([[e, 0], [0, 0]], th)) * 2 / (e * e); // uniaxial strain (laterally constrained)
  return { K: +K.toFixed(4), mu: +simple.toFixed(4), C11: +C11.toFixed(4) };
};
const springsPerArea = t => (t === 'tri' ? 3 / (Math.sqrt(3) / 2) : 2);
for (const t of ['tri', 'sq']) {
  const net = lattice(t, 12);
  console.log(t, 'springs/area', springsPerArea(t).toFixed(4));
  for (const deg of [0, 15, 30, 45]) console.log('  angle', deg, moduli(net, deg * Math.PI / 180));
}
console.log('exact tri: K=', (Math.sqrt(3) / 2).toFixed(4), ' mu=', (Math.sqrt(3) / 4).toFixed(4), ' C11=', (3 * Math.sqrt(3) / 4).toFixed(4));
for (const t of ['tri', 'sq']) {
  const line = [];
  for (const p of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) {
    let Ks = 0, ms = 0; const S = 5;
    for (let s = 0; s < S; s++) { const net = lattice(t, 12); const R = rng(1000 * s + 7); net.bonds = net.bonds.filter(() => R() >= p); const m = moduli(net); Ks += m.K; ms += m.mu; }
    line.push(`p=${p}: K=${(Ks / S).toFixed(3)} mu=${(ms / S).toFixed(3)}`);
  }
  console.log(t, 'missing links\n  ' + line.join('\n  '));
}
