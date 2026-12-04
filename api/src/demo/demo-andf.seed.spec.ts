import communes from '../land/communes.json';
import { DEMO_ANDF_PARCELS } from './demo-andf.data';
import { demoUuid, rectangle } from './demo-andf.seed';

describe('registre ANDF fictif', () => {
  it('donne des identifiants UUID stables', () => {
    expect(demoUuid('a')).toBe(demoUuid('a'));
    expect(demoUuid('a')).not.toBe(demoUuid('b'));
    expect(demoUuid('a')).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it('ferme chaque polygone', () => {
    const ring = rectangle([1.2, 6.2], [20, 20]).coordinates[0];
    expect(ring).toHaveLength(5);
    expect(ring[4]).toEqual(ring[0]);
  });

  it('utilise des cles uniques et des communes du pilote', () => {
    const keys = DEMO_ANDF_PARCELS.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const p of DEMO_ANDF_PARCELS)
      expect(Object.keys(communes)).toContain(p.commune);
  });
});
