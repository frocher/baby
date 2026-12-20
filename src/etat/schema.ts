import { z } from 'zod';
import { SOINS_DISPONIBLES, type EtatPartie, type SoinId } from '../engine';

/**
 * Schéma zod de l'instantané (ADR 0003), validé au chargement et à l'import.
 *
 * Ajouter un champ à `EtatPartie` : l'ajouter ici aussi, avec `.default(valeur)` pour que les
 * sauvegardes existantes se chargent sans migration (pas de changement de `version`).
 * La vérification `SchemaEgalAuType` en bas du fichier fait échouer `npm run typecheck` si on l'oublie
 * (champ facultatif compris : zod effacerait sinon le champ à chaque chargement).
 * Une migration (`migrations.ts`) n'est nécessaire que pour un changement non additif
 * (renommage, changement de sens), et seulement une fois le jeu publié.
 */
const pourcentage = z.number().min(0).max(100);

const schemaCase = z.object({
  minute: z.number(),
  // Dérivé du registre : un nouveau Soin n'a rien à changer ici.
  soin: z.enum(SOINS_DISPONIBLES as readonly SoinId[] as [SoinId, ...SoinId[]]),
  bulle: z.string(),
  voixOff: z.string(),
});

export const schemaPartie = z.object({
  version: z.literal(1),
  bebe: z.object({
    prenom: z.string().min(1),
    sexe: z.enum(['fille', 'garcon']),
    ageSemaines: z.number().int().min(0),
  }),
  journee: z.object({
    minute: z.number(),
    terminee: z.boolean(),
    journal: z.array(schemaCase),
    jour: z.string().nullable().default(null),
    coucher: z.enum(['soigne', 'bacle', 'force']).nullable().default(null),
  }),
  jauges: z.object({
    energie: pourcentage,
    satiete: pourcentage,
    proprete: pourcentage,
    amusement: pourcentage,
  }),
  hasard: z.number().int(),
});

/** Égalité exacte de deux types (un champ en trop, en moins ou facultatif d'un seul côté la casse). */
type Egaux<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const SchemaEgalAuType: Egaux<z.output<typeof schemaPartie>, EtatPartie> = true;
void SchemaEgalAuType;
