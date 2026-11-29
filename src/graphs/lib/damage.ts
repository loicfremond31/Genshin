/**
 * DamageTracker — comptage d'un coup, partagé par les graphes « Ennemi » et « Personnage ».
 * Un seul des deux compte à un instant donné (variable de niveau « source »), donc pas de double comptage.
 */
import * as E from 'genshin-ts/definitions/enum'

export function gstsServerAddFloat(target: entity, name: string, value: number) {
  const prev = gsts.f.getCustomVariable(target, name).asType('float')
  gsts.f.setCustomVariable(target, name, prev + value, false)
  return 0n
}

/** Démarrage au premier coup ; renvoie vrai si un test est en cours. */
export function gstsServerRunning(dmg: number) {
  let etat = gsts.f.getCustomVariable(stage, 'etat').asType('int')
  if (etat === 4n && dmg > 0) {
    gsts.f.setCustomVariable(stage, 'etat', 2n, false)
    gsts.f.setCustomVariable(stage, 'temps_ms', 0n, false)
    etat = 2n
  }
  const ok = etat === 2n && dmg > 0
  return ok
}

/** Ajoute un coup de `dmg` dégâts d'élément `el` au joueur `p` (personnage `cid`, 0 si inconnu). */
export function gstsServerRecordHit(p: entity, cid: bigint, dmg: number, el: E.ElementalType) {
  gstsServerAddFloat(p, 'dmg_total', dmg)
  gstsServerAddFloat(p, 'dmg_fenetre', dmg)
  gsts.f.setCustomVariable(p, 'nb_coups', gsts.f.getCustomVariable(p, 'nb_coups').asType('int') + 1n, false)
  if (dmg > gsts.f.getCustomVariable(p, 'dmg_max_coup').asType('float')) {
    gsts.f.setCustomVariable(p, 'dmg_max_coup', dmg, false)
  }
  // ---- ventilation par élément
  if (gsts.f.enumerationsEqual(el, E.ElementalType.Pyro)) gstsServerAddFloat(p, 'dmg_pyro', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Hydro)) gstsServerAddFloat(p, 'dmg_hydro', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Anemo)) gstsServerAddFloat(p, 'dmg_anemo', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Electro)) gstsServerAddFloat(p, 'dmg_electro', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Dendro)) gstsServerAddFloat(p, 'dmg_dendro', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Cryo)) gstsServerAddFloat(p, 'dmg_cryo', dmg)
  else if (gsts.f.enumerationsEqual(el, E.ElementalType.Geo)) gstsServerAddFloat(p, 'dmg_geo', dmg)
  else gstsServerAddFloat(p, 'dmg_phys', dmg)

  // ---- ventilation par personnage (4 emplacements, attribués au premier coup de chaque personnage)
  if (cid === 0n) {
    gstsServerAddFloat(p, 'dmg_autres', dmg)
  } else {
  const s1 = gsts.f.getCustomVariable(p, 'perso1_id').asType('int')
  const s2 = gsts.f.getCustomVariable(p, 'perso2_id').asType('int')
  const s3 = gsts.f.getCustomVariable(p, 'perso3_id').asType('int')
  const s4 = gsts.f.getCustomVariable(p, 'perso4_id').asType('int')
  if (s1 === cid || s1 === 0n) {
    gsts.f.setCustomVariable(p, 'perso1_id', cid, false)
    gstsServerAddFloat(p, 'perso1_dmg', dmg)
  } else if (s2 === cid || s2 === 0n) {
    gsts.f.setCustomVariable(p, 'perso2_id', cid, false)
    gstsServerAddFloat(p, 'perso2_dmg', dmg)
  } else if (s3 === cid || s3 === 0n) {
    gsts.f.setCustomVariable(p, 'perso3_id', cid, false)
    gstsServerAddFloat(p, 'perso3_dmg', dmg)
  } else if (s4 === cid || s4 === 0n) {
    gsts.f.setCustomVariable(p, 'perso4_id', cid, false)
    gstsServerAddFloat(p, 'perso4_dmg', dmg)
  } else {
    gstsServerAddFloat(p, 'dmg_autres', dmg)
  }
  }
return 0n
}
