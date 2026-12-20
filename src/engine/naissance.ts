import { APPARENCE_PAR_DEFAUT } from './apparence';
import type { ChoixDeNaissance, EtatPartie, Naissance } from './etat';
import { semer, tirerEntier, type Hasard } from './hasard';
import { besoinParJournee } from './boutique';
import { COLORIS_DE_TENUE, DOUDOU_DU_TROUSSEAU, DOUDOUS, TENUES, tirerLeDoudouPrefere, type DoudouId, type ObjetId, type TenueId } from './objets';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE, JOURNEES_DU_TROUSSEAU, PRIX_D_UN_DOUDOU } from './regles';
import { tirerLaPersonnalite } from './personnalite';
import type { PetitBonheurId } from './petitsBonheurs';
import { FAMILLE_VIDE } from './rentree';
import { CHEVEUX, CHEVEUX_DE_CADEAU, type Cheveux } from './apparence';
import { sceneSpeciale } from './scenes';
import { varianteSansTirage, VARIANTES_D_UN_EVENEMENT } from './textes';

export interface OptionsDeNaissance {
  /** Le Trousseau de naissance n'est offert qu'au premier Bébé du Parent. */
  trousseau?: boolean;
  /** Les Petits bonheurs exclusifs déjà débloqués par la Famille (Cadeaux de Rentrée). */
  petitsBonheurs?: readonly PetitBonheurId[];
}

/** La première Journée s'ouvre sur Mamie qui remet le Trousseau de naissance (3 variantes). */
function caseDuTrousseau(variante: number) {
  return {
    recitatif: 'mamie.trousseau.recitatif',
    bulle: `mamie.trousseau.bulle.${variante + 1}`,
    voixOff: `mamie.trousseau.voixOff.${variante + 1}`,
    scene: sceneSpeciale({ type: 'trousseau' }),
  };
}

/** Sel de la variante du Trousseau (voir `varianteSansTirage`). */
const SEL_DU_TROUSSEAU = 0x5eed03;

/** Nombre de variantes du premier cri de la Case de naissance. */
const VARIANTES_DE_CRI = 3;

/** Toutes les clés de texte de la Case de naissance que le moteur peut émettre. */
export function clesDeTexteDeNaissance(): string[] {
  return Array.from({ length: VARIANTES_DE_CRI }, (_, i) => [`naissance.cri.${i + 1}`, `naissance.case.voixOff.${i + 1}`]).flat();
}

/** La voix off de la Case de naissance, assortie au premier cri. */
export function voixOffDeNaissance(naissance: Pick<Naissance, 'cri'>): string {
  return naissance.cri.replace(/^naissance\.cri\./, 'naissance.case.voixOff.');
}

/**
 * @param date date réelle de la Naissance (AAAA-MM-JJ), lue par l'application :
 * le moteur ne lit jamais l'horloge.
 */
export function naitre(
  choix: ChoixDeNaissance,
  graine: number,
  date?: string,
  { trousseau = true, petitsBonheurs = [] }: OptionsDeNaissance = {},
): EtatPartie {
  const [cri, apresCri] = tirerEntier(semer(graine), VARIANTES_DE_CRI);
  // Le berceau, la table à langer et la baignoire en qualité simple, un doudou et une tenue par saison pour le Stade 0-6.
  const tenues: TenueId[] = trousseau ? TENUES.filter((t) => t.endsWith('-0-6')) : [];
  const objets: ObjetId[] = trousseau ? ['berceau', 'matelasALanger', 'bassine', DOUDOU_DU_TROUSSEAU, ...tenues] : [];
  const [doudouPrefere, apresDoudou] = tirerLeDoudouPrefere(objets, apresCri);
  const [personnalite, hasard] = tirerLaPersonnalite(apresDoudou);
  // Quelques jours de couches et de lait, de quoi tenir jusqu'à la première visite à la Boutique.
  const deQuoiTenir = (consommable: 'couches' | 'lait') =>
    trousseau ? besoinParJournee(0, consommable) * JOURNEES_DU_TROUSSEAU : 0;
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour: null, coucher: null, meteo: null, ...(trousseau && { ouverture: caseDuTrousseau(varianteSansTirage(hasard, VARIANTES_D_UN_EVENEMENT, SEL_DU_TROUSSEAU)) }) },
    jauges: { ...JAUGES_DE_NAISSANCE },
    hasard,
    naissance: {
      apparence: { ...(choix.apparence ?? APPARENCE_PAR_DEFAUT) },
      ...(date === undefined ? {} : { date }),
      cri: `naissance.cri.${cri + 1}`,
    },
    mamie: { premiereJournee: true, soinsDonnes: 0, lieuxVisites: [] },
    personnalite,
    petitsBonheursDebloques: [...petitsBonheurs],
    rentree: null,
    famille: FAMILLE_VIDE,
    deblocages: [],
    lassitude: {},
    premieresFois: [],
    souvenirs: [],
    doudouPrefereDecouvert: null,
    doudouPrefere,
    doudousEcartes: [],
    nuitsCalmes: 0,
    epanouissement: { alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 },
    // L'Allocation de la première Journée est versée à son ouverture.
    sous: 0,
    objets,
    ranges: [],
    coloris: Object.fromEntries(tenues.map((t) => [t, COLORIS_DE_TENUE[0]])),
    stock: { couches: deQuoiTenir('couches'), lait: deQuoiTenir('lait'), legumes: 0, fruits: 0, feculents: 0, laitages: 0, toilette: 0, culottes: 0 },
  };
}

/** Les Bébés suivants : l'aîné le plus récent accueille le nouveau-né, en tête de sa première Journée (3 variantes). */
function caseDAccueil(variante: number) {
  return {
    recitatif: 'famille.accueil.recitatif',
    bulle: `famille.accueil.bulle.${variante + 1}`,
    voixOff: `famille.accueil.voixOff.${variante + 1}`,
    scene: sceneSpeciale({ type: 'accueil' }),
  };
}

/** Sel de la variante de l'accueil par l'aîné (voir `varianteSansTirage`). */
const SEL_DE_L_ACCUEIL = 0x5eed05;

/** Les clés de texte de la Case où l'aîné accueille le Bébé. */
export function clesDeTexteDAccueil(): string[] {
  return Array.from({ length: VARIANTES_D_UN_EVENEMENT }, (_, i) => caseDAccueil(i)).flatMap(({ scene: _scene, ...textes }) =>
    Object.values(textes),
  ).filter((cle, i, toutes) => toutes.indexOf(cle) === i);
}

export class NaissanceImpossible extends Error {
  constructor() {
    super('bulletinDeRentreeAttendu');
    this.name = 'NaissanceImpossible';
  }
}

/** Les cheveux au choix de la Naissance : ceux de base, puis les Coloris reçus en Cadeau de Rentrée. */
export function cheveuxDisponibles(etat: Pick<EtatPartie, 'famille'>): Cheveux[] {
  return [...CHEVEUX, ...CHEVEUX_DE_CADEAU.filter((c) => etat.famille.cadeaux.includes(c))];
}

/** Un doudou que la Famille n'a pas encore ; aucun si elle les a tous (le Bébé reçoit alors son prix en Sous). */
function doudouNeuf(objets: readonly ObjetId[], hasard: Hasard): [DoudouId | undefined, Hasard] {
  const nouveaux = DOUDOUS.filter((d) => !objets.includes(d));
  if (nouveaux.length === 0) return [undefined, hasard];
  const [i, suivant] = tirerEntier(hasard, nouveaux.length);
  return [nouveaux[i], suivant];
}

/**
 * Le Bébé suivant naît tout de suite après la Rentrée (spec, section 10.5), sans Trousseau ni
 * guidage : il hérite de tout l'inventaire et des Sous de la Famille (ADR 0002), reçoit un doudou
 * neuf (ou, si la Famille les a tous, le prix d'un doudou en Sous), et son Doudou préféré est tiré
 * parmi tous les doudous de la maison.
 */
export function naitreDansLaFamille(precedent: EtatPartie, choix: ChoixDeNaissance, graine: number, date?: string): EtatPartie {
  if (precedent.rentree?.etape !== 'bulletin') throw new NaissanceImpossible();
  const ne = naitre(choix, graine, date, { trousseau: false, petitsBonheurs: precedent.petitsBonheursDebloques });
  const [neuf, apresNeuf] = doudouNeuf(precedent.objets, ne.hasard);
  const objets = neuf === undefined ? [...precedent.objets] : [...precedent.objets, neuf];
  const [doudouPrefere, hasard] = tirerLeDoudouPrefere(objets, apresNeuf);
  return {
    ...ne,
    hasard,
    objets,
    doudouPrefere,
    ranges: [...precedent.ranges],
    coloris: { ...precedent.coloris },
    stock: { ...precedent.stock },
    sous: precedent.sous + (neuf === undefined ? PRIX_D_UN_DOUDOU : 0),
    famille: precedent.famille,
    mamie: { premiereJournee: false, soinsDonnes: precedent.mamie.soinsDonnes, lieuxVisites: [...precedent.mamie.lieuxVisites] },
    journee: {
      ...ne.journee,
      ouverture: caseDAccueil(varianteSansTirage(hasard, VARIANTES_D_UN_EVENEMENT, SEL_DE_L_ACCUEIL)),
      ...(precedent.journee.jour && { apresLe: precedent.journee.jour }),
    },
  };
}
