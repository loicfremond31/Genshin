# Niveaux d'artisan (奇匠等级) et fonctionnalités

Configuration : `paradisia.config.ts` → `artisanLevel` (actuellement **2**). Matrice exécutable :
`framework/compatibility/artisan.ts` ; affichage : `npm run compatibility`.

| Fonctionnalité | Niveau minimal | Statut | Source | Remplacement au niveau 2 |
|---|---|---|---|---|
| Textes personnalisés affichés (onglets, plaques, zones de texte, noms) | **3** | confirmé | tutoriels officiels (« 自定义文本外显 », 2 × « Lv.3 ») ; FAQ miyoushe « 奇匠等级不到3级是不显示自己的文本的 » | objets repères distincts + guide imprimable ; nombres en chiffres de dégâts |
| HUD / interfaces avec texte | **3** | confirmé (découle du précédent) | idem | « tableau des scores » (chiffres de dégâts du jeu) |
| Sauvegarde dans le niveau (局内存档) | **4** | confirmé | FAQ miyoushe « 需要达到奇匠等级4解锁局内存档 » | données de session (variables de graphe) |
| Classements persistants | ? | inconnu | — | classement de la partie en cours |
| Succès, systèmes de rang | ? | inconnu | nœuds présents dans genshin-ts | non utilisés |
| Graphes, variables, entités, créatures, personnages (classique), statistiques de combat | — | aucune restriction connue | tutoriels de base | — |
| Programme d'incitation | 2 | confirmé | tutoriel « 创作者中心入驻指引 » | — |

**Règle du framework** : une fonctionnalité au statut « inconnu » est traitée comme **indisponible** tant qu'une source
ne la confirme pas.

## Passer au niveau 3

Selon la FAQ communautaire, il faut notamment un « indice de jeu cumulé » suffisant sur ses niveaux publiés
(« 奇遇关卡累计游玩指数数据达标 »). Les objectifs exacts sont affichés dans le Centre des artisans (奇匠中心).

Quand votre niveau augmente : passez `artisanLevel` à 3 dans `paradisia.config.ts`, puis lancez `npm run build:all`.
Les niveaux passent automatiquement en édition **Ultimate** : HUD texte, plaques de nom, etc.

## Limites techniques relevées

| Limite | Valeur | Source |
|---|---|---|
| Options d'onglets par entité | 10 | message de l'éditeur en validation d'essai (retour utilisateur) |
| Nœuds par graphe | 3000 | documentation genshin-ts |
| Joueurs en mode classique | 4 | tutoriel 1.7 |
| Personnages par joueur (classique) | 4 en solo / 2 à deux / 1 à trois ou quatre | tutoriel 1.7 + paramètres de la base (#21/#22) |
| Temps de recharge des compétences | nœuds réservés au mode 超限 | genshin-ts `NODE_TYPE_BY_METHOD` |
| Téléportation des joueurs | nœud intitulé « 传送玩家(超限) » ; disponibilité en mode classique non confirmée (genshin-ts ne le marque pas comme réservé) | documentation des nœuds |
| Nombre d'entités | inconnu | — |
