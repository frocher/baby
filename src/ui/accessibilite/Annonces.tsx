import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * Les annonces polies du lecteur d'écran (`aria-live="polite"`) : une seule région, toujours
 * montée (une région insérée déjà remplie n'est pas lue), où n'importe quel écran dépose une
 * phrase avec `annoncer(texte)`. Nouvelles Cases, Imprévus, Premières fois, achats…
 */
let annonce = '';
let compteur = 0;
const abonnes = new Set<() => void>();

export function annoncer(texte: string) {
  // Une annonce identique à la précédente doit être relue : on change la clé du nœud.
  annonce = texte;
  compteur += 1;
  for (const prevenir of abonnes) prevenir();
}

function sAbonner(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => abonnes.delete(prevenir);
}

/** À monter une seule fois, dans `App`. */
export function RegionDAnnonces() {
  const etat = useSyncExternalStore(sAbonner, () => compteur);
  return (
    <div className="visuellement-cache" aria-live="polite" data-testid="annonces">
      {etat > 0 && <p key={etat}>{annonce}</p>}
    </div>
  );
}

/**
 * Annonce ce qui s'ajoute à une liste (les Cases d'une Planche, par exemple) : rien au premier
 * affichage ni quand la liste rétrécit (nouvelle Journée), seulement les nouveaux éléments.
 */
export function useAnnoncerLesAjouts<T>(elements: readonly T[], decrire: (ajouts: readonly T[]) => string) {
  const deja = useRef(elements.length);
  useEffect(() => {
    const avant = deja.current;
    deja.current = elements.length;
    if (elements.length > avant) annoncer(decrire(elements.slice(avant)));
  }, [elements]);
}
