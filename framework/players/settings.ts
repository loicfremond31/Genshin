/**
 * Paramètres du niveau (section 11, message #1) — restriction de personnages du mode classique.
 *
 * Champs propres à la sauvegarde classique officielle (absents des sauvegardes 超限 de même version) :
 *   #21 = 4, #22 = 2  nombre de personnages déployables (« 可出战角色数量 » : 4 en solo, 2 à deux)
 *   #23 = 1           « 角色限制 » : « 部分角色可用 » (certains personnages seulement)
 *   #24 = [10000005, 10000007] (varints empaquetés) : liste autorisée = Voyageur (H) et Voyageur (F),
 *                     exactement l'exemple du tutoriel « 1.7 经典模式 » (« 以旅行者为例 »).
 * Sans correction, seul le Voyageur peut entrer (constaté par l'utilisateur en jeu, version 0.2.1).
 * On revient à « 无限制 » (aucune restriction) en retirant #23 et #24 (le jeu n'écrit pas les valeurs nulles).
 */
import { type Field, first, getInt, sub } from '../core/protowire.ts'
import { Gil } from '../core/gil.ts'

export const TRAVELER_IDS = [10000005, 10000007]

function unpack(raw: Uint8Array): number[] {
  const out: number[] = []
  let v = 0
  let shift = 0
  for (const b of raw) {
    v += (b & 0x7f) * 2 ** shift
    shift += 7
    if (!(b & 0x80)) {
      out.push(v)
      v = 0
      shift = 0
    }
  }
  return out
}

function settings(gil: Gil): Field[] {
  const s = first(gil.section(11), 1)
  if (!s) throw new Error('paramètres du niveau (section 11 #1) absents')
  return sub(s)
}

/** Liste des personnages autorisés ([] = aucune restriction). */
export function allowedCharacters(gil: Gil): number[] {
  const s = settings(gil)
  if (getInt(s, 23) !== 1) return []
  const f = first(s, 24)
  return f?.raw ? unpack(f.raw) : []
}

export function removeCharacterRestriction(gil: Gil): number[] {
  const s = settings(gil)
  const before = allowedCharacters(gil)
  if (before.length && before.join() !== TRAVELER_IDS.join()) {
    throw new Error(`restriction de personnages inattendue : ${before}`)
  }
  for (const no of [23, 24]) {
    const i = s.findIndex((f) => f.no === no)
    if (i >= 0) s.splice(i, 1)
  }
  return before
}

/** Nombre de personnages déployables (solo, duo) — #21 / #22. */
export function deployableCounts(gil: Gil): [number | undefined, number | undefined] {
  const s = settings(gil)
  return [getInt(s, 21), getInt(s, 22)]
}
