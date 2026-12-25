# Illustrations — Stades 0-6 (#42) et 6-36 (#43)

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

`nourrir.0-6` et `naissance` ont été régénérées avec le gabarit renforcé.

### Scènes publiées

Le texte de `<scène>` pour chaque Case publiée :

Les scènes sans le Bébé (`grandJour`) ou régénérées après revue (`colisDeMamie.0-6`, `accueil`, `evenement.photoDeFamille.0-6`) précisent qui ne doit pas apparaître : le gabarit seul laissait des adultes dans le coin de la bulle ou de face.

| Clé | Scène |
| --- | --- |
| `calin.0-6` | in the soft lamplight of a cosy living room, the tiny baby snuggles blissfully against a parent's shoulder, cheek squashed against it, eyes closed with a content little smile; only the parent's shoulder, arm and hand holding the baby are visible. |
| `calin.0-6.grognon` | in the living room, the grumpy baby, face scrunched up in a comic wail with a few cartoon tears, is gently rocked against a parent's shoulder by the parent's arm and hand. |
| `changer.0-6` | in a bright nursery, the baby lies on its back on a changing table, kicking its legs happily and grinning up at a colourful mobile hanging above; a fresh nappy and a packet of wipes beside it; a parent's hands fasten the bodysuit snaps. |
| `changer.0-6.grognon` | in the nursery, the baby lies on the changing table crying its heart out, eyes squeezed shut, fists clenched, legs kicking; a parent's hands hold a clean nappy. |
| `nourrir.0-6` | in a warm family kitchen, the baby sits in a wooden high chair, contentedly drinking a baby bottle held with both little hands, eyes half-closed with pleasure; soft morning light through the window. |
| `nourrir.0-6.grognon` | in the family kitchen, the baby sits in a wooden high chair, red-faced with comic indignation, wailing for its bottle with little fists in the air, while a parent's hand hurries in with the bottle. |
| `histoire.0-6` | on the living-room sofa, nestled in the crook of a parent's arm, the baby stares, fascinated and wide-eyed, at a high-contrast black-and-white picture book (simple shapes, no letters) held open in front of it by the parent's hand. |
| `jouer.0-6` | the baby lies on its back on a colourful play mat under a wooden baby-gym arch, reaching up with both hands towards dangling soft toys, delighted. |
| `bain.0-6` | in a bright bathroom, the baby floats contentedly in a small baby bathtub, a parent's hand gently supporting the back of its neck; warm water and soap foam cover the baby up to the chest; a rubber duck floats nearby and a towel hangs on the side. |
| `balade.printemps.0-6` | a spring walk in the park: the baby lies in its pram under blossoming cherry trees, looking up in wonder at pink petals drifting down; a parent's hand rests on the pram handle. |
| `balade.ete.0-6` | a summer walk: the baby lies in its pram in the sunshine, in the cool shade of a big linden tree, the pram canopy half open, the baby relaxed and smiling; a parent's hand on the pram handle. |
| `balade.automne.0-6` | an autumn walk in the park: the baby, wearing a soft knitted cardigan over its bodysuit, lies in its pram among russet and golden fallen leaves, watching a leaf twirl down; a parent's hand on the pram handle. |
| `balade.hiver.0-6` | a winter walk: the baby, bundled up in a puffy snowsuit and a knitted bonnet with only its rosy face showing, lies snug in its pram on a snowy street, snowflakes falling; a parent's gloved hand on the pram handle. |
| `sieste.0-6` | midday nap: the baby sleeps peacefully on its back in a wooden crib, little fists curled up near its face, in a softly darkened nursery with sunlight glowing through closed curtains. |
| `coucher.0-6` | bedtime at night: the baby, in a cosy sleeping bag (baby sleep sack) over its bodysuit, drifts off to sleep in its cradle, eyelids heavy, under the warm glow of a small night-light. |
| `coucher.0-6.grognon` | bedtime at night: the exhausted baby, in a cosy sleeping bag over its bodysuit, has a last comic wail in its cradle, cartoon tears, before giving in to sleep; warm glow of a small night-light. |
| `evenement.coucheSale.0-6` | on a changing table in a bright nursery, the baby lies on its back pulling a hilarious disgusted grimace (scrunched nose, squinting eyes, tongue out) next to an open, very full nappy; a parent's hands hover holding wipes; the bodysuit is unsnapped and pulled up to the tummy. |
| `evenement.rotRate.0-6` | resting on a parent's shoulder (the parent seen from behind), the baby looks sheepish and surprised, having just spit up a little milk onto the muslin cloth draped over the shoulder. |
| `evenement.pleursDuSoir.0-6` | at dusk, an orange sky through the window, the baby has a big comic wail with cartoon tears in the arms of a parent who rocks it while pacing the living room (parent's arms and torso only). |
| `evenement.doudouPerdu.0-6` | the baby wails in its cradle, little hands searching the empty mattress; its soft cuddly toy has fallen onto the floor beside the cradle, out of reach. |
| `evenement.reveilNocturne.0-6` | in the middle of the night, the baby wails in its cradle under a dim night-light, moonlight through the window, deep blue night tones. |
| `evenement.goutteTout.0-6` | sitting in a baby bouncer chair, the baby sucks its whole fist with great concentration, eyes crossed with application, drool on the chin. |
| `evenement.eclabousse.0-6` | in a small baby bathtub, the baby slaps the water with both hands, laughing, drops flying everywhere and splashing a parent's sleeve; warm water and soap foam cover the baby up to the chest. |
| `evenement.observeUnOiseau.0-6` | held in a parent's arms near a window, the baby stares wide-eyed and fascinated at a little bird perched on the windowsill outside. |
| `evenement.chanteToutSeul.0-6` | sitting in its bouncer chair in the living room, the baby coos happily with its mouth in a round O, eyes bright, little hands waving. |
| `evenement.danse.0-6` | lying on a play mat, the baby wiggles its arms and legs joyfully to the music playing from a small radio nearby. |
| `evenement.visiteDeMamie.0-6` | on the living-room sofa, the baby rests in the arms of Mamie, a cheerful plump grandmother with grey hair in a bun, round glasses and a cardigan, who beams down at it. |
| `evenement.photoDeFamille.0-6` | a family photo on the living-room sofa, seen from just behind a camera on a tripod in the foreground: the baby sits on an adult's lap in the middle of the sofa, looking straight at the camera wide-eyed. The adults squeezed around the baby are cropped by the top edge of the panel at chest height: we only see their torsos, arms and hands holding the baby. No adult head and no adult face is visible anywhere in the panel. (Puis, dans la même conversation : « Redraw the same panel … with a much tighter close-up framing … the adults' shoulders are outside the frame, so no adult neck, head or face can appear », la première version montrant des adultes sans tête.) |
| `naissance` | in a calm maternity room at dawn, the newborn baby (a few days old, slightly smaller, same face and wispy hair), swaddled snugly in a soft blanket with only the face and one tiny hand out, sleeps peacefully in a clear hospital bassinet next to the bed; a parent's hands rest on the edge of the bassinet; flowers and a balloon by the window. Since the baby is swaddled, the bodysuit is not visible. |
| `trousseau` | in the nursery, Mamie, a cheerful plump grandmother with grey hair in a bun, round glasses and a cardigan, arms loaded with gift parcels and bags (a pack of nappies, a cuddly toy, a little blanket), leans over the baby lying in its cradle; the baby looks up at her curiously. |
| `accueil` | in the nursery, the baby lies in its cradle looking up with wide eyes at an older sibling, a small child of about 3 seen from behind, wearing a hooded sweatshirt with the hood up, who leans over the cradle on tiptoe to gently look at the baby. Only these two children are in the picture: no adult at all, no adult legs, no hands of adults. |
| `finDuPremierCoucher` | at night in the nursery, the baby sleeps for the first time at home in its cradle, the night-light glowing beside it, moonlight through the window, a peaceful mood. |
| `premiereFois.premierSourire` | in its cradle, the baby gives its very first smile, a radiant gummy smile up at the viewer, a parent's hands resting on the cradle rim. |
| `premiereFois.premierRire` | lying on a play mat, the baby bursts out laughing, head thrown back, gummy mouth wide open, while a parent's hand tickles its tummy. |
| `premiereFois.attrapeUnObjet` | lying on a play mat, the baby closes its little hand around a colourful wooden rattle for the first time, staring at it with intense astonishment. |
| `colisDeMamie.0-6` | in the hallway, the baby sits in its bouncer chair on the right half of the panel, looking curiously at a big cardboard parcel from Mamie set down by the open front door on the LEFT side of the panel, a ribbon on top; no writing on the parcel. Nobody else is in the picture: no adult, no hands, nobody in the doorway, which is empty. |

### Scène sans le Bébé : `grandJour`

Le gabarit impose le Bébé : avec lui, le modèle a dessiné un bébé dans un siège auto, alors que la scène précède la Naissance (« no people » dans le texte de la scène n'a pas suffi). La scène a été générée seule, sans la fiche jointe, avec ce prompt (format 16:9, fond « Opaque », recherche Google désactivée). Elle n'a pas de masques : ils sont noirs.

> Draw ONE single comic panel in wide landscape 16:9 format, filling the whole image. Style: Franco-Belgian humorous comic album art, semi-realistic. Inking: crisp, bold, solid black ink contour lines with strong line-weight variation on every object, visible black hatching in the shadows; flat colours with soft cel shading; no watercolour washes, no pencil or sketchy lines, no blurry painterly background. Warm cosy palette. Absolutely no text anywhere: no letters, no speech balloons, no captions, no signature, no panel border. Leave the top-right corner of the panel calm and empty (plain wall) for a speech balloon added later. Scene: early morning in the front hall of a cosy family home, the day a baby is about to be born. A packed maternity bag waits by the front door, next to an empty wooden cradle with a neatly folded baby blanket inside. Soft dawn light through the glass of the door. This is an empty still life: there are NO people at all in the picture, no baby, no child, no adult, no hands, no car seat.

### Masques

> Now make 4 flat black and white segmentation masks of the panel you just drew, as 4 separate images, each exactly the same size, framing and alignment as the panel, so that they line up pixel-perfectly when laid over it. Pure white (#FFFFFF) on the selected area, pure black (#000000) everywhere else, no grey, no outlines, no shading, no text. The masks concern ONLY THE BABY: anything belonging to adults (their hands, arms, skin, hair, clothes) stays black. Image 1, SKIN: white only on the baby's visible skin (face, ears, neck, arms, hands, legs, feet), not the eyes, not the hair, not the clothes. Image 2, HAIR: white only on the baby's hair. Image 3, OUTFIT: white only on the baby's bodysuit or clothes it wears (not the blanket, not the furniture). Image 4, EYES: white only on the two small coloured irises inside the baby's eyes (black if the eyes are closed).

Quand les yeux sont fermés, le modèle ne livre souvent que 3 masques : le masque des yeux est alors une image noire.
Chaque jeu de masques est contrôlé en superposition teintée sur la scène (script de travail).
Retouches :
- `trousseau` et `accueil` : le modèle n'a pas livré le masque des yeux ; il a été tiré de la scène, par la teinte bleue des iris autour de la tête, pupilles comprises, en ne gardant que les deux plus grandes zones.
- `accueil` : le prompt des masques précise que l'aîné reste en noir (le prompt habituel ne parle que des adultes).
- `coucher.0-6` : la main et l'avant-bras du Bébé, sous la main du parent, manquaient au masque de peau ; ils y ont été ajoutés par remplissage depuis la main, borné par l'encrage.
- `naissance` (première version) : le col du body était dans le masque de peau. La version régénérée montre le Bébé entièrement emmailloté, sans body visible.

## Vérification dans le jeu

Chaque scène publiée est contrôlée recolorée avec une peau claire et une peau très foncée (mosaïque de toutes les scènes, recoloration simulée), et dans le jeu par captures Playwright. L'e2e `e2e/cases.spec.ts` vérifie qu'une scène est bien repeinte.

## Publication

- Scènes : `public/scenes/<clé>/scene.webp` (900 × 900, 900 × 1200 ou 1600 × 900 selon le format), WebP qualité 82.
- Masques : `peau`, `cheveux`, `tenue`, `yeux` en WebP qualité 90, à la taille exacte de la scène. Un masque absent devient une image noire.
- Les bandes de cadre que le modèle dessine parfois au bord sont effacées des masques. Quand le cadre est dessiné dans la scène elle-même (`changer.0-6`, `nourrir.0-6`, `evenement.chanteToutSeul.0-6`, `colisDeMamie.0-6`…), la scène et ses masques sont rognés ensemble à l'intérieur du cadre, au rapport du format.
- Chaque clé publiée est ajoutée à `SCENES_PRODUITES` (`src/ui/cases/manifeste.ts`).

## Peaux foncées en scène

La recoloration étire la luminance de chaque masque sur la rampe de la palette. Sur les scènes produites, 50 à 70 % des pixels de peau tombent dans le dernier quart de la rampe : avec le blanc des calques comme dernier ton, les peaux `foncee` et `tres-foncee` sortaient grisâtres et marbrées. En scène, ce dernier ton est remplacé par un reflet de la couleur de la peau (`paletteDePeauEnScene`, `src/ui/apparence/palettes.ts`). Les calques gardent le blanc, qui peint la couche.

## Pièges de Google AI Studio

- Les réglages reviennent par défaut à chaque nouvelle conversation (recherche Google réactivée, format et fond sur Auto) : les revérifier.
- Une longue conversation finit par dessiner un masque à la place d'une scène : une conversation par scène, fiche jointe à chaque fois.
- Le modèle intercale parfois une copie en niveaux de gris de la scène avant les masques, ou saute le masque des yeux : trier les sorties sur leur contenu (images quasi binaires), pas sur leur ordre.
- Le bain : le Bébé garde son body, pour éviter les refus de contenu.
- Quota : Nano Banana 3 a un plafond quotidien de générations ; prévoir la production sur plusieurs jours.

## Stades 6-36 (#43)

Même modèle, mêmes réglages et même déroulé que le Stade 0-6, à partir du 23 décembre 2026. Ce qui change est décrit ici.

### Avancement

| Stade | Fiche | Calques | Scènes publiées |
| --- | --- | --- | --- |
| 6-12 | faite | 6 expressions | 37 sur 37 |
| 12-18 | faite | 6 expressions | 13 sur 38 |
| 18-36 | à faire | à faire | 0 sur 40 |

`balade.hiver.12-18` est dessinée, ses masques restent à demander. Les clés publiées sont dans `SCENES_PRODUITES` ; toutes les autres clés du fichier de textes restent à produire.

### Budget

Génération dans Google AI Studio avec l'abonnement Google AI Pro, sans clé API : pas de facturation à l'image. La limite est le plafond quotidien du modèle, atteint le 23 décembre après une fiche, les calques d'un Stade et 14 scènes, le 24 décembre après 21 scènes, puis le 25 décembre après une fiche, les calques d'un Stade et 19 scènes. Il reste 65 scènes, une fiche et les calques d'un Stade : environ quatre jours.

### Fiche 6-12

Entrée : `fiche-0-6.jpg`. Format auto, 2K. Sortie : [`illustrations/fiche-6-12.jpg`](illustrations/fiche-6-12.jpg), du premier coup.

> The attached image is the character model sheet of our baby at about 3 months old. Derive from it a new character model sheet of the SAME child a little older, about 9 months old, for a cosy humorous family comic. Keep exactly the same drawing style and inking: Franco-Belgian humorous comic album art, semi-realistic, believable infant proportions (big head, chubby limbs), clean confident black ink outlines with strong varying line weight, a little hatching in the shadows, flat colours with soft cel shading, very expressive acting faces. Keep the same face, the same blue eyes, eye shape, nose, skin tone and hair colour. The baby must be gender-neutral, identical whether girl or boy: short soft hair, slightly thicker than before, with the same small tuft on top, no pigtails, no hair ties, no bows, no jewellery. Outfit: a plain long-sleeved one-piece cotton romper with long legs down to the ankles and a few snap buttons, in the same single plain mustard yellow, no pattern, no print, bare feet. Layout: plain white background; on the left four full-body views of the baby: sitting upright unaided facing front, three-quarter view sitting, crawling on all fours seen from the side, and standing while holding on to a low plain stool; on the right a grid of six head close-ups with labels: happy, laughing, crying, sleeping, sulking, surprised. No other text.

### Fiche 12-18

Entrée : `fiche-6-12.jpg`. Format et fond auto, 2K. Sortie : [`illustrations/fiche-12-18.jpg`](illustrations/fiche-12-18.jpg), du premier coup.

> The attached image is the character model sheet of our baby at about 9 months old. Derive from it a new character model sheet of the SAME child a little older, about 15 months old, a toddler who has just learned to walk, for a cosy humorous family comic. Keep exactly the same drawing style and inking: Franco-Belgian humorous comic album art, semi-realistic, believable toddler proportions (big head, chubby limbs, slightly longer legs than before), clean confident black ink outlines with strong varying line weight, a little hatching in the shadows, flat colours with soft cel shading, very expressive acting faces. Keep the same face, the same blue eyes, eye shape, nose, skin tone and hair colour. The baby must be gender-neutral, identical whether girl or boy: short tousled hair, a little thicker than before, no pigtails, no hair ties, no bows, no jewellery. Outfit: a plain long-sleeved cotton sweatshirt and long soft trousers, both in the same single plain mustard yellow, no pattern, no print, bare feet. Layout: plain white background; on the left four full-body views of the toddler: standing facing front, three-quarter view standing, walking with wobbly steps seen from the side, and sitting on the floor facing front; on the right a grid of six head close-ups with labels: happy, laughing, crying, sleeping, sulking, surprised. No other text.

### Calques : découpés dans une seule image

La demande de 4 calques séparés, utilisée pour le Stade 0-6, a donné des yeux décalés et des manches qui couvraient les mains. Méthode retenue, dans la conversation de la fiche :

1. Le Bébé entier, habillé, en une seule image grise à fond transparent.

   > Draw ONE single square image with a transparent background: the complete baby from the sheet, in one piece, sitting upright, front view, facing the viewer, centred, whole body visible with a small margin, both hands resting on its knees and clearly visible in front of the sleeves, bare feet visible, wearing the long-sleeved, long-legged romper. Expression: happy (calm smile, eyes open). Neutral greys only, no colour at all: black ink outlines with bold varying line weight and a little hatching exactly like the sheet, skin in light grey, romper in mid grey, hair in mid grey with lighter highlights, eyes with white sclera, grey iris and black pupil. No shadow on the ground, no background.
2. Trois masques noir et blanc de cette image : tenue, cheveux, yeux entiers (fond « Opaque »).
3. Une image grise par expression, en ne changeant que le visage, puis un masque des yeux pour `boude` et `surpris`.

Le calque `corps` est l'image entière ; `tenue`, `cheveux` et `visage` en sont découpés. Ils sont donc alignés par construction. Les 5 expressions se sont superposées à la première sans décalage. Pour `boude`, le modèle n'a masqué que le blanc des yeux : chaque œil a été comblé jusqu'à son contour, iris et pupille compris.

Pour le Stade 12-18, même méthode avec le Bébé debout, de face, les bras un peu écartés du corps ; « sweatshirt and trousers » remplace « romper » dans les prompts.

### Gabarit des scènes

`<allure>` dépend du Stade :

- **6-12** : about 9 months old: same face, same short soft hair with a small tuft on top, same plain long-sleeved, long-legged one-piece romper in the same plain mustard yellow, bare feet
- **12-18** : about 15 months old: same face, same short tousled hair, same plain long-sleeved sweatshirt and long soft trousers in the same plain mustard yellow
- **18-36** : about 2 and a half years old: same face, same short tousled hair, same plain mustard yellow dungarees over the same long-sleeved yellow T-shirt

> Using the attached character model sheet as the strict reference for the baby, draw ONE new single comic panel in `<format>` format, filling the whole image. The baby is exactly the baby of the model sheet, `<allure>`, same skin tone, same blue eyes; gender-neutral. Style, identical for every panel of this album: Franco-Belgian humorous comic album art, semi-realistic. Inking exactly like the model sheet: crisp, bold, solid black ink contour lines with strong line-weight variation on every figure and object, visible black hatching in the shadows; flat colours with soft cel shading; no watercolour washes, no pencil or sketchy lines, no blurry painterly background. Warm cosy palette. Absolutely no text anywhere: no letters, no numbers, no speech balloons, no captions, no sound effects, no signature. Full bleed: the drawing runs right up to all four edges of the image, with no frame line, no panel border and no white margin. Leave the top-right corner of the panel calm and empty (plain wall, sky or soft shadow) for a speech balloon added later. The baby is the clear subject, large in the frame, face readable. Adults appear only partly (hands, arms, shoulder, torso) or from behind, so the baby stays the focus. Scene: `<scène>`

Le texte de `<scène>` de chaque Case, publiée ou à produire : [`illustrations/scenes-6-36.tsv`](illustrations/scenes-6-36.tsv) (clé, texte). Le Bébé y reste toujours habillé, y compris au bain, au change et sur le pot. `calin.6-12` a été générée avant l'ajout de la phrase « Full bleed ».

Les Premières fois prennent la fiche du Stade où elles arrivent au plus tôt : de `premiereDent` à `premierMot`, 6-12 ; de `premiersPas` à `mangeSeul`, 12-18 ; les suivantes, 18-36. `anniversaire.1` prend la fiche 12-18 ; `anniversaire.2` et `rentree`, la fiche 18-36.

### Masques

> Now make 4 flat black and white segmentation masks of the panel you just drew, as 4 separate images, each exactly the same size, framing and alignment as the panel, so that they line up pixel-perfectly when laid over it. Pure white (#FFFFFF) on the selected area, pure black (#000000) everywhere else, no grey, no outlines, no shading, no text, no frame. The masks concern ONLY THE BABY: anything belonging to other people (their hands, arms, skin, hair, clothes), to animals or to toys stays black. Image 1, SKIN: white only on the baby's visible skin (face, ears, neck, arms, hands, legs, feet), not the eyes, not the hair, not the clothes. Image 2, HAIR: white only on the baby's hair. Image 3, OUTFIT: white only on the clothes the baby wears (not the blanket, not the furniture). Image 4, EYES: white only on the two small coloured irises inside the baby's eyes (black if the eyes are closed). Always deliver all 4 images, in this order.

Retouches, sur toutes les scènes publiées :
- Le blanc de l'œil, souvent compris dans le masque de peau, en est retiré : il fonçait avec la peau.
- `premiereFois.quatrePattes` : masque des yeux non livré, tiré de la scène par la teinte bleue des iris.
- `jouer.6-12` : cadre dessiné incomplet, rogné à la main (4 % de chaque côté).
- `evenement.goutteTout.6-12` : masque des yeux inutilisable, tiré lui aussi de la teinte bleue des iris.
- `evenement.premierFlocon.6-12` : les cheveux sous le bonnet étaient aussi dans le masque de la tenue ; ils en sont retirés.
- `evenement.pureePartout.6-12` : la purée est retirée des masques de peau et de tenue pour rester orange.
- `nourrir.12-18` : même retouche pour la purée ; le bavoir est retiré du masque de la tenue et reste blanc.

### Vérification

Les scènes publiées sont toutes contrôlées en superposition teintée et recolorées avec une peau très foncée, puis dans le jeu avec un Bébé de l'âge du Stade (les cinq dernières scènes 6-12 : avec un Bébé de 15 mois), peau claire et peau très foncée. Pour tout voir d'un coup : exporter une partie, remplacer `partie.journee.journal` par une Case par clé de scène, puis réimporter le fichier. Les calques ont été vus dans le jeu avec les deux mêmes peaux.

### Piège de plus

La page AI Studio doit rester visible à l'écran : dans une fenêtre masquée, Chrome ralentit les minuteries et n'affiche plus les images, et la file se bloque.
