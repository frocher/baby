# Illustrations — Stade 0-6 (#42)

Nano Banana 3 (`gemini-nano-banana-3`), Google AI Studio, 21 décembre 2026. Recherche Google désactivée partout.

## Fiche de personnage 0-6

Entrée : fiche de référence NB3 du prototype #14 (`nb3-fiche-personnage.jpg`). Format auto, 2K.

> The attached image is the character model sheet of our toddler at about 2 years old. Derive from it a new character model sheet of the SAME child as a young baby, about 3 to 4 months old, for a cosy humorous family comic. Keep exactly the same drawing style and inking: Franco-Belgian humorous comic album art, semi-realistic, believable infant proportions (big head, chubby limbs), clean confident black ink outlines with strong varying line weight, a little hatching in the shadows, flat colours with soft cel shading, very expressive acting faces. Keep the same face, eye shape, nose and skin tone. The baby must be gender-neutral, identical whether girl or boy: very short soft wispy hair with a small tuft on top, no pigtails, no hair ties, no bows, no jewellery. Outfit: a plain short-sleeved cotton bodysuit with snap buttons over a nappy, in a single plain mid-tone colour, no pattern, no print, bare feet. Layout: plain white background; on the left four full-body views of the baby: lying on its back seen from above, sitting propped against a cushion facing front, three-quarter view sitting propped, and lying on its tummy lifting its head; on the right a grid of six head close-ups with labels: happy, laughing, crying, sleeping, sulking, surprised. No other text.

Sortie : [`illustrations/fiche-0-6.jpg`](illustrations/fiche-0-6.jpg) (2336 × 1752), du premier coup. C'est la référence à joindre à chaque génération de scène.

## Calques du Bébé 0-6 (même conversation que la fiche)

Réglages : format 1:1, fond « Transparent ». Sorties 2048 px, ramenées à 1024 px et forcées en gris neutres (script de travail), puis WebP sans perte.

1. > Now decompose the baby from this sheet into 4 separate aligned layers for a game, as 4 separate square images of the same size, with a transparent background. Pose: the front view of the baby sitting, facing the viewer, centred, whole body visible, without the cushion. Expression: happy (calm smile, eyes open). All layers in neutral greys only (black ink, shadow grey, base mid-grey, light grey, white), no colour at all, same inking as the sheet (bold varying line weight, hatching). Layer 1, BODY: the whole baby as if wearing only a white nappy (never naked), skin in greys, including ears, nose, mouth, eyebrows and closed eyelid lines but with the eyes left empty; no hair. Layer 2, EYES: only the two eyes (whites, iris, pupil, lashes), nothing else. Layer 3, OUTFIT: only the short-sleeved bodysuit, exactly where it sits on the body. Layer 4, HAIR: only the short wispy hair, no hair ties. Each layer must line up pixel-perfectly with the others when stacked.

   Les 4 calques sont sortis du premier coup, sans blocage. La tenue et les cheveux servent aux 6 expressions.
2. > Perfect. Now redo only Layer 1 (BODY) and Layer 2 (EYES) for the expression LAUGHING (eyes squeezed shut in happy crescents, mouth wide open laughing). Keep exactly the same pose, body, framing, size and position as before so that they still line up with the existing OUTFIT and HAIR layers; only the face changes. Same rules: transparent background, neutral greys only, same inking. If the eyes are closed, the EYES layer is fully transparent and the closed-eye lines belong to the BODY layer.
3. Même demande groupée pour CRYING, SLEEPING, SULKING, SURPRISED (8 images). Le modèle a sauté CRYING et livré les 3 autres paires dans l'ordre : il faut vérifier chaque sortie, pas se fier à l'ordre demandé.
4. CRYING redemandé seul (« a comic-style crying baby, eyes squeezed shut, a few big cartoon tears on the cheeks, mouth wide open ») : sorti du premier coup.

## Scènes

Une conversation par scène, fiche 0-6 jointe au premier message. Réglages : format
de la scène (1:1, 3:4 ou 16:9), fond « Opaque », recherche Google et recherche d'images désactivées.
Chaque scène est suivie, dans la même conversation, de la demande de masques.

### Gabarit des scènes (`<format>` et `<scène>` varient)

> Using the attached character model sheet as the strict reference for the baby, draw ONE new single comic panel in `<format>` format, filling the whole image. The baby is exactly the baby of the model sheet, about 3 months old: same face, same very short wispy hair, same plain short-sleeved bodysuit in the same plain colour, same skin tone; gender-neutral. Style, identical for every panel of this album: Franco-Belgian humorous comic album art, semi-realistic. Inking exactly like the model sheet: crisp, bold, solid black ink contour lines with strong line-weight variation on every figure and object, visible black hatching in the shadows; flat colours with soft cel shading; no watercolour washes, no pencil or sketchy lines, no blurry painterly background. Warm cosy palette. Absolutely no text anywhere: no letters, no speech balloons, no captions, no sound effects, no signature, no panel border. Leave the top-right corner of the panel calm and empty (plain wall, sky or soft shadow) for a speech balloon added later. The baby is the clear subject, large in the frame, face readable. Adults appear only partly (hands, arms, shoulder, torso) or from behind, so the baby stays the focus. Scene: `<scène>`

La première scène (`nourrir.0-6`) a été générée avec un gabarit plus court sur l'encrage (« bold confident black ink outlines with strong line-weight variation and visible hatching in the shadows, exactly the inking of the model sheet ») : le trait sortait plus doux, façon aquarelle. La phrase sur l'encrage a été renforcée (pas de lavis, pas de crayonné) pour toutes les suivantes.

À refaire avec le gabarit renforcé : `nourrir.0-6` et `naissance`, dont le trait reste plus doux que celui des autres scènes.

### Scènes publiées

Le texte de `<scène>` pour chaque Case publiée :

| Clé | Scène |
| --- | --- |
| `nourrir.0-6` | in a warm family kitchen, the baby sits in a wooden high chair, contentedly drinking a baby bottle held with both little hands, eyes half-closed with pleasure; soft morning light through the window. |
| `evenement.coucheSale.0-6` | on a changing table in a bright nursery, the baby lies on its back pulling a hilarious disgusted grimace (scrunched nose, squinting eyes, tongue out) next to an open, very full nappy; a parent's hands hover holding wipes; the bodysuit is unsnapped and pulled up to the tummy. |
| `naissance` | in a calm maternity room at dawn, the newborn baby (a few days old, slightly smaller, same face and wispy hair), swaddled snugly in a soft blanket with only the face and one tiny hand out, sleeps peacefully in a clear hospital bassinet next to the bed; a parent's hands rest on the edge of the bassinet; flowers and a balloon by the window. Since the baby is swaddled, the bodysuit is not visible. |

### Masques

> Now make 4 flat black and white segmentation masks of the panel you just drew, as 4 separate images, each exactly the same size, framing and alignment as the panel, so that they line up pixel-perfectly when laid over it. Pure white (#FFFFFF) on the selected area, pure black (#000000) everywhere else, no grey, no outlines, no shading, no text. The masks concern ONLY THE BABY: anything belonging to adults (their hands, arms, skin, hair, clothes) stays black. Image 1, SKIN: white only on the baby's visible skin (face, ears, neck, arms, hands, legs, feet), not the eyes, not the hair, not the clothes. Image 2, HAIR: white only on the baby's hair. Image 3, OUTFIT: white only on the baby's bodysuit or clothes it wears (not the blanket, not the furniture). Image 4, EYES: white only on the two small coloured irises inside the baby's eyes (black if the eyes are closed).

Quand les yeux sont fermés, le modèle ne livre souvent que 3 masques : le masque des yeux est alors une image noire.
Chaque jeu de masques est contrôlé en superposition teintée sur la scène (script de travail).
Retouche : sur `naissance`, le col du body était compris dans le masque de peau et le masque de tenue était vide ; le col en a été extrait par sa teinte (jaune, sous le menton) et reporté dans `tenue`.

## Vérification dans le jeu

Chaque scène publiée est vue dans le jeu avec une peau claire et une peau très foncée (captures Playwright). L'e2e `e2e/cases.spec.ts` vérifie qu'une scène est bien repeinte.

## Publication

- Scènes : `public/scenes/<clé>/scene.webp` (900 × 900, 900 × 1200 ou 1600 × 900 selon le format), WebP qualité 82.
- Masques : `peau`, `cheveux`, `tenue`, `yeux` en WebP qualité 90, à la taille exacte de la scène. Un masque absent devient une image noire.
- Les bandes de cadre que le modèle dessine parfois au bord sont effacées des masques.
- Chaque clé publiée est ajoutée à `SCENES_PRODUITES` (`src/ui/cases/manifeste.ts`).

## Peaux foncées en scène

La recoloration étire la luminance de chaque masque sur la rampe de la palette. Sur les scènes produites, 50 à 70 % des pixels de peau tombent dans le dernier quart de la rampe : avec le blanc des calques comme dernier ton, les peaux `foncee` et `tres-foncee` sortaient grisâtres et marbrées. En scène, ce dernier ton est remplacé par un reflet de la couleur de la peau (`paletteDePeauEnScene`, `src/ui/apparence/palettes.ts`). Les calques gardent le blanc, qui peint la couche.

## Pièges de Google AI Studio

- Les réglages reviennent par défaut à chaque nouvelle conversation (recherche Google réactivée, format et fond sur Auto) : les revérifier.
- Une longue conversation finit par dessiner un masque à la place d'une scène : une conversation par scène, fiche jointe à chaque fois.
- Le modèle intercale parfois une copie en niveaux de gris de la scène avant les masques, ou saute le masque des yeux : trier les sorties sur leur contenu (images quasi binaires), pas sur leur ordre.
- Le bain : le Bébé garde son body, pour éviter les refus de contenu.
- Quota : Nano Banana 3 a un plafond quotidien de générations ; prévoir la production sur plusieurs jours.
