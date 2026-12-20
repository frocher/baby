/**
 * Les Cadeaux de Rentrée (spec, section 8) : un catalogue réservé, jamais en vente, qui ne touche
 * à aucun gain. Coloris (cosmétiques), Trésors de famille (sentimentaux) et Petits bonheurs
 * exclusifs (sans Épanouissement).
 */
import { CHEVEUX_DE_CADEAU } from './apparence';
import type { EtatPartie } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import { COLORIS_DE_TENUE_DE_CADEAU, DOUDOU_TRICOTE } from './objets';
import { IDS_DES_PETITS_BONHEURS, PETITS_BONHEURS, type PetitBonheurExclusif } from './petitsBonheurs';
import { PRIME_DU_CADEAU_DE_REMPLACEMENT } from './regles';

export type CategorieDeCadeau = 'coloris' | 'tresor' | 'petitBonheur';

/** Les Trésors de famille : rares, singuliers et sans effet sur les Soins. */
export const TRESORS = [
  DOUDOU_TRICOTE,
  'boiteAMusique',
  'timbaleEnArgent',
  'couvertureEnPatchwork',
  'chevalABascule',
  'carillonEnBois',
  'livreDeMamie',
  'malleAuxSouvenirs',
] as const;
export type TresorId = (typeof TRESORS)[number];

export type CadeauId =
  | (typeof CHEVEUX_DE_CADEAU)[number]
  | (typeof COLORIS_DE_TENUE_DE_CADEAU)[number]
  | TresorId
  | PetitBonheurExclusif;

export interface DefinitionCadeau {
  categorie: CategorieDeCadeau;
  /** Un Coloris de cheveux (choix de la prochaine Naissance) ou de tenue (utilisable tout de suite). */
  coloris?: 'cheveux' | 'tenue';
}

const PETITS_BONHEURS_EXCLUSIFS = IDS_DES_PETITS_BONHEURS.filter((id) => !PETITS_BONHEURS[id].deBase) as PetitBonheurExclusif[];

export const CATALOGUE_DES_CADEAUX: Readonly<Record<CadeauId, DefinitionCadeau>> = Object.fromEntries([
  ...CHEVEUX_DE_CADEAU.map((id) => [id, { categorie: 'coloris', coloris: 'cheveux' }]),
  ...COLORIS_DE_TENUE_DE_CADEAU.map((id) => [id, { categorie: 'coloris', coloris: 'tenue' }]),
  ...TRESORS.map((id) => [id, { categorie: 'tresor' }]),
  ...PETITS_BONHEURS_EXCLUSIFS.map((id) => [id, { categorie: 'petitBonheur' }]),
]) as Record<CadeauId, DefinitionCadeau>;

export const IDS_DES_CADEAUX = Object.keys(CATALOGUE_DES_CADEAUX) as readonly CadeauId[];

export function estUnTresor(objet: string): objet is TresorId {
  return (TRESORS as readonly string[]).includes(objet);
}

/** Le Cadeau de remplacement : la prime de Sous d'un Cadeau dû quand le catalogue est épuisé (« Collection complète »). */
export interface CadeauDeRemplacement {
  prime: number;
}

/** Un paquet : un Cadeau du catalogue, ou un Cadeau de remplacement. */
export type CadeauRecu = { id: CadeauId } | CadeauDeRemplacement;

/** La Famille a reçu tout le catalogue : « Collection complète ». */
export function collectionComplete(etat: Pick<EtatPartie, 'famille'>): boolean {
  return IDS_DES_CADEAUX.every((id) => etat.famille.cadeaux.includes(id));
}

const CATEGORIES: readonly CategorieDeCadeau[] = ['coloris', 'tresor', 'petitBonheur'];

/**
 * Tire `nombre` Cadeaux sans doublon parmi ceux que la Famille n'a pas encore, en passant d'une
 * catégorie à l'autre (dans un ordre tiré au hasard) pour les mélanger. La première Rentrée donne
 * toujours le doudou tricoté par Mamie. Au-delà du catalogue, chaque Cadeau dû devient une prime.
 */
export function tirerLesCadeaux(etat: EtatPartie, nombre: number): [CadeauRecu[], Hasard] {
  let hasard = etat.hasard;
  const restants = new Map(
    CATEGORIES.map((categorie) => [
      categorie,
      IDS_DES_CADEAUX.filter((id) => CATALOGUE_DES_CADEAUX[id].categorie === categorie && !etat.famille.cadeaux.includes(id)),
    ]),
  );
  const cadeaux: CadeauRecu[] = [];
  let ordre = [...CATEGORIES];
  for (let i = ordre.length - 1; i > 0; i--) {
    const [j, suivant] = tirerEntier(hasard, i + 1);
    hasard = suivant;
    [ordre[i], ordre[j]] = [ordre[j]!, ordre[i]!];
  }
  const tresors = restants.get('tresor')!;
  if (etat.famille.bebes.length === 0 && tresors.includes(DOUDOU_TRICOTE) && nombre > 0) {
    cadeaux.push({ id: DOUDOU_TRICOTE });
    restants.set('tresor', tresors.filter((id) => id !== DOUDOU_TRICOTE));
    // Le Trésor vient d'être donné : les autres catégories passent d'abord.
    ordre = [...ordre.filter((c) => c !== 'tresor'), 'tresor'];
  }
  let tour = 0;
  while (cadeaux.length < nombre) {
    const categorie = [...ordre.slice(tour % ordre.length), ...ordre.slice(0, tour % ordre.length)].find(
      (c) => restants.get(c)!.length > 0,
    );
    if (categorie === undefined) {
      cadeaux.push({ prime: PRIME_DU_CADEAU_DE_REMPLACEMENT });
      continue;
    }
    const parmi = restants.get(categorie)!;
    const [k, suivant] = tirerEntier(hasard, parmi.length);
    hasard = suivant;
    cadeaux.push({ id: parmi[k]! });
    restants.set(categorie, parmi.filter((_, n) => n !== k));
    tour = ordre.indexOf(categorie) + 1;
  }
  return [cadeaux, hasard];
}

/** Ce que change un Cadeau reçu : un Trésor rejoint les affaires, un Petit bonheur peut arriver, un Coloris s'ajoute aux choix. */
export function recevoir(etat: EtatPartie, cadeau: CadeauRecu): EtatPartie {
  if ('prime' in cadeau) return { ...etat, sous: etat.sous + cadeau.prime };
  const { id } = cadeau;
  const famille = { ...etat.famille, cadeaux: [...etat.famille.cadeaux, id] };
  const { categorie } = CATALOGUE_DES_CADEAUX[id];
  if (estUnTresor(id)) return { ...etat, famille, objets: [...etat.objets, id] };
  if (categorie === 'petitBonheur') {
    return { ...etat, famille, petitsBonheursDebloques: [...etat.petitsBonheursDebloques, id as PetitBonheurExclusif] };
  }
  return { ...etat, famille };
}
