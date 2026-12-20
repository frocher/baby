import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Une feuille modale accessible, sur le `<dialog>` natif ouvert par `showModal()` : le reste
 * de la page devient inerte (le focus ne s'en échappe pas), Échap la ferme, et à la fermeture
 * le focus revient à l'élément qui l'avait ouverte. Elle doit toujours offrir un bouton
 * « Fermer » (aucun geste obligatoire) : `entete` le reçoit à côté du titre.
 */
export function Feuille({
  ouverte,
  fermer,
  titre,
  boutonFermer,
  className,
  children,
}: {
  ouverte: boolean;
  fermer: () => void;
  titre: ReactNode;
  boutonFermer: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitre = useId();

  useEffect(() => {
    const dialogue = ref.current;
    if (!dialogue) return;
    if (ouverte && !dialogue.open) dialogue.showModal();
    if (!ouverte && dialogue.open) dialogue.close();
  }, [ouverte]);

  return (
    <dialog
      ref={ref}
      className={['feuille', className].filter(Boolean).join(' ')}
      aria-labelledby={idTitre}
      // Échap : c'est React qui ferme (l'état reste la seule source de vérité).
      onCancel={(e) => {
        e.preventDefault();
        fermer();
      }}
      // L'événement close arrive après coup : l'ignorer si la feuille a déjà été rouverte.
      onClose={() => {
        if (!ref.current?.open) fermer();
      }}
    >
      {ouverte && (
        <>
          <div className="feuille-en-tete">
            <h2 id={idTitre}>{titre}</h2>
            <button type="button" onClick={fermer}>
              {boutonFermer}
            </button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
