/**
 * Manifeste des scènes : relie la clé de scène d'une Case (choisie par le moteur) à ses
 * fichiers sous `public/scenes/<clé>/` : la scène en couleur et ses 4 masques, en WebP.
 * Une clé absente du manifeste fait passer la Case au filet de sécurité.
 *
 * Les illustrations de production s'ajoutent ici, une ligne par scène : le Stade 0-6 (#42),
 * puis les Stades suivants (#43). Prompts et méthode : `docs/illustrations.md`.
 */

export type ZoneDeMasque = 'peau' | 'cheveux' | 'tenue' | 'yeux';
export const ZONES: readonly ZoneDeMasque[] = ['peau', 'cheveux', 'tenue', 'yeux'];

/** Carré pour les Soins, portrait 3:4 pour les Événements, paysage 16:9 pour les Cases spéciales. */
export type FormatDeScene = 'carre' | 'portrait' | 'paysage';

export interface FichiersDeScene {
  /** Chemins relatifs à la base de l'application. */
  scene: string;
  masques: Record<ZoneDeMasque, string>;
  /** Clé de catalogue de la courte description lue par les lecteurs d'écran. */
  description: string;
}

function fichiers(cle: string): FichiersDeScene {
  const dossier = `scenes/${cle}`;
  return {
    scene: `${dossier}/scene.webp`,
    masques: {
      peau: `${dossier}/peau.webp`,
      cheveux: `${dossier}/cheveux.webp`,
      tenue: `${dossier}/tenue.webp`,
      yeux: `${dossier}/yeux.webp`,
    },
    description: `scene.${cle}`,
  };
}

const SCENES_PRODUITES = [
  'nourrir.0-6',
  'evenement.coucheSale.0-6',
  'naissance',
] as const;

export const MANIFESTE: Readonly<Record<string, FichiersDeScene>> = Object.fromEntries(
  SCENES_PRODUITES.map((cle) => [cle, fichiers(cle)]),
);

export function fichiersDeLaScene(cle: string | undefined): FichiersDeScene | undefined {
  return cle === undefined ? undefined : MANIFESTE[cle];
}

/** Les Cases spéciales, en paysage. */
const SPECIALES = ['naissance', 'trousseau', 'rentree', 'accueil', 'grandJour', 'finDuPremierCoucher', 'premiereFois', 'colisDeMamie', 'anniversaire'];

export function formatDeLaScene(cle: string): FormatDeScene {
  const genre = cle.split('.')[0] ?? '';
  if (genre === 'evenement') return 'portrait';
  if (SPECIALES.includes(genre)) return 'paysage';
  return 'carre';
}
