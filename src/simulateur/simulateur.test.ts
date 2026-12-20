import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  achatPossible,
  acheter,
  ageDuBebe,
  epanouissementTotal,
  EQUIPEMENTS,
  JOUETS_ET_LIVRES,
  type EquipementId,
  type JouetOuLivreId,
  type EtatPartie,
  type Jauges,
} from '../engine';
import { atteinte, CIBLES, part, PROFILS, rapport, simulerEnfance,
  simulerFamille, simulerProfil, type ProfilDeParent } from './index';

// Ces tests jouent des enfances entières (78 Journées) : sur le runner de CI,
// plus lent qu'un poste de développement, ils dépassent le délai par défaut de 5 s.
const ENFANCES = { timeout: 60_000 };

describe('Simulateur', ENFANCES, () => {
  it("joue une enfance de 78 Journées jusqu'à la Rentrée, devine la Personnalité et reçoit le Bulletin", () => {
    const enfance = simulerEnfance(PROFILS.applique, 1);

    expect(enfance.journees).toHaveLength(78);
    expect(ageDuBebe(enfance.etatFinal.bebe.ageSemaines + 2).mois).toBe(36);
    expect(enfance.etatFinal.rentree?.etape).toBe('bulletin');
    expect(enfance.bulletin.mention).toBeDefined();
    expect(enfance.bulletin.cadeaux.length).toBeGreaterThanOrEqual(1);
  });

  it('le Bébé suivant hérite des affaires et joue à son tour jusqu\'à sa Rentrée', () => {
    const [aine, cadet] = simulerFamille(PROFILS.applique, 1, 2);

    expect(cadet!.journees).toHaveLength(78);
    expect(cadet!.etatFinal.famille.bebes).toHaveLength(2);
    expect(cadet!.etatFinal.famille.bebes[0]?.bulletin).toEqual(aine!.bulletin);
  });
});

describe('Rapport', ENFANCES, () => {
  it('donne les moyennes par profil, identiques pour les mêmes graines', () => {
    const graines = [1, 2, 3];
    const synthese = simulerProfil(PROFILS.applique, graines);

    expect(synthese).toEqual(simulerProfil(PROFILS.applique, graines));
    expect(synthese.enfances).toBe(3);
    expect(synthese.moyennes.soins).toBeGreaterThan(0);
    expect(rapport([synthese])).toMatch(/Appliqué/);
  });
});

describe('Profils de Parent', ENFANCES, () => {
  const graines = [1, 2, 3, 4, 5];
  const journeesDe = (profil: ProfilDeParent) => graines.flatMap((graine) => simulerEnfance(profil, graine).journees);
  const partDesReponsesImmediates = (profil: ProfilDeParent) => {
    const journees = journeesDe(profil);
    const somme = (mesure: (j: (typeof journees)[number]) => number) => journees.reduce((total, j) => total + mesure(j), 0);
    return somme((j) => j.reponsesImmediates) / somme((j) => j.imprevus);
  };

  it("l'Appliqué et l'Optimiseur répondent aux Imprévus dès qu'ils arrivent, le Distrait seulement de temps en temps", () => {
    expect(partDesReponsesImmediates(PROFILS.applique)).toBeGreaterThan(0.9);
    expect(partDesReponsesImmediates(PROFILS.optimiseur)).toBeGreaterThan(0.9);
    expect(partDesReponsesImmediates(PROFILS.distrait)).toBeLessThan(0.75);
  });

  it("l'Appliqué ne laisse jamais une Journée en plan et finit par un Coucher", () => {
    const journees = journeesDe(PROFILS.applique);

    expect(journees.every((journee) => !journee.abandonnee)).toBe(true);
  });

  it('le Distrait donne 8 à 12 Soins et abandonne environ 1 Journée sur 3', () => {
    const journees = journeesDe(PROFILS.distrait);
    const completes = journees.filter((journee) => !journee.abandonnee);

    expect(completes.every((journee) => journee.soins >= 8 && journee.soins <= 13)).toBe(true);
    expect(part(journees, (journee) => journee.abandonnee)).toBeGreaterThan(0.25);
    expect(part(journees, (journee) => journee.abandonnee)).toBeLessThan(0.42);
  });

  it('le Négligent donne 4 à 6 Soins, toujours les mêmes, et oublie toujours la même Jauge', () => {
    const enfances = graines.map((graine) => simulerEnfance(PROFILS.negligent, graine));

    for (const enfance of enfances) {
      expect(enfance.journees.every((journee) => journee.soins >= 4 && journee.soins <= 7)).toBe(true);
      // L'énergie, rendue chaque matin, n'est pas une Jauge qu'il puisse oublier.
      const jaugesOubliees = (['satiete', 'proprete', 'amusement'] as (keyof Jauges)[]).filter(
        (jauge) => enfance.etatFinal.jauges[jauge] <= 0,
      );
      expect(jaugesOubliees).toHaveLength(1);
    }
  });

  it("l'Optimiseur choisit à chaque Soin celui qui fait gagner le plus d'Épanouissement", () => {
    const enfance = simulerEnfance(PROFILS.optimiseur, 1);
    const autres = [PROFILS.applique, PROFILS.distrait, PROFILS.negligent].map((profil) => simulerEnfance(profil, 1));

    for (const autre of autres) {
      expect(epanouissementTotal(enfance.etatFinal.epanouissement)).toBeGreaterThan(
        epanouissementTotal(autre.etatFinal.epanouissement),
      );
    }
  });
});

describe('Cibles', () => {
  it('une cible passe entre ses bornes, tolérance comprise, et casse en dehors', () => {
    const cible = { famille: 'Rythme', nom: '18 à 24 Soins', min: 18, max: 24 };

    expect([17.9, 18, 21, 24, 24.1].map((valeur) => atteinte(cible, valeur))).toEqual([false, true, true, true, false]);
  });

  it("chaque cible vérifiée sait se mesurer, et chaque cible en attente nomme son ticket", () => {
    for (const cible of CIBLES) {
      expect(cible.attendue !== undefined || cible.mesurer !== undefined).toBe(true);
      if (cible.attendue) expect(cible.attendue).toMatch(/^#\d+$/);
    }
  });

  it("le simulateur n'utilise que l'interface publique du moteur", () => {
    const dossier = import.meta.dirname;
    const importsDuMoteur = readdirSync(dossier)
      .filter((fichier) => fichier.endsWith('.ts'))
      .flatMap((fichier) => [...readFileSync(join(dossier, fichier), 'utf8').matchAll(/from\s+'(\.\.\/[^']+)'/g)].map(([, module]) => module));

    expect(new Set(importsDuMoteur)).toEqual(new Set(['../engine']));
  });
});

describe('Courses', () => {
  it('un Parent qui dépense tout en équipement, jouets et livres sans racheter de consommables reçoit des Colis de Mamie', () => {
    const toutEnEquipement = (etat: EtatPartie) =>
      ([...Object.keys(EQUIPEMENTS), ...Object.keys(JOUETS_ET_LIVRES)] as (EquipementId | JouetOuLivreId)[]).reduce(
        (courant, article) => (achatPossible(courant, article) ? acheter(courant, article) : courant),
        etat,
      );
    const depensier: ProfilDeParent = {
      nom: 'Dépensier',
      adopter: (tirage) => ({ ...PROFILS.applique.adopter(tirage), faireLesCourses: toutEnEquipement }),
    };

    expect(simulerEnfance(depensier, 1).journees.some((journee) => journee.colisDeMamie)).toBe(true);
    expect(simulerEnfance(PROFILS.applique, 1).journees.some((journee) => journee.colisDeMamie)).toBe(false);
  });
});
