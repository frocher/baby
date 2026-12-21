# Crédits

## Sons

Les bruitages (`public/sons/`) viennent de packs de [Kenney](https://kenney.nl) sous licence
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (licence vérifiée dans le `License.txt`
de chaque archive). Ils sont convertis en MP3 mono, sans autre retouche. Aucun cri ni pleur de bébé.
Le détail fichier par fichier est dans `src/son/bruitages.ts`, qui alimente aussi les crédits du jeu.

| Pack | Adresse | Licence | Fichiers |
| --- | --- | --- | --- |
| Interface Sounds | https://kenney.nl/assets/interface-sounds | CC0 1.0 | case-pose, imprevu, petit-bonheur, bouton, son-active, onomatopee-plop, onomatopee-ploc, onomatopee-ding, onomatopee-boing |
| RPG Audio | https://kenney.nl/assets/rpg-audio | CC0 1.0 | page-tourne, album-ouvre, album-ferme, achat, sous, paquet-cadeau |
| Music Jingles | https://kenney.nl/assets/music-jingles | CC0 1.0 | premiere-fois |

## Berceuse

*Wiegenlied*, op. 49 n° 4, de Johannes Brahms (1868), domaine public
([IMSLP](https://imslp.org/wiki/5_Lieder,_Op.49_(Brahms,_Johannes))). L'air est transposé et
simplifié (`src/son/berceuse.ts`) puis joué en boîte à musique synthétisée par Web Audio
(`src/son/sortieWebAudio.ts`) : aucun enregistrement, aucune génération par IA.

## Illustrations

Les illustrations sont **générées par intelligence artificielle** avec Nano Banana 3 (`gemini-nano-banana-3`,
Google AI Studio) : la fiche de personnage de chaque Stade, les calques gris du Bébé (`public/calques/`) et
les scènes des Cases avec leurs 4 masques (`public/scenes/`). Le style est décrit dans le prompt par ses
traits, sans citer aucune œuvre ni fournir de planche existante en référence. Les masques sont
générés avec la recherche Google désactivée, puis vérifiés en superposition et retouchés si besoin.
Méthode et prompts : [`docs/illustrations.md`](docs/illustrations.md).
