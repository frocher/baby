import { expect, test } from '@playwright/test';
import { faireNaitre } from './naissance';

test.use({ viewport: { width: 1280, height: 800 } });

test('les Cases montrent la scène du Bébé recolorée, ou le Bébé en calques en attendant', async ({ page }) => {
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  const cases = page.getByTestId('case');

  // Le Trousseau de Mamie (Case spéciale 16:9) n'a pas encore d'illustration : filet de sécurité
  const trousseau = page.getByTestId('case-mamie');
  await expect(trousseau).toHaveAttribute('data-format', 'paysage');
  await expect(trousseau.getByTestId('filet')).toBeVisible();

  // Câlin : pas de scène produite, le Bébé en calques sur le fond du Stade
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases.nth(0)).toHaveAttribute('data-scene', 'calin.0-6');
  const filet = cases.nth(0).getByTestId('filet');
  await expect(filet.locator('.apercu-bebe')).toHaveAttribute('data-pret', 'true');
  await expect(filet.getByRole('img', { name: 'Lou, en attendant le dessin de cette Case.' })).toBeVisible();
  await expect(filet).toHaveCSS('background-color', 'rgb(246, 217, 200)');

  // Nourrir : la scène du prototype, recolorée, avec le texte par-dessus
  await page.getByRole('button', { name: /Nourrir/ }).click();
  const nourrir = cases.nth(1);
  await expect(nourrir).toHaveAttribute('data-scene', 'nourrir.0-6');
  await expect(nourrir).toHaveAttribute('data-format', 'carre');
  await expect(nourrir).toHaveClass(/case-derniere/);
  const scene = nourrir.getByRole('img', { name: /Lou boit son biberon/ });
  await expect(scene).toHaveAttribute('src', /^blob:/);
  await expect(nourrir).toContainText('8 h 10 — Nourrir');
  await expect(nourrir.locator('.onomatopee')).toHaveText('Glou glou');

  // La peau de la scène a bien été repeinte avec la palette du Bébé
  // (script en texte : la configuration des e2e n'a pas les types du DOM)
  const differents = await page.evaluate(`(async () => {
    const lire = (source) => {
      const canevas = document.createElement('canvas');
      canevas.width = 900;
      canevas.height = 900;
      const contexte = canevas.getContext('2d');
      contexte.drawImage(source, 0, 0, 900, 900);
      return [...contexte.getImageData(275, 360, 1, 1).data]; // une joue du Bébé
    };
    const original = new Image();
    original.src = 'scenes/nourrir.0-6/scene.webp';
    await original.decode();
    const a = lire(document.querySelector('[data-scene="nourrir.0-6"] img.scene'));
    const b = lire(original);
    return a.some((v, i) => Math.abs(v - b[i]) > 4);
  })()`);
  expect(differents).toBe(true);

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

test('le service worker met les scènes WebP en cache', async ({ request }) => {
  const sw = await (await request.get('sw.js')).text();

  expect(sw).toContain('scenes/nourrir.0-6/scene.webp');
  expect(sw).toContain('scenes/nourrir.0-6/peau.webp');
});
