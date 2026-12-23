import 'prototypes/room';
import { describe, expect, it } from 'vitest';

describe('getMySpawn', () => {
  it('returns the first owned spawn of the room', () => {
    const spawns = [{ name: 'Spawn1' }, { name: 'Spawn2' }];
    const find = (type: FindConstant) => (type === FIND_MY_SPAWNS ? spawns : []);
    const room = Object.assign(new Room('W1N1'), { find });

    expect(room.getMySpawn()).toBe(spawns[0]);
  });
});
