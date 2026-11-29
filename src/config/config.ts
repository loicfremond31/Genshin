/**
 * Configuration — module « Configuration » : toutes les constantes du monde DPS Arena Duo.
 *
 * Ce fichier est partagé par le générateur de niveau (src/level/*) et par les
 * graphes de nœuds (src/graphs/*). Il ne contient que des données pures.
 */

export const WORLD_NAME = 'DPS Arena Duo'

// ------------------------------------------------------------------ GUID
// Les GUID des graphes, entités, préfabriqués et contrôles d'interface sont
// choisis hors des plages déjà occupées par la sauvegarde officielle de base.

/** Graphes de nœuds (section 10). 0x40000003 existe déjà dans la base : il est réutilisé. */
export const GRAPH = {
  terminal: 0x40000003, // « DPS — Terminaux » (onglets d'interaction)
  arena: 0x40000004, // « DPS — Arène » (entité de niveau : chronomètre, mesures, ennemis)
  enemy: 0x40000005 // « DPS — Ennemi » (préfabriqués d'ennemis : dégâts reçus)
} as const

/** Entité de niveau de la sauvegarde officielle (« 关卡实体 »). */
export const LEVEL_ENTITY = 0x41400001
/** Modèle joueur et instances joueur (1..9) de la sauvegarde officielle. */
export const PLAYER_TEMPLATE = 0x40c00001
/** Entité terminal officielle (torche élémentaire avec onglets) clonée pour nos terminaux. */
export const BASE_TERMINAL = 0x40400001

export const FIRST_TERMINAL_GUID = 0x40400010
export const FIRST_DECOR_GUID = 0x40400100
export const FIRST_ENEMY_PREFAB_GUID = 0x40800001
export const HUD_TEMPLATE_GUID = 0x40000040
export const HUD_INSTANCE_GUIDS = [0x40000041, 0x40000042, 0x40000043] as const

// ------------------------------------------------------------------ variables
/** Codes de type des variables personnalisées (relevés dans les sauvegardes officielles). */
export const VT = { int: 3, bool: 4, float: 5, str: 6 } as const
export type VarType = keyof typeof VT

export interface VarDef {
  name: string
  type: VarType
  init?: number | string | boolean
}

/** Variables personnelles déclarées sur le modèle Joueur (lisibles par l'interface via {1:ps.nom}). */
export const PLAYER_VARS: VarDef[] = [
  // --- paramètres de combat (0 = désactivé, 1 = activé)
  { name: 'mode', type: 'int', init: 0 }, // 0 réaliste, 1 rotation, 2 illimité, 3 personnalisé
  { name: 'opt_energie_inf', type: 'int', init: 0 },
  { name: 'opt_ult_instant', type: 'int', init: 0 },
  { name: 'opt_immortel', type: 'int', init: 0 },
  { name: 'opt_regen_pv', type: 'int', init: 0 },
  { name: 'opt_reanim_auto', type: 'int', init: 0 },
  { name: 'opt_energie_debut', type: 'int', init: 0 },
  { name: 'opt_pv_debut', type: 'int', init: 0 },
  { name: 'hud_visible', type: 'int', init: 1 },
  // --- mesures brutes du test en cours (écrites par le graphe Ennemi)
  { name: 'dmg_total', type: 'float', init: 0 },
  { name: 'dmg_fenetre', type: 'float', init: 0 }, // dégâts depuis le dernier échantillon (DPS instantané)
  { name: 'dmg_max_coup', type: 'float', init: 0 },
  { name: 'nb_coups', type: 'int', init: 0 },
  { name: 'nb_crit', type: 'int', init: 0 },
  { name: 'dmg_phys', type: 'float', init: 0 },
  { name: 'dmg_pyro', type: 'float', init: 0 },
  { name: 'dmg_hydro', type: 'float', init: 0 },
  { name: 'dmg_anemo', type: 'float', init: 0 },
  { name: 'dmg_electro', type: 'float', init: 0 },
  { name: 'dmg_dendro', type: 'float', init: 0 },
  { name: 'dmg_cryo', type: 'float', init: 0 },
  { name: 'dmg_geo', type: 'float', init: 0 },
  { name: 'perso1_id', type: 'int', init: 0 },
  { name: 'perso2_id', type: 'int', init: 0 },
  { name: 'perso3_id', type: 'int', init: 0 },
  { name: 'perso4_id', type: 'int', init: 0 },
  { name: 'perso1_dmg', type: 'float', init: 0 },
  { name: 'perso2_dmg', type: 'float', init: 0 },
  { name: 'perso3_dmg', type: 'float', init: 0 },
  { name: 'perso4_dmg', type: 'float', init: 0 },
  { name: 'dmg_autres', type: 'float', init: 0 }, // invocations / sources non attribuables à un personnage
  { name: 'dps_max', type: 'float', init: 0 },
  // --- valeurs entières affichées par le HUD (arrondies par le graphe Arène)
  { name: 'hud_chrono', type: 'int', init: 0 },
  { name: 'hud_etat', type: 'int', init: 0 },
  { name: 'hud_dps', type: 'int', init: 0 },
  { name: 'hud_dps_inst', type: 'int', init: 0 },
  { name: 'hud_dps_max', type: 'int', init: 0 },
  { name: 'hud_total', type: 'int', init: 0 },
  { name: 'hud_max_coup', type: 'int', init: 0 },
  { name: 'hud_coups', type: 'int', init: 0 },
  { name: 'hud_part', type: 'int', init: 0 },
  { name: 'hud_dps_duo', type: 'int', init: 0 },
  { name: 'hud_dps_j1', type: 'int', init: 0 },
  { name: 'hud_dps_j2', type: 'int', init: 0 },
  { name: 'hud_total_duo', type: 'int', init: 0 },
  { name: 'hud_record', type: 'int', init: 0 },
  { name: 'hud_part_j1', type: 'int', init: 0 },
  { name: 'hud_part_j2', type: 'int', init: 0 },
  { name: 'hud_test_no', type: 'int', init: 0 },
  { name: 'hud_cfg_duree', type: 'int', init: 30 },
  { name: 'hud_cfg_ennemi', type: 'int', init: 1 },
  { name: 'hud_cfg_nombre', type: 'int', init: 1 },
  { name: 'hud_cfg_niveau', type: 'int', init: 90 },
  { name: 'hud_cmp_a', type: 'int', init: 0 },
  { name: 'hud_cmp_b', type: 'int', init: 0 },
  { name: 'hud_cmp_ecart', type: 'int', init: 0 }
]

/** Variables globales déclarées sur l'entité de niveau (configuration partagée + commandes). */
export const LEVEL_VARS: VarDef[] = [
  { name: 'etat', type: 'int', init: 0 }, // 0 attente, 1 compte à rebours, 2 en cours, 3 terminé, 4 armé (départ au 1er coup)
  { name: 'cmd', type: 'int', init: 0 }, // commande en attente (voir CMD)
  { name: 'duree_idx', type: 'int', init: 2 },
  { name: 'depart_auto', type: 'int', init: 0 },
  { name: 'ennemi_idx', type: 'int', init: 0 },
  { name: 'nombre_idx', type: 'int', init: 0 },
  { name: 'niveau_idx', type: 'int', init: 6 }, // indice dans ENEMY_LEVELS (6 = niveau 90)
  { name: 'resist_idx', type: 'int', init: 0 }, // 0 standard, 1 sans résistance, 2 forte résistance
  { name: 'cible_immortelle', type: 'int', init: 1 },
  { name: 'ennemi_regen', type: 'int', init: 0 },
  { name: 'reapparition_auto', type: 'int', init: 1 },
  { name: 'temps_ms', type: 'int', init: 0 },
  { name: 'nb_ennemis_vaincus', type: 'int', init: 0 },
  { name: 'temps_victoire_ms', type: 'int', init: 0 },
  { name: 'nb_reactions', type: 'int', init: 0 }
]

/** Commandes transmises des terminaux au graphe Arène via la variable de niveau « cmd ». */
export const CMD = {
  none: 0,
  start: 1,
  stop: 2,
  restart: 3,
  resetStats: 4,
  spawn: 5,
  despawn: 6,
  showLast: 7,
  showPrev: 8,
  compare: 9,
  clearHistory: 10
} as const

// ------------------------------------------------------------------ chronomètre
/** Durées proposées (secondes) ; 0 = illimité. */
export const DURATIONS = [10, 15, 30, 60, 90, 120, 180, 0] as const
export const COUNTDOWN_S = 3
/** Période d'échantillonnage du graphe Arène (ms). */
export const TICK_MS = 250
/** Fenêtre du DPS instantané (nombre d'échantillons). 4 × 250 ms = 1 s. */
export const INSTANT_WINDOW = 4
export const HISTORY_SIZE = 20

// ------------------------------------------------------------------ ennemis
export const ENEMY_COUNTS = [1, 2, 3, 5, 10] as const
export const ENEMY_LEVELS = [1, 20, 40, 60, 70, 80, 90, 95, 100] as const
/** Résistances (8 valeurs : physique, puis 7 éléments) selon le préréglage. */
export const RESIST_SETS = [
  { key: 'std', label: 'standard', value: 0.1 },
  { key: 'zero', label: 'sans résistance', value: 0 },
  { key: 'high', label: 'forte résistance', value: 0.7 }
] as const

/** Source des modèles d'ennemis : préfabriqués de créatures relevés dans les sauvegardes officielles. */
export interface EnemySource {
  key: string
  label: string
  file: string
  guid: number
  /** retire la liste de compétences (#57) : expérimental, rend la créature passive */
  passive?: boolean
  /** multiplicateur des PV de base (le mannequin reçoit un réservoir de PV énorme) */
  hpMul?: number
}

export const ENEMIES: EnemySource[] = [
  { key: 'mannequin', label: "Mannequin d'entraînement", file: 'first_world.gil', guid: 0x40800003, passive: true, hpMul: 10000 },
  { key: 'brutocollinus', label: 'Brutocollinus', file: 'first_world.gil', guid: 0x40800003 },
  { key: 'mitachurl', label: 'Mitachurl au bouclier de bois', file: 'minimap.gil', guid: 0x40800002 },
  { key: 'colosse', label: 'Colosse des ruines', file: 'first_world.gil', guid: 0x40800001 },
  { key: 'slime_hydro', label: 'Grand slime Hydro (élémentaire)', file: 'first_world.gil', guid: 0x40800002 }
]

/** Préréglages de cible (terminal « Préréglages »). */
export const PRESETS = [
  { tab: 51, label: 'Cible standard', enemy: 0, count: 0, level: 6, resist: 0 },
  { tab: 52, label: 'Cible sans résistance', enemy: 0, count: 0, level: 6, resist: 1 },
  { tab: 53, label: 'Cible à forte résistance', enemy: 0, count: 0, level: 6, resist: 2 },
  { tab: 54, label: 'Simulation Abîme (Lv 95, 2 cibles)', enemy: 2, count: 1, level: 7, resist: 0 },
  { tab: 55, label: 'Simulation Théâtre (Lv 100, 3 cibles)', enemy: 1, count: 2, level: 8, resist: 0 },
  { tab: 56, label: 'Simulation boss (Colosse Lv 100)', enemy: 3, count: 0, level: 8, resist: 0 },
  { tab: 57, label: 'Combat multicible (10 cibles)', enemy: 1, count: 4, level: 6, resist: 0 }
] as const

// ------------------------------------------------------------------ géographie de l'arène
/** Repère : l'apparition par défaut de la sauvegarde de base est près de l'origine. */
export const ARENA = {
  center: [0, 0, 14] as const,
  radius: 30,
  combatCenter: [0, 0, 20] as const,
  spawnRingRadius: 4.5
}

export interface TabDef {
  id: number
  text: string
}
export interface TerminalDef {
  name: string
  pos: [number, number, number]
  yaw: number
  tabs: TabDef[]
}

/** Terminaux de la zone de configuration (onglets d'interaction F). */
export const TERMINALS: TerminalDef[] = [
  {
    name: 'Modes de test',
    pos: [-9, 0, -2],
    yaw: 45,
    tabs: [
      { id: 1, text: 'Mode réaliste (normal)' },
      { id: 2, text: 'Mode rotation (énergie et PV pleins au départ)' },
      { id: 3, text: 'Mode illimité (énergie infinie)' },
      { id: 4, text: 'Mode personnalisé (garder mes options)' },
      { id: 5, text: 'Afficher / masquer le HUD' }
    ]
  },
  {
    name: 'Options personnalisées',
    pos: [-6, 0, -5],
    yaw: 30,
    tabs: [
      { id: 11, text: 'Énergie élémentaire infinie : oui/non' },
      { id: 12, text: 'Déchaînement rechargé instantanément : oui/non' },
      { id: 13, text: 'Immortalité : oui/non' },
      { id: 14, text: 'Régénération automatique des PV : oui/non' },
      { id: 15, text: 'Réanimation automatique : oui/non' },
      { id: 16, text: 'Énergie pleine au début du test : oui/non' },
      { id: 17, text: 'PV pleins au début du test : oui/non' }
    ]
  },
  {
    name: 'Soins et réinitialisation',
    pos: [-2, 0, -6.5],
    yaw: 10,
    tabs: [
      { id: 21, text: 'Restaurer tous les PV' },
      { id: 22, text: 'Recharger tous les déchaînements' },
      { id: 23, text: 'Réanimer le personnage actif' },
      { id: 24, text: 'Réinitialiser complètement mes personnages' },
      { id: 25, text: 'Vider mon énergie (test réaliste)' }
    ]
  },
  {
    name: 'Chronomètre',
    pos: [2, 0, -6.5],
    yaw: -10,
    tabs: [
      { id: 31, text: 'Démarrer (compte à rebours 3 s)' },
      { id: 32, text: 'Arrêter' },
      { id: 33, text: 'Recommencer' },
      { id: 34, text: 'Réinitialiser les statistiques' },
      { id: 35, text: 'Durée suivante (10/15/30/60/90/120/180 s/illimité)' },
      { id: 36, text: 'Démarrage au premier coup : oui/non' }
    ]
  },
  {
    name: 'Sélection des ennemis',
    pos: [6, 0, -5],
    yaw: -30,
    tabs: [
      { id: 41, text: 'Type d’ennemi suivant' },
      { id: 42, text: 'Nombre suivant (1/2/3/5/10)' },
      { id: 43, text: 'Niveau suivant (1→100)' },
      { id: 44, text: 'Faire apparaître / réapparaître' },
      { id: 45, text: 'Retirer les ennemis' },
      { id: 46, text: 'Cible immortelle : oui/non' },
      { id: 47, text: 'Régénération des ennemis : oui/non' },
      { id: 48, text: 'Réapparition automatique : oui/non' },
      { id: 49, text: 'Résistances suivantes (10 % / 0 % / 70 %)' }
    ]
  },
  {
    name: 'Préréglages de cible',
    pos: [9, 0, -2],
    yaw: -45,
    tabs: PRESETS.map((p) => ({ id: p.tab, text: p.label }))
  },
  {
    name: 'Résultats et historique',
    pos: [-12, 0, 4],
    yaw: 70,
    tabs: [
      { id: 61, text: 'Afficher le dernier test' },
      { id: 62, text: 'Afficher le test précédent' },
      { id: 63, text: 'Comparer les deux derniers tests' },
      { id: 64, text: 'Effacer l’historique' }
    ]
  },
  {
    name: 'Composition d’équipe',
    pos: [12, 0, 4],
    yaw: -70,
    tabs: [
      { id: 71, text: 'Après un changement d’équipe : réinitialiser mes mesures' },
      { id: 72, text: 'Réinitialiser l’état de mes personnages' }
    ]
  }
]

/** Décorations (préfabriqués dynamiques intégrés, identifiants tirés de genshin-ts/prefabs). */
export const DECOR_PREFAB = {
  torch: 20001219, // 元素火炬 — torche élémentaire
  stele: 20001226, // 石质碑 — stèle de pierre
  pillar: 20001268, // 石质方柱 — pilier de pierre carré
  campfire: 20001234 // 篝火堆 — feu de camp
} as const
