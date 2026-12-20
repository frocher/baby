# Bébé en Cases

*Trois ans à la planche à langer.*

Un jeu de navigateur solo, sans serveur, où l'on élève un bébé de la naissance à la Rentrée, à 3 ans. Chaque journée devient une planche de BD.

La spécification se construit dans la carte [« Carte : jeu d'élevage de bébé inspiré de BabyDow »](https://github.com/frocher/baby/issues/1). Le vocabulaire est dans [`GLOSSARY.md`](GLOSSARY.md) et les décisions structurantes dans [`docs/adr/`](docs/adr/).

## Développement

```sh
npm install
npm run dev          # serveur de développement
npm run typecheck    # interface, moteur (sans DOM ni React) et configs
npm test             # Vitest : moteur et catalogue de textes
npx playwright install chromium
npm run test:e2e     # parcours Playwright de bout en bout
```

- `src/engine/` : le moteur de règles, en TypeScript pur (`état + Soin → nouvel état + Cases du Journal`). Il émet des clés de texte, jamais de texte.
- `src/i18n/fr.json` : les messages ICU, traduits par `react-intl`.
- `src/etat/` : le store Zustand et la sauvegarde de l'instantané dans IndexedDB.
- `src/ui/` : les écrans React.

Le déploiement sur GitHub Pages passe par le job `deploiement` de `.github/workflows/ci.yml`, une fois toute la CI passée ; dans les réglages du dépôt, la source de Pages doit être « GitHub Actions ».
