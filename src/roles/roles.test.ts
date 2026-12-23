import 'prototypes/creep';

import { LogLevel } from 'enums/logLevel';
import { Role } from 'enums/role';
import { run as runBuilder } from 'roles/builder';
import { run as runHarvester } from 'roles/harvester';
import { run as runUpgrader } from 'roles/upgrader';
import { createCreep, createRoom } from 'test/helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The values of the private `State` enum in each role. A living creep keeps them in `Memory`.
const harvestState = 1;
const workState = 2;

const source = { id: 'source1' } as Source;
const controller = { id: 'controller1' } as StructureController;
const site = { id: 'site1' } as ConstructionSite;
const spawn = {
  structureType: STRUCTURE_SPAWN,
  store: { getFreeCapacity: () => 300 }
} as unknown as StructureSpawn;

const roomObjects: Partial<Record<FindConstant, unknown[]>> = {
  [FIND_SOURCES]: [source],
  [FIND_STRUCTURES]: [spawn],
  [FIND_CONSTRUCTION_SITES]: [site]
};
const find = (type: FindConstant, options?: { filter?: (object: unknown) => boolean }) =>
  (roomObjects[type] ?? []).filter(options?.filter ?? (() => true));

const workRoom = createRoom({ controller, find: find as Room['find'] });
const emptyRoom = createRoom({ find: () => [] });

interface WorkerOptions {
  state?: number;
  energy?: number;
  capacity?: number;
  room?: Room;
  actionResult?: OK | ERR_NOT_IN_RANGE;
}

/** By default, the creep is partly full and in range of each target. */
function createWorker({ state, energy = 20, capacity = 50, room = workRoom, actionResult = OK }: WorkerOptions): Creep {
  // The game returns ERR_INVALID_TARGET (-7) for a missing target.
  const createAction = () => vi.fn((target?: unknown) => (target ? actionResult : -7));
  return createCreep({
    room,
    memory: { role: Role.Harvester, tier: 1, target: `W1N1-${source.id}`, state },
    store: { [RESOURCE_ENERGY]: energy, getFreeCapacity: () => capacity - energy } as unknown as StoreDefinition,
    say: vi.fn(),
    moveTo: vi.fn(),
    harvest: createAction(),
    transfer: createAction(),
    upgradeController: createAction(),
    build: createAction()
  });
}

beforeEach(() => {
  vi.stubGlobal('Game', { getObjectById: (id: string) => (id === source.id ? source : null) });
  // The lowest log level keeps the unknown state silent and needs no `Game.shard`.
  vi.stubGlobal('Memory', { settings: { loglevel: LogLevel.Alert } });
});

describe.each([
  { name: 'harvester', run: runHarvester, action: 'transfer', args: [spawn, RESOURCE_ENERGY] },
  { name: 'upgrader', run: runUpgrader, action: 'upgradeController', args: [controller] },
  { name: 'builder', run: runBuilder, action: 'build', args: [site] }
] as const)('$name', ({ run, action, args }) => {
  it(`starts to ${action} when it is full`, () => {
    const creep = createWorker({ state: harvestState, energy: 50 });

    run(creep);

    expect(creep.memory.state).toBe(workState);
    expect(creep[action]).toHaveBeenCalledWith(...args);
    expect(creep.harvest).not.toHaveBeenCalled();
  });

  it('starts to harvest when it is empty', () => {
    const creep = createWorker({ state: workState, energy: 0 });

    run(creep);

    expect(creep.memory.state).toBe(harvestState);
    expect(creep.harvest).toHaveBeenCalledWith(source);
    expect(creep[action]).not.toHaveBeenCalled();
  });

  it.each([undefined, 99])('goes to harvest from the state %s', state => {
    const creep = createWorker({ state });

    run(creep);

    expect(creep.memory.state).toBe(harvestState);
    expect(creep.harvest).toHaveBeenCalledWith(source);
  });

  it('keeps harvesting when it is partly full, and moves only when the source is out of range', () => {
    const near = createWorker({ state: harvestState });
    const far = createWorker({ state: harvestState, actionResult: ERR_NOT_IN_RANGE });

    run(near);
    run(far);

    expect(near.memory.state).toBe(harvestState);
    expect(near.harvest).toHaveBeenCalledWith(source);
    expect(near.moveTo).not.toHaveBeenCalled();
    expect(far.moveTo).toHaveBeenCalledWith(source, expect.anything());
  });

  it(`keeps its ${action} task when it is partly full, and moves only when the target is out of range`, () => {
    const near = createWorker({ state: workState });
    const far = createWorker({ state: workState, actionResult: ERR_NOT_IN_RANGE });

    run(near);
    run(far);

    expect(near.memory.state).toBe(workState);
    expect(near[action]).toHaveBeenCalledWith(...args);
    expect(near.moveTo).not.toHaveBeenCalled();
    expect(far.moveTo).toHaveBeenCalledWith(args[0], expect.anything());
  });

  it('does not loop without a CARRY part, when it is full and empty at the same time', () => {
    const creep = createWorker({ energy: 0, capacity: 0 });

    run(creep);

    expect(creep.memory.state).toBe(harvestState);
    expect(creep.harvest).not.toHaveBeenCalled();
    expect(creep[action]).not.toHaveBeenCalled();
  });

  it.each([harvestState, workState])('waits in the state %i when the room has no target', state => {
    vi.stubGlobal('Game', { getObjectById: () => null });
    const creep = createWorker({ state, room: emptyRoom });

    run(creep);

    expect(creep.memory.state).toBe(state);
    expect(creep.moveTo).not.toHaveBeenCalled();
  });
});

describe('harvester', () => {
  it('takes the source id from its target and keeps it in memory', () => {
    const creep = createWorker({ state: harvestState });

    runHarvester(creep);

    expect(creep.memory.source).toBe(source.id);
    expect(creep.harvest).toHaveBeenCalledWith(source);
  });
});
