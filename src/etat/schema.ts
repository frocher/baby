import { z } from 'zod';
import { PREMIERES_FOIS, SOINS_DISPONIBLES, type EtatPartie, type PremiereFoisId, type SoinId } from '../engine';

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
  soin: z.enum(SOINS_DISPONIBLES as readonly SoinId[] as [SoinId, ...SoinId[]]).optional(),
  premiereFois: z.enum(PREMIERES_FOIS as readonly PremiereFoisId[] as [PremiereFoisId, ...PremiereFoisId[]]).optional(),
  anniversaire: z.union([z.literal(12), z.literal(24)]).optional(),
  bulle: z.string(),
  voixOff: z.string(),
  expression: z.enum(['content', 'pleurs', 'colere']).default('content'),
  aliment: z.enum(['lait', 'legumes', 'fruits', 'feculents', 'laitages']).optional(),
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
  deblocages: z
    .array(
      z.enum([
        'pot',
        'histoireLongue',
        'nourrirSeul',
        'seLaveLesMains',
        'jouetsASaisir',
        'morceaux',
        'comptines',
        'chaiseHaute',
        'exploration',
        'marcheEnBalade',
        'chaussuresDeMarche',
        'dessin',
        'culottes',
      ]),
    )
    .default([]),
  epanouissement: z
    .object({
      alimentation: z.number().min(0),
      hygiene: z.number().min(0),
      curiosite: z.number().min(0),
      langage: z.number().min(0),
      motricite: z.number().min(0),
    })
    .default({ alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 }),
  lassitude: z.record(z.string(), z.number().min(0)).default({}),
  sous: z.number().min(0).default(0),
  premieresFois: z
    .array(
      z.object({
        id: z.enum(PREMIERES_FOIS as readonly PremiereFoisId[] as [PremiereFoisId, ...PremiereFoisId[]]),
        ageSemaines: z.number().int().min(0),
        case: schemaCase,
      }),
    )
    .default([]),
  doudouPrefere: z.string().nullable().default(null),
});

/** Égalité exacte de deux types (un champ en trop, en moins ou facultatif d'un seul côté la casse). */
type Egaux<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const SchemaEgalAuType: Egaux<z.output<typeof schemaPartie>, EtatPartie> = true;
void SchemaEgalAuType;
