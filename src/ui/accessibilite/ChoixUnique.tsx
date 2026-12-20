import { useId, type ReactNode } from 'react';

/**
 * Un groupe de boutons radio étiqueté (`role="radiogroup"`), chaque option sur une ligne de
 * 44 px cliquable en entier. Les flèches du clavier passent d'une option à l'autre (natif).
 */
export function ChoixUnique<T extends string>({
  titre,
  options,
  valeur,
  changer,
}: {
  titre: ReactNode;
  options: readonly { valeur: T; libelle: ReactNode }[];
  valeur: T;
  changer: (valeur: T) => void;
}) {
  const id = useId();
  return (
    <div className="choix-unique" role="radiogroup" aria-labelledby={`${id}-titre`}>
      <p id={`${id}-titre`} className="titre-choix">
        {titre}
      </p>
      {options.map((option) => (
        <label key={option.valeur} className="reglage">
          <input type="radio" name={id} checked={option.valeur === valeur} onChange={() => changer(option.valeur)} />
          {option.libelle}
        </label>
      ))}
    </div>
  );
}
