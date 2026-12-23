import { getCpuLimit } from 'utils/cpu';
import { describe, expect, it, vi } from 'vitest';

const limit = 20;

// The exact thresholds and multipliers are tuning values, so the tests do not repeat them.
describe('getCpuLimit', () => {
  it('allows more than the normal limit when the bucket is full', () => {
    vi.stubGlobal('Game', { cpu: { bucket: 10000, limit } });

    expect(getCpuLimit()).toBeGreaterThan(limit);
  });

  it('allows less than the normal limit when the bucket is empty', () => {
    vi.stubGlobal('Game', { cpu: { bucket: 0, limit } });

    expect(getCpuLimit()).toBeLessThan(limit);
  });

  it('returns a usable limit in the simulation room, where the game sets none', () => {
    vi.stubGlobal('Game', { cpu: { bucket: 0 } });

    expect(getCpuLimit()).toBeGreaterThan(0);
  });
});
