import { useEffect } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { useJeu } from '../etat/store';
import { Credits } from './Credits';
import { EcranJournee } from './EcranJournee';
import { EcranNaissance } from './EcranNaissance';

export function App() {
  return (
    <IntlProvider locale="fr" messages={fr}>
      <Jeu />
      <Credits />
    </IntlProvider>
  );
}

function Jeu() {
  const statut = useJeu((s) => s.statut);
  const partie = useJeu((s) => s.partie);
  const demarrer = useJeu((s) => s.demarrer);

  useEffect(() => {
    void demarrer();
  }, [demarrer]);

  if (statut === 'chargement') {
    return (
      <p className="chargement" role="status">
        <FormattedMessage id="app.chargement" />
      </p>
    );
  }
  return partie ? <EcranJournee partie={partie} /> : <EcranNaissance />;
}
