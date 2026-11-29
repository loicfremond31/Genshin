/** Types partagés du Paradisia Framework (données pures, utilisables aussi par les graphes). */

/** Codes de type des variables personnalisées (relevés dans les sauvegardes officielles). */
export const VT = { int: 3, bool: 4, float: 5, str: 6 } as const
export type VarType = keyof typeof VT

export interface VarDef {
  name: string
  type: VarType
  init?: number | string | boolean
}

export interface TabDef {
  id: number
  text: string
}

/** Objet intégré servant de repère visuel (identifiable sans texte). */
export interface Marker {
  prefab: number
  label: string
}

export interface TerminalDef {
  name: string
  pos: [number, number, number]
  yaw: number
  tabs: TabDef[]
  marker?: Marker
}

export interface DecorItem {
  prefab: number
  pos: [number, number, number]
  yaw?: number
  scale?: [number, number, number]
  name: string
  /** affiche une plaque de nom (si le niveau d'artisan le permet) */
  label?: boolean
  /** PV de base de l'objet (ex. réserve énorme pour un tableau des scores) */
  hp?: number
}

/** Créature authentique relevée dans une sauvegarde officielle (préfabriqué ou créature posée). */
export interface EnemySource {
  key: string
  label: string
  file: string
  guid: number
  kind: 'template' | 'entity'
  passive?: boolean
  hpMul?: number
}

/** Créature du catalogue intégré du jeu (identifiant genshin-ts). */
export interface BuiltinCreature {
  id: number
  label: string
  boss?: boolean
}

export interface ResistSet {
  key: string
  label: string
  value: number
}

export interface Bilingual {
  fr: string
  en: string
}
