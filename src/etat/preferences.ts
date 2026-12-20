import { z } from 'zod';

/**
 * Préférences du Parent, gardées hors de l'instantané de partie (clé IndexedDB à part,
 * jamais exportées) : réglages de l'écran Réglages et suivi des sauvegardes.
 *
 * Ajouter un réglage : un champ dans `schemaReglages` avec `.default(valeur)`. Les préférences
 * déjà enregistrées le reçoivent au chargement, sans migration.
 */
export const TAILLES_DE_TEXTE = ['normal', 'grand', 'tresGrand'] as const;
export const ANIMATIONS = ['appareil', 'reduites', 'normales'] as const;

const schemaReglages = z.object({
  /** Mamie met en évidence le Soin conseillé et glisse ses répliques de première visite. */
  guidageMamie: z.boolean().default(true),
  /** Accessibilité (#39) : la Planche se réorganise quand le texte grandit. */
  tailleTexte: z.enum(TAILLES_DE_TEXTE).catch('normal').default('normal'),
  /** Police sans empattement à la place du lettrage BD. */
  policeLisible: z.boolean().catch(false).default(false),
  /** « appareil » suit `prefers-reduced-motion`. */
  animations: z.enum(ANIMATIONS).catch('appareil').default('appareil'),
  /** Le son (#38), activé à volume bas par défaut ; le bouton de l'en-tête et des Réglages le coupe. */
  sonCoupe: z.boolean().catch(false).default(false),
});

const schemaSuiviSauvegarde = z.object({
  /** Date ISO du dernier export, affichée dans Réglages. */
  dernierExport: z.string().nullable().default(null),
  /** Journées terminées par un Coucher depuis l'installation. */
  journeesJouees: z.number().int().min(0).default(0),
  /** Valeur de `journeesJouees` au dernier export : départ du compte des 7 Journées. */
  journeesAuDernierExport: z.number().int().min(0).default(0),
  /** Le rappel reporté ne revient qu'à partir de cette Journée jouée. */
  rappelReporteJusqua: z.number().int().min(0).default(0),
  /** Une Rentrée a eu lieu depuis le dernier export. */
  rentreeAExporter: z.boolean().default(false),
  /** Le stockage persistant a été demandé (après le premier Coucher). */
  persistanceDemandee: z.boolean().default(false),
  /** La Case « Pour ne jamais perdre… » attend d'être lue. */
  invitationInstallation: z.boolean().default(false),
});

export const schemaPreferences = z.object({
  reglages: schemaReglages.catch(() => schemaReglages.parse({})).default(() => schemaReglages.parse({})),
  sauvegarde: schemaSuiviSauvegarde
    .catch(() => schemaSuiviSauvegarde.parse({}))
    .default(() => schemaSuiviSauvegarde.parse({})),
});

export type Preferences = z.infer<typeof schemaPreferences>;
export type Reglages = Preferences['reglages'];
export type SuiviSauvegarde = Preferences['sauvegarde'];

export function lirePreferences(brut: unknown): Preferences {
  const lu = schemaPreferences.safeParse(brut);
  return lu.success ? lu.data : schemaPreferences.parse({});
}
