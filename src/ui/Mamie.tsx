import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  consommablesARacheter,
  estUnImprevu,
  estUnPetitBonheur,
  type Consommable,
  type EtatPartie,
  type LieuDeMamie,
} from '../engine';
import { useJeu } from '../etat/store';
import { valeursDuBebe } from './valeurs';

/**
 * La réplique de Mamie à la première visite d'un lieu (Boutique, Album, premier Événement) :
 * la visite est notée dès que `present` devient vrai ; la bulle ne s'affiche qu'avec le guidage.
 */
export function RepliqueDeMamie({
  partie,
  lieu,
  present = true,
  testId,
}: {
  partie: EtatPartie;
  lieu: LieuDeMamie;
  present?: boolean;
  testId?: string;
}) {
  const visiter = useJeu((s) => s.visiter);
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const [replique, setReplique] = useState<string>();

  useEffect(() => {
    if (!present) return;
    void visiter(lieu).then((cle) => {
      if (cle) setReplique(cle);
    });
  }, [present, lieu, visiter]);

  if (!replique || !guidageMamie) return null;
  return (
    <p className="mamie-replique" role="status" data-testid={testId}>
      <FormattedMessage id={replique} values={valeursDuBebe(partie.bebe)} />
    </p>
  );
}

/** Mamie rassure le Parent au tout premier Événement (Imprévu, réveil nocturne ou Petit bonheur), une seule fois. */
export function RepliqueDuPremierEvenement({ partie }: { partie: EtatPartie }) {
  const premierEvenement =
    !partie.mamie.lieuxVisites.includes('evenement') &&
    partie.journee.journal.some((c) => estUnImprevu(c) || estUnPetitBonheur(c));
  return <RepliqueDeMamie partie={partie} lieu="evenement" present={premierEvenement} testId="replique-evenement" />;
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
