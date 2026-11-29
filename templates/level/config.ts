/** Niveau __NUMBER__ — __NAME_FR__ : configuration (données pures, partagée avec les graphes). */
import type { TabDef, VarDef } from '../../framework/core/types.ts'

export const WORLD_NAME = '__NAME_EN__'

/** GUID des graphes (0x40000003 existe dans la base et est réutilisé). */
export const GRAPH = { terminal: 0x40000003, main: 0x40000004 } as const

/** États du Game Manager. */
export const STATE = { waiting: 0, countdown: 1, running: 2, finished: 3 } as const
export const COUNTDOWN_S = 3
export const TICK_MS = 250
export const ROUND_S = 60

export const LEVEL_VARS: VarDef[] = [
  { name: 'etat', type: 'int', init: 0 },
  { name: 'cmd', type: 'int', init: 0 },
  { name: 'temps_ms', type: 'int', init: 0 }
]
export const PLAYER_VARS: VarDef[] = [{ name: 'score', type: 'int', init: 0 }]

export const WELCOME_TABS: TabDef[] = [
  { id: 1, text: 'Démarrer la partie' },
  { id: 2, text: 'Rejouer' }
]
