/** Graphe principal (entité de niveau) : Game Manager minimal — attente, compte à rebours, partie, fin. */
import { g } from 'genshin-ts/runtime/core'

import { COUNTDOWN_S, GRAPH, ROUND_S, STATE, TICK_MS } from '../config'

const CD_MS = BigInt(COUNTDOWN_S * 1000)
const ROUND_MS = BigInt(ROUND_S * 1000)
const TICK = BigInt(TICK_MS)
const S_COUNTDOWN = BigInt(STATE.countdown)
const S_RUNNING = BigInt(STATE.running)
const S_FINISHED = BigInt(STATE.finished)

function gstsServerTick() {
  const cmd = gsts.f.getCustomVariable(stage, 'cmd').asType('int')
  if (cmd === 1n) {
    gsts.f.setCustomVariable(stage, 'cmd', 0n, false)
    gsts.f.setCustomVariable(stage, 'etat', S_COUNTDOWN, false)
    gsts.f.setCustomVariable(stage, 'temps_ms', 0n, false)
  }
  const etat = gsts.f.getCustomVariable(stage, 'etat').asType('int')
  const t = gsts.f.getCustomVariable(stage, 'temps_ms').asType('int') + TICK
  if (etat === S_COUNTDOWN) {
    gsts.f.setCustomVariable(stage, 'temps_ms', t, false)
    if (t >= CD_MS) {
      gsts.f.setCustomVariable(stage, 'etat', S_RUNNING, false)
      gsts.f.setCustomVariable(stage, 'temps_ms', 0n, false)
    }
  } else if (etat === S_RUNNING) {
    gsts.f.setCustomVariable(stage, 'temps_ms', t, false)
    if (t >= ROUND_MS) gsts.f.setCustomVariable(stage, 'etat', S_FINISHED, false)
  }
  return 0n
}

g.server({ id: GRAPH.main, name: '__NAME_EN__ — Principal', prefix: false, mode: 'classic' }).on('whenEntityIsCreated', (_evt, f) => {
  f.printString('__NAME_FR__ : prêt.')
  setInterval(() => {
    gstsServerTick()
  }, TICK_MS)
})
