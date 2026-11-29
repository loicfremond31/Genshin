/**
 * Graphe « DPS — Ennemi » — modules DamageTracker + ReactionTracker (+ part d'EnemyManager).
 * Monté sur chaque préfabriqué d'ennemi. Événement officiel « 受到攻击时 » (whenAttacked) :
 * dégâts réels après défense/résistance/réactions, calculés par le jeu lui-même.
 *
 * Chaque coup n'est compté qu'une fois : un seul graphe reçoit l'événement (celui de la cible
 * touchée) et il n'existe aucun autre point de comptage.
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import { GRAPH } from '../config/config'

/** Personnage responsable : l'attaquant lui-même, ou le propriétaire d'une invocation. */
function gstsServerResolveCharacter(attacker: entity) {
  let who = attacker
  if (!gsts.f.enumerationsEqual(gsts.f.getEntityType(who), E.EntityType.Character)) {
    who = gsts.f.getOwnerEntity(attacker)
  }
  return who
}

function gstsServerAddFloat(target: entity, name: string, value: number) {
  const prev = gsts.f.getCustomVariable(target, name).asType('float')
  gsts.f.setCustomVariable(target, name, prev + value, false)
  return 0n
}

g.server({ id: GRAPH.enemy, name: 'DPS — Ennemi', prefix: false, mode: 'classic' }).on(
  'whenAttacked',
  (evt, f) => {
    const dmg = evt.damage
    const me = evt.eventSourceEntity

    // ---- cible immortelle : soin immédiat de la totalité des dégâts reçus
    if (f.getCustomVariable(stage, 'cible_immortelle').asType('int') === 1n) {
      f.recoverHpDirectly(me, me, dmg, true, 0, 0, list('str', []))
    }

    // ---- démarrage automatique au premier coup
    let etat = f.getCustomVariable(stage, 'etat').asType('int')
    if (etat === 4n && dmg > 0) {
      f.setCustomVariable(stage, 'etat', 2n, false)
      f.setCustomVariable(stage, 'temps_ms', 0n, false)
      etat = 2n
    }
    if (etat !== 2n || dmg <= 0) return

    // ---- attribution au joueur (et au personnage)
    const who = gstsServerResolveCharacter(evt.attackerEntity)
    const kind = f.getEntityType(who)
    let p = entity(0)
    let cid = 0n
    let found = false
    if (f.enumerationsEqual(kind, E.EntityType.Character)) {
      p = f.getPlayerEntityToWhichTheCharacterBelongs(who)
      cid = f.checkClassicModeCharacterId(who)
      found = true
    } else if (f.enumerationsEqual(kind, E.EntityType.Player)) {
      p = who
      found = true
    }
    if (!found) return

    gstsServerAddFloat(p, 'dmg_total', dmg)
    gstsServerAddFloat(p, 'dmg_fenetre', dmg)
    f.setCustomVariable(p, 'nb_coups', f.getCustomVariable(p, 'nb_coups').asType('int') + 1n, false)
    if (dmg > f.getCustomVariable(p, 'dmg_max_coup').asType('float')) {
      f.setCustomVariable(p, 'dmg_max_coup', dmg, false)
    }
    // ---- ventilation par élément
    const el = evt.elementalType
    if (f.enumerationsEqual(el, E.ElementalType.Pyro)) gstsServerAddFloat(p, 'dmg_pyro', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Hydro)) gstsServerAddFloat(p, 'dmg_hydro', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Anemo)) gstsServerAddFloat(p, 'dmg_anemo', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Electro)) gstsServerAddFloat(p, 'dmg_electro', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Dendro)) gstsServerAddFloat(p, 'dmg_dendro', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Cryo)) gstsServerAddFloat(p, 'dmg_cryo', dmg)
    else if (f.enumerationsEqual(el, E.ElementalType.Geo)) gstsServerAddFloat(p, 'dmg_geo', dmg)
    else gstsServerAddFloat(p, 'dmg_phys', dmg)

    // ---- ventilation par personnage (4 emplacements, attribués au premier coup de chaque personnage)
    if (cid === 0n) {
      gstsServerAddFloat(p, 'dmg_autres', dmg)
      return
    }
    const s1 = f.getCustomVariable(p, 'perso1_id').asType('int')
    const s2 = f.getCustomVariable(p, 'perso2_id').asType('int')
    const s3 = f.getCustomVariable(p, 'perso3_id').asType('int')
    const s4 = f.getCustomVariable(p, 'perso4_id').asType('int')
    if (s1 === cid || s1 === 0n) {
      f.setCustomVariable(p, 'perso1_id', cid, false)
      gstsServerAddFloat(p, 'perso1_dmg', dmg)
    } else if (s2 === cid || s2 === 0n) {
      f.setCustomVariable(p, 'perso2_id', cid, false)
      gstsServerAddFloat(p, 'perso2_dmg', dmg)
    } else if (s3 === cid || s3 === 0n) {
      f.setCustomVariable(p, 'perso3_id', cid, false)
      gstsServerAddFloat(p, 'perso3_dmg', dmg)
    } else if (s4 === cid || s4 === 0n) {
      f.setCustomVariable(p, 'perso4_id', cid, false)
      gstsServerAddFloat(p, 'perso4_dmg', dmg)
    } else {
      gstsServerAddFloat(p, 'dmg_autres', dmg)
    }
  }
)
