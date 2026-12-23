import { Priority } from 'enums/priority';
import { MemoryManager } from 'managers/memory';
import { describe, expect, it, vi } from 'vitest';

describe('MemoryManager', () => {
  it('removes the memory of dead creeps only', () => {
    vi.stubGlobal('Game', { time: 1000, creeps: { alive: {} } });
    vi.stubGlobal('Memory', { creeps: { alive: {}, dead: {} } });

    new MemoryManager().run(Priority.Low);

    expect(Object.keys(Memory.creeps)).toEqual(['alive']);
  });
});
