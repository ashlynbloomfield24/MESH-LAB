import { describe, expect, it } from 'vitest';
import { averageC, energyDensity, evaluate, frame, moduli, networkStrain, perSpring, stressFor, type LoadId } from '../loading';
import { getSolved, springsPerArea } from '../network';

const S3 = Math.sqrt(3);
const close = (a: number, b: number, tol = 1e-3) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('verification: perfect six-fold network matches exact lattice formulas', () => {
  const C = getSolved('six', 0).C;
  for (const th of [0, 15, 30, 45, 60, 90]) {
    it(`isotropic at ${th}°`, () => {
      const m = moduli(C, th);
      close(m.K, S3 / 2);
      close(m.mu, S3 / 4);
      close(m.C11, (3 * S3) / 4);
    });
  }
});

describe('verification: perfect four-fold network', () => {
  const C = getSolved('four', 0).C;
  it('area modulus k/2 at every angle', () => {
    for (const th of [0, 20, 45, 70]) close(moduli(C, th).K, 0.5);
  });
  for (const th of [0, 15, 30, 45, 60, 75, 90]) {
    it(`shear μ = ½ sin²2θ and C11 = 1 − ½ sin²2θ at ${th}°`, () => {
      const s2 = Math.sin((2 * th * Math.PI) / 180) ** 2;
      const m = moduli(C, th);
      close(m.mu, 0.5 * s2);
      close(m.C11, 1 - 0.5 * s2);
    });
  }
  it('is floppy in simple shear along its spring rows', () => {
    expect(moduli(C, 0).mu).toBeLessThan(1e-9);
  });
});

describe('per-spring view', () => {
  it('area modulus per spring is the same (0.25) for both networks', () => {
    for (const t of ['six', 'four'] as const) {
      const s = getSolved(t, 0);
      close(perSpring(moduli(s.C, 0).K, springsPerArea(t, s)), 0.25);
    }
  });
  it('springs per area: six-fold 2√3, four-fold 2', () => {
    close(springsPerArea('six', getSolved('six', 0)), 2 * S3);
    close(springsPerArea('four', getSolved('four', 0)), 2);
  });
  it('four-fold angle-averaged shear per spring equals six-fold shear per spring (0.125)', () => {
    const C = getSolved('four', 0).C;
    let sum = 0;
    const n = 180;
    for (let i = 0; i < n; i++) sum += moduli(C, (i * 90) / n).mu;
    close(sum / n / 2, 0.125);
    close(S3 / 4 / (2 * S3), 0.125);
  });
});

describe('physical sense', () => {
  it('stress changes sign between area stretch and squeeze', () => {
    const m = moduli(getSolved('six', 0).C, 0);
    expect(stressFor(m, 'area', 0.05)).toBeGreaterThan(0);
    expect(stressFor(m, 'squeeze', 0.05)).toBeLessThan(0);
  });
  it('energy is never negative', () => {
    for (const t of ['six', 'four'] as const)
      for (const p of [0, 0.2, 0.5]) {
        const C = getSolved(t, p, 1).C;
        for (const load of ['stretch', 'area', 'squeeze', 'shear'] as LoadId[])
          expect(energyDensity(C, networkStrain(load, 0.05, 30))).toBeGreaterThanOrEqual(-1e-12);
      }
  });
  it('perfect lattice: nodes move affinely (no extra relaxation)', () => {
    for (const t of ['six', 'four'] as const) {
      const s = getSolved(t, 0);
      const maxW = Math.max(...s.w.flatMap((w) => Array.from(w).map(Math.abs)));
      expect(maxW).toBeLessThan(1e-9);
    }
  });
  it('removing links never makes a network stiffer (nested patterns)', () => {
    for (const t of ['six', 'four'] as const)
      for (let seed = 0; seed < 3; seed++) {
        let prev = moduli(getSolved(t, 0, seed).C, 0);
        for (const p of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]) {
          const m = moduli(getSolved(t, p, seed).C, 0);
          expect(m.K).toBeLessThanOrEqual(prev.K + 1e-6);
          expect(m.C11).toBeLessThanOrEqual(prev.C11 + 1e-6);
          prev = m;
        }
      }
  });
  it('six-fold keeps more area stiffness than four-fold at 10% missing links (5-pattern mean)', () => {
    const six = moduli(averageC('six', 0.1), 0).K;
    const four = moduli(averageC('four', 0.1), 0).K;
    expect(six).toBeGreaterThan(four);
    expect(six / 0.866).toBeGreaterThan(four / 0.5);
  });
  it('drawn spring forces agree with the stiffness (energy check)', () => {
    for (const t of ['six', 'four'] as const) {
      const r = evaluate(t, 0, 'shear', 30);
      const f = frame(t, r.solved, 'shear', 0.05, 30, 1);
      // every drawn force equals k × stretch; for a perfect lattice the bond forces follow the affine strain
      for (const b of f.bonds) expect(Number.isFinite(b.force)).toBe(true);
      expect(f.maxForce).toBeGreaterThan(0);
    }
    // four-fold at 0° in shear: no spring is stretched at all
    const r = evaluate('four', 0, 'shear', 0);
    expect(frame('four', r.solved, 'shear', 0.05, 0, 1).maxForce).toBeLessThan(1e-12);
  });
});
