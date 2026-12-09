/**
 * MESH LAB spring-network model (spec: docs/MESH-LAB_Computational_Model.md).
 *
 * A periodic N × N patch of protein nodes joined by identical linear springs (stiffness k, rest length a).
 * Linearized (small-strain) mechanics: spring stretch δ_b = n_b·(ε r_b) + n_b·(w_j − w_i).
 * The non-affine node displacements w are found by minimizing the spring energy (conjugate gradient).
 */

export type NetworkType = 'six' | 'four';
export type Vec = [number, number];

export const K_SPRING = 1; // k  [P]
export const A_SPACING = 1; // a  [P]
export const PATCH_N = 12; // N  [P]
export const SEEDS = 5; // random missing-link patterns averaged  [P]

export interface Bond {
  a: number;
  b: number;
  /** rest vector from node a to node b (true, unwrapped) */
  r: Vec;
  /** unit vector along r */
  n: Vec;
}

export interface Network {
  type: NetworkType;
  N: number;
  /** node positions in a rectangle [0, width) × [0, height) (wrapped for drawing) */
  nodes: Vec[];
  bonds: Bond[];
  area: number;
  width: number;
  height: number;
  springsPerNode: number;
}

const S3 = Math.sqrt(3) / 2;

export function buildNetwork(type: NetworkType, N = PATCH_N): Network {
  const a = A_SPACING;
  const a2: Vec = type === 'six' ? [0.5 * a, S3 * a] : [0, a];
  const id = (i: number, j: number) => (((i % N) + N) % N) * N + (((j % N) + N) % N);
  const nodes: Vec[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      let x = i * a + j * a2[0];
      x = ((x % (N * a)) + N * a) % (N * a);
      nodes.push([x, j * a2[1]]);
    }
  const steps: [number, number][] = type === 'six' ? [[1, 0], [0, 1], [-1, 1]] : [[1, 0], [0, 1]];
  const bonds: Bond[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      for (const [di, dj] of steps) {
        const r: Vec = [di * a + dj * a2[0], dj * a2[1]];
        const L = Math.hypot(r[0], r[1]);
        bonds.push({ a: id(i, j), b: id(i + di, j + dj), r, n: [r[0] / L, r[1] / L] });
      }
  return {
    type,
    N,
    nodes,
    bonds,
    area: N * N * a * a2[1],
    width: N * a,
    height: N * a2[1],
    springsPerNode: steps.length * 2,
  };
}

/** Seeded random number per bond; a bond is missing when its number is below p, so patterns are nested as p grows. */
export function bondRandoms(count: number, seed: number): Float64Array {
  let s = (seed * 2654435761 + 12345) >>> 0;
  const out = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    out[i] = s / 4294967296;
  }
  return out;
}

export function activeMask(net: Network, p: number, seed: number): boolean[] {
  if (p <= 0) return net.bonds.map(() => true);
  const r = bondRandoms(net.bonds.length, seed);
  return net.bonds.map((_, i) => r[i] >= p);
}

/** Strain in Voigt form [εxx, εyy, γxy] (γ = 2εxy, engineering shear). */
export type Voigt = [number, number, number];

export interface Solved {
  /** 3 × 3 stiffness matrix in the network frame (units of k): W = ½ eᵀ C e */
  C: number[][];
  /** relaxed node displacements for each unit basis strain */
  w: Float64Array[];
  /** relaxed spring stretch for each unit basis strain (units of a) */
  d: Float64Array[];
  active: boolean[];
  activeCount: number;
  /** CG iterations used per basis strain (diagnostics) */
  iterations: number[];
}

/** Affine stretch of a bond for unit basis strain i (εxx, εyy, γxy). */
function affine(b: Bond, i: number): number {
  const L = Math.hypot(b.r[0], b.r[1]);
  if (i === 0) return L * b.n[0] * b.n[0];
  if (i === 1) return L * b.n[1] * b.n[1];
  return L * b.n[0] * b.n[1];
}

export function solveNetwork(net: Network, active: boolean[]): Solved {
  const k = K_SPRING;
  const dof = 2 * net.nodes.length;
  const B = net.bonds.filter((_, i) => active[i]);
  const applyA = (w: Float64Array, out: Float64Array) => {
    out.fill(0);
    for (const b of B) {
      const d = b.n[0] * (w[2 * b.b] - w[2 * b.a]) + b.n[1] * (w[2 * b.b + 1] - w[2 * b.a + 1]);
      const fx = k * d * b.n[0];
      const fy = k * d * b.n[1];
      out[2 * b.b] += fx;
      out[2 * b.b + 1] += fy;
      out[2 * b.a] -= fx;
      out[2 * b.a + 1] -= fy;
    }
  };
  const ws: Float64Array[] = [];
  const ds: Float64Array[] = [];
  const iterations: number[] = [];
  for (let basis = 0; basis < 3; basis++) {
    const rhs = new Float64Array(dof);
    for (const b of B) {
      const f = k * affine(b, basis);
      rhs[2 * b.b] -= f * b.n[0];
      rhs[2 * b.b + 1] -= f * b.n[1];
      rhs[2 * b.a] += f * b.n[0];
      rhs[2 * b.a + 1] += f * b.n[1];
    }
    // Conjugate gradient on the (positive semi-definite) network stiffness matrix.
    const w = new Float64Array(dof);
    const r = rhs.slice();
    const p = r.slice();
    const Ap = new Float64Array(dof);
    let rr = dot(r, r);
    const tol = 1e-20 * Math.max(1, rr);
    let it = 0;
    for (; it < 3000 && rr > tol; it++) {
      applyA(p, Ap);
      const pAp = dot(p, Ap);
      if (pAp <= 1e-30) break;
      const alpha = rr / pAp;
      for (let i = 0; i < dof; i++) {
        w[i] += alpha * p[i];
        r[i] -= alpha * Ap[i];
      }
      const rn = dot(r, r);
      const beta = rn / rr;
      for (let i = 0; i < dof; i++) p[i] = r[i] + beta * p[i];
      rr = rn;
    }
    iterations.push(it);
    const d = new Float64Array(net.bonds.length);
    net.bonds.forEach((b, i) => {
      if (!active[i]) return;
      d[i] = affine(b, basis) + b.n[0] * (w[2 * b.b] - w[2 * b.a]) + b.n[1] * (w[2 * b.b + 1] - w[2 * b.a + 1]);
    });
    ws.push(w);
    ds.push(d);
  }
  const C = [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => {
      let s = 0;
      for (let b = 0; b < net.bonds.length; b++) if (active[b]) s += k * ds[i][b] * ds[j][b];
      return s / net.area;
    }),
  );
  return { C, w: ws, d: ds, active, activeCount: B.length, iterations };
}

function dot(a: Float64Array, b: Float64Array) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

// ---------------------------------------------------------------------------------------------
// Caching: networks and solved stiffness matrices are reused across renders.
const netCache = new Map<NetworkType, Network>();
export function getNetwork(type: NetworkType): Network {
  let n = netCache.get(type);
  if (!n) netCache.set(type, (n = buildNetwork(type)));
  return n;
}
const solveCache = new Map<string, Solved>();
/** Solved network for a missing-link fraction p and random pattern seed (0-based). */
export function getSolved(type: NetworkType, p: number, seed = 0): Solved {
  const pr = Math.round(p * 1000) / 1000;
  const key = `${type}|${pr <= 0 ? 0 : pr}|${pr <= 0 ? 0 : seed}`;
  let s = solveCache.get(key);
  if (!s) {
    const net = getNetwork(type);
    s = solveNetwork(net, activeMask(net, pr, seed));
    solveCache.set(key, s);
  }
  return s;
}
/** Springs per unit area actually present (units 1/a²). */
export function springsPerArea(type: NetworkType, solved: Solved): number {
  return solved.activeCount / getNetwork(type).area;
}
