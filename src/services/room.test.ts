import { RoomService } from 'services/room';
import { createRoom, stubColony } from 'test/helpers';
import { describe, expect, it } from 'vitest';

function createRoomWithController(name: string, my: boolean, level: number) {
  return createRoom({ name, controller: { my, level } as StructureController });
}

describe('getNormalRooms', () => {
  it('returns only the owned rooms of level 1 or higher', () => {
    stubColony([
      createRoomWithController('level1', true, 1),
      createRoomWithController('level8', true, 8),
      createRoomWithController('level0', true, 0),
      createRoomWithController('foreign', false, 8),
      createRoom({ name: 'noController' })
    ]);

    const names = new RoomService().getNormalRooms().map(room => room.name);

    expect(names).toEqual(['level1', 'level8']);
  });
});
