/** Remplit en arrière-plan le cache des illustrations, pour que le jeu reste illustré hors ligne (ADR 0004). */
import { useEffect } from 'react';
import type { Stade } from '../../engine';
import { CACHE_DES_IMAGES } from './cache';
import { imagesAGarder } from './images';
import { remplirLaReserve } from './reserve';

/**
 * Garde sous la main les images du Stade et du suivant ; reprend au retour du réseau.
 * `pret` : la sauvegarde est lue ; `stade` : aucun avant la Naissance.
 */
export function useReserveDImages(pret: boolean, stade: Stade | undefined): void {
  useEffect(() => {
    if (!pret || !('serviceWorker' in navigator) || !('caches' in window)) return;
    const arret = new AbortController();
    const remplir = async () => {
      // Le code du jeu passe d'abord ; sans service worker, la réserve ne servirait à rien.
      await navigator.serviceWorker.ready;
      const urls = imagesAGarder(stade).map((chemin) => new URL(`${import.meta.env.BASE_URL}${chemin}`, document.baseURI).href);
      await remplirLaReserve(await caches.open(CACHE_DES_IMAGES), urls, arret.signal);
    };
    const lancer = () => void remplir().catch(() => undefined);
    lancer();
    window.addEventListener('online', lancer, { signal: arret.signal });
    return () => arret.abort();
  }, [pret, stade]);
}
