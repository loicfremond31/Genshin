/** Guide imprimable du niveau 02 (dist/infinite-survival/GUIDE.md), généré depuis la configuration. */
import { BOSS_EVERY, DIFFICULTIES, FIRST_PREP_MS, MAX_LEVEL, POOL, PREP_MS, TERMINAL_MARKER, TERMINAL_TABS } from './config.ts'

export function renderGuide(): string {
  const L: string[] = []
  L.push('# Survie infinie — Guide', '')
  L.push('Survivez le plus longtemps possible face à des vagues de monstres de plus en plus nombreuses et fortes.', '')
  L.push('## Le terminal (' + TERMINAL_MARKER.label.toLowerCase() + ', devant le point d’apparition)', '')
  L.push('Au niveau d’artisan 2, le texte des options peut ne pas s’afficher : elles apparaissent toujours dans cet ordre.', '')
  TERMINAL_TABS.forEach((t, i) => L.push(`${i + 1}. ${t.text}`))
  L.push('', '## Déroulement', '')
  L.push('1. Choisissez une difficulté (options 1 à 4). Tous les joueurs sont soignés et leur énergie est rechargée.')
  L.push('   Le **niveau de départ des monstres** s’affiche aussitôt en chiffre blanc au-dessus du tableau des scores')
  L.push(`   (${DIFFICULTIES.map((d) => `${d.label} : ${d.baseLevel}`).join(', ')}).`)
  L.push(`2. ${FIRST_PREP_MS / 1000} s de préparation, puis la vague apparaît en cercle autour du centre de l’arène.`)
  L.push('   Son **numéro** s’affiche en chiffre critique au-dessus du **tableau des scores** (stèle à gauche).')
  L.push(`3. Quand tous les monstres sont vaincus : soins et énergie (option 7), ${PREP_MS / 1000} s de pause, vague suivante.`)
  L.push(`4. Toutes les ${BOSS_EVERY} vagues : **Colosse des ruines boss** (PV ×10, plus grand) avec une escorte.`)
  L.push('5. La partie s’arrête quand **tous les personnages de tous les joueurs** sont à terre (ou avec « Abandonner »).', '')
  L.push('## Résultats (tableau des scores, un chiffre par seconde)', '')
  L.push('1. chiffre critique : **vagues terminées** ;', '2. **monstres éliminés** ;', '3. **secondes de survie** (temps passé en vague) ;', '4. chiffre critique : **record de vagues** de la session.', '')
  L.push('Option 6 du terminal : revoir la séquence.', '')
  L.push('## Difficultés', '', '| Option | Difficulté | Niveau minimal (vague 1) | Niveaux gagnés par vague | Niveau 100 atteint à la vague | Monstres en plus par vague |', '|--:|---|--:|--:|--:|--:|')
  DIFFICULTIES.forEach((d, i) =>
    L.push(`| ${i + 1} | ${d.label} | ${d.baseLevel} | +${d.levelPerWave} | ${Math.ceil((MAX_LEVEL - d.baseLevel) / d.levelPerWave) + 1} | ${d.extra} |`)
  )
  L.push('', 'Nombre de monstres : 2 + vague ÷ 2 + (joueurs − 1) + bonus de difficulté, au plus 10. Niveau maximal : 100.', '')
  L.push('## Monstres', '')
  L.push(`Vagues 1-2 : ${POOL.slice(0, 3).map((p) => p.label).join(', ')}.`)
  L.push(`À partir de la vague 3 : en plus, ${POOL.slice(3, 5).map((p) => p.label).join(', ')}.`, '')
  return L.join('\n') + '\n'
}
