import { Order } from 'classes/order';
import { LogLevel } from 'enums/logLevel';
import { Priority } from 'enums/priority';
import { Role } from 'enums/role';
import { getCreepsInQueue, orderCreep } from 'utils/order';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const roomWithSpawn = {
  name: 'W1N1',
  energyCapacityAvailable: 300,
  getMySpawn: () => ({}) as StructureSpawn
};

function createRoom(overrides: Partial<Room> = {}) {
  return { ...roomWithSpawn, memory: {}, ...overrides } as unknown as Room;
}

function createOrder(body: BodyPartConstant[] = [WORK, CARRY, MOVE], role = Role.Harvester, target = 'a'): Order {
  return { priority: Priority.Standard, body, memory: { role, tier: 1, target } };
}

const largestBody: BodyPartConstant[] = Array(MAX_CREEP_SIZE).fill(MOVE);
const oversizedBody: BodyPartConstant[] = [...largestBody, MOVE];

// Enough energy for the oversized body, so that only the length guard can refuse it.
const largeEnergyCapacity = 5000;

beforeEach(() => {
  // The lowest log level keeps the refused orders silent and needs no `Game.shard`.
  vi.stubGlobal('Memory', { settings: { loglevel: LogLevel.Alert } });
});

describe('orderCreep', () => {
  it('adds a valid order to the queue of the room', () => {
    const room = createRoom();
    const order = createOrder();

    expect(orderCreep(room, order)).toBe(true);
    expect(room.memory.orders).toEqual([order]);
  });

  it('accepts a body of the maximum creep size', () => {
    const room = createRoom({ energyCapacityAvailable: largeEnergyCapacity });
    const order = createOrder(largestBody);

    expect(orderCreep(room, order)).toBe(true);
    expect(room.memory.orders).toEqual([order]);
  });

  it.each<[string, Partial<Room>, BodyPartConstant[] | undefined]>([
    ['the room has no spawn', { getMySpawn: () => undefined }, undefined],
    ['the body costs more than the energy capacity', {}, [WORK, WORK, WORK, CARRY]],
    ['the body is empty', {}, []],
    ['the body is too large', { energyCapacityAvailable: largeEnergyCapacity }, oversizedBody]
  ])('refuses the order when %s', (_reason, roomOverrides, body) => {
    const room = createRoom(roomOverrides);

    expect(orderCreep(room, createOrder(body))).toBe(false);
    expect(room.memory.orders).toBeUndefined();
  });
});

describe('getCreepsInQueue', () => {
  const room = createRoom({
    memory: {
      orders: [
        createOrder(undefined, Role.Harvester, 'a'),
        createOrder(undefined, Role.Harvester, 'b'),
        createOrder(undefined, Role.Upgrader, 'a')
      ]
    }
  });

  it.each([
    ['all orders', null, null, 3],
    ['the orders of a role', Role.Harvester, null, 2],
    ['the orders for a target', null, 'a', 2],
    ['the orders of a role for a target', Role.Harvester, 'b', 1]
  ])('counts %s', (_filter, role, target, count) => {
    expect(getCreepsInQueue(room, role, target)).toBe(count);
  });
});
