import {
  achatPossible,
  acheter,
  appliquerSoin,
  besoinParJournee,
  CHAUSSURES_DE_MARCHE,
  estJouetOuLivre,
  consommablesARacheter,
  JOUETS_ET_LIVRES,
  saisonDuBebe,
  saisonsDesTenuesAdaptees,
  TENUES,
  type Article,
  type JouetOuLivreId,
  EQUIPEMENTS,
  enVente,
  possede,
  prix,
  qualiteDeLEmplacement,
  refaireLePlein,
  type Emplacement,
  type EquipementId,
  type Qualite,
  bienEtre,
  choixDuSoin,
  dureeDuSoin,
  epanouissementTotal,
  imprevuEnAttente,
  soinsQuiRepondent,
  SOINS_DISPONIBLES,
  soinPossible,
  type EtatPartie,
  type Jauges,
  type OptionsDeSoin,
  type SoinId,
  stadeDe,
} from '../engine';
import type { Affaires } from './affaires';
import { ABANDONNER, type Geste, type Parent, type ProfilDeParent } from './simulateur';
import type { Tirage } from './tirage';

const VINGT_HEURES = 20 * 60;
const COUCHER: Geste = { soin: 'coucher' };

/** Le geste est faisable et finit avant 20 h (sinon le Bébé s'endort seul : Coucher forcé). */
export function faisable(etat: EtatPartie, geste: Geste): boolean {
  if (!soinPossible(etat, geste.soin, geste.options)) return false;
  return geste.soin === 'coucher' || etat.journee.minute + dureeDuSoin(etat, geste.soin, geste.options) < VINGT_HEURES;
}

/** Ce qui se passe dans la tête du Parent pendant la Journée en cours. */
class MemoireDuJour {
  private jour: string | null = null;
  gestes = 0;
  private utilisations = new Map<string, number>();

  /** Remet la mémoire à zéro quand une nouvelle Journée commence. */
  suivre(etat: EtatPartie): void {
    if (etat.journee.jour === this.jour) return;
    this.jour = etat.journee.jour;
    this.gestes = 0;
    this.utilisations.clear();
  }

  noter(geste: Geste): Geste {
    this.gestes += 1;
    const objet = geste.options?.objet;
    if (objet) this.utilisations.set(objet, (this.utilisations.get(objet) ?? 0) + 1);
    return geste;
  }

  /** L'objet le moins utilisé aujourd'hui (le premier à égalité). */
  moinsUtilise<T extends string>(objets: readonly T[]): T | undefined {
    return [...objets].sort((a, b) => (this.utilisations.get(a) ?? 0) - (this.utilisations.get(b) ?? 0))[0];
  }

  fois(soin: SoinId, etat: EtatPartie): number {
    return etat.journee.journal.filter((vignette) => vignette.soin === soin).length;
  }
}

/**
 * Le geste qui répond à l'Imprévu en attente, s'il est faisable. Doudou perdu : le Parent ne sait pas
 * quel doudou le Bébé préfère, il essaie le premier que le Câlin propose encore.
 */
function reponseALImprevu(etat: EtatPartie): Geste | undefined {
  const gestes = soinsQuiRepondent(etat).map((soin): Geste => {
    const doudou = imprevuEnAttente(etat) === 'doudouPerdu' ? choixDuSoin(etat, soin).doudous[0] : undefined;
    return doudou ? { soin, options: { doudou } } : { soin };
  });
  return gestes.find((geste) => faisable(etat, geste));
}

/** Nourrir avec l'aliment le moins donné aujourd'hui, pour suivre les portions. */
function nourrir(etat: EtatPartie): Geste {
  const aliments = choixDuSoin(etat, 'nourrir').aliments;
  if (aliments.length === 0) return { soin: 'nourrir' };
  const donnes = (aliment: string) => etat.journee.journal.filter((vignette) => vignette.aliment === aliment).length;
  const aliment = [...aliments].sort((a, b) => donnes(a) - donnes(b))[0];
  return { soin: 'nourrir', options: aliment ? { aliment } : {} };
}

/** La liste commencée au rang `tour` : le Parent varie ses activités. */
function tourner<T>(liste: readonly T[], tour: number): T[] {
  const debut = liste.length === 0 ? 0 : tour % liste.length;
  return [...liste.slice(debut), ...liste.slice(0, debut)];
}

function avecObjet(soin: 'jouer' | 'histoire', objet: JouetOuLivreId | undefined, options: OptionsDeSoin = {}): Geste {
  return { soin, options: objet ? { ...options, objet } : options };
}

const QUALITES: readonly Qualite[] = ['simple', 'bon', 'super'];

/** Sous gardés de côté pour les consommables avant d'acheter de l'équipement. */
const RESERVE_POUR_LE_PLEIN = 100;

/** Sous qu'un Parent prévoyant ne dépense pas en refaisant le plein : de quoi faire face à un imprévu (les culottes de « Propre le jour »…). */
const RESERVE_POUR_LES_IMPREVUS = 120;

/** Jouets et livres qu'un Parent prévoyant garde sous la main pour varier, même quand il épargne. */
const JOUETS_ET_LIVRES_POUR_VARIER = 6;

/** Les améliorations d'équipement en vente, jusqu'à la Qualité donnée, la moins chère d'abord. */
function ameliorations(etat: EtatPartie, jusqua: Qualite): EquipementId[] {
  return (Object.keys(EQUIPEMENTS) as EquipementId[])
    .filter((article) => {
      const { emplacement, qualite } = EQUIPEMENTS[article];
      const actuelle = qualiteDeLEmplacement(etat, emplacement);
      const meilleure = actuelle === undefined || QUALITES.indexOf(qualite) > QUALITES.indexOf(actuelle);
      return meilleure && QUALITES.indexOf(qualite) <= QUALITES.indexOf(jusqua) && enVente(etat, article) && !possede(etat, article);
    })
    .sort((a, b) => rangDuTempsGagne(a) - rangDuTempsGagne(b) || prix(etat, a) - prix(etat, b));
}

/** Les emplacements dont le super fait gagner le plus de minutes par Journée d'abord (Balade, Nourrir, Bain…). */
const EMPLACEMENTS_PAR_TEMPS_GAGNE: readonly Emplacement[] = ['poussette', 'repas', 'baignoire', 'couchage', 'tableALanger', 'pot'];

/** Le rang d'un article super par minutes gagnées ; avant le super, seul le prix compte. */
function rangDuTempsGagne(article: EquipementId): number {
  const { emplacement, qualite } = EQUIPEMENTS[article];
  return qualite === 'super' ? EMPLACEMENTS_PAR_TEMPS_GAGNE.indexOf(emplacement) : 0;
}

/** Les jouets et livres en vente qu'il n'a pas encore : les meilleurs d'abord, ceux du Stade du Bébé avant les anciens. */
function jouetsEtLivresSouhaites(etat: EtatPartie): JouetOuLivreId[] {
  const stade = stadeDe(etat);
  const rang = (objet: JouetOuLivreId) => QUALITES.indexOf(JOUETS_ET_LIVRES[objet].qualite) + (JOUETS_ET_LIVRES[objet].stade === stade ? 3 : 0);
  return (Object.keys(JOUETS_ET_LIVRES) as JouetOuLivreId[])
    .filter((objet) => enVente(etat, objet) && !possede(etat, objet))
    .sort((a, b) => rang(b) - rang(a) || prix(etat, a) - prix(etat, b));
}

/**
 * Courses d'un Parent prévoyant : refaire le plein chaque matin en gardant une réserve, puis, par
 * ordre de priorité, l'équipement jusqu'à « bon » (des Jauges qui remontent mieux), les bons jouets
 * et livres (les meilleurs d'abord), l'équipement super, les jouets et livres simples, enfin une
 * tenue adaptée à la Météo du jour et les chaussures.
 * Il épargne pour la priorité du moment plutôt que de dépenser au fil de l'eau, sauf s'il n'a pas
 * assez de jouets et de livres pour varier. Il garde toujours de quoi refaire le plein.
 */
function coursesPrevoyantes(etat: EtatPartie): EtatPartie {
  const reserve = Math.min(etat.sous, RESERVE_POUR_LES_IMPREVUS);
  const plein = refaireLePlein({ ...etat, sous: etat.sous - reserve });
  let courant = { ...plein, sous: plein.sous + reserve };
  for (;;) {
    const abordable = (article: Article) => achatPossible(courant, article) && courant.sous - prix(courant, article) >= RESERVE_POUR_LE_PLEIN;
    // Une tenue adaptée à la Météo du jour, s'il n'en a aucune à la taille du Bébé.
    const pourLaMeteo = saisonsDesTenuesAdaptees(courant.journee.meteo, saisonDuBebe(courant)).flatMap((saison) =>
      TENUES.filter((tenue) => tenue.startsWith(`tenue-${saison}-`) && enVente(courant, tenue)),
    );
    const tenueDeSaison = pourLaMeteo.some((tenue) => possede(courant, tenue)) ? undefined : pourLaMeteo[0];
    const jouetsEtLivres = jouetsEtLivresSouhaites(courant);
    const deQualite = (objet: JouetOuLivreId) => JOUETS_ET_LIVRES[objet].qualite !== 'simple';
    const souhaits: Article[] = [
      ...ameliorations(courant, 'bon'),
      ...jouetsEtLivres.filter(deQualite),
      ...ameliorations(courant, 'super'),
      ...jouetsEtLivres.filter((objet) => !deQualite(objet)),
      ...[...(tenueDeSaison ? [tenueDeSaison] : []), CHAUSSURES_DE_MARCHE].filter((a) => enVente(courant, a) && !possede(courant, a)),
    ];
    const pourVarier = courant.objets.filter(estJouetOuLivre).length < JOUETS_ET_LIVRES_POUR_VARIER;
    const premier = souhaits[0];
    const article =
      premier !== undefined && abordable(premier)
        ? premier
        : pourVarier
          ? jouetsEtLivresSouhaites(courant).filter(abordable).sort((a, b) => prix(courant, a) - prix(courant, b))[0]
          : undefined;
    if (article === undefined) return courant;
    courant = acheter(courant, article);
  }
}

/** Courses du Distrait : il ne refait le plein que quand Mamie le lui rappelle. */
function coursesSurRappel(etat: EtatPartie): EtatPartie {
  return consommablesARacheter(etat).length > 0 ? refaireLePlein(etat) : etat;
}

/** Courses du Négligent : « que le nécessaire », un lot de ce qui ne suffira pas pour la Journée. */
function coursesDuStrictNecessaire(etat: EtatPartie): EtatPartie {
  return consommablesARacheter(etat).reduce(
    (courant, consommable) =>
      courant.stock[consommable] < besoinParJournee(courant.bebe.ageSemaines, consommable) &&
      achatPossible(courant, consommable)
        ? acheter(courant, consommable)
        : courant,
    etat,
  );
}

/** L'Appliqué réveille le Bébé de sa sieste au plus tard à 19 h, pour lui donner ses soins du soir. */
const FIN_DE_LA_SIESTE = 19 * 60;

/** « Jauges hautes » : l'Appliqué répond à un besoin dès que sa Jauge passe sous ce niveau (la sieste, sous 40 %). */
const SEUIL_DE_L_APPLIQUE = 65;

/**
 * Appliqué : garde les Jauges hautes, varie jouets et livres, donne des soins du soir
 * et remplit sa Journée (~20 Soins). Il réagit aux Jauges, il ne suit pas de script.
 */
export const applique: ProfilDeParent = {
  nom: 'Appliqué',
  adopter(): Parent {
    const memoire = new MemoireDuJour();
    return {
      faireLesCourses: coursesPrevoyantes,
      decider(etat, affaires) {
        memoire.suivre(etat);
        const { jauges } = etat;
        // Un Imprévu passe avant tout : l'Appliqué y répond tout de suite.
        const imprevu = reponseALImprevu(etat);
        const besoins: Geste[] = imprevu ? [imprevu] : [];
        if (jauges.satiete < SEUIL_DE_L_APPLIQUE) besoins.push(nourrir(etat));
        if (jauges.proprete < SEUIL_DE_L_APPLIQUE) besoins.push({ soin: soinPossible(etat, 'pot') ? 'pot' : 'changer' });
        const soir = etat.journee.minute >= 18 * 60;
        // Fatigué le soir, le Bébé va au lit (après un câlin du soir) plutôt qu'à la sieste.
        const soinDuSoirDonne = etat.journee.journal.some((c) => c.soin !== undefined && c.minute >= 18 * 60);
        // La sieste de l'après-midi s'arrête à temps pour les soins du soir.
        const dureeDeSieste = Math.min(jauges.energie < 25 ? 120 : 90, Math.max(60, Math.floor((FIN_DE_LA_SIESTE - etat.journee.minute) / 30) * 30));
        if (jauges.energie < 40)
          besoins.push(soir ? (soinDuSoirDonne ? COUCHER : { soin: 'calin' }) : { soin: 'sieste', options: { duree: dureeDeSieste } });
        if (jauges.amusement < SEUIL_DE_L_APPLIQUE) besoins.push(avecObjet('jouer', memoire.moinsUtilise(affaires.jouets)));
        // Les histoires longues dès qu'elles sont débloquées.
        const histoire = avecObjet('histoire', memoire.moinsUtilise(affaires.livres), choixDuSoin(etat, 'histoire').histoireLongue ? { histoireLongue: true } : {});
        const eveil: Geste[] = soir
          ? [{ soin: 'bain' }, histoire, { soin: 'calin' }]
          : [
              histoire,
              // Le grand Bébé joue plus longtemps.
              avecObjet('jouer', memoire.moinsUtilise(affaires.jouets), { duree: etat.bebe.ageSemaines >= 78 ? 60 : 30 }),
              { soin: 'balade' },
              { soin: 'calin' },
            ];
        // Un seul bain par Journée.
        const aFaire = eveil.filter((geste) => geste.soin !== 'bain' || memoire.fois('bain', etat) === 0);
        const rotation = tourner(aFaire, memoire.gestes);
        const geste = [...besoins, ...rotation].find((candidat) => faisable(etat, candidat));
        if (!geste || etat.journee.minute >= 19 * 60 + 30) return memoire.noter(COUCHER);
        return memoire.noter(geste);
      },
    };
  },
};

/** Le Soin qui répond à chaque Jauge. */
const SOIN_DE_LA_JAUGE: Record<keyof Jauges, SoinId> = {
  energie: 'sieste',
  satiete: 'nourrir',
  proprete: 'changer',
  amusement: 'jouer',
};

/** Les gestes qui répondent au besoin du Bébé le plus pressant d'abord. */
function gestesParBesoin(etat: EtatPartie, jouet: JouetOuLivreId | undefined): Geste[] {
  const jauges = Object.keys(SOIN_DE_LA_JAUGE) as (keyof Jauges)[];
  return [...jauges]
    .sort((a, b) => etat.jauges[a] - etat.jauges[b])
    .map((jauge): Geste => {
      const soin = SOIN_DE_LA_JAUGE[jauge];
      if (soin === 'nourrir') return nourrir(etat);
      if (soin === 'jouer') return avecObjet('jouer', jouet);
      return { soin };
    });
}

/** Un geste quelconque parmi les Soins faisables (hors Coucher), sans option choisie. */
function gesteAuHasard(etat: EtatPartie, tirage: Tirage, affaires: Affaires, jouet: JouetOuLivreId | undefined): Geste | undefined {
  const gestes = SOINS_DISPONIBLES.filter((soin) => soin !== 'coucher')
    .map((soin): Geste => {
      if (soin === 'jouer') return avecObjet('jouer', jouet);
      if (soin === 'histoire') return avecObjet('histoire', affaires.livres[0]);
      return { soin };
    })
    .filter((geste) => faisable(etat, geste));
  return gestes.length === 0 ? undefined : tirage.parmi(gestes);
}

/** Le Distrait remarque un Imprévu une fois sur deux (sauf si le Bébé réclame). */
const CHANCE_QUE_LE_DISTRAIT_REMARQUE = 0.5;

/** « Un peu au hasard » : le Distrait ne répond au besoin que quand le Bébé réclame, sous ce niveau. */
const URGENCE_DU_DISTRAIT = 20;

/**
 * Distrait : 8 à 12 Soins un peu au hasard (il ne répond au besoin du Bébé que quand il réclame),
 * 1 Journée sur 3 laissée en plan, et souvent le même jouet.
 */
export const distrait: ProfilDeParent = {
  nom: 'Distrait',
  adopter(tirage): Parent {
    const memoire = new MemoireDuJour();
    let soinsDuJour = 0;
    let abandon = false;
    return {
      faireLesCourses: coursesSurRappel,
      decider(etat, affaires) {
        memoire.suivre(etat);
        if (memoire.gestes === 0) {
          soinsDuJour = tirage.entre(8, 12);
          abandon = tirage.chance(1 / 3);
        }
        const jouet = tirage.chance(0.7) || affaires.jouets.length === 0 ? affaires.jouets[0] : tirage.parmi(affaires.jouets);
        const reste = soinsDuJour - memoire.gestes;
        if (reste <= 0) return ABANDONNER;
        if (reste === 1 && !abandon) return memoire.noter(COUCHER);
        const urgence = Math.min(...Object.values(etat.jauges)) < URGENCE_DU_DISTRAIT;
        // Un Imprévu, il le remarque une fois sur deux, ou quand le Bébé réclame.
        const imprevu = reponseALImprevu(etat);
        if (imprevu && (urgence || tirage.chance(CHANCE_QUE_LE_DISTRAIT_REMARQUE))) return memoire.noter(imprevu);
        const geste = urgence
          ? gestesParBesoin(etat, jouet).find((candidat) => faisable(etat, candidat))
          : gesteAuHasard(etat, tirage, affaires, jouet);
        return memoire.noter(geste ?? COUCHER);
      },
    };
  },
};

/**
 * Négligent : 4 à 6 Soins, toujours les mêmes, dans le même ordre, avec le même jouet.
 * Il oublie toujours le même besoin (satiété, propreté ou amusement : l'énergie remonte chaque nuit)
 * et ne répond jamais aux Imprévus : seule sa routine les résout, par hasard.
 */
export const negligent: ProfilDeParent = {
  nom: 'Négligent',
  adopter(tirage): Parent {
    const memoire = new MemoireDuJour();
    const oubliee = tirage.parmi<keyof Jauges>(['satiete', 'proprete', 'amusement']);
    const routine = (['satiete', 'proprete', 'amusement'] as const).filter((jauge) => jauge !== oubliee);
    let soinsDuJour = 0;
    return {
      faireLesCourses: coursesDuStrictNecessaire,
      decider(etat, affaires) {
        memoire.suivre(etat);
        if (memoire.gestes === 0) soinsDuJour = tirage.entre(4, 6);
        if (memoire.gestes >= soinsDuJour - 1) return memoire.noter(COUCHER);
        // Sa routine, dans l'ordre ; si le Soin du moment est impossible (plus de culottes…), il passe au suivant.
        const gestes = tourner(routine, memoire.gestes).map((jauge): Geste => {
          const soin = SOIN_DE_LA_JAUGE[jauge];
          return soin === 'jouer' ? avecObjet('jouer', affaires.jouets[0]) : { soin };
        });
        return memoire.noter(gestes.find((geste) => faisable(etat, geste)) ?? COUCHER);
      },
    };
  },
};

/** Tous les gestes que l'Optimiseur envisage : chaque Soin avec chacune de ses options. */
function gestesEnvisageables(etat: EtatPartie, jouet: JouetOuLivreId | undefined, livre: JouetOuLivreId | undefined): Geste[] {
  return SOINS_DISPONIBLES.filter((soin) => soin !== 'coucher').flatMap((soin): Geste[] => {
    const choix = choixDuSoin(etat, soin);
    const objet = soin === 'jouer' ? jouet : soin === 'histoire' ? livre : undefined;
    const base: OptionsDeSoin = objet ? { objet } : {};
    const variantes: OptionsDeSoin[] = [
      ...(choix.durees.length > 0 ? choix.durees.map((duree) => ({ ...base, duree })) : [base]),
      ...(choix.histoireLongue ? [{ ...base, histoireLongue: true }] : []),
      ...choix.aliments.map((aliment) => ({ ...base, aliment })),
    ];
    return variantes.map((options) => ({ soin, options }));
  });
}

/**
 * Valeur, en Épanouissement, d'un point de Bien-être gardé jusqu'à la fin de la Journée,
 * par minute restante : l'Optimiseur sait que le Bien-être multiplie tous les gains à venir.
 */
const VALEUR_DU_BIEN_ETRE = 0.003;
/** Une Jauge à 0 % freine fortement l'Épanouissement : l'Optimiseur l'évite. */
const PENALITE_JAUGE_VIDE = 20;

function jaugeVide(etat: EtatPartie): boolean {
  return Object.values(etat.jauges).some((valeur) => valeur <= 0);
}

/**
 * Optimiseur : à chaque Soin, essaie tous les gestes possibles et garde celui qui rapporte
 * le plus d'Épanouissement par minute de l'heure du Bébé, en comptant ce que le Bien-être
 * gardé rapportera d'ici la fin de la Journée. Sert à détecter les stratégies dégénérées.
 */
export const optimiseur: ProfilDeParent = {
  nom: 'Optimiseur',
  adopter(): Parent {
    const memoire = new MemoireDuJour();
    return {
      faireLesCourses: coursesPrevoyantes,
      decider(etat, affaires) {
        memoire.suivre(etat);
        // Il connaît le bonus d'une réponse immédiate : un Imprévu passe avant tout.
        const imprevu = reponseALImprevu(etat);
        if (imprevu) return memoire.noter(imprevu);
        const avant = epanouissementTotal(etat.epanouissement);
        let meilleur: { geste: Geste; score: number } | undefined;
        const gestes = gestesEnvisageables(etat, memoire.moinsUtilise(affaires.jouets), memoire.moinsUtilise(affaires.livres));
        for (const geste of gestes) {
          if (!faisable(etat, geste)) continue;
          const apres = appliquerSoin(etat, geste.soin, geste.options).etat;
          const duree = apres.journee.minute - etat.journee.minute;
          const restant = VINGT_HEURES - apres.journee.minute;
          const valeur =
            epanouissementTotal(apres.epanouissement) -
            avant +
            VALEUR_DU_BIEN_ETRE * restant * (bienEtre(apres.jauges) - bienEtre(etat.jauges)) -
            (jaugeVide(apres) ? PENALITE_JAUGE_VIDE : 0);
          const score = valeur / duree;
          if (!meilleur || score > meilleur.score) meilleur = { geste, score };
        }
        return memoire.noter(meilleur?.geste ?? COUCHER);
      },
    };
  },
};

/** Les 4 profils de Parent de la spec (section 16). Ajouter un profil ici le fait jouer par le simulateur. */
export const PROFILS = { optimiseur, applique, distrait, negligent } satisfies Record<string, ProfilDeParent>;


/**
 * Répète toute la Journée le même geste (même Soin, même jouet ou livre), puis couche le Bébé :
 * sert à vérifier qu'aucun Soin n'est miraculeux. Son jouet ou son livre lui est offert dès sa
 * première Journée : la sonde mesure la répétition, pas l'épargne.
 */
export function repetitif(geste: Geste): ProfilDeParent {
  const objet = geste.options?.objet;
  return {
    nom: `Répétitif (${geste.soin}${objet ? ` avec ${objet}` : ''})`,
    adopter(): Parent {
      return {
        faireLesCourses: (etat) => coursesPrevoyantes(objet && !possede(etat, objet) ? { ...etat, objets: [...etat.objets, objet] } : etat),
        decider: (etat) => (faisable(etat, geste) ? geste : COUCHER),
      };
    },
  };
}
