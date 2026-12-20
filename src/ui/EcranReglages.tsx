import { useId, useState, type ChangeEvent, type ComponentType } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ageDuBebe, type EtatPartie } from '../engine';
import { lireFichierExport, type RaisonDuRefus } from '../etat/instantane';
import { useJeu } from '../etat/store';
import { BoutonSon } from './BoutonSon';
import { exporterEtTelecharger } from './telechargement';

/**
 * Sections de l'écran Réglages, dans l'ordre d'affichage. Pour ajouter un réglage
 * (son #38, guidage de Mamie #35, taille du texte / police / animations #39) :
 * écrire un composant `Section…` qui lit `useJeu((s) => s.preferences.reglages)` et
 * appelle `modifierReglages`, puis l'insérer dans cette liste.
 */
const SECTIONS: ComponentType<ProprietesSection>[] = [SectionSon, SectionGuidage, SectionSauvegarde];

interface ProprietesSection {
  /** Revient à l'écran précédent (après un import, par exemple). */
  fermer: () => void;
}

export function EcranReglages({ fermer }: { fermer: () => void }) {
  const partie = useJeu((s) => s.partie);
  return (
    <main className="reglages">
      <header>
        <h1>
          <FormattedMessage id="reglages.titre" />
        </h1>
        <button type="button" onClick={fermer}>
          <FormattedMessage id={partie ? 'reglages.retourJournee' : 'reglages.retourNaissance'} />
        </button>
      </header>
      {SECTIONS.map((Section, i) => (
        <Section key={i} fermer={fermer} />
      ))}
    </main>
  );
}

/** Le son (#38) : même bouton que dans l'en-tête de la Journée. */
function SectionSon() {
  return (
    <section className="section-reglages" aria-labelledby="titre-son">
      <h2 id="titre-son">
        <FormattedMessage id="reglages.son" />
      </h2>
      <BoutonSon />
    </section>
  );
}

/** Le guidage de Mamie (#35) : Soin conseillé et répliques de première visite. */
function SectionGuidage() {
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const modifierReglages = useJeu((s) => s.modifierReglages);
  return (
    <section className="section-reglages" aria-labelledby="titre-guidage">
      <h2 id="titre-guidage">
        <FormattedMessage id="reglages.mamie" />
      </h2>
      <label className="reglage">
        <input
          type="checkbox"
          checked={guidageMamie}
          onChange={(e) => void modifierReglages({ guidageMamie: e.target.checked })}
        />
        <FormattedMessage id="reglages.guidageMamie" />
      </label>
    </section>
  );
}

function SectionSauvegarde({ fermer }: ProprietesSection) {
  const intl = useIntl();
  const partie = useJeu((s) => s.partie);
  const dernierExport = useJeu((s) => s.preferences.sauvegarde.dernierExport);
  const exporter = useJeu((s) => s.exporter);
  return (
    <section className="section-reglages" aria-labelledby="titre-sauvegarde">
      <h2 id="titre-sauvegarde">
        <FormattedMessage id="sauvegarde.titre" />
      </h2>
      <p>
        <FormattedMessage id="sauvegarde.explication" />
      </p>
      <p>
        {dernierExport ? (
          <FormattedMessage
            id="sauvegarde.dernierExport"
            values={{ date: intl.formatDate(dernierExport, { dateStyle: 'long' }) }}
          />
        ) : (
          <FormattedMessage id="sauvegarde.jamaisExportee" />
        )}
      </p>
      {partie && (
        <button type="button" onClick={() => void exporterEtTelecharger(exporter)}>
          <FormattedMessage id="sauvegarde.exporter" />
        </button>
      )}
      <ImportDeSauvegarde apresImport={fermer} />
    </section>
  );
}

type Import = { etape: 'choix' } | { etape: 'refus'; raison: RaisonDuRefus } | { etape: 'confirmation'; partie: EtatPartie };

/** Import d'un fichier : validé, puis confirmé ; l'ancienne partie devient la copie de secours. */
function ImportDeSauvegarde({ apresImport }: { apresImport: () => void }) {
  const intl = useIntl();
  const idChamp = useId();
  const actuelle = useJeu((s) => s.partie);
  const importer = useJeu((s) => s.importer);
  const [etat, setEtat] = useState<Import>({ etape: 'choix' });

  async function choisir(e: ChangeEvent<HTMLInputElement>) {
    const champ = e.currentTarget;
    const fichier = champ.files?.[0];
    champ.value = '';
    if (!fichier) return;
    const lu = lireFichierExport(await fichier.text());
    setEtat(lu.ok ? { etape: 'confirmation', partie: lu.partie } : { etape: 'refus', raison: lu.raison });
  }

  async function confirmer(partie: EtatPartie) {
    await importer(partie);
    setEtat({ etape: 'choix' });
    apresImport();
  }

  return (
    <div className="import">
      <label htmlFor={idChamp}>
        <FormattedMessage id="sauvegarde.importer" />
      </label>
      <input id={idChamp} type="file" accept=".json,application/json" onChange={(e) => void choisir(e)} />
      {etat.etape === 'refus' && (
        <p className="refus" role="alert">
          <FormattedMessage id={`sauvegarde.refus.${etat.raison}`} />
        </p>
      )}
      {etat.etape === 'confirmation' && (
        <div className="confirmation" role="group">
          <p>
            <FormattedMessage
              id={actuelle ? 'sauvegarde.confirmerRemplacement' : 'sauvegarde.confirmerReprise'}
              values={{
                actuel: actuelle?.bebe.prenom,
                prenom: etat.partie.bebe.prenom,
                age: intl.formatMessage(
                  { id: 'bebe.age' },
                  { ...ageDuBebe(etat.partie.bebe.ageSemaines), sexe: etat.partie.bebe.sexe },
                ),
              }}
            />
          </p>
          <button type="button" onClick={() => void confirmer(etat.partie)}>
            <FormattedMessage id={actuelle ? 'sauvegarde.remplacer' : 'sauvegarde.reprendre'} />
          </button>
          <button type="button" onClick={() => setEtat({ etape: 'choix' })}>
            <FormattedMessage id="sauvegarde.annuler" />
          </button>
        </div>
      )}
    </div>
  );
}
