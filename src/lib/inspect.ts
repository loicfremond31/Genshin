/** inspect.ts — rendu texte d'un arbre protobuf (outil de diagnostic, utilisé par scripts/inspect.ts). */
import { type Field, tryDeep } from './protowire.ts'

const td = new TextDecoder('utf-8', { fatal: true })

function asText(raw: Uint8Array): string | undefined {
  if (raw.length === 0) return ''
  try {
    const s = td.decode(raw)
    if (/^[\P{C}\n\t\r]*$/u.test(s)) return s
  } catch {
    /* pas du texte */
  }
  return undefined
}

export function render(msg: Field[], indent = 0, maxDepth = 99): string {
  tryDeep(msg)
  const pad = '  '.repeat(indent)
  let out = ''
  for (const f of msg) {
    if (f.wt === 0) {
      const v = f.int!
      out += `${pad}#${f.no}: ${v}${v > 255n ? ` (0x${v.toString(16)})` : ''}\n`
    } else if (f.wt === 5) {
      const dv = new DataView(f.raw!.buffer, f.raw!.byteOffset, 4)
      out += `${pad}#${f.no}: f32 ${+dv.getFloat32(0, true).toPrecision(7)}\n`
    } else if (f.wt === 1) {
      const dv = new DataView(f.raw!.buffer, f.raw!.byteOffset, 8)
      out += `${pad}#${f.no}: f64 ${dv.getFloat64(0, true)}\n`
    } else if (f.msg && f.msg.length && indent < maxDepth) {
      out += `${pad}#${f.no} {\n${render(f.msg, indent + 1, maxDepth)}${pad}}\n`
    } else {
      const t = asText(f.raw ?? new Uint8Array())
      out += t !== undefined ? `${pad}#${f.no}: ${JSON.stringify(t)}\n` : `${pad}#${f.no}: <${f.raw!.length} octets>\n`
    }
  }
  return out
}
