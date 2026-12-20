# PROTOTYPE JETABLE : composer les Cases avec le Bébé personnalisé

Ticket : « Composer les Cases avec le Bébé personnalisé » (frocher/baby#15). Cette branche n'est jamais fusionnée.

Lancer : `python3 -m http.server 8765 -d prototypes/cases-bebe`, puis ouvrir http://localhost:8765/?variant=Bp. Les flèches ← → changent de variante (A, B, Bp, C).

## Variantes de la Case « 8 h 30 — Nourrir »

| Variante | Principe | Images |
|---|---|---|
| A | décor vide + pose du Bébé générée à part, en calques gris | `B-decor.png`, `A-corps.png`, `A-tenue.png` |
| B | scène décomposée : décor + calques gris alignés | `B-decor.png`, `B-corps.png`, `B-tenue.png` |
| Bp | scène en couleur + masques de segmentation, recolorés par luminance | `B-scene.jpg`, `Bp-masque-{peau,cheveux,tenue,yeux}.jpg` |
| C | décor + médaillon (calques de face du prototype Nano Banana) | `B-decor.png`, `fiche-*.png` |

## Génération (Nano Banana 3, AI Studio, 20 décembre 2026)

1. **Scène** (fiche de personnage en référence) : une seule case de BD au format 4:3, sans texte. Le même bébé dans une chaise haute en bois, dans une cuisine, buvant au biberon, avec un coin en haut à droite laissé vide pour la bulle.
2. **Décomposition** (fond transparent) : 6 calques alignés (décor vide, corps, tenue, cheveux, yeux, accessoires). Seuls le décor, le corps et la tenue sont sortis, puis « *Request blocked due to prohibited content guidelines* ». Une nouvelle demande des 3 calques restants a aussi été bloquée.
3. **Pose isolée** (fiche en référence, fond transparent) : 5 calques gris. Le corps et la tenue sont sortis, puis le blocage est revenu. Un nouvel essai en commençant par les cheveux a été bloqué d'emblée.
4. **Masques** (nouvelle conversation, scène en entrée, fond opaque) : des masques plats noir et blanc pour la peau, les cheveux, la tenue et les iris. Les 3 premiers sont sortis. Celui des iris a été bloqué pour un motif de « copyright/recitation », avec la recherche Google réactivée par défaut.
5. **Masque des yeux seul** (nouvelle conversation, recherche Google coupée, fond opaque) : « *pure white only on the two small blue coloured circles inside the eyes, pure black everywhere else* ». Il est sorti du premier coup et bien aligné.

Les images ont été réduites à 1200 px.
