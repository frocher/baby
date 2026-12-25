# Bébé en Cases — spécification

> *Trois ans à la planche à langer.*

Spécification complète du jeu, assemblée à partir de la carte [« Carte : jeu d'élevage de bébé inspiré de BabyDow »](https://github.com/frocher/baby/issues/1). Chaque section renvoie au ticket qui porte le détail et la justification de la décision.

- **Vocabulaire** : [`GLOSSARY.md`](../GLOSSARY.md) fait foi pour le sens des termes en gras (Parent, Bébé, Journée, Soin, Case…). Cette spec ne les redéfinit pas.
- **Décisions structurantes** : [`docs/adr/`](adr/).
- **Règle de lecture** : quand deux décisions de la carte se contredisent, la plus récente l'emporte ; voir [Réconciliations](#17-réconciliations).
- **Chiffres** : sauf mention contraire, ce sont des ordres de grandeur. Les valeurs exactes sont réglées par le simulateur jusqu'à ce que les cibles de la [section 16](#16-calibrage) passent.

---

## 1. Vision et périmètre

- **Le jeu** : un jeu de navigateur **solo**, sans serveur, où le **Parent** élève un **Bébé** humain de la **Naissance** à la **Rentrée** (3 ans), une **Journée** par jour réel, puis recommence avec le Bébé suivant. Partie sans fin. Le cœur du plaisir est la **micro-gestion attachante** du Bébé ; l'optimisation reste secondaire.
- **Inspiration** : les mécaniques de BabyDow (Owlient, 2009-2014), reconstituées dans [« Reconstituer les règles de BabyDow »](https://github.com/frocher/baby/issues/2) et [« Confronter les règles reconstituées aux souvenirs »](https://github.com/frocher/baby/issues/3). On ne reprend **ni le nom, ni les graphismes, ni les textes** : pas de nom en « Baby…Dow », pas de perles, pas de Bois des Fées, pas d'objets magiques à nom floral, pas d'uniforme coloré pour noter le Bébé ([« Thème et identité originale »](https://github.com/frocher/baby/issues/5)).
- **Nom** : « **Bébé en Cases** — trois ans à la planche à langer », domaine `bebeencases.com`, pas de dépôt de marque. « Ton petit bout » reste le surnom affectueux du Bébé dans l'interface ([« Choisir le nom définitif »](https://github.com/frocher/baby/issues/12)).
- **Ton** : tendre, avec une pointe d'humour ; les grandes étapes sont réalistes, sans prétention éducative ni conseil de puériculture. L'interface **tutoie** le Parent.
- **Public** : adultes et grands ados, nostalgiques ou amateurs de jeux cosy ; contenu accessible à tous.
- **Langue** : français uniquement au départ, code prêt pour l'i18n.
- **Cible** : web responsive (ordinateur et mobile), PWA installable, hébergement statique.

**Hors périmètre** : monétisation et argent réel ; applications natives ; multijoueur et social (crèches, compétitions, dons) ; comptes, serveur, synchronisation en ligne ; bébés multiples (jumeaux, fratrie simultanée) ; animaux de compagnie. Voir [ADR 0001](adr/0001-solo-local-sans-serveur.md).

---

## 2. Le Bébé et son état

Détail : [« Boucle de jeu principale et besoins du bébé »](https://github.com/frocher/baby/issues/4).

- **Un seul Bébé à la fois.**
- **4 Jauges** : énergie, satiété, propreté, amusement, en pourcentage. Elles ne bougent **qu'avec l'heure du Bébé** (les minutes consommées par les Soins), jamais pendant l'absence du Parent.
- **Bien-être** = moyenne simple des 4 Jauges. Il **multiplie** l'Épanouissement gagné par chaque Soin.
- **Épanouissement** sur **5 Domaines** : alimentation, hygiène, curiosité, langage, motricité. Le total est la somme des Domaines. Chaque Soin fait monter un ou deux Domaines.
- **Selon le besoin** : Changer, le Pot, le Bain et Nourrir ne font progresser l'hygiène ou l'alimentation qu'à la mesure de ce qui manque à leur Jauge (rien si elle est pleine, tout le gain quand elle est bien entamée) : on ne gagne rien à changer un Bébé propre.
- **Rendements décroissants** :
  - **Lassitude** : la 3ᵉ utilisation du même jouet ou livre dans la Journée rapporte au plus la moitié du gain ; elle s'efface en 2 Journées environ ;
  - un Domaine très développé progresse plus lentement.
- **Personnalité** cachée, tirée au hasard à la Naissance : favorise un Domaine, en freine un autre. Le Parent la devine grâce aux **Petits bonheurs** (Domaine favorisé) et aux **bulles boudeuses** dans les Cases de Soin (Domaine freiné) ; les indices deviennent plus nets avec l'âge. Révélée à la Rentrée.
- **Doudou préféré** caché parmi les doudous possédés, découvert pendant l'Imprévu « doudou perdu » (voir [section 4](#4-événements)). Tant qu'il est caché, chaque doudou acheté a autant de chances que les autres d'être le préféré : en acheter élargit la recherche. Une fois découvert, il ne change plus.
- **Alimentation adaptée à l'âge** : des portions par catégorie d'aliments et par jour selon l'âge (chiffres réinventés) ; les respecter donne un bonus en alimentation.
- **Négligence** : ni mort, ni Bébé retiré, ni maladie. Une Jauge à 0 % donne une expression (pleurs, colère) et freine fortement l'Épanouissement ; le frein s'installe progressivement dès qu'une Jauge devient basse (un Bébé épuisé n'apprend presque plus), pour qu'aucune stratégie n'ait intérêt à laisser une Jauge se vider. Rien d'autre.

---

## 3. Le temps et les Soins

Détail : [« Rythme du temps et durée des soins »](https://github.com/frocher/baby/issues/8).

### 3.1 Âge et durée d'une enfance

- **Chaque Journée jouée fait vieillir le Bébé de 2 semaines**, à rythme fixe. Environ **78 Journées** jusqu'à la Rentrée (≈ 2,5 mois réels en jouant tous les jours).
- L'âge affiché avance par pas de 2 semaines (« 4 mois et 2 semaines »).
- **4 Stades**, déterminés par l'âge seul : 0-6, 6-12, 12-18, 18-36 mois. Assis aux deux premiers, debout ensuite.

### 3.2 La Journée

- De **8 h à 20 h** à l'heure du Bébé, soit **720 minutes**, quel que soit le Stade.
- **L'heure du Bébé n'avance que par les Soins**, de la durée de chacun. Le temps réel passé devant l'écran ne compte pas.
- Cible : environ **20 Soins** par Journée, soit environ 10 minutes réelles (5 à 15).
- Les Soins qui dépasseraient 20 h sont grisés ; le **Coucher** reste toujours possible et clôt la Journée.

### 3.3 Les Soins

| Soin | Durée de base (min) | Avec équipement super | Notes |
|---|---|---|---|
| Câlin | 10 | — | peut se faire avec un doudou |
| Changer | 15 | 10 | jusqu'à « Propre le jour » |
| Pot | 10 | 5 | débloqué par « Premier mot » |
| Nourrir | 30 (20 après « Mange à la cuillère tout seul ») | 20 (15) | consomme lait ou aliments |
| Histoire | 20 (40 en histoire longue) | — | histoires longues après « Première phrase » |
| Jouer | 15, 30 ou 60 au choix | — | jouet au choix, soumis à la Lassitude |
| Bain | 30 (20 après « Se lave les mains ») | 20 (15) | consomme des produits de toilette |
| Balade | 60 | 45 | bonus si la tenue est adaptée à la Météo |
| Sieste | 60 à 120 au choix | — | le couchage super améliore l'énergie rendue ; peut se faire avec un doudou |
| Coucher | 30 (rituel du soir) | 20 | termine la Journée |

- Un Soin ne descend **jamais sous la moitié** de sa durée de base.
- Jouer, la Sieste ou l'histoire longue **plus longtemps** : l'Épanouissement gagné croît comme la durée (jouer une heure vaut quatre jeux d'un quart d'heure), l'effet sur les Jauges moins vite. Enchaîner des Soins courts n'est donc pas plus rentable que prendre son temps.
- La plupart des Soins consomment des objets ou demandent un équipement : réapprovisionner fait partie de la boucle.
- **Déblocages** de Soins et d'options par Première fois ou par âge (voir [section 5](#5-progression)).
- **Seul accélérateur** : les Soins raccourcis (Premières fois, équipement super). Pas de Journée bonus ni de « rythme libre ».

### 3.4 Coucher et Journée suivante

- Le Coucher est libre à tout moment. À 20 h, le Bébé s'endort seul (**Coucher forcé**). Couché avant 20 h, le Bébé vit endormi les heures qui restaient : ses Jauges (hors énergie) baissent pendant ce temps, **environ deux fois moins vite** qu'éveillé.
- Un Coucher **bâclé** (sans soins du soir), forcé par 20 h, ou forcé par une Journée laissée inachevée jusqu'au lendemain réel, fait démarrer la Journée suivante avec moins d'énergie.
- Une fois le Bébé couché, la Journée suivante est jouable **le lendemain réel à 4 h, heure locale**.
- Une Journée laissée en plan se reprend telle quelle le même jour réel. Si le Parent revient le lendemain après 4 h, elle se termine par un Coucher forcé et une nouvelle Journée commence.
- **Les jours manqués ne s'accumulent pas** : une seule Journée disponible à la fois, pas de rattrapage, le Bébé ne vieillit pas pendant l'absence.
- Changer l'horloge de l'appareil est toléré, sans détection.

---

## 4. Événements

Détail : [« Catalogue des Événements et des Cases »](https://github.com/frocher/baby/issues/19).

Un **Événement** est soit un **Imprévu** (demande un Soin), soit un **Petit bonheur** (offert).

### 4.1 Déclenchement

- Après chaque Soin, un tirage (hasard à graine) parmi les Événements dont la **condition** est remplie. Un Imprévu qui suit un Soin précis (couche sale après Nourrir…) a sa chance à chaque fois ; les autres (pleurs du soir, poussée dentaire, doudou perdu, grosse colère) arrivent **avec le temps** : leur chance croît avec la durée du Soin, comme celle des Petits bonheurs, pour qu'enchaîner des Soins courts n'en attire pas davantage.
- Au plus **2 Imprévus** par Journée ; cible **1 à 2 Imprévus** par Journée en moyenne pour un Parent qui y répond (voir [section 16](#16-calibrage)).
- Environ **un Petit bonheur toutes les 2 Journées**, hors de cette cible. Le tirage favorise le Petit bonheur du Domaine favorisé par la Personnalité.
- **Aucun Événement pendant la première Journée**, que guide Mamie : le Parent découvre les Soins au calme.
- Un Imprévu n'est tiré que si le Soin qui y répond est **possible à ce moment-là** (débloqué, consommable en stock, assez de temps avant 20 h) : jamais d'Imprévu sans réponse possible.

### 4.2 Imprévus

- Le Soin qui y répond est mis en évidence dans la grille des Soins.
- **En attente** tant qu'on n'y a pas répondu : la Jauge concernée baisse plus vite.
- **Réponse immédiate** (le Soin suivant) : petit bonus d'Épanouissement dans le Domaine lié.
- Un Imprévu encore en attente **s'efface au Coucher**, sans autre sanction.

| Imprévu | Stades | Condition | Soin qui répond |
|---|---|---|---|
| Couche sale | jusqu'à « Propre le jour » | après Nourrir | Changer |
| Petit rot… raté | 0-6 | après Nourrir | Changer |
| Pleurs du soir | 0-6 | amusement bas, après 17 h | Câlin |
| Poussée dentaire | 6-18 | autour de « Première dent » | Câlin |
| Purée partout | 6-18 | après Nourrir | Bain |
| Doudou perdu | tous | le Bébé a un doudou | Câlin avec un doudou |
| Gros bobo | 12-36, après « Premiers pas » | après Balade ou Jouer | Câlin |
| Grosse colère | 18-36 | énergie basse | Sieste ou Câlin |
| Petit accident | entre « Premier mot » et « Propre le jour » | après Nourrir | Pot |
| Fresque murale | 18-36, après « Premier gribouillage » | après Jouer (dessin) | Bain |
| Réveil nocturne | tous | la nuit, au plus une Journée sur 5 | aucun |

- **Doudou perdu** : le Câlin propose les doudous possédés. Le bon doudou révèle le **Doudou préféré** (noté dans l'Album) et résout l'Imprévu. Un autre doudou : le Bébé boude dans sa bulle, l'Imprévu reste en attente et ce doudou est éliminé. Cible : 2 à 4 « doudou perdu » par enfance.
- **Réveil nocturne** : première Case de la Journée suivante (« Nuit agitée… »), le Bébé démarre avec moins d'énergie. Rien à faire : le Coucher reste une vraie fin.

### 4.3 Petits bonheurs

Offerts, sans Soin ni coût en temps, sans Épanouissement.

| Petit bonheur | Domaine | Stades |
|---|---|---|
| Il goûte tout | alimentation | tous |
| Il s'éclabousse | hygiène | tous |
| Il observe un oiseau | curiosité | tous |
| Il chante tout seul | langage | tous |
| Il danse | motricité | tous |

Dix Petits bonheurs supplémentaires s'obtiennent comme **Cadeaux de Rentrée** (voir [section 8](#8-cadeaux-de-rentrée)).

---

## 5. Progression

Détail : [« Premières fois, Stades et Rentrée »](https://github.com/frocher/baby/issues/7).

### 5.1 Premières fois

Chacune demande un seuil d'Épanouissement (dans un Domaine ou au total) et un âge minimum. **Jamais ratée**, seulement retardée : passé l'âge minimum, le seuil baisse peu à peu et s'efface **4 mois** plus tard. L'Album note l'âge, avec « **en avance !** » si elle arrive dans les 2 semaines suivant l'âge minimum. Chacune donne une **prime de Sous** et sa propre **Case** en grand format.

| Première fois | Condition | Débloque |
|---|---|---|
| Premier sourire | total, dès 1 mois | — |
| Premier rire | total, dès 3 mois | — |
| Attrape un objet | motricité, dès 4 mois | jouets à saisir |
| Première dent | alimentation, dès 6 mois | aliments en morceaux |
| Premier babillage | langage, dès 6 mois | comptines |
| Se tient assis | motricité, dès 6 mois | chaise haute |
| Quatre pattes | motricité, dès 8 mois | jeux d'exploration |
| Premier mot | langage, dès 10 mois | Pot |
| Premiers pas | motricité, dès 12 mois | marche en balade, chaussures de marche |
| Premier bisou | total, dès 14 mois | — |
| Mange à la cuillère tout seul | alimentation, dès 15 mois | Nourrir plus court |
| Premier gribouillage | curiosité, dès 18 mois | dessin |
| Se lave les mains | hygiène, dès 20 mois | Bain plus court |
| Première phrase | langage, dès 24 mois | histoires longues |
| Propre le jour | hygiène, dès 30 mois | culottes à la place des couches |

Déblocages par âge : aliments dès 6 mois, lit à 18 mois (le berceau devient alors trop petit : il faut un lit).

Effets des déblocages : les **aliments en morceaux** (tout sauf le lait) font gagner davantage en alimentation ; la **marche en balade** fait gagner davantage en motricité pendant la Balade. Un équipement, des chaussures ou un objet hérités d'un aîné attendent leur déblocage pour servir.

### 5.2 Anniversaires

À 12 et 24 mois, une Case offerte ouvre la Journée qui franchit l'âge.

### 5.3 Rentrée

- **Automatique à 36 mois**, annoncée la veille. La dernière Journée se termine par une **scène de Rentrée** à la place du Coucher.
- **« Devine sa Personnalité »** : avant la révélation, le Parent indique la Personnalité qu'il suppose.
- **Bulletin de Rentrée** : Épanouissement par Domaine, Premières fois et leur âge (celles qui manquent en « **bientôt !** », sans reproche), Personnalité révélée, résultat de la devinette, **Mention**, comparaison avec les Bébés précédents de la Famille, Case de naissance.
- **Mention**, 4 niveaux par seuils absolus d'Épanouissement total, sans couleur ni niveau dévalorisant : « Prêt à conquérir le monde », « Plein de curiosité », « Bien dans ses chaussons », « À son rythme ».
- **Récompenses** : une **prime de Rentrée** (plus forte selon la Mention) et de **1 à 5 Cadeaux de Rentrée** (voir [section 8](#8-cadeaux-de-rentrée)).
- Après la Rentrée, plus aucun Soin n'est possible sur ce Bébé : il rejoint la **Famille**, et le Bébé suivant naît tout de suite.
- **Pas de puissance d'un Bébé à l'autre**, à une exception assumée près : l'héritage des affaires ([ADR 0002](adr/0002-heritage-des-affaires-entre-bebes.md)), plafonné par le calibrage.

---

## 6. Économie

Détail : [« Monnaie, objets et boutique »](https://github.com/frocher/baby/issues/9) et [« Catalogue des objets de la Boutique »](https://github.com/frocher/baby/issues/20).

- **Monnaie unique : les Sous**, jamais achetés avec de l'argent réel.
- **Revenus**, aucun ne dépend de la qualité des soins du jour :
  - **Allocation** : **100 Sous** à chaque nouvelle Journée ;
  - **prime de Première fois** ;
  - **prime de Rentrée**, plus forte selon la Mention.
- **Repères** : une Journée de consommables coûte environ 70 Sous. Objets durables : environ 1 Allocation en simple, 2 à 3 en bon, 4 à 6 en super (4 pour un jouet ou un livre, 6 pour l'équipement) ; **+25 % par Stade**.
- **Colis de Mamie** : si un consommable essentiel (couches, lait, aliments) manque au début d'une Journée et que le Parent n'a pas de quoi le racheter, Mamie dépose un colis de dépannage, mis en scène par une Case. On n'est jamais bloqué.
- **Météo** légère par Journée, qui suit les saisons du Bébé (une saison ≈ 6 Journées). Une tenue adaptée donne un bonus à la Balade ; une tenue inadaptée coûte un peu d'amusement, sans jamais rendre malade. Une tenue est **adaptée** quand sa saison convient à la Météo du jour : neige → hiver ; pluie → automne ou hiver ; soleil → été ou printemps (hiver par un soleil d'hiver) ; nuages → la saison du Bébé. Le Bébé porte une tenue adaptée à sa taille s'il en possède une.
- **Ni usure, ni péremption, ni revente, ni destruction.** On peut **ranger** un objet.
- **Sous en fin de parcours** : aucune dépense ajoutée exprès pour les éponger. Avoir tout acheté est une petite victoire.

---

## 7. Boutique et objets

Détail : [« Catalogue des objets de la Boutique »](https://github.com/frocher/baby/issues/20).

- La **Boutique** est ouverte à tout moment, même quand le Bébé dort ; livraison immédiate ; **acheter ne consomme pas de temps**.
- Son catalogue s'élargit avec le Stade et les Premières fois.

### 7.1 Cinq familles d'objets

**Consommables** : stock à l'unité, sans Qualité, une unité par Soin, vendus en lots.
- couches (jusqu'à « Propre le jour », puis culottes) ;
- lait (0-12 mois, puis en complément) ;
- aliments en 4 catégories (légumes, fruits, féculents, laitages) dès 6 mois, en morceaux après « Première dent » ;
- produits de toilette, en flacons de 10 Bains.

La Boutique affiche le **nombre de Journées restantes** de chaque consommable. Un bouton **« Refaire le plein »** achète de quoi tenir environ 5 Journées pour chaque consommable utile au Stade. Mamie le rappelle dans une bulle quand il en reste moins de 2 Journées.

**Équipement** : un emplacement par Soin, chacun en 3 **Qualités** nommées. Le meilleur objet possédé est utilisé automatiquement.

| Emplacement | Soin | Disponible | simple → bon → super |
|---|---|---|---|
| Couchage | Sieste, Coucher | dès la naissance | berceau → berceau à barreaux → berceau cododo ; lit à 18 mois : lit simple → lit à barrières → lit cabane |
| Table à langer | Changer | dès la naissance | matelas à langer → table → table à langer équipée |
| Baignoire | Bain | dès la naissance | bassine → baignoire → baignoire avec transat |
| Repas | Nourrir | dès la naissance | biberon → kit biberons → chauffe-biberon ; chaise haute dès « Se tient assis » (super : chaise haute à plateau) |
| Poussette | Balade | dès la naissance | écharpe → poussette → porte-bébé ergonomique |
| Pot | Pot | dès « Premier mot » | pot → pot musical → réducteur et marchepied |

- **Bon** : fait davantage remonter les Jauges.
- **Super** : idem, et raccourcit le Soin (tableau de la [section 3.3](#33-les-soins)).

**Jouets et livres** : chaque objet est unique, avec **sa** Qualité et un **Domaine** principal (jouets : motricité ou curiosité ; livres : langage ou curiosité ; comptines et dessin : langage et curiosité). Environ **6 jouets et 4 livres par Stade** (~40 objets). La Qualité joue sur le gain, pas sur la durée. Un objet d'un Stade passé reste en vente mais rapporte un peu moins aux Stades suivants. Soumis à la Lassitude.

**Doudous** : environ **8**, prix modeste et identique, sans Qualité. Un doudou accompagne le Câlin et la Sieste ; seul le Doudou préféré y donne un petit bonus d'amusement.

**Tenues** : une tenue existe pour **une saison et un Stade**, sans Qualité ; sa couleur est un **Coloris** choisi à l'achat et modifiable gratuitement à tout moment. Une tenue d'un Stade passé est « trop petite ». **Chaussures de marche** (dès « Premiers pas ») : bonus à la Balade.

### 7.2 Arrivées dans la Boutique par Stade

| Stade | Arrivées |
|---|---|
| 0-6 | consommables de base, emplacements de départ en 3 Qualités, 6 jouets, 4 livres, 8 doudous, tenues 0-6 |
| 6-12 | aliments, chaise haute (« Se tient assis »), comptines (« Premier babillage »), jouets à saisir, jeux d'exploration, pot (« Premier mot »), tenues 6-12 |
| 12-18 | jouets et livres 12-18, chaussures de marche (« Premiers pas »), tenues 12-18 |
| 18-36 | lit (18 mois), dessin (« Premier gribouillage »), histoires longues (« Première phrase »), culottes (« Propre le jour »), tenues 18-36 |

### 7.3 Trousseau de naissance

Offert au premier Bébé seulement, par Mamie : berceau, table à langer, baignoire et un doudou, en qualité simple pour l'équipement ; quelques jours de couches et de lait ; une tenue par saison pour le Stade 0-6.

---

## 8. Cadeaux de Rentrée

Détail : [« Catalogue des déblocages de Rentrée »](https://github.com/frocher/baby/issues/21).

- **Nombre** : 1 de base, +1 par niveau de Mention au-dessus d'« À son rythme », +1 si la Personnalité est devinée (de 1 à 5).
- **Tirage** au hasard, **sans doublon**, en mélangeant les catégories autant que possible. Présentés comme des **paquets cadeaux** à ouvrir un par un sur l'écran du Bulletin de Rentrée. La **première Rentrée donne toujours le doudou tricoté par Mamie**.
- **Catalogue réservé** d'environ **30 Cadeaux**, jamais en vente :
  - **~12 Coloris** de cheveux (ajoutés aux choix de la prochaine Naissance) et de tenue (utilisables tout de suite) ;
  - **~8 Trésors de famille**, purement sentimentaux : ni emplacement, ni raccourci ; ils apparaissent dans les textes des Cases et ont leur page dans l'Album de la Famille. Le doudou tricoté par Mamie est un doudou comme les autres et peut devenir le Doudou préféré ;
  - **10 Petits bonheurs exclusifs** :

| Petit bonheur | Stades |
|---|---|
| Premier flocon | 6-12, 12-18 (en hiver) |
| Visite de Mamie | 0-6, 18-36 |
| Le chat du voisin | 12-18, 18-36 |
| Bulles de savon | 6-12 |
| Cabane en couverture | 18-36 |
| Flaque d'eau | 12-18 (en automne) |
| Concert de casseroles | 6-12 |
| Photo de famille | 0-6 |
| Pique-nique | 18-36 (en été) |
| Chasse aux coccinelles | 12-18 (au printemps) |

- **Pas de puissance, par construction** : aucun Cadeau ne touche aux gains.
- **Catalogue épuisé** (vers le 8ᵉ ou 9ᵉ Bébé) : chaque Cadeau dû devient une prime de Sous ; la Famille affiche « Collection complète ».
- **Pas de coiffure ni de forme de tenue** à débloquer : incompatible avec les scènes B′ ([section 12](#12-rendu-graphique-et-cases)).

---

## 9. Famille et héritage

- À la Rentrée, le Bébé rejoint la **Famille** : son Album et son Bulletin de Rentrée restent consultables.
- **On garde tout** : inventaire (équipement, jouets, livres, doudous, tenues, Trésors) et Sous ([ADR 0002](adr/0002-heritage-des-affaires-entre-bebes.md)).
- Chaque nouveau Bébé reçoit seulement **un doudou neuf**, avec un Doudou préféré à découvrir. Si la Famille a déjà tous les doudous, il reçoit leur prix en Sous à la place.

---

## 10. Accueil du Parent et Naissance

Détail : [« Accueil du Parent »](https://github.com/frocher/baby/issues/18).

### 10.1 Premier lancement

- **Écran-titre** « Bébé en Cases » avec « Commencer » et un lien discret « J'ai déjà une sauvegarde » (import), présent au premier lancement seulement, ensuite dans Réglages.
- Une **Case d'ouverture** (« C'est le grand jour… ») précède la Naissance.

### 10.2 Naissance

- **Un seul écran** : grande image du Bébé recoloré en direct, nuanciers peau, cheveux et yeux (plus les Coloris de cheveux débloqués), champ prénom avec un dé qui propose un prénom, bouton « Surprends-moi » qui tire tout au hasard.
- **Sexe** : fille ou garçon, sans option neutre et **sans effet sur les règles ni sur les images** ; seuls les accords des textes changent (messages ICU). Les scènes montrent une silhouette neutre : cheveux courts et ébouriffés, tenues mixtes.
- **Confirmation** (« C'est bien Lou ? »), puis **tout est figé**.
- Le **Parent reste anonyme** : ni nom ni rôle demandé ; la voix off le tutoie de façon neutre.
- La Personnalité est tirée au hasard.
- Une **Case de naissance** (prénom, date réelle, premier cri) ouvre l'Album et se revoit dans le Bulletin de Rentrée ; elle ne figure pas dans la Planche.

### 10.3 Première Journée

- **Jouable tout de suite**, quelle que soit l'heure réelle ; la règle du lendemain à 4 h s'applique à partir du premier Coucher. Elle compte normalement.
- Elle s'ouvre sur une **Case de Mamie** qui remet le Trousseau et glisse que la Boutique s'occupera du reste.
- **Guidage par Mamie** : en voix off, elle met en évidence le Soin conseillé pour les 3 ou 4 premiers Soins, puis se tait. Elle revient une seule fois, avec une réplique, à la première visite de la Boutique, de l'Album et au premier Événement. Désactivable dans Réglages.

### 10.4 Sauvegarde côté Parent

- Après le premier Coucher, une **Case de fin** invite à installer le jeu (« Pour ne jamais perdre Lou… ») ; le jeu demande alors le stockage persistant.
- **Rappel d'export toutes les 7 Journées jouées** et à chaque Rentrée (« Lou a bien grandi, mets son Album à l'abri »), reportable d'un toucher.
- Date du dernier export toujours visible dans Réglages.

### 10.5 Naissances suivantes

Même écran de Naissance, sans guidage ni Trousseau. Un doudou neuf, et une Case où l'aîné le plus récent de la Famille accueille le Bébé. Une seule Journée à la fois : la première Journée du Bébé suivant s'ouvre le lendemain réel de la Rentrée de son aîné, à 4 h (sans Coucher forcé ni Semaines de plus).

---

## 11. Écrans et navigation

Détail : [« Écrans et navigation »](https://github.com/frocher/baby/issues/17).

- **5 écrans** : **Journée** (la Planche du jour), **Boutique**, **Album**, **Famille**, **Réglages** (export et import, taille du texte, police lisible, animations, son, guidage de Mamie, date du dernier export).
- **En-tête permanent de la Journée** : prénom et âge du Bébé, heure du Bébé, Sous, les 4 Jauges (icône, barre et pourcentage), bouton couper le son.
- **La Planche** occupe le centre ; elle se remplit d'une Case par Soin ou Événement ; la dernière Case est mise en évidence.
- **Mobile** : barre d'onglets en bas ; bouton flottant **« ＋ Soin »** qui ouvre une feuille montante en deux étapes :
  1. la grille des Soins (avec leur durée ; le Soin qui répond à un Imprévu en attente est mis en évidence ; ceux qui dépasseraient 20 h sont grisés) ;
  2. les options du Soin (objet, doudou, durée) et un bouton de validation qui indique la durée et l'heure d'arrivée (« Nourrir — 30 min (jusqu'à 9 h 30) »).

  Un Soin sans option se fait en un seul toucher. La feuille se ferme aussi par un bouton.
- **Ordinateur** (≥ 900 px) : rail de navigation à gauche, Planche au centre, panneau de Soins permanent à droite (mêmes deux étapes).
- **Album** : Premières fois (avec leur Case), courbe de croissance, Doudou préféré découvert, souvenirs (le premier Petit bonheur de chaque sorte, avec sa Case et l'âge du Bébé), Case de naissance. **Famille** : les anciens Bébés, leur Album, leur Bulletin, les Trésors de famille.

---

## 12. Rendu graphique et Cases

Détail : [« Style graphique du bébé »](https://github.com/frocher/baby/issues/6), [« Nano Banana pour illustrer le bébé »](https://github.com/frocher/baby/issues/13), [« Planche de référence du bébé avec Nano Banana »](https://github.com/frocher/baby/issues/14), [« Composer les Cases avec le Bébé personnalisé »](https://github.com/frocher/baby/issues/15), [« Catalogue des Événements et des Cases »](https://github.com/frocher/baby/issues/19).

### 12.1 Style

- **BD humoristique semi-réaliste** : encrage appuyé avec variation d'épaisseur et hachures, proportions crédibles (tête ≈ 1/4 du corps), expressions très jouées. S'inspirer de l'esprit des BD familiales sans copier aucune œuvre : le prompt décrit le style par ses traits, sans citer d'œuvre.
- Référence : la fiche de personnage Nano Banana 3 du prototype, **fournie en référence à chaque génération**, déclinée en **une fiche par Stade**, chacune dérivée de la précédente.
- Illustrations générées par **Nano Banana 3** (`gemini-nano-banana-3`, payant) ; masques générés avec la recherche Google **désactivée**. Mention de l'IA dans les crédits.

### 12.2 Le Bébé hors Case (calques)

- Pour la vue Naissance, l'Album, les médaillons et le filet de sécurité : **4 calques PNG** alignés à alpha natif, en 5 niveaux de gris (encre, ombre, base, lumière, blanc) : **corps** (jamais nu : en couche-culotte au Stade 0-6 ; aux Stades suivants, le Bébé entier et habillé, dont la tenue, les yeux et les cheveux sont recouverts par les autres calques), **visage** (yeux), **tenue**, **cheveux**.
- Recolorés au runtime par **gradient map** (palette de 5 couleurs étendue à une table de 256), une fois par apparence, puis mis en cache. Bouche, joues et effets BD (larmes, Zzz, vapeur, « ! ») gardent des couleurs fixes.
- **6 expressions** : content, rigole, pleure, dort, boude, surpris.

### 12.3 Les Cases (B′)

- Une **Case** = une **scène générée d'un bloc, en couleur**, avec le Bébé dedans et **sans texte** (un coin libre pour la bulle), + **4 masques** noir et blanc alignés (**peau, cheveux, tenue, yeux**), + le texte ajouté par le jeu (récitatif, bulle, voix off, onomatopée).
- **Recoloration** au runtime dans chaque masque : luminance étirée (percentiles 2-98) puis envoyée sur la palette choisie par gradient map.
- **Une scène par Soin et par Stade**, expression « content » ; les nuances passent par le texte. Variante **« grognon »** pour Nourrir, Changer, Câlin et Coucher, affichée quand le Bien-être est bas ; le Coucher forcé la réutilise.
- **Balade** : une scène par saison (porte la Météo).
- Jouets, livres et Qualité **génériques dans l'image** ; leur nom passe dans le texte.
- **Silhouette neutre** (cheveux courts et ébouriffés, tenues mixtes) : une seule scène pour fille et garçon.
- **Formats** : carré pour les Soins (généré avec un décor étendu pour l'élargissement d'une Case sur quatre par recadrage) ; portrait 3:4 pour les Événements (Cases hautes) ; paysage 16:9 pour les Premières fois et les Cases spéciales.
- **Filet de sécurité** : si une scène manque, le Bébé en calques (bonne expression) sur un fond uni de la couleur du Stade. Jamais un état voulu pour du contenu livré.
- **Réserves de production** : recaler les palettes des peaux très foncées (rendu marbré) ou générer les scènes avec une peau de luminance moyenne ; fixer l'encrage dans le prompt des scènes pour que toutes les Cases soient cohérentes.

### 12.4 Textes des Cases

- Une Case montre l'heure et le nom du Soin ou de l'Événement (récitatif), l'expression du Bébé, sa bulle, la voix off du Parent, parfois une onomatopée. Les cris s'affichent dans des **bulles hérissées**.
- Les bulles suivent le langage du Stade : **babillage avant 12 mois**, mots ensuite, phrases après « Première phrase ».
- Pour chaque Soin et chaque Stade : au moins **6 voix off et 6 bulles**, plus une bulle **enthousiaste** et une bulle **boudeuse** par Domaine lié (indices de Personnalité). Pas de voix off répétée dans la même Journée.
- Événements et Cases spéciales : 3 variantes (de bulle, pour chaque langage — babillage, mots, phrases — que le Bébé peut parler aux Stades où ils arrivent ; de voix off).
- Chaque scène a une **courte description** pour les lecteurs d'écran.

---

## 13. Budget d'assets et production

| Bloc | Détail | Scènes |
|---|---|---|
| Soins courants | 8 Soins × 4 Stades | 32 |
| Pot | Stades 6-12, 12-18, 18-36 | 3 |
| Balade | 4 saisons × 4 Stades | 16 |
| Variantes « grognon » | 4 Soins × 4 Stades | 16 |
| Imprévus | 11 Imprévus selon leurs Stades | 25 |
| Petits bonheurs de base | 5 × 4 Stades | 20 |
| Cases spéciales | 15 Premières fois, Naissance, Rentrée, Trousseau, 4 Colis de Mamie, 2 Anniversaires | 24 |
| Petits bonheurs exclusifs | Cadeaux de Rentrée | 14 |
| Accueil | « C'est le grand jour », fin du premier Coucher, l'aîné accueille le Bébé | 3 |
| **Total** | 1 scène + 4 masques chacune | **≈ 153 scènes, ≈ 765 images** |

- **Icônes** : environ **95** (équipement, jouets, livres, doudous, consommables, Trésors ; tenues en gris recolorées, une par saison et par Stade), fond transparent, vue de trois quarts.
- **Calques du Bébé** : 4 calques × 4 Stades × expressions.
- **Coût indicatif** : environ 3 essais par image en 2K à 0,05 $ (moitié en Batch), soit environ **115 $ pour les Cases** et **15 $ pour les icônes**. Quota Tier 1 : 1 000 images par jour.
- **Ordre de production** : **Stade par Stade**. Le Stade 0-6 (≈ 40 scènes, plus les Cases d'accueil) suffit pour un jeu jouable jusqu'à 6 mois.
- **Son** : une quinzaine de bruitages et une berceuse (voir [section 14](#14-son-et-accessibilité)).

---

## 14. Son et accessibilité

Détail : [« Son et accessibilité »](https://github.com/frocher/baby/issues/22).

**Son**
- Une quinzaine de **bruitages doux** (Case qui se pose, page qui tourne, achat, carillon de Première fois, paquet cadeau, quelques onomatopées). **Aucun vrai cri ni pleur de bébé.**
- **Pas de musique pendant la Journée** ; une **berceuse en boîte à musique** au Coucher et à la Rentrée.
- Son **activé à volume bas** par défaut ; bouton couper le son dans l'en-tête et dans Réglages.
- Sources **CC0** (Kenney, Freesound filtré sur CC0), berceuse composée ou CC0 ; pas de génération IA ; sources dans les crédits.

**Accessibilité**
- **WCAG 2.2 niveau AA** pour toute l'interface : contrastes, focus visible, navigation complète au clavier, **cibles tactiles d'au moins 44 px**. Les scènes sont exemptées comme images ; le texte posé dessus reste contrasté sur fond blanc.
- **Lecteur d'écran** : la Planche est une **liste ordonnée de Cases** ; chaque Case donne son texte complet et la description de sa scène ; nouvelles Cases, Imprévus et Premières fois annoncés poliment (`aria-live`) ; Jauges lues en pourcentage.
- **3 tailles de texte** : la Planche se réorganise (moins de Cases par rangée) au lieu de rapetisser les bulles. Option **« police lisible »** qui remplace le lettrage BD par une police sans empattement.
- Jauges jamais signalées **par la couleur seule** (icône et pourcentage).
- `prefers-reduced-motion` respecté par défaut, avec réglage manuel : Cases en fondu, rien ne secoue ni ne clignote.
- **Aucun geste obligatoire** : tout se fait par un toucher ou un clic.

---

## 15. Architecture technique

Détail : [« Architecture technique »](https://github.com/frocher/baby/issues/11), [ADR 0001](adr/0001-solo-local-sans-serveur.md), [ADR 0003](adr/0003-sauvegarde-instantane-indexeddb-pwa.md).

**Pile**
- **React + TypeScript + Vite.** (Rust/WASM écarté.)
- **État** : un store unique Zustand. Chaque Soin appelle le moteur, remplace l'état et sauvegarde aussitôt, sans bouton « Sauvegarder ».
- **Tests** : Vitest pour le moteur (scénarios du glossaire) ; quelques parcours Playwright (Naissance, Journée, Rentrée, export puis import).

**Moteur de règles**
- **TypeScript pur**, sans DOM ni React, de forme `état + Soin → nouvel état + Événements` ; tourne aussi dans Node.
- **Hasard déterministe** : générateur pseudo-aléatoire à graine, état stocké dans la sauvegarde ; recharger la page ne relance pas les tirages.
- **Jour de jeu** : le moteur stocke la date locale de la dernière Journée commencée ; une nouvelle Journée est disponible quand la date locale décalée de 4 h change. Pas de compte à rebours. Changement de fuseau : suit l'heure locale ; recul de l'horloge toléré.
- Le moteur émet des **clés** (Événements, textes) ; l'interface les traduit.

**Simulateur** : joue des enfances complètes dans Node avec les profils de Parent, et vérifie les cibles en CI ([section 16](#16-calibrage)).

**Rendu** : PNG (WebP en distribution), recoloration par gradient map sur canvas 2D mise en cache, empilement en `<img>` pour les calques ; recoloration par masques pour les Cases.

**Sauvegarde** ([ADR 0003](adr/0003-sauvegarde-instantane-indexeddb-pwa.md))
- **Instantané JSON unique** avec un champ `version`, migrations séquentielles, validation `zod` au chargement et à l'import. Pas de rejeu des Soins.
- **IndexedDB** (`idb-keyval`), sauvegarde précédente conservée comme copie de secours.
- `navigator.storage.persist()`, PWA installable, rappels d'export ([section 10.4](#104-sauvegarde-côté-parent)).
- **Export** : téléchargement d'un fichier `.json`. **Import** : remplace la partie après confirmation, en gardant l'ancienne en copie.

**Distribution** : **PWA** installable et hors ligne (service worker qui met en cache le code et les sons ; illustrations gardées par Stade, [ADR 0004](adr/0004-illustrations-gardees-par-stade.md)) ; **GitHub Pages** déployé par une GitHub Action ; domaine `bebeencases.com`.

**i18n** : tous les textes dans des **catalogues ICU** via FormatJS (`react-intl`), avec extraction automatique (un test relève les identifiants écrits dans l'interface et ceux que le moteur émet, et les confronte au catalogue) ; accord au genre du Bébé et pluriels. Aucun texte en dur.

---

## 16. Calibrage

Détail : [« Cibles de calibrage et profils de Parent »](https://github.com/frocher/baby/issues/16).

**Méthode** : chaque cible est une **assertion du simulateur avec tolérance**, vérifiée en CI sur **500 enfances par profil**, graines fixes. Une modification qui casse une cible fait échouer la CI.

**Profils de Parent**

| Profil | Comportement |
|---|---|
| Optimiseur | maximise l'Épanouissement à chaque Soin ; sert à détecter les stratégies dégénérées |
| Appliqué | Jauges hautes, jouets et livres variés, soins du soir, Journée complète (~20 Soins) |
| Distrait | 8 à 12 Soins un peu au hasard ; 1 Journée sur 3 abandonnée ; répète souvent le même jouet |
| Négligent | 4 à 6 Soins, toujours les mêmes ; une Jauge toujours oubliée ; n'achète que le nécessaire |

**Cibles**
- **Mérite** : l'Optimiseur dépasse l'Appliqué d'au plus **15 %** d'Épanouissement total, et obtient **deux** Mentions de plus que l'Appliqué dans moins de 20 % des parties (une Mention d'écart est attendue : l'Optimiseur est « Prêt à conquérir le monde » presque toujours, l'Appliqué une fois sur deux).
- **Pas de Soin miracle** : répéter un seul Soin, ou un seul jouet ou livre super (son Domaine principal compris), rapporte moins de la moitié d'une Journée variée. L'Optimiseur utilise chaque Journée au moins 3 jouets ou livres différents dès qu'il en possède 3, ce qui arrive au plus tard à sa 12ᵉ Journée (le premier Bébé n'en reçoit aucun dans le Trousseau : ils s'achètent avec les premiers Sous) ; il donne chaque Journée au moins 6 Soins distincts.
- **Personnalité lisible** : chez l'Appliqué, le Domaine favorisé termine en tête et le freiné en dernier dans ~70 % des enfances.
- **Plafond de l'héritage** : un Appliqué tout équipé en super gagne au plus **10 %** de plus qu'avec le Trousseau, jamais plus d'une Mention au-dessus (sur les mêmes 500 graines).
- **Premières fois** : l'Appliqué et le Distrait les atteignent toutes ; le Négligent au moins 13 sur 15. Âge par rapport au minimum : Appliqué dans le mois dans ≥ 80 % des cas ; Distrait 1 à 3 mois plus tard ; Négligent 3 à 6 mois plus tard. « En avance ! » : environ une fois sur deux pour l'Appliqué, presque toujours pour l'Optimiseur.
- **Mentions** : Optimiseur « Prêt à conquérir le monde » ≥ 90 % ; Appliqué « Prêt à conquérir le monde » 40-60 %, sinon « Plein de curiosité » ; Distrait « Bien dans ses chaussons » ≥ 60 % ; Négligent « À son rythme » ≥ 70 %.
- **Bien-être moyen** : 75-90 % (Optimiseur, Appliqué), 50-65 % (Distrait), 30-45 % (Négligent). Une Jauge à 0 % jamais chez l'Appliqué, dans au plus 8 % des Journées de l'Optimiseur (laisser une Jauge se vider ne doit pas être une stratégie ; ce plancher et le plafond de 90 % de Bien-être tirent en sens contraires : moins de Jauges à 0 demande plus d'énergie, donc plus de Bien-être), dans moins de 10 % des Journées du Distrait.
- **Rythme** : Appliqué 18 à 24 Soins et ≥ 90 % des 720 minutes ; siestes 2 à 3 par Journée au premier Stade, une au dernier. Optimiseur au plus 40 Soins par Journée : garde-fou contre l'enchaînement de Soins courts (il en donne environ 38 ; la durée des Soins est fixée par cette spec, et les règles essayées pour descendre vers 30 lui retiraient tout avantage sur l'Appliqué).
- **Économie** : Appliqué, un objet durable super environ toutes les 5 Journées ; à la première Rentrée, équipement essentiel tout en bon et environ la moitié en super. Colis de Mamie : jamais pour l'Appliqué ni l'Optimiseur, ≤ 5 % des Journées du Distrait.
- **Lassitude** : 3ᵉ utilisation dans la Journée ≤ moitié du gain ; effacée en ~2 Journées.
- **Événements** : 1 à 2 Imprévus par Journée en moyenne et 2 à 4 « doudou perdu » par enfance, chez l'Appliqué comme chez l'Optimiseur ; réveil nocturne au plus une Journée sur 5. Le Distrait et le Négligent en vivent moins : ils laissent les Imprévus en attente, et un seul attend à la fois.

**Valeurs réglées par le simulateur** (non fixées par cette spec) : vitesse de baisse des Jauges (et pendant le sommeil d'un Coucher avant 20 h) et effet de chaque Soin ; gains d'Épanouissement par Soin et Domaine, et écart de Jauge qui donne le gain entier aux Soins « selon le besoin » ; force du multiplicateur de Bien-être ; rendements décroissants ; effet de la Personnalité ; seuils des Premières fois et délai où ils s'effacent (4 mois) ; seuils des Mentions ; probabilités des Événements ; seuils de déclenchement des Imprévus (amusement des pleurs du soir, énergie de la grosse colère, fenêtre de la poussée dentaire) ; seuil de Bien-être des scènes « grognon » ; niveau d'une Jauge basse où le frein commence ; accélération de la baisse d'une Jauge pendant un Imprévu en attente et bonus de réponse immédiate ; malus d'énergie (Coucher bâclé, réveil nocturne) ; prix exacts ; montants des primes (Première fois, Rentrée, Cadeau de remplacement) ; bonus de Qualité ; baisse du gain des jouets d'un Stade passé ; bonus de tenue adaptée et de Doudou préféré ; bonus des aliments en morceaux et de la marche en balade ; portions alimentaires par âge.

---

## 17. Réconciliations

Décisions de la carte remplacées par une décision plus récente ; la spec retient la colonne de droite.

| Sujet | Décision remplacée | Décision retenue |
|---|---|---|
| Direction graphique | illustration 2D douce, aplats pastel (« Thème et identité originale », premier verdict de « Style graphique du bébé ») | BD humoristique semi-réaliste (« Style graphique du bébé », après réouverture) |
| Composition d'une Case | décor sans bébé + Bébé en calques, puis 3 masques (« Architecture technique ») | scène en couleur + 4 masques (« Composer les Cases ») |
| Coiffures | coiffures au choix dès 12 mois (« Style graphique du bébé ») ; coiffures en déblocage (« Monnaie, objets et boutique ») | silhouette neutre, pas de coiffure au choix ; Coloris de cheveux seulement (« Catalogue des déblocages de Rentrée », « Assembler la spécification ») |
| Raccourci super | 5 à 10 min (« Monnaie, objets et boutique ») | tableau par Soin, dont Balade 60 → 45, plancher de la moitié (« Catalogue des objets de la Boutique ») |
| Rappel d'export | toutes les ~14 Journées (« Architecture technique ») | toutes les 7 Journées jouées et à chaque Rentrée (« Accueil du Parent ») |
| Cible d'Événements | 1 à 2 Événements par Journée (« Cibles de calibrage ») | 1 à 2 **Imprévus** ; les Petits bonheurs à part (« Catalogue des Événements et des Cases ») |
| Doudou du Trousseau | « en qualité simple » (« Monnaie, objets et boutique ») | les doudous n'ont pas de Qualité (« Catalogue des objets de la Boutique ») |
| Expressions dans les Cases | 6 expressions (« Style graphique du bébé ») | 6 expressions pour les calques ; « content » et « grognon » pour les scènes de Cases (« Catalogue des Événements et des Cases ») |
| Nom | « Petit Bout » (nom de travail) | « Bébé en Cases » ; « ton petit bout » reste un surnom (« Choisir le nom définitif ») |

---

## 18. Références

Prototypes et recherches, sur des branches jetables jamais fusionnées :

- Recherche des règles de référence : [`research/regles-babydow`](https://github.com/frocher/baby/blob/research/regles-babydow/research/regles-babydow.md)
- Recherche des noms : [`research/noms-candidats`](https://github.com/frocher/baby/blob/research/noms-candidats/research/noms-candidats.md)
- Style BD et Journal en planche : [`prototype/style-bebe-bd`](https://github.com/frocher/baby/blob/prototype/style-bebe-bd/prototypes/style-bebe-bd/index.html) (direction pastel écartée : [`prototype/style-bebe`](https://github.com/frocher/baby/blob/prototype/style-bebe/prototypes/style-bebe/index.html))
- Fiche de personnage et calques Nano Banana 3 : [`prototype/nano-banana`](https://github.com/frocher/baby/tree/prototype/nano-banana/prototypes/nano-banana)
- Cases B′ et recoloration par masques : [`prototype/cases-bebe`](https://github.com/frocher/baby/tree/prototype/cases-bebe/prototypes/cases-bebe)
- Écrans et navigation : [`prototype/ecrans-navigation`](https://github.com/frocher/baby/blob/prototype/ecrans-navigation/prototypes/ecrans-navigation/index.html)
