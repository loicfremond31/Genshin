/**
 * Graphe « DPS — Joueurs » (entité de niveau) : options continues de chaque joueur (énergie infinie,
 * déchaînement rechargé, immortalité, régénération, réanimation) et DPS instantané / maximal.
 */
import { g } from 'genshin-ts/runtime/core'

import { GRAPH, INSTANT_WINDOW, TICK_MS } from '../config'

const ENERGY_FULL = 1000
const WIN = BigInt(INSTANT_WINDOW)
const INST_MUL = 1000 / TICK_MS / INSTANT_WINDOW

function gstsServerOpt(p: entity, name: string) {
  const v = gsts.f.getCustomVariable(p, name).asType('int') === 1n
  return v
}

function gstsServerHealBelow(p: entity, ratio: number, belowRatio: number) {
  for (const c of gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)) {
    const a = gsts.f.getCharacterAttribute(c)
    if (a.currentHp > 0 && a.currentHp < a.maxHp * belowRatio) {
      gsts.f.recoverHpDirectly(c, c, a.maxHp * ratio, true, 0, 0, list('str', []))
    }
  }
  return 0n
}

function gstsServerPlayers(sample: boolean) {
  const running = gsts.f.getCustomVariable(stage, 'etat').asType('int') === 2n
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) {
    if (gstsServerOpt(p, 'opt_energie_inf') || gstsServerOpt(p, 'opt_ult_instant')) {
      for (const c of gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)) gsts.f.setCharacterSElementalEnergy(c, ENERGY_FULL)
    }
    if (gstsServerOpt(p, 'opt_reanim_auto')) {
      if (gsts.f.getCharacterAttribute(gsts.f.getActiveCharacterOfSpecifiedPlayer(p)).currentHp <= 0) gsts.f.reviveActiveCharacter(p)
    }
    if (gstsServerOpt(p, 'opt_immortel')) gstsServerHealBelow(p, 1.0, 0.6)
    if (gstsServerOpt(p, 'opt_regen_pv')) gstsServerHealBelow(p, 0.01, 1.0)
    if (sample) {
      const inst = gsts.f.getCustomVariable(p, 'dmg_fenetre').asType('float') * INST_MUL
      gsts.f.setCustomVariable(p, 'dmg_fenetre', 0.0, false)
      gsts.f.setCustomVariable(p, 'dps_inst', inst, false)
      if (running && inst > gsts.f.getCustomVariable(p, 'dps_max').asType('float')) gsts.f.setCustomVariable(p, 'dps_max', inst, false)
    }
  }
  return 0n
}

g.server({ id: GRAPH.players, name: 'DPS — Joueurs', prefix: false, mode: 'classic', variables: { tick: 0n } }).on(
  'whenEntityIsCreated',
  (_evt, f) => {
    setInterval(() => {
      const tick = f.get('tick') + 1n
      f.set('tick', tick)
      gstsServerPlayers(tick % WIN === 0n)
    }, TICK_MS)
  }
)
