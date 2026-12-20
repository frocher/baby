import {
  EQUIPEMENTS,
  epanouissementTotal,
  estJouetOuLivre,
  JOUETS_ET_LIVRES,
  MENTIONS,
  naitre,
  qualiteDeLEmplacement,
  SOINS_DISPONIBLES,
  estDebloque,
  type Emplacement,
  type EquipementId,
  type EtatPartie,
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
  private enfancesHeritees: { trousseau: readonly Enfance[]; equipe: readonly Enfance[] } | undefined;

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

  /** L'Appliqué, sur les premières graines, avec tout l'équipement en super dès la Naissance (héritage maximal). */
  heritage(): { trousseau: readonly Enfance[]; equipe: readonly Enfance[] } {
    if (!this.enfancesHeritees) {
      const graines = this.graines.slice(0, ENFANCES_DE_L_HERITAGE);
      const naissance = (graine: number) => naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
      this.enfancesHeritees = {
        trousseau: graines.map((graine) => simulerEnfance(PROFILS.applique, graine)),
        equipe: graines.map((graine) => simulerEnfance(PROFILS.applique, graine, () => toutEnSuper(naissance(graine)))),
      };
    }
    return this.enfancesHeritees;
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

/** Enfances jouées deux fois (Trousseau, tout en super) pour le plafond de l'héritage. */
const ENFANCES_DE_L_HERITAGE = 60;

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

const rangDeMention = (enfance: Enfance) => MENTIONS.indexOf(enfance.bulletin.mention);

/** L'Optimiseur obtient une meilleure Mention que l'Appliqué, à graine égale. */
function mentionDePlus(simulation: Simulation): number {
  const optimiseur = simulation.de('optimiseur').bulletins;
  const applique = simulation.de('applique').bulletins;
  return moyenne(optimiseur.map((b, i) => (MENTIONS.indexOf(b.mention) > MENTIONS.indexOf(applique[i]!.mention) ? 1 : 0)));
}

/** Ce que l'équipement super hérité ajoute à l'Épanouissement de l'Appliqué à la Rentrée. */
function gainDeLHeritage(simulation: Simulation): number {
  const { trousseau, equipe } = simulation.heritage();
  const total = (enfances: readonly Enfance[]) => moyenne(enfances.map((e) => epanouissementTotal(e.etatFinal.epanouissement)));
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

/** Le moins de jouets et livres différents utilisés en une Journée par l'Optimiseur, quand il en possède au moins 3 (0 s'il n'en possède jamais autant). */
function objetsDistinctsDeLOptimiseur(simulation: Simulation): number {
  const journees = journeesCompletes(simulation.de('optimiseur')).filter((j) => j.objetsDisponibles >= 3);
  return journees.length === 0 ? 0 : minimum(journees.map((j) => j.objetsDistincts));
}

/** Ce que rapporte une Journée à répéter un seul geste, rapporté à une Journée variée de l'Appliqué. */
function soinMiracle(simulation: Simulation): number {
  const gestes: Geste[] = SOINS_DISPONIBLES.filter((soin) => soin !== 'coucher').map((soin) => ({ soin }));
  const variee = simulation.de('applique').moyennes.epanouissementParJournee;
  // Le Répétitif ne tire rien au hasard : quelques enfances suffisent.
  const graines = simulation.graines.slice(0, 5);
  return Math.max(...gestes.map((geste) => simulation.de(repetitif(geste), graines).moyennes.epanouissementParJournee / variee));
}

/** Les cibles de la spec (section 16). Ajouter une cible ici l'ajoute au rapport et à la CI. */
export const CIBLES: readonly Cible[] = [
  // Rythme
  { famille: 'Rythme', nom: "l'Appliqué donne 18 à 24 Soins par Journée", mesurer: (s) => s.de('applique').moyennes.soins, min: 18, max: 24 },
  { famille: 'Rythme', nom: "l'Appliqué utilise au moins 90 % des 720 minutes", mesurer: (s) => s.de('applique').moyennes.minutes / 720, min: 0.9, unite: '%' },
  { famille: 'Rythme', nom: "l'Appliqué fait 2 à 3 siestes par Journée au premier Stade", mesurer: (s) => siestes(s, '0-6'), min: 2, max: 3 },
  { famille: 'Rythme', nom: "l'Appliqué fait une sieste par Journée au dernier Stade", mesurer: (s) => siestes(s, '18-36'), min: 0.75, max: 1.4 },

  // Bien-être moyen
  { famille: 'Bien-être', nom: "Bien-être moyen de l'Optimiseur entre 75 et 90 %", mesurer: (s) => s.de('optimiseur').moyennes.bienEtre / 100, min: 0.75, max: 0.9, unite: '%' },
  { famille: 'Bien-être', nom: "Bien-être moyen de l'Appliqué entre 75 et 90 %", mesurer: (s) => s.de('applique').moyennes.bienEtre / 100, min: 0.75, max: 0.9, unite: '%' },
  {
    famille: 'Bien-être',
    nom: 'Bien-être moyen du Distrait entre 50 et 65 %',
    mesurer: (s) => s.de('distrait').moyennes.bienEtre / 100,
    min: 0.5,
    max: 0.65,
    unite: '%',
    attendue: '#40',
    raison: "les Jauges ne baissent qu'avec les Soins : un Parent qui en donne peu les voit peu baisser. Les Imprévus (#31) n'y changent presque rien (−1 point) : le Distrait n'en vit que 0,7 par Journée, en résout la moitié, et la baisse accélérée (×4, même ×8 testé) ne joue que pendant ses quelques Soins suivants. Il faudrait que les heures sans Soin comptent aussi (Journée abandonnée ou couchée tôt)",
  },
  {
    famille: 'Bien-être',
    nom: 'Bien-être moyen du Négligent entre 30 et 45 %',
    mesurer: (s) => s.de('negligent').moyennes.bienEtre / 100,
    min: 0.3,
    max: 0.45,
    unite: '%',
    attendue: '#40',
    raison: "même cause que pour le Distrait : sa Journée tient en 2 heures, ses Jauges ont peu le temps de baisser ; il vit 0,5 Imprévu par Journée (Imprévus #31 livrés, effet −1 point)",
  },

  // Jauge à 0 %
  { famille: 'Jauge à 0 %', nom: "jamais chez l'Appliqué", mesurer: (s) => s.de('applique').parts.jaugeAZero, max: 0, unite: '%' },
  { famille: 'Jauge à 0 %', nom: 'dans moins de 10 % des Journées du Distrait', mesurer: (s) => s.de('distrait').parts.jaugeAZero, max: 0.1, unite: '%' },

  // Lassitude
  { famille: 'Lassitude', nom: '3ᵉ utilisation dans la Journée : au plus la moitié du gain', mesurer: (s) => s.sondeDeLassitude().troisiemeUtilisation, max: 0.5, unite: '%' },
  { famille: 'Lassitude', nom: 'encore sensible le lendemain', mesurer: (s) => s.sondeDeLassitude().apresUneNuit, max: 0.95, unite: '%' },
  { famille: 'Lassitude', nom: 'effacée en 2 Journées', mesurer: (s) => s.sondeDeLassitude().apresDeuxNuits, min: 0.95, unite: '%' },

  // Pas de Soin miracle
  { famille: 'Pas de Soin miracle', nom: "répéter un seul Soin ou jouet rapporte moins de la moitié d'une Journée variée", mesurer: soinMiracle, max: 0.5, unite: '%' },
  { famille: 'Pas de Soin miracle', nom: "l'Optimiseur utilise chaque Journée au moins 3 jouets ou livres différents (dès qu'il en possède 3)", mesurer: (s) => objetsDistinctsDeLOptimiseur(s), min: 3, attendue: '#40', raison: "depuis les vrais objets (#30), il faut les acheter : l'Optimiseur enchaîne ~55 Soins courts par Journée, ses consommables mangent l'Allocation et il ne possède au plus que 2 jouets ou livres (l'Appliqué, 23 Soins, en a 17) ; prix, consommation et revenus à recaler" },
  { famille: 'Pas de Soin miracle', nom: "l'Optimiseur donne chaque Journée au moins 6 Soins distincts", mesurer: (s) => minimum(journeesCompletes(s.de('optimiseur')).map((j) => j.soinsDistincts)), min: 6 },

  // Cibles dont la mécanique arrive avec les tickets suivants.
  { famille: 'Mérite', nom: "l'Optimiseur dépasse l'Appliqué d'au plus 15 % d'Épanouissement total", mesurer: (s) => s.de('optimiseur').moyennes.epanouissementFinal / s.de('applique').moyennes.epanouissementFinal - 1, max: 0.15, unite: '%', attendue: '#40', raison: "l'Optimiseur enchaîne les Soins courts avec des jouets neufs ; à revoir avec les objets (#30), les Événements (#31) et les Mentions (#34)" },
  {
    famille: 'Mérite',
    nom: "l'Optimiseur obtient une Mention de plus dans moins de 20 % des parties",
    mesurer: mentionDePlus,
    max: 0.2,
    unite: '%',
    attendue: '#40',
    raison: "incompatible avec les cibles des Mentions telles qu'écrites : si l'Optimiseur a « Prêt à conquérir le monde » dans ≥ 90 % des parties et l'Appliqué dans 40 à 60 % (sinon « Plein de curiosité »), l'Optimiseur a une Mention de plus dans au moins 30 % des parties. À trancher dans la spec",
  },
  { famille: 'Personnalité', nom: "chez l'Appliqué, Domaine favorisé en tête et freiné en dernier dans ~70 % des enfances", mesurer: (s) => s.de('applique').parts.personnaliteLisible, min: 0.6, max: 0.8, unite: '%', attendue: '#40', raison: "les Domaines de l'Appliqué sont trop inégaux (≈ 770 en hygiène, 900 en alimentation, 1 300 en langage, 1 460 en motricité, 1 560 en curiosité à 36 mois) et le ralentissement des Domaines développés tasse tout facteur de gain (l'Épanouissement final suit à peu près sa racine carrée) : avec l'effet retenu (×1,05 / ×0,8) on mesure 9 %, à ×1,3 / ×0,75 on n'atteint que 27 %, à ×2,5 / ×0,4 environ 65 %, mais dès ×1,1 sur le favorisé l'Optimiseur enchaîne les Pots (hygiène favorisée) et tombe sous 6 Soins distincts. Il faut d'abord rééquilibrer les gains par Domaine (et le Pot), puis renforcer EFFET_DE_LA_PERSONNALITE" },
  { famille: 'Héritage', nom: "un Appliqué tout équipé en super gagne au plus 10 % de plus qu'avec le Trousseau", mesurer: gainDeLHeritage, max: 0.1, unite: '%' },
  { famille: 'Héritage', nom: "un Appliqué tout équipé en super n'a jamais plus d'une Mention au-dessus", mesurer: mentionsDeLHeritage, max: 1 },
  { famille: 'Premières fois', nom: "l'Appliqué et le Distrait les atteignent toutes, le Négligent au moins 13 sur 15, aux âges visés", attendue: '#33' },
  { famille: 'Mentions', nom: "l'Optimiseur « Prêt à conquérir le monde » dans au moins 90 % des parties", mesurer: (s) => s.de('optimiseur').mentions.pretAConquerirLeMonde, min: 0.9, unite: '%' },
  { famille: 'Mentions', nom: "l'Appliqué « Prêt à conquérir le monde » dans 40 à 60 % des parties", mesurer: (s) => s.de('applique').mentions.pretAConquerirLeMonde, min: 0.4, max: 0.6, unite: '%' },
  { famille: 'Mentions', nom: "l'Appliqué, sinon « Plein de curiosité »", mesurer: (s) => s.de('applique').mentions.pretAConquerirLeMonde + s.de('applique').mentions.pleinDeCuriosite, min: 0.95, unite: '%' },
  { famille: 'Mentions', nom: "le Distrait « Bien dans ses chaussons » dans au moins 60 % des parties", mesurer: (s) => s.de('distrait').mentions.bienDansSesChaussons, min: 0.6, unite: '%' },
  { famille: 'Mentions', nom: "le Négligent « À son rythme » dans au moins 70 % des parties", mesurer: (s) => s.de('negligent').mentions.aSonRythme, min: 0.7, unite: '%' },
  { famille: 'Économie', nom: "Colis de Mamie : jamais pour l'Appliqué", mesurer: (s) => s.de('applique').parts.colisDeMamie, max: 0, unite: '%' },
  { famille: 'Économie', nom: "Colis de Mamie : jamais pour l'Optimiseur", mesurer: (s) => s.de('optimiseur').parts.colisDeMamie, max: 0, unite: '%' },
  { famille: 'Économie', nom: 'Colis de Mamie : au plus 5 % des Journées du Distrait', mesurer: (s) => s.de('distrait').parts.colisDeMamie, max: 0.05, unite: '%' },
  { famille: 'Économie', nom: "l'Appliqué achète environ un objet durable super toutes les 5 Journées (possédés à sa Rentrée)", mesurer: objetsSuperPar5Journees, min: 0.7, max: 1.4, attendue: '#40', raison: "mesurée depuis la Rentrée (#34) : l'Appliqué n'achète jamais d'objet super (aucun à sa Rentrée) et n'a qu'un tiers de ses emplacements en « bon » ; ses courses gardent la réserve du plein et passent aux jouets les moins chers dès que l'amélioration suivante est hors de portée. Prix de l'équipement, Allocation et réserve à recaler" },
  { famille: 'Économie', nom: "à la première Rentrée de l'Appliqué, l'équipement essentiel est tout en bon (au moins)", mesurer: (s) => minimum(equipementALaRentree(s, ['bon', 'super'])), min: 1, unite: '%', attendue: '#40', raison: "mesurée depuis la Rentrée (#34) : l'Appliqué n'achète jamais d'objet super (aucun à sa Rentrée) et n'a qu'un tiers de ses emplacements en « bon » ; ses courses gardent la réserve du plein et passent aux jouets les moins chers dès que l'amélioration suivante est hors de portée. Prix de l'équipement, Allocation et réserve à recaler" },
  { famille: 'Économie', nom: "à la première Rentrée de l'Appliqué, environ la moitié de l'équipement est en super", mesurer: (s) => moyenne(equipementALaRentree(s, ['super'])), min: 0.3, max: 0.7, unite: '%', attendue: '#40', raison: "mesurée depuis la Rentrée (#34) : l'Appliqué n'achète jamais d'objet super (aucun à sa Rentrée) et n'a qu'un tiers de ses emplacements en « bon » ; ses courses gardent la réserve du plein et passent aux jouets les moins chers dès que l'amélioration suivante est hors de portée. Prix de l'équipement, Allocation et réserve à recaler" },
  { famille: 'Événements', nom: "l'Appliqué vit 1 à 2 Imprévus par Journée en moyenne", mesurer: (s) => s.de('applique').moyennes.imprevus, min: 1, max: 2 },
  { famille: 'Événements', nom: 'réveil nocturne au plus une Journée sur 5', mesurer: (s) => s.de('applique').parts.reveilNocturne, max: 0.2, unite: '%' },
  { famille: 'Événements', nom: "l'Appliqué vit environ un Petit bonheur toutes les 2 Journées", mesurer: (s) => s.de('applique').moyennes.petitsBonheurs, min: 0.4, max: 0.6 },
  { famille: 'Événements', nom: "2 à 4 « doudou perdu » par enfance chez l'Appliqué", mesurer: (s) => s.de('applique').moyennes.doudouPerduParEnfance, min: 2, max: 4 },
];

/** La cible passe-t-elle avec cette valeur ? */
export function atteinte(cible: Cible, valeur: number): boolean {
  return (cible.min === undefined || valeur >= cible.min) && (cible.max === undefined || valeur <= cible.max);
}
