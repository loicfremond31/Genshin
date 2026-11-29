/** Graphe du terminal « Survie » : choix de difficulté, abandon, résultats, option de soins. */
import { g } from 'genshin-ts/runtime/core'

import { CMD, GRAPH } from '../config'

const C_START = BigInt(CMD.start)
const C_ABANDON = BigInt(CMD.abandon)
const C_REPLAY = BigInt(CMD.replay)

g.server({ id: GRAPH.terminal, name: 'Survie — Terminal', prefix: false, mode: 'classic' }).on('whenTabIsSelected', (evt, f) => {
  const tab = evt.tabId
  if (tab >= 1n && tab <= 4n) {
    f.setCustomVariable(stage, 'difficulte', tab - 1n, false)
    f.setCustomVariable(stage, 'cmd', C_START, false)
  } else if (tab === 5n) f.setCustomVariable(stage, 'cmd', C_ABANDON, false)
  else if (tab === 6n) f.setCustomVariable(stage, 'cmd', C_REPLAY, false)
  else if (tab === 7n) {
    const v = f.getCustomVariable(stage, 'soins_entre_vagues').asType('int')
    f.setCustomVariable(stage, 'soins_entre_vagues', 1n - v, false)
  }
})
