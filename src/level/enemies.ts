/**
 * EnemyManager (côté niveau) : importe des préfabriqués de créatures depuis des sauvegardes
 * officielles et en dérive une variante par jeu de résistances, avec le graphe « Ennemi » monté.
 *
 * Seuls des enregistrements authentiques sont réutilisés : aucun identifiant de créature n'est
 * inventé. Les références externes (ex. marqueur de mini-carte, composant #8 type 43) sont retirées.
 */
import { join } from 'node:path'
import { BOSS_VARIANT, SCOREBOARD, ENEMIES, enemyPrefabGuid, type EnemySource, FIRST_ENEMY_PREFAB_GUID, GRAPH, RESIST_SETS } from '../config/config.ts'
import { all, type Field, getInt, setField, sub, tryDeep, V } from '../lib/protowire.ts'
import { removeComp } from './arena.ts'
import { cloneRec, findComp, Gil, graphMountPayload, type Rec, reqComp, setName } from './gil.ts'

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

export function buildEnemyPrefab(proto: Rec, src: EnemySource, resistIdx: number, guid: number, boss = false): Rec {
  const r = cloneRec(proto)
  const own = getInt(r, 1)!
  removeComp(r, 8, 43) // marqueur de mini-carte propre à la sauvegarde d'origine
  const refs = externalRefs(r, own)
  if (refs.length) throw new Error(`${src.key}: références externes restantes ${refs.map((x) => '0x' + x.toString(16))}`)
  setField(r, V.int(1, guid))
  const rs = RESIST_SETS[resistIdx]
  setName(r, 6, enemyName(src, resistIdx, boss))
  // composant 7 : attributs de combat de base. #8..#15 = résistances physique + 7 éléments
  const combat = sub(reqComp(r, 7, 7).find((f) => f.no === 17)!)
  for (let no = 8; no <= 15; no++) {
    // le jeu n'écrit jamais les valeurs nulles (proto3) : 0 % ⇒ champ absent
    if (rs.value === 0) {
      const i = combat.findIndex((f) => f.no === no)
      if (i >= 0) combat.splice(i, 1)
    } else setField(combat, V.f32(no, rs.value))
  }
  const mul = (src.hpMul ?? 1) * (boss ? BOSS_VARIANT.hpMul : 1)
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
    setField(t, V.msg(3, ...[1, 2, 3].map((no) => V.f32(no, get(no) * BOSS_VARIANT.scale))))
  }
  // composant 6 : faction. Les numéros diffèrent d'une sauvegarde à l'autre (3 = ennemis dans les sources,
  // 3 = « 物件阵营1 » dans la base classique) : on garde la faction par défaut de la créature (champ vide),
  // comme les créatures officielles de « 小地图标识 » et « 投射运动器 ».
  setField(reqComp(r, 7, 6), V.str(16, ''))
  // composant 3 : graphe « Ennemi »
  setField(reqComp(r, 7, 3), graphMountPayload([GRAPH.enemy]))
  if (src.passive) {
    // propriété 47 : liste des compétences de la créature → vidée (créature passive, expérimental)
    const sk = findComp(r, 6, 47)
    if (sk) setField(sk, V.str(57, ''))
  }
  return r
}

export function buildEnemies(gil: Gil, vendorDir: string): EnemyPrefab[] {
  const out: EnemyPrefab[] = []
  let guid = FIRST_ENEMY_PREFAB_GUID
  ENEMIES.forEach((src, ei) => {
    const proto = loadSource(vendorDir, src)
    for (const boss of [false, true]) {
      RESIST_SETS.forEach((_rs, ri) => {
        if (guid !== enemyPrefabGuid(ei, boss, ri)) throw new Error('numérotation des préfabriqués incohérente')
        const r = buildEnemyPrefab(proto, src, ri, guid, boss)
        gil.addTemplate(r)
        gil.registerAsset(18, 2700, guid)
        out.push({ guid, enemy: ei, resist: ri, boss, base: getInt(r, 2)!, name: enemyName(src, ri, boss) })
        guid++
      })
    }
  })
  return out
}

export function enemyName(src: EnemySource, resistIdx: number, boss: boolean): string {
  return `${src.label}${boss ? ' — BOSS' : ''} (${RESIST_SETS[resistIdx].label})`
}

export function countSkills(r: Rec): number {
  const sk = findComp(r, 6, 47)
  if (!sk) return 0
  const p = sk.find((f) => f.no === 57)!
  const m = sub(p)
  return m.length ? all(sub(m[0]), 2).length : 0
}

/** Tableau des scores : mannequin passif, faction joueur, PV énormes, sans graphe (jamais compté). */
export function buildScoreboard(gil: Gil, vendorDir: string): number {
  const src = ENEMIES[0]
  const r = buildEnemyPrefab(loadSource(vendorDir, src), { ...src, hpMul: SCOREBOARD.hpMul }, 1, SCOREBOARD.guid)
  setName(r, 6, 'Tableau des scores')
  setField(reqComp(r, 7, 6), V.msg(16, V.int(1, SCOREBOARD.faction)))
  setField(reqComp(r, 7, 3), V.str(13, ''))
  gil.addTemplate(r)
  gil.registerAsset(18, 2700, SCOREBOARD.guid)
  return SCOREBOARD.guid
}
