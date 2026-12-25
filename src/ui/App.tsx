import { useEffect, useState } from 'react';
import { FormattedMessage, IntlProvider } from 'react-intl';
import fr from '../i18n/fr.json';
import { stadeDe } from '../engine';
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
import { useReserveDImages } from './horsLigne/useReserveDImages';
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

/** Ce qu'affiche le jeu : un écran de la Navigation, ou l'accueil et la Naissance qui les précèdent. */
type Vue = Ecran | 'accueil' | 'naissance';

/** Accueil → Naissance → Journée, puis les onglets ; après le Bulletin, la Naissance du Bébé suivant. */
function vueDuJeu(etat: { avecPartie: boolean; enRentree: boolean; ecran: Ecran; accueilTermine: boolean; naissanceSuivante: boolean }): Vue {
  const { avecPartie, enRentree, ecran, accueilTermine, naissanceSuivante } = etat;
  if (ecran === 'reglages') return 'reglages';
  if (!avecPartie) return accueilTermine ? 'naissance' : 'accueil';
  if (enRentree && naissanceSuivante) return 'naissance';
  if (ecran === 'rentree' && !enRentree) return 'journee';
  return ecran;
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
  useReserveDImages(statut !== 'chargement', partie && stadeDe(partie));
  useEffect(() => {
    if (!enRentree) setNaissanceSuivante(false);
  }, [enRentree]);

  const reprendre = useJeu((s) => s.reprendre);
  const vue = vueDuJeu({ avecPartie: partie !== undefined, enRentree, ecran, accueilTermine, naissanceSuivante });
  // Le focus suit vers le titre du nouvel écran.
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
  if (vue === 'reglages') return <EcranReglages fermer={() => setEcran('journee')} />;
  if (vue === 'accueil') return <EcranAccueil onTermine={() => setAccueilTermine(true)} ouvrirReglages={() => setEcran('reglages')} />;
  if (vue === 'naissance') return <EcranNaissance partie={enRentree ? partie : undefined} />;
  if (!partie) return null;
  const navigation = <Navigation ecran={ecran} onChange={setEcran} />;
  switch (vue) {
    case 'boutique':
      return <EcranBoutique partie={partie} navigation={navigation} />;
    case 'rentree':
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
    case 'famille':
      return (
        <>
          {navigation}
          <EcranFamille partie={partie} />
        </>
      );
    case 'album':
      return (
        <>
          {navigation}
          <EcranAlbum partie={partie} />
        </>
      );
    case 'journee':
      return <EcranJournee partie={partie} navigation={navigation} allerALaRentree={() => setEcran('rentree')} />;
  }
}
