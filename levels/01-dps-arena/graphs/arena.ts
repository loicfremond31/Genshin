/**
 * Graphe « DPS — Arène » — modules TimerManager, DPSCalculator, MultiplayerManager, TestHistory,
 * EnemyManager (apparition), EnergyManager / PlayerManager (options continues), UserInterface (valeurs).
 *
 * Monté sur l'entité de niveau. Une seule horloge (intervalle de TICK_MS) côté serveur : le
 * chronomètre est donc identique pour les deux joueurs. Les joueurs sont identifiés par leur
 * numéro (1 = J1, 2 = J2 ; les joueurs 3-4 éventuels comptent dans le total collectif).
 */
import * as E from 'genshin-ts/definitions/enum'
import { g } from 'genshin-ts/runtime/core'

import {
  ARENA,
  CMD,
  COUNTDOWN_S,
  DURATIONS,
  ENEMY_COUNTS,
  ENEMY_LEVELS,
  BUILTIN,
  enemyPrefabGuid,
  MAX_PLAYERS,
  SCOREBOARD,
  GRAPH,
  HISTORY_SIZE,
  INSTANT_WINDOW,
  RESIST_SETS,
  ENEMIES,
  TICK_MS
} from '../config'

// ------------------------------------------------------------------ pré-calculs (compilation)
const DUR = DURATIONS.map((d) => BigInt(d))
const COUNTS = ENEMY_COUNTS.map((c) => BigInt(c))
const LEVELS = ENEMY_LEVELS.map((l) => BigInt(l))
const N_RESIST = BigInt(RESIST_SETS.length)
/** Liste unique des identifiants à créer : préfabriqués à mesure complète (monstre × boss × résistance),
 *  puis catalogue intégré. */
const PREFABS: number[] = []
for (let e = 0; e < ENEMIES.length; e++)
  for (const b of [false, true]) for (let r = 0; r < RESIST_SETS.length; r++) PREFABS.push(enemyPrefabGuid(e, b, r))
const N_TRACKED_PREFABS = BigInt(PREFABS.length)
for (const c of BUILTIN) PREFABS.push(c.id)
const N_TRACKED = BigInt(ENEMIES.length)

/** Positions d'apparition : un cercle autour du centre de combat pour chaque effectif (1/2/3/5/10). */
const SPAWN_POS: [number, number, number][] = []
const SPAWN_OFFSET: bigint[] = []
for (const n of ENEMY_COUNTS) {
  SPAWN_OFFSET.push(BigInt(SPAWN_POS.length))
  for (let i = 0; i < n; i++) {
    const r = n === 1 ? 0 : ARENA.spawnRingRadius
    const a = (i / n) * Math.PI * 2
    SPAWN_POS.push([
      +(ARENA.combatCenter[0] + Math.cos(a) * r).toFixed(2),
      0.5,
      +(ARENA.combatCenter[2] + Math.sin(a) * r).toFixed(2)
    ])
  }
}
const SPAWN_X = SPAWN_POS.map((p) => p[0])
const SPAWN_Z = SPAWN_POS.map((p) => p[2])
const TICKS_PER_S = 1000 / TICK_MS
const ENERGY_FULL = 1000
const SB_PREFAB = SCOREBOARD.guid
const SB_PREFAB_ALT = SCOREBOARD.guidAlt
const SB_X = SCOREBOARD.pos[0]
const SB_Y = SCOREBOARD.pos[1]
const SB_Z = SCOREBOARD.pos[2]
const SB_LEVEL = BigInt(SCOREBOARD.level)
const CD_MS = BigInt(COUNTDOWN_S * 1000)
const TICK = BigInt(TICK_MS)
const WIN = BigInt(INSTANT_WINDOW)
const INST_MUL = TICKS_PER_S / INSTANT_WINDOW
const HIST = BigInt(HISTORY_SIZE)
const HIST_TEAM = BigInt(HISTORY_SIZE * MAX_PLAYERS * 4)
const C = {
  start: BigInt(CMD.start),
  stop: BigInt(CMD.stop),
  restart: BigInt(CMD.restart),
  resetStats: BigInt(CMD.resetStats),
  spawn: BigInt(CMD.spawn),
  despawn: BigInt(CMD.despawn),
  showLast: BigInt(CMD.showLast),
  showPrev: BigInt(CMD.showPrev),
  compare: BigInt(CMD.compare),
  clearHistory: BigInt(CMD.clearHistory),
  replayScores: BigInt(CMD.replayScores),
  diagnostic: BigInt(CMD.diagnostic)
}

// ------------------------------------------------------------------ helpers serveur
function gstsServerLvlInt(name: string) {
  const v = gsts.f.getCustomVariable(stage, name).asType('int')
  return v
}

function gstsServerSetLvl(name: string, v: bigint) {
  gsts.f.setCustomVariable(stage, name, v, false)
  return 0n
}

function gstsServerPInt(p: entity, name: string) {
  const v = gsts.f.getCustomVariable(p, name).asType('int')
  return v
}

function gstsServerPFloat(p: entity, name: string) {
  const v = gsts.f.getCustomVariable(p, name).asType('float')
  return v
}

function gstsServerPlayerNo(p: entity) {
  const n = gsts.f.getPlayerIdByPlayerGuid(gsts.f.queryGuidByEntity(p))
  return n
}

/**
 * Crée le tableau des scores s'il est absent (pendant la boucle, pas au chargement : la scène doit être prête).
 * Essais alternés : faction joueur, puis faction par défaut (secours). Au plus 6 essais.
 */
function gstsServerEnsureBoard() {
  const sb = gsts.f.getNodeGraphVariable('tableau').asType('entity')
  const n = gsts.f.getNodeGraphVariable('essais_tableau').asType('int')
  if (!gsts.f.queryIfEntityIsOnTheField(sb) && n < 6n) {
    gsts.f.set('essais_tableau', n + 1n)
    if (n % 2n === 0n) {
      const e = gsts.f.createPrefab(SB_PREFAB, gsts.f.create3dVector(SB_X, SB_Y, SB_Z), gsts.f.create3dVector(0, 90, 0), entity(0), true, SB_LEVEL, list('int', []))
      gsts.f.set('tableau', e)
    } else {
      const e = gsts.f.createPrefab(SB_PREFAB_ALT, gsts.f.create3dVector(SB_X, SB_Y, SB_Z), gsts.f.create3dVector(0, 90, 0), entity(0), true, SB_LEVEL, list('int', []))
      gsts.f.set('tableau', e)
    }
  }
  return 0n
}

/**
 * Affiche `value` en chiffre de dégâts, puis soigne d'autant. Cible : le tableau des scores, ou à défaut le
 * premier monstre présent (le comptage est arrêté hors test, et les coups sans attaquant ne sont jamais comptés).
 */
function gstsServerPopup(value: number, crit: boolean) {
  let target = gsts.f.getNodeGraphVariable('tableau').asType('entity')
  if (!gsts.f.queryIfEntityIsOnTheField(target)) {
    for (const e of gsts.f.getNodeGraphVariable('ennemis').asType('entity_list')) {
      if (gsts.f.queryIfEntityIsOnTheField(e)) target = e
    }
  }
  if (value >= 1 && gsts.f.queryIfEntityIsOnTheField(target)) {
    if (crit) gsts.f.hpLoss(target, value, false, false, false, E.DamagePopUpType.CritHitPopUp)
    else gsts.f.hpLoss(target, value, false, false, false, E.DamagePopUpType.NormalPopUp)
    gsts.f.recoverHpDirectly(target, target, value, true, 0, 0, list('str', []))
  }
  return 0n
}

function gstsServerSetEnergy(p: entity, value: number) {
  const chars = gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)
  for (const c of chars) gsts.f.setCharacterSElementalEnergy(c, value)
  return 0n
}

function gstsServerHealAll(p: entity, ratio: number, belowRatio: number) {
  const chars = gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)
  for (const c of chars) {
    const a = gsts.f.getCharacterAttribute(c)
    if (a.currentHp > 0 && a.currentHp < a.maxHp * belowRatio) {
      gsts.f.recoverHpDirectly(c, c, a.maxHp * ratio, true, 0, 0, list('str', []))
    }
  }
  return 0n
}

function gstsServerResetPlayer(p: entity) {
  for (const n of [
    'dmg_total', 'dmg_fenetre', 'dmg_max_coup', 'dmg_phys', 'dmg_pyro', 'dmg_hydro', 'dmg_anemo',
    'dmg_electro', 'dmg_dendro', 'dmg_cryo', 'dmg_geo', 'perso1_dmg', 'perso2_dmg', 'perso3_dmg',
    'perso4_dmg', 'dmg_autres', 'dps_max'
  ]) {
    gsts.f.setCustomVariable(p, n, 0.0, false)
  }
  for (const n of ['nb_coups', 'nb_crit', 'perso1_id', 'perso2_id', 'perso3_id', 'perso4_id', 'hud_dps', 'hud_dps_inst', 'hud_dps_max', 'hud_total', 'hud_max_coup', 'hud_coups', 'hud_part']) {
    gsts.f.setCustomVariable(p, n, 0n, false)
  }
  return 0n
}

/** Réglages appliqués au tout début d'un test (mode rotation / options « au début »). */
function gstsServerApplyStart(p: entity) {
  if (gsts.f.getCustomVariable(p, 'opt_pv_debut').asType('int') === 1n) {
    gsts.f.reviveActiveCharacter(p)
    gstsServerHealAll(p, 1.0, 1.01)
  }
  if (gsts.f.getCustomVariable(p, 'opt_energie_debut').asType('int') === 1n) gstsServerSetEnergy(p, ENERGY_FULL)
  return 0n
}

/** Options continues (énergie infinie, déchaînement instantané, immortalité, régénération, réanimation). */
function gstsServerApplyContinuous(p: entity) {
  const inf = gsts.f.getCustomVariable(p, 'opt_energie_inf').asType('int')
  const ult = gsts.f.getCustomVariable(p, 'opt_ult_instant').asType('int')
  if (inf === 1n || ult === 1n) gstsServerSetEnergy(p, ENERGY_FULL)
  if (gsts.f.getCustomVariable(p, 'opt_reanim_auto').asType('int') === 1n) {
    const act = gsts.f.getActiveCharacterOfSpecifiedPlayer(p)
    if (gsts.f.getCharacterAttribute(act).currentHp <= 0) gsts.f.reviveActiveCharacter(p)
  }
  if (gsts.f.getCustomVariable(p, 'opt_immortel').asType('int') === 1n) gstsServerHealAll(p, 1.0, 0.6)
  if (gsts.f.getCustomVariable(p, 'opt_regen_pv').asType('int') === 1n) gstsServerHealAll(p, 0.01, 1.0)
  return 0n
}

g.server({
  id: GRAPH.arena,
  name: 'DPS — Arène',
  prefix: false,
  mode: 'classic',
  variables: {
    tick: 0n,
    countdown_ms: 0n,
    test_no: 0n,
    record: 0.0,
    vivants: 0n,
    ennemis: list('entity', 0),
    h_no: list('int', []),
    h_duo: list('float', []),
    h_j1: list('float', []),
    h_j2: list('float', []),
    h_j3: list('float', []),
    h_j4: list('float', []),
    h_total: list('float', []),
    h_duree: list('float', []),
    h_max: list('float', []),
    h_cfg: list('int', []),
    h_mode: list('int', []),
    h_team: list('int', []),
    cmp_a: 0.0,
    cmp_b: 0.0,
    tableau: entity(0),
    essais_tableau: 0n,
    pas: 0n,
    fin_duo: 0.0,
    fin_j1: 0.0,
    fin_j2: 0.0,
    fin_j3: 0.0,
    fin_j4: 0.0,
    fin_total: 0.0
  }
})
  .on('whenEntityIsCreated', (_evt, f) => {
    f.printString('DPS Arena Duo : arène prête.')
    setInterval(() => {
      gstsServerTick()
    }, TICK_MS)
  })
  .on('whenEntityIsDestroyed', (evt, f) => {
    if (!f.enumerationsEqual(evt.entityType, E.EntityType.Creation)) return
    const v = f.get('vivants') - 1n
    f.set('vivants', v)
    gstsServerSetLvl('nb_ennemis_vaincus', gstsServerLvlInt('nb_ennemis_vaincus') + 1n)
    if (v <= 0n) {
      if (gstsServerLvlInt('etat') === 2n) gstsServerSetLvl('temps_victoire_ms', gstsServerLvlInt('temps_ms'))
      if (gstsServerLvlInt('reapparition_auto') === 1n) gstsServerSetLvl('cmd', C.spawn)
    }
  })

// ------------------------------------------------------------------ boucle principale
function gstsServerDespawn() {
  const list0 = gsts.f.getNodeGraphVariable('ennemis').asType('entity_list')
  for (const e of list0) {
    if (gsts.f.queryIfEntityIsOnTheField(e)) gsts.f.removeEntity(e)
  }
  gsts.f.set('ennemis', list('entity', []))
  gsts.f.set('vivants', 0n)
  return 0n
}

function gstsServerSpawn() {
  gstsServerDespawn()
  const ei = gstsServerLvlInt('ennemi_idx')
  const ri = gstsServerLvlInt('resist_idx')
  const ci = gstsServerLvlInt('nombre_idx')
  const lvl = list('int', LEVELS)[idx(gstsServerLvlInt('niveau_idx'))]
  const boss = gstsServerLvlInt('boss')
  // monstre à mesure complète → graphe Ennemi (source 0) ; catalogue intégré → graphe Personnage (source 1)
  let k = N_TRACKED_PREFABS + ei - N_TRACKED
  let src = 1n
  if (ei < N_TRACKED) {
    k = (ei * 2n + boss) * N_RESIST + ri
    src = 0n
  }
  gstsServerSetLvl('source', src)
  const pf = list('prefab_id', PREFABS)[idx(k)]
  const n = list('int', COUNTS)[idx(ci)]
  const off = list('int', SPAWN_OFFSET)[idx(ci)]
  const created = list('entity', [])
  for (let i = 0n; i < n; i++) {
    const x = list('float', SPAWN_X)[idx(off + i)]
    const z = list('float', SPAWN_Z)[idx(off + i)]
    const e = gsts.f.createPrefab(pf, gsts.f.create3dVector(x, 0.5, z), gsts.f.create3dVector(0, 180, 0), entity(0), true, lvl, list('int', []))
    created.push(e)
  }
  gsts.f.set('ennemis', created)
  gsts.f.set('vivants', n)
  gstsServerSetLvl('nb_ennemis_vaincus', 0n)
  gstsServerSetLvl('temps_victoire_ms', 0n)
  return 0n
}

function gstsServerResetAll() {
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) gstsServerResetPlayer(p)
  gstsServerSetLvl('temps_ms', 0n)
  gstsServerSetLvl('temps_victoire_ms', 0n)
  gstsServerSetLvl('nb_ennemis_vaincus', 0n)
  return 0n
}

function gstsServerBegin() {
  gstsServerResetAll()
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) gstsServerApplyStart(p)
  if (gstsServerLvlInt('depart_auto') === 1n) gstsServerSetLvl('etat', 4n)
  else gstsServerSetLvl('etat', 2n)
  return 0n
}

/** Enregistre le test terminé dans l'historique (20 derniers). */
function gstsServerFinish() {
  gstsServerSetLvl('etat', 3n)
  const no = gsts.f.getNodeGraphVariable('test_no').asType('int') + 1n
  gsts.f.set('test_no', no)
  let duo = 0.0
  let j1 = 0.0
  let j2 = 0.0
  let j3 = 0.0
  let j4 = 0.0
  let total = 0.0
  let maxHit = 0.0
  let modes = 0n
  const t = float(gstsServerLvlInt('temps_ms')) / 1000.0
  const team = list('int', [])
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) {
    const d = gstsServerPFloat(p, 'dmg_total')
    total += d
    const pn = gstsServerPlayerNo(p)
    if (gstsServerPFloat(p, 'dmg_max_coup') > maxHit) maxHit = gstsServerPFloat(p, 'dmg_max_coup')
    // modes codés sur 4 chiffres : J1 J2 J3 J4
    if (pn === 1n) {
      j1 = d / Math.max(t, 0.001)
      modes += gstsServerPInt(p, 'mode') * 1000n
    } else if (pn === 2n) {
      j2 = d / Math.max(t, 0.001)
      modes += gstsServerPInt(p, 'mode') * 100n
    } else if (pn === 3n) {
      j3 = d / Math.max(t, 0.001)
      modes += gstsServerPInt(p, 'mode') * 10n
    } else if (pn === 4n) {
      j4 = d / Math.max(t, 0.001)
      modes += gstsServerPInt(p, 'mode')
    }
    team.push(gstsServerPInt(p, 'perso1_id'))
    team.push(gstsServerPInt(p, 'perso2_id'))
    team.push(gstsServerPInt(p, 'perso3_id'))
    team.push(gstsServerPInt(p, 'perso4_id'))
  }
  duo = total / Math.max(t, 0.001)
  if (duo > gsts.f.getNodeGraphVariable('record').asType('float')) gsts.f.set('record', duo)
  // configuration codée : monstre (2 chiffres) · boss · nombre (2) · niveau (3) · résistances
  const cfg =
    gstsServerLvlInt('ennemi_idx') * 100000000n +
    gstsServerLvlInt('boss') * 10000000n +
    list('int', COUNTS)[idx(gstsServerLvlInt('nombre_idx'))] * 100000n +
    list('int', LEVELS)[idx(gstsServerLvlInt('niveau_idx'))] * 100n +
    gstsServerLvlInt('resist_idx')
  gsts.f.getNodeGraphVariable('h_no').asType('int_list').push(no)
  gsts.f.getNodeGraphVariable('h_duo').asType('float_list').push(duo)
  gsts.f.getNodeGraphVariable('h_j1').asType('float_list').push(j1)
  gsts.f.getNodeGraphVariable('h_j2').asType('float_list').push(j2)
  gsts.f.getNodeGraphVariable('h_j3').asType('float_list').push(j3)
  gsts.f.getNodeGraphVariable('h_j4').asType('float_list').push(j4)
  gsts.f.getNodeGraphVariable('h_total').asType('float_list').push(total)
  gsts.f.getNodeGraphVariable('h_duree').asType('float_list').push(t)
  gsts.f.getNodeGraphVariable('h_max').asType('float_list').push(maxHit)
  gsts.f.getNodeGraphVariable('h_cfg').asType('int_list').push(cfg)
  gsts.f.getNodeGraphVariable('h_mode').asType('int_list').push(modes)
  for (const c of team) gsts.f.getNodeGraphVariable('h_team').asType('int_list').push(c)
  if (gsts.f.getListLength(gsts.f.getNodeGraphVariable('h_no').asType('int_list')) > HIST) {
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_no').asType('int_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_duo').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_j1').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_j2').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_j3').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_j4').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_total').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_duree').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_max').asType('float_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_cfg').asType('int_list'), 0n)
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_mode').asType('int_list'), 0n)
  }
  while (gsts.f.getListLength(gsts.f.getNodeGraphVariable('h_team').asType('int_list')) > HIST_TEAM) {
    gsts.f.removeValueFromList(gsts.f.getNodeGraphVariable('h_team').asType('int_list'), 0n)
  }
  gsts.f.set('fin_duo', duo)
  gsts.f.set('fin_j1', j1)
  gsts.f.set('fin_j2', j2)
  gsts.f.set('fin_j3', j3)
  gsts.f.set('fin_j4', j4)
  gsts.f.set('fin_total', total)
  gsts.f.set('pas', 1n)
  gsts.f.printString('DPS Arena Duo : test terminé et enregistré dans l’historique.')
  return 0n
}

function gstsServerShowHistory(which: bigint) {
  const n = gsts.f.getListLength(gsts.f.getNodeGraphVariable('h_duo').asType('float_list'))
  if (n === 0n) {
    gsts.f.printString('Historique vide.')
  } else if (which === 1n) {
    gsts.f.set('cmp_a', gsts.f.getNodeGraphVariable('h_duo').asType('float_list')[idx(n - 1n)])
    gsts.f.set('cmp_b', 0.0)
  } else if (which === 2n && n >= 2n) {
    gsts.f.set('cmp_a', gsts.f.getNodeGraphVariable('h_duo').asType('float_list')[idx(n - 2n)])
    gsts.f.set('cmp_b', 0.0)
  } else if (which === 3n && n >= 2n) {
    gsts.f.set('cmp_a', gsts.f.getNodeGraphVariable('h_duo').asType('float_list')[idx(n - 2n)])
    gsts.f.set('cmp_b', gsts.f.getNodeGraphVariable('h_duo').asType('float_list')[idx(n - 1n)])
  }
  return 0n
}

function gstsServerCommands() {
  const cmd = gstsServerLvlInt('cmd')
  if (cmd !== 0n) gstsServerSetLvl('cmd', 0n)
  if (cmd === C.start) {
    gstsServerSetLvl('etat', 1n)
    gsts.f.set('countdown_ms', CD_MS)
  } else if (cmd === C.stop) {
    const e = gstsServerLvlInt('etat')
    if (e === 2n) gstsServerFinish()
    else gstsServerSetLvl('etat', 0n)
  } else if (cmd === C.restart) {
    gstsServerResetAll()
    gstsServerSpawn()
    gstsServerSetLvl('etat', 1n)
    gsts.f.set('countdown_ms', CD_MS)
  } else if (cmd === C.resetStats) {
    gstsServerResetAll()
    gstsServerSetLvl('etat', 0n)
  } else if (cmd === C.spawn) gstsServerSpawn()
  else if (cmd === C.despawn) gstsServerDespawn()
  else if (cmd === C.showLast) gstsServerShowHistory(1n)
  else if (cmd === C.showPrev) gstsServerShowHistory(2n)
  else if (cmd === C.compare) gstsServerShowHistory(3n)
  else if (cmd === C.replayScores) gsts.f.set('pas', 1n)
  else if (cmd === C.diagnostic) gsts.f.set('pas', 11n)
  else if (cmd === C.clearHistory) {
    for (const n of ['h_duo', 'h_j1', 'h_j2', 'h_j3', 'h_j4', 'h_total', 'h_duree', 'h_max']) gsts.f.set(n, list('float', []))
    for (const n of ['h_no', 'h_cfg', 'h_mode', 'h_team']) gsts.f.set(n, list('int', []))
    gsts.f.set('cmp_a', 0.0)
    gsts.f.set('cmp_b', 0.0)
  }
  return 0n
}

function gstsServerTick() {
  gstsServerCommands()
  const tick = gsts.f.getNodeGraphVariable('tick').asType('int') + 1n
  gsts.f.set('tick', tick)
  const sample = tick % WIN === 0n

  // ---- chronomètre (synchronisé : une seule horloge serveur)
  let etat = gstsServerLvlInt('etat')
  let chrono = 0n
  const durS = list('int', DUR)[idx(gstsServerLvlInt('duree_idx'))]
  if (etat === 1n) {
    const cd = gsts.f.getNodeGraphVariable('countdown_ms').asType('int') - TICK
    gsts.f.set('countdown_ms', cd)
    chrono = (cd + 999n) / 1000n
    if (cd <= 0n) {
      gstsServerBegin()
      etat = gstsServerLvlInt('etat')
    }
  } else if (etat === 2n) {
    const tms = gstsServerLvlInt('temps_ms') + TICK
    gstsServerSetLvl('temps_ms', tms)
    chrono = tms / 1000n
    if (durS > 0n) {
      chrono = durS - tms / 1000n
      if (tms >= durS * 1000n) {
        gstsServerFinish()
        etat = 3n
      }
    }
  } else if (etat === 3n) {
    chrono = gstsServerLvlInt('temps_ms') / 1000n
  }

  // ---- mesures par joueur
  const t = Math.max(float(gstsServerLvlInt('temps_ms')) / 1000.0, 0.001)
  let total = 0.0
  let d1 = 0.0
  let d2 = 0.0
  let d3 = 0.0
  let d4 = 0.0
  let np = 0n
  const players = gsts.f.getListOfPlayerEntitiesOnTheField()
  for (const p of players) {
    gstsServerApplyContinuous(p)
    const d = gstsServerPFloat(p, 'dmg_total')
    total += d
    const pn = gstsServerPlayerNo(p)
    np += 1n
    if (pn === 1n) d1 = d
    else if (pn === 2n) d2 = d
    else if (pn === 3n) d3 = d
    else if (pn === 4n) d4 = d
    if (sample) {
      const inst = gstsServerPFloat(p, 'dmg_fenetre') * INST_MUL
      gsts.f.setCustomVariable(p, 'dmg_fenetre', 0.0, false)
      gsts.f.setCustomVariable(p, 'hud_dps_inst', Math.round(inst), false)
      if (inst > gstsServerPFloat(p, 'dps_max') && etat === 2n) gsts.f.setCustomVariable(p, 'dps_max', inst, false)
    }
    gsts.f.setCustomVariable(p, 'hud_dps', Math.round(d / t), false)
    gsts.f.setCustomVariable(p, 'hud_total', Math.round(d), false)
    gsts.f.setCustomVariable(p, 'hud_max_coup', Math.round(gstsServerPFloat(p, 'dmg_max_coup')), false)
    gsts.f.setCustomVariable(p, 'hud_dps_max', Math.round(gstsServerPFloat(p, 'dps_max')), false)
    gsts.f.setCustomVariable(p, 'hud_coups', gstsServerPInt(p, 'nb_coups'), false)
  }

  // ---- valeurs collectives, recopiées sur chaque joueur pour le HUD
  const tot = Math.max(total, 0.001)
  const cmpA = gsts.f.getNodeGraphVariable('cmp_a').asType('float')
  const cmpB = gsts.f.getNodeGraphVariable('cmp_b').asType('float')
  let ecart = 0n
  if (cmpA > 0 && cmpB > 0) ecart = Math.round(((cmpB - cmpA) / cmpA) * 100)
  for (const p of players) {
    gsts.f.setCustomVariable(p, 'hud_part', Math.round((gstsServerPFloat(p, 'dmg_total') / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_chrono', chrono, false)
    gsts.f.setCustomVariable(p, 'hud_etat', etat, false)
    gsts.f.setCustomVariable(p, 'hud_dps_duo', Math.round(total / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j1', Math.round(d1 / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j2', Math.round(d2 / t), false)
    gsts.f.setCustomVariable(p, 'hud_part_j1', Math.round((d1 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_part_j2', Math.round((d2 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j3', Math.round(d3 / t), false)
    gsts.f.setCustomVariable(p, 'hud_dps_j4', Math.round(d4 / t), false)
    gsts.f.setCustomVariable(p, 'hud_part_j3', Math.round((d3 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_part_j4', Math.round((d4 / tot) * 100), false)
    gsts.f.setCustomVariable(p, 'hud_nb_joueurs', np, false)
    gsts.f.setCustomVariable(p, 'hud_cfg_boss', gstsServerLvlInt('boss'), false)
    gsts.f.setCustomVariable(p, 'hud_cfg_suivi', 1n - gstsServerLvlInt('source'), false)
    gsts.f.setCustomVariable(p, 'hud_total_duo', Math.round(total), false)
    gsts.f.setCustomVariable(p, 'hud_record', Math.round(gsts.f.getNodeGraphVariable('record').asType('float')), false)
    gsts.f.setCustomVariable(p, 'hud_test_no', gsts.f.getNodeGraphVariable('test_no').asType('int'), false)
    gsts.f.setCustomVariable(p, 'hud_cfg_duree', durS, false)
    gsts.f.setCustomVariable(p, 'hud_cfg_ennemi', gstsServerLvlInt('ennemi_idx') + 1n, false)
    gsts.f.setCustomVariable(p, 'hud_cfg_nombre', list('int', COUNTS)[idx(gstsServerLvlInt('nombre_idx'))], false)
    gsts.f.setCustomVariable(p, 'hud_cfg_niveau', list('int', LEVELS)[idx(gstsServerLvlInt('niveau_idx'))], false)
    gsts.f.setCustomVariable(p, 'hud_cmp_a', Math.round(cmpA), false)
    gsts.f.setCustomVariable(p, 'hud_cmp_b', Math.round(cmpB), false)
    gsts.f.setCustomVariable(p, 'hud_cmp_ecart', ecart, false)
  }

  // ---- tableau des scores (chiffres de dégâts, lisibles sans niveau d'artisan)
  if (sample) {
    gstsServerEnsureBoard()
    const pas = gsts.f.getNodeGraphVariable('pas').asType('int')
    if (pas >= 11n) {
      // diagnostic : 100 + état · 1000 + secondes écoulées · nombre de coups + 1 · dégâts de l'équipe + 1 (critique)
      let coups = 0n
      for (const p of players) coups += gstsServerPInt(p, 'nb_coups')
      if (pas === 11n) gstsServerPopup(float(etat + 100n), false)
      else if (pas === 12n) gstsServerPopup(float(gstsServerLvlInt('temps_ms') / 1000n + 1000n), false)
      else if (pas === 13n) gstsServerPopup(float(coups + 1n), false)
      else if (pas === 14n) gstsServerPopup(total + 1, true)
      if (pas >= 14n) gsts.f.set('pas', 0n)
      else gsts.f.set('pas', pas + 1n)
    } else if (pas > 0n) {
      // séquence de fin : DPS équipe (critique) · J1 · J2 · J3 · J4 · dégâts totaux (critique)
      if (pas === 1n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_duo').asType('float'), true)
      else if (pas === 2n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_j1').asType('float'), false)
      else if (pas === 3n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_j2').asType('float'), false)
      else if (pas === 4n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_j3').asType('float'), false)
      else if (pas === 5n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_j4').asType('float'), false)
      else if (pas === 6n) gstsServerPopup(gsts.f.getNodeGraphVariable('fin_total').asType('float'), true)
      if (pas >= 6n) gsts.f.set('pas', 0n)
      else gsts.f.set('pas', pas + 1n)
    } else if (etat === 2n && gsts.f.queryIfEntityIsOnTheField(gsts.f.getNodeGraphVariable('tableau').asType('entity'))) {
      // pendant le test : DPS de l'équipe chaque seconde (seulement sur le tableau, pas sur une cible)
      gstsServerPopup(total / t, false)
    }
  }

  // ---- ennemis : régénération (la cible immortelle est soignée à chaque coup par le graphe Ennemi)
  if (gstsServerLvlInt('ennemi_regen') === 1n) {
    for (const e of gsts.f.getNodeGraphVariable('ennemis').asType('entity_list')) {
      if (gsts.f.queryIfEntityIsOnTheField(e)) {
        const a = gsts.f.getCreationAttribute(e)
        gsts.f.recoverHpDirectly(e, e, a.maxHp * 0.01, true, 0, 0, list('str', []))
      }
    }
  }
  return 0n
}
