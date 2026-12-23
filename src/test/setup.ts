/**
 * Defines the Screeps game constants and classes that the tested code reads, because they only exist in the game runtime.
 * Add a constant here when a new test needs it.
 * @module
 */

/* eslint-disable max-classes-per-file -- the game defines each of these classes as a global */

const bodyPartCost: Record<BodyPartConstant, number> = {
  move: 50,
  work: 100,
  attack: 80,
  carry: 50,
  heal: 250,
  // eslint-disable-next-line camelcase -- the game names this body part
  ranged_attack: 150,
  tough: 10,
  claim: 600
};

// The files in `src/prototypes` add their methods to these classes at import time.
class Creep {}
class Room {}

Object.assign(globalThis, {
  Creep,
  Room,
  WORK: 'work',
  CARRY: 'carry',
  MOVE: 'move',
  MAX_CREEP_SIZE: 50,
  BODYPART_COST: bodyPartCost,
  OK: 0,
  ERR_NOT_ENOUGH_ENERGY: -6,
  ERR_NOT_IN_RANGE: -9,
  FIND_HOSTILE_CREEPS: 103,
  FIND_SOURCES: 105,
  FIND_STRUCTURES: 107,
  FIND_CONSTRUCTION_SITES: 111,
  FIND_MY_SPAWNS: 112,
  RESOURCE_ENERGY: 'energy',
  STRUCTURE_EXTENSION: 'extension',
  STRUCTURE_SPAWN: 'spawn',
  STRUCTURE_TOWER: 'tower',
  SPAWN_ENERGY_CAPACITY: 300,
  TOWER_ENERGY_COST: 10
});
