import { FormattedMessage } from 'react-intl';
import type { EtatPartie } from '../engine';
import { useJeu } from '../etat/store';

/** Réglages : pour l'instant le seul guidage de Mamie (l'écran complet arrive avec #37). */
export function EcranReglages({ partie }: { partie: EtatPartie }) {
  return (
    <main className="reglages">
      <h1>
        <FormattedMessage id="reglages.titre" />
      </h1>
      <ReglageGuidage actif={partie.mamie.guidage} />
    </main>
  );
}

export function ReglageGuidage({ actif }: { actif: boolean }) {
  const reglerGuidage = useJeu((s) => s.reglerGuidage);
  return (
    <label className="reglage">
      <input type="checkbox" checked={actif} onChange={(e) => void reglerGuidage(e.target.checked)} />
      <FormattedMessage id="reglages.guidageMamie" />
    </label>
  );
}
