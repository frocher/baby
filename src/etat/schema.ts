import { z } from 'zod';
import {
  APPARENCE_PAR_DEFAUT,
  TOUS_LES_CHEVEUX,
  IDS_DES_CADEAUX,
  MENTIONS,
  type CadeauId,
  CHAUSSURES_DE_MARCHE,
  COLORIS_DE_TENUE,
  COLORIS_DE_TENUE_DE_CADEAU,
  DOMAINES,
  DOUDOU_TRICOTE,
  DOUDOUS,
  EQUIPEMENTS,
  EVENEMENTS,
  JOUETS_ET_LIVRES,
  TENUES,
  TRESORS,
  type ColorisDeTenue,
  type DoudouId,
  type EquipementId,
  type JouetOuLivreId,
  type ObjetId,
  type TenueId,
  IDS_DES_IMPREVUS,
  IDS_DES_PETITS_BONHEURS,
  METEOS,
  PEAUX,
  PREMIERES_FOIS,
  SOINS_DISPONIBLES,
  SPECIALES_DU_JOURNAL,
  YEUX,
  type EtatPartie,
  type Evenement,
  type SpecialeDuJournal,
  type PremiereFoisId,
  type SoinId,
} from '../engine';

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

const enumDe = <T extends string>(valeurs: readonly T[]) => z.enum(valeurs as [T, ...T[]]);
const schemaDoudou = enumDe<DoudouId>([...DOUDOUS, DOUDOU_TRICOTE]);
const schemaJouetOuLivre = enumDe(Object.keys(JOUETS_ET_LIVRES) as JouetOuLivreId[]);
/** Tous les objets durables que la Famille peut posséder. */
const schemaObjet = enumDe<ObjetId>([
  ...new Set<ObjetId>([
    ...(Object.keys(EQUIPEMENTS) as EquipementId[]),
    ...(Object.keys(JOUETS_ET_LIVRES) as JouetOuLivreId[]),
    ...DOUDOUS,
    ...TENUES,
    CHAUSSURES_DE_MARCHE,
    ...TRESORS,
  ]),
]);
const schemaTenue = enumDe<TenueId>(TENUES);
const schemaColoris = enumDe<ColorisDeTenue>([...COLORIS_DE_TENUE, ...COLORIS_DE_TENUE_DE_CADEAU]);

const schemaCase = z.object({
  minute: z.number(),
  // Dérivé du registre : un nouveau Soin n'a rien à changer ici.
  soin: z.enum(SOINS_DISPONIBLES as readonly SoinId[] as [SoinId, ...SoinId[]]).optional(),
  premiereFois: z.enum(PREMIERES_FOIS as readonly PremiereFoisId[] as [PremiereFoisId, ...PremiereFoisId[]]).optional(),
  evenement: z.enum(EVENEMENTS as readonly Evenement[] as [Evenement, ...Evenement[]]).optional(),
  speciale: z.enum(SPECIALES_DU_JOURNAL as readonly SpecialeDuJournal[] as [SpecialeDuJournal, ...SpecialeDuJournal[]]).optional(),
  bulle: z.string(),
  voixOff: z.string(),
  expression: z.enum(['content', 'pleurs', 'colere']).default('content'),
  aliment: z.enum(['lait', 'legumes', 'fruits', 'feculents', 'laitages']).optional(),
  scene: z.string().optional(),
  objet: z.union([schemaJouetOuLivre, schemaDoudou]).optional(),
});

const schemaDomaines = z.enum(DOMAINES);
const schemaPersonnalite = z.object({ favorise: schemaDomaines, freine: schemaDomaines });
const schemaCadeau = z.enum(IDS_DES_CADEAUX as readonly CadeauId[] as [CadeauId, ...CadeauId[]]);
const schemaEpanouissement = z.object({
  alimentation: z.number().min(0),
  hygiene: z.number().min(0),
  curiosite: z.number().min(0),
  langage: z.number().min(0),
  motricite: z.number().min(0),
});
const schemaPremieresFois = z.array(
  z.object({
    id: z.enum(PREMIERES_FOIS as readonly PremiereFoisId[] as [PremiereFoisId, ...PremiereFoisId[]]),
    ageSemaines: z.number().int().min(0),
    case: schemaCase,
  }),
);
const schemaSouvenirs = z.array(z.object({ ageSemaines: z.number().int().min(0), case: schemaCase }));
const schemaNaissance = z.object({
  apparence: z.object({ peau: z.enum(PEAUX), cheveux: z.enum(TOUS_LES_CHEVEUX), yeux: z.enum(YEUX) }),
  date: z.string().optional(),
  cri: z.string(),
});

/** Un ancien Bébé de la Famille (#34), avec son Bulletin de Rentrée. */
const schemaAncienBebe = z.object({
  bebe: z.object({ prenom: z.string().min(1), sexe: z.enum(['fille', 'garcon']), ageSemaines: z.number().int().min(0) }),
  naissance: schemaNaissance,
  premieresFois: schemaPremieresFois,
  souvenirs: schemaSouvenirs.default([]),
  doudouPrefereDecouvert: schemaDoudou.nullable(),
  bulletin: z.object({
    epanouissement: schemaEpanouissement,
    personnalite: schemaPersonnalite,
    devinette: schemaPersonnalite,
    devinee: z.boolean(),
    mention: z.enum(MENTIONS),
    prime: z.number().min(0),
    cadeaux: z.array(z.union([z.object({ id: schemaCadeau }), z.object({ prime: z.number().min(0) })])),
  }),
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
    apresLe: z.string().optional(),
    coucher: z.enum(['soigne', 'bacle', 'force']).nullable().default(null),
    meteo: z.enum(METEOS).nullable().default(null),
    ouverture: z
      .object({ recitatif: z.string(), bulle: z.string(), voixOff: z.string(), scene: z.string().optional() })
      .optional(),
    imprevu: z.object({ id: z.enum(IDS_DES_IMPREVUS), immediat: z.boolean() }).optional(),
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
  souvenirs: schemaSouvenirs.default([]),
  doudouPrefereDecouvert: schemaDoudou.nullable().default(null),
  doudouPrefere: schemaDoudou.nullable().default(null),
  doudousEcartes: z.array(schemaDoudou).default([]),
  nuitsCalmes: z.number().int().min(0).default(0),
  naissance: z
    .object({
      apparence: z.object({ peau: z.enum(PEAUX), cheveux: z.enum(TOUS_LES_CHEVEUX), yeux: z.enum(YEUX) }),
      date: z.string().optional(),
      cri: z.string(),
    })
    .default({ apparence: APPARENCE_PAR_DEFAUT, cri: 'naissance.cri.1' }),
  // Une partie d'avant #35 a déjà passé sa première Journée : pas de guidage.
  mamie: z
    .object({
      premiereJournee: z.boolean(),
      soinsDonnes: z.number().int().min(0),
      lieuxVisites: z.array(z.enum(['boutique', 'album', 'evenement'])),
    })
    .default({ premiereJournee: false, soinsDonnes: 0, lieuxVisites: [] }),
  // Une partie d'avant la Boutique (#29) a des placards vides : Changer et Nourrir attendent
  // l'Allocation ou le colis de Mamie de la Journée suivante (pas de migration avant publication).
  stock: z
    .object({
      couches: z.number().int().min(0),
      lait: z.number().int().min(0),
      legumes: z.number().int().min(0),
      fruits: z.number().int().min(0),
      feculents: z.number().int().min(0),
      laitages: z.number().int().min(0),
      toilette: z.number().int().min(0),
      culottes: z.number().int().min(0).default(0),
    })
    .default({ couches: 0, lait: 0, legumes: 0, fruits: 0, feculents: 0, laitages: 0, toilette: 0, culottes: 0 }),
  objets: z.array(schemaObjet).default([]),
  ranges: z.array(schemaObjet).default([]),
  coloris: z.partialRecord(schemaTenue, schemaColoris).default({}),
  // Une partie d'avant #32 reçoit une Personnalité fixe (pas de migration avant publication).
  personnalite: z
    .object({ favorise: z.enum(DOMAINES), freine: z.enum(DOMAINES) })
    .default({ favorise: 'curiosite', freine: 'hygiene' }),
  petitsBonheursDebloques: z.array(z.enum(IDS_DES_PETITS_BONHEURS)).default([]),
  rentree: z
    .discriminatedUnion('etape', [
      z.object({ etape: z.literal('devinette') }),
      z.object({ etape: z.literal('bulletin'), paquetsOuverts: z.number().int().min(0) }),
    ])
    .nullable()
    .default(null),
  famille: z
    .object({ bebes: z.array(schemaAncienBebe), cadeaux: z.array(schemaCadeau) })
    .default({ bebes: [], cadeaux: [] }),
});

/** Égalité exacte de deux types (un champ en trop, en moins ou facultatif d'un seul côté la casse). */
type Egaux<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const SchemaEgalAuType: Egaux<z.output<typeof schemaPartie>, EtatPartie> = true;
void SchemaEgalAuType;
