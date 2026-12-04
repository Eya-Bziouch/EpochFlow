import { createDefaultEsmPreset } from 'ts-jest';

/** Jest en mode ESM natif (NestJS 12 est publié uniquement en ESM). */
/** @type {import('jest').Config} */
export default {
  ...createDefaultEsmPreset({ tsconfig: './tsconfig.json' }),
  testEnvironment: 'node',
  roots: ['<rootDir>/test', '<rootDir>/src'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],
  moduleNameMapper: {
    // Imports relatifs TypeScript écrits en `.js` (convention NodeNext) -> fichier source `.ts`.
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
};
