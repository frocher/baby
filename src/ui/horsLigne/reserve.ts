/** Remplit la réserve d'illustrations. Module pur : le cache du navigateur est branché dans `useReserveDImages.ts`. */

const TELECHARGEMENTS_EN_PARALLELE = 4;

/** Télécharge les images absentes de la réserve. Une image qui échoue sera redemandée la prochaine fois. */
export async function remplirLaReserve(
  reserve: { match(url: string): Promise<unknown>; add(url: string): Promise<void> },
  urls: readonly string[],
  arret: AbortSignal,
): Promise<void> {
  const file = [...urls];
  const telecharger = async () => {
    while (!arret.aborted) {
      const url = file.shift();
      if (url === undefined) return;
      if (await reserve.match(url)) continue;
      await reserve.add(url).catch(() => undefined);
    }
  };
  await Promise.all(Array.from({ length: TELECHARGEMENTS_EN_PARALLELE }, telecharger));
}
