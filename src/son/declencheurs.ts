import { estUnImprevu, estUnPetitBonheur, type EtatPartie, type SoinId } from '../engine';
import type { BruitageId } from './bruitages';

/** Un Bruitage, ou la berceuse en boîte à musique (seule musique du jeu). */
export type SonId = BruitageId | 'berceuse';

/** Les onomatopées écrites dans les Cases qui se font aussi entendre (les « Zzz… » restent muets). */
const SON_DE_L_ONOMATOPEE: Partial<Record<SoinId, BruitageId>> = {
  calin: 'onomatopee-ding',
  nourrir: 'onomatopee-plop',
  bain: 'onomatopee-ploc',
  jouer: 'onomatopee-boing',
};

/**
 * Sons qui accompagnent le passage d'une partie à la suivante.
 * Aucune musique pendant la Journée : la berceuse ne vient qu'avec le Coucher.
 * À la Rentrée, la prime du Bulletin tinte et chaque paquet cadeau s'ouvre dans un froissement.
 */
export function sonsAJouer(avant: EtatPartie | undefined, apres: EtatPartie | undefined): SonId[] {
  if (!apres || avant === apres) return [];
  if (!avant) return ['page-tourne'];

  // Journée suivante : la Planche d'hier se tourne, celle du jour commence vide.
  if (avant.journee.jour && apres.journee.jour !== avant.journee.jour) return ['page-tourne'];

  const sons: SonId[] = [];
  if (apres.sous < avant.sous) sons.push('achat');
  if (avant.rentree?.etape === 'devinette' && apres.rentree?.etape === 'bulletin') sons.push('sous');
  const paquets = (etat: EtatPartie) => (etat.rentree?.etape === 'bulletin' ? etat.rentree.paquetsOuverts : 0);
  if (paquets(apres) > paquets(avant)) sons.push('paquet-cadeau');
  const nouvelles = apres.journee.journal.slice(avant.journee.journal.length);
  if (nouvelles.length > 0) sons.push('case-pose');
  const onomatopee = nouvelles[0]?.soin && SON_DE_L_ONOMATOPEE[nouvelles[0].soin];
  if (onomatopee) sons.push(onomatopee);
  if (apres.premieresFois.length > avant.premieresFois.length) sons.push('premiere-fois');
  if (nouvelles.some(estUnImprevu)) sons.push('imprevu');
  if (nouvelles.some(estUnPetitBonheur)) sons.push('petit-bonheur');
  if (apres.journee.terminee && !avant.journee.terminee) sons.push('berceuse');
  return sons;
}
