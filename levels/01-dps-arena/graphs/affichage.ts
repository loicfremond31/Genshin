/**
 * Graphe « DPS — Affichage » (entité de niveau) : montre les nombres en **chiffres de dégâts du jeu** au-dessus
 * du tableau des scores (une stèle fixe placée dans la scène, avec une réserve de PV énorme). Ces chiffres ne
 * sont pas du texte personnalisé : ils restent visibles au niveau d'artisan 2.
 *   - pendant un test : DPS moyen de l'équipe chaque seconde ;
 *   - variable de niveau « affichage » 1..6 : séquence de fin (DPS équipe, J1..J4, dégâts totaux) ;
 *   - « affichage » 11..14 : diagnostic (100 + état, 1000 + secondes, coups + 1, dégâts + 1).
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import { GRAPH, SCOREBOARD } from '../config'

const BOARD = SCOREBOARD.entity

function gstsServerPopup(value: number, crit: boolean) {
  const b = gsts.f.queryEntityByGuid(guid(BOARD))
  if (value >= 1 && gsts.f.queryIfEntityIsOnTheField(b)) {
    if (crit) gsts.f.hpLoss(b, value, false, false, false, E.DamagePopUpType.CritHitPopUp)
    else gsts.f.hpLoss(b, value, false, false, false, E.DamagePopUpType.NormalPopUp)
    gsts.f.recoverHpDirectly(b, b, value, true, 0, 0, list('str', []))
  }
  return 0n
}

function gstsServerFin(name: string) {
  const v = gsts.f.getCustomVariable(stage, name).asType('float')
  return v
}

function gstsServerShow() {
  const pas = gsts.f.getCustomVariable(stage, 'affichage').asType('int')
  const etat = gsts.f.getCustomVariable(stage, 'etat').asType('int')
  const tms = gsts.f.getCustomVariable(stage, 'temps_ms').asType('int')
  let total = 0.0
  let coups = 0n
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) {
    total += gsts.f.getCustomVariable(p, 'dmg_total').asType('float')
    coups += gsts.f.getCustomVariable(p, 'nb_coups').asType('int')
  }
  if (pas >= 11n) {
    if (pas === 11n) gstsServerPopup(float(etat + 100n), false)
    else if (pas === 12n) gstsServerPopup(float(tms / 1000n + 1000n), false)
    else if (pas === 13n) gstsServerPopup(float(coups + 1n), false)
    else if (pas === 14n) gstsServerPopup(total + 1, true)
  } else if (pas > 0n) {
    if (pas === 1n) gstsServerPopup(gstsServerFin('fin_duo'), true)
    else if (pas === 2n) gstsServerPopup(gstsServerFin('fin_j1'), false)
    else if (pas === 3n) gstsServerPopup(gstsServerFin('fin_j2'), false)
    else if (pas === 4n) gstsServerPopup(gstsServerFin('fin_j3'), false)
    else if (pas === 5n) gstsServerPopup(gstsServerFin('fin_j4'), false)
    else if (pas === 6n) gstsServerPopup(gstsServerFin('fin_total'), true)
  } else if (etat === 2n) {
    gstsServerPopup(total / Math.max(float(tms) / 1000.0, 0.001), false)
  }
  // avance de la séquence (fin à 6, diagnostic à 14)
  if (pas === 6n || pas === 14n) gsts.f.setCustomVariable(stage, 'affichage', 0n, false)
  else if (pas > 0n) gsts.f.setCustomVariable(stage, 'affichage', pas + 1n, false)
  return 0n
}

g.server({ id: GRAPH.display, name: 'DPS — Affichage', prefix: false, mode: 'classic' }).on('whenEntityIsCreated', (_evt, f) => {
  setInterval(() => {
    gstsServerShow()
  }, 1000)
})
