import { Role } from 'enums/role';
import { CreepService } from 'services/creep';
import { createCreep, stubColony } from 'test/helpers';
import { describe, expect, it, vi } from 'vitest';

function createWorker(name: string, role: Role, target: string, homeroom: string) {
  return createCreep({ name, memory: { role, tier: 1, target, homeroom } });
}

describe('getCreeps', () => {
  // `Role.Harvester` is 0, so a truthy check in the service would lose the harvesters.
  it.each<[string, Role | null, string | null, string | null, string[]]>([
    ['role', Role.Harvester, null, null, ['H1', 'H2', 'H3']],
    ['target', null, 'a', null, ['H1', 'H3', 'U1']],
    ['home room', null, null, 'W1N1', ['H1', 'H2', 'U1']],
    ['role and target', Role.Harvester, 'a', null, ['H1', 'H3']],
    ['role and home room', Role.Harvester, null, 'W1N1', ['H1', 'H2']],
    ['role, target, and home room', Role.Harvester, 'a', 'W1N1', ['H1']]
  ])('filters by %s', (_filter, role, target, homeroom, names) => {
    stubColony(
      [],
      [
        createWorker('H1', Role.Harvester, 'a', 'W1N1'),
        createWorker('H2', Role.Harvester, 'b', 'W1N1'),
        createWorker('H3', Role.Harvester, 'a', 'W2N2'),
        createWorker('U1', Role.Upgrader, 'a', 'W1N1')
      ]
    );

    const creeps = new CreepService().getCreeps(role, target, homeroom);

    expect(creeps.map(creep => creep.name)).toEqual(names);
  });
});

describe('runCreeps', () => {
  it('gives a creep that spawns a home room, but runs only the others', () => {
    const spawning = createCreep({ name: 'H1', spawning: true });
    const living = createCreep({ name: 'H2' });
    const run = vi.fn();
    stubColony([], [spawning, living]);

    new CreepService().runCreeps(Role.Harvester, run);

    expect(spawning.memory.homeroom).toBe('W1N1');
    expect(run.mock.calls.map(([creep]) => creep.name)).toEqual(['H2']);
  });
});
