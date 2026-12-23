import { Order } from 'classes/order';
import { Priority } from 'enums/priority';
import { SpawnManager } from 'managers/spawn';
import { RoomService } from 'services/room';
import { createFind, createOrder, createOwnedRoom, stubColony } from 'test/helpers';
import { describe, expect, it, vi } from 'vitest';

function createSpawn(overrides: Partial<StructureSpawn> = {}) {
  return {
    isActive: () => true,
    spawning: null,
    room: { name: 'W1N1' },
    spawnCreep: vi.fn(() => OK),
    ...overrides
  } as unknown as StructureSpawn;
}

function createPriorityOrder(target: string, priority: Priority): Order {
  return { ...createOrder(undefined, undefined, target), priority };
}

function createQueueRoom(spawn: StructureSpawn, orders: Order[]) {
  return createOwnedRoom({ find: createFind(FIND_MY_SPAWNS, [spawn]), memory: { orders } });
}

function runManager(room: Room) {
  stubColony([room]);
  new SpawnManager(new RoomService()).run();
}

function getTargets(room: Room) {
  return room.memory.orders?.map(order => order.memory.target);
}

describe('SpawnManager', () => {
  it('spawns the order with the best priority first', () => {
    const spawn = createSpawn();
    const important = createPriorityOrder('b', Priority.Important);
    const room = createQueueRoom(spawn, [
      createPriorityOrder('a', Priority.Standard),
      important,
      createPriorityOrder('c', Priority.Low)
    ]);

    runManager(room);

    expect(spawn.spawnCreep).toHaveBeenCalledOnce();
    expect(spawn.spawnCreep).toHaveBeenCalledWith(important.body, expect.any(String), { memory: important.memory });
    expect(getTargets(room)).toEqual(['a', 'c']);
  });

  it('keeps the order of equal priorities', () => {
    const room = createQueueRoom(
      createSpawn(),
      ['a', 'b', 'c'].map(target => createPriorityOrder(target, Priority.Standard))
    );

    runManager(room);

    expect(getTargets(room)).toEqual(['b', 'c']);
  });

  it('puts the order back at the front when the spawn fails', () => {
    const spawn = createSpawn({ spawnCreep: vi.fn(() => ERR_NOT_ENOUGH_ENERGY) });
    const room = createQueueRoom(spawn, [
      createPriorityOrder('a', Priority.Standard),
      createPriorityOrder('b', Priority.Important),
      createPriorityOrder('c', Priority.Standard)
    ]);

    runManager(room);

    expect(spawn.spawnCreep).toHaveBeenCalledOnce();
    expect(getTargets(room)).toEqual(['b', 'a', 'c']);
  });

  it('takes no order while the spawn is busy', () => {
    const spawn = createSpawn({ spawning: {} as Spawning });
    const room = createQueueRoom(spawn, [createPriorityOrder('a', Priority.Standard)]);

    runManager(room);

    expect(spawn.spawnCreep).not.toHaveBeenCalled();
    expect(getTargets(room)).toEqual(['a']);
  });
});
