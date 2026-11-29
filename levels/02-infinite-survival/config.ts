/**
 * Niveau 02 — Survie infinie (Infinite Survival) : configuration (données pures, partagée avec les graphes).
 *
 * Version Lite volontairement simple : uniquement des mécanismes déjà observés en jeu au niveau 01
 * (terminal à onglets → commande → boucle de graphe → apparition de créatures générées).
 */
import type { EnemySource, TabDef, VarDef } from '../../framework/core/types.ts'
import { CREATURES } from '../../framework/enemies/catalog.ts'
import { PREFAB } from '../../framework/core/base.ts'

export const WORLD_NAME = 'Infinite Survival'

export const GRAPH = { terminal: 0x40000003, main: 0x40000004 } as const

/** Créatures utilisables (enregistrements officiels), dans l'ordre des préfabriqués générés. */
export const POOL: EnemySource[] = [
  CREATURES.brutocollinus, // 0  faible
  CREATURES.bagarreur, // 1  faible
  CREATURES.archer, // 2  faible (distance, Pyro)
  CREATURES.mitachurl, // 3  standard (à partir de la vague 3)
  CREATURES.slimeHydro, // 4  élémentaire (à partir de la vague 3)
  CREATURES.colosse // 5  élite / boss
]
/** Nombre de types « faibles » (vagues 1-2) puis tous les types non-boss (vague ≥ 3). */
export const WEAK_TYPES = 3
export const NORMAL_TYPES = 5
export const BOSS_TYPE = 5
export const BOSS_EVERY = 5
export const BOSS_VARIANT = { hpMul: 10, scale: 1.6 } as const
export const RESIST = { key: 'std', label: 'standard', value: 0.1 } as const
export const FIRST_PREFAB = 0x40800001

/** Difficultés : niveau de départ, monstres supplémentaires par vague, progression de niveau par vague. */
export const DIFFICULTIES = [
  { label: 'Facile', baseLevel: 20, extra: 0, levelPerWave: 2 },
  { label: 'Normal', baseLevel: 50, extra: 1, levelPerWave: 3 },
  { label: 'Difficile', baseLevel: 75, extra: 2, levelPerWave: 3 },
  { label: 'Extrême', baseLevel: 90, extra: 3, levelPerWave: 2 }
] as const
export const MAX_ENEMIES = 10
export const MAX_LEVEL = 100
/** Préparation avant la première vague, puis entre deux vagues (0.1.1 : 5 s jugées trop longues en jeu). */
export const FIRST_PREP_MS = 2000
export const PREP_MS = 1000
export const TICK_MS = 500

/** Zone de combat et positions d'apparition (cercle de 9 m, 10 positions). */
export const ARENA_CENTER = [0, 0, 20] as const
export const SPAWN_RADIUS = 9
export const SPAWN_X = Array.from({ length: MAX_ENEMIES }, (_, i) => +(ARENA_CENTER[0] + Math.cos((i / MAX_ENEMIES) * Math.PI * 2) * SPAWN_RADIUS).toFixed(2))
export const SPAWN_Z = Array.from({ length: MAX_ENEMIES }, (_, i) => +(ARENA_CENTER[2] + Math.sin((i / MAX_ENEMIES) * Math.PI * 2) * SPAWN_RADIUS).toFixed(2))

/** Tableau des scores : stèle fixe à réserve de PV énorme (chiffres de dégâts). */
export const BOARD = { entity: 0x40400200, pos: [-6, 0, 6] as [number, number, number], hp: 1_000_000_000 } as const

export const STATE = { waiting: 0, prep: 1, wave: 2, over: 3 } as const
export const CMD = { start: 1, abandon: 2, replay: 3 } as const

export const LEVEL_VARS: VarDef[] = [
  { name: 'etat', type: 'int', init: 0 },
  { name: 'cmd', type: 'int', init: 0 },
  { name: 'difficulte', type: 'int', init: 1 },
  { name: 'vague', type: 'int', init: 0 },
  { name: 'eliminations', type: 'int', init: 0 },
  { name: 'temps_ms', type: 'int', init: 0 },
  { name: 'soins_entre_vagues', type: 'int', init: 1 },
  { name: 'affichage', type: 'int', init: 0 },
  { name: 'record_vagues', type: 'int', init: 0 }
]
export const PLAYER_VARS: VarDef[] = []

export const TERMINAL_TABS: TabDef[] = [
  // options 1 à 4 générées depuis DIFFICULTIES : niveau minimal (vague 1) et progression
  ...DIFFICULTIES.map((d, i) => ({
    id: i + 1,
    text: `Commencer — ${d.label} (monstres niv. ${d.baseLevel}, +${d.levelPerWave} par vague, max ${MAX_LEVEL})`
  })),
  { id: 5, text: 'Abandonner la partie' },
  { id: 6, text: 'Revoir les résultats (tableau des scores)' },
  { id: 7, text: 'Soins et énergie entre les vagues : oui/non' }
]
export const TERMINAL_MARKER = { prefab: PREFAB.drum, label: 'Tambour' }
