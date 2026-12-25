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
  // Stade 0-6 (#42)
  'calin.0-6',
  'calin.0-6.grognon',
  'changer.0-6',
  'changer.0-6.grognon',
  'nourrir.0-6',
  'nourrir.0-6.grognon',
  'histoire.0-6',
  'jouer.0-6',
  'bain.0-6',
  'balade.printemps.0-6',
  'balade.ete.0-6',
  'balade.automne.0-6',
  'balade.hiver.0-6',
  'sieste.0-6',
  'coucher.0-6',
  'coucher.0-6.grognon',
  'evenement.coucheSale.0-6',
  'evenement.rotRate.0-6',
  'evenement.pleursDuSoir.0-6',
  'evenement.doudouPerdu.0-6',
  'evenement.reveilNocturne.0-6',
  'evenement.goutteTout.0-6',
  'evenement.eclabousse.0-6',
  'evenement.observeUnOiseau.0-6',
  'evenement.chanteToutSeul.0-6',
  'evenement.danse.0-6',
  'evenement.visiteDeMamie.0-6',
  'evenement.photoDeFamille.0-6',
  'naissance',
  'trousseau',
  'accueil',
  'grandJour',
  'finDuPremierCoucher',
  'premiereFois.premierSourire',
  'premiereFois.premierRire',
  'premiereFois.attrapeUnObjet',
  'colisDeMamie.0-6',
  // Stade 6-12 (#43)
  'calin.6-12',
  'calin.6-12.grognon',
  'nourrir.6-12',
  'nourrir.6-12.grognon',
  'changer.6-12',
  'changer.6-12.grognon',
  'pot.6-12',
  'histoire.6-12',
  'jouer.6-12',
  'bain.6-12',
  'balade.printemps.6-12',
  'balade.ete.6-12',
  'balade.automne.6-12',
  'balade.hiver.6-12',
  'sieste.6-12',
  'coucher.6-12',
  'coucher.6-12.grognon',
  'evenement.coucheSale.6-12',
  'evenement.pousseeDentaire.6-12',
  'evenement.pureePartout.6-12',
  'evenement.doudouPerdu.6-12',
  'evenement.petitAccident.6-12',
  'evenement.reveilNocturne.6-12',
  'evenement.goutteTout.6-12',
  'evenement.eclabousse.6-12',
  'evenement.observeUnOiseau.6-12',
  'evenement.chanteToutSeul.6-12',
  'evenement.danse.6-12',
  'evenement.premierFlocon.6-12',
  'evenement.bullesDeSavon.6-12',
  'evenement.concertDeCasseroles.6-12',
  'premiereFois.premiereDent',
  'premiereFois.premierBabillage',
  'premiereFois.seTientAssis',
  'premiereFois.quatrePattes',
  'premiereFois.premierMot',
  'colisDeMamie.6-12',
  // Stade 12-18 (#43)
  'calin.12-18',
  'calin.12-18.grognon',
  'nourrir.12-18',
  'nourrir.12-18.grognon',
  'changer.12-18',
  'changer.12-18.grognon',
  'pot.12-18',
  'histoire.12-18',
  'jouer.12-18',
  'bain.12-18',
  'balade.printemps.12-18',
  'balade.ete.12-18',
  'balade.automne.12-18',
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
