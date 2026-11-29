/**
 * Graphe principal « Survie » (entité de niveau) — Game Manager + Wave Manager + Score (Lite).
 *   attente → préparation (5 s) → vague → (vague vidée) → préparation … → défaite (tous les joueurs à terre)
 * Les vagues grossissent et montent en niveau ; un boss (Colosse version boss) toutes les 5 vagues.
 * Fin de vague détectée par sondage des monstres encore présents (pas d'événement nécessaire).
 * Résultats en chiffres de dégâts sur le tableau des scores : vagues terminées, éliminations, secondes, record.
 */
import { g } from 'genshin-ts/runtime/core'

import { gstsServerPopupOn } from '../../../framework/interfaces/popup'
import {
  BOARD,
  BOSS_EVERY,
  BOSS_TYPE,
  CMD,
  DIFFICULTIES,
  FIRST_PREFAB,
  GRAPH,
  MAX_ENEMIES,
  MAX_LEVEL,
  NORMAL_TYPES,
  POOL,
  PREP_MS,
  FIRST_PREP_MS,
  SPAWN_X,
  SPAWN_Z,
  STATE,
  TICK_MS,
  WEAK_TYPES
} from '../config'

// ------------------------------------------------------------------ constantes (compilation)
const NORMAL_PREFABS = POOL.map((_, i) => FIRST_PREFAB + i * 2)
const BOSS_PREFAB = FIRST_PREFAB + BOSS_TYPE * 2 + 1
const BASE_LV = DIFFICULTIES.map((d) => BigInt(d.baseLevel))
const EXTRA = DIFFICULTIES.map((d) => BigInt(d.extra))
const LPW = DIFFICULTIES.map((d) => BigInt(d.levelPerWave))
const TICK = BigInt(TICK_MS)
const PREP = BigInt(PREP_MS)
const FIRST_PREP = BigInt(FIRST_PREP_MS)
const MAXN = BigInt(MAX_ENEMIES)
const MAXLV = BigInt(MAX_LEVEL)
const BOSS_N = BigInt(BOSS_EVERY)
const WEAK_LAST = BigInt(WEAK_TYPES - 1)
const NORMAL_LAST = BigInt(NORMAL_TYPES - 1)
const S_PREP = BigInt(STATE.prep)
const S_WAVE = BigInt(STATE.wave)
const S_OVER = BigInt(STATE.over)
const C_START = BigInt(CMD.start)
const C_ABANDON = BigInt(CMD.abandon)
const C_REPLAY = BigInt(CMD.replay)
const ENERGY_FULL = 1000

function gstsServerLvl(name: string) {
  const v = gsts.f.getCustomVariable(stage, name).asType('int')
  return v
}

function gstsServerSet(name: string, v: bigint) {
  gsts.f.setCustomVariable(stage, name, v, false)
  return 0n
}

function gstsServerBoard(value: number, crit: boolean) {
  gstsServerPopupOn(gsts.f.queryEntityByGuid(guid(BOARD.entity)), value, crit)
  return 0n
}

/** Soins complets + énergie pleine + réanimation du personnage actif, pour chaque joueur. */
function gstsServerRestore() {
  for (const p of gsts.f.getListOfPlayerEntitiesOnTheField()) {
    gsts.f.reviveActiveCharacter(p)
    for (const c of gsts.f.getAllCharacterEntitiesOfSpecifiedPlayer(p)) {
      const a = gsts.f.getCharacterAttribute(c)
      if (a.currentHp > 0) gsts.f.recoverHpDirectly(c, c, a.maxHp, true, 0, 0, list('str', []))
      gsts.f.setCharacterSElementalEnergy(c, ENERGY_FULL)
    }
  }
  return 0n
}

function gstsServerDespawn() {
  for (const e of gsts.f.getNodeGraphVariable('ennemis').asType('entity_list')) {
    if (gsts.f.queryIfEntityIsOnTheField(e)) gsts.f.removeEntity(e)
  }
  gsts.f.set('ennemis', list('entity', []))
  return 0n
}

/** Fait apparaître la vague courante. */
function gstsServerSpawnWave() {
  gstsServerDespawn()
  const wave = gstsServerLvl('vague')
  const diff = gstsServerLvl('difficulte')
  const players = gsts.f.getListLength(gsts.f.getListOfPlayerEntitiesOnTheField())
  let n = 2n + wave / 2n + (players - 1n) + list('int', EXTRA)[idx(diff)]
  if (n > MAXN) n = MAXN
  let lvl = list('int', BASE_LV)[idx(diff)] + list('int', LPW)[idx(diff)] * (wave - 1n)
  if (lvl > MAXLV) lvl = MAXLV
  let lastType = NORMAL_LAST
  if (wave < 3n) lastType = WEAK_LAST
  const created = list('entity', [])
  const boss = wave % BOSS_N === 0n
  let first = 0n
  if (boss) {
    // boss au centre + escorte réduite
    const b = gsts.f.createPrefab(BOSS_PREFAB, gsts.f.create3dVector(0, 0.5, 20), gsts.f.create3dVector(0, 180, 0), entity(0), true, lvl, list('int', []))
    created.push(b)
    first = 1n
    if (n > 5n) n = 5n
  }
  for (let i = first; i < n; i++) {
    const t = gsts.f.getRandomInteger(0n, lastType)
    const pf = list('prefab_id', NORMAL_PREFABS)[idx(t)]
    const x = list('float', SPAWN_X)[idx(i)]
    const z = list('float', SPAWN_Z)[idx(i)]
    const e = gsts.f.createPrefab(pf, gsts.f.create3dVector(x, 0.5, z), gsts.f.create3dVector(0, 180, 0), entity(0), true, lvl, list('int', []))
    created.push(e)
  }
  gsts.f.set('ennemis', created)
  gsts.f.set('apparus', n)
  // annonce : numéro de la vague en chiffre critique sur le tableau des scores
  gstsServerBoard(float(wave), true)
  return 0n
}

function gstsServerGameOver() {
  gstsServerSet('etat', S_OVER)
  const done = gstsServerLvl('vague') - 1n
  if (done > gstsServerLvl('record_vagues')) gstsServerSet('record_vagues', done)
  gstsServerDespawn()
  gstsServerSet('affichage', 1n)
  return 0n
}

function gstsServerTick() {
  // ---- commandes du terminal
  const cmd = gstsServerLvl('cmd')
  if (cmd !== 0n) gstsServerSet('cmd', 0n)
  let etat = gstsServerLvl('etat')
  if (cmd === C_START) {
    gstsServerDespawn()
    gstsServerSet('vague', 1n)
    gstsServerSet('eliminations', 0n)
    gstsServerSet('temps_ms', 0n)
    gstsServerSet('affichage', 0n)
    gstsServerRestore()
    // annonce de la difficulté : niveau de départ des monstres, en chiffre blanc sur le tableau des scores
    gstsServerBoard(float(list('int', BASE_LV)[idx(gstsServerLvl('difficulte'))]), false)
    gsts.f.set('prep_ms', FIRST_PREP)
    gstsServerSet('etat', S_PREP)
    etat = S_PREP
  } else if (cmd === C_ABANDON && (etat === S_PREP || etat === S_WAVE)) {
    gstsServerGameOver()
    etat = S_OVER
  } else if (cmd === C_REPLAY) gstsServerSet('affichage', 1n)

  // ---- préparation
  if (etat === S_PREP) {
    const prep = gsts.f.getNodeGraphVariable('prep_ms').asType('int') - TICK
    gsts.f.set('prep_ms', prep)
    if (prep <= 0n) {
      gstsServerSpawnWave()
      gstsServerSet('etat', S_WAVE)
    }
  } else if (etat === S_WAVE) {
    // ---- vague en cours
    gstsServerSet('temps_ms', gstsServerLvl('temps_ms') + TICK)
    let alive = 0n
    for (const e of gsts.f.getNodeGraphVariable('ennemis').asType('entity_list')) {
      if (gsts.f.queryIfEntityIsOnTheField(e)) alive += 1n
    }
    const players = gsts.f.getListOfPlayerEntitiesOnTheField()
    let down = 0n
    for (const p of players) {
      if (gsts.f.queryIfAllPlayerCharactersAreDown(p)) down += 1n
    }
    if (down > 0n && down === gsts.f.getListLength(players)) {
      gstsServerSet('eliminations', gstsServerLvl('eliminations') + gsts.f.getNodeGraphVariable('apparus').asType('int') - alive)
      gstsServerGameOver()
    } else if (alive === 0n) {
      gstsServerSet('eliminations', gstsServerLvl('eliminations') + gsts.f.getNodeGraphVariable('apparus').asType('int'))
      gstsServerSet('vague', gstsServerLvl('vague') + 1n)
      if (gstsServerLvl('soins_entre_vagues') === 1n) gstsServerRestore()
      gsts.f.set('prep_ms', PREP)
      gstsServerSet('etat', S_PREP)
    }
  }

  // ---- résultats (un chiffre par seconde) : vagues terminées · éliminations · secondes · record
  const tick = gsts.f.getNodeGraphVariable('tick').asType('int') + 1n
  gsts.f.set('tick', tick)
  const pas = gstsServerLvl('affichage')
  if (pas > 0n && tick % 2n === 0n) {
    if (pas === 1n) gstsServerBoard(float(gstsServerLvl('vague') - 1n), true)
    else if (pas === 2n) gstsServerBoard(float(gstsServerLvl('eliminations')), false)
    else if (pas === 3n) gstsServerBoard(float(gstsServerLvl('temps_ms') / 1000n), false)
    else if (pas === 4n) gstsServerBoard(float(gstsServerLvl('record_vagues')), true)
    if (pas >= 4n) gstsServerSet('affichage', 0n)
    else gstsServerSet('affichage', pas + 1n)
  }
  return 0n
}

g.server({
  id: GRAPH.main,
  name: 'Survie — Principal',
  prefix: false,
  mode: 'classic',
  variables: { ennemis: list('entity', 0), prep_ms: 0n, apparus: 0n, tick: 0n }
}).on('whenEntityIsCreated', (_evt, f) => {
  f.printString('Survie infinie : prêt.')
  setInterval(() => {
    gstsServerTick()
  }, TICK_MS)
})
