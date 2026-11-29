/**
 * gil.ts — modèle éditable d'une sauvegarde .gil (au-dessus du codec protowire).
 *
 * Sections utilisées (numéros de champ de la charge, cf. miliastra-ugc/references/formats/gil.md) :
 *   2  nom du niveau          4  modèles / préfabriqués     5  entités du niveau
 *   6  onglets de classement  9  interface (contrôles)      10 graphes de nœuds
 *
 * Disposition d'un enregistrement (constatée sur les sauvegardes officielles) :
 *   préfabriqué (section 4) : #1 guid, #2 base, #6 propriétés, #7 composants, #8 composants « surchargés »
 *   entité      (section 5) : #1 guid, #2 {#1 base}, #5 propriétés, #6 composants, #7 composants « surchargés », #8 base
 */
import { readFileSync } from 'node:fs'
import { KIND_GIL, readContainer, writeContainer } from './container.ts'
import {
  all,
  decode,
  encode,
  type Field,
  first,
  getInt,
  getStr,
  req,
  setField,
  sub,
  V
} from './protowire.ts'
import { VT, type VarDef } from './types.ts'

export type Rec = Field[]

export class Gil {
  root: Field[]
  version: number

  constructor(bytes: Uint8Array) {
    const c = readContainer(bytes)
    if (c.kind !== KIND_GIL) throw new Error('ce fichier n’est pas un .gil')
    this.version = c.version
    this.root = decode(c.payload)
  }

  static load(path: string): Gil {
    return new Gil(readFileSync(path))
  }

  toBytes(): Uint8Array {
    return writeContainer({ version: this.version, kind: KIND_GIL, payload: encode(this.root) })
  }

  section(no: number): Field[] {
    return sub(req(this.root, no))
  }

  get isClassic(): boolean {
    return getInt(this.root, 42) === 1
  }

  get levelName(): string {
    return getStr(this.root, 2) ?? ''
  }

  set levelName(name: string) {
    setField(this.root, V.str(2, name))
  }

  // ------------------------------------------------------------ enregistrements
  templates(): Rec[] {
    return all(this.section(4), 1).map(sub)
  }
  entities(): Rec[] {
    return all(this.section(5), 1).map(sub)
  }
  template(guid: number): Rec {
    const r = this.templates().find((t) => getInt(t, 1) === guid)
    if (!r) throw new Error(`modèle 0x${guid.toString(16)} introuvable`)
    return r
  }
  entity(guid: number): Rec {
    const r = this.entities().find((t) => getInt(t, 1) === guid)
    if (!r) throw new Error(`entité 0x${guid.toString(16)} introuvable`)
    return r
  }
  entitiesOfTemplate(templateGuid: number): Rec[] {
    return this.entities().filter((e) => {
      const t = first(e, 2)
      return t?.msg !== undefined || t?.raw ? getInt(sub(t!), 1) === templateGuid : false
    })
  }
  addTemplate(r: Rec): void {
    this.section(4).push(V.msg(1, ...r))
  }
  addEntity(r: Rec): void {
    this.section(5).push(V.msg(1, ...r))
  }

  /** Tous les GUID déjà utilisés dans les sections 4, 5, 9 et 10 (pour éviter les collisions). */
  usedGuids(): Set<number> {
    const s = new Set<number>()
    for (const r of [...this.templates(), ...this.entities()]) s.add(getInt(r, 1)!)
    for (const n of all(this.section(9), 502)) s.add(getInt(sub(n), 501)!)
    for (const g of all(this.section(10), 1)) s.add(graphGuid(sub(g)))
    return s
  }

  // ------------------------------------------------------------ onglets de classement (section 6)
  /** Enregistre un actif dans l'arbre de classement `treeKind` avec le type d'actif `assetKind`. */
  registerAsset(treeKind: number, assetKind: number, guid: number): void {
    const tree = all(this.section(6), 1)
      .map(sub)
      .find((t) => getInt(t, 1) === treeKind)
    if (!tree) throw new Error(`arbre de classement ${treeKind} absent`)
    const tab = sub(req(tree, 3))
    const exists = all(tab, 5).some((a) => getInt(sub(a), 2) === guid)
    if (exists) return
    // les entrées #5 suivent #1 (nom) et #3 (type) : on ajoute en fin de message
    tab.push(V.msg(5, V.int(1, assetKind), V.int(2, guid)))
  }
}

// ------------------------------------------------------------------ composants
/** Liste des composants d'un enregistrement selon sa section (4 = modèle, 5 = entité). */
export function compList(r: Rec, kind: 'template' | 'entity', which: 'props' | 'comps' | 'extra'): Field[] {
  const no = { template: { props: 6, comps: 7, extra: 8 }, entity: { props: 5, comps: 6, extra: 7 } }[kind][which]
  return all(r, no)
}

/** Composant de type `type` (champ #1) dans une liste, ou undefined. */
export function findComp(r: Rec, no: number, type: number): Field[] | undefined {
  for (const f of all(r, no)) {
    const m = sub(f)
    if (getInt(m, 1) === type) return m
  }
  return undefined
}

export function reqComp(r: Rec, no: number, type: number): Field[] {
  const c = findComp(r, no, type)
  if (!c) throw new Error(`composant ${type} absent du champ #${no}`)
  return c
}

/** Remplace le contenu « payload » (champ 10+type) d'un composant. */
export function setCompPayload(comp: Field[], payload: Field): void {
  const type = getInt(comp, 1)!
  if (payload.no !== 10 + type) throw new Error(`charge #${payload.no} incohérente pour le composant ${type}`)
  setField(comp, payload)
}

/** Composant « graphe de nœuds » (type 3) : liste des graphes montés. 20000 = graphe serveur d'entité. */
export function graphMountPayload(guids: number[]): Field {
  return V.msg(13, V.msg(1, ...guids.map((g) => V.msg(1, V.int(1, 1), V.int(2, g), V.int(501, 20000)))))
}

/** Déclaration d'une variable personnalisée (format des sauvegardes officielles). */
export function varDecl(v: VarDef): Field {
  const code = VT[v.type]
  const valueNo = 10 + code
  let value: Field
  if (v.init === undefined || v.init === 0 || v.init === '' || v.init === false) {
    value = { no: valueNo, wt: 2, raw: new Uint8Array() }
  } else if (v.type === 'float') {
    value = V.msg(valueNo, V.f32(1, Number(v.init)))
  } else if (v.type === 'str') {
    value = V.msg(valueNo, V.str(1, String(v.init)))
  } else {
    value = V.msg(valueNo, V.int(1, Number(v.init === true ? 1 : v.init)))
  }
  const typeRef = () => V.msg(2, V.int(1, code), V.str(2, ''))
  return V.msg(
    1,
    V.str(2, v.name),
    V.int(3, code),
    V.msg(4, V.int(1, code), typeRef(), value),
    V.int(5, 1),
    V.msg(6, V.int(1, code), V.str(2, ''))
  )
}

/** Payload du composant « variables personnalisées » (type 1 → charge #11). */
export function varsPayload(vars: VarDef[]): Field {
  return V.msg(11, ...vars.map(varDecl))
}

/** Nom (propriété 1 → charge #11 {#1 nom}). */
export function setName(r: Rec, propNo: number, name: string): void {
  const p = reqComp(r, propNo, 1)
  setField(p, V.msg(11, V.str(1, name)))
}

/** Transformation (composant 1 → charge #11 {#1 pos, #2 rot, #3 échelle, #501}). */
export function setTransform(
  r: Rec,
  compNo: number,
  pos: readonly number[],
  rotY = 0,
  scale: readonly number[] = [1, 1, 1]
): void {
  const c = reqComp(r, compNo, 1)
  const vec = (no: number, v: readonly number[]) => V.msg(no, ...v.flatMap((x, i) => (x === 0 ? [] : [V.f32(i + 1, x)])))
  const t = sub(req(c, 11))
  const keep501 = first(t, 501)
  const body: Field[] = [vec(1, pos), rotY ? V.msg(2, V.f32(2, rotY)) : V.str(2, ''), vec(3, scale)]
  if (keep501) body.push(keep501)
  setField(c, V.msg(11, ...body))
}

export function graphGuid(g: Rec): number {
  return getInt(sub(req(sub(req(g, 1)), 1)), 5)!
}

export function cloneRec(r: Rec): Rec {
  return decode(encode(r))
}

/** Change la base (préfabriqué intégré) d'une entité : #2 {#1 base} et #8. */
export function setEntityBase(r: Rec, base: number): void {
  setField(sub(req(r, 2)), V.int(1, base))
  setField(r, V.int(8, base))
}

export function removeComp(r: Rec, no: number, type: number): void {
  const i = r.findIndex((f) => f.no === no && getInt(sub(f), 1) === type)
  if (i >= 0) r.splice(i, 1)
}
