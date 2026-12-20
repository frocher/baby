import { useEffect, useId, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  bienEtre,
  epanouissementTotal,
  estUnImprevu,
  PRIME_DE_PREMIERE_FOIS,
  stadeDuBebe,
  type Bebe,
  type Case,
  type EtatPartie,
  type Jauges,
} from '../engine';
import { colorisPorte } from './apparence/palettes';
import { BoutonSon } from './BoutonSon';
import { expressionDuFilet } from './cases/filet';
import { Illustration } from './cases/Illustration';
import { formatDeLaScene } from './cases/manifeste';
import { presentationDeLaCase } from './cases/presentation';
import { recitatifDeLaCase, texteDeLaCase } from './cases/texte';
import { useAnnoncerLesAjouts } from './accessibilite/Annonces';
import { Feuille } from './accessibilite/Feuille';
import { ChoixDeSoin } from './ChoixDeSoin';
import { useEcranOrdinateur } from './ecran';
import { RappelDeMamie } from './Boutique';
import { valeursHeure } from './heure';
import { InvitationInstallation, RappelExport } from './RappelsSauvegarde';
import { useJeu } from '../etat/store';

const JAUGES: { nom: keyof Jauges; icone: string }[] = [
  { nom: 'energie', icone: '⚡' },
  { nom: 'satiete', icone: '🍼' },
  { nom: 'proprete', icone: '🫧' },
  { nom: 'amusement', icone: '🧸' },
];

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
      {!partie.rentree && <Soins partie={partie} />}
    </div>
  );
}

export function EnTete({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebe, journee, jauges } = partie;
  return (
    <header className="en-tete">
      <div className="identite">
        <h1>{bebe.prenom}</h1>
        <p>
          <FormattedMessage
            id="journee.repere"
            values={{
              age: <FormattedMessage id="bebe.age" values={{ ...ageDuBebe(bebe.ageSemaines), sexe: bebe.sexe }} />,
              heure: (
                <time data-testid="heure-bebe">
                  <FormattedMessage id="heure" values={valeursHeure(journee.minute)} />
                </time>
              ),
            }}
          />
        </p>
        <p className="sous" data-testid="sous">
          <FormattedMessage id="sous.montant" values={{ sous: partie.sous }} />
        </p>
        {journee.meteo && (
          <p className="meteo" data-testid="meteo">
            <FormattedMessage id="meteo.annonce" values={{ meteo: intl.formatMessage({ id: `meteo.${journee.meteo}` }) }} />
          </p>
        )}
      </div>
      <ul className="jauges" aria-label={intl.formatMessage({ id: 'jauges.titre' })}>
        {JAUGES.map(({ nom, icone }) => {
          const pourcentage = Math.round(jauges[nom]);
          const libelle = intl.formatMessage({ id: `jauge.${nom}` });
          return (
            <li key={nom} className="jauge">
              <span aria-hidden="true">{icone}</span>
              <span className="libelle">{libelle}</span>
              <meter min={0} max={100} low={25} high={75} optimum={100} value={pourcentage} aria-hidden="true" />
              <span className="pourcentage">
                <FormattedMessage id="jauge.pourcentage" values={{ pourcentage }} />
              </span>
            </li>
          );
        })}
      </ul>
      <p className="bilan">
        <FormattedMessage id="bienEtre" values={{ pourcentage: Math.round(bienEtre(jauges)) }} />
        {' · '}
        <FormattedMessage id="epanouissement.total" values={{ total: Math.round(epanouissementTotal(partie.epanouissement)) }} />
      </p>
      <BoutonSon />
    </header>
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
      <RepliqueDuPremierImprevu key={journee.jour} partie={partie} />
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
                apparence={partie.naissance.apparence}
                coloris={colorisPorte(partie)}
                bebe={bebe}
                stade={stadeDuBebe(bebe.ageSemaines)}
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

/** Mamie rassure le Parent au tout premier Imprévu (réveil nocturne compris), une seule fois. */
function RepliqueDuPremierImprevu({ partie }: { partie: EtatPartie }) {
  const visiter = useJeu((s) => s.visiter);
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const [replique, setReplique] = useState<string>();
  const premierImprevu =
    !partie.mamie.lieuxVisites.includes('evenement') &&
    partie.journee.journal.some((vignette) => estUnImprevu(vignette) || vignette.evenement === 'reveilNocturne');

  useEffect(() => {
    if (!premierImprevu) return;
    void visiter('evenement').then((cle) => {
      if (cle) setReplique(cle);
    });
  }, [premierImprevu, visiter]);

  if (!replique || !guidageMamie) return null;
  return (
    <p className="mamie-replique" role="status" data-testid="replique-imprevu">
      <FormattedMessage id={replique} values={{ prenom: partie.bebe.prenom, sexe: partie.bebe.sexe }} />
    </p>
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
          apparence={partie.naissance.apparence}
          coloris={colorisPorte(partie)}
          bebe={bebe}
          stade={stadeDuBebe(bebe.ageSemaines)}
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
