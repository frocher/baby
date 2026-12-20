# PROTOTYPE JETABLE : planche de référence du bébé avec Nano Banana

Ticket : « Planche de référence du bébé avec Nano Banana » (frocher/baby#14). Cette branche n'est jamais fusionnée.

Ouvre `index.html` dans un navigateur : les 4 couches de Nano Banana 3 sont superposées et recolorées en direct.

## Images (`images/`)

| Fichier | Modèle | Contenu |
|---|---|---|
| `nb2lite-fiche-personnage.png` | Nano Banana 2 Lite | fiche de personnage : 3 vues et 6 expressions |
| `nb2lite-case-couche-sale.png` | Nano Banana 2 Lite | case de planche « Couche sale », sans texte |
| `nb3-fiche-personnage.jpg` | Nano Banana 3 | fiche de personnage : 4 vues et 6 expressions (référence d'encrage) |
| `nb3-couche-{corps,visage,tenue,cheveux}.png` | Nano Banana 3 | 4 calques en gris neutres avec alpha natif, réduits de 2048 à 1024 px |
| `nb3-recoloration.png` | — | planche de contrôle : les calques, leur empilement en gris et 3 recolorations |

## Prompts (AI Studio, décembre 2026)

1. **Fiche de personnage** : « Character model sheet of an original cartoon toddler, about 2 years old, for a cosy humorous family comic. Style: Franco-Belgian humorous comic album art, semi-realistic: believable child proportions (head about one quarter of the body height), clean confident black ink outlines with varying line weight, a little hatching in the shadows, flat colours with soft cel shading, very expressive acting faces. [description du bébé] Layout: plain white background, a front full-body turnaround on the left, and on the right a grid of six head close-ups with labels: happy, laughing, crying, sleeping, sulking, surprised. »
2. **Calques** (Nano Banana 3, fond réglé sur « Transparent », dans la même conversation) : vue de face décomposée en 4 calques alignés de même taille, en gris neutres uniquement (encre noire, ombre, base, lumière, blanc). Corps en couche-culotte, jamais nu ; visage = yeux seuls ; tenue ; cheveux sans élastiques. Le second essai demande en plus de reprendre l'encrage de la fiche (trait appuyé, hachures) et sa salopette courte.
3. **Case** : la même enfant dans une scène de salon, sans texte, avec un coin vide en haut à droite pour la bulle.

Le style est décrit uniquement par ses traits : aucune œuvre n'est citée et aucune planche n'est fournie en référence.
