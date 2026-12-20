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
      bulle: 'case.nourrir.6-12.bulle.1',
      voixOff: 'case.nourrir.0-6.voixOff.3',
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
      bulle: 'case.premiereFois.premierSourire.bulle.2',
      voixOff: 'case.premiereFois.premierSourire.voixOff.1',
      expression: 'content',
    };

    expect(texteDeLaCase(intl, vignette, lou)).toMatch(/^Première fois ! Premier sourire.*« Aaah… » Ce n'était pas un rot\. Lou t'a souri, à toi, pour de vrai\.$/);
  });
});
