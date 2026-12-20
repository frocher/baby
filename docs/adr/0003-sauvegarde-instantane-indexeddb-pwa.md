# 3. Sauvegarde : instantané versionné dans IndexedDB, jeu installable

- Statut : accepté
- Date : 2026-12-20

Le jeu tourne sans serveur (ADR 0001). La partie est donc enregistrée sous la forme d'un **instantané JSON unique et versionné**, stocké dans **IndexedDB** et réécrit après chaque Soin. Des migrations séquentielles l'adaptent au chargement, et un schéma `zod` le valide au chargement comme à l'import. La sauvegarde précédente est conservée comme copie de secours.

Safari efface les données des sites non consultés depuis 7 jours, sauf s'ils sont installés sur l'écran d'accueil. Or un Parent peut partir en vacances, puisque le Bébé l'attend. Pour éviter qu'il perde son Bébé, le jeu demande `navigator.storage.persist()`, s'installe comme **PWA** hors ligne et rappelle régulièrement d'**exporter** la partie dans un fichier.

## Alternatives écartées

- **Rejouer la suite des Soins depuis la naissance** (event sourcing) : élégant et auditable, mais toute retouche d'une règle ou d'un calibrage changerait rétroactivement les enfances en cours.
- **localStorage** : synchrone, limité à environ 5 Mo et soumis au même effacement par Safari.
