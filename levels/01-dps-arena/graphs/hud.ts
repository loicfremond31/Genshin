/**
 * Graphe « DPS — HUD » (édition Ultimate uniquement, artisan ≥ 3) : calcule les valeurs entières affichées
 * par les zones de texte. Séparé du graphe Arène pour rester sous la limite de nœuds de l'éditeur, et omis
 * en édition Lite (le HUD texte n'y est pas affiché).
 */
import { g } from 'genshin-ts/runtime/core'

import { DURATIONS, ENEMY_COUNTS, ENEMY_LEVELS, GRAPH } from '../config'

const DUR = DURATIONS.map((d) => BigInt(d))
const COUNTS = ENEMY_COUNTS.map((c) => BigInt(c))
const LEVELS = ENEMY_LEVELS.map((l) => BigInt(l))

function gstsServerLvl(name: string) {
  const v = gsts.f.getCustomVariable(stage, name).asType('int')
  return v
}

function gstsServerPF(p: entity, name: string) {
  const v = gsts.f.getCustomVariable(p, name).asType('float')
  return v
}

function gstsServerHud() {
  const t = Math.max(float(gstsServerLvl('temps_ms')) / 1000.0, 0.001)
  let total = 0.0
  let d1 = 0.0
  let d2 = 0.0
  let d3 = 0.0
  let d4 = 0.0
  let np = 0n
  const players = gsts.f.getListOfPlayerEntitiesOnTheField()
  for (const p of players) {
    const d = gstsServerPF(p, 'dmg_total')
    total += d
    np += 1n
    const pn = gsts.f.getPlayerIdByPlayerGuid(gsts.f.queryGuidByEntity(p))
    if (pn === 1n) d1 = d
    else if (pn === 2n) d2 = d
    else if (pn === 3n) d3 = d
    else if (pn === 4n) d4 = d
  }
  const tot = Math.max(total, 0.001)
  const cmpA = gsts.f.getCustomVariable(stage, 'cmp_a').asType('float')
  const cmpB = gsts.f.getCustomVariable(stage, 'cmp_b').asType('float')
  let ecart = 0n
  if (cmpA > 0 && cmpB > 0) ecart = Math.round(((cmpB - cmpA) / cmpA) * 100)
  for (const p of players) {
    const d = gstsServerPF(p, 'dmg_total')
    gsts.f.setCustomVariable(p, 'hud_dps', Math.round(d / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_inst', Math.round(gstsServerPF(p, 'dps_inst')), false)
    gsts.f.setCustomVariable(p, 'hud_total', Math.round(d), false)
    gsts.f.setCustomVariable(p, 'hud_max_coup', Math.round(gstsServerPF(p, 'dmg_max_coup')), false)
    gsts.f.setCustomVariable(p, 'hud_dps_max', Math.round(gstsServerPF(p, 'dps_max')), false)
    gsts.f.setCustomVariable(p, 'hud_coups', gsts.f.getCustomVariable(p, 'nb_coups').asType('int'), false)
    gsts.f.setCustomVariable(p, 'hud_part', Math.round((d / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_chrono', gstsServerLvl('chrono_s'), false)
    gsts.f.setCustomVariable(p, 'hud_etat', gstsServerLvl('etat'), false)
    gsts.f.setCustomVariable(p, 'hud_dps_duo', Math.round(total / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j1', Math.round(d1 / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j2', Math.round(d2 / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j3', Math.round(d3 / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j4', Math.round(d4 / t), false)
    gsts.f.setCustomVariable(p, 'hud_part_j1', Math.round((d1 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_part_j2', Math.round((d2 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_part_j3', Math.round((d3 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_part_j4', Math.round((d4 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_nb_joueurs', np, false)
    gsts.f.setCustomVariable(p, 'hud_total_duo', Math.round(total), false)
    gsts.f.setCustomVariable(p, 'hud_record', Math.round(gsts.f.getCustomVariable(stage, 'record').asType('float')), false)
    gsts.f.setCustomVariable(p, 'hud_test_no', gstsServerLvl('test_no'), false)
    gsts.f.setCustomVariable(p, 'hud_cfg_duree', list('int', DUR)[idx(gstsServerLvl('duree_idx'))], false)
    gsts.f.setCustomVariable(p, 'hud_cfg_ennemi', gstsServerLvl('ennemi_idx') + 1n, false)
    gsts.f.setCustomVariable(p, 'hud_cfg_nombre', list('int', COUNTS)[idx(gstsServerLvl('nombre_idx'))], false)
    gsts.f.setCustomVariable(p, 'hud_cfg_niveau', list('int', LEVELS)[idx(gstsServerLvl('niveau_idx'))], false)
    gsts.f.setCustomVariable(p, 'hud_cfg_boss', gstsServerLvl('boss'), false)
    gsts.f.setCustomVariable(p, 'hud_cfg_suivi', 1n - gstsServerLvl('source'), false)
    gsts.f.setCustomVariable(p, 'hud_cmp_a', Math.round(cmpA), false)
    gsts.f.setCustomVariable(p, 'hud_cmp_b', Math.round(cmpB), false)
    gsts.f.setCustomVariable(p, 'hud_cmp_ecart', ecart, false)
  }
  return 0n
}

g.server({ id: GRAPH.hud, name: 'DPS — HUD', prefix: false, mode: 'classic' }).on('whenEntityIsCreated', (_evt, f) => {
  setInterval(() => {
    gstsServerHud()
  }, 500)
})
