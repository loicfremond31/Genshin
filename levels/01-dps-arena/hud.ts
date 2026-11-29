/** HUD du niveau 01 (zones de texte : affichées seulement à partir du niveau d'artisan 3). */
import { type HudBox, pv } from '../../framework/interfaces/hud.ts'

export const HUD_BOXES: HudBox[] = [
  {
    name: 'HUD_Combat',
    text:
      `⏱ ${pv('hud_chrono')} s  |  DPS équipe ${pv('hud_dps_duo')}  |  ` +
      `J1 ${pv('hud_dps_j1')} (${pv('hud_part_j1')} %)  J2 ${pv('hud_dps_j2')} (${pv('hud_part_j2')} %)  ` +
      `J3 ${pv('hud_dps_j3')} (${pv('hud_part_j3')} %)  J4 ${pv('hud_dps_j4')} (${pv('hud_part_j4')} %)  |  ` +
      `Total ${pv('hud_total_duo')}  |  Record ${pv('hud_record')}`,
    x: 0,
    y: 470,
    w: 1700,
    h: 50,
    font: 21
  },
  {
    name: 'HUD_Personnel',
    text: [
      'MES MESURES',
      `DPS moyen : ${pv('hud_dps')}`,
      `DPS instantané : ${pv('hud_dps_inst')}`,
      `DPS max : ${pv('hud_dps_max')}`,
      `Dégâts : ${pv('hud_total')}`,
      `Plus gros coup : ${pv('hud_max_coup')}`,
      `Coups : ${pv('hud_coups')}`,
      `Contribution : ${pv('hud_part')} %`
    ].join('\n'),
    x: -800,
    y: 150,
    w: 300,
    h: 260,
    font: 18
  },
  {
    name: 'HUD_Config',
    text: [
      `TEST n° ${pv('hud_test_no')}  (état ${pv('hud_etat')})  ·  ${pv('hud_nb_joueurs')} joueur(s)`,
      `Durée : ${pv('hud_cfg_duree')} s (0 = illimité)`,
      `Monstre n° ${pv('hud_cfg_ennemi')} × ${pv('hud_cfg_nombre')}  ·  niveau ${pv('hud_cfg_niveau')}`,
      `Boss : ${pv('hud_cfg_boss')} (1 = oui)  ·  mesure complète : ${pv('hud_cfg_suivi')} (1 = oui)`,
      `Comparaison : ${pv('hud_cmp_a')} → ${pv('hud_cmp_b')} (${pv('hud_cmp_ecart')} %)`
    ].join('\n'),
    x: 780,
    y: 150,
    w: 380,
    h: 220,
    font: 17
  }
]
