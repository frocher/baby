import { useEffect, useRef } from 'react';

/**
 * Après un changement d'écran, le focus va au titre du nouvel écran : l'élément marqué
 * `data-titre-ecran`, sinon le premier `<h1>`. Sans cela il retomberait sur `<body>`
 * et le lecteur d'écran ne dirait rien.
 */
export function focaliserLeTitre() {
  const titre = document.querySelector<HTMLElement>('[data-titre-ecran]') ?? document.querySelector<HTMLElement>('h1');
  if (!titre) return;
  if (!titre.hasAttribute('tabindex')) titre.setAttribute('tabindex', '-1');
  titre.focus();
}

/**
 * Focalise le titre de l'écran à chaque changement de `ecran`. `undefined` (chargement)
 * est ignoré, et la première valeur connue aussi : un simple rechargement ne déplace pas le focus.
 */
export function useFocusAuChangementDEcran(ecran: string | undefined) {
  const precedent = useRef<string>(undefined);
  useEffect(() => {
    if (ecran === undefined) return;
    const avant = precedent.current;
    precedent.current = ecran;
    if (avant !== undefined && avant !== ecran) focaliserLeTitre();
  }, [ecran]);
}
