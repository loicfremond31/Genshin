/**
 * Catalogue commun des créatures (données pures, importables par les graphes).
 *
 * - CREATURES : enregistrements authentiques relevés dans les sauvegardes officielles (vendor/official).
 *   Ils peuvent porter un graphe (comptage précis) et des variantes (résistances, boss). Apparition par
 *   préfabriqué : ✅ confirmée en jeu (niveau 01, mannequin).
 * - BUILTIN_* : créatures intégrées du jeu (identifiants genshin-ts), créées par identifiant : non vérifié en jeu.
 * - GROUPS : groupes réutilisables (faibles, standards, élites, élémentaires, boss).
 */
import type { BuiltinCreature, EnemySource } from '../core/types.ts'

export const CREATURES = {
  mannequin: { key: 'mannequin', label: "Mannequin d'entraînement", file: 'first_world.gil', guid: 0x40800003, kind: 'template', passive: true, hpMul: 10000 },
  brutocollinus: { key: 'brutocollinus', label: 'Brutocollinus', file: 'first_world.gil', guid: 0x40800003, kind: 'template' },
  bagarreur: { key: 'bagarreur', label: 'Brutocollinus bagarreur', file: 'projectile.gil', guid: 0x40800001, kind: 'entity' },
  archer: { key: 'archer', label: 'Brutocollinus archer Pyro', file: 'faction.gil', guid: 0x40800006, kind: 'entity' },
  mitachurl: { key: 'mitachurl', label: 'Mitachurl au bouclier de bois', file: 'minimap.gil', guid: 0x40800002, kind: 'template' },
  slimeHydro: { key: 'slime_hydro', label: 'Grand slime Hydro', file: 'first_world.gil', guid: 0x40800002, kind: 'template' },
  colosse: { key: 'colosse', label: 'Colosse des ruines', file: 'first_world.gil', guid: 0x40800001, kind: 'template' }
} satisfies Record<string, EnemySource>

/** Groupes réutilisables de créatures officielles. */
export const GROUPS = {
  faibles: [CREATURES.brutocollinus, CREATURES.bagarreur, CREATURES.archer],
  standards: [CREATURES.brutocollinus, CREATURES.bagarreur, CREATURES.archer, CREATURES.mitachurl],
  elites: [CREATURES.mitachurl, CREATURES.colosse],
  elementaires: [CREATURES.slimeHydro, CREATURES.archer],
  boss: [CREATURES.colosse]
} satisfies Record<string, EnemySource[]>

export const BUILTIN_BOSSES: BuiltinCreature[] = [
  { id: 30003008, label: 'Maguu Kenki', boss: true },
  { id: 30001015, label: 'Tyran qucusaure Flammedor', boss: true },
  { id: 30002012, label: 'Lawachurl Casque-tonnerre', boss: true },
  { id: 30003004, label: 'Lawachurl Bras-de-givre', boss: true },
  { id: 30002014, label: 'Lawachurl Cuir-de-pierre', boss: true },
  { id: 30001001, label: 'Gardien des ruines', boss: true },
  { id: 30001011, label: 'Drake des ruines : Garde céleste', boss: true },
  { id: 30001012, label: 'Colosse des ruines (intégré)', boss: true },
  { id: 30001009, label: 'Mitachurl à la hache ardente', boss: true },
  { id: 30003010, label: 'Avant-garde Fatui : Marteau électro', boss: true },
  { id: 30003009, label: 'Avant-garde Fatui : Fusilier cryo', boss: true },
  { id: 30003011, label: 'Avant-garde Fatui : Pistolero pyro', boss: true }
]

export const BUILTIN_MONSTERS: BuiltinCreature[] = [
  { id: 30001010, label: "Mage de l'Abîme Pyro" },
  { id: 30002011, label: "Mage de l'Abîme Hydro" },
  { id: 30003005, label: "Mage de l'Abîme Électro" },
  { id: 30003001, label: "Mage de l'Abîme Cryo" },
  { id: 30002010, label: 'Samachurl Hydro' },
  { id: 30002015, label: 'Fleur trompeuse Cryo' },
  { id: 30002016, label: 'Fleur trompeuse Pyro' },
  { id: 30002017, label: 'Fleur trompeuse Électro' },
  { id: 30003007, label: 'Champignon Hydro flottant' },
  { id: 30002013, label: 'Cryochampignon ailé' },
  { id: 30003003, label: 'Pilleur de trésors : Éclaireur' },
  { id: 30001007, label: 'Grand slime Pyro' }
]
