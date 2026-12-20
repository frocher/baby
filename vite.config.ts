/// <reference types="vitest/config" />
import { configDefaults } from 'vitest/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` : chemins relatifs, valables sous /baby/ (GitHub Pages) comme à la racine d'un domaine.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
    // Les cibles de calibrage (500 enfances par profil) ont leur propre commande : `npm run calibrage`.
    exclude: [...configDefaults.exclude, 'src/simulateur/calibrage.test.ts'],
    environment: 'node',
  },
});
