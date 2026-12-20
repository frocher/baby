import { APPARENCE_PAR_DEFAUT } from './apparence';
import type { ChoixDeNaissance, EtatPartie } from './etat';
import { semer, tirerEntier } from './hasard';
import { besoinParJournee } from './boutique';
import { COLORIS_DE_TENUE, DOUDOU_DU_TROUSSEAU, TENUES, tirerLeDoudouPrefere, type TenueId } from './objets';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE, JOURNEES_DU_TROUSSEAU } from './regles';
import { tirerLaPersonnalite } from './personnalite';
import type { PetitBonheurId } from './petitsBonheurs';
import { sceneSpeciale } from './scenes';

export interface OptionsDeNaissance {
  /** Le Trousseau de naissance n'est offert qu'au premier Bébé du Parent. */
  trousseau?: boolean;
  /** Les Petits bonheurs exclusifs déjà débloqués par la Famille (Cadeaux de Rentrée). */
  petitsBonheurs?: readonly PetitBonheurId[];
}

/** La première Journée s'ouvre sur Mamie qui remet le Trousseau de naissance. */
const CASE_DU_TROUSSEAU = {
  recitatif: 'mamie.trousseau.recitatif',
  bulle: 'mamie.trousseau.bulle',
  voixOff: 'mamie.trousseau.voixOff',
  scene: sceneSpeciale({ type: 'trousseau' }),
};

/** Nombre de variantes du premier cri de la Case de naissance. */
const VARIANTES_DE_CRI = 3;

/** Toutes les clés de texte de la Case de naissance que le moteur peut émettre. */
export function clesDeTexteDeNaissance(): string[] {
  return Array.from({ length: VARIANTES_DE_CRI }, (_, i) => `naissance.cri.${i + 1}`);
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
  const objets: string[] = trousseau ? ['berceau', 'matelasALanger', 'bassine', DOUDOU_DU_TROUSSEAU, ...tenues] : [];
  const [doudouSecret, apresDoudou] = tirerLeDoudouPrefere(objets, apresCri);
  const [personnalite, hasard] = tirerLaPersonnalite(apresDoudou);
  // Quelques jours de couches et de lait, de quoi tenir jusqu'à la première visite à la Boutique.
  const deQuoiTenir = (consommable: 'couches' | 'lait') =>
    trousseau ? besoinParJournee(0, consommable) * JOURNEES_DU_TROUSSEAU : 0;
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour: null, coucher: null, meteo: null, ...(trousseau && { ouverture: CASE_DU_TROUSSEAU }) },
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
    deblocages: [],
    lassitude: {},
    premieresFois: [],
    doudouPrefere: null,
    doudouSecret,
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
