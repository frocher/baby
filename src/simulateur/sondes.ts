import { appliquerSoin, epanouissementTotal, naitre, ouvrir, type EtatPartie, type MomentLocal, type OptionsDeSoin, type SoinId } from '../engine';

const LE = (jour: number): MomentLocal => ({ annee: 2026, mois: 3, jour, heure: 9, minute: 0 });

function gain(etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin): number {
  return epanouissementTotal(appliquerSoin(etat, soin, options).etat.epanouissement) - epanouissementTotal(etat.epanouissement);
}

function repeter(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin, fois: number): EtatPartie {
  let suivant = etat;
  for (let i = 0; i < fois; i += 1) suivant = appliquerSoin(suivant, soin, options).etat;
  return suivant;
}

/** Gain d'un jouet déjà utilisé, rapporté au gain d'un jouet neuf dans le même état du Bébé. */
function gainRelatif(etat: EtatPartie): number {
  return gain(etat, 'jouer', { objet: 'hochet' }) / gain(etat, 'jouer', { objet: 'jouet neuf' });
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
  const bebe = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, 1), LE(1));
  const hochet = { objet: 'hochet' };
  const lasse = repeter(bebe, 'jouer', hochet, 4);
  const lendemain = nuit(lasse, 2);
  return {
    troisiemeUtilisation: gainRelatif(repeter(bebe, 'jouer', hochet, 2)),
    apresUneNuit: gainRelatif(lendemain),
    apresDeuxNuits: gainRelatif(nuit(lendemain, 3)),
  };
}
