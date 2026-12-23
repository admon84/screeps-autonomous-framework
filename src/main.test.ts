import { Role } from 'enums/role';
import { createCreep, createOwnedRoom } from 'test/helpers';
import { error } from 'utils/log';
import { getCostForBody } from 'utils/profile';
import { describe, expect, it, vi } from 'vitest';

// The spy sees each error at every log level, and the real function still runs.
vi.mock('utils/log', { spy: true });

// The managers order creeps in tick 1 and again in tick 22, when a harvester lives.
const lastTick = 22;

const source = { id: 'source1' } as Source;
const harvest = vi.fn(() => OK);

function createColonyRoom() {
  const objects: Partial<Record<FindConstant, unknown[]>> = { [FIND_SOURCES]: [source] };
  const room = createOwnedRoom({
    find: ((type: FindConstant) => objects[type] ?? []) as Room['find'],
    getMySpawn: Room.prototype.getMySpawn
  });
  objects[FIND_MY_SPAWNS] = [createSpawn(room)];
  return room;
}

function createSpawn(room: Room) {
  return {
    room,
    owner: { username: 'player' },
    isActive: () => true,
    spawning: null,
    spawnCreep(body: BodyPartConstant[], name: string, { memory }: { memory: CreepMemory }) {
      const cost = getCostForBody(body);
      if (cost > room.energyAvailable) {
        return ERR_NOT_ENOUGH_ENERGY;
      }
      room.energyAvailable -= cost;
      Memory.creeps[name] = memory;
      return OK;
    }
  } as unknown as StructureSpawn;
}

/** Builds `Game` from `Memory` as the game does for each tick, so a creep that spawns lives from the next tick. */
function startTick(time: number, room: Room) {
  const store = { getFreeCapacity: () => 50 } as unknown as StoreDefinition;
  const creeps = Object.entries(Memory.creeps).map(([name, memory]) =>
    createCreep({ name, memory, room, store, harvest })
  );
  vi.stubGlobal('Game', {
    time,
    rooms: { [room.name]: room },
    spawns: { Spawn1: room.getMySpawn() },
    creeps: Object.fromEntries(creeps.map(creep => [creep.name, creep])),
    cpu: { bucket: 10000, limit: 20, tickLimit: 500, getUsed: () => 0 },
    shard: { name: 'shard0' },
    getObjectById: (id: string) => (id === source.id ? source : null)
  });
}

describe('loop', () => {
  it('spawns a harvester in a room without creeps, and logs no error', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.stubGlobal('_', { escape: (text: string) => text });
    vi.stubGlobal('Memory', { creeps: {} });
    // The import logs a message, which reads `Memory`.
    const { loop } = await import('./main');
    const room = createColonyRoom();

    for (let time = 1; time <= lastTick; time++) {
      startTick(time, room);
      loop();
    }

    expect(error).not.toHaveBeenCalled();
    expect(Object.values(Game.creeps)).toMatchObject([
      { memory: { role: Role.Harvester, target: 'W1N1-source1', homeroom: 'W1N1' } }
    ]);
    expect(harvest).toHaveBeenCalledWith(source);
  });
});
