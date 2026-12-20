import { expect, test } from '@playwright/test';
import { fixerLaGraine } from './naissance';

test('naître, soigner, recharger la page, puis coucher', async ({ page }) => {
  // La graine fixe la variante de la Case du Trousseau (et tous les tirages qui suivent).
  await fixerLaGraine(page);
  await page.goto('./');

  // Premier lancement : écran-titre, puis Case d'ouverture
  await expect(page.getByRole('heading', { level: 1, name: 'Bébé en Cases' })).toBeVisible();
  await expect(page.getByRole('button', { name: "J'ai déjà une sauvegarde" })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.getByTestId('case-ouverture')).toContainText("C'est le grand jour…");
  await page.getByRole('button', { name: 'Le rencontrer' }).click();

  // Naissance, puis confirmation
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await expect(page.getByRole('heading', { name: "C'est bien Lou ?" })).toBeVisible();
  await page.getByRole('button', { name: "Oui, c'est elle !" }).click();

  // Première Journée : Mamie remet le Trousseau et conseille un Soin
  await expect(page.getByTestId('case-mamie')).toContainText('Trousseau');
  await expect(page.getByRole('button', { name: /Nourrir/ })).toHaveAttribute('data-conseille', 'true');
  await expect(page.getByTestId('conseil-de-mamie')).toContainText('Elle a faim');

  // En-tête de la Journée
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await expect(page.getByText('nouveau-née')).toBeVisible();
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');
  const jauges = page.getByRole('list', { name: 'Jauges' });
  for (const jauge of ['Énergie', 'Satiété', 'Propreté', 'Amusement']) {
    await expect(jauges.getByRole('listitem').filter({ hasText: jauge })).toContainText('%');
  }

  // Trois Soins, chacun ajoute sa Case
  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases).toHaveCount(1);
  await expect(cases.nth(0)).toContainText('8 h — Câlin');
  await page.getByRole('button', { name: /Nourrir/ }).click();
  await expect(cases.nth(1)).toContainText('8 h 10 — Nourrir');
  await page.getByRole('button', { name: /Changer/ }).click();
  await expect(cases.nth(2)).toContainText('8 h 40 — Changer');
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h 55');

  // Recharger restaure exactement la partie, sans relancer les tirages
  const textesAvant = await cases.allInnerTexts();
  const jaugesAvant = await jauges.innerText();
  await page.reload();
  await expect(cases).toHaveCount(3);
  expect(await cases.allInnerTexts()).toEqual(textesAvant);
  expect(await jauges.innerText()).toBe(jaugesAvant);
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h 55');

  // Le Coucher termine la Journée et clôt la Planche
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(cases).toHaveCount(4);
  await expect(cases.nth(3)).toContainText('8 h 55 — Coucher');
  await expect(page.getByText('Lou dort à poings fermés. À demain !')).toBeVisible();
  for (const soin of [/Câlin/, /Nourrir/, /Changer/, /Coucher/]) {
    await expect(page.getByRole('button', { name: soin })).toBeDisabled();
  }

  await page.reload();
  await expect(cases).toHaveCount(4);
  await expect(page.getByRole('button', { name: /Câlin/ })).toBeDisabled();
  // Une partie existe : plus d'écran-titre
  await expect(page.getByRole('button', { name: "J'ai déjà une sauvegarde" })).toHaveCount(0);
});

test('Naissance : dé, « Surprends-moi », aperçu recoloré, puis Album et guidage', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Le rencontrer' }).click();

  // L'aperçu se recolore en direct quand la peau change
  const apercu = page.getByRole('img', { name: /tel/ });
  await expect(apercu).toHaveAttribute('data-pret', 'true');
  const corps = apercu.locator('img').first();
  const avant = await corps.getAttribute('src');
  await page.getByRole('radio', { name: 'très foncée' }).check();
  await expect(corps).not.toHaveAttribute('src', avant ?? '');

  // Le dé propose un prénom ; « Surprends-moi » tire tout
  const prenom = page.getByLabel('Son prénom');
  await page.getByRole('button', { name: 'Proposer un prénom' }).click();
  await expect(prenom).not.toHaveValue('');
  await page.getByRole('button', { name: 'Surprends-moi' }).click();
  await expect(prenom).not.toHaveValue('');

  // Le Parent peut revenir sur ses choix avant de confirmer
  await prenom.fill('Noé');
  await page.getByLabel('un garçon').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: 'Je change encore' }).click();
  await expect(prenom).toHaveValue('Noé');
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: "Oui, c'est lui !" }).click();
  await expect(page.getByTestId('conseil-de-mamie')).toContainText('Il a faim');

  // La Case de naissance ouvre l'Album, hors de la Planche ; Mamie parle à la première visite
  await expect(page.getByTestId('case-naissance')).toHaveCount(0);
  await page.getByRole('button', { name: 'Album' }).click();
  const caseDeNaissance = page.getByTestId('case-naissance');
  await expect(caseDeNaissance).toContainText('Noé est né');
  await expect(caseDeNaissance.locator('.recitatif')).toContainText(String(new Date().getFullYear()));
  await expect(page.getByText(/Mamie : « L'Album !/)).toBeVisible();
  await page.getByRole('button', { name: 'Journée' }).click();
  await page.getByRole('button', { name: 'Album' }).click();
  await expect(page.getByTestId('case-naissance')).toBeVisible();
  await expect(page.getByText(/Mamie : « L'Album !/)).toHaveCount(0);

  // Le guidage se désactive dans les Réglages
  await page.getByRole('button', { name: 'Réglages' }).click();
  // Le réglage n'apparaît décoché qu'une fois enregistré
  const guidage = page.getByLabel('Guidage de Mamie');
  await guidage.click();
  await expect(guidage).not.toBeChecked();
  await page.getByRole('button', { name: 'Retour à la Journée' }).click();
  await expect(page.locator('[data-conseille]')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-conseille]')).toHaveCount(0);
});
