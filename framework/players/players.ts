/**
 * Player Manager (côté niveau) : déclare les variables personnelles sur le modèle Joueur et
 * ses 9 instances, les variables globales sur l'entité de niveau, et y monte le graphe Arène.
 *
 * Schéma repris de la sauvegarde officielle « 制作我的第一个奇域组件 - 文本框 » où le modèle
 * Joueur déclare la variable « 积分值 » affichée par une zone de texte via {1:ps.积分值}.
 */
import { CHARACTER_TEMPLATE, LEVEL_ENTITY, PLAYER_TEMPLATE } from '../core/base.ts'
import { first, getInt, setField, sub } from '../core/protowire.ts'
import { Gil, graphMountPayload, reqComp, varsPayload } from '../core/gil.ts'
import type { VarDef } from '../core/types.ts'

export function playerInstances(gil: Gil): number[] {
  return gil
    .entities()
    .filter((e) => {
      const t = first(e, 2)
      return t?.wt === 2 && getInt(sub(t), 1) === PLAYER_TEMPLATE
    })
    .map((e) => getInt(e, 1)!)
}

export function declarePlayerVars(gil: Gil, vars: VarDef[]): number {
  setField(reqComp(gil.template(PLAYER_TEMPLATE), 8, 1), varsPayload(vars))
  const inst = playerInstances(gil)
  for (const g of inst) setField(reqComp(gil.entity(g), 7, 1), varsPayload(vars))
  return inst.length
}

export function setupLevelEntity(gil: Gil, vars: VarDef[], graph: number | number[]): void {
  const lvl = gil.entity(LEVEL_ENTITY)
  setField(reqComp(lvl, 7, 1), varsPayload(vars))
  setField(reqComp(lvl, 6, 3), graphMountPayload(Array.isArray(graph) ? graph : [graph]))
}

/**
 * Graphe « Personnage » monté sur le modèle Personnage (« 默认模版(角色编辑) ») et son instance.
 * Expérimental : ce modèle a un composant de graphe (type 3) vide dans la sauvegarde classique officielle,
 * de même forme que celui du modèle Joueur, qui porte un graphe dans la sauvegarde officielle « 文本框 ».
 * Il sert à mesurer les coups portés aux créatures intégrées, qui ne peuvent pas porter notre graphe.
 */
export function mountCharacterGraph(gil: Gil, graph: number): void {
  setField(reqComp(gil.template(CHARACTER_TEMPLATE), 7, 3), graphMountPayload([graph]))
  setField(reqComp(gil.entity(CHARACTER_TEMPLATE), 6, 3), graphMountPayload([graph]))
}
