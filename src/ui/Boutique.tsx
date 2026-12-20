import { useEffect, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  achatPossible,
  CONSOMMABLES,
  consommablesARacheter,
  enVente,
  EQUIPEMENTS,
  journeesRestantes,
  possede,
  prix,
  qualiteDeLEmplacement,
  refaireLePlein,
  type Article,
  type Consommable,
  type Emplacement,
  type EquipementId,
  type EtatPartie,
} from '../engine';
import { useJeu } from '../etat/store';
import { EnTete } from './EcranJournee';

const EMPLACEMENTS: readonly Emplacement[] = ['couchage', 'tableALanger', 'baignoire', 'repas', 'poussette', 'pot'];

/** La Boutique, ouverte à tout moment : acheter ne consomme pas de temps. */
export function EcranBoutique({ partie, navigation }: { partie: EtatPartie; navigation: ReactNode }) {
  return (
    <div className="journee ecran-boutique">
      <EnTete partie={partie} />
      {navigation}
      <Boutique partie={partie} />
    </div>
  );
}

function Boutique({ partie }: { partie: EtatPartie }) {
  const refaire = useJeu((s) => s.refaireLePlein);
  const visiter = useJeu((s) => s.visiter);
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const [replique, setReplique] = useState<string>();
  const consommables = CONSOMMABLES.filter((c) => enVente(partie, c));
  // Le bouton n'est actif que s'il achèterait vraiment quelque chose.
  const pleinPossible = refaireLePlein(partie) !== partie;
  const valeurs = { prenom: partie.bebe.prenom, sexe: partie.bebe.sexe };

  // Mamie a une réplique pour la toute première visite de la Boutique.
  useEffect(() => {
    void visiter('boutique').then((cle) => {
      if (cle) setReplique(cle);
    });
  }, [visiter]);

  return (
    <main className="planche boutique" id="boutique">
      <h2 data-titre-ecran>
        <FormattedMessage id="ecran.boutique" />
      </h2>
      {replique && guidageMamie && (
        <p className="mamie-replique" role="status">
          <FormattedMessage id={replique} values={valeurs} />
        </p>
      )}
      <RappelDeMamie partie={partie} />

      <section aria-labelledby="boutique-consommables">
        <div className="rayon-en-tete">
          <h3 id="boutique-consommables">
            <FormattedMessage id="boutique.consommables" />
          </h3>
          <button type="button" className="refaire-le-plein" disabled={!pleinPossible} onClick={() => void refaire()}>
            <FormattedMessage id="boutique.refaireLePlein" />
          </button>
        </div>
        <ul className="rayon">
          {consommables.map((c) => (
            <li key={c} className="article">
              <h4>
                <FormattedMessage id={`consommable.${c}`} />
              </h4>
              <p className="lot">
                <FormattedMessage id={`lot.${c}`} />
              </p>
              <p className="restantes">
                <FormattedMessage id="boutique.journeesRestantes" values={{ journees: journeesRestantes(partie, c) ?? 0 }} />
              </p>
              <BoutonAcheter partie={partie} article={c} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="boutique-equipement">
        <h3 id="boutique-equipement">
          <FormattedMessage id="boutique.equipement" />
        </h3>
        {EMPLACEMENTS.map((emplacement) => (
          <Emplacement key={emplacement} partie={partie} emplacement={emplacement} />
        ))}
      </section>
    </main>
  );
}

function Emplacement({ partie, emplacement }: { partie: EtatPartie; emplacement: Emplacement }) {
  const objets = (Object.keys(EQUIPEMENTS) as EquipementId[]).filter(
    (objet) => EQUIPEMENTS[objet].emplacement === emplacement && (enVente(partie, objet) || possede(partie, objet)),
  );
  if (objets.length === 0) return null;
  const utilisee = qualiteDeLEmplacement(partie, emplacement);
  const titre = `boutique-emplacement-${emplacement}`;
  return (
    <section className="emplacement" aria-labelledby={titre}>
      <h4 id={titre}>
        <FormattedMessage id={`emplacement.${emplacement}`} />
      </h4>
      <p className="qualite-utilisee">
        {utilisee ? (
          <FormattedMessage id="boutique.utilise" values={{ qualite: <FormattedMessage id={`qualite.${utilisee}`} /> }} />
        ) : (
          <FormattedMessage id="boutique.aucunEquipement" />
        )}
      </p>
      <ul className="rayon">
        {objets.map((objet) => (
          <li key={objet} className="article">
            <h5>
              <FormattedMessage id={`objet.${objet}`} />
            </h5>
            <p className={`qualite qualite-${EQUIPEMENTS[objet].qualite}`}>
              <FormattedMessage id={`qualite.${EQUIPEMENTS[objet].qualite}`} />
            </p>
            {possede(partie, objet) ? (
              <p className="possede">
                <FormattedMessage id="boutique.possede" />
              </p>
            ) : (
              <BoutonAcheter partie={partie} article={objet} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function BoutonAcheter({ partie, article }: { partie: EtatPartie; article: Article }) {
  const acheter = useJeu((s) => s.acheter);
  return (
    <button type="button" disabled={!achatPossible(partie, article)} onClick={() => void acheter(article)}>
      <FormattedMessage id="boutique.acheter" values={{ prix: prix(partie, article) }} />
    </button>
  );
}

/** Mamie rappelle, dans une bulle, les consommables dont il reste moins de 2 Journées. */
export function RappelDeMamie({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const aRacheter = consommablesARacheter(partie);
  if (aRacheter.length === 0) return null;
  const liste = intl.formatList(
    aRacheter.map((c: Consommable) => intl.formatMessage({ id: `rappel.${c}` })),
    { type: 'conjunction' },
  );
  return (
    <p className="bulle-mamie" role="note">
      <FormattedMessage id="boutique.rappelDeMamie" values={{ liste }} />
    </p>
  );
}
