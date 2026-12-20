import {
  EQUIPEMENTS,
  epanouissementTotal,
  estJouetOuLivre,
  JOUETS_ET_LIVRES,
  MENTIONS,
  moisMinimum,
  naitre,
  PREMIERES_FOIS,
  premiereFoisEnAvance,
  qualiteDeLEmplacement,
  SOINS_DISPONIBLES,
  estDebloque,
  type Emplacement,
  type EquipementId,
  type EtatPartie,
  type JouetOuLivre,
  type JouetOuLivreId,
  type Stade,
} from '../engine';
import { PROFILS, repetitif } from './profils';
import type { Geste, ProfilDeParent } from './simulateur';
import { sonderLassitude, type MesuresDeLassitude } from './sondes';
import { simulerEnfance, type Enfance } from './simulateur';
import { moyenne, simulerProfil, type Synthese } from './synthese';

export type NomDeProfil = keyof typeof PROFILS;

/** Les enfances simulées, calculées à la demande et gardées pour toutes les cibles. */
export class Simulation {
  private readonly syntheses = new Map<string, Synthese>();
  private lassitude: MesuresDeLassitude | undefined;
  private enfancesEquipees: readonly Enfance[] | undefined;

  constructor(readonly graines: readonly number[]) {}

  /** La synthèse d'un des 4 profils, ou d'un profil d'essai (sur moins de graines s'il est déterministe). */
  de(profil: NomDeProfil | ProfilDeParent, graines = this.graines): Synthese {
    const leProfil = typeof profil === 'string' ? PROFILS[profil] : profil;
    let synthese = this.syntheses.get(leProfil.nom);
    if (!synthese) {
      synthese = simulerProfil(leProfil, graines);
      this.syntheses.set(leProfil.nom, synthese);
    }
    return synthese;
  }

  /**
   * L'Appliqué à graine égale, avec le Trousseau (ses enfances ordinaires) et avec tout l'équipement
   * en super dès la Naissance (héritage maximal).
   */
  heritage(): { trousseau: readonly AlaRentree[]; equipe: readonly AlaRentree[] } {
    const naissance = (graine: number) => naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
    this.enfancesEquipees ??= this.graines.map((graine) => simulerEnfance(PROFILS.applique, graine, () => toutEnSuper(naissance(graine))));
    const applique = this.de('applique');
    return {
      trousseau: applique.finales.map((etatFinal, i) => ({ etatFinal, bulletin: applique.bulletins[i]! })),
      equipe: this.enfancesEquipees,
    };
  }

  sondeDeLassitude(): MesuresDeLassitude {
    this.lassitude ??= sonderLassitude();
    return this.lassitude;
  }
}

/**
 * Une cible de calibrage (spec, section 16) : une mesure et ses bornes, tolérance comprise.
 * Une cible dont la mécanique n'existe pas encore indique le ticket qui l'apportera (`attendue`) :
 * elle reste listée et mesurée si possible, mais n'est pas vérifiée.
 */
export interface Cible {
  famille: string;
  nom: string;
  mesurer?: (simulation: Simulation) => number;
  min?: number;
  max?: number;
  /** Ticket qui apportera la mécanique ou le réglage nécessaire. */
  attendue?: string;
  /** Pourquoi la cible est attendue : ce qui manque encore. */
  raison?: string;
  /** Unité d'affichage dans le rapport. */
  unite?: '%' | '';
}

/** Ce qu'on retient d'une enfance à sa Rentrée. */
type AlaRentree = Pick<Enfance, 'etatFinal' | 'bulletin'>;

/** Tout l'équipement en super, comme un Bébé qui hériterait d'une Famille entièrement équipée. */
function toutEnSuper(etat: EtatPartie): EtatPartie {
  const supers = (Object.keys(EQUIPEMENTS) as EquipementId[]).filter((id) => EQUIPEMENTS[id].qualite === 'super');
  return { ...etat, objets: [...etat.objets, ...supers.filter((id) => !etat.objets.includes(id))] };
}

const EMPLACEMENTS: readonly Emplacement[] = ['couchage', 'tableALanger', 'baignoire', 'repas', 'poussette', 'pot'];

/** Les emplacements d'équipement utiles au Bébé à sa Rentrée (le Pot dès « Premier mot »). */
function emplacementsUtiles(etat: EtatPartie): Emplacement[] {
  return EMPLACEMENTS.filter((e) => e !== 'pot' || estDebloque(etat, 'pot'));
}

/** Part des emplacements utiles en au moins « bon », et en « super », à la première Rentrée de l'Appliqué. */
function equipementALaRentree(simulation: Simulation, qualites: readonly string[]): number[] {
  return simulation.de('applique').finales.map((etat) => {
    const utiles = emplacementsUtiles(etat);
    return utiles.filter((e) => qualites.includes(qualiteDeLEmplacement(etat, e) ?? '')).length / utiles.length;
  });
}

/** Objets durables super possédés par l'Appliqué à sa Rentrée (équipement, jouets et livres), rapportés à 5 Journées. */
function objetsSuperPar5Journees(simulation: Simulation): number {
  const synthese = simulation.de('applique');
  const supers = synthese.finales.map(
    (etat) =>
      etat.objets.filter(
        (o) => (o in EQUIPEMENTS && EQUIPEMENTS[o as EquipementId].qualite === 'super') || (estJouetOuLivre(o) && JOUETS_ET_LIVRES[o].qualite === 'super'),
      ).length,
  );
  return (moyenne(supers) * 5) / (synthese.journees.length / synthese.enfances);
}

const rangDeMention = (enfance: AlaRentree) => MENTIONS.indexOf(enfance.bulletin.mention);

/** L'Optimiseur obtient deux Mentions de plus que l'Appliqué (ou davantage), à graine égale. */
function deuxMentionsDePlus(simulation: Simulation): number {
  const optimiseur = simulation.de('optimiseur').bulletins;
  const applique = simulation.de('applique').bulletins;
  return moyenne(optimiseur.map((b, i) => (MENTIONS.indexOf(b.mention) - MENTIONS.indexOf(applique[i]!.mention) >= 2 ? 1 : 0)));
}

/** Ce que l'équipement super hérité ajoute à l'Épanouissement de l'Appliqué à la Rentrée. */
function gainDeLHeritage(simulation: Simulation): number {
  const { trousseau, equipe } = simulation.heritage();
  const total = (enfances: readonly AlaRentree[]) => moyenne(enfances.map((e) => epanouissementTotal(e.etatFinal.epanouissement)));
  return total(equipe) / total(trousseau) - 1;
}

/** Le plus grand écart de Mention dû à l'héritage, à graine égale. */
function mentionsDeLHeritage(simulation: Simulation): number {
  const { trousseau, equipe } = simulation.heritage();
  return Math.max(...equipe.map((e, i) => rangDeMention(e) - rangDeMention(trousseau[i]!)));
}

const minimum = (valeurs: readonly number[]) => Math.min(...valeurs);
const siestes = (simulation: Simulation, stade: Stade) => simulation.de('applique').siestesParStade[stade] ?? 0;
const journeesCompletes = (synthese: Synthese) => synthese.journees.filter((journee) => !journee.abandonnee);

/** Jouets et livres qu'il faut posséder pour en varier 3 dans la Journée. */
const OBJETS_POUR_VARIER = 3;

/** Le moins de jouets et livres différents utilisés en une Journée par l'Optimiseur, dès qu'il en possède 3 (0 s'il n'en possède jamais autant). */
function objetsDistinctsDeLOptimiseur(simulation: Simulation): number {
  const journees = journeesCompletes(simulation.de('optimiseur')).filter((j) => j.objetsDisponibles >= OBJETS_POUR_VARIER);
  return journees.length === 0 ? 0 : minimum(journees.map((j) => j.objetsDistincts));
}

/** La Journée (1 pour la première) où l'Optimiseur possède enfin 3 jouets ou livres, au plus tard parmi ses enfances. */
function journeeDesTroisObjets(simulation: Simulation): number {
  const rangs = simulation.de('optimiseur').journeesParEnfance.map((journees) => {
    const rang = journees.findIndex((j) => j.objetsDisponibles >= OBJETS_POUR_VARIER);
    return rang < 0 ? Infinity : rang + 1;
  });
  return Math.max(...rangs);
}

const SEMAINES_PAR_MOIS = 13 / 3;

/** Le retard (en mois) de chaque Première fois vécue, par rapport à son âge minimum. */
function retardsDesPremieresFois(synthese: Synthese): { retards: number[]; manquantes: number } {
  const retards = synthese.finales.flatMap((etat) => etat.premieresFois.map((p) => (p.ageSemaines - moisMinimum(p.id) * SEMAINES_PAR_MOIS) / SEMAINES_PAR_MOIS));
  return { retards, manquantes: synthese.finales.length * PREMIERES_FOIS.length - retards.length };
}

/** Le moins de Premières fois vécues à la Rentrée, parmi les enfances du profil. */
const premieresFoisAtteintes = (simulation: Simulation, profil: NomDeProfil) => minimum(simulation.de(profil).finales.map((etat) => etat.premieresFois.length));

/** Retard moyen (en mois) des Premières fois vécues. */
const retardMoyen = (simulation: Simulation, profil: NomDeProfil) => moyenne(retardsDesPremieresFois(simulation.de(profil)).retards);

/** Part des Premières fois (toutes enfances, les manquantes comprises) arrivées au plus `mois` après l'âge minimum. */
function partDesPremieresFoisAvant(simulation: Simulation, profil: NomDeProfil, mois: number): number {
  const { retards, manquantes } = retardsDesPremieresFois(simulation.de(profil));
  return retards.filter((retard) => retard <= mois + 1e-9).length / (retards.length + manquantes);
}

/** Part des Premières fois « en avance ! » (dans les 2 semaines suivant l'âge minimum). */
function partEnAvance(simulation: Simulation, profil: NomDeProfil): number {
  const finales = simulation.de(profil).finales;
  const enAvance = finales.flatMap((etat) => etat.premieresFois.filter((p) => premiereFoisEnAvance(p.id, p.ageSemaines)));
  return enAvance.length / (finales.length * PREMIERES_FOIS.length);
}

/** Le premier jouet et le premier livre super en vente dès la Naissance : les plus rentables à répéter. */
function objetsSuperDuPremierStade(): JouetOuLivreId[] {
  const premier = (famille: 'jouet' | 'livre') =>
    (Object.keys(JOUETS_ET_LIVRES) as JouetOuLivreId[]).find((id) => {
      const objet: JouetOuLivre = JOUETS_ET_LIVRES[id];
      return objet.famille === famille && objet.qualite === 'super' && objet.stade === '0-6' && objet.deblocage === undefined;
    })!;
  return [premier('jouet'), premier('livre')];
}

/**
 * Ce que rapporte une Journée à répéter un seul geste, rapporté à une Journée variée de l'Appliqué :
 * chaque Soin sans option, et Jouer ou l'Histoire avec un seul objet super (son Domaine principal en prime).
 */
function soinMiracle(simulation: Simulation): number {
  const [jouet, livre] = objetsSuperDuPremierStade();
  const gestes: Geste[] = [
    ...SOINS_DISPONIBLES.filter((soin) => soin !== 'coucher').map((soin): Geste => ({ soin })),
    { soin: 'jouer', options: { objet: jouet! } },
    { soin: 'histoire', options: { objet: livre! } },
  ];
  const variee = simulation.de('applique').moyennes.epanouissementParJournee;
  // Le Répétitif ne tire rien au hasard : quelques enfances suffisent.
  const graines = simulation.graines.slice(0, 5);
  return Math.max(...gestes.map((geste) => simulation.de(repetitif(geste), graines).moyennes.epanouissementParJournee / variee));
}

/** Les cibles de la spec (section 16). Ajouter une cible ici l'ajoute au rapport et à la CI. */
export const CIBLES: readonly Cible[] = [
  // Rythme
  { famille: 'Rythme', nom: "l'Appliqué donne 18 à 24 Soins par Journée", mesurer: (s) => s.de('applique').moyennes.soins, min: 18, max: 24 },
  { famille: 'Rythme', nom: "l'Optimiseur donne au plus 40 Soins par Journée", mesurer: (s) => s.de('optimiseur').moyennes.soins, max: 40 },
  { famille: 'Rythme', nom: "l'Appliqué utilise au moins 90 % des 720 minutes", mesurer: (s) => s.de('applique').moyennes.minutes / 720, min: 0.9, unite: '%' },
  { famille: 'Rythme', nom: "l'Appliqué fait 2 à 3 siestes par Journée au premier Stade", mesurer: (s) => siestes(s, '0-6'), min: 2, max: 3 },
  { famille: 'Rythme', nom: "l'Appliqué fait une sieste par Journée au dernier Stade", mesurer: (s) => siestes(s, '18-36'), min: 0.75, max: 1.4 },

  // Bien-être moyen
  { famille: 'Bien-être', nom: "Bien-être moyen de l'Optimiseur entre 75 et 90 %", mesurer: (s) => s.de('optimiseur').moyennes.bienEtre / 100, min: 0.75, max: 0.9, unite: '%' },
  { famille: 'Bien-être', nom: "Bien-être moyen de l'Appliqué entre 75 et 90 %", mesurer: (s) => s.de('applique').moyennes.bienEtre / 100, min: 0.75, max: 0.9, unite: '%' },
  { famille: 'Bien-être', nom: 'Bien-être moyen du Distrait entre 50 et 65 %', mesurer: (s) => s.de('distrait').moyennes.bienEtre / 100, min: 0.5, max: 0.65, unite: '%' },
  { famille: 'Bien-être', nom: 'Bien-être moyen du Négligent entre 30 et 45 %', mesurer: (s) => s.de('negligent').moyennes.bienEtre / 100, min: 0.3, max: 0.45, unite: '%' },

  // Jauge à 0 %
  { famille: 'Jauge à 0 %', nom: "jamais chez l'Appliqué", mesurer: (s) => s.de('applique').parts.jaugeAZero, max: 0, unite: '%' },
  { famille: 'Jauge à 0 %', nom: "dans au plus 8 % des Journées de l'Optimiseur", mesurer: (s) => s.de('optimiseur').parts.jaugeAZero, max: 0.08, unite: '%' },
  { famille: 'Jauge à 0 %', nom: 'dans moins de 10 % des Journées du Distrait', mesurer: (s) => s.de('distrait').parts.jaugeAZero, max: 0.1, unite: '%' },

  // Lassitude
  { famille: 'Lassitude', nom: '3ᵉ utilisation dans la Journée : au plus la moitié du gain', mesurer: (s) => s.sondeDeLassitude().troisiemeUtilisation, max: 0.5, unite: '%' },
  { famille: 'Lassitude', nom: 'encore sensible le lendemain', mesurer: (s) => s.sondeDeLassitude().apresUneNuit, max: 0.95, unite: '%' },
  { famille: 'Lassitude', nom: 'effacée en 2 Journées', mesurer: (s) => s.sondeDeLassitude().apresDeuxNuits, min: 0.95, unite: '%' },

  // Pas de Soin miracle
  { famille: 'Pas de Soin miracle', nom: "répéter un seul Soin ou jouet rapporte moins de la moitié d'une Journée variée", mesurer: soinMiracle, max: 0.5, unite: '%' },
  { famille: 'Pas de Soin miracle', nom: "l'Optimiseur utilise chaque Journée au moins 3 jouets ou livres différents (dès qu'il en possède 3)", mesurer: (s) => objetsDistinctsDeLOptimiseur(s), min: 3 },
  { famille: 'Pas de Soin miracle', nom: "l'Optimiseur possède 3 jouets ou livres au plus tard à sa 12ᵉ Journée (dans chaque enfance)", mesurer: journeeDesTroisObjets, max: 12 },
  { famille: 'Pas de Soin miracle', nom: "l'Optimiseur donne chaque Journée au moins 6 Soins distincts", mesurer: (s) => minimum(journeesCompletes(s.de('optimiseur')).map((j) => j.soinsDistincts)), min: 6 },

  { famille: 'Mérite', nom: "l'Optimiseur dépasse l'Appliqué d'au plus 15 % d'Épanouissement total", mesurer: (s) => s.de('optimiseur').moyennes.epanouissementFinal / s.de('applique').moyennes.epanouissementFinal - 1, max: 0.15, unite: '%' },
  { famille: 'Mérite', nom: "l'Optimiseur obtient deux Mentions de plus que l'Appliqué dans moins de 20 % des parties", mesurer: deuxMentionsDePlus, max: 0.2, unite: '%' },

  { famille: 'Personnalité', nom: "chez l'Appliqué, Domaine favorisé en tête et freiné en dernier dans ~70 % des enfances", mesurer: (s) => s.de('applique').parts.personnaliteLisible, min: 0.6, max: 0.8, unite: '%' },
  { famille: 'Héritage', nom: "un Appliqué tout équipé en super gagne au plus 10 % de plus qu'avec le Trousseau", mesurer: gainDeLHeritage, max: 0.1, unite: '%' },
  { famille: 'Héritage', nom: "un Appliqué tout équipé en super n'a jamais plus d'une Mention au-dessus", mesurer: mentionsDeLHeritage, max: 1 },
  { famille: 'Premières fois', nom: "l'Appliqué les atteint toutes les 15 (dans chaque enfance)", mesurer: (s) => premieresFoisAtteintes(s, 'applique'), min: 15 },
  { famille: 'Premières fois', nom: 'le Distrait les atteint toutes les 15 (dans chaque enfance)', mesurer: (s) => premieresFoisAtteintes(s, 'distrait'), min: 15 },
  { famille: 'Premières fois', nom: 'le Négligent en atteint au moins 13 sur 15 (dans chaque enfance)', mesurer: (s) => premieresFoisAtteintes(s, 'negligent'), min: 13 },
  { famille: 'Premières fois', nom: "l'Appliqué les vit dans le mois qui suit l'âge minimum dans au moins 80 % des cas", mesurer: (s) => partDesPremieresFoisAvant(s, 'applique', 1), min: 0.8, unite: '%' },
  { famille: 'Premières fois', nom: 'le Distrait les vit 1 à 3 mois après l\'âge minimum (retard moyen, en mois)', mesurer: (s) => retardMoyen(s, 'distrait'), min: 1, max: 3 },
  { famille: 'Premières fois', nom: 'le Négligent les vit 3 à 6 mois après l\'âge minimum (retard moyen, en mois)', mesurer: (s) => retardMoyen(s, 'negligent'), min: 3, max: 6 },
  { famille: 'Premières fois', nom: "« En avance ! » environ une fois sur deux pour l'Appliqué", mesurer: (s) => partEnAvance(s, 'applique'), min: 0.4, max: 0.6, unite: '%' },
  { famille: 'Premières fois', nom: "« En avance ! » presque toujours pour l'Optimiseur", mesurer: (s) => partEnAvance(s, 'optimiseur'), min: 0.9, unite: '%' },
  { famille: 'Mentions', nom: "l'Optimiseur « Prêt à conquérir le monde » dans au moins 90 % des parties", mesurer: (s) => s.de('optimiseur').mentions.pretAConquerirLeMonde, min: 0.9, unite: '%' },
  { famille: 'Mentions', nom: "l'Appliqué « Prêt à conquérir le monde » dans 40 à 60 % des parties", mesurer: (s) => s.de('applique').mentions.pretAConquerirLeMonde, min: 0.4, max: 0.6, unite: '%' },
  { famille: 'Mentions', nom: "l'Appliqué, sinon « Plein de curiosité »", mesurer: (s) => s.de('applique').mentions.pretAConquerirLeMonde + s.de('applique').mentions.pleinDeCuriosite, min: 0.95, unite: '%' },
  { famille: 'Mentions', nom: "le Distrait « Bien dans ses chaussons » dans au moins 60 % des parties", mesurer: (s) => s.de('distrait').mentions.bienDansSesChaussons, min: 0.6, unite: '%' },
  { famille: 'Mentions', nom: "le Négligent « À son rythme » dans au moins 70 % des parties", mesurer: (s) => s.de('negligent').mentions.aSonRythme, min: 0.7, unite: '%' },
  { famille: 'Économie', nom: "Colis de Mamie : jamais pour l'Appliqué", mesurer: (s) => s.de('applique').parts.colisDeMamie, max: 0, unite: '%' },
  { famille: 'Économie', nom: "Colis de Mamie : jamais pour l'Optimiseur", mesurer: (s) => s.de('optimiseur').parts.colisDeMamie, max: 0, unite: '%' },
  { famille: 'Économie', nom: 'Colis de Mamie : au plus 5 % des Journées du Distrait', mesurer: (s) => s.de('distrait').parts.colisDeMamie, max: 0.05, unite: '%' },
  { famille: 'Économie', nom: "l'Appliqué achète environ un objet durable super toutes les 5 Journées (possédés à sa Rentrée)", mesurer: objetsSuperPar5Journees, min: 0.7, max: 1.4 },
  { famille: 'Économie', nom: "à la première Rentrée de l'Appliqué, l'équipement essentiel est tout en bon (au moins)", mesurer: (s) => minimum(equipementALaRentree(s, ['bon', 'super'])), min: 1, unite: '%' },
  { famille: 'Économie', nom: "à la première Rentrée de l'Appliqué, environ la moitié de l'équipement est en super", mesurer: (s) => moyenne(equipementALaRentree(s, ['super'])), min: 0.3, max: 0.7, unite: '%' },
  { famille: 'Événements', nom: "l'Appliqué vit 1 à 2 Imprévus par Journée en moyenne", mesurer: (s) => s.de('applique').moyennes.imprevus, min: 1, max: 2 },
  { famille: 'Événements', nom: "l'Optimiseur vit 1 à 2 Imprévus par Journée en moyenne", mesurer: (s) => s.de('optimiseur').moyennes.imprevus, min: 1, max: 2 },
  { famille: 'Événements', nom: 'réveil nocturne au plus une Journée sur 5', mesurer: (s) => s.de('applique').parts.reveilNocturne, max: 0.2, unite: '%' },
  { famille: 'Événements', nom: "l'Appliqué vit environ un Petit bonheur toutes les 2 Journées", mesurer: (s) => s.de('applique').moyennes.petitsBonheurs, min: 0.4, max: 0.6 },
  { famille: 'Événements', nom: "2 à 4 « doudou perdu » par enfance chez l'Appliqué", mesurer: (s) => s.de('applique').moyennes.doudouPerduParEnfance, min: 2, max: 4 },
  { famille: 'Événements', nom: "2 à 4 « doudou perdu » par enfance chez l'Optimiseur", mesurer: (s) => s.de('optimiseur').moyennes.doudouPerduParEnfance, min: 2, max: 4 },
];

/** La cible passe-t-elle avec cette valeur ? */
export function atteinte(cible: Cible, valeur: number): boolean {
  return (cible.min === undefined || valeur >= cible.min) && (cible.max === undefined || valeur <= cible.max);
}
