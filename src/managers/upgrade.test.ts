import { Priority } from 'enums/priority';
import { Role } from 'enums/role';
import { UpgradeManager } from 'managers/upgrade';
import { CreepService } from 'services/creep';
import { RoomService } from 'services/room';
import { createCreep, createOrder, createOwnedRoom, stubColony } from 'test/helpers';
import { getHeavyWorkerBody } from 'utils/profile';
import { describe, expect, it, vi } from 'vitest';

// The manager also runs the living upgraders. These tests check only the orders.
vi.mock('roles/upgrader');

const target = 'W1N1-controller';

function runManager(rooms: Room[], creeps: Creep[] = []) {
  stubColony(rooms, creeps);
  new UpgradeManager(new RoomService(), new CreepService()).run(Priority.Low);
}

describe('UpgradeManager', () => {
  it('orders one upgrader for each controller', () => {
    const rooms = [createOwnedRoom({ name: 'W1N1' }), createOwnedRoom({ name: 'W2N2' })];

    runManager(rooms);

    const order = { priority: Priority.Standard, body: getHeavyWorkerBody(1) };
    expect(rooms.map(room => room.memory.orders)).toEqual([
      [{ ...order, memory: { role: Role.Upgrader, tier: 1, target } }],
      [{ ...order, memory: { role: Role.Upgrader, tier: 1, target: 'W2N2-controller' } }]
    ]);
  });

  it('orders no second upgrader while one lives', () => {
    const room = createOwnedRoom();

    runManager([room], [createCreep({ memory: { role: Role.Upgrader, tier: 1, target } })]);

    expect(room.memory.orders).toEqual([]);
  });

  it('orders no second upgrader while one waits in the queue', () => {
    const order = createOrder(undefined, Role.Upgrader, target);
    const room = createOwnedRoom({ memory: { orders: [order] } });

    runManager([room]);

    expect(room.memory.orders).toEqual([order]);
  });

  it.each([
    [549, 1],
    [550, 2]
  ])('orders the largest body that fits an energy capacity of %i', (energyCapacityAvailable, tier) => {
    const room = createOwnedRoom({ energyCapacityAvailable });

    runManager([room]);

    expect(room.memory.orders).toMatchObject([{ body: getHeavyWorkerBody(tier), memory: { tier } }]);
  });
});
