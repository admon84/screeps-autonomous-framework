/**
 * Builds the mock game objects that the tests share.
 * An override replaces the whole default value of its property, also for `memory`.
 * @module
 */

import { Order } from 'classes/order';
import { LogLevel } from 'enums/logLevel';
import { Priority } from 'enums/priority';
import { Role } from 'enums/role';
import { vi } from 'vitest';

const roomWithSpawn = {
  name: 'W1N1',
  energyAvailable: 300,
  energyCapacityAvailable: 300,
  getMySpawn: () => ({}) as StructureSpawn
};

export function createRoom(overrides: Partial<Room> = {}) {
  return { ...roomWithSpawn, memory: {}, ...overrides } as unknown as Room;
}

export function createOrder(
  body: BodyPartConstant[] = [WORK, CARRY, MOVE],
  role = Role.Harvester,
  target = 'a'
): Order {
  return { priority: Priority.Standard, body, memory: { role, tier: 1, target } };
}

/** The creep has the prototype of the global `Creep`, so it gets the methods of `prototypes/creep` when a test imports that file. */
export function createCreep(overrides: Partial<Creep> = {}): Creep {
  const creep = {
    name: 'Harvester1',
    spawning: false,
    room: createRoom(),
    memory: { role: Role.Harvester, tier: 1 },
    ...overrides
  };
  return Object.setPrototypeOf(creep, Creep.prototype);
}

/** A room of the colony. Its controller knows the room, as in the game. */
export function createOwnedRoom(overrides: Omit<Partial<Room>, 'controller'> = {}) {
  const room = createRoom(overrides);
  room.controller = { id: `${room.name}-controller`, my: true, level: 1, room } as StructureController;
  return room;
}

/** A `find` method that knows the objects of one type only. */
export function createFind(type: FindConstant, objects: unknown[]) {
  return ((searchedType: FindConstant) => (searchedType === type ? objects : [])) as Room['find'];
}

/** Sets the `Game` and `Memory` that the services and managers read. Each room and each creep needs its own name. */
export function stubColony(rooms: Room[], creeps: Creep[] = []) {
  vi.stubGlobal('Game', { time: 1000, rooms: indexByName(rooms), creeps: indexByName(creeps) });
  // The lowest log level keeps the log silent and needs no `Game.shard`.
  vi.stubGlobal('Memory', { settings: { loglevel: LogLevel.Alert } });
}

function indexByName<T extends { name: string }>(items: T[]) {
  return Object.fromEntries(items.map(item => [item.name, item]));
}
