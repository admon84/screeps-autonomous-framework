import 'prototypes/creep';

import { createCreep } from 'test/helpers';
import { describe, expect, it, vi } from 'vitest';

const harvestState = 1;
const transferState = 2;

describe('setStateAndRun', () => {
  it('passes the extra arguments to the run function unchanged', () => {
    const creep = createCreep();
    const runFunction = vi.fn();

    creep.setStateAndRun(harvestState, runFunction, 'source1', [1, 2]);

    expect(runFunction.mock.calls).toEqual([[creep, 'source1', [1, 2]]]);
  });

  it('runs each state at most one time per tick when two states switch to each other', () => {
    const creep = createCreep();
    const runs: string[] = [];

    function runHarvest() {
      runs.push('harvest');
      creep.setStateAndRun(transferState, runTransfer);
    }
    function runTransfer() {
      runs.push('transfer');
      creep.setStateAndRun(harvestState, runHarvest);
    }
    creep.setStateAndRun(harvestState, runHarvest);

    expect(runs).toEqual(['harvest', 'transfer']);
    expect(creep.memory.state).toBe(harvestState);
  });
});
