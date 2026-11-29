# 02 — Survie infinie (Infinite Survival)

Survivre le plus longtemps possible face à des vagues de monstres de plus en plus nombreuses et fortes, de 1 à 4 joueurs,
avec vos vrais personnages (mode classique).

- Fichier : **`dist/02_Infinite_Survival.gil`** (édition Lite au niveau d'artisan 2).
- Guide imprimable : `dist/infinite-survival/GUIDE.md`. Publication : [PUBLICATION.md](PUBLICATION.md).

## Conception (version simple)

Le niveau ne repose que sur des mécanismes **déjà observés en jeu** au niveau 01 : terminal à onglets → commande →
boucle de graphe → apparition de créatures générées depuis des enregistrements officiels. La fin de vague est
détectée en vérifiant quels monstres sont encore présents, sans dépendre d'un événement non vérifié.

| Élément | Réalisation |
|---|---|
| Terminal | un seul tambour, 7 options (4 difficultés, abandon, résultats, soins entre vagues) |
| Vagues | 2 + vague ÷ 2 + (joueurs − 1) + bonus de difficulté monstres (≤ 10), en cercle de 9 m |
| Progression | niveau de départ selon la difficulté (20/50/75/90), +2 ou +3 niveaux par vague, plafond 100 |
| Types | vagues 1–2 : Brutocollinus, bagarreur, archer Pyro ; dès la vague 3 : + Mitachurl, Grand slime Hydro (aléatoire) |
| Boss | toutes les 5 vagues : Colosse des ruines version boss (PV ×10, taille ×1,6) + escorte (≤ 4) |
| Entre les vagues | 1 s de pause (2 s avant la première vague) ; soins, énergie pleine et réanimation (désactivable) |
| Défaite | tous les personnages de tous les joueurs à terre (`查询玩家角色是否全部倒下`), ou abandon |
| Affichage | numéro de vague et résultats en chiffres de dégâts sur le tableau des scores (stèle) |
| Score | vagues terminées, éliminations, secondes de survie, record de vagues de la session |

## Pas encore inclus (prévu)

Choix entre trois bonus toutes les trois vagues (au niveau 2, il faudra choisir entre des objets, faute de texte),
statistiques individuelles de dégâts (nécessitent le graphe de comptage du niveau 01), records persistants (artisan 4).

## Fichiers

`config.ts` (données), `level.ts` (assemblage), `graphs/survie.ts` (Game + Wave Manager), `graphs/terminal.ts`, `guide.ts`.
