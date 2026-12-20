import { useId, useState, type ChangeEvent, type ComponentType } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ageDuBebe, type EtatPartie } from '../engine';
import { lireFichierExport, type RaisonDuRefus } from '../etat/instantane';
import { useJeu } from '../etat/store';
import { ANIMATIONS, TAILLES_DE_TEXTE } from '../etat/preferences';
import { ChoixUnique } from './accessibilite/ChoixUnique';
import { BoutonSon } from './BoutonSon';
import { useReglage } from './reglage';
import { exporterEtTelecharger } from './telechargement';

/**
 * Sections de l'écran Réglages, dans l'ordre d'affichage. Pour ajouter un réglage
 * (son #38, guidage de Mamie #35, taille du texte / police / animations #39) :
 * écrire un composant `Section…` qui lit et change chaque réglage avec `useReglage(cle)`
 * (affichage immédiat, enregistrement en arrière-plan), puis l'insérer dans cette liste.
 * Groupe d'options exclusives : `ChoixUnique` (radiogroup étiqueté, lignes de 44 px).
 */
const SECTIONS: ComponentType<ProprietesSection>[] = [SectionAffichage, SectionSon, SectionGuidage, SectionSauvegarde];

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

/** Taille du texte, police lisible et animations (#39), appliquées tout de suite à tout le jeu. */
function SectionAffichage() {
  const [tailleTexte, changerTaille] = useReglage('tailleTexte');
  const [policeLisible, changerPolice] = useReglage('policeLisible');
  const [animations, changerAnimations] = useReglage('animations');
  return (
    <section className="section-reglages" aria-labelledby="titre-affichage">
      <h2 id="titre-affichage">
        <FormattedMessage id="reglages.affichage" />
      </h2>
      <ChoixUnique
        titre={<FormattedMessage id="reglages.tailleTexte" />}
        options={TAILLES_DE_TEXTE.map((t) => ({ valeur: t, libelle: <FormattedMessage id={`reglages.tailleTexte.${t}`} /> }))}
        valeur={tailleTexte}
        changer={changerTaille}
      />
      <label className="reglage">
        <input type="checkbox" checked={policeLisible} onChange={(e) => changerPolice(e.target.checked)} />
        <FormattedMessage id="reglages.policeLisible" />
      </label>
      <ChoixUnique
        titre={<FormattedMessage id="reglages.animations" />}
        options={ANIMATIONS.map((a) => ({ valeur: a, libelle: <FormattedMessage id={`reglages.animations.${a}`} /> }))}
        valeur={animations}
        changer={changerAnimations}
      />
    </section>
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
  const [guidageMamie, changerGuidage] = useReglage('guidageMamie');
  return (
    <section className="section-reglages" aria-labelledby="titre-guidage">
      <h2 id="titre-guidage">
        <FormattedMessage id="reglages.mamie" />
      </h2>
      <label className="reglage">
        <input
          type="checkbox"
          checked={guidageMamie}
          onChange={(e) => changerGuidage(e.target.checked)}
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
      <PartieDAvantLImport />
    </section>
  );
}

/** La partie qu'a remplacée le dernier import : le Parent peut y revenir (la partie importée prend sa place). */
function PartieDAvantLImport() {
  const intl = useIntl();
  const avant = useJeu((s) => s.partieDAvantLImport);
  const restaurer = useJeu((s) => s.restaurerPartieDAvantLImport);
  if (!avant) return null;
  const { prenom, sexe, ageSemaines } = avant.bebe;
  const age = intl.formatMessage({ id: 'bebe.age' }, { ...ageDuBebe(ageSemaines), sexe });
  return (
    <div className="avant-import">
      <p>
        <FormattedMessage id="sauvegarde.avantImport" values={{ prenom, age }} />
      </p>
      <button type="button" onClick={() => void restaurer()}>
        <FormattedMessage id="sauvegarde.restaurer" values={{ prenom }} />
      </button>
    </div>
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
