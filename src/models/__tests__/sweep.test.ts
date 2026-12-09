import { describe, expect, it } from 'vitest';
import { evaluate, frame, stressFor, type LoadId } from '../loading';

const LOADS: LoadId[] = ['stretch', 'area', 'squeeze', 'shear'];
const ANGLES = [0, 15, 30, 45, 60, 75, 90];
const MISSING = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
const STRAINS = [0, 0.05, 0.2];

describe('full input sweep: network × load × angle × missing links × strain', () => {
  for (const type of ['six', 'four'] as const)
    for (const load of LOADS)
      it(`${type} / ${load}: finite, non-negative stiffness and finite drawing everywhere`, () => {
        for (const th of ANGLES)
          for (const p of MISSING) {
            const r = evaluate(type, p, load, th);
            expect(Number.isFinite(r.stiffness)).toBe(true);
            expect(r.stiffness).toBeGreaterThanOrEqual(-1e-9);
            for (const s of STRAINS) {
              expect(Number.isFinite(stressFor(r.moduli, load, s))).toBe(true);
              const f = frame(type, r.solved, load, s, th, 2);
              for (const n of f.nodes) expect(Number.isFinite(n.pos[0]) && Number.isFinite(n.pos[1])).toBe(true);
              // bounded drawing: broken rows retract and floppy pieces drift (no unique position once rigidity is lost),
              // but nothing runs away: < 8 a at 20% strain drawn 2×
              for (const n of f.nodes) expect(Math.hypot(n.pos[0] - n.ref[0], n.pos[1] - n.ref[1])).toBeLessThan(8);
            }
          }
      });
});
