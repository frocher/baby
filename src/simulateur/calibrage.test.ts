/**
 * Les cibles de calibrage (spec, section 16), vérifiées sur 500 enfances par profil à graines fixes.
 * Lancé par `npm run calibrage` (et en CI) ; le rapport s'affiche à chaque exécution.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { CIBLES, PROFILS, rapport, rapportDesCibles, Simulation } from './index';

const ENFANCES_PAR_PROFIL = Number(process.env['ENFANCES'] ?? 500);
const FICHIER_DU_RAPPORT = 'test-results/calibrage.txt';
const simulation = new Simulation(Array.from({ length: ENFANCES_PAR_PROFIL }, (_, i) => i + 1));

beforeAll(() => {
  const syntheses = (Object.keys(PROFILS) as (keyof typeof PROFILS)[]).map((profil) => simulation.de(profil));
  const texte = `Simulateur — ${ENFANCES_PAR_PROFIL} enfances par profil\n\n${rapport(syntheses)}\n\n${rapportDesCibles(CIBLES, simulation)}\n`;
  mkdirSync('test-results', { recursive: true });
  writeFileSync(FICHIER_DU_RAPPORT, texte);
  process.stdout.write(`\n${texte}\nRapport écrit dans ${FICHIER_DU_RAPPORT}\n`);
}, 600_000);

describe(`Cibles de calibrage (${ENFANCES_PAR_PROFIL} enfances par profil)`, () => {
  for (const cible of CIBLES) {
    const titre = `${cible.famille} — ${cible.nom}`;
    if (cible.contradictoire) {
      it.todo(`${titre} (contradictoire avec d'autres cibles de la spec : à trancher)`);
      continue;
    }
    if (cible.attendue || !cible.mesurer) {
      it.todo(`${titre} (attendue ${cible.attendue ?? ''})`);
      continue;
    }
    const mesurer = cible.mesurer;
    it(titre, () => {
      const valeur = mesurer(simulation);
      if (cible.min !== undefined) expect(valeur).toBeGreaterThanOrEqual(cible.min);
      if (cible.max !== undefined) expect(valeur).toBeLessThanOrEqual(cible.max);
    }, 120_000);
  }
});
