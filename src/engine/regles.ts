/**
 * La table de calibrage : toutes les valeurs chiffrées des règles, en un seul endroit.
 * Ce sont des valeurs provisoires ; le simulateur (#28) les réglera jusqu'à ce que
 * les cibles de calibrage passent (spec, section 16).
 */
import type { Stade } from './age';
import type { Qualite } from './boutique';
import type { Consommable, Epanouissement, Jauges } from './etat';
import type { ImprevuId } from './imprevus';
import type { Meteo } from './meteo';
import type { Mention } from './rentree';
import type { Saison } from './saisons';
import type { PremiereFoisId } from './premieresFois';
import type { Aliment, SoinId } from './soins';

export const DEBUT_JOURNEE = 8 * 60;
export const FIN_JOURNEE = 20 * 60;

/** Chaque Journée jouée fait vieillir le Bébé de 2 semaines (fixé par la spec, pas par le calibrage). */
export const SEMAINES_PAR_JOURNEE = 2;

/** Un Soin (autre que le Coucher) commencé à partir de cette heure du Bébé compte comme soin du soir. */
export const DEBUT_SOINS_DU_SOIR = 18 * 60;

/** Énergie du Bébé au réveil, et ce qu'il en perd après un Coucher bâclé ou forcé. */
export const ENERGIE_AU_REVEIL = 90;
export const MALUS_COUCHER_RATE = 78;

export const JAUGES_DE_NAISSANCE: Jauges = {
  energie: 80,
  satiete: 70,
  proprete: 90,
  amusement: 70,
};

/** Baisse de chaque Jauge par minute de l'heure du Bébé. */
export const BAISSE_PAR_MINUTE: Jauges = {
  energie: 0.05,
  satiete: 0.1,
  proprete: 0.1,
  amusement: 0.14,
};

/**
 * Couché avant 20 h, le Bébé dort jusqu'au soir : ses Jauges (hors énergie) baissent pendant ces
 * heures, multipliées par ce facteur (#40). Un peu moins de la moitié (#47) : le Distrait, qui
 * couche tôt, ne voit plus une Jauge tomber à 0 % que dans ≈ 6 % de ses Journées (≈ 9 % à 0,5).
 */
export const BAISSE_PENDANT_LE_SOMMEIL = 0.45;

/**
 * La baisse d'énergie est multipliée selon le Stade : un tout-petit se fatigue vite
 * (2 à 3 siestes par Journée au premier Stade), un grand n'en fait plus qu'une.
 */
export const FATIGUE_PAR_STADE: Record<Stade, number> = {
  '0-6': 4.75,
  '6-12': 3.0,
  '12-18': 2.4,
  '18-36': 1.78,
};

export interface CalibrageSoin {
  /** Durée de base, en minutes de l'heure du Bébé. */
  duree: number;
  /** Durées au choix du Parent (Jouer, Sieste) ; la première est celle par défaut. */
  durees?: readonly number[];
  /** Durée après la Première fois qui raccourcit le Soin (Nourrir, Bain). */
  dureeCourte?: number;
  /** Durée de l'histoire longue. */
  dureeLongue?: number;
  /** Durée avec l'équipement super, puis après la Première fois qui raccourcit le Soin. */
  dureeSuper?: number;
  dureeCourteSuper?: number;
  /** Effet sur les Jauges pour la durée de base, après leur baisse pendant le Soin. */
  effet: Partial<Jauges>;
  /** Épanouissement gagné pour la durée de base, avant multiplicateurs (un ou deux Domaines). */
  gains: Partial<Epanouissement>;
}

/**
 * Gains réglés par le simulateur (#40) : les cinq Domaines de l'Appliqué finissent à égalité (la
 * Personnalité seule les départage), la Balade rapporte assez pour sa durée.
 */
export const CALIBRAGE_DES_SOINS: Record<SoinId, CalibrageSoin> = {
  calin: { duree: 10, effet: { amusement: 10 }, gains: { langage: 1.98 } },
  changer: { duree: 15, dureeSuper: 10, effet: { proprete: 60 }, gains: { hygiene: 19.9 } },
  pot: { duree: 10, dureeSuper: 5, effet: { proprete: 25 }, gains: { hygiene: 15.9 } },
  nourrir: { duree: 30, dureeCourte: 20, dureeSuper: 20, dureeCourteSuper: 15, effet: { satiete: 100, proprete: -10 }, gains: { alimentation: 14.46 } },
  histoire: { duree: 20, dureeLongue: 40, effet: { amusement: 10, energie: 3 }, gains: { langage: 3.65, curiosite: 1.45 } },
  jouer: { duree: 15, durees: [15, 30, 60], effet: { amusement: 25, energie: -5 }, gains: { motricite: 1.55, curiosite: 1.3 } },
  bain: { duree: 30, dureeCourte: 20, dureeSuper: 20, dureeCourteSuper: 15, effet: { proprete: 50, amusement: 10 }, gains: { hygiene: 9.85, motricite: 1.45 } },
  balade: { duree: 60, dureeSuper: 45, effet: { amusement: 25, energie: -6 }, gains: { curiosite: 4.95, motricite: 2.65 } },
  sieste: { duree: 60, durees: [60, 90, 120], effet: { energie: 35 }, gains: { motricite: 4 } },
  // Le rituel du soir : ses effets sur l'énergie du lendemain sont appliqués à l'ouverture de la Journée suivante.
  coucher: { duree: 30, dureeSuper: 20, effet: {}, gains: { langage: 1.98 } },
};

/**
 * Quand le Parent choisit une durée plus longue (Jouer, Sieste, histoire longue), l'effet sur les
 * Jauges croît moins vite que la durée : effet × (durée / durée de base) ^ exposant. L'Épanouissement,
 * lui, croît comme la durée : jouer une heure vaut quatre jeux d'un quart d'heure.
 */
export const RENDEMENT_DE_LA_DUREE = 0.75;

/**
 * Multiplicateur de Bien-être : de MIN (Bien-être à 0 %) à MAX (Bien-être à 100 %),
 * linéaire entre les deux.
 */
export const MULTIPLICATEUR_DE_BIEN_ETRE = { min: 0.5, max: 1.5 };

/**
 * Changer, le Pot, le Bain et Nourrir ne font progresser (hygiène, alimentation) qu'à la mesure de
 * ce qui manque à leur Jauge : gain entier quand elle a perdu au moins cet écart, nul quand elle
 * est pleine (#40).
 */
export const ECART_DE_LA_JAUGE = 40;

/** Une Jauge à 0 % freine fortement l'Épanouissement (facteur appliqué au gain). */
export const FREIN_JAUGE_VIDE = 0.25;

/**
 * Le frein s'installe dès qu'une Jauge passe sous ce niveau, de plus en plus fort jusqu'au frein
 * d'une Jauge vide : un Bébé épuisé n'apprend presque plus. Sans lui, l'Optimiseur laissait
 * l'énergie filer jusqu'à 0 % dans un tiers de ses Journées plutôt que de prendre une Sieste.
 */
export const SEUIL_DU_FREIN = 25;

/**
 * Un Domaine très développé progresse plus lentement : gain / (1 + valeur / seuil).
 * À ce seuil, le Domaine ne progresse plus qu'à moitié.
 */
export const SEUIL_DE_RALENTISSEMENT = 720;

/**
 * Lassitude : facteur de gain selon le nombre d'utilisations récentes du même jouet ou livre.
 * Index = utilisations précédentes ; au-delà du tableau, le dernier facteur s'applique.
 * La 3ᵉ utilisation dans la Journée rapporte au plus la moitié.
 */
export const FACTEURS_DE_LASSITUDE: readonly number[] = [1, 1, 0.5, 0.3, 0.2];

/** Chaque nuit, la Lassitude de chaque objet est multipliée par ce facteur (arrondi par défaut) : effacée en 2 Journées environ. */
export const OUBLI_DE_LA_LASSITUDE = 0.5;

/** Âge (en semaines) à partir duquel le Bébé mange autre chose que du lait (6 mois, fixé par la spec). */
export const AGE_DES_ALIMENTS = 26;

/** Âge (en semaines) à partir duquel le lit remplace le berceau (18 mois, fixé par la spec). */
export const AGE_DU_LIT = 78;

/**
 * Portions recommandées par catégorie et par Journée, selon l'âge (en semaines, par tranche).
 * Chiffres réinventés.
 */
export const PORTIONS_PAR_AGE: readonly { desSemaines: number; portions: Partial<Record<Aliment, number>> }[] = [
  { desSemaines: 0, portions: { lait: 6 } },
  { desSemaines: 26, portions: { lait: 3, legumes: 1, fruits: 1, feculents: 1, laitages: 1 } },
  { desSemaines: 52, portions: { lait: 2, legumes: 2, fruits: 1, feculents: 1, laitages: 1 } },
  { desSemaines: 78, portions: { lait: 1, legumes: 2, fruits: 2, feculents: 2, laitages: 1 } },
];

/** Gain en alimentation multiplié par ce bonus tant que la portion du jour de la catégorie n'est pas dépassée. */
export const BONUS_DE_PORTION = 1.5;

/** Allocation : les Sous reçus à chaque nouvelle Journée, toujours le même montant. */
export const ALLOCATION = 100;

/** Couches utilisées par Journée, selon le Stade. */
export const COUCHES_PAR_JOURNEE: Record<Stade, number> = { '0-6': 6, '6-12': 5, '12-18': 4, '18-36': 3 };

/** Bains par Journée (une unité de produits de toilette chacun). */
export const BAINS_PAR_JOURNEE = 1;

/** Le Trousseau de naissance offre de quoi tenir ce nombre de Journées en couches et en lait. */
export const JOURNEES_DU_TROUSSEAU = 3;

/** Les consommables se vendent en lots : nombre d'unités et prix de base (au premier Stade). */
export const LOTS: Record<Consommable, { unites: number; prix: number }> = {
  couches: { unites: 10, prix: 50 },
  lait: { unites: 6, prix: 36 },
  legumes: { unites: 5, prix: 20 },
  fruits: { unites: 5, prix: 20 },
  feculents: { unites: 5, prix: 20 },
  laitages: { unites: 5, prix: 20 },
  // Un flacon de 10 Bains.
  toilette: { unites: 10, prix: 80 },
  culottes: { unites: 10, prix: 60 },
};

/** Les prix de la Boutique montent de 25 % à chaque Stade. */
export const HAUSSE_DES_PRIX_PAR_STADE = 0.25;

/** « Refaire le plein » achète de quoi tenir ce nombre de Journées. */
export const JOURNEES_DU_PLEIN = 5;

/** Mamie rappelle de refaire le plein quand il reste moins de Journées que ce seuil. */
export const SEUIL_DU_RAPPEL = 2;

/** Prix de base d'un équipement selon sa Qualité : environ 1 Allocation en simple, 2 à 3 en bon, 6 en super. */
export const PRIX_DE_L_EQUIPEMENT: Record<Qualite, number> = { simple: 100, bon: 250, super: 600 };

/** Prix d'un jouet ou d'un livre selon sa Qualité : le super, plus petit qu'un meuble, coûte un peu moins. */
export const PRIX_DES_JOUETS_ET_LIVRES: Record<Qualite, number> = { simple: 100, bon: 250, super: 400 };

/**
 * Ce que l'équipement fait aux Jauges que le Soin fait remonter (facteur sur ses effets positifs).
 * Sans équipement, le Soin reste possible, un peu moins efficace ; le super raccourcit en plus le Soin.
 */
export const EFFET_DE_L_EQUIPEMENT: Record<Qualite | 'aucune', number> = { aucune: 0.8, simple: 1, bon: 1.25, super: 1.25 };

/** Le super d'un Soin qu'il ne raccourcit pas (la Sieste, spec §3.3) : il fait remonter les Jauges davantage encore. */
export const EFFET_DU_SUPER_SANS_RACCOURCI = 1.5;

/** Âges (en mois) des anniversaires : une Case offerte ouvre la Journée qui les franchit (fixé par la spec). */
export const ANNIVERSAIRES = [12, 24] as const;

/** Une Première fois est « en avance ! » si elle arrive au plus tant de semaines après son âge minimum (fixé par la spec). */
export const AVANCE_EN_SEMAINES = 2;

/**
 * Prime de Sous versée à chaque Première fois. Allocation et prix sont des repères de la spec
 * (section 6) ; cette prime est le seul revenu libre : réglée (#40) pour qu'un Appliqué ait tout son
 * équipement en bon et une bonne part en super à sa première Rentrée (≈ 15 × 800 Sous sur 3 ans).
 * À 803 (#47), l'Appliqué possède ≈ 0,74 objet super par 5 Journées (≈ 0,71 à 790) et ≈ 60 % de
 * son équipement en super (≈ 50 % à 790) ; vers 810, l'Optimiseur laisse plus souvent une Jauge
 * tomber à 0 % (≈ 9 % de ses Journées, plafond 8 %).
 */
export const PRIME_DE_PREMIERE_FOIS = 803;

/**
 * Seuil d'Épanouissement (du Domaine de la Première fois, ou total) à atteindre, en plus de l'âge
 * minimum. Réglés sur le simulateur (#40) : l'Optimiseur les franchit dès l'âge minimum (« En
 * avance ! »), l'Appliqué une fois sur deux à l'âge minimum et presque toujours dans le mois.
 */
export const SEUILS_DES_PREMIERES_FOIS: Record<PremiereFoisId, number> = {
  premierSourire: 670,
  premierRire: 1260,
  attrapeUnObjet: 190,
  premiereDent: 545,
  premierBabillage: 390,
  seTientAssis: 320,
  quatrePattes: 385,
  premierMot: 595,
  premiersPas: 630,
  premierBisou: 4860,
  mangeSeul: 975,
  premierGribouillage: 1070,
  seLaveLesMains: 1360,
  premierePhrase: 1500,
  propreLeJour: 1805,
};

/**
 * « Jamais ratée, seulement retardée » (spec §5.1) : passé son âge minimum, le seuil d'une Première
 * fois baisse en ligne droite et s'efface après ce retard (#40).
 */
export const RETARD_MAXIMAL_EN_MOIS = 4;

/** Repères de la courbe de croissance de l'Album (taille en cm selon l'âge en semaines). Chiffres réinventés, sans effet sur le jeu. */
export const TAILLE_PAR_AGE: readonly { ageSemaines: number; taille: number }[] = [
  { ageSemaines: 0, taille: 50 },
  { ageSemaines: 13, taille: 61 },
  { ageSemaines: 26, taille: 67 },
  { ageSemaines: 52, taille: 75 },
  { ageSemaines: 78, taille: 82 },
  { ageSemaines: 104, taille: 87 },
  { ageSemaines: 156, taille: 96 },
];

/** Mamie met en évidence le Soin conseillé pour les premiers Soins du Parent. */
export const SOINS_GUIDES_PAR_MAMIE = 4;

/**
 * Cases illustrées (#36). Sous ce Bien-être (après le Soin), Nourrir, Changer, Câlin et Coucher
 * montrent leur scène « grognon ». Valeur assumée : sous le Bien-être moyen visé pour le Négligent
 * (30 à 45 %, spec §16), le Bébé de l'Appliqué (75 à 90 %) n'est presque jamais grognon, celui du
 * Négligent souvent.
 */
export const SEUIL_GROGNON = 35;

/** Pleurs du soir (spec §4.2) : « amusement bas, après 17 h ». */
export const PLEURS_DU_SOIR = { seuilDAmusement: 50, desLaMinute: 17 * 60 } as const;

/** Poussée dentaire (spec §4.2) : « autour de Première dent », de 4 semaines avant son âge minimum à 8 après. */
export const POUSSEE_DENTAIRE = { semainesAvant: 4, semainesApres: 8 } as const;

/** Grosse colère (spec §4.2) : « énergie basse ». */
export const SEUIL_DE_LA_GROSSE_COLERE = 30;

/** Une saison du Bébé dure environ 6 Journées (spec §6, Météo). */
export const JOURNEES_PAR_SAISON = 6;

/** Jouets et livres : leur Qualité multiplie l'Épanouissement gagné (pas la durée). */
export const GAIN_SELON_LA_QUALITE: Record<Qualite, number> = { simple: 1, bon: 1.25, super: 1.5 };

/** Jouer ou lire « sans rien » reste possible, mais rapporte moins qu'avec un objet simple. */
export const GAIN_SANS_OBJET = 0.8;

/** Un jouet ou un livre d'un Stade passé rapporte un peu moins. */
export const GAIN_D_UN_STADE_PASSE = 0.85;

/** Le Domaine principal du jouet ou du livre gagne davantage (facteur sur le gain de ce Domaine). */
export const BONUS_DU_DOMAINE_PRINCIPAL = 1.5;

/** Prix de base d'un doudou, le même pour tous. */
export const PRIX_D_UN_DOUDOU = 40;

/** Amusement en plus quand le Câlin ou la Sieste se fait avec le Doudou préféré. */
export const BONUS_DU_DOUDOU_PREFERE = 3;

/** Prix de base d'une tenue (une par saison et par Stade). */
export const PRIX_D_UNE_TENUE = 60;

/** Prix de base des chaussures de marche. */
export const PRIX_DES_CHAUSSURES = 100;

/** Les Météos possibles de chaque saison, une entrée par chance égale (le tirage est uniforme). */
export const METEOS_PAR_SAISON: Record<Saison, readonly Meteo[]> = {
  printemps: ['soleil', 'soleil', 'nuages', 'nuages', 'pluie', 'pluie'],
  ete: ['soleil', 'soleil', 'soleil', 'soleil', 'nuages', 'pluie'],
  automne: ['soleil', 'nuages', 'nuages', 'pluie', 'pluie', 'pluie'],
  hiver: ['neige', 'neige', 'nuages', 'nuages', 'pluie', 'soleil'],
};

/** Balade avec la tenue de la saison : l'Épanouissement gagné est multiplié par ce bonus. */
export const BONUS_DE_TENUE_ADAPTEE = 1.25;

/** Balade sans tenue adaptée : un peu d'amusement en moins, sans jamais rendre malade. */
export const MALUS_DE_TENUE_INADAPTEE = 5;

/** Balade avec les chaussures de marche (après « Premiers pas ») : l'Épanouissement gagné est multiplié par ce bonus. */
export const BONUS_DES_CHAUSSURES = 1.15;

/** « Premiers pas » : le Bébé marche en balade, la motricité gagnée à la Balade est multipliée par ce bonus. */
export const BONUS_DE_LA_MARCHE = 1.3;

/** « Première dent » : les aliments en morceaux (tout sauf le lait) font gagner davantage en alimentation. */
export const BONUS_DES_MORCEAUX = 1.2;

/** Imprévus (#31) : tant qu'un Imprévu attend sa réponse, la baisse de sa Jauge est multipliée par ce facteur. */
export const ACCELERATION_D_UN_IMPREVU = 2;

/** Imprévus (#31) : Épanouissement gagné dans le Domaine lié quand le Soin suivant y répond. */
export const BONUS_DE_REPONSE_IMMEDIATE = 3.6;

/** Imprévus (#31) : au plus tant d'Imprévus par Journée (fixé par la spec). */
export const IMPREVUS_PAR_JOURNEE = 2;

/**
 * Imprévus (#31) : chance de chaque Imprévu après un Soin qui remplit sa condition. Un Imprévu qui
 * suit un Soin précis (`apres`) a cette chance à chaque fois ; les autres l'ont par tranche de
 * `DUREE_DE_REFERENCE_DES_IMPREVUS` minutes de Soin.
 * Cibles : 1 à 2 Imprévus par Journée, 2 à 4 « doudou perdu » par enfance.
 */
export const CHANCES_DES_IMPREVUS: Record<ImprevuId, number> = {
  coucheSale: 0.27,
  rotRate: 0.14,
  pleursDuSoir: 0.2,
  pousseeDentaire: 0.11,
  pureePartout: 0.2,
  doudouPerdu: 0.002,
  grosBobo: 0.14,
  grosseColere: 0.27,
  petitAccident: 0.2,
  fresqueMurale: 0.4,
};

/** Durée de Soin (en minutes) pour laquelle un Imprévu qui arrive avec le temps a sa chance entière. */
export const DUREE_DE_REFERENCE_DES_IMPREVUS = 30;

/** Réveil nocturne (#31) : au plus une Journée sur 5, donc au moins 4 nuits calmes entre deux (fixé par la spec). */
export const NUITS_CALMES_AVANT_UN_REVEIL = 4;

/** Réveil nocturne (#31) : chance d'une nuit agitée une fois les nuits calmes passées. */
export const CHANCE_D_UN_REVEIL_NOCTURNE = 0.3;

/** Réveil nocturne (#31) : énergie perdue au réveil. */
export const MALUS_DU_REVEIL_NOCTURNE = 8;

// Personnalité et Petits bonheurs (#32), réglés avec le simulateur (#40).

/**
 * Facteurs appliqués aux gains d'un Soin dans le Domaine favorisé et dans le Domaine freiné par la
 * Personnalité. L'effet reste discret (±3,5 %) : les Domaines de l'Appliqué étant équilibrés, il
 * suffit à placer le favorisé en tête et le freiné en dernier dans ~70 % des enfances ; plus fort,
 * la Personnalité deviendrait lisible presque à coup sûr (≈ 90 % dès ±5 %).
 */
export const EFFET_DE_LA_PERSONNALITE = { favorise: 1.035, freine: 0.965 } as const;

/**
 * Chance d'un Petit bonheur par minute de Soin : environ un toutes les 2 Journées de 720 minutes
 * (1 − e^(−0,001 × 700) ≈ 0,5), au plus un par Journée.
 */
export const CHANCE_D_UN_PETIT_BONHEUR_PAR_MINUTE = 0.001;

/** Poids du Petit bonheur du Domaine favorisé au tirage, par Stade (les autres pèsent 1) : l'indice se précise avec l'âge. */
export const POIDS_DU_PETIT_BONHEUR_FAVORISE: Readonly<Record<Stade, number>> = {
  '0-6': 3,
  '6-12': 4,
  '12-18': 5,
  '18-36': 6,
};

/**
 * Chance qu'une Case de Soin lié au Domaine favorisé (ou freiné) montre une bulle enthousiaste
 * (ou boudeuse), par Stade : l'indice se précise avec l'âge. Au plus 0,5, pour qu'un Soin lié aux
 * deux Domaines ne puisse pas trahir les deux à la fois.
 */
export const CHANCE_D_UN_INDICE_PAR_STADE: Readonly<Record<Stade, number>> = {
  '0-6': 0.15,
  '6-12': 0.25,
  '12-18': 0.35,
  '18-36': 0.45,
};

/**
 * Seuils absolus d'Épanouissement total des Mentions du Bulletin de Rentrée (#34), réglés sur le
 * simulateur (500 enfances par profil, recalés au #47) : le plus haut à la médiane de l'Appliqué
 * (≈ 8 979 ; ses enfances vont de ≈ 8 890 à 9 150, l'Optimiseur en moyenne à ≈ 9 380) ; « Plein de
 * curiosité » sous tout l'Appliqué et au-dessus de tout le Distrait (≈ 3 120 à 3 560) ; « Bien dans
 * ses chaussons » sous le Distrait et au-dessus du Négligent (≈ 300 à 800). En dessous : « À son rythme ».
 * Les enfances de l'Appliqué étant très groupées, le seuil le plus haut est sensible : à recaler
 * dès qu'un réglage déplace l'Épanouissement de l'Appliqué.
 */
export const SEUILS_DES_MENTIONS: Readonly<Record<Exclude<Mention, 'aSonRythme'>, number>> = {
  bienDansSesChaussons: 2000,
  pleinDeCuriosite: 6000,
  pretAConquerirLeMonde: 8979,
};

/** La prime de Rentrée, plus forte selon la Mention. */
export const PRIME_DE_RENTREE: Readonly<Record<Mention, number>> = {
  aSonRythme: 100,
  bienDansSesChaussons: 200,
  pleinDeCuriosite: 300,
  pretAConquerirLeMonde: 400,
};

/** Catalogue épuisé : chaque Cadeau de Rentrée dû devient cette prime de Sous. */
export const PRIME_DU_CADEAU_DE_REMPLACEMENT = 100;
