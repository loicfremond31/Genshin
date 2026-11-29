/**
 * Paradisia Framework — outil en ligne de commande.
 *
 *   npm run levels:list                    liste les niveaux (version, état, fichier)
 *   npm run build:level -- <id|numéro>     génère un niveau dans dist/
 *   npm run build:all                      génère tous les niveaux
 *   npm run validate:all                   valide tous les fichiers de dist/ (structure, limites, artisan)
 *   npm run validate -- <fichier.gil>      validation générique d'un fichier quelconque
 *   npm run compatibility                  matrice de compatibilité pour le niveau d'artisan configuré
 *   npm run create:level -- <NN> <id> "<nom fr>" "<nom en>"   crée un niveau depuis templates/level
 *
 * Options : --artisan=N (remplace paradisia.config.ts), --lang=fr|en, --skip-graphs
 */
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PARADISIA } from '../paradisia.config.ts'
import { capabilities, FEATURES, isAvailable } from '../framework/compatibility/artisan.ts'
import { buildLevel, discoverLevels, DIST, ROOT, VENDOR, type DiscoveredLevel } from '../framework/build/pipeline.ts'
import { verifyLevel } from '../framework/build/verify.ts'
import { Gil } from '../framework/core/gil.ts'
import { MAX_TABS_PER_ENTITY } from '../framework/core/base.ts'
import { tabCount } from '../framework/arenas/arena.ts'
import { all, sub } from '../framework/core/protowire.ts'
import { graphGuid } from '../framework/core/gil.ts'

const args = process.argv.slice(2)
const flag = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const positional = args.filter((a) => !a.startsWith('--'))
const cmd = positional.shift()
const artisan = Number(flag('artisan') ?? PARADISIA.artisanLevel)
const lang = (flag('lang') ?? PARADISIA.lang) as 'fr' | 'en'
const skipGraphs = args.includes('--skip-graphs')

function find(levels: DiscoveredLevel[], key: string): DiscoveredLevel {
  const l = levels.find((x) => x.module.meta.id === key || String(x.module.meta.number) === key || x.module.meta.number === Number(key))
  if (!l) throw new Error(`niveau inconnu : ${key} (voir npm run levels:list)`)
  return l
}

function printChecks(checks: { name: string; ok: boolean; detail?: string }[]) {
  for (const c of checks) console.log(`  ${c.ok ? '✓' : '✗'} ${c.name}${c.detail ? ` (${c.detail})` : ''}`)
}

async function main() {
  const levels = await discoverLevels()
  switch (cmd) {
    case 'list': {
      console.log(`Niveau d’artisan configuré : ${artisan} — édition ${capabilities(artisan).edition}\n`)
      for (const l of levels) {
        const m = l.module.meta
        const built = existsSync(join(DIST, m.file)) ? '✔ généré' : '— non généré'
        console.log(`${String(m.number).padStart(2, '0')}  ${m.id.padEnd(20)} v${m.version.padEnd(7)} ${m.status.padEnd(26)} ${m.file}  ${built}`)
      }
      break
    }
    case 'build': {
      const l = find(levels, positional[0] ?? '')
      run(l)
      break
    }
    case 'build-all':
      for (const l of levels) run(l)
      break
    case 'validate': {
      const f = positional[0]
      if (!f) throw new Error('usage : validate <fichier.gil>')
      genericValidate(f)
      break
    }
    case 'validate-all': {
      let bad = 0
      for (const l of levels) {
        const f = join(DIST, l.module.meta.file)
        console.log(`\n▶ ${l.module.meta.file}`)
        if (!existsSync(f)) {
          console.log('  — non généré')
          continue
        }
        const a = l.module.assemble({ vendorDir: VENDOR, caps: capabilities(artisan), lang })
        const checks = verifyLevel(readFileSync(f), a.expect)
        printChecks(checks)
        bad += checks.filter((c) => !c.ok).length
      }
      if (bad) process.exitCode = 1
      break
    }
    case 'compatibility': {
      const caps = capabilities(artisan)
      console.log(`Niveau d’artisan : ${artisan} → édition ${caps.edition}\n`)
      for (const f of FEATURES) {
        const ok = isAvailable(f.id, artisan)
        const lvl = f.minLevel === null ? (f.status === 'inconnu' ? '?' : '—') : `≥ ${f.minLevel}`
        console.log(`${f.status === 'inconnu' ? '?' : ok ? '✓' : '✗'} ${f.label}  [niveau ${lvl}, ${f.status}]`)
        if (!ok && f.fallback) console.log(`    → remplacement : ${f.fallback}`)
      }
      break
    }
    case 'create': {
      const [num, id, frRaw, enRaw] = positional
      // apostrophe typographique : les noms sont insérés dans des chaînes entre apostrophes droites
      const fr = frRaw?.replace(/'/g, '’')
      const en = enRaw?.replace(/'/g, '’')
      if (!num || !id || !fr || !en) throw new Error('usage : create <NN> <id> "<nom fr>" "<nom en>"')
      const dir = join(ROOT, 'levels', `${num.padStart(2, '0')}-${id}`)
      if (existsSync(dir)) throw new Error(`${dir} existe déjà`)
      cpSync(join(ROOT, 'templates/level'), dir, { recursive: true })
      const file = `${num.padStart(2, '0')}_${en.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '')}.gil`
      const walk = (d: string) => {
        for (const e of readdirSync(d)) {
          const p = join(d, e)
          if (statSync(p).isDirectory()) walk(p)
          else {
            const s = readFileSync(p, 'utf8')
              .replaceAll('__ID__', id)
              .replaceAll('__NUMBER__', String(Number(num)))
              .replaceAll('__FILE__', file)
              .replaceAll('__NAME_FR__', fr)
              .replaceAll('__NAME_EN__', en)
            writeFileSync(p, s)
            if (p.endsWith('.tpl')) renameSync(p, p.slice(0, -4))
          }
        }
      }
      walk(dir)
      console.log(`Niveau créé : ${dir}\nGénérer : npm run build:level -- ${id}`)
      break
    }
    default:
      console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 14).join('\n'))
  }
}

function run(l: DiscoveredLevel) {
  console.log(`\n▶ ${l.module.meta.file} — niveau d’artisan ${artisan} (${capabilities(artisan).edition})`)
  const r = buildLevel(l, artisan, lang, { skipGraphs })
  printChecks(r.checks)
  console.log(`✔ ${r.file} (${r.bytes} octets, sha256 ${r.sha256.slice(0, 16)}…)`)
}

/** Validation sans connaître le niveau : enveloppe, mode, graphes, limites. */
function genericValidate(file: string) {
  const bytes = readFileSync(file)
  const gil = new Gil(bytes)
  const checks = [
    { name: 'enveloppe et ré-encodage identique', ok: Buffer.compare(Buffer.from(gil.toBytes()), bytes) === 0 },
    { name: 'nom du niveau', ok: gil.levelName.length > 0, detail: gil.levelName },
    { name: 'mode', ok: true, detail: gil.isClassic ? 'classique' : '超限' },
    { name: 'graphes', ok: true, detail: all(gil.section(10), 1).map((g) => '0x' + graphGuid(sub(g)).toString(16)).join(', ') },
    { name: `≤ ${MAX_TABS_PER_ENTITY} onglets par entité`, ok: gil.entities().every((e) => tabCount(e) <= MAX_TABS_PER_ENTITY) }
  ]
  printChecks(checks)
  if (checks.some((c) => !c.ok)) process.exitCode = 1
}

main().catch((e) => {
  console.error(`✗ ${e instanceof Error ? e.message : e}`)
  process.exit(1)
})
