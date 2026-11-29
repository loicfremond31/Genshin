import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ENEMIES, PLAYER_VARS, PRESETS, RESIST_SETS, TERMINALS, ENEMY_COUNTS, ENEMY_LEVELS, DURATIONS } from '../src/config/config.ts'
import { decorPlan } from '../src/level/arena.ts'
import { buildEnemyPrefab, countSkills, loadSource } from '../src/level/enemies.ts'
import { findComp, Gil, varDecl } from '../src/level/gil.ts'
import { all, encode, getF32, getInt, sub } from '../src/lib/protowire.ts'
import { buildLevel } from '../src/build/level.ts'

const VENDOR = new URL('../vendor/official/', import.meta.url).pathname

test('la déclaration de variable reproduit exactement l’encodage officiel (« 积分值 », entier)', () => {
  const g = Gil.load(VENDOR + 'textbox.gil')
  const comp = findComp(g.template(0x40c00001), 8, 1)!
  const official = sub(sub(comp.find((f) => f.no === 11)!)[0])
  const mine = sub(varDecl({ name: '积分值', type: 'int' }))
  assert.deepEqual(Buffer.from(encode(mine)), Buffer.from(encode(official)))
})

test('la déclaration de variable chaîne reproduit l’encodage officiel (« 丘丘人 »)', () => {
  const g = Gil.load(VENDOR + 'first_world.gil')
  const comp = findComp(g.template(0x40800003), 8, 1)!
  const official = sub(sub(comp.find((f) => f.no === 11)!)[0])
  const mine = sub(varDecl({ name: '丘丘人', type: 'str', init: '丘丘人' }))
  assert.deepEqual(Buffer.from(encode(mine)), Buffer.from(encode(official)))
})

test('préfabriqués d’ennemis : résistances, graphe, mannequin passif', () => {
  for (const src of ENEMIES) {
    const proto = loadSource(VENDOR, src)
    RESIST_SETS.forEach((rs, i) => {
      const r = buildEnemyPrefab(proto, src, i, 0x40800100)
      const combat = sub(findComp(r, 7, 7)!.find((f) => f.no === 17)!)
      for (let no = 8; no <= 15; no++) assert.equal(getF32(combat, no) ?? 0, Math.fround(rs.value))
      assert.equal(getInt(r, 1), 0x40800100)
    })
  }
  const m = buildEnemyPrefab(loadSource(VENDOR, ENEMIES[0]), ENEMIES[0], 0, 1)
  assert.equal(countSkills(m), 0)
  assert.ok(countSkills(loadSource(VENDOR, ENEMIES[1])) > 0)
})

test('configuration cohérente', () => {
  const ids = TERMINALS.flatMap((t) => t.tabs.map((x) => x.id))
  assert.equal(new Set(ids).size, ids.length, 'identifiants d’onglets uniques')
  for (const p of PRESETS) {
    assert.ok(p.enemy < ENEMIES.length && p.count < ENEMY_COUNTS.length && p.level < ENEMY_LEVELS.length && p.resist < RESIST_SETS.length)
  }
  assert.deepEqual([...DURATIONS], [10, 15, 30, 60, 90, 120, 180, 0])
  assert.deepEqual([...ENEMY_COUNTS], [1, 2, 3, 5, 10])
  const names = PLAYER_VARS.map((v) => v.name)
  assert.equal(new Set(names).size, names.length)
})

test('le décor reste hors de la zone de combat', () => {
  for (const d of decorPlan()) {
    const dx = d.pos[0] - 0
    const dz = d.pos[2] - 20
    assert.ok(Math.hypot(dx, dz) > 9, `${d.name} trop proche du centre de combat`)
  }
})

test('le niveau assemblé contient terminaux, HUD et variables', () => {
  const { gil, report } = buildLevel(VENDOR)
  assert.equal(report.terminals.length, TERMINALS.length)
  assert.equal(report.enemies.length, ENEMIES.length * RESIST_SETS.length)
  assert.equal(report.playerInstances, 9)
  const ui = all(gil.section(9), 502).map((n) => getInt(sub(n), 501))
  for (const g of report.hud) assert.ok(ui.includes(g))
  // relecture du binaire
  const again = new Gil(gil.toBytes())
  assert.equal(again.levelName, 'DPS Arena Duo')
})
