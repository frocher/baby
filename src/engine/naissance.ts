import { APPARENCE_PAR_DEFAUT } from './apparence';
import type { ChoixDeNaissance, EtatPartie } from './etat';
import { semer, tirerEntier } from './hasard';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE } from './regles';
import { sceneSpeciale } from './scenes';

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
export function naitre(choix: ChoixDeNaissance, graine: number, date?: string): EtatPartie {
  const [cri, hasard] = tirerEntier(semer(graine), VARIANTES_DE_CRI);
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour: null, coucher: null, ouverture: CASE_DU_TROUSSEAU },
    jauges: { ...JAUGES_DE_NAISSANCE },
    hasard,
    naissance: {
      apparence: { ...(choix.apparence ?? APPARENCE_PAR_DEFAUT) },
      ...(date === undefined ? {} : { date }),
      cri: `naissance.cri.${cri + 1}`,
    },
    mamie: { premiereJournee: true, soinsDonnes: 0, lieuxVisites: [] },
    deblocages: [],
    lassitude: {},
    sous: 0,
    premieresFois: [],
    doudouPrefere: null,
    epanouissement: { alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 },
  };
}
