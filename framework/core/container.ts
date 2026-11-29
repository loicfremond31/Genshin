/**
 * container.ts — enveloppe des fichiers .gil / .gia (20 octets d'en-tête + charge protobuf + 4 octets de fin, big-endian).
 *   [taille-4][version=1][0x0326][type 2=gil 3=gia][taille charge][charge][0x0679]
 * Format documenté par miliastra-ugc (references/formats/container.md) et vérifié sur 50 sauvegardes officielles.
 */
export const HEAD_TAG = 0x0326
export const TAIL_TAG = 0x0679
export const KIND_GIL = 2
export const KIND_GIA = 3

export interface Container {
  version: number
  kind: number
  payload: Uint8Array
}

export function readContainer(buf: Uint8Array): Container {
  if (buf.length < 24) throw new Error('fichier trop court')
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  const total = dv.getUint32(0)
  const version = dv.getUint32(4)
  const head = dv.getUint32(8)
  const kind = dv.getUint32(12)
  const plen = dv.getUint32(16)
  const tail = dv.getUint32(buf.length - 4)
  if (head !== HEAD_TAG || tail !== TAIL_TAG) throw new Error('balises d’en-tête/fin invalides')
  if (total !== buf.length - 4) throw new Error(`taille déclarée ${total} ≠ ${buf.length - 4}`)
  if (plen !== buf.length - 24) throw new Error(`taille de charge ${plen} ≠ ${buf.length - 24}`)
  return { version, kind, payload: buf.subarray(20, buf.length - 4) }
}

export function writeContainer(c: Container): Uint8Array {
  const out = new Uint8Array(c.payload.length + 24)
  const dv = new DataView(out.buffer)
  dv.setUint32(0, out.length - 4)
  dv.setUint32(4, c.version)
  dv.setUint32(8, HEAD_TAG)
  dv.setUint32(12, c.kind)
  dv.setUint32(16, c.payload.length)
  out.set(c.payload, 20)
  dv.setUint32(out.length - 4, TAIL_TAG)
  return out
}
