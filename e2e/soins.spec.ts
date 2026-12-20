import { expect, test, type Page } from '@playwright/test';

async function faireNaitreLou(page: Page) {
  await page.goto('./');
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
}

test.describe('sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('la feuille « ＋ Soin » choisit un Soin en un ou deux touchers', async ({ page }) => {
    await faireNaitreLou(page);
    const cases = page.getByTestId('case');
    const feuille = page.getByRole('dialog', { name: 'Soins' });

    // Fermée par défaut ; le bouton flottant l'ouvre sur la grille des Soins avec leur durée
    await expect(feuille).toBeHidden();
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await expect(feuille).toBeVisible();
    await expect(feuille.getByRole('button', { name: /Câlin/ })).toContainText('10 min');
    await expect(feuille.getByRole('button', { name: /Jouer/ })).toContainText('15 à 60 min');
    await expect(feuille.getByRole('button', { name: /Pot/ })).toBeDisabled();
    await expect(feuille.getByRole('button', { name: /Pot/ })).toContainText('verrouillé');

    // Un Soin sans option se fait en un seul toucher et referme la feuille
    await feuille.getByRole('button', { name: /Câlin/ }).click();
    await expect(feuille).toBeHidden();
    await expect(cases.nth(0)).toContainText('8 h — Câlin');

    // Un Soin à options : seconde étape, durée au choix, heure d'arrivée sur le bouton
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await feuille.getByRole('button', { name: /Jouer/ }).click();
    await expect(feuille.getByRole('button', { name: 'Jouer — 15 min (jusqu\'à 8 h 25)' })).toBeVisible();
    await feuille.getByLabel('30 min').check();
    await feuille.getByRole('button', { name: 'Jouer — 30 min (jusqu\'à 8 h 40)' }).click();
    await expect(feuille).toBeHidden();
    await expect(cases.nth(1)).toContainText('8 h 10 — Jouer');
    await expect(page.getByTestId('heure-bebe')).toHaveText('8 h 40');

    // Retour à la grille, puis fermeture par un bouton
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await feuille.getByRole('button', { name: /Sieste/ }).click();
    await feuille.getByRole('button', { name: 'Retour' }).click();
    await expect(feuille.getByRole('button', { name: /Câlin/ })).toBeVisible();
    await feuille.getByRole('button', { name: 'Fermer' }).click();
    await expect(feuille).toBeHidden();
    await expect(cases).toHaveCount(2);
  });
});

test.describe('sur ordinateur', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('rail à gauche, Planche au centre, panneau de Soins permanent à droite', async ({ page }) => {
    await faireNaitreLou(page);
    const panneau = page.getByRole('complementary', { name: 'Soins' });
    const rail = page.getByRole('navigation', { name: 'Navigation' });

    await expect(page.getByRole('button', { name: '＋ Soin' })).toBeHidden();
    await expect(panneau).toBeVisible();
    await expect(rail).toBeVisible();
    const [boiteRail, boitePlanche, boitePanneau] = await Promise.all([
      rail.boundingBox(),
      page.getByRole('main').boundingBox(),
      panneau.boundingBox(),
    ]);
    expect(boiteRail!.x).toBeLessThan(boitePlanche!.x);
    expect(boitePlanche!.x).toBeLessThan(boitePanneau!.x);

    // Mêmes deux étapes dans le panneau
    await panneau.getByRole('button', { name: /Sieste/ }).click();
    await panneau.getByLabel('90 min').check();
    await panneau.getByRole('button', { name: 'Sieste — 90 min (jusqu\'à 9 h 30)' }).click();
    await expect(page.getByTestId('case').nth(0)).toContainText('8 h — Sieste');
    await expect(panneau.getByRole('button', { name: /Câlin/ })).toBeVisible();
  });
});
