import { useEffect, useState } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { useJeu } from '../etat/store';
import { EcranJournee } from './EcranJournee';
import { EcranNaissance } from './EcranNaissance';
import { EcranReglages } from './EcranReglages';

export function App() {
  return (
    <IntlProvider locale="fr" messages={fr}>
      <Jeu />
    </IntlProvider>
  );
}

function Jeu() {
  const statut = useJeu((s) => s.statut);
  const partie = useJeu((s) => s.partie);
  const demarrer = useJeu((s) => s.demarrer);
  const [ecran, setEcran] = useState<'jeu' | 'reglages'>('jeu');
  const ouvrirReglages = () => setEcran('reglages');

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
  if (ecran === 'reglages') return <EcranReglages fermer={() => setEcran('jeu')} />;
  return partie ? (
    <EcranJournee partie={partie} ouvrirReglages={ouvrirReglages} />
  ) : (
    <EcranNaissance ouvrirReglages={ouvrirReglages} />
  );
}
