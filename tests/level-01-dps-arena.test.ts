/** Tests du niveau 01 — DPS Arena Ultimate. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { capabilities } from '../framework/compatibility/artisan.ts'
import { verifyLevel } from '../framework/build/verify.ts'
import { MAX_TABS_PER_ENTITY } from '../framework/core/base.ts'
import { all, getF32, getInt, sub } from '../framework/core/protowire.ts'
import { findComp } from '../framework/core/gil.ts'
import { nameplateText } from '../framework/arenas/nameplates.ts'
import level, { decorPlan } from '../levels/01-dps-arena/level.ts'
import {
  BUILTIN,
  DURATIONS,
  ENEMIES,
  ENEMY_COUNTS,
  ENEMY_LEVELS,
  PLAYER_VARS,
  PRESETS,
  RESIST_SETS,
  SCOREBOARD,
  TAB,
  TERMINALS
} from '../levels/01-dps-arena/config.ts'
import { renderGuide } from '../levels/01-dps-arena/guide.ts'

const VENDOR = new URL('../vendor/official/', import.meta.url).pathname
const OUT = new URL('../dist/01_DPS_Arena_Ultimate.gil', import.meta.url).pathname
const ctx = (artisan: number) => ({ vendorDir: VENDOR, caps: capabilities(artisan), lang: 'fr' as const })

test('configuration cohérente (onglets, préréglages, durées, effectifs, 4 joueurs)', () => {
  const ids = TERMINALS.flatMap((t) => t.tabs.map((x) => x.id))
  assert.equal(new Set(ids).size, ids.length)
  for (const t of TERMINALS) assert.ok(t.tabs.length <= MAX_TABS_PER_ENTITY, t.name)
  for (const p of PRESETS) assert.ok(p.enemy < ENEMIES.length && p.count < ENEMY_COUNTS.length && p.level < ENEMY_LEVELS.length && p.resist < RESIST_SETS.length)
  assert.deepEqual([...DURATIONS], [10, 15, 30, 60, 90, 120, 180, 0])
  assert.deepEqual([...ENEMY_COUNTS], [1, 2, 3, 5, 10])
  for (const n of [1, 2, 3, 4]) assert.ok(PLAYER_VARS.some((v) => v.name === `hud_dps_j${n}`))
  const builtinIds = BUILTIN.map((c) => c.id)
  assert.equal(new Set(builtinIds).size, builtinIds.length)
  assert.ok(BUILTIN.length <= TAB.level - TAB.boss)
})

test('décor hors de la zone de combat ; plaques prévues seulement sur les repères', () => {
  for (const d of decorPlan()) assert.ok(Math.hypot(d.pos[0], d.pos[2] - 20) > 9, d.name)
  assert.deepEqual(decorPlan().filter((d) => d.label).map((d) => d.name).every((n) => /Stèle|apparition/.test(n)), true)
})

test('artisan 2 (Lite) : ni HUD texte ni plaques ; objets repères distincts ; tableau des scores = stèle fixe à PV énormes', () => {
  const a = level.assemble(ctx(2))
  assert.match(a.gil.levelName, /Lite$/)
  const ui = all(a.gil.section(9), 502).map((n) => getInt(sub(n), 501))
  assert.ok(!ui.includes(0x40000041))
  const terms = (a.report.terminals as number[]).map((g) => a.gil.entity(g))
  assert.ok(terms.every((e) => nameplateText(e) === undefined))
  const bases = terms.map((e) => getInt(e, 8))
  assert.equal(new Set(bases).size, bases.length)
  const board = a.gil.entity(SCOREBOARD.entity)
  assert.equal(getInt(board, 8), 20001226) // stèle : un objet, sans IA
  const combat = sub(findComp(board, 6, 7)!.find((f) => f.no === 17)!)
  assert.equal(getF32(combat, 1), Math.fround(SCOREBOARD.hp))
  assert.equal(findComp(board, 7, 17), undefined) // pas d'onglets
  // aucune créature d'affichage (0.3.1 : créature hostile constatée en jeu)
  assert.ok(!a.gil.templates().some((t) => getInt(t, 1) === 0x40800080 || getInt(t, 1) === 0x40800081))
  // pas de variables hud_* déclarées en Lite
  assert.ok(!a.expect.playerVars.some((v) => v.name.startsWith('hud_') && v.name !== 'hud_visible'))
})

test('artisan 3 (Ultimate) : HUD texte et plaques de nom françaises activés automatiquement', () => {
  const a = level.assemble(ctx(3))
  assert.match(a.gil.levelName, /Ultimate$/)
  const ui = all(a.gil.section(9), 502).map((n) => getInt(sub(n), 501))
  for (const g of [0x40000041, 0x40000042, 0x40000043]) assert.ok(ui.includes(g))
  const terms = (a.report.terminals as number[]).map((g) => a.gil.entity(g))
  assert.ok(terms.every((e) => TERMINALS.some((t) => t.name === nameplateText(e))))
})

test('guide imprimable complet', () => {
  const g = renderGuide()
  for (const t of TERMINALS) {
    assert.ok(g.includes(t.name))
    for (const tab of t.tabs) assert.ok(g.includes(tab.text))
  }
})

test('dist/01_DPS_Arena_Ultimate.gil passe tous les contrôles structurels (artisan 2)', { skip: !existsSync(OUT) && 'lancer npm run build:level -- dps-arena' }, () => {
  const failed = verifyLevel(readFileSync(OUT), level.assemble(ctx(2)).expect).filter((c) => !c.ok)
  assert.deepEqual(failed, [])
})
