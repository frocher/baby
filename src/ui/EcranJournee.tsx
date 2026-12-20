import { useId, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  PRIME_DE_PREMIERE_FOIS,
  type Bebe,
  type Case,
  type EtatPartie,
} from '../engine';
import { expressionDuFilet } from './cases/filet';
import { Illustration, portraitDe } from './cases/Illustration';
import { formatDeLaScene } from './cases/manifeste';
import { presentationDeLaCase } from './cases/presentation';
import { recitatifDeLaCase, texteDeLaCase } from './cases/texte';
import { useAnnoncerLesAjouts } from './accessibilite/Annonces';
import { Feuille } from './accessibilite/Feuille';
import { ChoixDeSoin } from './ChoixDeSoin';
import { useEcranOrdinateur } from './ecran';
import { EnTete } from './EnTete';
import { RappelDeMamie, RepliqueDuPremierEvenement } from './Mamie';
import { InvitationInstallation, RappelExport } from './RappelsSauvegarde';

export function EcranJournee({
  partie,
  navigation,
  allerALaRentree,
}: {
  partie: EtatPartie;
  navigation?: ReactNode;
  /** Après la scène de Rentrée : vers la devinette et le Bulletin. */
  allerALaRentree?: () => void;
}) {
  return (
    <div className="journee">
      <EnTete partie={partie} />
      {navigation}
      <Planche partie={partie} allerALaRentree={allerALaRentree} />
      {!partie.rentree && partie.journee.apresLe === undefined && <Soins partie={partie} />}
    </div>
  );
}

function Planche({ partie, allerALaRentree }: { partie: EtatPartie; allerALaRentree?: () => void }) {
  const { journee, bebe } = partie;
  const intl = useIntl();
  useAnnoncerLesAjouts(journee.journal, (nouvelles) => nouvelles.map((c) => texteDeLaCase(intl, c, bebe)).join(' '));
  return (
    <main className="planche" id="planche">
      <h2>
        <FormattedMessage id="planche.titre" />
      </h2>
      <RappelDeMamie partie={partie} />
      <RepliqueDuPremierEvenement key={journee.jour} partie={partie} />
      <RappelExport partie={partie} />
      {journee.journal.length === 0 && (
        <p className="planche-vide">
          <FormattedMessage id="planche.vide" />
        </p>
      )}
      {/* Les nouvelles Cases sont annoncées par la région d'annonces, pas par la liste elle-même :
          sinon la description de la scène, chargée après coup, serait relue. */}
      <ol className="cases">
        {journee.ouverture && (
          <li className="case case-mamie format-paysage" data-testid="case-mamie" data-format="paysage">
            <div className="texte-case">
              <p className="recitatif">
                <FormattedMessage id={journee.ouverture.recitatif} values={{ prenom: bebe.prenom, sexe: bebe.sexe, aine: partie.famille.bebes.at(-1)?.bebe.prenom ?? '' }} />
              </p>
              <Illustration
                scene={journee.ouverture.scene}
                portrait={portraitDe(partie)}
                expression="content"
              />
              <p className="bulle">
                <FormattedMessage id={journee.ouverture.bulle} values={{ prenom: bebe.prenom, sexe: bebe.sexe, aine: partie.famille.bebes.at(-1)?.bebe.prenom ?? '' }} />
              </p>
              <p className="voix-off">
                <FormattedMessage id={journee.ouverture.voixOff} values={{ prenom: bebe.prenom, sexe: bebe.sexe, aine: partie.famille.bebes.at(-1)?.bebe.prenom ?? '' }} />
              </p>
            </div>
          </li>
        )}
        {journee.journal.map((vignette, i) => (
          <VueCase key={i} vignette={vignette} rang={i} partie={partie} />
        ))}
      </ol>
      {journee.apresLe !== undefined && (
        <p className="fin-journee" role="status" data-testid="premiere-journee-demain">
          <FormattedMessage id="journee.demain" values={{ prenom: bebe.prenom, sexe: bebe.sexe }} />
        </p>
      )}
      {journee.terminee && !partie.rentree && (
        <p className="fin-journee" role="status">
          <FormattedMessage id="journee.finie" values={{ prenom: bebe.prenom }} />
        </p>
      )}
      {partie.rentree && (
        <p className="fin-journee">
          <button type="button" className="principal" onClick={allerALaRentree}>
            <FormattedMessage id={partie.rentree.etape === 'devinette' ? 'rentree.versLaDevinette' : 'rentree.versLeBulletin'} values={{ prenom: bebe.prenom, sexe: bebe.sexe }} />
          </button>
        </p>
      )}
      <InvitationInstallation partie={partie} />
    </main>
  );
}

function VueCase({ vignette, rang, partie }: { vignette: Case; rang: number; partie: EtatPartie }) {
  const { bebe } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const premiereFois = vignette.premiereFois !== undefined;
  const format = vignette.scene ? formatDeLaScene(vignette.scene) : premiereFois ? 'paysage' : 'carre';
  const { large, derniere, bulle, onomatopee } = presentationDeLaCase(vignette, rang, partie.journee.journal.length);
  const classes = [
    'case',
    'case-illustree',
    `format-${format}`,
    premiereFois && 'case-grande case-premiere-fois',
    large && format === 'carre' && 'case-large',
    derniere && 'case-derniere',
  ];
  return (
    <li className={classes.filter(Boolean).join(' ')} data-testid="case" data-scene={vignette.scene} data-format={format}>
      {/* Ordre de lecture : le cartouche, puis la scène (placée en fond par le CSS), puis le texte. */}
      <div className="texte-case">
        <RecitatifDeCase vignette={vignette} bebe={bebe} />
        <Illustration
          scene={vignette.scene}
          portrait={portraitDe(partie)}
          expression={expressionDuFilet(vignette)}
        />
        {vignette.expression !== 'content' && (
          <p className={`expression expression-${vignette.expression}`}>
            <FormattedMessage id={`expression.${vignette.expression}`} values={valeurs} />
          </p>
        )}
        <p className={bulle === 'cri' ? 'bulle bulle-cri' : 'bulle'}>
          <FormattedMessage id={vignette.bulle} values={valeurs} />
        </p>
        {onomatopee && (
          <p className="onomatopee" aria-hidden="true">
            <FormattedMessage id={onomatopee} />
          </p>
        )}
        <p className="voix-off">
          <FormattedMessage id={vignette.voixOff} values={valeurs} />
        </p>
      </div>
    </li>
  );
}

/** Le cartouche d'une Case : l'heure et le Soin, ou le titre d'une Case spéciale. */
export function RecitatifDeCase({ vignette, bebe }: { vignette: Case; bebe: Bebe }) {
  const intl = useIntl();
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  if (vignette.premiereFois) {
    return (
      <p className="recitatif">
        <FormattedMessage
          id="premiereFois.annonce"
          values={{ titre: intl.formatMessage({ id: `premiereFois.${vignette.premiereFois}` }, valeurs) }}
        />{' '}
        <span className="prime">
          <FormattedMessage id="premiereFois.prime" values={{ sous: PRIME_DE_PREMIERE_FOIS }} />
        </span>
      </p>
    );
  }
  return <p className="recitatif">{recitatifDeLaCase(intl, vignette, bebe)}</p>;
}

/** Sur ordinateur, le panneau de Soins est permanent ; sur mobile, une feuille montante l'ouvre. */
function Soins({ partie }: { partie: EtatPartie }) {
  const ordinateur = useEcranOrdinateur();
  const [ouverte, setOuverte] = useState(false);
  const titre = useId();

  if (ordinateur) {
    return (
      <aside className="soins" aria-labelledby={titre}>
        <h2 id={titre}>
          <FormattedMessage id="soins.titre" />
        </h2>
        <ChoixDeSoin partie={partie} />
      </aside>
    );
  }
  return (
    <>
      {/* Toujours monté : la feuille lui rend le focus en se fermant. */}
      <button type="button" className="ajouter-soin" onClick={() => setOuverte(true)}>
        <FormattedMessage id="soins.ajouter" />
      </button>
      <Feuille
        ouverte={ouverte}
        fermer={() => setOuverte(false)}
        className="feuille-soins"
        titre={<FormattedMessage id="soins.titre" />}
        boutonFermer={<FormattedMessage id="soins.fermer" />}
      >
        <ChoixDeSoin partie={partie} quandFait={() => setOuverte(false)} />
      </Feuille>
    </>
  );
}
