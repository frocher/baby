import { useState } from 'react';
import type { Reglages } from '../etat/preferences';
import { useJeu } from '../etat/store';

/**
 * Un réglage pour un champ de formulaire : la valeur choisie s'affiche tout de suite,
 * pendant que le store l'enregistre (sinon une case cochée se décocherait le temps de l'écriture).
 */
export function useReglage<K extends keyof Reglages>(cle: K): [Reglages[K], (valeur: Reglages[K]) => void] {
  const enregistre = useJeu((s) => s.preferences.reglages[cle]);
  const modifierReglages = useJeu((s) => s.modifierReglages);
  const [choisi, setChoisi] = useState<{ valeur: Reglages[K] }>();
  function changer(valeur: Reglages[K]) {
    setChoisi({ valeur });
    void modifierReglages({ [cle]: valeur }).finally(() => setChoisi(undefined));
  }
  return [choisi ? choisi.valeur : enregistre, changer];
}
