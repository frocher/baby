import type { Page } from '@playwright/test';

/** Du premier lancement à la première Journée : écran-titre, Case d'ouverture, Naissance, confirmation. */
export async function faireNaitre(page: Page, prenom: string, sexe: 'fille' | 'garcon') {
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Le rencontrer' }).click();
  await page.getByLabel('Son prénom').fill(prenom);
  await page.getByLabel(sexe === 'fille' ? 'une fille' : 'un garçon').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: sexe === 'fille' ? "Oui, c'est elle !" : "Oui, c'est lui !" }).click();
}
