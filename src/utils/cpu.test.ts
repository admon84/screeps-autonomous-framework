import { getCpuLimit } from 'utils/cpu';
import { describe, expect, it, vi } from 'vitest';

describe('getCpuLimit', () => {
  it.each([
    [10000, 30],
    [9501, 30],
    [9500, 26],
    [9001, 26],
    [9000, 22],
    [8001, 22],
    [8000, 20],
    [5001, 20],
    [5000, 18],
    [4001, 18],
    [4000, 16],
    [3001, 16],
    [3000, 14],
    [2001, 14],
    [2000, 12],
    [1001, 12],
    [1000, 10],
    [0, 10]
  ])('with %i CPU in the bucket, changes a limit of 20 to %i', (bucket, cpuLimit) => {
    vi.stubGlobal('Game', { cpu: { bucket, limit: 20 } });

    expect(getCpuLimit()).toBe(cpuLimit);
  });

  it('returns 500 in the simulation room, which has no limit', () => {
    vi.stubGlobal('Game', { cpu: { bucket: 0 } });

    expect(getCpuLimit()).toBe(500);
  });
});
