# Bébé en Cases

*Trois ans à la planche à langer.*

Un jeu de navigateur solo, sans serveur, où l'on élève un bébé de la naissance à la Rentrée, à 3 ans. Chaque journée devient une planche de BD.

La spécification se construit dans la carte [« Carte : jeu d'élevage de bébé inspiré de BabyDow »](https://github.com/frocher/baby/issues/1). Le vocabulaire est dans [`GLOSSARY.md`](GLOSSARY.md) et les décisions structurantes dans [`docs/adr/`](docs/adr/).

## Développement

```sh
npm install
npm run dev          # serveur de développement
npm run typecheck    # interface, moteur (sans DOM ni React) et configs
npm test             # Vitest : moteur, sauvegarde, son, simulateur, interface hors DOM et catalogue de textes
npm run calibrage    # simulateur : 500 enfances par profil, vérifie les cibles de la spec §16 (~6 min)
ENFANCES=50 npm run calibrage   # la même chose, plus vite, pour itérer
npx playwright install chromium
npm run test:e2e     # parcours Playwright de bout en bout (build + preview sur le port 4173)
PW_PORT=4142 npm run test:e2e   # sur un autre port, pour lancer plusieurs copies du dépôt en parallèle
```

Le rapport de calibrage s'écrit dans `test-results/calibrage.txt`.

- `src/engine/` : le moteur de règles, en TypeScript pur (`état + Soin → nouvel état + Cases du Journal`). Il émet des clés de texte, jamais de texte.
- `src/i18n/fr.json` : les messages ICU, traduits par `react-intl`.
- `src/etat/` : le store Zustand, la sauvegarde de l'instantané dans IndexedDB (avec sa copie de secours), les préférences et l'horloge de l'appareil.
- `src/son/` : les bruitages (Kenney, CC0) et la berceuse synthétisée, déclenchés par les changements de partie.
- `src/simulateur/` : les profils de Parent (Optimiseur, Appliqué, Distrait, Négligent) qui jouent des enfances complètes, et les cibles de calibrage.
- `src/ui/` : les écrans React ; `src/ui/cases/` le rendu des Cases (scènes recolorées, filet de sécurité), `src/ui/apparence/` le Bébé en calques.
- `public/scenes/`, `public/calques/` : images provisoires du prototype, générées par IA (voir les crédits).

Le déploiement sur GitHub Pages passe par le job `deploiement` de `.github/workflows/ci.yml`, une fois toute la CI passée ; dans les réglages du dépôt, la source de Pages doit être « GitHub Actions ».
