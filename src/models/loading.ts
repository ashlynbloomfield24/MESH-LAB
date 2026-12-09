/**
 * Loads, stiffnesses and drawing frames, all read from the solved network (pure functions).
 *
 * Load frame: arrows are always drawn the same way (stretch → left/right, shear → top slides right).
 * The network is rotated by the load angle θ relative to the load: X = Q x, Q = rot(−θ).
 */
import { getNetwork, getSolved, springsPerArea, SEEDS, type NetworkType, type Solved, type Vec, type Voigt } from './network';

export type LoadId = 'stretch' | 'area' | 'squeeze' | 'shear';
type M2 = [[number, number], [number, number]];

/** Displacement gradient H for a load of size s (load frame). */
export function gradient(load: LoadId, s: number): M2 {
  switch (load) {
    case 'stretch':
      return [[s, 0], [0, 0]];
    case 'area':
      return [[s, 0], [0, s]];
    case 'squeeze':
      return [[-s, 0], [0, -s]];
    case 'shear':
      return [[0, s], [0, 0]]; // simple shear: top edge slides in +x
  }
}

const rot = (t: number): M2 => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
const mul = (A: M2, B: M2): M2 => [
  [A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]],
];
const tr = (A: M2): M2 => [[A[0][0], A[1][0]], [A[0][1], A[1][1]]];

/** Q maps network coordinates into the load frame. */
export const Q = (thetaDeg: number) => rot((-thetaDeg * Math.PI) / 180);

/** Small strain (symmetric part of H) expressed in the network frame, Voigt form. */
export function networkStrain(load: LoadId, s: number, thetaDeg: number): Voigt {
  const q = Q(thetaDeg);
  const Hn = mul(mul(tr(q), gradient(load, s)), q);
  return [Hn[0][0], Hn[1][1], Hn[0][1] + Hn[1][0]];
}

export function energyDensity(C: number[][], e: Voigt): number {
  let w = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) w += 0.5 * e[i] * C[i][j] * e[j];
  return w;
}

export interface Moduli {
  /** area (2-D bulk) modulus K_A = W / (2e²) for equal stretch e in all directions */
  K: number;
  /** shear modulus μ = 2W / γ² for simple shear γ at the load angle */
  mu: number;
  /** stretch modulus C11 = 2W / e² for stretch e in x with the sides held */
  C11: number;
}

export function moduli(C: number[][], thetaDeg: number): Moduli {
  const u = 1;
  return {
    K: energyDensity(C, networkStrain('area', u, thetaDeg)) / 2,
    mu: 2 * energyDensity(C, networkStrain('shear', u, thetaDeg)),
    C11: 2 * energyDensity(C, networkStrain('stretch', u, thetaDeg)),
  };
}

/** Stiffness that governs a load (what the graphs and "stiffness" readouts show). */
export function loadModulus(m: Moduli, load: LoadId): number {
  return load === 'shear' ? m.mu : load === 'stretch' ? m.C11 : m.K;
}

/**
 * Stress for a load of size s, units of k (force per length when k is N/m):
 * stretch σxx = C11·s · area loads: tension = K_A·(ΔA/A) = K_A·(±2s) · shear τ = μ·γ.
 */
export function stressFor(m: Moduli, load: LoadId, s: number): number {
  if (load === 'stretch') return m.C11 * s;
  if (load === 'shear') return m.mu * s;
  return m.K * 2 * (load === 'squeeze' ? -s : s);
}

/** Average of the stiffness matrices over the random missing-link patterns. */
export function averageC(type: NetworkType, p: number): number[][] {
  if (p <= 0) return getSolved(type, 0).C;
  const Cs = Array.from({ length: SEEDS }, (_, s) => getSolved(type, p, s).C);
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => Cs.reduce((acc, C) => acc + C[i][j], 0) / SEEDS));
}

// ---------------------------------------------------------------------------------------------
// Drawing frame

export const VIEW_RADIUS = 4.6; // radius (in a) of the circular patch drawn on screen  [P]

export interface DrawNode {
  ref: Vec; // reference position (load frame, centered)
  pos: Vec; // deformed position (load frame, drawn scale)
}
export interface DrawBond {
  i: number;
  j: number;
  active: boolean;
  force: number; // spring force (units k·a), + tension / − compression, true scale
}
export interface Frame {
  nodes: DrawNode[];
  bonds: DrawBond[];
  maxForce: number;
}

interface Window {
  nodeIdx: number[];
  ref: Vec[]; // network frame, centered
  bondIdx: number[];
  ends: [number, number][];
}
const windowCache = new Map<NetworkType, Window>();
function getWindow(type: NetworkType): Window {
  let w = windowCache.get(type);
  if (w) return w;
  const net = getNetwork(type);
  const cx = net.width / 2;
  const cy = net.height / 2;
  const nodeIdx: number[] = [];
  const ref: Vec[] = [];
  const local = new Map<number, number>();
  net.nodes.forEach(([x, y], i) => {
    const X = x - cx;
    const Y = y - cy;
    if (Math.hypot(X, Y) <= VIEW_RADIUS + 1e-9) {
      local.set(i, nodeIdx.length);
      nodeIdx.push(i);
      ref.push([X, Y]);
    }
  });
  const bondIdx: number[] = [];
  const ends: [number, number][] = [];
  net.bonds.forEach((b, bi) => {
    const la = local.get(b.a);
    const lb = local.get(b.b);
    if (la === undefined || lb === undefined) return;
    // only bonds that do not cross the periodic edge
    if (Math.abs(ref[lb][0] - ref[la][0] - b.r[0]) > 1e-6 || Math.abs(ref[lb][1] - ref[la][1] - b.r[1]) > 1e-6) return;
    bondIdx.push(bi);
    ends.push([la, lb]);
  });
  w = { nodeIdx, ref, bondIdx, ends };
  windowCache.set(type, w);
  return w;
}

/**
 * Node positions and spring forces for load size s (true strain), drawn with deformation × visualScale.
 * The drawing and the numbers come from the same solved network.
 */
export function frame(type: NetworkType, solved: Solved, load: LoadId, s: number, thetaDeg: number, visualScale: number): Frame {
  const win = getWindow(type);
  const q = Q(thetaDeg);
  const H = gradient(load, s);
  const e = networkStrain(load, s, thetaDeg);
  const nodes: DrawNode[] = win.ref.map((x, li) => {
    const X: Vec = [q[0][0] * x[0] + q[0][1] * x[1], q[1][0] * x[0] + q[1][1] * x[1]];
    const gi = win.nodeIdx[li];
    const wx = e[0] * solved.w[0][2 * gi] + e[1] * solved.w[1][2 * gi] + e[2] * solved.w[2][2 * gi];
    const wy = e[0] * solved.w[0][2 * gi + 1] + e[1] * solved.w[1][2 * gi + 1] + e[2] * solved.w[2][2 * gi + 1];
    // w has an arbitrary overall translation; remove it by subtracting the window mean below.
    const Ux = H[0][0] * X[0] + H[0][1] * X[1] + q[0][0] * wx + q[0][1] * wy;
    const Uy = H[1][0] * X[0] + H[1][1] * X[1] + q[1][0] * wx + q[1][1] * wy;
    return { ref: X, pos: [Ux, Uy] as Vec };
  });
  // remove rigid translation of the non-affine part (keeps the patch centred)
  let mx = 0;
  let my = 0;
  nodes.forEach((n) => {
    mx += n.pos[0] - (H[0][0] * n.ref[0] + H[0][1] * n.ref[1]);
    my += n.pos[1] - (H[1][0] * n.ref[0] + H[1][1] * n.ref[1]);
  });
  mx /= nodes.length;
  my /= nodes.length;
  nodes.forEach((n) => {
    n.pos = [n.ref[0] + visualScale * (n.pos[0] - mx), n.ref[1] + visualScale * (n.pos[1] - my)];
  });
  let maxForce = 0;
  const bonds: DrawBond[] = win.bondIdx.map((bi, k) => {
    const active = solved.active[bi];
    const force = active ? e[0] * solved.d[0][bi] + e[1] * solved.d[1][bi] + e[2] * solved.d[2][bi] : 0;
    maxForce = Math.max(maxForce, Math.abs(force));
    return { i: win.ends[k][0], j: win.ends[k][1], active, force };
  });
  return { nodes, bonds, maxForce };
}

// ---------------------------------------------------------------------------------------------
// Everything one network needs for the page

export interface NetworkResult {
  type: NetworkType;
  solved: Solved;
  moduli: Moduli;
  /** springs per unit area present (1/a²) */
  density: number;
  /** stiffness governing the current load */
  stiffness: number;
}

export function evaluate(type: NetworkType, p: number, load: LoadId, thetaDeg: number): NetworkResult {
  const solved = getSolved(type, p, 0);
  const m = moduli(solved.C, thetaDeg);
  return { type, solved, moduli: m, density: springsPerArea(type, solved), stiffness: loadModulus(m, load) };
}

/** Divide a stiffness by springs per area (× a) for the per-spring view. */
export const perSpring = (value: number, density: number) => (density > 0 ? value / density : 0);
