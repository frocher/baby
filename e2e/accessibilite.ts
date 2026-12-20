import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';

/** Règles WCAG visées : niveau AA jusqu'à WCAG 2.2. */
const NORMES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Taille minimale d'une cible tactile (spec §14), plus stricte que les 24 px de WCAG 2.2 AA. */
export const CIBLE_MINIMALE = 44;

/**
 * Audit d'accessibilité de l'écran affiché : axe-core (WCAG 2.2 AA, contrastes compris)
 * puis cibles tactiles d'au moins 44 px. À appeler sur chaque nouvel écran, état ou feuille
 * d'un parcours Playwright : `await auditer(page, 'Boutique')`.
 */
export async function auditer(page: Page, ecran: string) {
  // Laisser finir les fondus : axe mesure les contrastes sur les couleurs affichées.
  await page.evaluate(`Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))`);
  const { violations } = await new AxeBuilder({ page }).withTags(NORMES).analyze();
  const lisibles = violations.map(
    (v) => `${v.id} (${v.impact}) : ${v.help}\n${v.nodes.map((n) => `    ${n.target.join(' ')} — ${n.failureSummary ?? ''}`).join('\n')}`,
  );
  expect(lisibles, `Violations d'accessibilité sur l'écran « ${ecran} »`).toEqual([]);
  expect(await ciblesTropPetites(page), `Cibles de moins de ${CIBLE_MINIMALE} px sur l'écran « ${ecran} »`).toEqual([]);
  expect(await texteSansFondSurScene(page), `Texte posé sur une scène sans fond opaque, écran « ${ecran} »`).toEqual([]);
}

/**
 * Le texte posé sur une scène (spec §14) : axe ne sait pas mesurer un contraste sur une image,
 * on exige donc que chaque texte lisible d'une Case illustrée ait un fond opaque (le sien ou celui
 * d'un parent dans la Case). Les onomatopées, décoratives et `aria-hidden`, en sont exemptées.
 */
export async function texteSansFondSurScene(page: Page): Promise<string[]> {
  return page.evaluate(`(() => {
    const opaque = (e) => { const c = getComputedStyle(e).backgroundColor.match(/[\\d.]+/g); return c && (c.length < 4 || Number(c[3]) === 1); };
    const fautifs = [];
    for (const illustration of document.querySelectorAll('.illustration')) {
      const vignette = illustration.parentElement;
      const marcheur = document.createTreeWalker(vignette, NodeFilter.SHOW_TEXT);
      for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
        const e = n.parentElement;
        if (!n.textContent.trim() || illustration.contains(e) || e.closest('[aria-hidden="true"], .visuellement-cache')) continue;
        let fond = false;
        for (let a = e; a && a !== vignette; a = a.parentElement) if (opaque(a)) { fond = true; break; }
        if (!fond) fautifs.push(e.className + ' « ' + n.textContent.trim().slice(0, 30) + ' »');
      }
    }
    return fautifs;
  })()`);
}

/**
 * Les éléments interactifs visibles plus petits que 44 × 44 px. Une case à cocher ou un
 * bouton radio compte avec son étiquette (toute l'étiquette est cliquable).
 * Script en texte : la configuration des e2e n'a pas les types du DOM.
 */
export async function ciblesTropPetites(page: Page): Promise<string[]> {
  return page.evaluate(`(() => {
    const min = ${CIBLE_MINIMALE};
    const decrire = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).join('.') : '') + ' « ' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30) + ' »';
    const cibles = document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"])');
    const petites = [];
    for (const e of cibles) {
      if (e.closest('[inert]') || !e.checkVisibility({ visibilityProperty: true })) continue;
      const etiquette = (e.type === 'checkbox' || e.type === 'radio' || e.type === 'file') ? (e.closest('label') || (e.id && document.querySelector('label[for="' + e.id + '"]'))) : null;
      const zone = (etiquette || e).getBoundingClientRect();
      if (zone.width === 0 && zone.height === 0) continue;
      if (zone.width < min - 0.5 || zone.height < min - 0.5) petites.push(decrire(etiquette || e) + ' : ' + Math.round(zone.width) + ' × ' + Math.round(zone.height));
    }
    return petites;
  })()`);
}

/**
 * Avance au clavier (Tab) jusqu'à `cible`, en vérifiant à chaque arrêt que le focus est
 * visible (contour, ou contour de l'élément peint à la place d'une case invisible).
 */
export async function tabulerJusqua(page: Page, cible: Locator, { arriere = false, max = 60 } = {}) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(arriere ? 'Shift+Tab' : 'Tab');
    expect(await focusInvisible(page), 'focus sans contour visible').toBeNull();
    if (await cible.evaluate((e) => e === (e.ownerDocument as unknown as { activeElement: unknown }).activeElement)) return;
  }
  throw new Error(`Cible jamais atteinte au clavier en ${max} tabulations`);
}

/** Décrit l'élément qui a le focus s'il n'a aucun contour visible, sinon `null`. */
export async function focusInvisible(page: Page): Promise<string | null> {
  return page.evaluate(`(() => {
    const e = document.activeElement;
    if (!e || e === document.body) return null;
    const contour = (x) => { const s = getComputedStyle(x); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0; };
    const peint = getComputedStyle(e).opacity === '0' && e.nextElementSibling ? e.nextElementSibling : e;
    return contour(peint) ? null : e.outerHTML.slice(0, 80);
  })()`);
}
