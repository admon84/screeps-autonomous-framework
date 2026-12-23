import { getHeavyWorkerBody, getMaxTierHeavyWorker, getMaxTierSimpleWorker, getSimpleWorkerBody } from 'utils/profile';
import { describe, expect, it } from 'vitest';

describe('getSimpleWorkerBody', () => {
  it('repeats the worker parts once for each tier', () => {
    expect(getSimpleWorkerBody(2)).toEqual([WORK, MOVE, CARRY, MOVE, WORK, MOVE, CARRY, MOVE]);
  });

  it('caps the tier at the maximum creep size', () => {
    const body = getSimpleWorkerBody(100);

    expect(body).toEqual(getSimpleWorkerBody(Math.floor(MAX_CREEP_SIZE / 4)));
    expect(body.length).toBeLessThanOrEqual(MAX_CREEP_SIZE);
  });
});

describe('getHeavyWorkerBody', () => {
  it('uses the carry group for the odd tier', () => {
    expect(getHeavyWorkerBody(1)).toEqual([WORK, CARRY, MOVE, MOVE]);
  });

  it('splits an even tier between the work group and the carry group', () => {
    expect(getHeavyWorkerBody(2)).toEqual([WORK, WORK, MOVE, MOVE, WORK, CARRY, MOVE, MOVE]);
  });

  it('caps the tier at the maximum creep size', () => {
    const body = getHeavyWorkerBody(100);

    expect(body).toEqual(getHeavyWorkerBody(Math.floor(MAX_CREEP_SIZE / 8)));
    expect(body.length).toBeLessThanOrEqual(MAX_CREEP_SIZE);
  });
});

// `getMaxTier` never returns once the energy covers the capped body (1650 heavy, 3000 simple), so stay below that.
describe('getMaxTierSimpleWorker', () => {
  it.each([
    [249, 0],
    [250, 1],
    [499, 1],
    [500, 2]
  ])('returns the highest tier that %i energy can pay for: %i', (energy, tier) => {
    expect(getMaxTierSimpleWorker(energy)).toBe(tier);
  });
});

describe('getMaxTierHeavyWorker', () => {
  it.each([
    [249, 0],
    [250, 1],
    [549, 1],
    [550, 2]
  ])('returns the highest tier that %i energy can pay for: %i', (energy, tier) => {
    expect(getMaxTierHeavyWorker(energy)).toBe(tier);
  });
});
