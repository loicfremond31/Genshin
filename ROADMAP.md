# ROADMAP — Paradisia Framework

Niveau d'artisan : **2** · Mise à jour : 2026-11-29

Légende de validation : ✅ fait · ❌ échec constaté · ⏳ à faire · — sans objet

> « Validation structurelle » = contrôles hors jeu (encodage, références, limites). « Import », « solo » et
> « multijoueur » ne sont cochés que sur **retour réel en jeu**.

## Vue d'ensemble

| # | Niveau | Fichier | Version | État | Édition (artisan 2) | Validation structurelle | Import testé | Solo | Multi |
|--:|---|---|---|---|---|---|---|---|---|
| 1 | DPS Arena Ultimate | `01_DPS_Arena_Ultimate.gil` | 0.4.0 | À tester dans l'éditeur | Lite | ✅ | ✅ | partiel : apparition des monstres ✅ ; 0.3.1 refusée (nœuds > 3000, mémoire), tableau des scores hostile → corrigés en 0.4.0 ⏳ | ⏳ |
| 2 | Infinite Survival | `02_Infinite_Survival.gil` | 0.1.1 | Jouable | Lite | ✅ 19/19 | ✅ | ✅ (0.1.0 « top » ; attente réduite en 0.1.1) | ⏳ |
| 3 | Boss Rush | `03_Boss_Rush.gil` | — | À développer | — | — | — | — | — |
| 4 | Crystal Defense | `04_Crystal_Defense.gil` | — | À développer | — | — | — | — | — |
| 5 | DPS Battle | `05_DPS_Battle.gil` | — | À développer | — | — | — | — | — |
| 6 | Mini Abyss | `06_Mini_Abyss.gil` | — | À développer | — | — | — | — | — |
| 7 | Elemental Roulette | `07_Elemental_Roulette.gil` | — | À développer | — | — | — | — | — |
| 8 | Tower of Trials | `08_Tower_Of_Trials.gil` | — | À développer | — | — | — | — | — |
| 9 | Sky Jump | `09_Sky_Jump.gil` | — | À développer | — | — | — | — | — |
| 10 | Floor is Lava | `10_Floor_Is_Lava.gil` | — | À développer | — | — | — | — | — |
| 11 | Color Panic | `11_Color_Panic.gil` | — | À développer | — | — | — | — | — |
| 12 | Treasure Hunt | `12_Treasure_Hunt.gil` | — | À développer | — | — | — | — | — |
| 13 | Treasure Maze | `13_Treasure_Maze.gil` | — | À développer | — | — | — | — | — |
| 14 | Sky Race | `14_Sky_Race.gil` | — | À développer | — | — | — | — | — |
| 15 | Champion Archer | `15_Champion_Archer.gil` | — | À développer | — | — | — | — | — |

**Règle de progression (cahier des charges) : terminer et valider un niveau avant de passer au suivant.**
À la demande de l'utilisateur, le niveau 02 a été réalisé en version **simple**, en n'utilisant que les mécanismes
déjà observés en jeu au niveau 01 (terminal → commande → boucle → apparition de créatures générées).

## 01 — DPS Arena Ultimate

- **Implémenté** : vrais personnages (restriction « Voyageur » de la base levée), 1–4 joueurs, 15 terminaux
  identifiables par objet, 7 monstres en mesure complète × normal/boss × 3 résistances, catalogue de 24 créatures
  du jeu (boss et élites), niveau 1–100, nombre 1/2/3/5/10, cible immortelle, régénération, réapparition,
  chrono commun 10 s–3 min/illimité, départ manuel ou au premier coup, modes réaliste/rotation/illimité/personnalisé,
  énergie infinie, soins, réanimation, DPS moyen/instantané/max, par joueur, par élément et par personnage,
  historique de session (20 tests) et comparaison, tableau des scores (chiffres de dégâts), guide imprimable.
- **Indisponible au niveau 2 (remplacé)** : HUD texte, plaques de nom, textes d'onglets visibles (artisan 3) ;
  records persistants (artisan 4).
- **Impossible** : temps de recharge des compétences (nœuds réservés au mode 超限), endurance, changement d'équipe
  dans le niveau, comptage des réactions (exige un état d'unité créé dans l'éditeur), ventilation par type d'attaque.
- **Problèmes connus / à confirmer en jeu** :
  1. ✅ observé en jeu : terminal → commande → boucle du graphe Arène → création de préfabriqué (mannequin).
     ❌ le tableau des scores n'apparaissait pas (0.3.0) ; corrigé en 0.3.1, non revalidé. Le comptage des dégâts
     n'a pas encore été observé : l'option Diagnostic de la 0.3.1 sert à le vérifier ;
  2. créatures du catalogue créées par identifiant et mesure côté personnage (expérimental) ;
  3. comportement du mannequin sans compétences et du tableau des scores allié.
- **Bloquant pour le niveau 02** : confirmer en jeu le comptage des dégâts (Diagnostic de la 0.3.1). Sans lui, les 14 niveaux suivants reposeraient sur
  des mécanismes de base (graphes montés, création de créatures, comptage) dont le fonctionnement réel n'est pas confirmé.

## 02 — Infinite Survival

- **Implémenté (0.1.0)** : 4 difficultés, vagues infinies (effectif et niveau croissants, adaptés au nombre de joueurs),
  monstres aléatoires, boss toutes les 5 vagues, préparation de 5 s, soins entre les vagues, défaite quand toute l'équipe
  est à terre, abandon, résultats en chiffres (vagues, éliminations, temps, record de session).
- **Prévu** : choix entre trois bonus toutes les trois vagues (entre des objets, faute de texte au niveau 2),
  statistiques individuelles de dégâts (graphe de comptage du niveau 01).
- **Retour en jeu (0.1.0)** : fonctionne ; attente entre les vagues jugée trop longue → 2 s puis 1 s (0.1.1).
- **Reste à confirmer** : chiffres sur la stèle, détection de défaite, multijoueur.

## Niveaux suivants — faisabilité préalable

| # | Points clés | Faisabilité connue (niveau 2) |
|--:|---|---|
| 2 | Vagues infinies, boss toutes les 5 vagues, choix de bonus | Vagues, boss, éliminations : réutilisent le niveau 01 (créatures + `实体销毁时`). **Choix de bonus** : leur texte est invisible au niveau 2, donc le choix se fera entre 3 objets distincts. Bonus réellement applicables : PV, soins, énergie ; les autres (dégâts, critique…) exigent des états d'unité créés dans l'éditeur → à vérifier |
| 3 | Enchaînement de boss | Boss limités au catalogue (Maguu Kenki, Tyran qucusaure, Lawachurls, Gardien/Drake des ruines…) ; chronos par boss : faisables |
| 4 | Cristal à défendre | Faire cibler le cristal : les nœuds de provocation (`嘲讽目标`) sont réservés au mode 超限. Alternative à tester : cristal = créature alliée immobile (comme le tableau des scores) |
| 5 | Arènes individuelles | Téléportation des joueurs : le nœud est intitulé « 超限 », disponibilité en classique à vérifier. Sinon, arènes séparées par le point d'apparition |
| 6–8 | Salles, étoiles, tour | Dépendent de la téléportation (voir 5) et de l'affichage (étoiles = objets ou chiffres) |
| 9–14 | Mini-jeux de plates-formes, labyrinthes, course | Mode et décor : nécessitent des plates-formes et du terrain. Le framework place des objets intégrés, mais leurs dimensions ne sont pas documentées : un relevé dans l'éditeur sera nécessaire |
| 15 | Tir à l'arc | En mode classique, tous les personnages n'ont pas d'arc. Il faudra le mode 超限 et des compétences créées dans l'éditeur, ou des personnages archers imposés |

## Historique du framework

- 0.3.0 : création du Paradisia Framework (modules communs, CLI, matrice artisan, modèle de niveau) ; niveau 01 intégré.
