import { MENTIONS } from '../engine';
import { atteinte, type Cible, type Simulation } from './cibles';
import type { Synthese } from './synthese';

const pourcent = (part: number) => `${(part * 100).toFixed(1)} %`;
const nombre = (valeur: number, decimales = 1) => valeur.toFixed(decimales);

/**
 * Le rapport lisible du simulateur : une colonne par profil.
 * Soins, minutes, siestes, distincts : par Journée non abandonnée. Bien-être : pondéré par la durée des Soins.
 */
export function rapport(syntheses: readonly Synthese[]): string {
  const lignes: [string, (synthese: Synthese) => string][] = [
    ['Enfances', (s) => String(s.enfances)],
    ['Soins par Journée', (s) => nombre(s.moyennes.soins)],
    ['Minutes utilisées (sur 720)', (s) => nombre(s.moyennes.minutes, 0)],
    ['Siestes par Journée', (s) => nombre(s.moyennes.siestes, 2)],
    ...(['0-6', '6-12', '12-18', '18-36'] as const).map(
      (stade): [string, (synthese: Synthese) => string] => [
        `  siestes ${stade} mois`,
        (s) => nombre(s.siestesParStade[stade] ?? 0, 2),
      ],
    ),
    ['Soins distincts', (s) => nombre(s.moyennes.soinsDistincts)],
    ['Jouets et livres distincts', (s) => nombre(s.moyennes.objetsDistincts)],
    ['Bien-être moyen', (s) => `${nombre(s.moyennes.bienEtre)} %`],
    ['Journées avec une Jauge à 0 %', (s) => pourcent(s.parts.jaugeAZero)],
    ['Journées abandonnées', (s) => pourcent(s.parts.abandonnees)],
    ['Journées avec un Colis de Mamie', (s) => pourcent(s.parts.colisDeMamie)],
    ['Imprévus par Journée', (s) => nombre(s.moyennes.imprevus, 2)],
    ['Journées après une nuit agitée', (s) => pourcent(s.parts.reveilNocturne)],
    ['« Doudou perdu » par enfance', (s) => nombre(s.moyennes.doudouPerduParEnfance, 2)],
    ['Enfances où le Doudou préféré est découvert', (s) => pourcent(s.parts.doudouDecouvert)],
    ['Épanouissement par Journée', (s) => nombre(s.moyennes.epanouissementParJournee)],
    ['Épanouissement à la Rentrée', (s) => nombre(s.moyennes.epanouissementFinal, 0)],
    ...MENTIONS.map((mention): [string, (synthese: Synthese) => string] => [`  Mention ${mention}`, (s) => pourcent(s.mentions[mention])]),
    ['Personnalité devinée', (s) => pourcent(s.parts.devinee)],
  ];
  const tableau = [['', ...syntheses.map((s) => s.profil)], ...lignes.map(([titre, valeur]) => [titre, ...syntheses.map(valeur)])];
  const largeurs = tableau[0]?.map((_, colonne) => Math.max(...tableau.map((ligne) => ligne[colonne]?.length ?? 0))) ?? [];
  return tableau
    .map((ligne) => ligne.map((cellule, colonne) => (colonne === 0 ? cellule.padEnd(largeurs[0] ?? 0) : cellule.padStart(largeurs[colonne] ?? 0))).join('  '))
    .join('\n');
}

function formater(cible: Cible, valeur: number): string {
  return cible.unite === '%' ? pourcent(valeur) : nombre(valeur, 2);
}

function bornes(cible: Cible): string {
  const borne = (valeur: number) => formater(cible, valeur);
  if (cible.min !== undefined && cible.max !== undefined) return `${borne(cible.min)} à ${borne(cible.max)}`;
  if (cible.min !== undefined) return `≥ ${borne(cible.min)}`;
  if (cible.max !== undefined) return `≤ ${borne(cible.max)}`;
  return '';
}

/** Une ligne par cible : passée, manquée, attendue pour un ticket suivant, ou contradictoire (à trancher dans la spec). */
export function rapportDesCibles(cibles: readonly Cible[], simulation: Simulation): string {
  return cibles
    .map((cible) => {
      const valeur = cible.mesurer?.(simulation);
      const mesure = valeur === undefined ? '' : ` : ${formater(cible, valeur)} (visé ${bornes(cible)})`;
      const statut = cible.contradictoire
        ? 'CONTRADICTOIRE'
        : cible.attendue
          ? `attendue ${cible.attendue}`
          : valeur !== undefined && atteinte(cible, valeur)
            ? 'OK'
            : 'MANQUÉE';
      const explication = cible.contradictoire ?? (cible.attendue ? cible.raison : undefined);
      const raison = explication ? `\n      ↳ ${explication}` : '';
      return `[${statut}] ${cible.famille} — ${cible.nom}${mesure}${raison}`;
    })
    .join('\n');
}
