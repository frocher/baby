import { expect, test } from '@playwright/test';
import { faireNaitre } from './naissance';

test.use({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });

test('les Cases montrent la scène du Bébé recolorée, ou le Bébé en calques si elle ne se charge pas', async ({ page }) => {
  // Sans service worker, pour que l'interception ci-dessous touche bien le réseau
  await page.context().route('**/scenes/calin.0-6/**', (route) => route.abort());
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  const cases = page.getByTestId('case');

  // Le Trousseau de naissance : Case spéciale 16:9, illustrée
  const trousseau = page.getByTestId('case-mamie');
  await expect(trousseau).toHaveAttribute('data-format', 'paysage');
  await expect(trousseau.getByRole('img', { name: /Mamie, les bras chargés de paquets/ })).toHaveAttribute('src', /^blob:/);
  await expect(trousseau.getByTestId('filet')).toHaveCount(0);

  // Câlin : la scène ne se charge pas, le Bébé en calques du Stade sur le fond du Stade
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases.nth(0)).toHaveAttribute('data-scene', 'calin.0-6');
  const filet = cases.nth(0).getByTestId('filet');
  await expect(filet.locator('.apercu-bebe')).toHaveAttribute('data-pret', 'true');
  await expect(filet.locator('.apercu-bebe')).toHaveAttribute('data-stade', '0-6');
  await expect(filet.getByRole('img', { name: /^Lou, tout petit bout, blotti/ })).toBeVisible();
  await expect(filet).toHaveCSS('background-color', 'rgb(246, 217, 200)');

  // Nourrir : la scène, recolorée, avec le texte par-dessus
  await page.getByRole('button', { name: /Nourrir/ }).click();
  const nourrir = cases.nth(1);
  await expect(nourrir).toHaveAttribute('data-scene', 'nourrir.0-6');
  await expect(nourrir).toHaveAttribute('data-format', 'carre');
  await expect(nourrir).toHaveClass(/case-derniere/);
  const scene = nourrir.getByRole('img', { name: /Lou boit son biberon/ });
  await expect(scene).toHaveAttribute('src', /^blob:/);
  await expect(nourrir).toContainText('8 h 10 — Nourrir');
  await expect(nourrir.locator('.onomatopee')).toHaveText('Glou glou');

  // La peau de la scène a bien été repeinte avec la palette du Bébé : on compare, là où le
  // masque de peau est plein, la scène affichée à la scène d'origine
  // (script en texte : la configuration des e2e n'a pas les types du DOM)
  const partRepeinte = await page.evaluate(`(async () => {
    const lire = (source) => {
      const canevas = document.createElement('canvas');
      canevas.width = 900;
      canevas.height = 900;
      const contexte = canevas.getContext('2d');
      contexte.drawImage(source, 0, 0, 900, 900);
      return contexte.getImageData(0, 0, 900, 900).data;
    };
    const charger = async (chemin) => {
      const image = new Image();
      image.src = chemin;
      await image.decode();
      return image;
    };
    const affichee = lire(document.querySelector('[data-scene="nourrir.0-6"] img.scene'));
    const originale = lire(await charger('scenes/nourrir.0-6/scene.webp'));
    const peau = lire(await charger('scenes/nourrir.0-6/peau.webp'));
    let pleins = 0;
    let repeints = 0;
    for (let i = 0; i < peau.length; i += 4) {
      if (peau[i] < 250) continue;
      pleins += 1;
      if ([0, 1, 2].some((c) => Math.abs(affichee[i + c] - originale[i + c]) > 4)) repeints += 1;
    }
    return repeints / pleins;
  })()`);
  expect(partRepeinte).toBeGreaterThan(0.5);

  // Une Case sur quatre s'élargit
  await page.getByRole('button', { name: /Changer/ }).click();
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases.nth(3)).toHaveClass(/case-large/);
  const [etroite, large] = await Promise.all([cases.nth(0).boundingBox(), cases.nth(3).boundingBox()]);
  expect(large!.width).toBeGreaterThan(etroite!.width * 1.5);
});

test.describe('sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('le texte agrandit la Case plutôt que d\'être coupé', async ({ page }) => {
    await page.goto('./');
    await faireNaitre(page, 'Lou', 'fille');
    for (const soin of [/Câlin/, /Nourrir/, /Changer/, /Nourrir/]) {
      await page.getByRole('button', { name: '＋ Soin' }).click();
      await page.getByRole('button', { name: soin }).click();
    }
    await expect(page.getByTestId('case').nth(3)).toHaveClass(/case-large/);

    const debordent = `[...document.querySelectorAll('.case')].filter((e) => e.scrollHeight > e.clientHeight + 1).length`;
    expect(await page.evaluate(debordent)).toBe(0);
    await page.getByRole('button', { name: 'Album' }).click();
    await expect(page.getByTestId('case-naissance')).toBeVisible();
    expect(await page.evaluate(debordent)).toBe(0);
  });
});

test('le service worker ne télécharge pas toutes les illustrations d\'avance', async ({ request }) => {
  const sw = await (await request.get('sw.js')).text();

  expect(sw).toContain('icone-192.png');
  expect(sw).not.toContain('scenes/nourrir.0-6/scene.webp');
  expect(sw).not.toContain('calques/0-6/content/corps.webp');
});

test('la Naissance montre le nouveau-né du Stade 0-6, avant comme après la confirmation', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Le rencontrer' }).click();
  const apercu = page.locator('.apercu-bebe');
  await expect(apercu).toHaveAttribute('data-stade', '0-6');
  await expect(apercu).toHaveAttribute('data-expression', 'content');

  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await expect(page.getByRole('alertdialog').locator('.apercu-bebe')).toHaveAttribute('data-stade', '0-6');
});
