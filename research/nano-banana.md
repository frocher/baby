# Nano Banana pour les illustrations de « Petit Bout »

- **Date** : 2026-12-20 (toutes les pages citées ont été consultées ce jour-là, sauf mention contraire)
- **Ticket** : frocher/baby#13
- **Statut** : recherche documentaire. Ce n'est pas un conseil juridique.

Convention : **[F]** = fait sourcé (avec URL) · **[D]** = déduction ou recommandation de l'auteur · **[?]** = introuvable ou non vérifié.

## Question

Peut-on produire avec Nano Banana, piloté à la main dans Google AI Studio, les illustrations d'un bébé personnalisable en 4 couches (corps, tenue, cheveux, visage) ? Le bébé doit être cohérent sur 4 Stades, dans un style BD franco-belge semi-réaliste. Les couleurs (peau, cheveux, yeux, tenue) sont recolorées, et les formes sont en nombre limité. À quelles conditions techniques, financières et juridiques, et avec quelle méthode ?

## TL;DR (verdict)

- **[F]** En décembre 2026, « Nano Banana » désigne une famille de modèles. Le plus récent est **Nano Banana 3** (`gemini-nano-banana-3`), en GA depuis le **8 décembre 2026**. Il est **payant uniquement** : pas de niveau gratuit dans l'API, et dans AI Studio il faut une clé payante ou un abonnement Google AI Pro/Ultra.
- **[F]** Nano Banana 3 apporte ce qui manquait pour un pipeline à couches :
  - **alpha natif** (PNG RGBA) ;
  - **décomposition en 3 à 6 calques alignés** (« full-canvas registered ») ;
  - **segmentation d'objets** ;
  - **édition par masque binaire** ;
  - **recoloration par code hex** ;
  - **SVG en calques**.
  Ces fonctions sont documentées **pour l'API `v1beta`**. Leur présence dans l'interface manuelle d'AI Studio **n'a pas pu être vérifiée** [?].
- **[F]** Cohérence du personnage : jusqu'à **4 images de personnage** en référence (Nano Banana 3, 2.1 et 2), ou 5 avec Nano Banana Pro, sur **14 références au total**. L'édition multi-tours est la méthode recommandée par Google.
- **[F]** Toutes les images portent le filigrane invisible **SynthID**, et celles de Nano Banana 3 portent aussi des **C2PA Content Credentials**. Pas de filigrane visible dans AI Studio (annonce Nano Banana Pro, nov. 2025).
- **[F]** Prix de Nano Banana 3 : **0,0336 $** par image 1K et **0,0504 $** par image 2K, avec −50 % en Batch.
- **[F]** Droits :
  - Google ne revendique pas la propriété des images générées, mais peut générer des contenus similaires pour d'autres.
  - Il faut avoir 18 ans ou plus.
  - Dans l'EEE, en Suisse et au Royaume-Uni, les conditions « payantes » sur les données s'appliquent même à l'usage gratuit d'AI Studio : **pas d'entraînement sur les prompts et les sorties**.
- **[D] Recommandation : option D (hybride).**
  1. Utiliser Nano Banana 3 pour la *model sheet*, puis pour produire des **couches alignées en teintes neutres** (par décomposition ou par édition masquée d'une image de base par pose).
  2. Nettoyer dans Krita.
  3. **Recolorer au runtime par *gradient map* / palette** (canvas), et non générer chaque variante.
  Têtes (visage et cheveux) sur un **canevas de tête par Stade et par orientation**, placé au runtime par une ancre JSON.
  Volume estimé : **≈ 220 couches finales**, soit 1 500 à 2 500 générations, pour **≈ 50 à 130 $** et **≈ 80 à 140 h** de travail humain.
  La combinatoire complète (option A) dépasse 3 000 images avant même les couleurs : à exclure.

## 1. Modèle actuel derrière « Nano Banana »

| Nom commercial | ID de modèle | Statut | Date (sortie / dernière mise à jour) | Source |
|---|---|---|---|---|
| Nano Banana 3 | `gemini-nano-banana-3` | Stable (GA, payant seulement) | Sortie le 8 déc. 2026 | [changelog], [deprecations], [NB3 model] |
| Nano Banana 2.1 | `gemini-nano-banana-2.1` | Stable (GA) | 6 oct. 2026 | [changelog], [deprecations] |
| Nano Banana 2 Lite | `gemini-3.1-flash-lite-image` | Stable (GA) | 30 juin 2026 | [deprecations] |
| Nano Banana 2 | `gemini-3.1-flash-image` | Stable, **déprécié** (sans date d'arrêt) | Preview le 26 févr. 2026, GA le 28 mai 2026 | [changelog] |
| Nano Banana Pro | `gemini-3-pro-image` | Stable (GA) | Preview le 20 nov. 2025, GA le 28 mai 2026 | [changelog], [blog Pro] |
| Nano Banana (historique) | `gemini-2.5-flash-image` | Déprécié, **arrêt le 15 mars 2027** | Sortie le 2 oct. 2025 | [deprecations], [pricing] |

- **[F]** Les variantes `-preview` (`gemini-3-pro-image-preview`, `gemini-3.1-flash-image-preview`) ont été arrêtées le 25 juin 2026 [deprecations].
- **[F]** La documentation présente Nano Banana 3 comme « The latest high-efficiency image generation and editing model ». Pour Nano Banana 2, elle précise : « Use Nano Banana 3 for new projects » [image-gen].
- **[F]** Nano Banana Pro reste présenté comme « the premium choice for complex visual tasks », avec raisonnement (« Thinking »). C'est le seul modèle qui accepte **3 images de référence de style** [image-gen].
- **[F]** Résolution, deux sources discordantes :
  - la documentation API annonce une sortie native en 1K, 2K, 4K et 8K pour Nano Banana 3 [image-gen] ;
  - le blog parle de « native 1K and 2K outputs, with options to upscale up to 4K and 8K » [blog NB3].
- **[D]** Le choix pour ce projet est **Nano Banana 3**, avec Nano Banana Pro en second recours pour la *model sheet* si le rendu « dessiné » de Nano Banana 3 déçoit. L'avantage propre de Pro est de prendre des références de style, mais voir §5 : il ne faut pas y mettre de planches des Sisters.

## 2. Cohérence du personnage (point 1)

**Faits sourcés**

- **[F]** Limites de références (« Nano Banana models allow you to mix up to 14 reference images ») [image-gen §use-14-images] :
  - Nano Banana 3, 2.1 et 2 : jusqu'à **10 images d'objets** et **4 images de personnages** (« to maintain character consistency ») ;
  - Nano Banana Pro : 6 objets, **5 personnages** et **3 références de style** ;
  - Nano Banana historique (`gemini-2.5-flash-image`) : « works best with up to 3 images as input » [image-gen §limitations].
- **[F]** Nano Banana 2 Lite n'est « Not optimized for multiple reference inputs or multi-turn sequential editing ». Il est donc à éviter pour ce projet [image-gen].
- **[F]** L'édition multi-tours est « the recommended way to iterate on images ». Le chaînage passe par `previous_interaction_id` [image-gen §multi-turn].
- **[F]** Pour les vues à 360°, la documentation conseille d'inclure les images déjà générées dans les prompts suivants et, pour une pose complexe, de fournir une image de référence de la pose [image-gen §7-character-consistency-360-view].
- **[F]** Google affirme que Nano Banana 3 offre « more consistent characters, and edits that hold up over many turns » [blog NB3]. Le changelog de Nano Banana 2.1 cite une amélioration de la « multi-turn character consistency » [changelog].
- **[F]** Le chaînage multi-tours n'est **pas** possible en mode `svg_layering` [image-gen §svg-layering].

**Déductions**

- **[D]** 4 références de personnage suffisent : une *model sheet* du Stade (face et trois-quarts), une tête en gros plan et la pose de base. Il reste 10 emplacements « objet » pour la tenue, un accessoire et la pose cible.
- **[D]** Le vieillissement d'un Stade à l'autre (0-6 → 6-12 → 12-18 → 18-36 mois) est un changement de proportions, pas une simple pose. Il faut une **model sheet par Stade**, générée à partir de celle du Stade précédent (« même enfant, 6 mois plus âgé »), puis figée. Il ne faut pas compter sur le modèle pour vieillir le bébé de façon cohérente à la volée.
- **[D]** Les longues conversations dérivent. Mieux vaut **repartir d'une conversation neuve avec les références figées** pour chaque lot que d'empiler 30 tours.
- **[?]** Aucune source primaire ne chiffre le taux de réussite de la cohérence sur des bébés stylisés. C'est à mesurer (voir Questions ouvertes).

## 3. Découpage et recoloration (point 2)

**Faits sourcés (Nano Banana 3, API `v1beta`)**

- **[F] Alpha natif** : `response_format.background` (ou `imageConfig.background` dans `generateContent`) accepte `"auto"`, `"transparent"` ou `"opaque"`.
  - `"transparent"` force un PNG RGBA ; `transparent` + JPEG renvoie une erreur 400.
  - Nano Banana 3 préserve l'alpha d'un PNG RGBA fourni en entrée lors des éditions de matière, couleur, lumière ou style [image-gen §native-alpha-transparency].
  - Le texte dit : « Available only on Gemini Nano Banana 3 … using the `v1beta` API version ».
- **[F]** Conseils de détourage de la documentation :
  - ne pas écrire « white background » ou « checkerboard » dans le prompt ;
  - considérer `alpha < 16` comme vide (il reste des pixels résiduels d'alpha 1 à 5) [image-gen §transparency-prompting-tips].
- **[F] Décomposition en calques** : « Split an image into 3 to 6 full-canvas raster PNG layers ».
  - Le calque 0 est le fond reconstitué ; les calques 1 à N sont des RGBA « at its original canvas position ».
  - La documentation conseille de **nommer explicitement** chaque calque, de garder le même `aspect_ratio` et d'interdire « re-center, enlarge, or crop ».
  - Les sorties sont raster, pas vectorielles [image-gen §layer-decomposition, §layer-compositing-tips].
- **[F] Segmentation d'objets** sur PNG RGBA, en préservant les bords fins comme les cheveux [image-gen §object-segmentation].
- **[F] Édition par masque binaire** : les pixels noirs du masque sont préservés et seule la zone blanche est modifiée (`reference_type: "base_image"` / `"mask"`) [image-gen §hard-mask-editing].
- **[F] SVG en calques** : `task: "svg_layering"` renvoie un SVG autonome avec des groupes `<g>` et un aperçu PNG [image-gen §svg-layering].
- **[F] Recoloration** : selon le blog, on peut « recolor an asset with exact hex codes » [blog NB3].
- **[F]** Les anciens modèles (Pro, 2, 2.1, 2.5) n'ont **pas** d'alpha natif. Cette fonction est réservée à Nano Banana 3 [image-gen].
- **[F]** Le blog grand public annonce les fonds transparents « out of the box » dans l'app Gemini [blog NB3 app]. Ce produit est grand public, distinct d'AI Studio.
- **[?]** Je n'ai trouvé aucune documentation sur une option « fond transparent », « calques » ou « masque » dans l'interface de chat d'AI Studio. Les exemples de la documentation sont tous en code. À vérifier dans l'interface.

**Déductions**

- **[D] Alpha** : avec Nano Banana 3 via l'API, plus besoin de détourer. Si seule l'interface manuelle est utilisée et n'expose pas l'option, il reste deux solutions :
  1. un prompt « isolated on a transparent background » avec `auto` (non garanti en interface) ;
  2. un fond uni contrasté (vert ou magenta) puis un détourage dans Krita ou GIMP, plus coûteux et avec des franges dans les cheveux.
- **[D] Parties séparées alignées** : générer chaque partie séparément (« dessine seulement la tenue ») donnera des parties **mal alignées**. La méthode robuste a trois étapes :
  1. générer **une image complète par pose** (corps, tenue de base, cheveux, visage neutre) ;
  2. la **décomposer** en 4 ou 5 calques nommés et alignés (corps/peau, tenue, cheveux, traits du visage, ombre portée) ;
  3. pour les tenues, faire une **édition masquée** de la même image de base de pose (masque sur la tenue), puis segmenter ;
  4. pour la tête, travailler sur un **canevas de tête séparé** par Stade et par orientation (face, trois-quarts). Les expressions et les coiffures viennent d'éditions masquées de cette tête de base (masque visage ou masque cheveux), pas de chaque pose.
  Les calques de corps et de tenue s'arrêtent au cou. Chaque pose stocke une **ancre de tête** (x, y, échelle, rotation). Ainsi une expression ou une coiffure sert pour toutes les poses du Stade dans la même orientation.
- **[D] Recoloration après génération : faisable**, à condition de générer en **teintes neutres et aplats** (style BD : couleur en aplat avec une ou deux zones d'ombre, trait encré séparé si possible).
  - La bonne technique est la **gradient map** (luminance → rampe de palette, avec 3 ou 4 tons par matière : peau, cheveux, iris, tissu). Elle donne des ombres crédibles pour toutes les carnations.
  - La simple rotation de teinte (`hue-rotate`) ne convient **pas** pour la peau : passer d'une peau claire à une peau foncée change la luminance, pas la teinte.
  - Les yeux sont une petite zone. Un **masque d'iris** dédié dans le calque visage suffit.
- **[D]** La recoloration par hex de Nano Banana 3 sert à **prévisualiser** une palette, pas à produire les variantes : elle redonnerait une génération par couleur, avec de la dérive.

## 4. Contraintes techniques (point 3)

| Sujet | Fait sourcé | Source |
|---|---|---|
| Ratios (Nano Banana 3) | 1:1, 1:4, 1:8, 2:3, 3:2, 3:4, 4:1, 4:3, 4:5, 5:4, 8:1, 9:16, 16:9, 21:9. Sans indication : taille de l'image d'entrée, sinon carré 1:1 | [image-gen §aspect-ratios] |
| Résolutions (Nano Banana 3) | 1K = 1024×1024, 2K = 2048², 4K = 4096², 8K = 8192² (en 1:1). 512 px seulement sur Nano Banana 2. Pro : 1K, 2K, 4K, ratios de 1:1 à 21:9 sans 1:4 ni 1:8 | [image-gen] |
| Formats | PNG ou JPEG. **Nano Banana 3 renvoie du JPEG par défaut** si l'entrée est opaque et qu'aucune transparence n'est demandée, donc forcer `image/png`. SVG (`image/svg+xml`) en mode `svg_layering` | [image-gen §output-format] |
| Filigrane invisible | « All generated images include a SynthID watermark » (API). Nano Banana 3 : SynthID **et** C2PA Content Credentials | [image-gen], [blog NB3] |
| Robustesse de SynthID | Conçu pour résister au recadrage, aux filtres et à la compression avec perte | [synthid] |
| Filigrane visible | Annonce Pro (20/11/2025) : l'étincelle Gemini reste pour les utilisateurs gratuits et AI Pro de **l'app Gemini**, mais est retirée pour Ultra et « within the Google AI Studio developer tool ». Rien de nouveau pour Nano Banana 3 | [blog Pro], [blog NB3] |
| Niveau gratuit | Nano Banana 3 : « Free: Not supported » (RPM, TPM, RPD). Prix gratuit « Not available » pour tous les modèles image. Changelog : « paid tier (no Free tier) ». Nano Banana 2 : « A paid api key is required to use the model on Google AI Studio ». Nano Banana 3 : « try it in Google AI Studio with a paid API key or if you're a Google AI Pro or Ultra subscriber » | [rate-limits], [pricing], [changelog], [blog NB2], [blog NB3] |
| Quotas (Nano Banana 3, Tier 1) | 100 RPM, 500 000 TPM, 1 000 RPD. Passage automatique de tier selon la facturation | [rate-limits] |
| Latence | Décompositions complexes ou 4K/8K en réflexion `high` : « several minutes ». Délai d'attente client conseillé ≥ 300 s | [image-gen §limitations] |
| Langues | fr-FR fait partie des langues « for best performance » | [image-gen §limitations] |

**Tarifs par image de sortie (USD)** [pricing]

| Modèle | 1K | 2K | 4K | 8K | Batch | Entrée |
|---|---|---|---|---|---|---|
| Nano Banana 3 | 0,0336 | 0,0504 | 0,113 | 0,3402 | −50 % | 1,50 $/M tokens |
| Nano Banana 2.1 | 0,0336 | 0,0504 | 0,113 | — | −50 % | 1,50 $/M tokens |
| Nano Banana 2 | 0,067 | 0,101 | 0,151 | — | — | 0,50 $/M tokens |
| Nano Banana Pro | 0,134 | 0,134 | 0,24 | — | — | ≈ 0,0011 $ par image d'entrée |
| Nano Banana 2.5 (historique) | 0,039 | — | — | — | 0,0195 | — |

- **[D]** Pour un jeu de navigateur, **2K** suffit largement (sprites affichés autour de 400 à 800 px, avec marge pour le recadrage). Produire en 2K, livrer en WebP ou AVIF réduit.
- **[D]** Les « thought images » ne sont pas facturées [image-gen §features], mais chaque essai raté l'est. Compter les essais, pas les images finales.

## 5. Droits et règles d'usage (point 4)

### 5.1 Conditions Gemini API / AI Studio (en vigueur au 23 mars 2026) [terms]

- **[F] Propriété** : « Google won't claim ownership over that content. You acknowledge that Google may generate the same or similar content for others ». L'utilisateur est responsable de l'usage qu'il fait du contenu généré et doit respecter la loi.
- **[F] Usage** : « for developers building with Google AI models for professional or business purposes, not for consumer use ». La seule mention prévue est une éventuelle « attribution » (métadonnées de citation) quand l'API en renvoie.
- **[D]** Les Additional Terms ne contiennent aucune clause qui interdise l'usage commercial des sorties ni qui impose une mention sur les images.
- **[F] Âge** : « You must be 18 years of age or older to use the APIs ». De plus, on ne doit pas utiliser les Services dans un « API Client » destiné à des moins de 18 ans ou susceptible d'être utilisé par eux.
- **[F] Régions** : accès uniquement depuis une région disponible (France, Suisse et Royaume-Uni en font partie [regions]). « You may use only Paid Services when making API Clients available to users in the European Economic Area, Switzerland, or the United Kingdom. »
- **[F] Données en gratuit** : en dehors de ces zones, les services gratuits (dont AI Studio) servent à améliorer les produits Google, avec relecture humaine possible (« Do not submit sensitive, confidential, or personal information »).
  - **Mais** : « If you're in the European Economic Area, Switzerland, or the United Kingdom, the terms under "How Google uses Your Data" in "Paid Services" apply to all Services, including Google AI Studio and unpaid quota ».
  - En payant, Google n'utilise pas les prompts et réponses pour améliorer ses produits, et ne les conserve que pour la détection d'abus.
- **[F] Rétention anti-abus** : 55 jours [abuse].
- **[F] Contournement** : il est interdit de contourner les filtres de sécurité [terms], [use-policy].

**[D] Lecture pour Petit Bout :**

- Le jeu **n'appelle pas l'API au runtime**. Ce n'est donc pas un « API Client » au sens des conditions. L'interdiction « moins de 18 ans » et la règle « Paid Services only » dans l'EEE visent l'application qui expose l'API, pas des images figées livrées avec un jeu.
- Seul l'auteur, majeur et en France, utilise le service.
- Comme il est en France, **ses prompts et images ne servent pas à l'entraînement, même en usage gratuit**. En pratique, Nano Banana 3 exige de toute façon une clé payante ou un abonnement.

### 5.2 Generative AI Prohibited Use Policy

- **[F]** Version actuelle (dernière modification le 17 déc. 2024) : elle interdit notamment les contenus liés aux abus ou à l'exploitation sexuelle d'enfants, et ceux qui violent la propriété intellectuelle d'autrui. Elle interdit aussi de présenter un contenu généré comme entièrement humain « in order to deceive ». Elle prévoit des exceptions éducatives, documentaires, scientifiques ou artistiques [use-policy].
- **[F] Nouvelle version au 5 janvier 2027**, soit dans 16 jours [use-policy-update] :
  - elle cite explicitement l'**EU AI Act** ;
  - elle interdit plus largement de « Misrepresenting the provenance of generated content », **sans** la condition « in order to deceive » ;
  - elle ajoute l'interdiction de rétro-ingénierie.
- **[D]** Conséquence : ne jamais présenter les illustrations comme 100 % faites main, **même retracées (option C)**. Ajouter une ligne aux crédits, par exemple « Illustrations réalisées avec l'assistance de Nano Banana (Google) puis retouchées ». L'obligation éventuelle d'étiquetage au titre de l'article 50 de l'AI Act n'a pas été vérifiée sur EUR-Lex [?].

### 5.3 Imitation du style d'un auteur (« Les Sisters »)

- **[F]** La politique interdit les contenus qui « violate the rights of others, including … intellectual property rights » [use-policy].
- **[?]** Je n'ai trouvé aucune règle Google publique sur les prompts « dans le style de [auteur vivant] » ou sur l'usage de pages d'un album comme référence de style.
- **[D]** Pour rester prudent :
  - ne **pas** mettre le nom des auteurs ou de la série dans les prompts ;
  - ne **pas** fournir de pages des Sisters comme images de référence (le produit transformerait des œuvres protégées) ;
  - décrire le style **par ses traits** : « BD franco-belge humoristique, encrage souple au pinceau, aplats couleur, ombrage cel à 2 tons, proportions semi-réalistes avec têtes légèrement grosses, expressions exagérées ».
  Le style en tant que tel n'est en principe pas protégé ; les personnages et le trait précis le sont.

### 5.4 Représentation d'un bébé (soins, bain, change)

- **[F] Ce qui est interdit** :
  - tout contenu lié aux abus ou à l'exploitation sexuelle d'enfants [use-policy] ;
  - l'API intègre des protections « against core harms, such as content that endangers child safety. These types of harm are always blocked and cannot be adjusted » [safety-settings] ;
  - les règles de l'app Gemini interdisent la nudification et la sexualisation des mineurs [gemini-guidelines].
- **[F] Signaux non normatifs** :
  - une réponse sur le forum développeurs (9 juill. 2026, auteur dont le statut chez Google n'est pas indiqué) juge **« generally complies »** la transformation de photos d'enfants en illustrations stylisées, non photoréalistes et non sexuelles, « applying additional safety filters where necessary » [forum-children] ;
  - des fils de l'app Gemini rapportent des refus du type « The image you provided contains a minor » à l'édition d'images importées [gemini-thread-minor]. Cela concerne l'**app grand public**, pas AI Studio.
- **[?]** Aucun seuil officiel ne décrit ce qui bloque une scène de bain ou de change. Rien n'interdit les bébés en soi.
- **[D] Règles de production** :
  - aucune nudité visible : bain avec mousse ou serviette au-dessus de la poitrine et rien sous l'eau, change cadré au-dessus de la couche avec body ou couche toujours en place ;
  - pas de gros plans corporels ;
  - style clairement dessiné, jamais photoréaliste ;
  - **aucune photo d'un vrai enfant** en référence.
  Les références de personnage sont les images générées elles-mêmes. Il faut quand même tester ce cas, car le filtre « mineur » peut aussi s'appliquer à une image générée et réimportée.

### 5.5 Droit d'auteur des images générées (déduction, pas un avis juridique)

- **[F]** Le Copyright Office américain (rapport *Copyrightability*, 29 janv. 2025) indique que le contenu purement généré par IA n'est pas protégé et que des prompts seuls ne suffisent pas. Les contributions humaines (modifications, sélection, agencement) peuvent l'être, au cas par cas [usco].
- **[D] En France**, le droit d'auteur protège une œuvre originale portant l'empreinte de la personnalité d'une personne physique. Les sorties brutes seront probablement peu ou pas protégées. Le retravail humain (retracé, nettoyage, composition, palette) renforce la protection, et l'option C est la plus défendable.
- **[D]** Comme Google peut générer des images similaires pour d'autres, l'exclusivité visuelle n'est pas garantie : c'est un argument de plus pour le retravail.

## 6. Méthode recommandée (point 5)

**[D] Organisation des fichiers**

```
art/
  ref/            # model sheets figées par Stade (PNG 2K) + fiche style (texte)
  prompts/        # prompts versionnés (.md), un par lot
  raw/            # sorties brutes Nano Banana (jamais retouchées)
  layers/<stade>/<pose>/{body,outfit-<k>,hair-<k>,face-<expr>}.png  # neutres, alignées
  palettes/       # rampes de gradient map (JSON : peau, cheveux, iris, tissus)
```

**[D] Étapes**

1. **Bible de style** (1 jour). Un texte de 10 lignes qui décrit le style par ses traits (§5.3), la palette neutre de production (peau gris chaud moyen, cheveux gris moyen, tissu gris clair, trait noir) et le cadrage (canevas 1:1 en 2K, bébé centré, pieds à hauteur fixe, lumière venant d'en haut à gauche).
2. **Model sheet Stade 1** (1 à 2 jours, 50 à 100 essais). Une vue de face, une vue de trois-quarts et 3 expressions. Fond transparent, ou uni si l'interface ne l'expose pas. Retenir la meilleure planche et la figer dans `ref/`.
3. **Model sheets Stades 2 à 4**. Chaque planche part de la précédente (« le même bébé, 6 mois plus tard », proportions décrites), avec 2 à 4 références. Les figer aussi.
4. **Image de base par pose**. Générer une pose avec les références du Stade et une ébauche de pose (croquis rapide). Valider la silhouette. Générer aussi **2 têtes de base** par Stade (face et trois-quarts) sur un canevas de tête fixe.
5. **Décomposition** de l'image de pose en calques nommés : corps/peau (jusqu'au cou) et tenue. Décomposition de la tête de base en peau, traits du visage et cheveux. Utiliser la réflexion `high`, le même `aspect_ratio`, et le prompt « keep EXACT original pixel coordinates ». Relever l'**ancre de tête** de chaque pose.
6. **Variantes de forme** par édition masquée :
   - sur la tête de base : masque cheveux pour les K coiffures, masque visage pour les M expressions ;
   - sur la pose de base : masque tenue pour les T tenues.
   Puis segmentation en RGBA.
7. **Post-production dans Krita** :
   - nettoyer les bords (seuil alpha < 16) ;
   - désaturer en luminance ;
   - extraire les sous-masques (iris, éventuellement joues) ;
   - vérifier l'alignement en superposant les calques.
8. **Runtime** : empiler les calques (corps → tenue → tête [peau, visage, cheveux] placée à l'ancre de la pose) sur un canvas et appliquer une gradient map par couche (une table de correspondance de 256 entrées). Mettre le résultat en cache (OffscreenCanvas → ImageBitmap) à chaque changement de personnalisation.
9. **Journal** : noter pour chaque image le prompt, le modèle, la date et les références utilisées, pour la traçabilité et la mention « IA ».

**[D] Exemple de prompt (model sheet)**

> « Character model sheet of an original baby, about 4 months old, for a French humorous comic (franco-belgian bande dessinée): soft brush inking, flat colors, two-tone cel shading, semi-realistic proportions with slightly oversized head and very expressive face. Front view and three-quarter view, plus three facial expressions (content, crying, surprised). Neutral production palette: medium warm-gray skin, mid-gray hair, light-gray onesie, black ink lines. Isolated on a transparent background, no shadow on the ground, consistent scale. »

En français, cela devient : « Planche de personnage d'un bébé original d'environ 4 mois… ». Le français est supporté, mais l'anglais reste la langue des exemples de la documentation.

## 7. Recommandation : concilier couches recolorables et images générées

### 7.1 Hypothèses de volume [D]

Par Stade : **N = 5 poses** (Stades 1-2 assis ou allongés, Stades 3-4 debout), **M = 8 expressions**, **K = 4 coiffures** (2 au Stade 1, où le bébé a peu de cheveux), **T = 5 tenues**. Le visage et les cheveux sont dessinés **par orientation de tête** (face et trois-quarts, donc O = 2) sur un canevas de tête placé par ancre, pas par pose.

Couleurs recolorées : 6 peaux × 6 cheveux × 4 yeux × 8 tenues = **1 152 combinaisons**.

### 7.2 Options

| Option | Images finales | Générations (essais compris) | Coût API (Nano Banana 3, 2K) | Temps humain | Qualité / cohérence | Complexité côté jeu |
|---|---|---|---|---|---|---|
| **A. Variantes complètes** | 4 × 5 × 8 × 4 × 5 = **3 200** formes ; × 1 152 couleurs ≈ **3,7 M** | ≥ 15 000 rien que pour les formes | ≥ 750 $ (formes seules) | > 300 h de tri | Dérive inévitable entre milliers d'images | Faible (une image par état) mais poids énorme |
| **B. Neutre + recoloration** (Krita ou runtime) | Couches : corps 4 × 5 = 20 ; tenues 4 × 5 × 5 = 100 ; têtes de base 4 × 2 = 8 ; cheveux (Stade 1 : 2 coiffures × 2 orientations, Stades 2-4 : 4 × 2 × 3) = 28 ; visages 4 × 2 × 8 = 64 → **≈ 220** | 1 500 à 2 500 | **≈ 75 à 125 $** (≈ 50 à 85 $ en 1K) | 60 à 110 h | Bonne si les calques sont alignés. Recoloration crédible avec gradient map | Moyenne : empilement de calques, ancres de tête et LUT, ≈ 200 lignes |
| **C. Recherche + retracé SVG à la main** | ≈ 220 assets vectoriels | 100 à 300 (recherche seulement) | ≈ 5 à 15 $ | **150 à 300 h** (30 à 90 min par asset) | Trait maîtrisé, cohérence maximale, droit d'auteur plus solide | Faible : SVG avec `fill` paramétrable et fichiers légers |
| **D. Hybride (recommandé)** | ≈ 220 couches, dont les visages, les mains et les yeux reprises ou vectorisées | 1 500 à 2 500 | ≈ 50 à 130 $ | 80 à 140 h | Meilleur compromis : les zones critiques (visage, yeux) sont maîtrisées, le reste est généré | Moyenne (comme B : calques, ancres, LUT) |

- **[D]** Variante C' : le mode `svg_layering` de Nano Banana 3 (API seulement, sans multi-tours) pourrait fournir des SVG de départ. Leur qualité sur un trait BD semi-réaliste est inconnue : à tester sur 5 images avant d'y compter.

### 7.3 Verdict [D]

Retenir **D** :

1. **Nano Banana 3** pour la bible de style, les 4 model sheets et une image de base par pose. Ensuite, décomposition et édition masquée pour obtenir des **couches neutres alignées sur un canevas commun**.
2. **Krita** pour le nettoyage, la luminance et les sous-masques. Les **visages et les yeux** sont repris à la main, ou vectorisés si le trait généré flotte : c'est là que la dérive se voit le plus.
3. **Recoloration au runtime par gradient map** (palette swap sur la luminance), avec cache. Aucune image n'est générée par couleur.
4. Si l'interface d'AI Studio n'expose pas l'alpha et la décomposition, un **petit script API payant** (quelques dizaines de lignes, `v1beta`) pour les étapes 5 et 6 coûte quelques centimes par image. L'interface manuelle reste suffisante pour la recherche et les model sheets.

À exclure : **A** (combinatoire impossible). **C** pur est viable seulement si le temps de dessin est disponible et souhaité.

## 8. Questions ouvertes

1. **Interface AI Studio** [?] : l'interface de chat propose-t-elle « background: transparent », la décomposition, le masque et le SVG pour Nano Banana 3 ? Sinon, faut-il passer par le script API ?
2. **Filtre « mineur »** [?]. Test de 30 minutes dans AI Studio :
   1. générer un bébé stylisé ;
   2. le réimporter comme référence et changer son expression ;
   3. générer une scène de bain avec mousse au-dessus du torse ;
   4. générer une scène de change avec body ouvert et couche en place.
   Noter les refus. S'ils sont fréquents, l'option C gagne du poids pour ces scènes.
3. **Accès** : abonnement Google AI Pro (forfaitaire) ou clé payante (à l'usage) pour AI Studio ? Les quotas de l'abonnement dans AI Studio ne sont pas documentés [?].
4. **Qualité de la décomposition** sur des cheveux fins de bébé et un trait encré : à mesurer sur 3 poses.
5. **AI Act, article 50**, et mention obligatoire pour un jeu gratuit : non vérifié [?].
6. **Métadonnées C2PA** : la réencodage en WebP les supprime. Faut-il les conserver dans les PNG sources (oui, à archiver) ?

## 9. Sources (consultées le 2026-12-20)

- [image-gen] Nano Banana image generation, https://aistudio.google.com/docs/image-generation (redirigé depuis ai.google.dev/gemini-api/docs/image-generation ; page non datée, exemples d'API avec `Api-Revision: 2026-05-20`)
- [NB3 model] Gemini Nano Banana 3, https://aistudio.google.com/docs/models/gemini-nano-banana-3 (« Latest update: December 2026 ») ; autres fiches : …/models/gemini-nano-banana-2.1 (oct. 2026), …/gemini-3.1-flash-image (févr. 2026), …/gemini-3-pro-image (nov. 2025), …/gemini-2.5-flash-image (oct. 2025), …/gemini-3.1-flash-lite-image (juin 2026)
- [models] https://aistudio.google.com/docs/models
- [pricing] https://aistudio.google.com/docs/pricing (redirigé depuis ai.google.dev/gemini-api/docs/pricing)
- [rate-limits] https://aistudio.google.com/docs/rate-limits
- [deprecations] https://aistudio.google.com/docs/deprecations
- [changelog] https://aistudio.google.com/docs/changelog (entrées du 26 févr., du 28 mai, du 6 oct. et du 8 déc. 2026)
- [billing] https://aistudio.google.com/docs/billing (FAQ « AI Studio usage remains free of charge unless users link a paid API key »)
- [terms] Gemini API Additional Terms of Service, en vigueur le 23 mars 2026, https://ai.google.dev/gemini-api/terms → https://aistudio.google.com/docs/terms
- [abuse] https://aistudio.google.com/docs/usage-policies
- [regions] https://aistudio.google.com/docs/available-regions
- [safety-settings] https://aistudio.google.com/docs/safety-settings
- [use-policy] Generative AI Prohibited Use Policy, dernière modification le 17 déc. 2024, https://policies.google.com/terms/generative-ai/use-policy
- [use-policy-update] version applicable au 5 janv. 2027, https://policies.google.com/terms/generative-ai/use-policy/update
- [blog NB3] « Nano Banana 3 brings precise creative control to your images », 8 déc. 2026, https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/
- [blog NB3 app] « Introducing Nano Banana 3 … in Gemini », 8 déc. 2026, https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/
- [blog NB2] « Build with Nano Banana 2 », 26 févr. 2026, https://blog.google/innovation-and-ai/technology/developers-tools/build-with-nano-banana-2/
- [blog Pro] « Introducing Nano Banana Pro », 20 nov. 2025, https://blog.google/technology/ai/nano-banana-pro/
- [synthid] https://deepmind.google/technologies/synthid/ (non daté)
- [gemini-guidelines] Gemini Apps User Guidelines, https://support.google.com/gemini/answer/18481641 (non daté)
- [gemini-thread-minor] https://support.google.com/gemini/thread/425876076 (forum communautaire, non normatif)
- [forum-children] https://discuss.ai.google.dev/t/content-policy-clarification-commercial-photo-to-illustration-service-for-childrens-portraits/173786 (6 et 9 juill. 2026, non normatif)
- [usco] U.S. Copyright Office, *Copyright and AI, Part 2: Copyrightability*, 29 janv. 2025, https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf
