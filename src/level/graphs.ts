/**
 * Emplacements de graphes (section 10) : on clone l'en-tête du graphe officiel existant
 * (graphe serveur d'entité : {10000, 20000, 21001, guid}) pour créer des graphes vides,
 * que l'injecteur de genshin-ts remplit ensuite (src/build/inject.ts).
 */
import { all, getInt, req, setField, sub, V } from '../lib/protowire.ts'
import { Gil, graphGuid } from './gil.ts'

export function ensureGraphSlot(gil: Gil, guid: number, name: string): void {
  const sec = gil.section(10)
  const graphs = all(sec, 1)
  if (graphs.some((g) => graphGuid(sub(g)) === guid)) return
  const proto = sub(graphs[0])
  const inner = sub(req(proto, 1))
  const header = sub(req(inner, 1))
  if (getInt(header, 1) !== 10000 || getInt(header, 2) !== 20000) throw new Error('en-tête de graphe inattendu')
  const newHeader = header.map((f) => (f.no === 5 ? V.int(5, guid) : { ...f }))
  const slot = V.msg(1, V.msg(1, V.msg(1, ...newHeader), V.str(2, name)))
  // insérer après le dernier graphe (#1) pour garder les champs triés
  const last = sec.lastIndexOf(graphs[graphs.length - 1])
  sec.splice(last + 1, 0, slot)
  gil.registerAsset(4, 800, guid)
}

export function graphNames(gil: Gil): Map<number, string> {
  const m = new Map<number, string>()
  for (const g of all(gil.section(10), 1)) {
    const inner = sub(req(sub(g), 1))
    const nameF = inner.find((f) => f.no === 2)
    m.set(graphGuid(sub(g)), nameF ? new TextDecoder().decode(nameF.raw) : '')
  }
  return m
}

export function renameGraph(gil: Gil, guid: number, name: string): void {
  for (const g of all(gil.section(10), 1)) {
    if (graphGuid(sub(g)) === guid) setField(sub(req(sub(g), 1)), V.str(2, name))
  }
}
