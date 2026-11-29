/**
 * Arena — module « Arena » : terminaux de configuration et décor du sanctuaire.
 *
 * Tout est obtenu en clonant l'entité officielle « 修改玩家能量 » (torche élémentaire
 * munie d'un composant « onglets » et d'un graphe) de la sauvegarde classique.
 */
import {
  ARENA,
  BASE_TERMINAL,
  DECOR_PREFAB,
  FIRST_DECOR_GUID,
  FIRST_TERMINAL_GUID,
  GRAPH,
  type TerminalDef,
  TERMINALS,
  WELCOME_MARKER
} from '../config/config.ts'
import { all, type Field, first, getInt, req, setField, sub, V } from '../lib/protowire.ts'
import { cloneRec, findComp, Gil, graphMountPayload, type Rec, reqComp, setName, setTransform } from './gil.ts'
import { addNameplate, FIRST_NAMEPLATE_ID, loadNameplateParts, makeNameplate } from './nameplates.ts'

/** Composant « onglets » (type 17, charge #27) : zone de déclenchement + liste d'onglets. */
function tabsPayload(base: Field[], def: TerminalDef): Field {
  const area = first(base, 1)
  const tabs = def.tabs.map((t) =>
    V.msg(
      2,
      V.int(1, t.id),
      V.str(2, t.text),
      V.int(3, 1),
      V.int(4, 1),
      V.int(5, 1),
      V.str(6, ''),
      V.str(503, `${t.text}  序号: ${t.id}`),
      V.int(504, 13)
    )
  )
  const rest = base.filter((f) => f.no !== 1 && f.no !== 2)
  return V.msg(27, ...(area ? [area] : []), ...tabs, ...rest)
}

function setBase(r: Rec, base: number): void {
  setField(sub(req(r, 2)), V.int(1, base))
  setField(r, V.int(8, base))
}

export function buildTerminals(gil: Gil, vendorDir: string): number[] {
  const proto = gil.entity(BASE_TERMINAL)
  const parts = loadNameplateParts(vendorDir)
  const guids: number[] = []
  TERMINALS.forEach((def, i) => {
    const guid = FIRST_TERMINAL_GUID + i
    const r = cloneRec(proto)
    setField(r, V.int(1, guid))
    setName(r, 5, `Terminal — ${def.name}`)
    if (def.marker) setBase(r, def.marker.prefab)
    setTransform(r, 6, def.pos, def.yaw)
    const g = reqComp(r, 6, 3)
    setField(g, graphMountPayload([GRAPH.terminal]))
    const tabs = reqComp(r, 7, 17)
    setField(tabs, tabsPayload(sub(req(tabs, 27)), def))
    addNameplate(r, makeNameplate(parts, def.name, FIRST_NAMEPLATE_ID + 1 + i))
    gil.addEntity(r)
    gil.registerAsset(3, 200, guid)
    guids.push(guid)
  })
  return guids
}

/** L'entité officielle d'origine devient le terminal d'accueil (onglets d'aide). */
export function retireBaseTerminal(gil: Gil, vendorDir: string): void {
  const r = gil.entity(BASE_TERMINAL)
  addNameplate(r, makeNameplate(loadNameplateParts(vendorDir), 'Accueil — DPS Arena Duo', FIRST_NAMEPLATE_ID))
  setName(r, 5, 'Accueil — DPS Arena Duo')
  setBase(r, WELCOME_MARKER.prefab)
  setTransform(r, 6, [0, 0, -8.5])
  const tabs = reqComp(r, 7, 17)
  setField(
    tabs,
    tabsPayload(sub(req(tabs, 27)), {
      name: 'Accueil',
      pos: [0, 0, 0],
      yaw: 0,
      tabs: [
        { id: 91, text: 'Bienvenue ! Les terminaux règlent le combat, le chrono et les ennemis' },
        { id: 92, text: 'Afficher / masquer le HUD' }
      ]
    })
  )
  setField(reqComp(r, 6, 3), graphMountPayload([GRAPH.terminal]))
}

interface DecorItem {
  prefab: number
  pos: [number, number, number]
  yaw?: number
  scale?: [number, number, number]
  name: string
}

/** Décor : couronne de piliers et torches autour de la plate-forme (aucun obstacle dans la zone de combat). */
export function decorPlan(): DecorItem[] {
  const items: DecorItem[] = []
  const [cx, , cz] = ARENA.center
  const n = 16
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const x = +(cx + Math.cos(a) * ARENA.radius).toFixed(2)
    const z = +(cz + Math.sin(a) * ARENA.radius).toFixed(2)
    const yaw = +((-a * 180) / Math.PI + 90).toFixed(1)
    items.push(
      i % 2 === 0
        ? { prefab: DECOR_PREFAB.pillar, pos: [x, 0, z], yaw, scale: [1.5, 2.5, 1.5], name: 'Pilier du sanctuaire' }
        : { prefab: DECOR_PREFAB.torch, pos: [x, 0, z], yaw, scale: [1.6, 1.6, 1.6], name: 'Torche du sanctuaire' }
    )
  }
  // stèles marquant les zones
  items.push({ prefab: DECOR_PREFAB.stele, pos: [0, 0, -16.5], name: 'Stèle — Zone de configuration' })
  items.push({ prefab: DECOR_PREFAB.stele, pos: [-15, 0, 8], yaw: 90, name: 'Stèle — Résultats' })
  items.push({ prefab: DECOR_PREFAB.stele, pos: [15, 0, 8], yaw: -90, name: 'Stèle — Équipe' })
  // points d'apparition des deux joueurs (repères visuels)
  items.push({ prefab: DECOR_PREFAB.campfire, pos: [-3, 0, 2], name: "Point d'apparition — Joueur 1" })
  items.push({ prefab: DECOR_PREFAB.campfire, pos: [3, 0, 2], name: "Point d'apparition — Joueur 2" })
  return items
}

export function buildDecor(gil: Gil, vendorDir: string): number[] {
  const proto = gil.entity(BASE_TERMINAL)
  const parts = loadNameplateParts(vendorDir)
  return decorPlan().map((d, i) => {
    const guid = FIRST_DECOR_GUID + i
    const r = cloneRec(proto)
    setField(r, V.int(1, guid))
    setBase(r, d.prefab)
    setName(r, 5, d.name)
    setTransform(r, 6, d.pos, d.yaw ?? 0, d.scale)
    // pas de graphe, pas d'onglets sur le décor
    setField(reqComp(r, 6, 3), V.str(13, ''))
    const tabs = findComp(r, 7, 17)
    if (tabs) setField(tabs, V.str(27, ''))
    // retire la composante d'onglets (#7 type 17) et la propriété d'interaction (#5 type 14 « MPActionGroup »)
    removeComp(r, 7, 17)
    // plaque de nom : seulement pour les repères (stèles de zones, points d'apparition)
    removeComp(r, 7, 21)
    removeComp(r, 7, 27)
    if (d.prefab === DECOR_PREFAB.stele || d.prefab === DECOR_PREFAB.campfire) {
      addNameplate(r, makeNameplate(parts, d.name, FIRST_NAMEPLATE_ID + 0x80 + i))
    }
    gil.addEntity(r)
    gil.registerAsset(3, 200, guid)
    return guid
  })
}

export function removeComp(r: Rec, no: number, type: number): void {
  const i = r.findIndex((f) => f.no === no && getInt(sub(f), 1) === type)
  if (i >= 0) r.splice(i, 1)
}

export function terminalCount(gil: Gil): number {
  return gil.entities().filter((e) => {
    const t = all(e, 7).some((c) => getInt(sub(c), 1) === 17)
    return t
  }).length
}
