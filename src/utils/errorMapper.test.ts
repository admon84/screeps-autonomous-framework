import { SourceMapConsumer, SourceMapGenerator } from 'source-map';
import { ErrorMapper } from 'utils/errorMapper';
import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  ErrorMapper.cache = {};
  // The real getter loads `main.js.map`, which exists only in the game runtime.
  vi.spyOn(ErrorMapper, 'consumer', 'get').mockReturnValue(createConsumer());
});

function createConsumer() {
  const generator = new SourceMapGenerator();
  generator.addMapping({
    generated: { line: 10, column: 4 },
    original: { line: 2, column: 6 },
    source: '../src/main.ts',
    name: 'loop'
  });
  generator.addMapping({
    generated: { line: 20, column: 4 },
    original: { line: 7, column: 8 },
    source: '../src/managers/tower.ts',
    name: 'controlTowers'
  });
  return new SourceMapConsumer(JSON.parse(generator.toString()));
}

function createError(message: string, stackLines: string[]) {
  const error = new Error(message);
  error.stack = [`Error: ${message}`, ...stackLines.map(line => `    at ${line}`)].join('\n');
  return error;
}

describe('sourceMappedStackTrace', () => {
  it('maps each stack line to its position in the source', () => {
    const error = createError('no target', ['TowerManager.run (main:20:5)', 'main:10:5']);

    expect(ErrorMapper.sourceMappedStackTrace(error)).toBe(
      'Error: no target\n    at controlTowers (src/managers/tower.ts:7:8)\n    at loop (src/main.ts:2:6)'
    );
  });

  it.each([
    ['in another file', 'eval (<runtime>:1:1)'],
    ['without a known position', 'main:99:1']
  ])('maps the next error after a stack that ends with a line %s', (_reason, lastLine) => {
    const first = createError('first', ['main:10:5', lastLine]);
    const second = createError('second', ['main:10:5']);

    expect(ErrorMapper.sourceMappedStackTrace(first)).toBe('Error: first\n    at loop (src/main.ts:2:6)');
    expect(ErrorMapper.sourceMappedStackTrace(second)).toBe('Error: second\n    at loop (src/main.ts:2:6)');
  });
});

describe('wrapLoop', () => {
  it('logs the mapped error of the loop and does not throw it', () => {
    vi.stubGlobal('Game', { rooms: {}, cpu: { bucket: 10000, tickLimit: 500 } });
    vi.stubGlobal('Memory', {});
    vi.stubGlobal('_', { escape: (text: string) => text });
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const loop = ErrorMapper.wrapLoop(() => {
      throw createError('no target', ['main:10:5']);
    });

    expect(loop).not.toThrow();
    expect(consoleLog).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('src/main.ts:2:6'));
  });
});
