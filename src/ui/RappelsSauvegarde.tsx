import { useSyncExternalStore } from 'react';
import { FormattedMessage } from 'react-intl';
import { sceneSpeciale, type EtatPartie } from '../engine';
import { Illustration, portraitDe } from './cases/Illustration';
import { useJeu } from '../etat/store';
import { rappelExport } from '../etat/suivi';
import { installationPossible, installer, sAbonnerInstallation } from './installation';
import { exporterEtTelecharger } from './telechargement';

/** Case de fin du premier Coucher (même forcé) : invite à installer le jeu (spec §10.4). Hors du Journal. */
export function InvitationInstallation({ partie }: { partie: EtatPartie }) {
  const enAttente = useJeu((s) => s.preferences.sauvegarde.invitationInstallation);
  const fermer = useJeu((s) => s.fermerInvitationInstallation);
  const possible = useSyncExternalStore(sAbonnerInstallation, installationPossible);
  if (!enAttente) return null;
  const valeurs = { prenom: partie.bebe.prenom };
  return (
    <section className="case case-speciale" aria-labelledby="titre-installation">
      <h3 id="titre-installation" className="recitatif">
        <FormattedMessage id="installation.titre" values={valeurs} />
      </h3>
      <Illustration scene={sceneSpeciale({ type: 'finDuPremierCoucher' })} portrait={portraitDe(partie)} expression="dort" />
      <p className="voix-off">
        <FormattedMessage id="installation.texte" values={valeurs} />
      </p>
      {possible ? (
        <button type="button" onClick={() => void installer().then(fermer)}>
          <FormattedMessage id="installation.installer" />
        </button>
      ) : (
        <p className="astuce">
          <FormattedMessage id="installation.astuce" />
        </p>
      )}
      <button type="button" onClick={() => void fermer()}>
        <FormattedMessage id="installation.compris" />
      </button>
    </section>
  );
}

/** Rappel d'export toutes les 7 Journées jouées et à chaque Rentrée, reportable d'un toucher. */
export function RappelExport({ partie }: { partie: EtatPartie }) {
  const rappel = useJeu((s) => rappelExport(s.preferences.sauvegarde));
  const exporter = useJeu((s) => s.exporter);
  const reporter = useJeu((s) => s.reporterRappelExport);
  if (!rappel) return null;
  return (
    <aside className="rappel-export" role="status">
      <p>
        <FormattedMessage id={`rappelExport.${rappel}`} values={{ prenom: partie.bebe.prenom }} />
      </p>
      <button type="button" onClick={() => void exporterEtTelecharger(exporter)}>
        <FormattedMessage id="rappelExport.exporter" />
      </button>
      <button type="button" onClick={() => void reporter()}>
        <FormattedMessage id="rappelExport.plusTard" />
      </button>
    </aside>
  );
}
