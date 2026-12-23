/**
 * Defines the Screeps game constants that the tested code reads, because they only exist in the game runtime.
 * Add a constant here when a new test needs it.
 * @module
 */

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

Object.assign(globalThis, {
  WORK: 'work',
  CARRY: 'carry',
  MOVE: 'move',
  MAX_CREEP_SIZE: 50,
  BODYPART_COST: bodyPartCost
});
