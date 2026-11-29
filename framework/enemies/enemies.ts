/**
 * Enemy Manager (côté niveau) : importe des préfabriqués de créatures depuis des sauvegardes
 * officielles et en dérive une variante par jeu de résistances, avec le graphe « Ennemi » monté.
 *
 * Seuls des enregistrements authentiques sont réutilisés : aucun identifiant de créature n'est
 * inventé. Les références externes (ex. marqueur de mini-carte, composant #8 type 43) sont retirées.
 */
import { join } from 'node:path'
import { all, type Field, getInt, setField, sub, tryDeep, V } from '../core/protowire.ts'
import { cloneRec, findComp, Gil, graphMountPayload, type Rec, removeComp, reqComp, setName } from '../core/gil.ts'
import type { EnemySource, ResistSet } from '../core/types.ts'

/** Paramètres d'un jeu de préfabriqués d'ennemis. */
export interface EnemySetOptions {
  vendorDir: string
  sources: EnemySource[]
  resistSets: readonly ResistSet[]
  /** variante « boss » (PV ×hpMul, taille ×scale) ; absente = pas de variante */
  bossVariant?: { hpMul: number; scale: number }
  firstGuid: number
  /** graphe monté sur chaque préfabriqué (0 = aucun) */
  graph: number
}

/** GUID d'un préfabriqué : ordre monstre → (normal, boss) → résistances. */
export function prefabGuid(o: Pick<EnemySetOptions, 'firstGuid' | 'resistSets' | 'bossVariant'>, enemy: number, boss: boolean, resist: number): number {
  const variants = o.bossVariant ? 2 : 1
  return o.firstGuid + (enemy * variants + (boss ? 1 : 0)) * o.resistSets.length + resist
}

export interface EnemyPrefab {
  guid: number
  enemy: number
  resist: number
  boss: boolean
  base: number
  name: string
}

function externalRefs(r: Rec, own: number): number[] {
  const found: number[] = []
  const walk = (m: Field[]) => {
    for (const f of m) {
      if (f.wt === 0 && f.int! >= 0x40000000n && f.int! < 0x50000000n && Number(f.int) !== own) found.push(Number(f.int))
      if (f.msg) walk(f.msg)
    }
  }
  tryDeep(r)
  walk(r)
  return found
}

export function loadSource(vendorDir: string, src: EnemySource): Rec {
  const g = Gil.load(join(vendorDir, src.file))
  return src.kind === 'entity' ? entityToTemplate(g.entity(src.guid)) : cloneRec(g.template(src.guid))
}

/**
 * Convertit une créature posée (section 5) en préfabriqué (section 4). Correspondance relevée en
 * comparant, dans « 阵营设置 », l'entité 0x40800002 et son préfabriqué 0x40800001 :
 *   #2 {#1 base} → #2 base · propriétés #5 → #6 (sans le type 19, propre aux instances)
 *   composants #6 → #7 · composants surchargés #7 → #8 (le préfabriqué officiel n'a pas de #10).
 */
export function entityToTemplate(e: Rec): Rec {
  const src = cloneRec(e)
  const base = getInt(sub(src.find((f) => f.no === 2)!), 1)!
  const out: Rec = [V.int(1, getInt(src, 1)!), V.int(2, base)]
  for (const f of src) if (f.no === 5 && getInt(sub(f), 1) !== 19) out.push({ ...f, no: 6 })
  for (const f of src) if (f.no === 6) out.push({ ...f, no: 7 })
  for (const f of src) if (f.no === 7) out.push({ ...f, no: 8 })
  const unknown = src.filter((f) => ![1, 2, 5, 6, 7, 8].includes(f.no))
  if (unknown.length) throw new Error(`champs d'entité non pris en charge : ${unknown.map((f) => f.no)}`)
  return out
}

function f32(f: Field): number {
  return new DataView(f.raw!.buffer, f.raw!.byteOffset, 4).getFloat32(0, true)
}

export interface PrefabOptions {
  resist: ResistSet
  boss?: { hpMul: number; scale: number }
  graph: number
}

export function buildEnemyPrefab(proto: Rec, src: EnemySource, guid: number, o: PrefabOptions): Rec {
  const boss = !!o.boss
  const r = cloneRec(proto)
  const own = getInt(r, 1)!
  removeComp(r, 8, 43) // marqueur de mini-carte propre à la sauvegarde d'origine
  const refs = externalRefs(r, own)
  if (refs.length) throw new Error(`${src.key}: références externes restantes ${refs.map((x) => '0x' + x.toString(16))}`)
  setField(r, V.int(1, guid))
  const rs = o.resist
  setName(r, 6, enemyName(src, rs, boss))
  // composant 7 : attributs de combat de base. #8..#15 = résistances physique + 7 éléments
  const combat = sub(reqComp(r, 7, 7).find((f) => f.no === 17)!)
  for (let no = 8; no <= 15; no++) {
    // le jeu n'écrit jamais les valeurs nulles (proto3) : 0 % ⇒ champ absent
    if (rs.value === 0) {
      const i = combat.findIndex((f) => f.no === no)
      if (i >= 0) combat.splice(i, 1)
    } else setField(combat, V.f32(no, rs.value))
  }
  const mul = (src.hpMul ?? 1) * (o.boss ? o.boss.hpMul : 1)
  if (mul !== 1) {
    const hp = combat.find((f) => f.no === 1)!
    setField(combat, V.f32(1, f32(hp) * mul))
  }
  if (boss) {
    // composant 1 : transformation → échelle ×1,6
    const t = sub(reqComp(r, 7, 1).find((f) => f.no === 11)!)
    const sc = t.find((f) => f.no === 3)
    const cur = sc && sc.wt === 2 && (sc.raw?.length || sc.msg?.length) ? sub(sc) : []
    const get = (no: number) => {
      const x = cur.find((f) => f.no === no)
      return x ? f32(x) : 1
    }
    setField(t, V.msg(3, ...[1, 2, 3].map((no) => V.f32(no, get(no) * o.boss!.scale))))
  }
  // composant 6 : faction. Les numéros diffèrent d'une sauvegarde à l'autre (3 = ennemis dans les sources,
  // 3 = « 物件阵营1 » dans la base classique) : on garde la faction par défaut de la créature (champ vide),
  // comme les créatures officielles de « 小地图标识 » et « 投射运动器 ».
  setField(reqComp(r, 7, 6), V.str(16, ''))
  // composant 3 : graphe « Ennemi »
  setField(reqComp(r, 7, 3), o.graph ? graphMountPayload([o.graph]) : V.str(13, ''))
  if (src.passive) {
    // propriété 47 : liste des compétences de la créature → vidée (créature passive, expérimental)
    const sk = findComp(r, 6, 47)
    if (sk) setField(sk, V.str(57, ''))
  }
  return r
}

export function buildEnemies(gil: Gil, o: EnemySetOptions): EnemyPrefab[] {
  const out: EnemyPrefab[] = []
  o.sources.forEach((src, ei) => {
    const proto = loadSource(o.vendorDir, src)
    for (const boss of o.bossVariant ? [false, true] : [false]) {
      o.resistSets.forEach((rs, ri) => {
        const guid = prefabGuid(o, ei, boss, ri)
        const r = buildEnemyPrefab(proto, src, guid, { resist: rs, boss: boss ? o.bossVariant : undefined, graph: o.graph })
        gil.addTemplate(r)
        gil.registerAsset(18, 2700, guid)
        out.push({ guid, enemy: ei, resist: ri, boss, base: getInt(r, 2)!, name: enemyName(src, rs, boss) })
      })
    }
  })
  return out
}

export function enemyName(src: EnemySource, rs: ResistSet, boss: boolean): string {
  return `${src.label}${boss ? ' — BOSS' : ''} (${rs.label})`
}

export function countSkills(r: Rec): number {
  const sk = findComp(r, 6, 47)
  if (!sk) return 0
  const p = sk.find((f) => f.no === 57)!
  const m = sub(p)
  return m.length ? all(sub(m[0]), 2).length : 0
}

/**
 * Créature d'affichage (« tableau des scores ») : passive, faction donnée, PV énormes, sans graphe.
 * Sert à montrer des nombres via les chiffres de dégâts du jeu (损失生命 avec saut de chiffre).
 */
export function buildDisplayCreature(
  gil: Gil,
  o: { vendorDir: string; source: EnemySource; guid: number; hpMul: number; faction: number; name: string; resist: ResistSet }
): number {
  const r = buildEnemyPrefab(loadSource(o.vendorDir, o.source), { ...o.source, passive: true, hpMul: o.hpMul }, o.guid, { resist: o.resist, graph: 0 })
  setName(r, 6, o.name)
  // faction 0 = faction par défaut de la créature (champ vide)
  setField(reqComp(r, 7, 6), o.faction ? V.msg(16, V.int(1, o.faction)) : V.str(16, ''))
  gil.addTemplate(r)
  gil.registerAsset(18, 2700, o.guid)
  return o.guid
}
