/**
 * Matrice de compatibilité « niveau d'artisan » (奇匠等级).
 *
 * Chaque entrée indique le niveau minimal connu et sa source. `null` = aucune restriction documentée ;
 * `undefined` dans `minLevel` n'existe pas : une restriction inconnue est marquée `status: 'inconnu'`.
 * Ne jamais ajouter une valeur sans source.
 */
export type FeatureStatus = 'confirmé' | 'inconnu' | 'aucune restriction connue'

export interface Feature {
  id: string
  label: string
  /** niveau minimal (null = pas de restriction connue) */
  minLevel: number | null
  status: FeatureStatus
  source: string
  /** remplacement utilisé par le framework quand la fonction est indisponible */
  fallback?: string
}

export const FEATURES: Feature[] = [
  {
    id: 'customText',
    label: 'Affichage des textes personnalisés (onglets, plaques de nom, zones de texte, noms d’objets)',
    minLevel: 3,
    status: 'confirmé',
    source:
      'Tutoriels officiels (43 mentions « 达到特定奇匠等级后解锁【自定义文本外显】 », 2 mentions « Lv.3 ») ; FAQ communautaire miyoushe : « 奇匠等级不到3级是不显示自己的文本的 »',
    fallback: 'objets repères distincts + guide imprimable ; chiffres de dégâts du jeu pour les nombres'
  },
  {
    id: 'customUi',
    label: 'Interfaces personnalisées avec texte (HUD)',
    minLevel: 3,
    status: 'confirmé',
    source: 'découle de customText (le texte des zones de texte est du texte personnalisé)',
    fallback: 'chiffres de dégâts (损失生命 + saut de chiffre) sur une créature « tableau des scores »'
  },
  {
    id: 'persistentSave',
    label: 'Sauvegarde dans le niveau (局内存档) : records et données persistantes',
    minLevel: 4,
    status: 'confirmé',
    source: 'FAQ communautaire miyoushe : « 您需要达到奇匠等级4解锁局内存档 »',
    fallback: 'données conservées pour la session seulement (variables de graphe)'
  },
  {
    id: 'persistentLeaderboard',
    label: 'Classements persistants',
    minLevel: null,
    status: 'inconnu',
    source: 'aucune source trouvée ; probablement lié à la publication et à la sauvegarde',
    fallback: 'classement de la partie en cours'
  },
  {
    id: 'achievements',
    label: 'Succès',
    minLevel: null,
    status: 'inconnu',
    source: 'nœuds de succès présents (genshin-ts) ; restriction non documentée',
    fallback: 'non utilisé'
  },
  {
    id: 'rankSystem',
    label: 'Systèmes de rang (rank score)',
    minLevel: null,
    status: 'inconnu',
    source: 'nœuds présents (genshin-ts) ; restriction non documentée',
    fallback: 'non utilisé'
  },
  { id: 'nodeGraphs', label: 'Graphes de nœuds serveur', minLevel: null, status: 'aucune restriction connue', source: 'utilisés dans les tutoriels de base' },
  { id: 'customVariables', label: 'Variables personnalisées', minLevel: null, status: 'aucune restriction connue', source: 'tutoriel 3.1' },
  { id: 'entities', label: 'Entités, préfabriqués, créatures', minLevel: null, status: 'aucune restriction connue', source: 'tutoriels 2.x/3.x' },
  { id: 'characters', label: 'Personnages de Teyvat (mode classique)', minLevel: null, status: 'aucune restriction connue', source: 'tutoriel 1.7' },
  {
    id: 'combatStats',
    label: 'Statistiques de combat (événements 受到攻击时 / 攻击命中时)',
    minLevel: null,
    status: 'aucune restriction connue',
    source: 'documentation des nœuds d’événement'
  },
  {
    id: 'incentiveProgram',
    label: 'Programme d’incitation des créateurs',
    minLevel: 2,
    status: 'confirmé',
    source: 'tutoriel officiel « 创作者中心入驻指引 »'
  }
]

export function isAvailable(id: string, artisanLevel: number): boolean {
  const f = FEATURES.find((x) => x.id === id)
  if (!f) throw new Error(`fonctionnalité inconnue : ${id}`)
  // prudence : une restriction non documentée est considérée comme indisponible (on utilise le remplacement)
  if (f.status === 'inconnu') return false
  return f.minLevel === null || artisanLevel >= f.minLevel
}

export interface Capabilities {
  artisanLevel: number
  customText: boolean
  customUi: boolean
  persistentSave: boolean
  /** « Lite » si une fonction importante du niveau est remplacée */
  edition: 'Lite' | 'Ultimate'
}

export function capabilities(artisanLevel: number): Capabilities {
  const customText = isAvailable('customText', artisanLevel)
  const customUi = isAvailable('customUi', artisanLevel)
  const persistentSave = isAvailable('persistentSave', artisanLevel)
  return { artisanLevel, customText, customUi, persistentSave, edition: customText && customUi ? 'Ultimate' : 'Lite' }
}
