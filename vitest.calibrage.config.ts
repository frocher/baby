import { defineConfig } from 'vitest/config';

// `npm run calibrage` : le simulateur joue 500 enfances par profil et vérifie les cibles (spec, section 16).
export default defineConfig({
  test: {
    include: ['src/simulateur/calibrage.test.ts'],
    environment: 'node',
    silent: false,
    // Les 500 enfances par profil (beforeAll) et certaines cibles qui jouent leurs propres
    // enfances (héritage, Soin miracle) prennent plus de 10 min sur le runner de CI.
    hookTimeout: 2_400_000,
    testTimeout: 2_400_000,
  },
});
