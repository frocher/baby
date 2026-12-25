/// <reference types="vitest/config" />
import { configDefaults } from 'vitest/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { CACHE_DES_IMAGES } from './src/ui/horsLigne/cache';

// `base: './'` : chemins relatifs, valables sous /baby/ (GitHub Pages) comme à la racine d'un domaine.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    // PWA installable et hors ligne (ADR 0003) : le service worker précache le code, les icônes et les sons.
    // Les illustrations se gardent à la demande et par Stade (ADR 0004).
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icone.svg'],
      manifest: {
        name: 'Bébé en Cases',
        short_name: 'Bébé en Cases',
        description: 'Trois ans à la planche à langer',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fdf6ec',
        theme_color: '#fdf6ec',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icone.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,avif,woff2,json,mp3,ogg}'],
        globIgnores: ['scenes/**', 'calques/**'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // L'image gardée s'affiche tout de suite ; sa version à jour, s'il y en a une, sert la fois suivante.
            urlPattern: /\/(scenes|calques)\/.*\.webp$/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: CACHE_DES_IMAGES, cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
    // Les cibles de calibrage (500 enfances par profil) ont leur propre commande : `npm run calibrage`.
    exclude: [...configDefaults.exclude, 'src/simulateur/calibrage.test.ts'],
    environment: 'node',
  },
});
