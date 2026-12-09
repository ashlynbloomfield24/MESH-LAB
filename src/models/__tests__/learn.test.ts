import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../data/learnContent';
import { PRESETS } from '../../data/presets';
import { averageC, moduli } from '../loading';

describe('Learn content', () => {
  it('every "Try it" link uses a real preset and valid parameters', () => {
    for (const l of LESSONS) {
      const q = new URLSearchParams(l.tryIt);
      if (q.has('preset')) expect(PRESETS.map((p) => p.id)).toContain(q.get('preset'));
      if (q.has('network')) expect(['six', 'four']).toContain(q.get('network'));
      for (const k of ['angle', 'missing', 'strain']) if (q.has(k)) expect(Number.isFinite(Number(q.get(k)))).toBe(true);
    }
  });
  it('lesson ids are unique', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });
  it('"Missing links" lesson numbers match the model (10% missing, 5-pattern mean)', () => {
    const sixKept = moduli(averageC('six', 0.1), 0).K / moduli(averageC('six', 0), 0).K;
    const fourKept = moduli(averageC('four', 0.1), 0).K / moduli(averageC('four', 0), 0).K;
    // lesson says: six-fold keeps about 71%, four-fold loses about 74% (keeps ~26%)
    expect(Math.abs(sixKept - 0.71)).toBeLessThan(0.05);
    expect(Math.abs(fourKept - 0.26)).toBeLessThan(0.06);
  });
  it('six-fold becomes floppy between 30% and 40% missing (lesson claim)', () => {
    expect(moduli(averageC('six', 0.3), 0).K).toBeGreaterThan(0.01);
    expect(moduli(averageC('six', 0.4), 0).K).toBeLessThan(0.01);
  });
});
