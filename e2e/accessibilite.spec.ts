import { expect, test, type Locator, type Page } from '@playwright/test';
import { auditer, tabulerJusqua } from './accessibilite';
import { faireNaitre } from './naissance';

async function tourDesEcrans(page: Page) {
  await page.goto('./');
  await auditer(page, 'écran-titre');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await auditer(page, "Case d'ouverture");
  await page.getByRole('button', { name: 'Le rencontrer' }).click();
  await auditer(page, 'Naissance');
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await auditer(page, 'Journée');
}

test.describe('sur ordinateur', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chaque écran passe l’audit WCAG 2.2 AA', async ({ page }) => {
    await tourDesEcrans(page);
    for (const soin of [/Câlin/, /Nourrir/]) await page.getByRole('button', { name: soin }).click();
    await expect(page.getByTestId('case')).toHaveCount(2);
    await auditer(page, 'Journée avec des Cases');
    await page.getByRole('button', { name: /Jouer/ }).click();
    await auditer(page, "options d'un Soin");
    await page.getByRole('button', { name: 'Retour' }).click();
    await page.getByText('Crédits').click();
    await auditer(page, 'Crédits ouverts');
    const onglets = page.getByRole('navigation', { name: 'Navigation' });
    for (const ecran of ['Boutique', 'Album', 'Réglages']) {
      await onglets.getByRole('button', { name: ecran }).click();
      await auditer(page, ecran);
      if (ecran === 'Réglages') await page.getByRole('button', { name: 'Retour à la Journée' }).click();
    }
  });
});

test.describe('sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('chaque écran passe l’audit WCAG 2.2 AA', async ({ page }) => {
    await tourDesEcrans(page);
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await auditer(page, 'feuille de Soins');
    await page.getByRole('button', { name: /Nourrir/ }).click();
    await expect(page.getByTestId('case')).toHaveCount(1);
    await auditer(page, 'Journée avec une Case');
  });
});

async function taillePolice(element: Locator) {
  return parseFloat(await element.evaluate((e) => (globalThis as unknown as { getComputedStyle: (e: unknown) => { fontSize: string } }).getComputedStyle(e).fontSize));
}

/** Nombre de Cases sur la première rangée de la Planche. */
async function casesParRangee(page: Page) {
  // offsetTop : la position dans la grille, sans la translation de l'animation d'arrivée
  const boites = await page.getByTestId('case').evaluateAll((cases) => cases.map((c) => (c as unknown as { offsetTop: number }).offsetTop));
  return boites.filter((haut) => haut === boites[0]).length;
}

test.describe('Réglages d’affichage', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('un texte plus grand réorganise la Planche au lieu de rapetisser les bulles, et la police lisible remplace le lettrage', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    for (const soin of [/Câlin/, /Nourrir/, /Changer/]) await page.getByRole('button', { name: soin }).click();
    await expect(page.getByTestId('case')).toHaveCount(3);
    const avant = await casesParRangee(page);
    const bulleAvant = await taillePolice(page.locator('.bulle').first());
    expect(avant).toBe(3);

    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Réglages' }).click();
    const taille = page.getByRole('radiogroup', { name: 'Taille du texte' });
    await expect(taille.getByLabel('Normale')).toBeChecked();
    await taille.getByLabel('Très grande').check();
    await page.getByLabel('Police lisible').check();
    await auditer(page, 'Réglages en très grand texte');
    await page.getByRole('button', { name: 'Retour à la Journée' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-taille', 'tresGrand');
    expect(await casesParRangee(page)).toBeLessThan(avant);
    const bulleApres = await taillePolice(page.locator('.bulle').first());
    expect(bulleApres).toBeGreaterThan(bulleAvant);
    await expect(page.locator('.bulle').first()).not.toHaveCSS('font-family', /Comic/);
    await auditer(page, 'Journée en très grand texte');

    // Les réglages sont gardés
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-taille', 'tresGrand');
    await expect(page.locator('html')).toHaveAttribute('data-police', 'lisible');
  });

  test('les animations suivent l’appareil, sauf réglage manuel : en mouvement réduit, les Cases arrivent en fondu', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    await expect(page.locator('html')).toHaveAttribute('data-mouvement', 'reduit');
    await page.getByRole('button', { name: /Câlin/ }).click();
    expect(await proprietesAnimees(page)).toEqual(['opacity']);

    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Réglages' }).click();
    const animations = page.getByRole('radiogroup', { name: 'Animations' });
    await expect(animations.getByLabel("Comme l'appareil")).toBeChecked();
    await animations.getByLabel('Normales').check();
    await expect(page.locator('html')).toHaveAttribute('data-mouvement', 'normal');
    await page.getByRole('button', { name: 'Retour à la Journée' }).click();
    await page.getByRole('button', { name: /Nourrir/ }).click();
    expect(await proprietesAnimees(page)).toContain('transform');

    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Réglages' }).click();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await animations.getByLabel('Réduites').check();
    await expect(page.locator('html')).toHaveAttribute('data-mouvement', 'reduit');
  });
});

/**
 * Les propriétés CSS que les animations de la dernière Case font bouger, lues dans ses
 * @keyframes (script en texte : la configuration des e2e n'a pas les types du DOM).
 */
async function proprietesAnimees(page: Page): Promise<string[]> {
  await expect(page.locator('.case-derniere')).toHaveCount(1);
  return page.evaluate(`(() => {
    const noms = getComputedStyle(document.querySelector('.case-derniere')).animationName.split(',').map((n) => n.trim()).filter((n) => n !== 'none');
    const proprietes = new Set();
    for (const feuille of document.styleSheets) for (const regle of feuille.cssRules) {
      if (regle instanceof CSSKeyframesRule && noms.includes(regle.name)) {
        for (const etape of regle.cssRules) for (let i = 0; i < etape.style.length; i++) proprietes.add(etape.style[i]);
      }
    }
    return [...proprietes].sort();
  })()`);
}

test.describe('lecteur d’écran', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('la Planche se lit comme une histoire : Cases ordonnées, texte complet, nouveautés annoncées poliment', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');

    // Jauges lues en pourcentage, l'icône reste décorative
    await expect(page.getByRole('list', { name: 'Jauges' })).toMatchAriaSnapshot(`
      - list "Jauges":
        - listitem: /Énergie \\d+ %/
        - listitem: /Satiété \\d+ %/
        - listitem: /Propreté \\d+ %/
        - listitem: /Amusement \\d+ %/
    `);

    // La Case de Mamie ouvre la liste des Cases, cartouche d'abord
    const mamie = page.getByTestId('case-mamie');
    await expect(mamie.locator('xpath=..')).toHaveJSProperty('tagName', 'OL');
    await expect(mamie).toMatchAriaSnapshot(`
      - listitem:
        - paragraph: 8 h — Mamie passe
        - img
        - paragraph
        - paragraph
    `);

    const annonces = page.getByTestId('annonces');
    await expect(annonces).toHaveAttribute('aria-live', 'polite');
    await page.getByRole('button', { name: /Câlin/ }).click();
    await expect(annonces).toHaveText(/^8 h — Câlin \(Doudou lapin\)\. .*« .+ » .+/);
    await page.getByRole('button', { name: /Nourrir/ }).click();
    await expect(annonces).toHaveText(/^8 h 10 — Nourrir\. /);

    // La Planche : une liste ordonnée, chaque Case dans l'ordre de lecture (heure, scène, bulle, voix off)
    const planche = page.getByRole('list').filter({ has: page.getByTestId('case') });
    await expect(planche).toHaveJSProperty('tagName', 'OL');
    await expect(planche).not.toHaveAttribute('aria-live');
    await expect(page.getByTestId('case').nth(1)).toMatchAriaSnapshot(`
      - listitem:
        - paragraph: 8 h 10 — Nourrir
        - img /Lou boit son biberon/
        - paragraph
        - paragraph
    `);
  });
});

test.describe('au clavier seul, sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('la feuille de Soins s’ouvre, garde le focus, se ferme par un bouton ou Échap et rend le focus', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    const plus = page.getByRole('button', { name: '＋ Soin' });
    const feuille = page.getByRole('dialog', { name: 'Soins' });

    await tabulerJusqua(page, plus);
    await page.keyboard.press('Enter');
    await expect(feuille.getByRole('button', { name: 'Fermer' })).toBeFocused();
    // Le focus ne passe jamais derrière la feuille (au bout, il peut sortir vers le navigateur)
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      const { dedans, surLaPage } = await feuille.evaluate((f) => {
        const doc = f.ownerDocument as unknown as { activeElement: never; body: unknown };
        return { dedans: f.contains(doc.activeElement), surLaPage: doc.activeElement !== doc.body };
      });
      expect(dedans || !surLaPage).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(feuille).toBeHidden();
    await expect(plus).toBeFocused();

    // Un Soin sans option : la feuille se referme, le focus revient au bouton
    await page.keyboard.press('Enter');
    await tabulerJusqua(page, feuille.getByRole('button', { name: /Câlin/ }));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('case')).toHaveCount(1);
    await expect(plus).toBeFocused();

    // Un Soin à options : le focus suit l'étape, jusqu'à la validation
    await page.keyboard.press('Enter');
    await tabulerJusqua(page, feuille.getByRole('button', { name: /Jouer/ }));
    await page.keyboard.press('Enter');
    await expect(feuille.getByRole('heading', { name: 'Jouer' })).toBeFocused();
    await tabulerJusqua(page, feuille.getByRole('button', { name: /^Jouer — / }));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('case')).toHaveCount(2);
    await expect(plus).toBeFocused();

    // Fermeture par le bouton
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(feuille).toBeHidden();
    await expect(plus).toBeFocused();
  });
});

test.describe('au clavier seul, de la naissance au premier Soin', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('naître, choisir son apparence et soigner sans souris, le focus toujours visible et au bon endroit', async ({ page }) => {
    await page.goto('./');
    await tabulerJusqua(page, page.getByRole('button', { name: 'Commencer' }));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Le rencontrer' })).toBeFocused();
    await page.keyboard.press('Enter');

    await tabulerJusqua(page, page.getByLabel('Son prénom'));
    await page.keyboard.type('Lou');
    await tabulerJusqua(page, page.getByLabel('une fille'));
    await page.keyboard.press('ArrowRight');
    await expect(page.getByLabel('un garçon')).toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByLabel('une fille')).toBeChecked();
    const pastilles = page.getByRole('group', { name: 'Peau' }).getByRole('radio');
    await tabulerJusqua(page, pastilles.first());
    await page.keyboard.press('ArrowRight');
    await expect(pastilles.nth(1)).toBeChecked();
    await tabulerJusqua(page, page.getByRole('button', { name: 'Accueillir ton petit bout' }));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: "Oui, c'est elle !" })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeFocused();
    await tabulerJusqua(page, page.getByRole('button', { name: /Câlin/ }));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('case')).toHaveCount(1);
  });
});

test.describe('au clavier seul, sur ordinateur', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('le focus suit les étapes d’un Soin et les changements d’écran', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    const panneau = page.getByRole('complementary', { name: 'Soins' });
    const jouer = panneau.getByRole('button', { name: /Jouer/ });

    await tabulerJusqua(page, jouer);
    await page.keyboard.press('Enter');
    await expect(panneau.getByRole('heading', { name: 'Jouer' })).toBeFocused();
    await tabulerJusqua(page, panneau.getByRole('button', { name: 'Retour' }));
    await page.keyboard.press('Enter');
    await expect(jouer).toBeFocused();
    await page.keyboard.press('Enter');
    await tabulerJusqua(page, panneau.getByRole('button', { name: /^Jouer — / }));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('case')).toHaveCount(1);
    await expect(jouer).toBeFocused();

    // Changer d'écran amène le focus sur le titre du nouvel écran
    const onglets = page.getByRole('navigation', { name: 'Navigation' });
    await tabulerJusqua(page, onglets.getByRole('button', { name: 'Album' }), { arriere: true });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeFocused();
    await tabulerJusqua(page, page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Réglages' }));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Réglages' })).toBeFocused();
    await tabulerJusqua(page, page.getByRole('button', { name: 'Retour à la Journée' }));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeFocused();
  });
});

test.describe('petit écran', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('chaque onglet de la navigation tient dans la largeur de l\'écran', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    const onglets = page.getByRole('navigation', { name: 'Navigation' }).getByRole('button');
    await expect(onglets).toHaveCount(5);
    for (const onglet of await onglets.all()) {
      const boite = (await onglet.boundingBox())!;
      expect(boite.x).toBeGreaterThanOrEqual(0);
      expect(boite.x + boite.width).toBeLessThanOrEqual(320);
      expect(boite.height).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('très grand texte sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('les Cases grandissent avec le texte au lieu de le couper', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Réglages' }).click();
    await page.getByRole('radiogroup', { name: 'Taille du texte' }).getByLabel('Très grande').check();
    await page.getByRole('button', { name: 'Retour à la Journée' }).click();
    for (const soin of [/Câlin/, /Nourrir/, /Changer/, /Nourrir/]) {
      await page.getByRole('button', { name: '＋ Soin' }).click();
      await page.getByRole('dialog', { name: 'Soins' }).getByRole('button', { name: soin }).click();
    }
    await expect(page.getByTestId('case')).toHaveCount(4);
    const debordent = `[...document.querySelectorAll('.case')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).length`;
    expect(await page.evaluate(debordent)).toBe(0);
    expect(await page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')).toBe(true);
    await auditer(page, 'Journée en très grand texte sur mobile');
  });
});
