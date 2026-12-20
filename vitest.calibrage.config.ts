import { defineConfig } from 'vitest/config';

// `npm run calibrage` : le simulateur joue 500 enfances par profil et vérifie les cibles (spec, section 16).
export default defineConfig({
  test: {
    include: ['src/simulateur/calibrage.test.ts'],
    environment: 'node',
    silent: false,
  },
});
