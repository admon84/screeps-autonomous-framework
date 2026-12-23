import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

const srcDir = join(import.meta.dirname, 'src');

// Source files import from the tsconfig `baseUrl` (for example `utils/log`), which Vite does not resolve.
const alias = Object.fromEntries(readdirSync(srcDir).map(name => [name, join(srcDir, name)]));

export default defineConfig({
  resolve: { alias },
  test: {
    include: ['src/**/*.test.ts'],
    setupFiles: ['src/test/setup.ts']
  }
});
