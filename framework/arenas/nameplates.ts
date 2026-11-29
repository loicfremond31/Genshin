/**
 * Plaques de nom (铭牌) en français au-dessus des terminaux.
 *
 * Gabarit : préfabriqué « 功能示例1 » (0x40400002) de la sauvegarde officielle « 铭牌与气泡对话 »
 * (tutoriel 3.11) — composant surchargé type 27 (plaque, charge #38) + type 21 (points d'accroche
 * personnalisés, charge #32, point « 头顶 » id 1001 auquel la plaque est accrochée, #603 = 1001).
 * Adaptations : indicateur de navigation retiré (#510, #511), contenu icône seule retiré, rayon de
 * visibilité 15 m, texte = nom du terminal, identifiant de configuration (#604 #2) unique par plaque.
 *
 * Le tutoriel précise que l'affichage de texte personnalisé (« 自定义文本外显 ») se débloque à un
 * certain niveau d'artisan (奇匠) : sans ce niveau, le texte peut ne pas s'afficher en jeu.
 */
import { join } from 'node:path'
import { type Field, getInt, setField, sub, V } from '../core/protowire.ts'
import { cloneRec, findComp, Gil } from '../core/gil.ts'

const SRC_TEMPLATE = 0x40400002
export const FIRST_NAMEPLATE_ID = 0x44000100
const HEAD_OFFSET_Y = 2.6

export function loadNameplateParts(vendorDir: string): { plate: Field[]; anchor: Field[] } {
  const g = Gil.load(join(vendorDir, 'nameplate.gil'))
  const t = g.template(SRC_TEMPLATE)
  const plate = findComp(t, 8, 27)
  const anchor = findComp(t, 8, 21)
  if (!plate || !anchor) throw new Error('gabarit de plaque de nom introuvable')
  return { plate: cloneRec(plate), anchor: cloneRec(anchor) }
}

export function makeNameplate(parts: { plate: Field[]; anchor: Field[] }, text: string, id: number) {
  const plate = cloneRec(parts.plate)
  const cfg = sub(sub(plate.find((f) => f.no === 38)!).find((f) => f.no === 501)!)
  // retire l'indicateur de navigation
  for (let i = cfg.length - 1; i >= 0; i--) if (cfg[i].no === 510 || cfg[i].no === 511) cfg.splice(i, 1)
  // garde le premier contenu (texte + icône), retire le second (icône seule)
  const contents = cfg.filter((f) => f.no === 512)
  if (contents.length < 1) throw new Error('contenu de plaque absent')
  for (const c of contents.slice(1)) cfg.splice(cfg.indexOf(c), 1)
  const textBox = sub(sub(contents[0]).find((f) => f.no === 502)!)
  setField(textBox, V.msg(503, V.f32(501, 260), V.f32(502, 40)))
  setField(textBox, V.msg(504, V.str(501, text)))
  setField(cfg, V.f32(505, 15)) // rayon de visibilité
  setField(cfg, V.str(602, `Plaque — ${text}`))
  const ref = sub(cfg.find((f) => f.no === 604)!)
  setField(ref, V.int(2, id))
  // point d'accroche « 头顶 » au-dessus de la torche
  const anchor = cloneRec(parts.anchor)
  const pt = sub(sub(anchor.find((f) => f.no === 32)!).find((f) => f.no === 501)!)
  setField(pt, V.msg(2, V.f32(2, HEAD_OFFSET_Y)))
  return { plate, anchor }
}

/** Ajoute plaque + point d'accroche aux composants surchargés (#7) d'une entité. */
export function addNameplate(entity: Field[], np: { plate: Field[]; anchor: Field[] }): void {
  for (const type of [21, 27]) {
    const i = entity.findIndex((f) => f.no === 7 && getInt(sub(f), 1) === type)
    if (i >= 0) entity.splice(i, 1)
  }
  const last = entity.map((f) => f.no).lastIndexOf(7)
  entity.splice(last + 1, 0, V.msg(7, ...np.anchor), V.msg(7, ...np.plate))
}

export function nameplateText(e: Field[]): string | undefined {
  const c = findComp(e, 7, 27)
  if (!c) return undefined
  const cfg = sub(sub(c.find((f) => f.no === 38)!).find((f) => f.no === 501)!)
  const tb = sub(sub(cfg.find((f) => f.no === 512)!).find((f) => f.no === 502)!)
  return new TextDecoder().decode(sub(tb.find((f) => f.no === 504)!).find((f) => f.no === 501)!.raw)
}
