import { defineConfig } from 'vitest/config';

// `npm run calibrage` : le simulateur joue 500 enfances par profil et vérifie les cibles (spec, section 16).
export default defineConfig({
  test: {
    include: ['src/simulateur/calibrage.test.ts'],
    environment: 'node',
    silent: false,
    // Certaines cibles jouent leurs propres enfances (héritage, Soin miracle) dans leur test :
    // le délai par défaut de 5 s ne suffit pas sur le runner de CI.
    testTimeout: 600_000,
  },
});
