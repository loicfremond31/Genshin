/** Tests du socle commun (indépendants d'un niveau). */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { arcLayout, chunkTabs } from '../framework/arenas/arena.ts'
import { capabilities, FEATURES, isAvailable } from '../framework/compatibility/artisan.ts'
import { MAX_TABS_PER_ENTITY, PLAYER_TEMPLATE } from '../framework/core/base.ts'
import { findComp, Gil, varDecl } from '../framework/core/gil.ts'
import { encode, getF32, getInt, sub } from '../framework/core/protowire.ts'
import { buildEnemyPrefab, countSkills, entityToTemplate, loadSource, prefabGuid } from '../framework/enemies/enemies.ts'
import { allowedCharacters, deployableCounts, removeCharacterRestriction } from '../framework/players/settings.ts'

const VENDOR = new URL('../vendor/official/', import.meta.url).pathname
const RS = { key: 'std', label: 'standard', value: 0.1 }

test('varDecl reproduit octet par octet la déclaration officielle « 积分值 » (entier)', () => {
  const g = Gil.load(VENDOR + 'textbox.gil')
  const comp = findComp(g.template(PLAYER_TEMPLATE), 8, 1)!
  const official = sub(sub(comp.find((f) => f.no === 11)!)[0])
  assert.deepEqual(Buffer.from(encode(sub(varDecl({ name: '积分值', type: 'int' })))), Buffer.from(encode(official)))
})

test('varDecl reproduit octet par octet la déclaration officielle « 丘丘人 » (chaîne avec valeur)', () => {
  const g = Gil.load(VENDOR + 'first_world.gil')
  const official = sub(sub(findComp(g.template(0x40800003), 8, 1)!.find((f) => f.no === 11)!)[0])
  assert.deepEqual(Buffer.from(encode(sub(varDecl({ name: '丘丘人', type: 'str', init: '丘丘人' })))), Buffer.from(encode(official)))
})

test('conversion créature posée → préfabriqué : même structure que le préfabriqué officiel (« 阵营设置 »)', () => {
  const g = Gil.load(VENDOR + 'faction.gil')
  const shape = (r: ReturnType<typeof entityToTemplate>) =>
    r.map((f) => (f.wt === 0 ? `#${f.no}` : `#${f.no}.${[6, 7, 8].includes(f.no) ? getInt(sub(f), 1) : ''}`)).join(' ')
  assert.equal(shape(entityToTemplate(g.entity(0x40800002))), shape(g.template(0x40800001)))
})

test('préfabriqué d’ennemi : résistances, variante boss (PV ×10, taille ×1,6), faction par défaut, graphe', () => {
  const src = { key: 'b', label: 'Brutocollinus', file: 'first_world.gil', guid: 0x40800003, kind: 'template' as const }
  const proto = loadSource(VENDOR, src)
  const n = buildEnemyPrefab(proto, src, 1, { resist: RS, graph: 0x40000005 })
  const b = buildEnemyPrefab(proto, src, 2, { resist: { ...RS, value: 0 }, boss: { hpMul: 10, scale: 1.6 }, graph: 0x40000005 })
  const combat = (r: typeof n) => sub(findComp(r, 7, 7)!.find((f) => f.no === 17)!)
  for (let no = 8; no <= 15; no++) assert.equal(getF32(combat(n), no), Math.fround(0.1))
  for (let no = 8; no <= 15; no++) assert.equal(getF32(combat(b), no), undefined)
  assert.ok(Math.abs(getF32(combat(b), 1)! / getF32(combat(n), 1)! - 10) < 1e-3)
  const t = sub(findComp(b, 7, 1)!.find((f) => f.no === 11)!)
  assert.ok(Math.abs(getF32(sub(t.find((f) => f.no === 3)!), 1)! - 1.6 * 1.1) < 1e-3)
  assert.equal(findComp(n, 7, 6)!.find((f) => f.no === 16)!.raw?.length ?? 0, 0)
  assert.ok(countSkills(n) > 0)
  assert.equal(countSkills(buildEnemyPrefab(proto, { ...src, passive: true }, 3, { resist: RS, graph: 0 })), 0)
})

test('numérotation des préfabriqués', () => {
  const o = { firstGuid: 0x40800001, resistSets: [RS, RS, RS], bossVariant: { hpMul: 10, scale: 1.6 } }
  assert.equal(prefabGuid(o, 0, false, 0), 0x40800001)
  assert.equal(prefabGuid(o, 0, true, 0), 0x40800004)
  assert.equal(prefabGuid(o, 1, false, 2), 0x40800009)
})

test('restriction de personnages de la base (Voyageur) levée, 4/2 déployables conservés', () => {
  const g = Gil.load(VENDOR + 'classic.gil')
  assert.deepEqual(allowedCharacters(g), [10000005, 10000007])
  removeCharacterRestriction(g)
  assert.deepEqual(allowedCharacters(g), [])
  assert.deepEqual(deployableCounts(g), [4, 2])
})

test('matrice artisan : niveau 2 = Lite (pas de texte, pas de sauvegarde) ; 3 = Ultimate ; 4 = sauvegarde', () => {
  assert.deepEqual(capabilities(2), { artisanLevel: 2, customText: false, customUi: false, persistentSave: false, edition: 'Lite' })
  assert.equal(capabilities(3).edition, 'Ultimate')
  assert.equal(capabilities(3).persistentSave, false)
  assert.equal(capabilities(4).persistentSave, true)
  for (const f of FEATURES) {
    assert.ok(f.source.length > 10, `${f.id} : source manquante`)
    if (f.status === 'inconnu') assert.equal(isAvailable(f.id, 10), false, `${f.id} inconnu ⇒ indisponible`)
    if (f.minLevel !== null) assert.equal(isAvailable(f.id, f.minLevel - 1), false)
  }
})

test('découpage des onglets et arc de terminaux', () => {
  const tabs = Array.from({ length: 23 }, (_, i) => ({ id: i, text: `t${i}` }))
  const parts = chunkTabs('X', tabs)
  assert.ok(parts.every((p) => p.tabs.length <= MAX_TABS_PER_ENTITY))
  assert.equal(parts.flatMap((p) => p.tabs).length, 23)
  const arc = arcLayout(15, 13)
  for (let i = 1; i < arc.length; i++) assert.ok(Math.hypot(arc[i].pos[0] - arc[i - 1].pos[0], arc[i].pos[2] - arc[i - 1].pos[2]) > 1.5)
})
