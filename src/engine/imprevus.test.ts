import { describe, expect, it } from 'vitest';
import { ENERGIE_AU_REVEIL, MALUS_COUCHER_RATE } from './regles';
import {
  appliquerSoin,
  choixDuSoin,
  estUnImprevu,
  IMPREVUS,
  imprevuEnAttente,
  ouvrir,
  naitre,
  soinPossible,
  soinsQuiRepondent,
  type Case,
  type EtatPartie,
  type ImprevuId,
  type OptionsDeSoin,
  type PremiereFoisId,
  type SoinId,
} from './index';

const LUNDI = { annee: 2026, mois: 12, jour: 21, heure: 9, minute: 0 };
const MARDI = { ...LUNDI, jour: 22 };

/** Un Bébé après sa toute première Journée (celle que guide Mamie, sans Imprévu). */
function bebeDuDeuxiemeJour(graine = 42): EtatPartie {
  const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
  return { ...etat, mamie: { ...etat.mamie, premiereJournee: false } };
}

function avecImprevu(etat: EtatPartie, id: ImprevuId): EtatPartie {
  return { ...etat, journee: { ...etat.journee, imprevu: { id, immediat: true } } };
}

describe('Imprévu en attente', () => {
  it('met en évidence le Soin qui y répond', () => {
    const etat = avecImprevu(bebeDuDeuxiemeJour(), 'coucheSale');

    expect(imprevuEnAttente(etat)).toBe('coucheSale');
    expect(soinsQuiRepondent(etat)).toEqual(['changer']);
  });

  it('fait baisser plus vite la Jauge concernée tant que le Parent n\'y répond pas', () => {
    const calme = bebeDuDeuxiemeJour();
    const enAttente = avecImprevu(calme, 'coucheSale');

    const sans = appliquerSoin(calme, 'calin').etat;
    const avec = appliquerSoin(enAttente, 'calin').etat;

    expect(avec.jauges.proprete).toBeLessThan(sans.jauges.proprete);
    expect(avec.jauges.satiete).toBe(sans.jauges.satiete);
    expect(imprevuEnAttente(avec)).toBe('coucheSale');
  });
});

describe('Réponse à un Imprévu', () => {
  it('le Soin qui répond tout de suite résout l\'Imprévu et rapporte un petit bonus dans le Domaine lié', () => {
    const calme = bebeDuDeuxiemeJour();
    const enAttente = avecImprevu(calme, 'coucheSale');

    const sans = appliquerSoin(calme, 'changer').etat;
    const avec = appliquerSoin(enAttente, 'changer').etat;

    expect(imprevuEnAttente(avec)).toBeUndefined();
    expect(avec.epanouissement.hygiene).toBeGreaterThan(sans.epanouissement.hygiene);
    expect(avec.epanouissement.langage).toBe(sans.epanouissement.langage);
  });

  it('une réponse tardive résout l\'Imprévu, sans bonus', () => {
    const calme = appliquerSoin(bebeDuDeuxiemeJour(), 'calin').etat;
    const tardif = { ...calme, journee: { ...calme.journee, imprevu: { id: 'coucheSale' as const, immediat: false } } };

    const sans = appliquerSoin(calme, 'changer').etat;
    const avec = appliquerSoin(tardif, 'changer').etat;

    expect(imprevuEnAttente(avec)).toBeUndefined();
    expect(avec.epanouissement.hygiene).toBe(sans.epanouissement.hygiene);
  });

  it('un autre Soin laisse l\'Imprévu en attente, et la réponse n\'est plus immédiate', () => {
    const enAttente = avecImprevu(bebeDuDeuxiemeJour(), 'coucheSale');

    const apres = appliquerSoin(enAttente, 'calin').etat;

    expect(apres.journee.imprevu).toEqual({ id: 'coucheSale', immediat: false });
  });
});

describe('Coucher', () => {
  it('un Imprévu encore en attente s\'efface au Coucher, sans autre sanction', () => {
    const enAttente = avecImprevu(bebeDuDeuxiemeJour(), 'coucheSale');
    const calme = bebeDuDeuxiemeJour();

    const couche = appliquerSoin(enAttente, 'coucher').etat;

    expect(imprevuEnAttente(couche)).toBeUndefined();
    expect(couche.jauges).toEqual(appliquerSoin(calme, 'coucher').etat.jauges);
  });

  it('il s\'efface aussi quand le Bébé s\'endort seul à 20 h', () => {
    const tard = bebeDuDeuxiemeJour();
    const soir = avecImprevu({ ...tard, journee: { ...tard.journee, minute: 20 * 60 - 10 } }, 'coucheSale');

    const endormi = appliquerSoin(soir, 'calin').etat;

    expect(endormi.journee.coucher).toBe('force');
    expect(imprevuEnAttente(endormi)).toBeUndefined();
  });
});

/**
 * Une Journée entière. Le Parent attentif fait Nourrir, Câlin, Jouer en boucle et répond à chaque
 * Imprévu dès qu'il arrive (le premier doudou proposé, s'il en faut un) ; l'autre fait Nourrir,
 * Jouer, Histoire, qui ne répondent à aucun Imprévu du premier Stade.
 */
function journee(etat: EtatPartie, attentif: boolean): EtatPartie {
  const ronde: SoinId[] = attentif ? ['nourrir', 'calin', 'jouer'] : ['nourrir', 'jouer', 'histoire'];
  let courant = etat;
  for (let i = 0; !courant.journee.terminee; i += 1) {
    const reponse = attentif ? soinsQuiRepondent(courant).find((soin) => soinPossible(courant, soin)) : undefined;
    const soin = reponse ?? ronde[i % ronde.length]!;
    const doudou = soin === 'calin' ? choixDuSoin(courant, 'calin').doudous[0] : undefined;
    const options = doudou ? { doudou } : {};
    const aTemps = courant.journee.minute + 30 <= 20 * 60 && soinPossible(courant, soin, options);
    courant = aTemps ? appliquerSoin(courant, soin, options).etat : appliquerSoin(courant, 'coucher').etat;
  }
  return courant;
}

const imprevusDuJournal = (journal: readonly Case[]) => journal.filter(estUnImprevu);

describe('Tirage des Imprévus', () => {
  const graines = Array.from({ length: 200 }, (_, i) => i + 1);
  const deuxiemeJournee = (graine: number, attentif: boolean) => {
    const premiere = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), LUNDI);
    return journee(ouvrir(appliquerSoin(premiere, 'coucher').etat, MARDI), attentif);
  };
  const attentives = graines.map((graine) => deuxiemeJournee(graine, true));
  const sansReponse = graines.map((graine) => deuxiemeJournee(graine, false));

  it('aucun Imprévu pendant la première Journée, que guide Mamie', () => {
    for (const graine of graines.slice(0, 50)) {
      const premiere = journee(ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), LUNDI), false);
      expect(imprevusDuJournal(premiere.journee.journal)).toEqual([]);
    }
  });

  it('au plus 2 Imprévus par Journée, et il en arrive', () => {
    const nombres = attentives.map((etat) => imprevusDuJournal(etat.journee.journal).length);

    expect(Math.max(...nombres)).toBe(2);
    expect(nombres.filter((n) => n > 0).length).toBeGreaterThan(100);
  });

  it('un Imprévu suit un Soin qui remplit sa condition et se pose en Case haute', () => {
    for (const etat of [...attentives, ...sansReponse]) {
      const { journal } = etat.journee;
      journal.forEach((vignette, i) => {
        if (!estUnImprevu(vignette)) return;
        const precedente = journal[i - 1];
        expect(precedente?.soin).toBeDefined();
        if (vignette.evenement === 'coucheSale' || vignette.evenement === 'rotRate') expect(precedente?.soin).toBe('nourrir');
        // Au premier Stade, seuls ces Imprévus peuvent arriver.
        expect(['coucheSale', 'rotRate', 'pleursDuSoir', 'doudouPerdu']).toContain(vignette.evenement);
        expect(vignette.scene).toBe(`evenement.${vignette.evenement}.0-6`);
        expect(vignette.minute).toBe(journal[i + 1]?.minute ?? etat.journee.minute);
      });
    }
  });

  it("un Imprévu qui ne suit pas un Soin précis (pleurs du soir, doudou perdu…) arrive d'autant plus souvent que le Soin a duré", () => {
    const pleursApres = (soin: SoinId, options: OptionsDeSoin = {}) =>
      graines.filter((graine) => {
        const etat = bebeDuDeuxiemeJour(graine);
        const soir = { ...etat, jauges: { ...etat.jauges, amusement: 30 }, journee: { ...etat.journee, minute: 17 * 60 } };
        return appliquerSoin(soir, soin, options).cases.some((vignette) => vignette.evenement === 'pleursDuSoir');
      }).length;

    expect(pleursApres('sieste', { duree: 120 })).toBeGreaterThan(4 * pleursApres('calin'));
  });

  it('un seul Imprévu attend à la fois : sans réponse, aucun autre n\'arrive avant le Coucher', () => {
    for (const etat of sansReponse) {
      expect(imprevusDuJournal(etat.journee.journal).length).toBeLessThanOrEqual(1);
    }
  });
});

describe('Doudou perdu', () => {
  /** Lou a un lapin et un ours ; c'est l'ours qu'elle préfère, en secret. */
  function doudouPerdu(): EtatPartie {
    const etat = bebeDuDeuxiemeJour();
    return avecImprevu({ ...etat, objets: [...etat.objets, 'doudouOurs'], doudouPrefere: 'doudouOurs' }, 'doudouPerdu');
  }

  it('le Câlin propose les doudous possédés', () => {
    expect(choixDuSoin(doudouPerdu(), 'calin').doudous).toEqual(['doudouLapin', 'doudouOurs']);
  });

  it('le bon doudou révèle le Doudou préféré et résout l\'Imprévu', () => {
    const { etat, cases } = appliquerSoin(doudouPerdu(), 'calin', { doudou: 'doudouOurs' });

    expect(etat.doudouPrefereDecouvert).toBe('doudouOurs');
    expect(imprevuEnAttente(etat)).toBeUndefined();
    expect(cases[0]?.voixOff).toMatch(/^case\.doudouRetrouve\.voixOff\./);
  });

  it('un autre doudou fait bouder le Bébé, l\'Imprévu reste en attente et ce doudou est éliminé', () => {
    const { etat, cases } = appliquerSoin(doudouPerdu(), 'calin', { doudou: 'doudouLapin' });

    expect(cases[0]?.bulle).toMatch(/^case\.doudouPerdu\.boude\./);
    expect(etat.doudouPrefereDecouvert).toBeNull();
    expect(imprevuEnAttente(etat)).toBe('doudouPerdu');
    expect(choixDuSoin(etat, 'calin').doudous).toEqual(['doudouOurs']);
    expect(soinPossible(etat, 'calin', { doudou: 'doudouLapin' })).toBe(false);
  });

  it('un doudou éliminé le reste au prochain « doudou perdu », et redevient un doudou comme les autres ensuite', () => {
    const boude = appliquerSoin(doudouPerdu(), 'calin', { doudou: 'doudouLapin' }).etat;
    const couche = appliquerSoin(boude, 'coucher').etat;

    expect(choixDuSoin(couche, 'calin').doudous).toEqual(['doudouLapin', 'doudouOurs']);
    expect(choixDuSoin(avecImprevu(couche, 'doudouPerdu'), 'calin').doudous).toEqual(['doudouOurs']);
  });
});

describe('Réveil nocturne', () => {
  /** 40 Journées d'affilée, chacune réduite à un Coucher bâclé (réveil avec le malus du Coucher raté). */
  const apresUnCoucherBacle = ENERGIE_AU_REVEIL - MALUS_COUCHER_RATE;
  function enfance(graine: number): EtatPartie[] {
    let etat = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), LUNDI);
    const journees = [etat];
    for (let jour = 1; jour < 40; jour += 1) {
      const date = new Date(Date.UTC(2026, 11, 21 + jour));
      etat = ouvrir(appliquerSoin(etat, 'coucher').etat, { annee: date.getUTCFullYear(), mois: date.getUTCMonth() + 1, jour: date.getUTCDate(), heure: 9, minute: 0 });
      journees.push(etat);
    }
    return journees;
  }
  const enfances = Array.from({ length: 30 }, (_, i) => enfance(i + 1));
  const agitee = (etat: EtatPartie) => etat.journee.journal.some((vignette) => vignette.evenement === 'reveilNocturne');

  it('« Nuit agitée… » est la première Case de la Journée : le Bébé démarre avec moins d\'énergie, rien à faire', () => {
    let reveils = 0;
    for (const journees of enfances) {
      for (const etat of journees.slice(1)) {
        if (!agitee(etat)) {
          expect(etat.jauges.energie).toBe(apresUnCoucherBacle);
          continue;
        }
        reveils += 1;
        expect(etat.journee.journal[0]).toMatchObject({ minute: 8 * 60, evenement: 'reveilNocturne', scene: expect.stringMatching(/^evenement\.reveilNocturne\./) });
        expect(etat.jauges.energie).toBeLessThan(apresUnCoucherBacle);
        expect(imprevuEnAttente(etat)).toBeUndefined();
      }
    }
    expect(reveils).toBeGreaterThan(30);
  });

  it('au plus une Journée sur 5', () => {
    for (const journees of enfances) {
      const jours = journees.flatMap((etat, i) => (agitee(etat) ? [i] : []));
      jours.slice(1).forEach((jour, i) => expect(jour - jours[i]!).toBeGreaterThanOrEqual(5));
      expect(jours[0] ?? 5).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('Catalogue des Imprévus', () => {
  it('reprend les Stades et les Soins de réponse de la spec (section 4.2)', () => {
    const tous = ['0-6', '6-12', '12-18', '18-36'];
    const spec: Record<ImprevuId, [string[], SoinId[]]> = {
      coucheSale: [tous, ['changer']],
      rotRate: [['0-6'], ['changer']],
      pleursDuSoir: [['0-6'], ['calin']],
      pousseeDentaire: [['6-12', '12-18'], ['calin']],
      pureePartout: [['6-12', '12-18'], ['bain']],
      doudouPerdu: [tous, ['calin']],
      grosBobo: [['12-18', '18-36'], ['calin']],
      grosseColere: [['18-36'], ['sieste', 'calin']],
      petitAccident: [tous, ['pot']],
      fresqueMurale: [['18-36'], ['bain']],
    };
    for (const [id, [stades, reponses]] of Object.entries(spec)) {
      expect(IMPREVUS[id as ImprevuId].condition.stades, id).toEqual(stades);
      expect(IMPREVUS[id as ImprevuId].reponses, id).toEqual(reponses);
    }
  });
});

/** Les Imprévus que ce Soin peut déclencher, sur 400 états du hasard. */
function imprevusApres(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin = {}): Set<string> {
  const vus = new Set<string>();
  for (let hasard = 0; hasard < 400; hasard += 1) {
    const { cases } = appliquerSoin({ ...etat, hasard }, soin, options);
    for (const vignette of cases) if (estUnImprevu(vignette)) vus.add(vignette.evenement!);
  }
  return vus;
}

function vecues(etat: EtatPartie, ...ids: PremiereFoisId[]): EtatPartie {
  const vignette: Case = { minute: 480, bulle: '', voixOff: '', expression: 'content' };
  return { ...etat, premieresFois: ids.map((id) => ({ id, ageSemaines: etat.bebe.ageSemaines, case: vignette })) };
}

describe('Conditions des Imprévus', () => {
  const aAns = (mois: number) => {
    const etat = bebeDuDeuxiemeJour();
    // Sans doudou : « doudou perdu », possible après tout Soin, ne brouille pas les comparaisons.
    const sansDoudou = { ...etat, doudouPrefere: null, objets: etat.objets.filter((objet) => !objet.startsWith('doudou')) };
    return { ...sansDoudou, bebe: { ...etat.bebe, ageSemaines: Math.ceil((mois * 13) / 3) }, deblocages: [...etat.deblocages, 'pot' as const] };
  };

  it('gros bobo : après la Balade ou Jouer, seulement une fois « Premiers pas » vécu', () => {
    expect(imprevusApres(aAns(14), 'balade').has('grosBobo')).toBe(false);
    expect(imprevusApres(vecues(aAns(14), 'premiersPas'), 'balade').has('grosBobo')).toBe(true);
    expect(imprevusApres(vecues(aAns(14), 'premiersPas'), 'histoire').has('grosBobo')).toBe(false);
  });

  it('petit accident : après Nourrir, entre « Premier mot » et « Propre le jour » ; la couche sale cesse à « Propre le jour »', () => {
    const parle = vecues(aAns(20), 'premierMot');
    expect(imprevusApres(aAns(20), 'nourrir').has('petitAccident')).toBe(false);
    expect(imprevusApres(parle, 'nourrir')).toEqual(new Set(['coucheSale', 'petitAccident']));
    const propre = vecues(aAns(32), 'premierMot', 'propreLeJour');
    expect(imprevusApres(propre, 'nourrir')).toEqual(new Set());
  });

  it('poussée dentaire : autour de « Première dent » seulement', () => {
    expect(imprevusApres(aAns(6), 'calin').has('pousseeDentaire')).toBe(true);
    const dentDeSixMois = { ...vecues(aAns(11), 'premiereDent') };
    dentDeSixMois.premieresFois = dentDeSixMois.premieresFois.map((p) => ({ ...p, ageSemaines: 26 }));
    expect(imprevusApres(dentDeSixMois, 'calin').has('pousseeDentaire')).toBe(false);
    expect(imprevusApres(aAns(4), 'calin').has('pousseeDentaire')).toBe(false);
  });

  it('jamais un Imprévu auquel le Parent ne pourrait pas répondre : purée partout sans produits de toilette', () => {
    const sansToilette = aAns(8);
    const bebe = { ...sansToilette, stock: { ...sansToilette.stock, toilette: 5 } };
    expect(imprevusApres(bebe, 'nourrir').has('pureePartout')).toBe(true);
    expect(imprevusApres({ ...bebe, stock: { ...bebe.stock, toilette: 0 } }, 'nourrir').has('pureePartout')).toBe(false);
  });

  it('grosse colère : au dernier Stade, quand l\'énergie est basse', () => {
    const grand = aAns(24);
    expect(imprevusApres(grand, 'histoire').has('grosseColere')).toBe(false);
    expect(imprevusApres({ ...grand, jauges: { ...grand.jauges, energie: 10 } }, 'histoire').has('grosseColere')).toBe(true);
  });
});
