import { createIntl } from 'react-intl';
import { describe, expect, it } from 'vitest';
import type { Bebe, Case } from '../../engine';
import fr from '../../i18n/fr.json';
import { texteDeLaCase } from './texte';

const intl = createIntl({ locale: 'fr', messages: fr });
const lou: Bebe = { prenom: 'Lou', sexe: 'fille', ageSemaines: 0 } as Bebe;

describe('Texte lu d’une Case (lecteur d’écran)', () => {
  it("raconte la Case dans l'ordre : heure et Soin, expression, bulle, voix off", () => {
    const vignette: Case = {
      minute: 8 * 60 + 10,
      soin: 'nourrir',
      bulle: 'case.nourrir.bulle.1',
      voixOff: 'case.nourrir.voixOff.3',
      expression: 'pleurs',
    };

    expect(texteDeLaCase(intl, vignette, lou)).toBe(
      '8 h 10 — Nourrir. 😭 Lou pleure. « Miam ! » Un petit rot plus tard, Lou a l\'air ravie.',
    );
  });

  it("annonce une Première fois par son titre, sans l'expression d'un Bébé content", () => {
    const vignette: Case = {
      minute: 9 * 60,
      premiereFois: 'premierSourire',
      bulle: 'case.nourrir.bulle.2',
      voixOff: 'case.nourrir.voixOff.2',
      expression: 'content',
    };

    expect(texteDeLaCase(intl, vignette, lou)).toMatch(/^Première fois ! Premier sourire.*« Glou glou… » Le biberon descend à vue d'œil\.$/);
  });
});
