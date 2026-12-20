import type { EtatPartie, Jauges, LieuDeMamie } from './etat';
import { SOINS_GUIDES_PAR_MAMIE } from './regles';
import { effetDuSoin, SOINS_DISPONIBLES, soinPossible, soinTermineLaJournee, type SoinId } from './soins';

/**
 * Le Soin que Mamie met en évidence : celui qui remonte le plus la Jauge la plus basse.
 * Jamais le Coucher, qui finirait la Journée. Seulement pendant les premiers Soins
 * de la toute première Journée, et si le guidage est actif.
 */
export function soinConseille(etat: EtatPartie): SoinId | undefined {
  const { guidage, premiereJournee, soinsDonnes } = etat.mamie;
  if (!guidage || !premiereJournee || soinsDonnes >= SOINS_GUIDES_PAR_MAMIE) return undefined;
  const candidats = SOINS_DISPONIBLES.filter((soin) => !soinTermineLaJournee(soin) && soinPossible(etat, soin));
  const jaugesSoignables = (Object.keys(etat.jauges) as (keyof Jauges)[])
    .filter((jauge) => candidats.some((soin) => (effetDuSoin(soin)[jauge] ?? 0) > 0))
    .sort((a, b) => etat.jauges[a] - etat.jauges[b]);
  const plusBasse = jaugesSoignables[0];
  if (plusBasse === undefined) return undefined;
  const gain = (soin: SoinId) => effetDuSoin(soin)[plusBasse] ?? 0;
  return candidats.reduce<SoinId | undefined>(
    (meilleur, soin) => (gain(soin) > (meilleur === undefined ? 0 : gain(meilleur)) ? soin : meilleur),
    undefined,
  );
}

export function reglerGuidage(etat: EtatPartie, guidage: boolean): EtatPartie {
  return { ...etat, mamie: { ...etat.mamie, guidage } };
}

export interface ResultatVisite {
  etat: EtatPartie;
  /** Clé de la réplique de Mamie, à la première visite seulement (et si le guidage est actif). */
  replique?: string;
}

/** Le Parent ouvre la Boutique, l'Album, ou vit son premier Événement. */
export function visiter(etat: EtatPartie, lieu: LieuDeMamie): ResultatVisite {
  const { mamie } = etat;
  if (mamie.lieuxVisites.includes(lieu)) return { etat };
  const suivant = { ...etat, mamie: { ...mamie, lieuxVisites: [...mamie.lieuxVisites, lieu] } };
  return mamie.guidage ? { etat: suivant, replique: `mamie.premiereVisite.${lieu}` } : { etat: suivant };
}

/** Toutes les clés de texte de Mamie que le moteur peut émettre. */
export function clesDeTexteDeMamie(): string[] {
  const lieux: LieuDeMamie[] = ['boutique', 'album', 'evenement'];
  return [
    'mamie.trousseau.recitatif',
    'mamie.trousseau.bulle',
    'mamie.trousseau.voixOff',
    ...lieux.map((lieu) => `mamie.premiereVisite.${lieu}`),
    ...SOINS_DISPONIBLES.filter((soin) => !soinTermineLaJournee(soin)).map((soin) => `mamie.conseil.${soin}`),
  ];
}
