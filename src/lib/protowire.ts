/**
 * protowire.ts — codec protobuf « wire format » générique et sans perte.
 *
 * Les fichiers .gil/.gia sont des messages protobuf dont le schéma n'est que
 * partiellement connu. Ce codec ne dépend d'aucun schéma : chaque champ est
 * conservé tel quel (numéro, type filaire, octets bruts). Les sous-messages
 * sont décodés à la demande. Ré-encoder un arbre non modifié reproduit le
 * fichier d'origine à l'octet près (vérifié par tests/protowire.test.ts).
 */

export type WireType = 0 | 1 | 2 | 5

export interface Field {
  no: number
  wt: WireType
  /** varint (wt 0) */
  int?: bigint
  /** fixed64 / fixed32 / bytes (wt 1, 5, 2) */
  raw?: Uint8Array
  /** sous-message décodé (wt 2), prioritaire sur raw à l'encodage */
  msg?: Field[]
}

export class WireError extends Error {}

function readVarint(buf: Uint8Array, pos: number): [bigint, number] {
  let result = 0n
  let shift = 0n
  for (;;) {
    if (pos >= buf.length) throw new WireError('varint tronqué')
    const b = buf[pos++]
    result |= BigInt(b & 0x7f) << shift
    if ((b & 0x80) === 0) return [result, pos]
    shift += 7n
    if (shift > 70n) throw new WireError('varint trop long')
  }
}

function writeVarint(out: number[], v: bigint): void {
  if (v < 0n) v = BigInt.asUintN(64, v)
  do {
    let b = Number(v & 0x7fn)
    v >>= 7n
    if (v !== 0n) b |= 0x80
    out.push(b)
  } while (v !== 0n)
}

/** Décode un message. Lève WireError si les octets ne forment pas un message valide. */
export function decode(buf: Uint8Array): Field[] {
  const fields: Field[] = []
  let pos = 0
  while (pos < buf.length) {
    const [key, p1] = readVarint(buf, pos)
    pos = p1
    const no = Number(key >> 3n)
    const wt = Number(key & 7n)
    if (no <= 0) throw new WireError('numéro de champ invalide')
    switch (wt) {
      case 0: {
        const [v, p2] = readVarint(buf, pos)
        pos = p2
        fields.push({ no, wt: 0, int: v })
        break
      }
      case 1:
        if (pos + 8 > buf.length) throw new WireError('fixed64 tronqué')
        fields.push({ no, wt: 1, raw: buf.subarray(pos, pos + 8) })
        pos += 8
        break
      case 2: {
        const [len, p2] = readVarint(buf, pos)
        pos = p2
        const end = pos + Number(len)
        if (end > buf.length) throw new WireError('longueur hors limites')
        fields.push({ no, wt: 2, raw: buf.subarray(pos, end) })
        pos = end
        break
      }
      case 5:
        if (pos + 4 > buf.length) throw new WireError('fixed32 tronqué')
        fields.push({ no, wt: 5, raw: buf.subarray(pos, pos + 4) })
        pos += 4
        break
      default:
        throw new WireError(`type filaire ${wt} non pris en charge`)
    }
  }
  return fields
}

export function encode(fields: Field[]): Uint8Array {
  const out: number[] = []
  encodeInto(out, fields)
  return Uint8Array.from(out)
}

function encodeInto(out: number[], fields: Field[]): void {
  for (const f of fields) {
    writeVarint(out, (BigInt(f.no) << 3n) | BigInt(f.wt))
    switch (f.wt) {
      case 0:
        writeVarint(out, f.int ?? 0n)
        break
      case 1:
      case 5:
        for (const b of f.raw!) out.push(b)
        break
      case 2: {
        const body = f.msg ? encode(f.msg) : f.raw!
        writeVarint(out, BigInt(body.length))
        for (const b of body) out.push(b)
        break
      }
    }
  }
}

// ---------------------------------------------------------------- helpers

/** Renvoie (et met en cache) le sous-message décodé d'un champ LEN. */
export function sub(f: Field): Field[] {
  if (f.wt !== 2) throw new WireError(`champ #${f.no} n'est pas un message`)
  if (!f.msg) f.msg = decode(f.raw ?? new Uint8Array())
  return f.msg
}

export function all(msg: Field[], no: number): Field[] {
  return msg.filter((f) => f.no === no)
}

export function first(msg: Field[], no: number): Field | undefined {
  return msg.find((f) => f.no === no)
}

export function req(msg: Field[], no: number): Field {
  const f = first(msg, no)
  if (!f) throw new WireError(`champ #${no} absent`)
  return f
}

/** Navigue par chemin de numéros de champ : path(msg, 5, 1) = premier #5 puis son premier #1. */
export function path(msg: Field[], ...nos: number[]): Field {
  let cur = msg
  let f: Field | undefined
  for (const no of nos) {
    f = req(cur, no)
    cur = f.wt === 2 ? sub(f) : []
  }
  return f!
}

export function getInt(msg: Field[], no: number): number | undefined {
  const f = first(msg, no)
  return f?.int === undefined ? undefined : Number(f.int)
}

export function getStr(msg: Field[], no: number): string | undefined {
  const f = first(msg, no)
  if (!f || f.wt !== 2) return undefined
  return new TextDecoder().decode(f.msg ? encode(f.msg) : f.raw)
}

export function getF32(msg: Field[], no: number): number | undefined {
  const f = first(msg, no)
  if (!f || f.wt !== 5) return undefined
  return new DataView(f.raw!.buffer, f.raw!.byteOffset, 4).getFloat32(0, true)
}

export const V = {
  int: (no: number, v: number | bigint): Field => ({ no, wt: 0, int: BigInt(v) }),
  str: (no: number, s: string): Field => ({ no, wt: 2, raw: new TextEncoder().encode(s) }),
  bytes: (no: number, b: Uint8Array): Field => ({ no, wt: 2, raw: b }),
  msg: (no: number, ...children: Field[]): Field => ({ no, wt: 2, msg: children }),
  f32: (no: number, v: number): Field => {
    const raw = new Uint8Array(4)
    new DataView(raw.buffer).setFloat32(0, v, true)
    return { no, wt: 5, raw }
  }
}

/** Remplace (ou ajoute à la bonne place, ordre croissant) un champ scalaire unique. */
export function setField(msg: Field[], nf: Field): void {
  const i = msg.findIndex((f) => f.no === nf.no)
  if (i >= 0) {
    msg[i] = nf
    return
  }
  const j = msg.findIndex((f) => f.no > nf.no)
  if (j < 0) msg.push(nf)
  else msg.splice(j, 0, nf)
}

/** Copie profonde (les octets bruts sont partagés : ils ne sont jamais mutés). */
export function clone(msg: Field[]): Field[] {
  return msg.map((f) => ({ ...f, msg: f.msg ? clone(f.msg) : undefined }))
}

/** Matérialise tous les sous-messages décodables (pour l'inspection et la recherche). */
export function tryDeep(msg: Field[], depth = 64): void {
  if (depth <= 0) return
  for (const f of msg) {
    if (f.wt !== 2 || f.msg) continue
    try {
      const m = decode(f.raw!)
      if (m.length && encodeEquals(m, f.raw!)) {
        f.msg = m
        tryDeep(m, depth - 1)
      }
    } catch {
      /* chaîne ou octets bruts */
    }
  }
}

function encodeEquals(m: Field[], raw: Uint8Array): boolean {
  const e = encode(m)
  if (e.length !== raw.length) return false
  for (let i = 0; i < e.length; i++) if (e[i] !== raw[i]) return false
  return true
}

/** Remet les sous-messages issus de tryDeep sous forme brute s'ils n'ont pas été modifiés ⇒ inutile ici, encode() est déjà exact. */
