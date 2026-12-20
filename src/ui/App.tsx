import { useEffect, useState } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { useJeu } from '../etat/store';
import { RegionDAnnonces } from './accessibilite/Annonces';
import { useFocusAuChangementDEcran } from './accessibilite/focus';
import { useAffichage } from './accessibilite/useAffichage';
import { EcranBoutique } from './Boutique';
import { Credits } from './Credits';
import { EcranAccueil } from './EcranAccueil';
import { EcranAlbum } from './EcranAlbum';
import { EcranFamille } from './EcranFamille';
import { EcranJournee } from './EcranJournee';
import { EcranNaissance } from './EcranNaissance';
import { EcranReglages } from './EcranReglages';
import { EcranRentree } from './EcranRentree';
import { Navigation, type Ecran } from './Navigation';

export function App() {
  return (
    <IntlProvider locale="fr" messages={fr}>
      <Jeu />
      <Credits />
      <RegionDAnnonces />
    </IntlProvider>
  );
}

function Jeu() {
  useAffichage();
  const statut = useJeu((s) => s.statut);
  const partie = useJeu((s) => s.partie);
  const demarrer = useJeu((s) => s.demarrer);
  const [accueilTermine, setAccueilTermine] = useState(false);
  const [ecran, setEcran] = useState<Ecran>('journee');
  // Après le Bulletin de Rentrée, le Parent passe à la Naissance du Bébé suivant.
  const [naissanceSuivante, setNaissanceSuivante] = useState(false);
  const enRentree = partie?.rentree != null;
  useEffect(() => {
    if (!enRentree) setNaissanceSuivante(false);
  }, [enRentree]);

  const reprendre = useJeu((s) => s.reprendre);
  // Accueil → Naissance → Journée, puis les onglets : le focus suit vers le titre du nouvel écran.
  const vue = partie
    ? enRentree && naissanceSuivante
      ? 'naissance'
      : ecran
    : ecran === 'reglages'
      ? ecran
      : accueilTermine
        ? 'naissance'
        : 'accueil';
  useFocusAuChangementDEcran(statut === 'chargement' ? undefined : vue);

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
  if (ecran === 'reglages') return <EcranReglages fermer={() => setEcran('journee')} />;
  if (!partie) {
    return accueilTermine ? (
      <EcranNaissance />
    ) : (
      <EcranAccueil onTermine={() => setAccueilTermine(true)} ouvrirReglages={() => setEcran('reglages')} />
    );
  }
  if (enRentree && naissanceSuivante) return <EcranNaissance partie={partie} />;
  const navigation = <Navigation ecran={ecran} onChange={setEcran} />;
  if (ecran === 'boutique') return <EcranBoutique partie={partie} navigation={navigation} />;
  if (ecran === 'rentree' && enRentree) {
    return (
      <>
        {navigation}
        <EcranRentree
          partie={partie}
          accueillirLeSuivant={() => {
            setEcran('journee');
            setNaissanceSuivante(true);
          }}
        />
      </>
    );
  }
  if (ecran === 'famille') {
    return (
      <>
        {navigation}
        <EcranFamille partie={partie} />
      </>
    );
  }
  return ecran === 'album' ? (
    <>
      {navigation}
      <EcranAlbum partie={partie} />
    </>
  ) : (
    <EcranJournee partie={partie} navigation={navigation} allerALaRentree={() => setEcran('rentree')} />
  );
}
