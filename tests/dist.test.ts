import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { verifyLevel } from '../src/build/verify.ts'
import { ENEMIES, RESIST_SETS } from '../src/config/config.ts'

const OUT = new URL('../dist/DPS_Arena_Duo.gil', import.meta.url).pathname

test('dist/DPS_Arena_Duo.gil passe tous les contrôles structurels', { skip: !existsSync(OUT) && 'lancer npm run build' }, () => {
  const checks = verifyLevel(readFileSync(OUT), ENEMIES.length * RESIST_SETS.length * 2)
  const failed = checks.filter((c) => !c.ok)
  assert.deepEqual(failed, [])
})
