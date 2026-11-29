import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { readContainer, writeContainer } from '../framework/core/container.ts'
import { decode, encode, tryDeep, V } from '../framework/core/protowire.ts'

const VENDOR = new URL('../vendor/official/', import.meta.url).pathname

test('les sauvegardes officielles sont ré-encodées à l’octet près (décodage profond)', () => {
  for (const f of readdirSync(VENDOR).filter((x) => x.endsWith('.gil'))) {
    const b = readFileSync(VENDOR + f)
    const c = readContainer(b)
    const m = decode(c.payload)
    tryDeep(m)
    assert.equal(Buffer.compare(Buffer.from(writeContainer({ ...c, payload: encode(m) })), b), 0, f)
  }
})

test('varint 64 bits et flottants', () => {
  const m = [V.int(1, 0xffffffffn), V.int(2, -1n), V.f32(3, 1.5), V.str(4, 'é')]
  const d = decode(encode(m))
  assert.equal(d[0].int, 0xffffffffn)
  assert.equal(d[1].int, 0xffffffffffffffffn)
  assert.deepEqual([...d[2].raw!], [0, 0, 0xc0, 0x3f])
  assert.equal(new TextDecoder().decode(d[3].raw), 'é')
})

test('l’enveloppe rejette un fichier corrompu', () => {
  const b = Buffer.from(readFileSync(VENDOR + 'classic.gil'))
  b[9] ^= 0xff
  assert.throws(() => readContainer(b))
})
