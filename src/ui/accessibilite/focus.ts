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

/** Focalise le titre de l'écran à chaque changement de `ecran` (pas au premier affichage). */
export function useFocusAuChangementDEcran(ecran: unknown) {
  const premier = useRef(true);
  useEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    focaliserLeTitre();
  }, [ecran]);
}
