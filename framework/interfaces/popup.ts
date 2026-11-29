/**
 * Affichage de nombres sans texte personnalisé (code de graphe partagé) : le nombre apparaît en **chiffre de
 * dégâts du jeu** au-dessus d'une entité (损失生命 avec saut de chiffre), puis l'entité est soignée d'autant.
 * Utilisé sur une stèle « tableau des scores » à réserve de PV énorme. Visible au niveau d'artisan 2.
 */
import * as E from 'genshin-ts/definitions/enum'

export function gstsServerPopupOn(target: entity, value: number, crit: boolean) {
  if (value >= 1 && gsts.f.queryIfEntityIsOnTheField(target)) {
    if (crit) gsts.f.hpLoss(target, value, false, false, false, E.DamagePopUpType.CritHitPopUp)
    else gsts.f.hpLoss(target, value, false, false, false, E.DamagePopUpType.NormalPopUp)
    gsts.f.recoverHpDirectly(target, target, value, true, 0, 0, list('str', []))
  }
  return 0n
}
