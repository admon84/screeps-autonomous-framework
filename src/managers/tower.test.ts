import { Priority } from 'enums/priority';
import { TowerManager } from 'managers/tower';
import { RoomService } from 'services/room';
import { createRoom } from 'test/helpers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const closestEnemy = { name: 'Invader1' } as Creep;

beforeEach(() => {
  vi.stubGlobal('Memory', {});
});

function createTower(energy: number) {
  return {
    structureType: STRUCTURE_TOWER,
    store: { [RESOURCE_ENERGY]: energy },
    pos: { findClosestByRange: (type: FindConstant) => (type === FIND_HOSTILE_CREEPS ? closestEnemy : null) },
    attack: vi.fn()
  } as unknown as StructureTower;
}

function runTowerManager(tower: StructureTower) {
  const find = (type: FindConstant, options: { filter: (structure: Structure) => boolean }) =>
    type === FIND_STRUCTURES ? [tower].filter(options.filter) : [];
  const room = createRoom({ find: find as Room['find'] });
  new TowerManager({ getNormalRooms: () => [room] } as RoomService).run(Priority.Critical);
}

describe('TowerManager', () => {
  it('fires at the closest enemy', () => {
    const tower = createTower(1000);

    runTowerManager(tower);

    expect(tower.attack).toHaveBeenCalledExactlyOnceWith(closestEnemy);
  });

  it('fires with exactly the energy of one shot', () => {
    const tower = createTower(TOWER_ENERGY_COST);

    runTowerManager(tower);

    expect(tower.attack).toHaveBeenCalledExactlyOnceWith(closestEnemy);
  });

  it.each([0, TOWER_ENERGY_COST - 1])('does not fire with %i energy', energy => {
    const tower = createTower(energy);

    runTowerManager(tower);

    expect(tower.attack).not.toHaveBeenCalled();
  });
});
