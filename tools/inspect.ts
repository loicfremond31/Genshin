/**
 * Usage : node --experimental-strip-types scripts/inspect.ts <fichier.gil|.gia> [chemin…]
 *   chemin = suite de numéros de champ, ex. « 5 » (entités) ; « 5:3 » = 4e occurrence du champ 5.
 */
import { readFileSync } from 'node:fs'
import { readContainer } from '../framework/core/container.ts'
import { decode, sub, type Field } from '../framework/core/protowire.ts'
import { render } from '../framework/core/inspect.ts'

const [file, ...segs] = process.argv.slice(2)
if (!file) {
  console.error('usage: inspect.ts <fichier> [no[:i] ...]')
  process.exit(1)
}
let msg: Field[] = decode(readContainer(readFileSync(file)).payload)
for (const s of segs) {
  const [no, i] = s.split(':').map(Number)
  const f = msg.filter((x) => x.no === no)[i || 0]
  if (!f) throw new Error(`segment ${s} introuvable`)
  msg = sub(f)
}
process.stdout.write(render(msg))
