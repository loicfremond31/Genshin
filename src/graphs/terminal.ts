/**
 * Graphe « DPS — Terminaux » — modules CombatSettings, EnergyManager, CooldownManager,
 * PartyManager, TimerManager (commandes), EnemyManager (configuration), TestHistory (commandes).
 *
 * Monté sur chaque terminal (torche élémentaire à onglets). Événement officiel « 选项卡选中时 »
 * (whenTabIsSelected) : l'entité « sélecteur » est le personnage du joueur qui a choisi l'onglet
 * (cf. graphe officiel « 通过节点图修改角色能量 » qui l'envoie directement au nœud d'énergie).
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import { CMD, DURATIONS, ENEMIES, ENEMY_COUNTS, ENEMY_LEVELS, GRAPH, HUD_INSTANCE_GUIDS, PRESETS, RESIST_SETS } from '../config/config'

const N_DURATIONS = BigInt(DURATIONS.length)
const N_ENEMIES = BigInt(ENEMIES.length)
const N_COUNTS = BigInt(ENEMY_COUNTS.length)
const N_LEVELS = BigInt(ENEMY_LEVELS.length)
const N_RESIST = BigInt(RESIST_SETS.length)
const HUD0 = BigInt(HUD_INSTANCE_GUIDS[0])
const HUD1 = BigInt(HUD_INSTANCE_GUIDS[1])
const HUD2 = BigInt(HUD_INSTANCE_GUIDS[2])
const PE = PRESETS.map((p) => BigInt(p.enemy))
const PC = PRESETS.map((p) => BigInt(p.count))
const PL = PRESETS.map((p) => BigInt(p.level))
const PR = PRESETS.map((p) => BigInt(p.resist))
const P0 = BigInt(PRESETS[0].tab)

/** Énergie maximale demandée : le jeu plafonne à l'énergie requise par le déchaînement. */
const ENERGY_FULL = 1000

function gstsServerToggle(p: entity, name: string) {
  const v = gsts.f.getCustomVariable(p, name).asType('int')
  gsts.f.setCustomVariable(p, name, 1n - v, false)
  return 0n
}

function gstsServerToggleLevel(name: string) {
  const v = gsts.f.getCustomVariable(stage, name).asType('int')
  gsts.f.setCustomVariable(stage, name, 1n - v, false)
  return 0n
}

function gstsServerCmd(c: bigint) {
  gsts.f.setCustomVariable(stage, 'cmd', c, false)
  return 0n
}

/** EnergyManager : énergie de tous les personnages du joueur. */
function gstsServerSetEnergy(p: entity, value: number) {
  const chars = gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)
  for (const c of chars) gsts.f.setCharacterSElementalEnergy(c, value)
  return 0n
}

/** PlayerManager : PV au maximum pour tous les personnages vivants du joueur. */
function gstsServerHealAll(p: entity) {
  const chars = gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)
  for (const c of chars) {
    const a = gsts.f.getCharacterAttribute(c)
    gsts.f.recoverHpDirectly(c, c, a.maxHp, true, 0, 0, list('str', []))
  }
  return 0n
}

function gstsServerResetPlayerStats(p: entity) {
  for (const n of [
    'dmg_total', 'dmg_fenetre', 'dmg_max_coup', 'dmg_phys', 'dmg_pyro', 'dmg_hydro', 'dmg_anemo',
    'dmg_electro', 'dmg_dendro', 'dmg_cryo', 'dmg_geo', 'perso1_dmg', 'perso2_dmg', 'perso3_dmg',
    'perso4_dmg', 'dmg_autres', 'dps_max'
  ]) {
    gsts.f.setCustomVariable(p, n, 0.0, false)
  }
  for (const n of ['nb_coups', 'nb_crit', 'perso1_id', 'perso2_id', 'perso3_id', 'perso4_id']) {
    gsts.f.setCustomVariable(p, n, 0n, false)
  }
  return 0n
}

function gstsServerSetHud(p: entity, visible: bigint) {
  if (visible === 1n) {
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD0, E.UIControlGroupStatus.On)
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD1, E.UIControlGroupStatus.On)
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD2, E.UIControlGroupStatus.On)
  } else {
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD0, E.UIControlGroupStatus.Hidden)
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD1, E.UIControlGroupStatus.Hidden)
    gsts.f.modifyUiControlStatusWithinTheInterfaceLayout(p, HUD2, E.UIControlGroupStatus.Hidden)
  }
  return 0n
}

function gstsServerSetMode(p: entity, mode: bigint) {
  gsts.f.setCustomVariable(p, 'mode', mode, false)
  if (mode === 0n) {
    // réaliste : tout désactivé
    for (const n of ['opt_energie_inf', 'opt_ult_instant', 'opt_immortel', 'opt_regen_pv', 'opt_reanim_auto', 'opt_energie_debut', 'opt_pv_debut'])
      gsts.f.setCustomVariable(p, n, 0n, false)
  } else if (mode === 1n) {
    // rotation : énergie et PV pleins au départ, puis fonctionnement normal
    for (const n of ['opt_energie_inf', 'opt_ult_instant', 'opt_immortel', 'opt_regen_pv', 'opt_reanim_auto'])
      gsts.f.setCustomVariable(p, n, 0n, false)
    gsts.f.setCustomVariable(p, 'opt_energie_debut', 1n, false)
    gsts.f.setCustomVariable(p, 'opt_pv_debut', 1n, false)
  } else if (mode === 2n) {
    // illimité : énergie infinie + déchaînement instantané
    gsts.f.setCustomVariable(p, 'opt_energie_inf', 1n, false)
    gsts.f.setCustomVariable(p, 'opt_ult_instant', 1n, false)
    gsts.f.setCustomVariable(p, 'opt_energie_debut', 1n, false)
    gsts.f.setCustomVariable(p, 'opt_pv_debut', 1n, false)
  }
  return 0n
}

g.server({ id: GRAPH.terminal, name: 'DPS — Terminaux', prefix: false, mode: 'classic' }).on(
  'whenTabIsSelected',
  (evt, f) => {
    const tab = evt.tabId
    const sel = evt.selectorEntity
    let p = sel
    if (f.enumerationsEqual(f.getEntityType(sel), E.EntityType.Character)) {
      p = f.getPlayerEntityToWhichTheCharacterBelongs(sel)
    }

    // ----- modes de test (1..5) et accueil (91, 92)
    if (tab === 1n) gstsServerSetMode(p, 0n)
    else if (tab === 2n) gstsServerSetMode(p, 1n)
    else if (tab === 3n) gstsServerSetMode(p, 2n)
    else if (tab === 4n) f.setCustomVariable(p, 'mode', 3n, false)
    else if (tab === 5n || tab === 92n) {
      gstsServerToggle(p, 'hud_visible')
      gstsServerSetHud(p, f.getCustomVariable(p, 'hud_visible').asType('int'))
    }
    // ----- options personnalisées (11..17) : passent le joueur en mode personnalisé
    else if (tab >= 11n && tab <= 17n) {
      f.setCustomVariable(p, 'mode', 3n, false)
      if (tab === 11n) gstsServerToggle(p, 'opt_energie_inf')
      else if (tab === 12n) gstsServerToggle(p, 'opt_ult_instant')
      else if (tab === 13n) gstsServerToggle(p, 'opt_immortel')
      else if (tab === 14n) gstsServerToggle(p, 'opt_regen_pv')
      else if (tab === 15n) gstsServerToggle(p, 'opt_reanim_auto')
      else if (tab === 16n) gstsServerToggle(p, 'opt_energie_debut')
      else gstsServerToggle(p, 'opt_pv_debut')
    }
    // ----- soins et réinitialisation (21..25, 72)
    else if (tab === 21n) gstsServerHealAll(p)
    else if (tab === 22n) gstsServerSetEnergy(p, ENERGY_FULL)
    else if (tab === 23n) f.reviveActiveCharacter(p)
    else if (tab === 24n || tab === 72n) {
      f.reviveActiveCharacter(p)
      gstsServerHealAll(p)
      gstsServerSetEnergy(p, ENERGY_FULL)
    } else if (tab === 25n) gstsServerSetEnergy(p, 0)
    // ----- chronomètre (31..36)
    else if (tab === 31n) gstsServerCmd(BigInt(CMD.start))
    else if (tab === 32n) gstsServerCmd(BigInt(CMD.stop))
    else if (tab === 33n) gstsServerCmd(BigInt(CMD.restart))
    else if (tab === 34n) gstsServerCmd(BigInt(CMD.resetStats))
    else if (tab === 35n) {
      const d = f.getCustomVariable(stage, 'duree_idx').asType('int')
      f.setCustomVariable(stage, 'duree_idx', (d + 1n) % N_DURATIONS, false)
    } else if (tab === 36n) gstsServerToggleLevel('depart_auto')
    // ----- ennemis (41..49)
    else if (tab === 41n) {
      const e = f.getCustomVariable(stage, 'ennemi_idx').asType('int')
      f.setCustomVariable(stage, 'ennemi_idx', (e + 1n) % N_ENEMIES, false)
    } else if (tab === 42n) {
      const c = f.getCustomVariable(stage, 'nombre_idx').asType('int')
      f.setCustomVariable(stage, 'nombre_idx', (c + 1n) % N_COUNTS, false)
    } else if (tab === 43n) {
      const l = f.getCustomVariable(stage, 'niveau_idx').asType('int')
      f.setCustomVariable(stage, 'niveau_idx', (l + 1n) % N_LEVELS, false)
    } else if (tab === 44n) gstsServerCmd(BigInt(CMD.spawn))
    else if (tab === 45n) gstsServerCmd(BigInt(CMD.despawn))
    else if (tab === 46n) gstsServerToggleLevel('cible_immortelle')
    else if (tab === 47n) gstsServerToggleLevel('ennemi_regen')
    else if (tab === 48n) gstsServerToggleLevel('reapparition_auto')
    else if (tab === 49n) {
      const r = f.getCustomVariable(stage, 'resist_idx').asType('int')
      f.setCustomVariable(stage, 'resist_idx', (r + 1n) % N_RESIST, false)
    }
    // ----- préréglages (51..57)
    else if (tab >= 51n && tab <= 57n) {
      const i = tab - P0
      f.setCustomVariable(stage, 'ennemi_idx', list('int', PE)[idx(i)], false)
      f.setCustomVariable(stage, 'nombre_idx', list('int', PC)[idx(i)], false)
      f.setCustomVariable(stage, 'niveau_idx', list('int', PL)[idx(i)], false)
      f.setCustomVariable(stage, 'resist_idx', list('int', PR)[idx(i)], false)
      f.setCustomVariable(stage, 'cible_immortelle', 1n, false)
      gstsServerCmd(BigInt(CMD.spawn))
    }
    // ----- résultats (61..64)
    else if (tab === 61n) gstsServerCmd(BigInt(CMD.showLast))
    else if (tab === 62n) gstsServerCmd(BigInt(CMD.showPrev))
    else if (tab === 63n) gstsServerCmd(BigInt(CMD.compare))
    else if (tab === 64n) gstsServerCmd(BigInt(CMD.clearHistory))
    // ----- composition d'équipe (71)
    else if (tab === 71n) gstsServerResetPlayerStats(p)
    else if (tab === 91n) f.printString('DPS Arena Duo : approchez-vous d’un terminal et choisissez un onglet (touche F).')
  }
)
