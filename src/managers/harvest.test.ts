import { Priority } from 'enums/priority';
import { Role } from 'enums/role';
import { HarvestManager } from 'managers/harvest';
import { CreepService } from 'services/creep';
import { RoomService } from 'services/room';
import { createCreep, createFind, createOrder, createOwnedRoom, stubColony } from 'test/helpers';
import { getSimpleWorkerBody } from 'utils/profile';
import { describe, expect, it, vi } from 'vitest';

// The manager also runs the living harvesters. These tests check only the orders.
vi.mock('roles/harvester');

const target = 'W1N1-source1';
const otherTarget = 'W1N1-source2';

// Enough for tier 3, so that a body for the full capacity differs from each recovery body.
const largeCapacity = 800;

function createRoomWithSource(overrides: Partial<Room> = {}) {
  return createOwnedRoom({ find: createFind(FIND_SOURCES, [{ id: 'source1' }]), ...overrides });
}

function createHarvester(harvesterTarget: string, homeroom = 'W1N1') {
  return createCreep({ memory: { role: Role.Harvester, tier: 1, target: harvesterTarget, homeroom } });
}

function runManager(room: Room, creeps: Creep[] = []) {
  stubColony([room], creeps);
  new HarvestManager(new RoomService(), new CreepService()).run(Priority.Low);
}

describe('HarvestManager', () => {
  it('orders one harvester for each source', () => {
    const room = createOwnedRoom({ find: createFind(FIND_SOURCES, [{ id: 'source1' }, { id: 'source2' }]) });

    runManager(room);

    const order = { priority: Priority.Important, body: getSimpleWorkerBody(1) };
    expect(room.memory.orders).toEqual([
      { ...order, memory: { role: Role.Harvester, tier: 1, target } },
      { ...order, memory: { role: Role.Harvester, tier: 1, target: otherTarget } }
    ]);
  });

  it('orders no second harvester while one lives', () => {
    const room = createRoomWithSource();

    runManager(room, [createHarvester(target)]);

    expect(room.memory.orders).toEqual([]);
  });

  it('orders no second harvester while one spawns and has no home room yet', () => {
    const room = createRoomWithSource();

    runManager(room, [createCreep({ spawning: true, memory: { role: Role.Harvester, tier: 1, target } })]);

    expect(room.memory.orders).toEqual([]);
  });

  it('orders no second harvester while one waits in the queue', () => {
    const order = createOrder(getSimpleWorkerBody(1), Role.Harvester, target);
    const room = createRoomWithSource({ memory: { orders: [order] } });

    runManager(room);

    expect(room.memory.orders).toEqual([order]);
  });

  it('orders nothing in a room without a spawn', () => {
    const room = createRoomWithSource({ getMySpawn: () => undefined });

    runManager(room);

    expect(room.memory.orders ?? []).toEqual([]);
  });

  it('uses the full energy capacity while a harvester lives in the room', () => {
    const room = createRoomWithSource({ energyCapacityAvailable: largeCapacity, energyAvailable: 0 });

    runManager(room, [createHarvester(otherTarget)]);

    expect(room.memory.orders).toMatchObject([{ body: getSimpleWorkerBody(3), memory: { target, tier: 3 } }]);
  });

  it('keeps a waiting order for the full energy capacity while a harvester lives in the room', () => {
    const order = createOrder(getSimpleWorkerBody(3), Role.Harvester, target);
    const room = createRoomWithSource({
      energyCapacityAvailable: largeCapacity,
      energyAvailable: 0,
      memory: { orders: [order] }
    });

    runManager(room, [createHarvester(otherTarget)]);

    expect(room.memory.orders).toEqual([order]);
  });
});

describe('HarvestManager in a room without a harvester', () => {
  it.each([
    [0, 1],
    [SPAWN_ENERGY_CAPACITY, 1],
    [500, 2]
  ])('orders the largest body for the energy in the room, and at least for a full spawn: %i energy', (energy, tier) => {
    const room = createRoomWithSource({ energyCapacityAvailable: largeCapacity, energyAvailable: energy });

    runManager(room);

    expect(room.memory.orders).toMatchObject([{ body: getSimpleWorkerBody(tier), memory: { target, tier } }]);
  });

  it('does not count a harvester of another room', () => {
    const room = createRoomWithSource({ energyCapacityAvailable: largeCapacity, energyAvailable: 0 });

    runManager(room, [createHarvester('W2N2-source1', 'W2N2')]);

    expect(room.memory.orders).toMatchObject([{ body: getSimpleWorkerBody(1), memory: { target, tier: 1 } }]);
  });

  it('replaces a waiting harvester order that costs too much, and keeps the orders of other roles', () => {
    const expensiveOrder = createOrder(getSimpleWorkerBody(3), Role.Harvester, target);
    const upgraderOrder = createOrder(getSimpleWorkerBody(3), Role.Upgrader, 'W1N1-controller');
    const room = createRoomWithSource({
      energyCapacityAvailable: largeCapacity,
      energyAvailable: SPAWN_ENERGY_CAPACITY,
      memory: { orders: [expensiveOrder, upgraderOrder] }
    });

    runManager(room);

    expect(room.memory.orders).toMatchObject([
      upgraderOrder,
      { priority: Priority.Important, body: getSimpleWorkerBody(1), memory: { role: Role.Harvester, target, tier: 1 } }
    ]);
  });
});
