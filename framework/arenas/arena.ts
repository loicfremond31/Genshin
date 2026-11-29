/**
 * Arena Manager — terminaux à onglets, accueil et décor, construits en clonant l'entité officielle
 * « 修改玩家能量 » (torche + composant onglets + graphe) de la sauvegarde classique.
 */
import { BASE_TERMINAL, MAX_TABS_PER_ENTITY } from '../core/base.ts'
import { all, type Field, first, getInt, req, setField, sub, V } from '../core/protowire.ts'
import { cloneRec, findComp, Gil, graphMountPayload, type Rec, removeComp, reqComp, setEntityBase, setName, setTransform } from '../core/gil.ts'
import type { DecorItem, Marker, TabDef, TerminalDef } from '../core/types.ts'
import { addNameplate, loadNameplateParts, makeNameplate } from './nameplates.ts'

export { removeComp }

/** Composant « onglets » (type 17, charge #27) : zone de déclenchement + liste d'onglets. */
export function tabsPayload(base: Field[], tabs: TabDef[]): Field {
  if (tabs.length > MAX_TABS_PER_ENTITY) throw new Error(`${tabs.length} onglets > limite ${MAX_TABS_PER_ENTITY}`)
  const area = first(base, 1)
  const items = tabs.map((t) =>
    V.msg(2, V.int(1, t.id), V.str(2, t.text), V.int(3, 1), V.int(4, 1), V.int(5, 1), V.str(6, ''), V.str(503, `${t.text}  序号: ${t.id}`), V.int(504, 13))
  )
  const rest = base.filter((f) => f.no !== 1 && f.no !== 2)
  return V.msg(27, ...(area ? [area] : []), ...items, ...rest)
}

export interface TerminalOptions {
  vendorDir: string
  terminals: TerminalDef[]
  firstGuid: number
  graph: number
  /** plaques de nom (texte personnalisé : niveau d'artisan 3) */
  nameplates: boolean
  firstNameplateId: number
}

export function buildTerminals(gil: Gil, o: TerminalOptions): number[] {
  const proto = gil.entity(BASE_TERMINAL)
  const parts = o.nameplates ? loadNameplateParts(o.vendorDir) : undefined
  return o.terminals.map((def, i) => {
    const guid = o.firstGuid + i
    const r = cloneRec(proto)
    setField(r, V.int(1, guid))
    setName(r, 5, `Terminal — ${def.name}`)
    if (def.marker) setEntityBase(r, def.marker.prefab)
    setTransform(r, 6, def.pos, def.yaw)
    setField(reqComp(r, 6, 3), graphMountPayload([o.graph]))
    const tabs = reqComp(r, 7, 17)
    setField(tabs, tabsPayload(sub(req(tabs, 27)), def.tabs))
    removeComp(r, 7, 21)
    removeComp(r, 7, 27)
    if (parts) addNameplate(r, makeNameplate(parts, def.name, o.firstNameplateId + i))
    gil.addEntity(r)
    gil.registerAsset(3, 200, guid)
    return guid
  })
}

export interface WelcomeOptions {
  vendorDir: string
  name: string
  marker: Marker
  pos: [number, number, number]
  tabs: TabDef[]
  graph: number
  nameplate: boolean
  nameplateId: number
}

/** L'entité officielle d'origine devient le terminal d'accueil. À appeler AVANT de cloner terminaux et décor. */
export function setupWelcome(gil: Gil, o: WelcomeOptions): void {
  const r = gil.entity(BASE_TERMINAL)
  setName(r, 5, o.name)
  setEntityBase(r, o.marker.prefab)
  setTransform(r, 6, o.pos)
  const tabs = reqComp(r, 7, 17)
  setField(tabs, tabsPayload(sub(req(tabs, 27)), o.tabs))
  setField(reqComp(r, 6, 3), graphMountPayload([o.graph]))
  if (o.nameplate) addNameplate(r, makeNameplate(loadNameplateParts(o.vendorDir), o.name, o.nameplateId))
}

export interface DecorOptions {
  vendorDir: string
  items: DecorItem[]
  firstGuid: number
  nameplates: boolean
  firstNameplateId: number
}

export function buildDecor(gil: Gil, o: DecorOptions): number[] {
  const proto = gil.entity(BASE_TERMINAL)
  const parts = o.nameplates ? loadNameplateParts(o.vendorDir) : undefined
  return o.items.map((d, i) => {
    const guid = o.firstGuid + i
    const r = cloneRec(proto)
    setField(r, V.int(1, guid))
    setEntityBase(r, d.prefab)
    setName(r, 5, d.name)
    setTransform(r, 6, d.pos, d.yaw ?? 0, d.scale)
    setField(reqComp(r, 6, 3), V.str(13, '')) // pas de graphe
    if (d.hp !== undefined) {
      // composant 7 : attributs de combat de base, #1 = PV de base
      const combat = sub(reqComp(r, 6, 7).find((f) => f.no === 17)!)
      setField(combat, V.f32(1, d.hp))
    }
    const tabs = findComp(r, 7, 17)
    if (tabs) setField(tabs, V.str(27, ''))
    removeComp(r, 7, 17) // pas d'onglets
    removeComp(r, 7, 21)
    removeComp(r, 7, 27)
    if (parts && d.label) addNameplate(r, makeNameplate(parts, d.name, o.firstNameplateId + i))
    gil.addEntity(r)
    gil.registerAsset(3, 200, guid)
    return guid
  })
}

/** Couronne décorative autour d'un centre (alternance de préfabriqués). */
export function ringDecor(
  center: readonly number[],
  radius: number,
  n: number,
  pieces: { prefab: number; scale?: [number, number, number]; name: string }[]
): DecorItem[] {
  const items: DecorItem[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const p = pieces[i % pieces.length]
    items.push({
      prefab: p.prefab,
      pos: [+(center[0] + Math.cos(a) * radius).toFixed(2), center[1] ?? 0, +(center[2] + Math.sin(a) * radius).toFixed(2)],
      yaw: +((-a * 180) / Math.PI + 90).toFixed(1),
      scale: p.scale,
      name: p.name
    })
  }
  return items
}

/** Arc de terminaux (rayon r, angles en degrés) — positions et orientation. */
export function arcLayout(n: number, r: number, fromDeg = 190, toDeg = 350): { pos: [number, number, number]; yaw: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const deg = n === 1 ? (fromDeg + toDeg) / 2 : fromDeg + ((toDeg - fromDeg) * i) / (n - 1)
    const a = (deg * Math.PI) / 180
    return { pos: [+(Math.cos(a) * r).toFixed(2), 0, +(Math.sin(a) * r).toFixed(2)] as [number, number, number], yaw: +(270 - deg).toFixed(1) }
  })
}

/** Découpe une liste d'onglets en terminaux de MAX_TABS_PER_ENTITY au plus. */
export function chunkTabs(name: string, tabs: TabDef[], max = MAX_TABS_PER_ENTITY): { name: string; tabs: TabDef[] }[] {
  const n = Math.ceil(tabs.length / max)
  const size = Math.ceil(tabs.length / n)
  return Array.from({ length: n }, (_, i) => ({ name: n === 1 ? name : `${name} (${i + 1}/${n})`, tabs: tabs.slice(i * size, (i + 1) * size) }))
}

export function tabCount(e: Rec): number {
  const c = findComp(e, 7, 17)
  const p = c?.find((f) => f.no === 27)
  return p && (p.raw?.length || p.msg?.length) ? all(sub(p), 2).length : 0
}

export function entityBase(e: Rec): number {
  return getInt(e, 8)!
}
