import { appliquerSoin, epanouissementTotal, naitre, ouvrir, type EtatPartie, type JouetOuLivreId, type MomentLocal, type OptionsDeSoin, type SoinId } from '../engine';

const LE = (jour: number): MomentLocal => ({ annee: 2026, mois: 3, jour, heure: 9, minute: 0 });

function gain(etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin): number {
  return epanouissementTotal(appliquerSoin(etat, soin, options).etat.epanouissement) - epanouissementTotal(etat.epanouissement);
}

function repeter(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin, fois: number): EtatPartie {
  let suivant = etat;
  for (let i = 0; i < fois; i += 1) suivant = appliquerSoin(suivant, soin, options).etat;
  return suivant;
}

/** Deux jouets simples de curiosité du Stade 0-6 : l'un sert jusqu'à la Lassitude, l'autre reste neuf. */
const LASSE: { objet: JouetOuLivreId } = { objet: 'mobileMusical' };
const NEUF: { objet: JouetOuLivreId } = { objet: 'miroirDEveil' };

/** Gain d'un jouet déjà utilisé, rapporté au gain d'un jouet neuf dans le même état du Bébé. */
function gainRelatif(etat: EtatPartie): number {
  // Arrondi au milliardième : « au plus la moitié » ne doit pas échouer sur une erreur d'arrondi flottant.
  return Math.round((gain(etat, 'jouer', LASSE) / gain(etat, 'jouer', NEUF)) * 1e9) / 1e9;
}

/** Coucher le Bébé, puis ouvrir la Journée suivante. */
function nuit(etat: EtatPartie, jour: number): EtatPartie {
  return ouvrir(appliquerSoin(etat, 'coucher').etat, LE(jour));
}

export interface MesuresDeLassitude {
  /** 3ᵉ utilisation du même jouet dans la Journée, rapportée à un jouet neuf. */
  troisiemeUtilisation: number;
  /** Après 4 utilisations dans la Journée, le lendemain puis le surlendemain. */
  apresUneNuit: number;
  apresDeuxNuits: number;
}

/** Mesure la Lassitude sur un Bébé de quelques mois, par l'interface publique du moteur. */
export function sonderLassitude(): MesuresDeLassitude {
  const nouveauNe = naitre({ prenom: 'Lou', sexe: 'fille' }, 1);
  const bebe = ouvrir({ ...nouveauNe, objets: [...nouveauNe.objets, LASSE.objet, NEUF.objet] }, LE(1));
  const lasse = repeter(bebe, 'jouer', LASSE, 4);
  const lendemain = nuit(lasse, 2);
  return {
    troisiemeUtilisation: gainRelatif(repeter(bebe, 'jouer', LASSE, 2)),
    apresUneNuit: gainRelatif(lendemain),
    apresDeuxNuits: gainRelatif(nuit(lendemain, 3)),
  };
}
