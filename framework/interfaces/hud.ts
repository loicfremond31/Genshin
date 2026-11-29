/**
 * UI Manager (côté niveau) : HUD en zones de texte ajoutées à la disposition par défaut.
 *
 * Gabarit : la zone de texte officielle de « 制作我的第一个奇域组件 - 文本框 » (modèle 0x4000000f +
 * instance 0x40000010 dans « 默认布局 »), dont le texte interpole une variable joueur : {1:ps.积分值}.
 * Les valeurs affichées sont des variables entières du joueur (hud_*), mises à jour par le graphe Arène.
 */
import { join } from 'node:path'
import { all, type Field, first, getInt, req, setField, sub, V } from '../core/protowire.ts'
import { cloneRec, Gil } from '../core/gil.ts'

const TB_TEMPLATE = 0x4000000f
const TB_INSTANCE = 0x40000010
const DEFAULT_LAYOUT = 0x40000001

export interface HudBox {
  name: string
  text: string
  x: number
  y: number
  w: number
  h: number
  font: number
}

/** Interpolation d'une variable entière du joueur dans une zone de texte (syntaxe officielle). */
export const pv = (n: string) => `{1:ps.${n}}`

function packed(raw: Uint8Array | undefined): number[] {
  const out: number[] = []
  if (!raw) return out
  let i = 0
  while (i < raw.length) {
    let v = 0
    let shift = 0
    for (;;) {
      const b = raw[i++]
      v += (b & 0x7f) * 2 ** shift
      shift += 7
      if (!(b & 0x80)) break
    }
    out.push(v)
  }
  return out
}

function pack(no: number, values: number[]): Field {
  const bytes: number[] = []
  for (let v of values) {
    do {
      let b = v % 128
      v = Math.floor(v / 128)
      if (v) b |= 0x80
      bytes.push(b)
    } while (v)
  }
  return V.bytes(no, Uint8Array.from(bytes))
}

function setNodeGuid(node: Field[], guid: number): void {
  setField(node, V.int(501, guid))
  // info #502 type 1 → #11 {#501 guid} répète le GUID du nœud
  for (const info of all(node, 502).map(sub)) {
    if (getInt(info, 501) === 1) setField(info, V.msg(11, V.int(501, guid)))
  }
}

function findNode(ui: Field[], guid: number): Field[] {
  const n = all(ui, 502)
    .map(sub)
    .find((x) => getInt(x, 501) === guid)
  if (!n) throw new Error(`contrôle 0x${guid.toString(16)} introuvable`)
  return n
}

/** Renseigne le texte, la taille de police, la position et la taille (plate-forme 0 = PC) d'un nœud de texte. */
function styleText(node: Field[], box: HudBox): void {
  for (const slot of all(node, 505).map(sub)) {
    const t = getInt(slot, 501)
    if (t === 2) setField(slot, V.msg(12, V.str(501, box.name))) // nom du contrôle
    if (t === 9) {
      const inner = sub(req(slot, 503))
      setField(inner, V.msg(19, V.int(502, box.font), V.msg(505, V.str(501, box.text))))
    }
    if (t === 1) {
      // disposition : #503 {#13 {#12 {#501 [plates-formes]…}}}
      const lay = sub(req(sub(req(sub(req(slot, 503)), 13)), 12))
      const plats = all(lay, 501).map(sub)
      const pc = sub(req(plats[0], 502))
      setField(pc, V.msg(504, V.f32(501, box.x), V.f32(502, box.y)))
      setField(pc, V.msg(505, V.f32(501, box.w), V.f32(502, box.h)))
    }
  }
}

export function buildHud(gil: Gil, o: { vendorDir: string; boxes: HudBox[]; templateGuid: number; instanceGuids: readonly number[] }): number[] {
  const { vendorDir } = o
  const HUD = o.boxes
  const HUD_TEMPLATE_GUID = o.templateGuid
  const HUD_INSTANCE_GUIDS = o.instanceGuids
  const src = Gil.load(join(vendorDir, 'textbox.gil'))
  const sui = src.section(9)
  const tpl = cloneRec(findNode(sui, TB_TEMPLATE))
  const inst = findNode(sui, TB_INSTANCE)
  const ui = gil.section(9)
  const used = gil.usedGuids()
  for (const g of [HUD_TEMPLATE_GUID, ...HUD_INSTANCE_GUIDS])
    if (used.has(g)) throw new Error(`GUID d'interface 0x${g.toString(16)} déjà pris`)

  setNodeGuid(tpl, HUD_TEMPLATE_GUID)
  styleText(tpl, { ...HUD[0], name: 'HUD_Modele' })
  ui.push(V.msg(502, ...tpl))

  const layout = findNode(ui, DEFAULT_LAYOUT)
  const children = packed(first(layout, 503)?.raw)
  HUD.forEach((box, i) => {
    const guid = HUD_INSTANCE_GUIDS[i]
    const n = cloneRec(inst)
    setNodeGuid(n, guid)
    // lien vers le modèle (#502 type 3 → #13 {#501 modèle})
    for (const info of all(n, 502).map(sub)) {
      if (getInt(info, 501) === 3) setField(info, V.msg(13, V.int(501, HUD_TEMPLATE_GUID)))
    }
    setField(n, V.int(504, DEFAULT_LAYOUT))
    styleText(n, box)
    ui.push(V.msg(502, ...n))
    children.push(guid)
  })
  setField(layout, pack(503, children))
  // racines (#501, empaqueté) : le modèle de zone de texte y figure dans l'original
  const roots = packed(first(ui, 501)?.raw)
  roots.unshift(HUD_TEMPLATE_GUID)
  setField(ui, pack(501, roots))
  return HUD.map((_, i) => HUD_INSTANCE_GUIDS[i])
}

export { packed }
