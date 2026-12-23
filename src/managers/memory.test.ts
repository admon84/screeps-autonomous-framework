import { Priority } from 'enums/priority';
import { MemoryManager } from 'managers/memory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const now = 1000;

beforeEach(() => {
  vi.stubGlobal('Game', { time: now, creeps: { alive: {} } });
  vi.stubGlobal('Memory', { creeps: { alive: {}, dead: {} } });
});

function runAfterLastRun(ticksAgo: number) {
  Memory.managers = { MemoryManager: { lastRun: now - ticksAgo } };
  new MemoryManager().run(Priority.Low);
}

describe('MemoryManager', () => {
  it('removes the memory of dead creeps and stores the time of the run', () => {
    new MemoryManager().run(Priority.Low);

    expect(Object.keys(Memory.creeps)).toEqual(['alive']);
    expect(Memory.managers.MemoryManager.lastRun).toBe(now);
  });

  it('removes nothing for another priority', () => {
    new MemoryManager().run(Priority.Critical);

    expect(Object.keys(Memory.creeps)).toEqual(['alive', 'dead']);
  });

  it('waits when the last run was 20 ticks ago', () => {
    runAfterLastRun(20);

    expect(Object.keys(Memory.creeps)).toEqual(['alive', 'dead']);
  });

  it('runs again when the last run was 21 ticks ago', () => {
    runAfterLastRun(21);

    expect(Object.keys(Memory.creeps)).toEqual(['alive']);
  });
});
