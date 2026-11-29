/**
 * Graphe « DPS — Ennemi » — DamageTracker côté cible. Monté sur chaque préfabriqué de monstre
 * « à mesure complète ». Événement officiel « 受到攻击时 » (whenAttacked) : dégâts réels après
 * défense, résistances et réactions, calculés par le jeu. Il compte aussi les dégâts des invocations,
 * rattachées à leur propriétaire.
 *
 * Il ne compte que si la variable de niveau « source » vaut 0. Le graphe « Personnage » ne compte que
 * si elle vaut 1 : chaque coup est donc compté une seule fois.
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import { GRAPH } from '../config'
import { gstsServerRecordHit, gstsServerRunning } from '../../../framework/combat/damage'

g.server({ id: GRAPH.enemy, name: 'DPS — Ennemi', prefix: false, mode: 'classic' }).on('whenAttacked', (evt, f) => {
  const dmg = evt.damage
  const me = evt.eventSourceEntity
  // cible immortelle : soin immédiat de la totalité des dégâts reçus
  if (f.getCustomVariable(stage, 'cible_immortelle').asType('int') === 1n) {
    f.recoverHpDirectly(me, me, dmg, true, 0, 0, list('str', []))
  }
  if (f.getCustomVariable(stage, 'source').asType('int') !== 0n) return
  if (!gstsServerRunning(dmg)) return

  // personnage responsable : l'attaquant, ou le propriétaire d'une invocation
  let who = evt.attackerEntity
  if (!f.enumerationsEqual(f.getEntityType(who), E.EntityType.Character)) who = f.getOwnerEntity(evt.attackerEntity)
  const kind = f.getEntityType(who)
  if (f.enumerationsEqual(kind, E.EntityType.Character)) {
    gstsServerRecordHit(f.getPlayerEntityToWhichTheCharacterBelongs(who), f.checkClassicModeCharacterId(who), dmg, evt.elementalType)
  } else if (f.enumerationsEqual(kind, E.EntityType.Player)) {
    gstsServerRecordHit(who, 0n, dmg, evt.elementalType)
  }
})
