# 4. Illustrations gardées à la demande, par Stade

- Statut : accepté
- Date : 2026-12-25

Le jeu doit rester jouable hors ligne (ADR 0003). Jusqu'ici, le service worker téléchargeait toutes les images dès la première visite. Avec les illustrations des quatre Stades, cela dépasserait 25 Mo, dont la plus grande partie ne servirait que des semaines plus tard.

Le service worker ne télécharge donc d'avance que le **code, les icônes et les sons** (moins de 1 Mo). Les illustrations (`scenes/` et `calques/`) vont dans un cache à part, rempli de deux façons :

- **à l'affichage** : l'image gardée s'affiche tout de suite, et sa version à jour, s'il y en a une, sert la fois suivante ;
- **en arrière-plan** : le jeu télécharge les images du **Stade du Bébé et du Stade suivant**. Avant la Naissance, il s'en tient à 0-6. Il reprend au changement de Stade, au lancement et au retour du réseau. Après 18-36, le Stade suivant est 0-6, pour le Bébé d'après.

Un Bébé peut ainsi changer de Stade pendant des vacances sans réseau. Les scènes déjà vues restent dans l'Album.

## Conséquences

- À ce jour, 0-6 pèse environ 7 Mo et 6-12 environ 8 Mo : un nouveau Parent reçoit donc encore 15 Mo sur 19 une fois son Bébé né. Le gain est surtout que l'installation est légère et que le total ne dépasse plus deux Stades quand les suivants s'ajoutent.
- Hors ligne, une scène jamais téléchargée passe au filet de sécurité : le Bébé en calques. C'est le cas des anciennes Cases de l'Album après l'import d'une partie sur un nouvel appareil, ou après la mise à jour qui introduit ce cache, tant qu'elles n'ont pas été revues en ligne.
- Une illustration refaite sous le même nom s'affiche avec un passage de retard. La scène et ses 4 masques se mettent à jour séparément : si le réseau coupe au milieu, ils peuvent être dépareillés jusqu'au passage suivant en ligne.
- Rien n'est supprimé du cache : il grandit au plus jusqu'au poids total des illustrations.

## Alternatives écartées

- **Tout télécharger d'avance** : simple, mais le poids augmente avec chaque lot d'illustrations.
- **Seulement à l'affichage** : une scène jamais vue manquerait hors ligne, contre la promesse de l'ADR 0003.
