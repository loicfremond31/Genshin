/** Graphe des terminaux : les onglets transmettent des commandes au graphe principal. */
import { g } from 'genshin-ts/runtime/core'

import { GRAPH } from '../config'

g.server({ id: GRAPH.terminal, name: '__NAME_EN__ — Terminaux', prefix: false, mode: 'classic' }).on('whenTabIsSelected', (evt, f) => {
  if (evt.tabId === 1n || evt.tabId === 2n) f.setCustomVariable(stage, 'cmd', 1n, false)
})
