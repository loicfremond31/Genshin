/** Tests du niveau 02 — Survie infinie. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { capabilities } from '../framework/compatibility/artisan.ts'
import { verifyLevel } from '../framework/build/verify.ts'
import { findComp } from '../framework/core/gil.ts'
import { getF32, getInt, sub } from '../framework/core/protowire.ts'
import level, { decorPlan } from '../levels/02-infinite-survival/level.ts'
import { BOARD, DIFFICULTIES, MAX_ENEMIES, POOL, SPAWN_X, SPAWN_Z, TERMINAL_TABS, BOSS_TYPE, FIRST_PREFAB } from '../levels/02-infinite-survival/config.ts'
import { renderGuide } from '../levels/02-infinite-survival/guide.ts'

const VENDOR = new URL('../vendor/official/', import.meta.url).pathname
const OUT = new URL('../dist/02_Infinite_Survival.gil', import.meta.url).pathname
const ctx = { vendorDir: VENDOR, caps: capabilities(2), lang: 'fr' as const }

test('configuration : 4 difficultés, 10 positions d’apparition hors du décor, onglets ≤ 10', () => {
  assert.equal(DIFFICULTIES.length, 4)
  assert.equal(SPAWN_X.length, MAX_ENEMIES)
  assert.equal(SPAWN_Z.length, MAX_ENEMIES)
  assert.ok(TERMINAL_TABS.length <= 10)
  for (const d of decorPlan()) {
    for (let i = 0; i < MAX_ENEMIES; i++) assert.ok(Math.hypot(d.pos[0] - SPAWN_X[i], d.pos[2] - SPAWN_Z[i]) > 3, d.name)
  }
})

test('préfabriqués : 6 types × normal/boss, le boss est le Colosse version boss, sans graphe', () => {
  const a = level.assemble(ctx)
  const enemies = a.report.enemies as { guid: number; enemy: number; boss: boolean }[]
  assert.equal(enemies.length, POOL.length * 2)
  const boss = enemies.find((e) => e.guid === FIRST_PREFAB + BOSS_TYPE * 2 + 1)!
  assert.equal(boss.enemy, BOSS_TYPE)
  assert.equal(boss.boss, true)
  for (const e of enemies) {
    const t = a.gil.template(e.guid)
    const g = findComp(t, 7, 3)!.find((f) => f.no === 13)!
    assert.equal(g.raw?.length ?? 0, 0)
  }
})

test('tableau des scores : stèle fixe à réserve de PV énorme', () => {
  const a = level.assemble(ctx)
  const b = a.gil.entity(BOARD.entity)
  assert.equal(getInt(b, 8), 20001226)
  assert.equal(getF32(sub(findComp(b, 6, 7)!.find((f) => f.no === 17)!), 1), Math.fround(BOARD.hp))
})

test('guide complet', () => {
  const g = renderGuide()
  for (const t of TERMINAL_TABS) assert.ok(g.includes(t.text))
  for (const d of DIFFICULTIES) assert.ok(g.includes(d.label))
})

test('dist/02_Infinite_Survival.gil passe tous les contrôles structurels', { skip: !existsSync(OUT) && 'npm run build:level -- infinite-survival' }, () => {
  assert.deepEqual(verifyLevel(readFileSync(OUT), level.assemble(ctx).expect).filter((c) => !c.ok), [])
})
