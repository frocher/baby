import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { sceneSpeciale } from '../engine';
import { Illustration } from './cases/Illustration';

/** Variantes de la voix off de « C'est le grand jour », tirées hors partie (aucun hasard n'est encore semé). */
const VARIANTES_DU_GRAND_JOUR = 3;

/**
 * Premier lancement : l'écran-titre, puis la Case d'ouverture qui précède la Naissance.
 * Affiché seulement tant qu'aucune partie n'est sauvegardée.
 */
export function EcranAccueil({ onTermine, ouvrirReglages }: { onTermine: () => void; ouvrirReglages: () => void }) {
  const [etape, setEtape] = useState<'titre' | 'ouverture'>('titre');
  const [variante] = useState(() => 1 + Math.floor(Math.random() * VARIANTES_DU_GRAND_JOUR));

  if (etape === 'ouverture') {
    return (
      <main className="accueil">
        <article className="case case-ouverture format-paysage" data-testid="case-ouverture" data-format="paysage">
          <div className="texte-case">
            <p className="recitatif">
              <FormattedMessage id="ouverture.recitatif" />
            </p>
            <Illustration scene={sceneSpeciale({ type: 'grandJour' })} expression="content" />
            <p className="voix-off">
              <FormattedMessage id={`ouverture.voixOff.${variante}`} />
            </p>
          </div>
        </article>
        <button type="button" className="principal" autoFocus onClick={onTermine}>
          <FormattedMessage id="ouverture.continuer" />
        </button>
      </main>
    );
  }

  return (
    <main className="accueil">
      <header>
        <h1>
          <FormattedMessage id="app.titre" />
        </h1>
        <p className="sous-titre">
          <FormattedMessage id="app.sousTitre" />
        </p>
      </header>
      <button type="button" className="principal" onClick={() => setEtape('ouverture')}>
        <FormattedMessage id="accueil.commencer" />
      </button>
      {/* Lien discret vers l'import, dans les Réglages (au premier lancement seulement). */}
      <button type="button" className="lien" onClick={ouvrirReglages}>
        <FormattedMessage id="sauvegarde.dejaUneSauvegarde" />
      </button>
    </main>
  );
}
