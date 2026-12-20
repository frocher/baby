import { useEffect, useState } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { useJeu } from '../etat/store';
import { Credits } from './Credits';
import { EcranAlbum } from './EcranAlbum';
import { EcranJournee } from './EcranJournee';
import { EcranNaissance } from './EcranNaissance';
import { EcranReglages } from './EcranReglages';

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
  const [ecran, setEcran] = useState<'jeu' | 'reglages' | 'album'>('jeu');
  const ouvrirReglages = () => setEcran('reglages');

  const reprendre = useJeu((s) => s.reprendre);

  useEffect(() => {
    void demarrer();
  }, [demarrer]);

  // Le jeu resté ouvert pendant la nuit : la Journée suivante s'ouvre au retour sur l'onglet.
  useEffect(() => {
    const auRetour = () => {
      if (document.visibilityState === 'visible') void reprendre();
    };
    document.addEventListener('visibilitychange', auRetour);
    return () => document.removeEventListener('visibilitychange', auRetour);
  }, [reprendre]);

  if (statut === 'chargement') {
    return (
      <p className="chargement" role="status">
        <FormattedMessage id="app.chargement" />
      </p>
    );
  }
  if (ecran === 'reglages') return <EcranReglages fermer={() => setEcran('jeu')} />;
  if (ecran === 'album' && partie) return <EcranAlbum partie={partie} fermer={() => setEcran('jeu')} />;
  return partie ? (
    <EcranJournee partie={partie} ouvrirReglages={ouvrirReglages} ouvrirAlbum={() => setEcran('album')} />
  ) : (
    <EcranNaissance ouvrirReglages={ouvrirReglages} />
  );
}
