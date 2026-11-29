/**
 * Constantes de la sauvegarde de base « Mode classique » (tutoriel officiel 1.7, vendor/official/classic.gil).
 * Toutes ont été relevées dans le fichier (voir tools/inspect.ts).
 */
export const BASE_FILE = 'classic.gil'
/** Entité de niveau (« 关卡实体 »). */
export const LEVEL_ENTITY = 0x41400001
/** Modèle Joueur et ses 9 instances (0x40c00001…0x40c00009). */
export const PLAYER_TEMPLATE = 0x40c00001
/** Modèle Personnage (« 默认模版(角色编辑) ») et son instance. */
export const CHARACTER_TEMPLATE = 0x41000001
/** Entité officielle « 修改玩家能量 » : torche à onglets + graphe, clonée pour les terminaux et le décor. */
export const BASE_TERMINAL = 0x40400001
/** Graphe officiel existant (réutilisé comme emplacement). */
export const BASE_GRAPH = 0x40000003
/** Mode classique : jusqu'à 4 joueurs. */
export const MAX_PLAYERS = 4
/** Factions de la base classique (section 11) : 1 = 玩家阵营, 2 = 造物阵营, 3..5 = 物件阵营1..3. */
export const FACTION = { player: 1, creation: 2 } as const
/** Limite de l'éditeur relevée en validation d'essai : options d'onglets par entité. */
export const MAX_TABS_PER_ENTITY = 10
/** Limite de nœuds par graphe (documentation genshin-ts ; message de l'éditeur « valeur maximum : 3000 »). */
export const MAX_NODES_PER_GRAPH = 3000
/**
 * L'éditeur compte plus de nœuds que les nœuds stockés dans le fichier. Observé en validation d'essai :
 * 3151 pour un graphe de 1459 nœuds stockés (rapport 2,16). Le build applique une marge : 2,3.
 */
export const EDITOR_NODE_FACTOR = 2.3

/** Préfabriqués dynamiques intégrés (identifiants genshin-ts/definitions/prefabs). */
export const PREFAB = {
  torch: 20001219,
  stele: 20001226,
  pillar: 20001268,
  campfire: 20001234,
  signpost: 20001010,
  stoneBall: 20001223,
  bell: 20001260,
  scarecrow: 20001271,
  drum: 20001300,
  analysisTable: 20001847,
  lantern: 20001581,
  hilichurlTarget: 20001671,
  badgeElectro: 20001281,
  badgePyro: 20001282,
  badgeDendro: 20001283,
  badgeCryo: 20001284,
  badgeGeo: 20001285,
  badgeHydro: 20001286,
  badgeAnemo: 20001287,
  stoneCube: 20001276,
  woodenBox: 20001224
} as const
