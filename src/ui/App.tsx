import { useEffect, useState } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { useJeu } from '../etat/store';
import { Credits } from './Credits';
import { EcranAccueil } from './EcranAccueil';
import { EcranAlbum } from './EcranAlbum';
import { EcranJournee } from './EcranJournee';
import { EcranNaissance } from './EcranNaissance';
import { EcranReglages } from './EcranReglages';
import { Navigation, type Ecran } from './Navigation';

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
  const [accueilTermine, setAccueilTermine] = useState(false);
  const [ecran, setEcran] = useState<Ecran>('journee');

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
  const navigation = <Navigation ecran={ecran} onChange={setEcran} />;
  if (!partie) {
    return accueilTermine ? <EcranNaissance /> : <EcranAccueil onTermine={() => setAccueilTermine(true)} />;
  }
  return (
    <>
      {ecran === 'journee' && <EcranJournee partie={partie} navigation={navigation} />}
      {ecran !== 'journee' && navigation}
      {ecran === 'album' && <EcranAlbum partie={partie} />}
      {ecran === 'reglages' && <EcranReglages partie={partie} />}
    </>
  );
}
