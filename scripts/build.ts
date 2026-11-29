/**
 * Régénère dist/DPS_Arena_Duo.gil.
 *   1. vérifie les sauvegardes officielles de vendor/official (SHA-256)
 *   2. compile les graphes TypeScript (genshin-ts : TS → .gs.ts → IR → .gia)
 *   3. construit le niveau à partir de la sauvegarde « Mode classique » officielle
 *   4. injecte les graphes, 5. valide la structure, 6. écrit dist/ + rapport
 * Usage : npm run build   (option --skip-graphs pour réutiliser build/graphs)
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { GRAPH } from '../src/config/config.ts'
import { injectGraphs } from '../src/build/inject.ts'
import { buildLevel } from '../src/build/level.ts'
import { verifyLevel } from '../src/build/verify.ts'
import { renderGuide } from '../src/build/guide.ts'

const ROOT = new URL('..', import.meta.url).pathname
const VENDOR = join(ROOT, 'vendor/official')
const DIST = join(ROOT, 'dist')
const OUT = join(DIST, 'DPS_Arena_Duo.gil')

function step(s: string) {
  console.log(`\n▶ ${s}`)
}

step('Vérification des sauvegardes officielles')
const manifest = JSON.parse(readFileSync(join(VENDOR, 'manifest.json'), 'utf8')) as Record<string, { sha256: string; source: string }>
for (const [f, m] of Object.entries(manifest)) {
  const p = join(VENDOR, f)
  if (!existsSync(p)) throw new Error(`${f} manquant — télécharger : ${m.source}`)
  const h = createHash('sha256').update(readFileSync(p)).digest('hex')
  if (h !== m.sha256) throw new Error(`${f} : empreinte SHA-256 inattendue`)
  console.log(`  ✓ ${f}`)
}

if (!process.argv.includes('--skip-graphs')) {
  step('Compilation des graphes (genshin-ts)')
  execFileSync(join(ROOT, 'node_modules/.bin/gsts'), ['--noinject'], { cwd: ROOT, stdio: 'inherit' })
}

step('Construction du niveau')
const { gil, report } = buildLevel(VENDOR)
console.log(
  `  terminaux ${report.terminals.length}, décor ${report.decor.length}, préfabriqués d'ennemis ${report.enemies.length}, HUD ${report.hud.length}, instances joueur ${report.playerInstances}`
)

step('Injection des graphes')
const bytes = injectGraphs(gil.toBytes(), join(ROOT, 'build/graphs/graphs'), {
  terminal: GRAPH.terminal,
  arena: GRAPH.arena,
  enemy: GRAPH.enemy,
  character: GRAPH.character
})

step('Validation structurelle')
const checks = verifyLevel(bytes, report.enemies.length)
let failed = 0
for (const c of checks) {
  console.log(`  ${c.ok ? '✓' : '✗'} ${c.name}${c.detail ? ` (${c.detail})` : ''}`)
  if (!c.ok) failed++
}
if (failed) throw new Error(`${failed} contrôle(s) en échec — fichier non écrit`)

mkdirSync(DIST, { recursive: true })
writeFileSync(OUT, bytes)
writeFileSync(join(DIST, 'GUIDE.md'), renderGuide())
const sha = createHash('sha256').update(bytes).digest('hex')
writeFileSync(
  join(DIST, 'build-report.json'),
  JSON.stringify({ file: 'DPS_Arena_Duo.gil', bytes: bytes.length, sha256: sha, report, checks }, null, 2) + '\n'
)
console.log(`\n✔ ${OUT} (${bytes.length} octets, sha256 ${sha.slice(0, 16)}…)`)
