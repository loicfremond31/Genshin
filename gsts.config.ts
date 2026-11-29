import type { GstsConfig } from 'genshin-ts'

/** Compilation des graphes de nœuds (TypeScript → .gs.ts → IR JSON → .gia). */
const config: GstsConfig = {
  compileRoot: './src',
  entries: ['./graphs'],
  outDir: './build/graphs'
}

export default config
