/**
 * Builds the mock game objects that the tests share.
 * An override replaces the whole default value of its property, also for `memory`.
 * @module
 */

import { Order } from 'classes/order';
import { Priority } from 'enums/priority';
import { Role } from 'enums/role';

const roomWithSpawn = {
  name: 'W1N1',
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
