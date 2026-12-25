/**
 * Les illustrations à garder hors ligne (ADR 0004) : celles du Stade du Bébé et du Stade suivant.
 * Module pur : le téléchargement est dans `reserve.ts` et `useReserveDImages.ts`.
 */
import { MOIS_DE_FIN_DU_STADE, moisMinimum, PREMIERES_FOIS, STADES, type Stade } from '../../engine';
import { EXPRESSIONS_DE_CALQUE, fichierDuCalque, NOMS_DE_CALQUE } from '../apparence/recoloration';
import { MANIFESTE } from '../cases/manifeste';

function stadeAuMois(mois: number): Stade {
  return STADES.find((stade) => mois < MOIS_DE_FIN_DU_STADE[stade]) ?? '18-36';
}

/** Le Stade d'une scène : celui de sa clé, sinon celui où elle arrive au plus tôt. */
function stadeDeLaScene(cle: string): Stade {
  const morceaux = cle.split('.');
  const [genre, id] = morceaux;
  const nomme = STADES.find((stade) => morceaux.includes(stade));
  if (nomme) return nomme;
  const premiereFois = genre === 'premiereFois' && PREMIERES_FOIS.find((p) => p === id);
  if (premiereFois) return stadeAuMois(moisMinimum(premiereFois));
  if (genre === 'anniversaire') return stadeAuMois(Number(id) * 12);
  return genre === 'rentree' ? '18-36' : '0-6';
}

/** Les images d'un Stade : ses calques (le filet de sécurité d'abord), puis ses scènes et leurs masques. */
export function imagesDuStade(stade: Stade): string[] {
  const calques = EXPRESSIONS_DE_CALQUE.flatMap((expression) => NOMS_DE_CALQUE.map((nom) => fichierDuCalque(nom, { stade, expression })));
  const scenes = Object.entries(MANIFESTE)
    .filter(([cle]) => stadeDeLaScene(cle) === stade)
    .flatMap(([, { scene, masques }]) => [scene, ...Object.values(masques)]);
  return [...new Set([...calques, ...scenes])];
}

/** Le Stade du Bébé, puis le suivant (après le dernier, celui du Bébé d'après) ; avant la Naissance, le premier seul. */
export function imagesAGarder(stade: Stade | undefined): string[] {
  if (!stade) return imagesDuStade('0-6');
  const suivant = STADES[(STADES.indexOf(stade) + 1) % STADES.length]!;
  return [...imagesDuStade(stade), ...imagesDuStade(suivant)];
}
