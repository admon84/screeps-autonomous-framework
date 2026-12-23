import {
  getCostForBody,
  getHeavyWorkerBody,
  getMaxTierHeavyWorker,
  getMaxTierSimpleWorker,
  getSimpleWorkerBody
} from 'utils/profile';
import { describe, expect, it } from 'vitest';

const oversizedTier = 100;

// The part layout of each body is an example, so the tests check only the rules that each layout must follow.
describe.each([
  { name: 'simple worker', getBody: getSimpleWorkerBody, getMaxTier: getMaxTierSimpleWorker },
  { name: 'heavy worker', getBody: getHeavyWorkerBody, getMaxTier: getMaxTierHeavyWorker }
])('$name', ({ getBody, getMaxTier }) => {
  it('never exceeds the maximum creep size', () => {
    expect(getBody(oversizedTier).length).toBeLessThanOrEqual(MAX_CREEP_SIZE);
  });

  it('gets the largest tier that the energy can pay for', () => {
    const energy = 1000;

    const tier = getMaxTier(energy);

    expect(getCostForBody(getBody(tier))).toBeLessThanOrEqual(energy);
    expect(getCostForBody(getBody(tier + 1))).toBeGreaterThan(energy);
  });

  it('stops at the largest body when the energy can pay for more', () => {
    expect(getBody(getMaxTier(12900))).toEqual(getBody(oversizedTier));
  });
});
