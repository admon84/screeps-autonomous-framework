import { Priority } from 'enums/priority';
import { Role } from 'enums/role';
import { BuildManager } from 'managers/build';
import { CreepService } from 'services/creep';
import { RoomService } from 'services/room';
import { createCreep, createOrder, createOwnedRoom, stubColony } from 'test/helpers';
import { getSimpleWorkerBody } from 'utils/profile';
import { describe, expect, it, vi } from 'vitest';

// The manager also runs the living builders. These tests check only the orders.
vi.mock('roles/builder');

const builderOrder = {
  priority: Priority.Standard,
  body: getSimpleWorkerBody(1),
  memory: { role: Role.Builder, tier: 1 }
};

function runManager(rooms: Room[], creeps: Creep[] = []) {
  stubColony(rooms, creeps);
  new BuildManager(new RoomService(), new CreepService()).run(Priority.Low);
}

describe('BuildManager', () => {
  it('orders one builder for each room', () => {
    const rooms = [createOwnedRoom({ name: 'W1N1' }), createOwnedRoom({ name: 'W2N2' })];

    runManager(rooms);

    expect(rooms.map(room => room.memory.orders)).toEqual([[builderOrder], [builderOrder]]);
  });

  it('counts a builder for its home room only, also when it stands in another room', () => {
    const home = createOwnedRoom({ name: 'W1N1' });
    const other = createOwnedRoom({ name: 'W2N2' });
    const builder = createCreep({ room: other, memory: { role: Role.Builder, tier: 1, homeroom: 'W1N1' } });

    runManager([home, other], [builder]);

    expect(home.memory.orders).toEqual([]);
    expect(other.memory.orders).toEqual([builderOrder]);
  });

  it('orders no second builder while one waits in the queue', () => {
    const order = createOrder(undefined, Role.Builder);
    const room = createOwnedRoom({ memory: { orders: [order] } });

    runManager([room]);

    expect(room.memory.orders).toEqual([order]);
  });
});
