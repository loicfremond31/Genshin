import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BUILTIN, ENEMIES, MAX_TABS_PER_TERMINAL, TAB, enemyPrefabGuid, PLAYER_VARS, PRESETS, RESIST_SETS, TERMINALS, ENEMY_COUNTS, ENEMY_LEVELS, DURATIONS } from '../src/config/config.ts'
import { decorPlan } from '../src/level/arena.ts'
import { buildEnemyPrefab, countSkills, entityToTemplate, loadSource } from '../src/level/enemies.ts'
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
  assert.equal(report.enemies.length, ENEMIES.length * RESIST_SETS.length * 2)
  assert.equal(report.playerInstances, 9)
  const ui = all(gil.section(9), 502).map((n) => getInt(sub(n), 501))
  for (const g of report.hud) assert.ok(ui.includes(g))
  // relecture du binaire
  const again = new Gil(gil.toBytes())
  assert.equal(again.levelName, 'DPS Arena Duo')
})

test('conversion entité → préfabriqué : même structure que le préfabriqué officiel (« 阵营设置 »)', () => {
  const g = Gil.load(VENDOR + 'faction.gil')
  const conv = entityToTemplate(g.entity(0x40800002))
  const off = g.template(0x40800001)
  const shape = (r: ReturnType<typeof entityToTemplate>) =>
    r.map((f) => (f.wt === 0 ? `#${f.no}` : `#${f.no}.${[6, 7, 8].includes(f.no) ? getInt(sub(f), 1) : ''}`)).join(' ')
  assert.equal(shape(conv), shape(off))
})

test('version boss : PV ×10 et taille ×1,6', () => {
  const src = ENEMIES[1]
  const proto = loadSource(VENDOR, src)
  const n = buildEnemyPrefab(proto, src, 0, 1, false)
  const b = buildEnemyPrefab(proto, src, 0, 2, true)
  const hp = (r: typeof n) => getF32(sub(findComp(r, 7, 7)!.find((f) => f.no === 17)!), 1)!
  assert.ok(Math.abs(hp(b) / hp(n) - 10) < 1e-3)
  const t = sub(findComp(b, 7, 1)!.find((f) => f.no === 11)!)
  assert.ok(Math.abs(getF32(sub(t.find((f) => f.no === 3)!), 1)! - 1.6 * 1.1) < 1e-3)
})

test('numérotation des préfabriqués et catalogue intégré', () => {
  assert.equal(enemyPrefabGuid(0, false, 0), 0x40800001)
  assert.equal(enemyPrefabGuid(ENEMIES.length - 1, true, RESIST_SETS.length - 1), 0x40800001 + ENEMIES.length * 2 * RESIST_SETS.length - 1)
  const ids = BUILTIN.map((c) => c.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.ok(id >= 30000000 && id < 31000000)
  assert.ok(BUILTIN.length <= TAB.level - TAB.boss)
})

test('jusqu’à 4 joueurs : variables HUD J1..J4', () => {
  for (const n of [1, 2, 3, 4]) {
    assert.ok(PLAYER_VARS.some((v) => v.name === `hud_dps_j${n}`))
    assert.ok(PLAYER_VARS.some((v) => v.name === `hud_part_j${n}`))
  }
})

test('au plus 10 onglets par terminal (limite de l’éditeur relevée en validation d’essai)', () => {
  for (const t of TERMINALS) assert.ok(t.tabs.length <= MAX_TABS_PER_TERMINAL, `${t.name} : ${t.tabs.length} onglets`)
  assert.equal(MAX_TABS_PER_TERMINAL, 10)
})

test('les terminaux sont espacés d’au moins 1,5 m', () => {
  for (let i = 0; i < TERMINALS.length; i++)
    for (let j = i + 1; j < TERMINALS.length; j++) {
      const a = TERMINALS[i].pos, b = TERMINALS[j].pos
      assert.ok(Math.hypot(a[0] - b[0], a[2] - b[2]) >= 1.5, `${TERMINALS[i].name} / ${TERMINALS[j].name}`)
    }
})

test('la sauvegarde de base limite au Voyageur ; le niveau généré n’a plus de restriction', async () => {
  const { allowedCharacters, deployableCounts } = await import('../src/level/settings.ts')
  const base = Gil.load(VENDOR + 'classic.gil')
  assert.deepEqual(allowedCharacters(base), [10000005, 10000007])
  const { gil } = buildLevel(VENDOR)
  assert.deepEqual(allowedCharacters(gil), [])
  assert.deepEqual(deployableCounts(gil), [4, 2])
})

test('plaques de nom : texte français, sans navigation, identifiants uniques', async () => {
  const { nameplateText } = await import('../src/level/nameplates.ts')
  const { gil, report } = buildLevel(VENDOR)
  const ids = new Set<number>()
  for (const g of report.terminals) {
    const e = gil.entity(g)
    const txt = nameplateText(e)!
    assert.ok(TERMINALS.some((t) => t.name === txt), txt)
    const c = sub(sub(findComp(e, 7, 27)!.find((f) => f.no === 38)!).find((f) => f.no === 501)!)
    assert.ok(!c.some((f) => f.no === 511 || f.no === 510))
    ids.add(getInt(sub(c.find((f) => f.no === 604)!), 2)!)
    assert.ok(findComp(e, 7, 21))
  }
  assert.equal(ids.size, report.terminals.length)
})

test('décor : plaques seulement sur les stèles et points d’apparition', async () => {
  const { nameplateText } = await import('../src/level/nameplates.ts')
  const { gil, report } = buildLevel(VENDOR)
  const texts = report.decor.map((g) => nameplateText(gil.entity(g))).filter(Boolean)
  assert.deepEqual(texts.sort(), decorPlan().filter((d) => /Stèle|apparition/.test(d.name)).map((d) => d.name).sort())
})

test('chaque terminal a un objet distinct (identification sans texte) et figure dans le guide', async () => {
  const { renderGuide } = await import('../src/build/guide.ts')
  const prefabs = TERMINALS.map((t) => t.marker?.prefab)
  assert.ok(prefabs.every(Boolean))
  assert.equal(new Set(prefabs).size, prefabs.length)
  const g = renderGuide()
  for (const t of TERMINALS) {
    assert.ok(g.includes(t.name))
    for (const tab of t.tabs) assert.ok(g.includes(tab.text))
  }
  const { gil, report } = buildLevel(VENDOR)
  report.terminals.forEach((guid, i) => assert.equal(getInt(gil.entity(guid), 8), TERMINALS[i].marker!.prefab))
})

test('factions : monstres sur la faction par défaut, tableau des scores allié et sans graphe', async () => {
  const { SCOREBOARD } = await import('../src/config/config.ts')
  const { gil, report } = buildLevel(VENDOR)
  for (const e of report.enemies) {
    const f = findComp(gil.template(e.guid), 7, 6)!.find((x) => x.no === 16)!
    assert.equal(f.raw?.length ?? 0, 0, e.name)
  }
  const sb = gil.template(SCOREBOARD.guid)
  assert.equal(getInt(sub(findComp(sb, 7, 6)!.find((x) => x.no === 16)!), 1), 1)
  const g = findComp(sb, 7, 3)!.find((x) => x.no === 13)!
  assert.equal(g.raw?.length ?? 0, 0)
  assert.equal(countSkills(sb), 0)
})
