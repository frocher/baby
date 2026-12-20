# 1. Jeu solo, entièrement dans le navigateur, sans serveur

- Statut : accepté
- Date : 2026-12-20

## Contexte

Le jeu s'inspire de BabyDow, un jeu en ligne persistant où les joueurs interagissaient : crèches tenues par des joueurs, compétitions, dons, boutiques privées. Au départ, on visait donc un jeu en ligne multijoueur, avec comptes et serveur. La confrontation avec les souvenirs du joueur de référence a montré que le plaisir venait uniquement de s'occuper de son bébé. Le social ne l'intéressait pas.

## Décision

Le jeu est **solo** et tourne **entièrement dans le navigateur**, sans serveur. La sauvegarde est locale, avec un export et un import. Le temps de jeu (vieillissement par nuit réelle) se calcule côté client à partir de l'horloge.

## Conséquences

- Plus de multijoueur, de comptes, de modération ni de RGPD. L'hébergement statique coûte quasiment rien.
- La partie est liée à un appareil et à un navigateur, sauf export et import manuels.
- Le joueur peut tricher en changeant l'horloge de son système. C'est accepté, puisque le jeu est solo.
- Ajouter plus tard une synchronisation en ligne ou du social demanderait un backend : ce serait un autre chantier.

## Alternatives écartées

- **Multijoueur en ligne persistant** : fidèle à BabyDow, mais coûteux, et le social n'est pas au cœur du plaisir visé.
- **Solo avec compte et sauvegarde sur serveur** : multi-appareils, mais au prix d'un backend, d'une authentification et du RGPD, injustifiés au départ.
