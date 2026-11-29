/**
 * Graphe « DPS — Personnage » — DamageTracker côté attaquant (EXPÉRIMENTAL).
 * Monté sur le modèle Personnage. Sert aux créatures du catalogue intégré (boss, élites…), créées avec
 * leur identifiant de jeu, qui ne portent pas le graphe « Ennemi ». Événement officiel « 攻击命中时 »
 * (whenAttackHits) : coups portés par le personnage lui-même. Les invocations ne sont pas vues ici.
 *
 * Il ne compte que si la variable de niveau « source » vaut 1.
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import { GRAPH } from '../config'
import { gstsServerRecordHit, gstsServerRunning } from '../../../framework/combat/damage'

g.server({ id: GRAPH.character, name: 'DPS — Personnage', prefix: false, mode: 'classic' }).on('whenAttackHits', (evt, f) => {
  if (f.getCustomVariable(stage, 'source').asType('int') !== 1n) return
  const target = evt.hitTargetEntity
  if (!f.enumerationsEqual(f.getEntityType(target), E.EntityType.Creation)) return
  const dmg = evt.damage
  if (f.getCustomVariable(stage, 'cible_immortelle').asType('int') === 1n) {
    f.recoverHpDirectly(target, target, dmg, true, 0, 0, list('str', []))
  }
  if (!gstsServerRunning(dmg)) return
  const me = evt.eventSourceEntity
  if (!f.enumerationsEqual(f.getEntityType(me), E.EntityType.Character)) return
  gstsServerRecordHit(f.getPlayerEntityToWhichTheCharacterBelongs(me), f.checkClassicModeCharacterId(me), dmg, evt.elementalType)
})
