/**
 * Niveau 01 — DPS Arena : configuration (données pures).
 *
 * Partagée par l'assemblage du niveau (build.ts, via le framework) et par les graphes de nœuds
 * (graphs/*, compilés par genshin-ts). Ne doit importer que des données pures du framework.
 */

import type { BuiltinCreature, DecorItem, EnemySource, Marker, TabDef, TerminalDef, VarDef } from '../../framework/core/types.ts'
import { BASE_TERMINAL, CHARACTER_TEMPLATE, LEVEL_ENTITY, MAX_PLAYERS, MAX_TABS_PER_ENTITY, PLAYER_TEMPLATE, PREFAB } from '../../framework/core/base.ts'
export { BASE_TERMINAL, CHARACTER_TEMPLATE, LEVEL_ENTITY, MAX_PLAYERS, PLAYER_TEMPLATE }
export type { BuiltinCreature, DecorItem, EnemySource, Marker, TabDef, TerminalDef, VarDef }

/** Nom du niveau dans le jeu (complété par l'édition « Lite » ou « Ultimate » à la génération). */
export const WORLD_NAME = 'DPS Arena Ultimate'

// ------------------------------------------------------------------ GUID
// Les GUID des graphes, entités, préfabriqués et contrôles d'interface sont
// choisis hors des plages déjà occupées par la sauvegarde officielle de base.

/** Graphes de nœuds (section 10). 0x40000003 existe déjà dans la base : il est réutilisé. */
export const GRAPH = {
  terminal: 0x40000003, // « DPS — Terminaux » (onglets d'interaction)
  arena: 0x40000004, // « DPS — Arène » (entité de niveau : chronomètre, mesures, ennemis)
  enemy: 0x40000005, // « DPS — Ennemi » (préfabriqués d'ennemis : dégâts reçus)
  character: 0x40000006, // « DPS — Personnage » (modèle Personnage : coups portés sur les créatures intégrées)
  hud: 0x40000007, // « DPS — HUD » (entité de niveau, édition Ultimate : valeurs affichées par les zones de texte)
  players: 0x40000008, // « DPS — Joueurs » (entité de niveau : options continues, DPS instantané)
  display: 0x40000009 // « DPS — Affichage » (entité de niveau : chiffres sur le tableau des scores)
} as const


export const FIRST_TERMINAL_GUID = 0x40400010
export const FIRST_DECOR_GUID = 0x40400100
export const FIRST_ENEMY_PREFAB_GUID = 0x40800001
export const HUD_TEMPLATE_GUID = 0x40000040
export const HUD_INSTANCE_GUIDS = [0x40000041, 0x40000042, 0x40000043] as const

// ------------------------------------------------------------------ variables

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
  { name: 'dps_inst', type: 'float', init: 0 },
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
  { name: 'hud_dps_j3', type: 'int', init: 0 },
  { name: 'hud_dps_j4', type: 'int', init: 0 },
  { name: 'hud_part_j3', type: 'int', init: 0 },
  { name: 'hud_part_j4', type: 'int', init: 0 },
  { name: 'hud_nb_joueurs', type: 'int', init: 1 },
  { name: 'hud_cfg_boss', type: 'int', init: 0 },
  { name: 'hud_cfg_suivi', type: 'int', init: 1 },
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
/** Variables du joueur selon l'édition : les variables `hud_*` ne servent qu'au HUD texte (Ultimate). */
export function playerVarsFor(customUi: boolean): VarDef[] {
  return customUi ? PLAYER_VARS : PLAYER_VARS.filter((v) => !v.name.startsWith('hud_') || v.name === 'hud_visible')
}

export const LEVEL_VARS: VarDef[] = [
  { name: 'etat', type: 'int', init: 0 }, // 0 attente, 1 compte à rebours, 2 en cours, 3 terminé, 4 armé (départ au 1er coup)
  { name: 'cmd', type: 'int', init: 0 }, // commande en attente (voir CMD)
  { name: 'duree_idx', type: 'int', init: 2 },
  { name: 'depart_auto', type: 'int', init: 0 },
  { name: 'ennemi_idx', type: 'int', init: 0 },
  { name: 'nombre_idx', type: 'int', init: 0 },
  { name: 'niveau_idx', type: 'int', init: 6 }, // indice dans ENEMY_LEVELS (6 = niveau 90)
  { name: 'resist_idx', type: 'int', init: 0 }, // 0 standard, 1 sans résistance, 2 forte résistance
  { name: 'boss', type: 'int', init: 0 }, // 1 = version boss (PV ×10, taille ×1,6) des monstres à mesure complète
  { name: 'source', type: 'int', init: 0 }, // 0 = comptage par le graphe Ennemi, 1 = par le graphe Personnage (catalogue intégré)
  { name: 'cible_immortelle', type: 'int', init: 1 },
  { name: 'ennemi_regen', type: 'int', init: 0 },
  { name: 'reapparition_auto', type: 'int', init: 1 },
  { name: 'temps_ms', type: 'int', init: 0 },
  { name: 'nb_ennemis_vaincus', type: 'int', init: 0 },
  { name: 'temps_victoire_ms', type: 'int', init: 0 },
  { name: 'nb_reactions', type: 'int', init: 0 },
  // valeurs exposées au graphe « DPS — HUD » (édition Ultimate)
  { name: 'chrono_s', type: 'int', init: 0 },
  { name: 'test_no', type: 'int', init: 0 },
  { name: 'record', type: 'float', init: 0 },
  { name: 'cmp_a', type: 'float', init: 0 },
  { name: 'cmp_b', type: 'float', init: 0 },
  // séquence d'affichage (graphe « DPS — Affichage ») et résultats du dernier test
  { name: 'affichage', type: 'int', init: 0 },
  { name: 'fin_duo', type: 'float', init: 0 },
  { name: 'fin_j1', type: 'float', init: 0 },
  { name: 'fin_j2', type: 'float', init: 0 },
  { name: 'fin_j3', type: 'float', init: 0 },
  { name: 'fin_j4', type: 'float', init: 0 },
  { name: 'fin_total', type: 'float', init: 0 }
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
  clearHistory: 10,
  replayScores: 11,
  diagnostic: 12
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

/** GUID du préfabriqué d'un monstre à mesure complète (ordre : monstre, boss, résistances). */
export function enemyPrefabGuid(enemy: number, boss: boolean, resist: number): number {
  return FIRST_ENEMY_PREFAB_GUID + (enemy * 2 + (boss ? 1 : 0)) * RESIST_SETS.length + resist
}

/**
 * « Tableau des scores » : stèle fixe placée dans la scène, avec une réserve de PV énorme. Les nombres y
 * apparaissent en chiffres de dégâts du jeu (损失生命 avec saut de chiffre), visibles sans niveau d'artisan.
 * (0.3.1 utilisait une créature : elle restait hostile et attaquait les joueurs — constaté en jeu.)
 */
export const SCOREBOARD = {
  entity: 0x40400200,
  pos: [-8, 0, 13] as [number, number, number],
  hp: 1_000_000_000
} as const

/** Version « boss » des monstres à mesure complète. */
export const BOSS_VARIANT = { hpMul: 10, scale: 1.6 } as const

/**
 * Monstres à mesure complète : enregistrements de créatures authentiques relevés dans les sauvegardes
 * officielles, dérivés en préfabriqués portant le graphe « Ennemi ».
 * `kind` : 'template' = préfabriqué (section 4), 'entity' = créature posée dans le niveau (section 5).
 */

export const ENEMIES: EnemySource[] = [
  { key: 'mannequin', label: "Mannequin d'entraînement", file: 'first_world.gil', guid: 0x40800003, kind: 'template', passive: true, hpMul: 10000 },
  { key: 'brutocollinus', label: 'Brutocollinus', file: 'first_world.gil', guid: 0x40800003, kind: 'template' },
  { key: 'bagarreur', label: 'Brutocollinus bagarreur', file: 'projectile.gil', guid: 0x40800001, kind: 'entity' },
  { key: 'archer', label: 'Brutocollinus archer Pyro', file: 'faction.gil', guid: 0x40800006, kind: 'entity' },
  { key: 'mitachurl', label: 'Mitachurl au bouclier de bois', file: 'minimap.gil', guid: 0x40800002, kind: 'template' },
  { key: 'slime_hydro', label: 'Grand slime Hydro', file: 'first_world.gil', guid: 0x40800002, kind: 'template' },
  { key: 'colosse', label: 'Colosse des ruines', file: 'first_world.gil', guid: 0x40800001, kind: 'template' }
]

/**
 * Catalogue des créatures intégrées : identifiants de genshin-ts (definitions/prefabs.ts, `CreationPrefab`,
 * tirés des données du jeu). Créées directement par « 创建元件 » avec l'identifiant intégré, comme dans
 * le graphe officiel « 功能示例-2：召唤 » (identifiant 30001009). Elles ne portent pas notre graphe :
 * les dégâts sont mesurés côté personnage (graphe « Personnage », expérimental).
 */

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
  { id: 30003003, label: "Pilleur de trésors : Éclaireur" },
  { id: 30001007, label: 'Grand slime Pyro' }
]

/** Catalogue intégré complet (index ≥ ENEMIES.length dans la variable de niveau « ennemi_idx »). */
export const BUILTIN: BuiltinCreature[] = [...BUILTIN_BOSSES, ...BUILTIN_MONSTERS]

/** Premiers identifiants d'onglets des listes de sélection. */
export const TAB = { enemy: 101, bossToggle: 120, boss: 121, monster: 141, level: 161, count: 181 } as const

/** Préréglages de cible (terminal « Préréglages »). */
export const PRESETS = [
  { tab: 51, label: 'Cible standard', enemy: 0, count: 0, level: 6, resist: 0, boss: 0 },
  { tab: 52, label: 'Cible sans résistance', enemy: 0, count: 0, level: 6, resist: 1, boss: 0 },
  { tab: 53, label: 'Cible à forte résistance', enemy: 0, count: 0, level: 6, resist: 2, boss: 0 },
  { tab: 54, label: 'Simulation Abîme (Lv 95, 2 cibles)', enemy: 4, count: 1, level: 7, resist: 0, boss: 0 },
  { tab: 55, label: 'Simulation Théâtre (Lv 100, 3 cibles)', enemy: 1, count: 2, level: 8, resist: 0, boss: 0 },
  { tab: 56, label: 'Simulation boss (Colosse boss Lv 100)', enemy: 6, count: 0, level: 8, resist: 0, boss: 1 },
  { tab: 57, label: 'Combat multicible (10 cibles)', enemy: 1, count: 4, level: 6, resist: 0, boss: 0 }
] as const

// ------------------------------------------------------------------ géographie de l'arène
/** Repère : l'apparition par défaut de la sauvegarde de base est près de l'origine. */
export const ARENA = {
  center: [0, 0, 14] as const,
  radius: 30,
  combatCenter: [0, 0, 20] as const,
  spawnRingRadius: 4.5
}



/**
 * Objets distincts par terminal (préfabriqués dynamiques intégrés, identifiants de genshin-ts) :
 * sans niveau d'artisan suffisant pour l'affichage de texte personnalisé, l'objet identifie le terminal
 * (voir dist/GUIDE.md).
 */
export const TERMINAL_MARKERS: Record<string, Marker> = {
  'Modes de test': { prefab: 20001219, label: 'Torche élémentaire' },
  'Options personnalisées': { prefab: 20001287, label: 'Emblème Anémo (vert d’eau)' },
  'Soins et réinitialisation': { prefab: 20001286, label: 'Emblème Hydro (bleu)' },
  Chronomètre: { prefab: 20001260, label: 'Cloche en métal' },
  'Monstres (mesure complète)': { prefab: 20001671, label: 'Cible Brutocollinus' },
  'Boss et élites (1/2)': { prefab: 20001282, label: 'Emblème Pyro (rouge)' },
  'Boss et élites (2/2)': { prefab: 20001281, label: 'Emblème Électro (violet)' },
  'Autres monstres (1/2)': { prefab: 20001283, label: 'Emblème Dendro (vert)' },
  'Autres monstres (2/2)': { prefab: 20001284, label: 'Emblème Cryo (bleu clair)' },
  'Niveau des monstres': { prefab: 20001285, label: 'Emblème Géo (jaune)' },
  'Nombre et apparition': { prefab: 20001223, label: 'Boule de pierre' },
  'Options des monstres': { prefab: 20001271, label: 'Épouvantail' },
  'Préréglages de cible': { prefab: 20001300, label: 'Tambour' },
  'Résultats et historique': { prefab: 20001847, label: 'Table d’analyse en bois' },
  'Composition d’équipe': { prefab: 20001581, label: 'Lanterne' }
}
export const WELCOME_MARKER: Marker = { prefab: 20001010, label: 'Panneau indicateur en bois' }

/** Positions : arc de rayon 11 autour de l'origine, côté opposé à la zone de combat. */
function arc(i: number, n: number): { pos: [number, number, number]; yaw: number } {
  const deg = 190 + (160 * i) / (n - 1)
  const a = (deg * Math.PI) / 180
  const r = 13
  return { pos: [+(Math.cos(a) * r).toFixed(2), 0, +(Math.sin(a) * r).toFixed(2)], yaw: +(270 - deg).toFixed(1) }
}

/**
 * Limite de l'éditeur (relevée lors de la validation d'essai) : 10 options d'onglets au plus par entité.
 * Les listes plus longues sont réparties sur plusieurs terminaux « (1/2) », « (2/2) »…
 */
export const MAX_TABS_PER_TERMINAL = MAX_TABS_PER_ENTITY

function chunkTerminals(name: string, tabs: TabDef[]): Omit<TerminalDef, 'pos' | 'yaw'>[] {
  const n = Math.ceil(tabs.length / MAX_TABS_PER_TERMINAL)
  const size = Math.ceil(tabs.length / n)
  const out: Omit<TerminalDef, 'pos' | 'yaw'>[] = []
  for (let i = 0; i < n; i++) {
    out.push({ name: n === 1 ? name : `${name} (${i + 1}/${n})`, tabs: tabs.slice(i * size, (i + 1) * size) })
  }
  return out
}

const T: Omit<TerminalDef, 'pos' | 'yaw'>[] = [
  {
    name: 'Modes de test',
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
    name: 'Monstres (mesure complète)',
    tabs: [
      ...ENEMIES.map((e, i) => ({ id: TAB.enemy + i, text: e.label })),
      { id: TAB.bossToggle, text: 'Version boss (PV ×10, taille ×1,6) : oui/non' }
    ]
  },
  ...chunkTerminals('Boss et élites', BUILTIN_BOSSES.map((b, i) => ({ id: TAB.boss + i, text: b.label }))),
  ...chunkTerminals('Autres monstres', BUILTIN_MONSTERS.map((b, i) => ({ id: TAB.monster + i, text: b.label }))),
  { name: 'Niveau des monstres', tabs: ENEMY_LEVELS.map((l, i) => ({ id: TAB.level + i, text: `Niveau ${l}` })) },
  {
    name: 'Nombre et apparition',
    tabs: [
      ...ENEMY_COUNTS.map((c, i) => ({ id: TAB.count + i, text: c === 1 ? '1 monstre' : `${c} monstres` })),
      { id: 44, text: 'Faire apparaître / réapparaître' },
      { id: 45, text: 'Retirer les monstres' }
    ]
  },
  {
    name: 'Options des monstres',
    tabs: [
      { id: 46, text: 'Cible immortelle : oui/non' },
      { id: 47, text: 'Régénération des monstres : oui/non' },
      { id: 48, text: 'Réapparition automatique : oui/non' },
      { id: 49, text: 'Résistances suivantes (10 % / 0 % / 70 %)' }
    ]
  },
  { name: 'Préréglages de cible', tabs: PRESETS.map((p) => ({ id: p.tab, text: p.label })) },
  {
    name: 'Résultats et historique',
    tabs: [
      { id: 61, text: 'Afficher le dernier test' },
      { id: 62, text: 'Afficher le test précédent' },
      { id: 63, text: 'Comparer les deux derniers tests' },
      { id: 64, text: 'Effacer l’historique' },
      { id: 65, text: 'Rejouer les résultats en chiffres (tableau des scores)' },
      { id: 66, text: 'Diagnostic : état du test en chiffres' }
    ]
  },
  {
    name: 'Composition d’équipe',
    tabs: [
      { id: 71, text: 'Après un changement d’équipe : réinitialiser mes mesures' },
      { id: 72, text: 'Réinitialiser l’état de mes personnages' }
    ]
  }
]

/** Terminaux de la zone de configuration (onglets d'interaction F). */
export const TERMINALS: TerminalDef[] = T.map((t, i) => ({ ...t, ...arc(i, T.length), marker: TERMINAL_MARKERS[t.name] }))

/** Décorations (préfabriqués dynamiques intégrés, voir framework/core/base.ts). */
export const DECOR_PREFAB = { torch: PREFAB.torch, stele: PREFAB.stele, pillar: PREFAB.pillar, campfire: PREFAB.campfire } as const
