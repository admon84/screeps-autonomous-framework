import 'prototypes/creep';

import { createCreep } from 'test/helpers';
import { describe, expect, it } from 'vitest';

describe('createCreep', () => {
  it('gives the creep the methods of the creep prototype', () => {
    const creep = createCreep();

    creep.setState(2);

    expect(creep.hadState(2)).toBe(true);
    expect(creep.memory.state).toBe(2);
  });

  it('gives each creep its own memory', () => {
    createCreep().memory.state = 2;

    expect(createCreep().memory.state).toBeUndefined();
  });

  it('uses the overrides, also for a getter of the creep prototype', () => {
    const creep = createCreep({ name: 'Builder1', isFull: true });

    expect(creep.name).toBe('Builder1');
    expect(creep.isFull).toBe(true);
  });
});
